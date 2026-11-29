// services/health.js: requests and errors by minute, latency percentiles, and
// the database's state from the site's own queries

const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const { createHealth, isLocalRequest, isDbOutage } = require('../services/health')

function clock(t = Date.UTC(2026, 10, 28, 12, 0, 0)) {
  const c = { t, now: () => c.t }
  return c
}

describe('health', () => {
  it('counts responses by status over 1, 5 and 15 minutes', () => {
    const c = clock()
    const h = createHealth({ now: c.now })
    for (let i = 0; i < 90; i++) h.record(200, 30)
    for (let i = 0; i < 8; i++) h.record(503, 4000)
    h.record(429, 5); h.record(404, 5)
    let w = h.window(5)
    assert.equal(w.requests, 100)
    assert.equal(w.s5xx, 8)
    assert.equal(w.s429, 1)
    assert.equal(w.s4xx, 2)
    assert.equal(w.errorRate, 0.08)
    assert.equal(w.p50Ms, 50)
    assert.equal(w.p95Ms, 5000)
    c.t += 6 * 60000
    h.record(200, 30)
    w = h.window(5)
    assert.equal(w.requests, 1)
    assert.equal(h.window(15).requests, 101)
    c.t += 20 * 60000
    h.record(200, 30)
    assert.equal(h.window(15).requests, 1)
    h.stop()
  })

  it('leaves event streams out of the latency', () => {
    const h = createHealth()
    h.record(200, null)
    const w = h.window(1)
    assert.equal(w.requests, 1)
    assert.equal(w.p95Ms, null)
    h.stop()
  })

  it('is down while the database fails, and up once a query succeeds', async () => {
    const c = clock()
    const h = createHealth({ now: c.now })
    let fail = null
    const pool = { query: async () => { if (fail) throw fail; return { rows: [] } } }
    h.watchPool(pool)
    assert.deepEqual(h.summary(), { ok: true, db: 'unknown' })
    await pool.query('SELECT 1')
    assert.equal(h.dbState(), 'ok')
    // A query's own mistake isn't an outage
    fail = Object.assign(new Error('duplicate key'), { code: '23505' })
    await assert.rejects(pool.query('INSERT'))
    assert.equal(h.dbState(), 'ok')
    c.t += 1000
    fail = Object.assign(new Error('connect ECONNREFUSED'), { code: 'ECONNREFUSED' })
    await assert.rejects(pool.query('SELECT 1'))
    assert.deepEqual(h.summary(), { ok: false, db: 'error' })
    assert.equal(h.details().dbLastError.error, 'ECONNREFUSED')
    // An old error with nothing since no longer counts
    c.t += 6 * 60000
    assert.equal(h.dbState(), 'ok')
    c.t += 1000
    await assert.rejects(pool.query('SELECT 1'))
    fail = null
    c.t += 1000
    await pool.query('SELECT 1')
    assert.equal(h.dbState(), 'ok')
    h.stop()
  })

  it('tells outages from query errors', () => {
    assert.equal(isDbOutage({ code: '08006' }), true)
    assert.equal(isDbOutage({ code: '53300' }), true)
    assert.equal(isDbOutage({ code: '57P01' }), true)
    assert.equal(isDbOutage({ code: '42P01' }), false)
    assert.equal(isDbOutage(new Error('Connection terminated unexpectedly')), true)
  })

  it('shows the numbers only to this machine', () => {
    assert.equal(isLocalRequest({ headers: {} }), true)
    assert.equal(isLocalRequest({ headers: { 'cf-connecting-ip': '203.0.113.7' } }), false)
    assert.equal(isLocalRequest({ headers: { 'x-forwarded-for': '203.0.113.7' } }), false)
  })
})
