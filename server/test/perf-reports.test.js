// The nightly performance run's reports: sent with PERF_REPORT_TOKEN to
// POST /api/perf/reports, read on /admin's Performance tab. Against a real
// Postgres, as helpers.js describes; skipped without TEST_DATABASE_URL.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const { DB, startCloudServer } = require('./helpers')

const skip = DB ? false : 'TEST_DATABASE_URL is not set'
const TOKEN = 'perf-test-token'
let t, admin, someone

const report = (at, extra = {}) => ({ at, sha: 'abc1234', metrics: 120, failing: [], html: `<!doctype html><title>${at}</title>`, ...extra })
const send = (body, token = TOKEN) => fetch(`${t.base}/api/perf/reports`, {
  method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body),
})

describe('performance reports', { skip }, () => {
  before(async () => {
    t = await startCloudServer()
    admin = t.user('admin')
    someone = t.user('someone')
    process.env.ADMIN_USER_IDS = admin
    await t.call(admin, 'GET', '/api/me')
    await t.call(someone, 'GET', '/api/me')
    await t.pool.query('DELETE FROM perf_reports')
  })
  after(async () => {
    await t.pool.query('DELETE FROM perf_reports')
    delete process.env.PERF_REPORT_TOKEN
    await t.stop()
  })

  it('takes none until the server has a token, then only with it', async () => {
    delete process.env.PERF_REPORT_TOKEN
    assert.equal((await send(report('2026-12-01T04:30:00Z'))).status, 404)
    assert.deepEqual((await t.call(admin, 'GET', '/api/admin/perf')).body, { configured: false, runs: [], latest: null })
    process.env.PERF_REPORT_TOKEN = TOKEN
    assert.equal((await send(report('2026-12-01T04:30:00Z'), 'wrong')).status, 401)
    assert.equal((await send(report('2026-12-01T04:30:00Z'), null)).status, 401)
    assert.equal((await send({ sha: 'abc' })).status, 400)
  })

  it('keeps each run, the newest page only, for admins only', async () => {
    const failing = [{ key: 'chromium/heavy/ttfs', value: 2100, unit: 'ms', why: 'over its budget of 2000' }]
    { const r = await send(report('2026-12-01T04:30:00Z')); assert.equal(r.status, 201, await r.text()) }
    assert.equal((await send(report('2026-12-02T04:30:00Z', { failing, sha: 'def5678' }))).status, 201)
    // Sent again: replaced, not added
    assert.equal((await send(report('2026-12-02T04:30:00Z', { failing, sha: 'def5678' }))).status, 201)
    assert.equal((await t.call(someone, 'GET', '/api/admin/perf')).status, 404)
    const { status, body } = await t.call(admin, 'GET', '/api/admin/perf')
    assert.equal(status, 200)
    assert.equal(body.configured, true)
    assert.deepEqual(body.runs.map(r => [r.at, r.sha, r.failing]), [['2026-12-02T04:30:00.000Z', 'def5678', 1], ['2026-12-01T04:30:00.000Z', 'abc1234', 0]])
    assert.deepEqual(body.latest.failing, failing)
    assert.match(body.latest.html, /2026-12-02/)
    const { rows } = await t.pool.query('SELECT COUNT(html)::int AS pages FROM perf_reports')
    assert.equal(rows[0].pages, 1)
  })
})
