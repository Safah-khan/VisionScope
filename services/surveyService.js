const crypto = require('node:crypto');
const { getPool, query } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');
const { validateAnswersAgainstQuestions } = require('../middleware/surveyValidation');

async function getActiveSurveyStructure() {
  const sections = await query(
    `SELECT id, section_code, title, description, display_order
     FROM survey_sections
     WHERE is_active = 1
     ORDER BY display_order ASC, id ASC`
  );

  const questions = await query(
    `SELECT id, section_id, question_code, question_text, question_type,
            options_json, display_order, is_required
     FROM survey_questions
     WHERE is_active = 1
     ORDER BY display_order ASC, id ASC`
  );

  const normalizedQuestions = questions.map((q) => ({
    ...q,
    options_json:
      typeof q.options_json === 'string' ? JSON.parse(q.options_json) : (q.options_json || []),
  }));

  return { sections, questions: normalizedQuestions };
}

async function submitSurveyResponse(validatedSurvey, deps = {}) {
  const fetchQuestions = deps.getActiveQuestions || (async () => (await getActiveSurveyStructure()).questions);
  const pool = deps.pool || getPool();

  const activeQuestions = await fetchQuestions();
  const normalizedAnswers = validateAnswersAgainstQuestions(validatedSurvey.answers, activeQuestions);

  const responseUuid = crypto.randomUUID();
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [respResult] = await conn.execute(
      `INSERT INTO survey_responses
         (response_uuid, consent_given, consent_version, age_group, is_under_18, is_under_13, guardian_consent_given, submission_token)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        responseUuid,
        1,
        'v1.0',
        validatedSurvey.ageGroup,
        validatedSurvey.isUnder18 ? 1 : 0,
        validatedSurvey.isUnder13 ? 1 : 0,
        validatedSurvey.guardianConsentGiven ? 1 : 0,
        validatedSurvey.submissionToken,
      ]
    );

    const responseId = respResult.insertId;

    await conn.execute(
      `INSERT INTO survey_consent_records
         (response_id, participant_consent, guardian_consent, age_group, consent_version)
       VALUES (?, ?, ?, ?, ?)`,
      [
        responseId,
        1,
        validatedSurvey.guardianConsentGiven ? 1 : 0,
        validatedSurvey.ageGroup,
        'v1.0',
      ]
    );

    for (const ans of normalizedAnswers) {
      await conn.execute(
        `INSERT INTO survey_response_answers (response_id, question_id, answer_value)
         VALUES (?, ?, ?)`,
        [responseId, ans.questionId, ans.value]
      );
    }

    await conn.commit();

    return {
      responseUuid,
      answerCount: normalizedAnswers.length,
      submittedAt: new Date().toISOString(),
    };
  } catch (err) {
    await conn.rollback();
    if (err.code === 'ER_DUP_ENTRY') {
      throw new AppError('Duplicate submission detected. Your response has already been recorded.', 409);
    }
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = {
  getActiveSurveyStructure,
  submitSurveyResponse,
};
