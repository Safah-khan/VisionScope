const { describe, it, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

process.env.NODE_ENV = 'test';

const app = require('../app');
const { closePool } = require('../config/db');
const { validateAnswersAgainstQuestions } = require('../middleware/surveyValidation');
const { submitSurveyResponse } = require('../services/surveyService');
const { escapeCsvCell } = require('../services/adminSurveyService');

const SAMPLE_QUESTIONS = [
  {
    id: 1,
    question_code: 'uses_corrective_lenses',
    question_text: 'Do you wear glasses?',
    question_type: 'single_choice',
    options_json: ['Yes', 'No'],
    is_required: 1,
  },
  {
    id: 2,
    question_code: 'known_vision_condition',
    question_text: 'Known conditions?',
    question_type: 'multi_choice',
    options_json: ['Myopia', 'None'],
    is_required: 1,
  },
];

const VALID_TOKEN = 'a'.repeat(64);

describe('Phase 4: Research Survey & Admin Protection', () => {
  after(async () => {
    await closePool();
  });

  it('rejects submission when participant consent is not provided', async () => {
    const res = await request(app)
      .post('/api/survey/submit')
      .send({
        consent_given: false,
        age_group: '18_24',
        submission_token: VALID_TOKEN,
        answers: { 1: 'No' },
      });
    assert.equal(res.status, 400);
    assert.match(res.body.error, /consent/i);
  });

  it('rejects underage (under_13 and 13_17) submission without guardian consent', async () => {
    for (const age of ['under_13', '13_17']) {
      const res = await request(app)
        .post('/api/survey/submit')
        .send({
          consent_given: true,
          guardian_consent_given: false,
          age_group: age,
          submission_token: VALID_TOKEN,
          answers: { 1: 'No' },
        });
      assert.equal(res.status, 400);
      assert.match(res.body.error, /guardian/i);
    }
  });

  it('rejects invalid age group and unexpected request fields', async () => {
    const badAge = await request(app)
      .post('/api/survey/submit')
      .send({
        consent_given: true,
        age_group: '999_invalid',
        submission_token: VALID_TOKEN,
        answers: {},
      });
    assert.equal(badAge.status, 400);

    const extraField = await request(app)
      .post('/api/survey/submit')
      .send({
        consent_given: true,
        age_group: '18_24',
        submission_token: VALID_TOKEN,
        answers: {},
        email: 'should_not_be_allowed@example.com',
      });
    assert.equal(extraField.status, 400);
    assert.match(extraField.body.error, /Unexpected request fields/i);
  });

  it('validates required answers, valid options, and rejects invalid question IDs', () => {
    assert.throws(
      () => validateAnswersAgainstQuestions({ 1: 'Yes' }, SAMPLE_QUESTIONS),
      /Answer required/i
    );
    assert.throws(
      () => validateAnswersAgainstQuestions({ 1: 'InvalidOption', 2: ['Myopia'] }, SAMPLE_QUESTIONS),
      /Invalid option/i
    );
    assert.throws(
      () => validateAnswersAgainstQuestions({ 999: 'Yes', 1: 'Yes', 2: ['Myopia'] }, SAMPLE_QUESTIONS),
      /Invalid or inactive question ID/i
    );

    const ok = validateAnswersAgainstQuestions({ 1: 'Yes', 2: ['Myopia'] }, SAMPLE_QUESTIONS);
    assert.equal(ok.length, 2);
    assert.equal(ok[1].value, '["Myopia"]');
  });

  it('submits valid survey transactionally and handles duplicate & DB errors', async () => {
    const executedSql = [];
    let released = false;
    let committed = false;
    const mockPool = {
      async getConnection() {
        return {
          async beginTransaction() {},
          async execute(sql) {
            executedSql.push(sql);
            return [{ insertId: 42 }];
          },
          async commit() {
            committed = true;
          },
          async rollback() {},
          release() {
            released = true;
          },
        };
      },
    };

    const result = await submitSurveyResponse(
      {
        consentGiven: true,
        guardianConsentGiven: true,
        ageGroup: 'under_13',
        isUnder18: true,
        isUnder13: true,
        submissionToken: VALID_TOKEN,
        answers: { 1: 'Yes', 2: ['Myopia'] },
      },
      { pool: mockPool, getActiveQuestions: async () => SAMPLE_QUESTIONS }
    );

    assert.ok(result.responseUuid);
    assert.equal(result.answerCount, 2);
    assert.equal(committed, true);
    assert.equal(released, true);
    assert.equal(executedSql.length, 4); // 1 response + 1 consent + 2 answers

    // Duplicate submission (ER_DUP_ENTRY) -> 409
    let rolledBackDup = false;
    const dupPool = {
      async getConnection() {
        return {
          async beginTransaction() {},
          async execute() {
            const err = new Error('Duplicate entry');
            err.code = 'ER_DUP_ENTRY';
            throw err;
          },
          async commit() {},
          async rollback() {
            rolledBackDup = true;
          },
          release() {},
        };
      },
    };

    await assert.rejects(
      () =>
        submitSurveyResponse(
          {
            consentGiven: true,
            guardianConsentGiven: false,
            ageGroup: '25_34',
            isUnder18: false,
            isUnder13: false,
            submissionToken: VALID_TOKEN,
            answers: { 1: 'No', 2: ['None'] },
          },
          { pool: dupPool, getActiveQuestions: async () => SAMPLE_QUESTIONS }
        ),
      (err) => err.statusCode === 409 && rolledBackDup
    );
  });

  it('protects admin survey routes from unauthenticated access', async () => {
    const pageRes = await request(app).get('/admin/survey');
    assert.equal(pageRes.status, 302);
    assert.equal(pageRes.headers.location, '/admin/login');

    const csvRes = await request(app).get('/admin/survey/export.csv');
    assert.equal(csvRes.status, 302);

    const apiRes = await request(app)
      .post('/admin/survey/questions')
      .set('Accept', 'application/json')
      .send({ question_text: 'Test?' });
    assert.equal(apiRes.status, 401);
  });

  it('escapes CSV cells and prevents formula injection', () => {
    assert.equal(escapeCsvCell('simple'), 'simple');
    assert.equal(escapeCsvCell('a,b'), '"a,b"');
    assert.equal(escapeCsvCell('=CMD()'), "'=CMD()");
    assert.equal(escapeCsvCell('+123'), "'+123");
  });
});
