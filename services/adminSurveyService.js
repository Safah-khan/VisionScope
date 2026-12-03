const { query } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');

const ALLOWED_QUESTION_TYPES = new Set(['single_choice', 'multi_choice', 'numeric', 'scale', 'text']);

function parseOptionsInput(rawOptions, questionType) {
  if (questionType !== 'single_choice' && questionType !== 'multi_choice') {
    return null;
  }
  const list = Array.isArray(rawOptions)
    ? rawOptions
    : String(rawOptions || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

  if (list.length < 2) {
    throw new AppError('Choice questions require at least 2 options.', 400);
  }
  return JSON.stringify(list);
}

async function listSections() {
  return query(
    `SELECT id, section_code, title, display_order
     FROM survey_sections
     WHERE is_active = 1
     ORDER BY display_order ASC, id ASC`
  );
}

async function listQuestions() {
  const rows = await query(
    `SELECT q.id, q.section_id, s.title AS section_title, q.question_code,
            q.question_text, q.question_type, q.options_json,
            q.display_order, q.is_required, q.is_active, q.created_at
     FROM survey_questions q
     LEFT JOIN survey_sections s ON s.id = q.section_id
     ORDER BY q.display_order ASC, q.id ASC`
  );
  return rows.map((r) => ({
    ...r,
    options_json: typeof r.options_json === 'string' ? JSON.parse(r.options_json) : (r.options_json || []),
  }));
}

async function createQuestion({ sectionId, questionCode, questionText, questionType, options, displayOrder, isRequired }) {
  const code = String(questionCode || '').trim().toLowerCase();
  const text = String(questionText || '').trim();
  if (!/^[a-z0-9_]{3,64}$/.test(code)) {
    throw new AppError('Question code must be 3-64 lowercase alphanumeric or underscore characters.', 400);
  }
  if (text.length < 5 || text.length > 500) {
    throw new AppError('Question text must be between 5 and 500 characters.', 400);
  }
  if (!ALLOWED_QUESTION_TYPES.has(questionType)) {
    throw new AppError('Invalid question type.', 400);
  }

  const optionsJson = parseOptionsInput(options, questionType);
  const orderVal = Number.isFinite(Number(displayOrder)) ? Number(displayOrder) : 0;

  try {
    const res = await query(
      `INSERT INTO survey_questions
         (section_id, question_code, question_text, question_type, options_json, display_order, is_required, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [sectionId ? Number(sectionId) : null, code, text, questionType, optionsJson, orderVal, isRequired ? 1 : 0]
    );
    return { id: res.insertId };
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new AppError(`Question code "${code}" already exists.`, 409);
    }
    throw err;
  }
}

async function updateQuestion(id, { sectionId, questionText, questionType, options, displayOrder, isRequired }) {
  const qId = Number(id);
  if (!Number.isInteger(qId) || qId <= 0) {
    throw new AppError('Invalid question ID.', 400);
  }
  const text = String(questionText || '').trim();
  if (text.length < 5 || text.length > 500) {
    throw new AppError('Question text must be between 5 and 500 characters.', 400);
  }
  if (!ALLOWED_QUESTION_TYPES.has(questionType)) {
    throw new AppError('Invalid question type.', 400);
  }
  const optionsJson = parseOptionsInput(options, questionType);
  const orderVal = Number.isFinite(Number(displayOrder)) ? Number(displayOrder) : 0;

  const res = await query(
    `UPDATE survey_questions
     SET section_id = ?, question_text = ?, question_type = ?, options_json = ?,
         display_order = ?, is_required = ?
     WHERE id = ?`,
    [sectionId ? Number(sectionId) : null, text, questionType, optionsJson, orderVal, isRequired ? 1 : 0, qId]
  );
  if (res.affectedRows === 0) {
    throw new AppError('Question not found.', 404);
  }
}

async function toggleQuestionActive(id, isActive) {
  const qId = Number(id);
  if (!Number.isInteger(qId) || qId <= 0) {
    throw new AppError('Invalid question ID.', 400);
  }
  const res = await query(
    `UPDATE survey_questions SET is_active = ? WHERE id = ?`,
    [isActive ? 1 : 0, qId]
  );
  if (res.affectedRows === 0) {
    throw new AppError('Question not found.', 404);
  }
}

async function getResponseStatsAndList(page = 1, limit = 20) {
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const [countRow] = await query(`SELECT COUNT(*) AS total FROM survey_responses`);
  const responses = await query(
    `SELECT id, response_uuid, age_group, is_under_18, is_under_13,
            guardian_consent_given, is_approved_for_export, submitted_at
     FROM survey_responses
     ORDER BY submitted_at DESC, id DESC
     LIMIT ? OFFSET ?`,
    [safeLimit, offset]
  );

  return {
    totalResponses: Number(countRow?.total || 0),
    page: safePage,
    limit: safeLimit,
    responses,
  };
}

async function getResponseDetail(id) {
  const respId = Number(id);
  if (!Number.isInteger(respId) || respId <= 0) {
    throw new AppError('Invalid response ID.', 400);
  }
  const rows = await query(
    `SELECT r.id, r.response_uuid, r.age_group, r.is_under_18, r.is_under_13,
            r.consent_given, r.guardian_consent_given, r.consent_version,
            r.is_approved_for_export, r.submitted_at,
            c.consented_at
     FROM survey_responses r
     LEFT JOIN survey_consent_records c ON c.response_id = r.id
     WHERE r.id = ?`,
    [respId]
  );
  if (rows.length === 0) {
    throw new AppError('Survey response not found.', 404);
  }

  const answers = await query(
    `SELECT q.question_code, q.question_text, q.question_type, a.answer_value
     FROM survey_response_answers a
     JOIN survey_questions q ON q.id = a.question_id
     WHERE a.response_id = ?
     ORDER BY q.display_order ASC, q.id ASC`,
    [respId]
  );

  return { response: rows[0], answers };
}

function escapeCsvCell(val) {
  const str = val === null || val === undefined ? '' : String(val);
  // Neutralize spreadsheet formula injection
  const safeStr = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(safeStr)) {
    return `"${safeStr.replace(/"/g, '""')}"`;
  }
  return safeStr;
}

