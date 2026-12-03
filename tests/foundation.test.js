const { describe, it, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

process.env.NODE_ENV = 'test';

const app = require('../app');
const { validateDbConfig, formatDbError, closePool } = require('../config/db');

describe('VisionScope Phase 3 Foundation', () => {
  after(async () => {
    await closePool();
  });

  const pages = [
    { path: '/', text: 'VisionScope' },
    { path: '/research', text: 'Research Overview' },
    { path: '/education', text: 'Vision Health Education' },
    { path: '/lifestyle', text: 'Lifestyle &amp; Visual Comfort Awareness' },
    { path: '/survey', text: 'Voluntary Research Survey' },
    { path: '/dashboard', text: 'Research Analytics Dashboard' },
    { path: '/admin/login', text: 'Administrator Access' },
  ];

  for (const page of pages) {
    it(`GET ${page.path} renders EJS template with 200`, async () => {
      const res = await request(app).get(page.path);
      assert.equal(res.status, 200);
      assert.match(res.headers['content-type'], /text\/html/);
      assert.ok(res.text.includes(page.text), `Expected "${page.text}" in ${page.path}`);
    });
  }

  it('serves compiled static Tailwind CSS and JS assets', async () => {
    const cssRes = await request(app).get('/css/tailwind.css');
    assert.equal(cssRes.status, 200);
    assert.match(cssRes.headers['content-type'], /text\/css/);

    const jsRes = await request(app).get('/js/main.js');
    assert.equal(jsRes.status, 200);
    assert.match(jsRes.headers['content-type'], /javascript/);
  });

  it('returns 404 HTML page for unknown web routes and JSON for /api routes', async () => {
    const htmlRes = await request(app).get('/non-existent-page');
    assert.equal(htmlRes.status, 404);
    assert.ok(htmlRes.text.includes('Error 404'));

    const apiRes = await request(app).get('/api/non-existent');
    assert.equal(apiRes.status, 404);
    assert.equal(apiRes.body.error, 'Resource not found');
  });

  it('GET /health returns structured health JSON', async () => {
    const res = await request(app).get('/health');
    assert.ok([200, 503].includes(res.status));
    assert.equal(res.body.service, 'VisionScope');
    assert.ok('database' in res.body);
    assert.equal(typeof res.body.database.ok, 'boolean');
  });

  it('produces clear errors for invalid database configuration', () => {
    const missing = validateDbConfig({ host: '', database: '', user: '', password: '' });
    assert.deepEqual(missing, ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD']);

    assert.match(formatDbError({ code: 'ECONNREFUSED' }), /Unable to reach MySQL/);
    assert.match(formatDbError({ code: 'ER_ACCESS_DENIED_ERROR' }), /authentication failed/);
    assert.match(formatDbError({ code: 'ER_BAD_DB_ERROR' }), /does not exist/);
  });
});
