// Problem reports (services/issue-reports.js) and request ids
// (services/request-id.js). The checks run anywhere; the HTTP API against a
// real Postgres needs TEST_DATABASE_URL, as collaboration.test.js describes.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const { DB, startCloudServer } = require('./helpers')
const { cleanReport, createLimiter, notify } = require('../services/issue-reports')

const skip = DB ? false : 'TEST_DATABASE_URL is not set'

describe('checking a problem report', () => {
  it('needs a title, and keeps only the context it knows', () => {
    assert.throws(() => cleanReport({ title: '  ' }), /what went wrong/)
    assert.throws(() => cleanReport({ title: 'x', email: 'nope' }), /email/)
    const r = cleanReport({
      category: 'presenting', title: ' Slides skip ', body: 'b', email: 'a@b.co',
      context: { path: '/mcp/secret123/x?token=abc#h', presentationId: 'not-a-uuid', viewport: '1280x720', mode: 'cloud', cookie: 'x', userAgent: 'UA' },
      error: { message: 'boom', stack: 's'.repeat(9000), extra: 1 },
    })
    assert.equal(r.category, 'presenting')
    assert.equal(r.title, 'Slides skip')
    assert.deepEqual(r.context, { path: '/mcp/…/x', viewport: '1280x720', mode: 'cloud', userAgent: 'UA' })
    assert.equal(r.error.message, 'boom')
    assert.equal(r.error.stack.length, 8000)
    assert.equal(r.error.extra, undefined)
    assert.equal(cleanReport({ title: 't', category: 'made-up' }).category, 'other')
    assert.equal(cleanReport({ title: 't' }).error, null)
  })

  it('takes five an hour from one sender', () => {
    let t = 0
    const allow = createLimiter({ now: () => t })
    for (let i = 0; i < 5; i++) assert.equal(allow('a'), true)
    assert.equal(allow('a'), false)
    assert.equal(allow('b'), true)
    t += 60 * 60 * 1000
    assert.equal(allow('a'), true)
  })

  it('pings ntfy with the number and category, not what was written', async () => {
    let sent = null
    const ok = await notify({ id: 7, category: 'export' }, { url: 'https://ntfy.example/t', origin: 'https://site', fetchImpl: async (url, opts) => { sent = { url, ...opts }; return { ok: true } } })
    assert.equal(ok, true)
    assert.equal(sent.headers.Title, 'Parallax: problem report #7')
    assert.equal(sent.headers.Click, 'https://site/admin#reports')
    assert.match(sent.body, /Import or export/)
    assert.equal(await notify({ id: 1, category: 'bug' }, { url: '' }), false)
  })
})

describe('problem reports', { skip }, () => {
  let t, call, siteAdmin, reporter, other

  before(async () => {
    t = await startCloudServer()
    call = t.call
    ;[siteAdmin, reporter, other] = ['reports-admin', 'reports-sender', 'reports-other'].map(t.user)
    process.env.ADMIN_USER_IDS = siteAdmin
    delete process.env.NTFY_URL
  })
  after(() => t?.stop())

  it('takes a report from an account and from someone signed out', async () => {
    const res = await call(reporter, 'POST', '/api/reports', { category: 'bug', title: `Graph vanished ${t.run}`, body: 'After undo', context: { path: '/dashboard/x?y=1' } })
    assert.equal(res.status, 201, JSON.stringify(res.body))
    assert.ok(res.body.id > 0)
    const anon = await call(null, 'POST', '/api/reports', { title: `Crash on landing ${t.run}`, email: 'visitor@example.com', error: { message: 'x is undefined' } })
    assert.equal(anon.status, 201, JSON.stringify(anon.body))
    assert.equal((await call(reporter, 'POST', '/api/reports', { title: '' })).status, 400)
  })

  it('sends an X-Request-Id with every response', async () => {
    const res = await fetch(`${t.base}/api/health`)
    assert.match(res.headers.get('x-request-id') || '', /^[0-9a-f]{12}$/)
  })

  it('lists reports to admins only, and changes their status', async () => {
    assert.equal((await call(other, 'GET', '/api/admin/reports')).status, 404)
    const list = await call(siteAdmin, 'GET', '/api/admin/reports?status=all')
    assert.equal(list.status, 200)
    const mine = list.body.reports.find(r => r.title === `Graph vanished ${t.run}`)
    assert.equal(mine.sender, 'account')
    assert.equal(mine.email, `${reporter}@test.local`)
    assert.equal(mine.context.path, '/dashboard/x')
    const anon = list.body.reports.find(r => r.title === `Crash on landing ${t.run}`)
    assert.equal(anon.sender, 'anonymous')
    assert.equal(anon.email, 'visitor@example.com')
    assert.equal(anon.error.message, 'x is undefined')

    assert.equal((await call(other, 'PATCH', `/api/admin/reports/${mine.id}`, { status: 'fixed' })).status, 404)
    assert.equal((await call(siteAdmin, 'PATCH', `/api/admin/reports/${mine.id}`, { status: 'done' })).status, 400)
    const set = await call(siteAdmin, 'PATCH', `/api/admin/reports/${mine.id}`, { status: 'fixed' })
    assert.equal(set.status, 200)
    assert.equal(set.body.status, 'fixed')
    const fixed = await call(siteAdmin, 'GET', '/api/admin/reports?status=fixed')
    assert.ok(fixed.body.reports.some(r => r.id === mine.id))
    assert.ok(fixed.body.counts.fixed >= 1)
  })

  it('refuses a sixth report in an hour', async () => {
    const sender = t.user('reports-flood')
    for (let i = 0; i < 5; i++) assert.equal((await call(sender, 'POST', '/api/reports', { title: `n${i}` })).status, 201)
    const res = await call(sender, 'POST', '/api/reports', { title: 'n5' })
    assert.equal(res.status, 429)
    assert.match(res.body.error, /support@parallax-presentations\.com/)
  })
})