async function exportApprovedResponsesCsv() {
  const questions = await listQuestions();
  const responses = await query(
    `SELECT id, response_uuid, age_group, is_under_18, is_under_13,
            consent_given, guardian_consent_given, submitted_at
     FROM survey_responses
     WHERE is_approved_for_export = 1
     ORDER BY submitted_at ASC, id ASC`
  );

  const answersRows = await query(
    `SELECT a.response_id, q.question_code, a.answer_value
     FROM survey_response_answers a
     JOIN survey_questions q ON q.id = a.question_id
     JOIN survey_responses r ON r.id = a.response_id
     WHERE r.is_approved_for_export = 1`
  );

  const answerMap = new Map();
  for (const row of answersRows) {
    if (!answerMap.has(row.response_id)) {
      answerMap.set(row.response_id, new Map());
    }
    answerMap.get(row.response_id).set(row.question_code, row.answer_value);
  }

  const qCodes = questions.map((q) => q.question_code);
  const headers = [
    'response_uuid',
    'age_group',
    'is_under_18',
    'is_under_13',
    'consent_given',
    'guardian_consent_given',
    'submitted_at',
    ...qCodes,
  ];

  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const r of responses) {
    const rAns = answerMap.get(r.id) || new Map();
    const rowValues = [
      r.response_uuid,
      r.age_group,
      r.is_under_18,
      r.is_under_13,
      r.consent_given,
      r.guardian_consent_given,
      r.submitted_at instanceof Date ? r.submitted_at.toISOString() : r.submitted_at,
      ...qCodes.map((code) => rAns.get(code) ?? ''),
    ];
    lines.push(rowValues.map(escapeCsvCell).join(','));
  }

  return lines.join('\r\n');
}

module.exports = {
  listSections,
  listQuestions,
  createQuestion,
  updateQuestion,
  toggleQuestionActive,
  getResponseStatsAndList,
  getResponseDetail,
  exportApprovedResponsesCsv,
  escapeCsvCell,
};
