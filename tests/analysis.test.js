const { describe, it, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const ejs = require('ejs');
const path = require('node:path');

process.env.NODE_ENV = 'test';

const app = require('../app');
const { closePool } = require('../config/db');
const { runPythonAnalysis } = require('../services/analysisService');

describe('Phase 5: Statistical Analysis & Dashboard', () => {
  after(async () => {
    await closePool();
  });

  it('GET /dashboard renders verified statistical dashboard', async () => {
    const res = await request(app).get('/dashboard');
    assert.equal(res.status, 200);
    assert.ok(res.text.includes('Research Analytics Dashboard'));
    assert.ok(res.text.includes('19,934'));
    assert.ok(res.text.includes('Pilot Survey (Google Form'));
  });

  it('GET /api/analysis/summary returns structured JSON summary', async () => {
    const res = await request(app).get('/api/analysis/summary');
    assert.equal(res.status, 200);
    assert.equal(res.body.hasData, true);
    assert.equal(res.body.statistics.sample_size, 19934);
    assert.ok(Array.isArray(res.body.statistics.research_questions));
  });

  it('POST /api/admin/analysis/run requires admin authentication', async () => {
    const res = await request(app)
      .post('/api/admin/analysis/run')
      .set('Accept', 'application/json')
      .send({ datasetKey: 'harvard_dataverse_sili', analysisType: 'statistics' });
    assert.equal(res.status, 401);
  });

  it('rejects invalid dataset or analysis identifiers', async () => {
    await assert.rejects(
      () => runPythonAnalysis({ datasetKey: 'bad_dataset', analysisType: 'statistics' }),
      (err) => err.statusCode === 400
    );
    await assert.rejects(
      () => runPythonAnalysis({ datasetKey: 'harvard_dataverse_sili', analysisType: 'rm -rf' }),
      (err) => err.statusCode === 400
    );
  });

  it('handles Python process failure and timeout cleanly', async () => {
    await assert.rejects(
      () =>
        runPythonAnalysis(
          { datasetKey: 'harvard_dataverse_sili', analysisType: 'statistics' },
          {
            execFileAsync: async () => {
              throw new Error('python crashed');
            },
          }
        ),
      (err) => err.statusCode === 500
    );

    await assert.rejects(
      () =>
        runPythonAnalysis(
          { datasetKey: 'harvard_dataverse_sili', analysisType: 'statistics' },
          {
            execFileAsync: async () => {
              const e = new Error('timed out');
              e.killed = true;
              throw e;
            },
          }
        ),
      (err) => err.statusCode === 504
    );
  });

  it('renders clean empty state when dashboard summary hasData is false', async () => {
    const html = await ejs.renderFile(path.join(__dirname, '..', 'views', 'pages', 'dashboard.ejs'), {
      title: 'Dashboard',
      activePage: 'dashboard',
      summary: { hasData: false, processing: null, statistics: null, pilotSurvey: null },
    });
    assert.ok(html.includes('No Analysis Results Available Yet'));
  });
});
