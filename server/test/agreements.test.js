// The terms and policies an account agrees to (services/agreements.js),
// through the HTTP API against a real Postgres: asked until agreed, asked
// again only after a change that requires it, and refused when a document
// changed meanwhile. Needs TEST_DATABASE_URL, as collaboration.test.js
// describes; the checks of the documents' setup run without it.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const { DB, startCloudServer } = require('./helpers')
const agreements = require('../services/agreements')

const skip = DB ? false : 'TEST_DATABASE_URL is not set'

const doc = (id, version, required = null, file = 'privacy.md') => ({ id, title: id, path: `/${id}`, file, version, required })

describe('the documents to agree to', () => {
  it('are set up correctly as they stand', () => {
    assert.doesNotThrow(() => agreements.checkDocuments(agreements.DOCUMENTS))
  })

  it('refuse a version that isn’t a date, a required date after the version, and a missing page', () => {
    assert.throws(() => agreements.checkDocuments([doc('a', 'v2')]), /YYYY-MM-DD/)
    assert.throws(() => agreements.checkDocuments([doc('a', '2026-12-01', '2026-12-05')]), /no later than version/)
    assert.throws(() => agreements.checkDocuments([doc('a', null, '2026-12-01')]), /version isn’t/)
    assert.throws(() => agreements.checkDocuments([doc('a', '2026-12-01', null, 'nowhere.md')]), /nowhere\.md is missing/)
    assert.doesNotThrow(() => agreements.checkDocuments([doc('a', null), doc('b', '2026-12-05', '2026-12-01')]))
  })
})

describe('agreeing to the terms', { skip }, () => {
  let t, call, before_
  let newcomer, regular

  before(async () => {
    t = await startCloudServer()
    call = t.call
    ;[newcomer, regular] = ['agree-newcomer', 'agree-regular'].map(t.user)
    before_ = agreements.setDocumentsForTest([doc('terms', '2026-12-01'), doc('privacy', '2026-12-01'), doc('unwritten', null)])
  })
  after(() => {
    agreements.setDocumentsForTest(before_)
    return t?.stop()
  })

  const pendingOf = async who => (await call(who, 'GET', '/api/me/agreements')).body.pending

  it('asks a new account for every written document, and stops once they agree', async () => {
    const asked = await pendingOf(newcomer)
    assert.deepEqual(asked.map(d => [d.id, d.version, d.updated]), [['terms', '2026-12-01', false], ['privacy', '2026-12-01', false]])
    // Agreeing to only one, or to an old version, isn't agreeing
    let r = await call(newcomer, 'POST', '/api/me/agreements', { versions: { terms: '2026-12-01' } })
    assert.equal(r.status, 409)
    assert.equal(r.body.code, 'agreement_changed')
    assert.equal((await call(newcomer, 'POST', '/api/me/agreements', {})).status, 400)
    assert.equal((await pendingOf(newcomer)).length, 2)

    r = await call(newcomer, 'POST', '/api/me/agreements', { versions: { terms: '2026-12-01', privacy: '2026-12-01' } })
    assert.equal(r.status, 200, JSON.stringify(r.body))
    assert.deepEqual(r.body.pending, [])
    assert.deepEqual(await pendingOf(newcomer), [])
    const { rows } = await t.pool.query('SELECT document, version FROM agreement_acceptances WHERE user_id = $1 ORDER BY document', [await t.userId(newcomer)])
    assert.deepEqual(rows.map(r => [r.document, r.version]), [['privacy', '2026-12-01'], ['terms', '2026-12-01']])
  })

  it('asks again only after a change that must be agreed to, and keeps the earlier agreement', async () => {
    await call(regular, 'POST', '/api/me/agreements', { versions: { terms: '2026-12-01', privacy: '2026-12-01' } })
    // A small fix: no one is asked again
    agreements.setDocumentsForTest([doc('terms', '2026-12-10'), doc('privacy', '2026-12-01')])
    assert.deepEqual(await pendingOf(regular), [])

    // A change they must agree to
    agreements.setDocumentsForTest([doc('terms', '2026-12-20', '2026-12-20'), doc('privacy', '2026-12-01')])
    const asked = await pendingOf(regular)
    assert.deepEqual(asked.map(d => [d.id, d.version, d.updated]), [['terms', '2026-12-20', true]])
    // Agreeing to the version they read, after it changed again, is refused
    agreements.setDocumentsForTest([doc('terms', '2026-12-21', '2026-12-21'), doc('privacy', '2026-12-01')])
    assert.equal((await call(regular, 'POST', '/api/me/agreements', { versions: { terms: '2026-12-20' } })).status, 409)
    assert.equal((await call(regular, 'POST', '/api/me/agreements', { versions: { terms: '2026-12-21' } })).status, 200)
    assert.deepEqual(await pendingOf(regular), [])
    const { rows } = await t.pool.query("SELECT version FROM agreement_acceptances WHERE user_id = $1 AND document = 'terms' ORDER BY version", [await t.userId(regular)])
    assert.deepEqual(rows.map(r => r.version), ['2026-12-01', '2026-12-21'])
  })

  it('isn’t there for someone signed out', async () => {
    assert.ok([401, 404].includes((await call(null, 'GET', '/api/me/agreements')).status))
  })
})
