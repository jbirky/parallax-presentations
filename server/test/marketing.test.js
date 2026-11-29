// News and offers by email (services/marketing.js): saying yes or no, copying
// it to Resend's contacts (a fake Resend in place of fetch), Resend's
// webhook, and deleted accounts. Needs TEST_DATABASE_URL, like
// collaboration.test.js.

const { describe, it, before, after, beforeEach } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('crypto')
const { DB, startCloudServer } = require('./helpers')

const skip = DB ? false : 'TEST_DATABASE_URL is not set'
const SECRET = 'whsec_' + Buffer.from('test-webhook-key-0123456789').toString('base64')

// Resend's contacts, by lowercased email, and every call made to them
function fakeResend() {
  const fake = { contacts: new Map(), calls: [], fail: false }
  const realFetch = globalThis.fetch
  fake.install = () => {
    globalThis.fetch = async (url, opts = {}) => {
      if (!String(url).startsWith('https://api.resend.com/contacts')) return realFetch(url, opts)
      const method = opts.method || 'GET'
      const key = decodeURIComponent(String(url).slice('https://api.resend.com/contacts'.length).replace(/^\//, '')).toLowerCase()
      const body = opts.body ? JSON.parse(opts.body) : null
      fake.calls.push([method, key, body])
      const reply = (status, json) => new Response(JSON.stringify(json), { status, headers: { 'Content-Type': 'application/json' } })
      if (fake.fail) return reply(500, { message: 'down' })
      if (method === 'POST') { fake.contacts.set(body.email.toLowerCase(), { ...body }); return reply(200, { object: 'contact', id: 'c1' }) }
      if (!fake.contacts.has(key)) return reply(404, { message: 'Contact not found' })
      if (method === 'PATCH') { Object.assign(fake.contacts.get(key), body); return reply(200, { object: 'contact', id: 'c1' }) }
      if (method === 'DELETE') { fake.contacts.delete(key); return reply(200, { object: 'contact', deleted: true }) }
      return reply(405, {})
    }
  }
  fake.restore = () => { globalThis.fetch = realFetch }
  return fake
}

function signed(body, { secret = SECRET, at = Math.floor(Date.now() / 1000), id = `msg_${crypto.randomUUID()}` } = {}) {
  const raw = JSON.stringify(body)
  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64')
  const sig = crypto.createHmac('sha256', key).update(`${id}.${at}.${raw}`).digest('base64')
  return { raw, headers: { 'Content-Type': 'application/json', 'svix-id': id, 'svix-timestamp': String(at), 'svix-signature': `v1,bogus v1,${sig}` } }
}

describe('news email', { skip }, () => {
  let t, call, pool, base, resend, ada, bea, admin
  const email = who => `${who}@test.local`
  const row = async who => (await pool.query(
    'SELECT marketing_opt_in_at, marketing_changed_at, marketing_synced_at FROM users WHERE auth_id = $1', [who])).rows[0]
  const prefs = (who, optedIn) => call(who, 'PUT', '/api/me/email-preferences', { optedIn })
  const webhook = (body, opts) => {
    const { raw, headers } = signed(body, opts)
    return fetch(`${base}/api/email/webhook`, { method: 'POST', headers, body: raw }).then(async r => ({ status: r.status, body: await r.json() }))
  }

  before(async () => {
    resend = fakeResend()
    resend.install()
    t = await startCloudServer()
    ;({ call, pool, base } = t)
    ;[ada, bea, admin] = ['news-ada', 'news-bea', 'news-admin'].map(t.user)
    process.env.ADMIN_USER_IDS = admin
    for (const who of [ada, bea, admin]) await call(who, 'GET', '/api/me')
  })
  after(async () => {
    resend.restore()
    for (const k of ['PARALLAX_MARKETING_SYNC', 'RESEND_API_KEY', 'RESEND_WEBHOOK_SECRET', 'RESEND_SEGMENT_ID']) delete process.env[k]
    await t?.stop()
  })
  beforeEach(() => { resend.calls.length = 0; resend.fail = false })

  it('starts at no, and is said yes or no by the account itself', async () => {
    assert.deepEqual((await call(ada, 'GET', '/api/me/email-preferences')).body, { optedIn: false, at: null })
    assert.equal((await call(ada, 'GET', '/api/me')).body.marketingEmail, false)
    assert.equal((await call(null, 'GET', '/api/me/email-preferences')).status, 401)
    assert.equal((await call(ada, 'PUT', '/api/me/email-preferences', { optedIn: 'yes' })).status, 400)

    const yes = await prefs(ada, true)
    assert.equal(yes.body.optedIn, true)
    assert.equal((await call(ada, 'GET', '/api/me')).body.marketingEmail, true)
    // Copying is off: nothing reaches Resend, and the choice waits
    assert.deepEqual(resend.calls, [])
    const r = await row(ada)
    assert.ok(r.marketing_opt_in_at && r.marketing_changed_at && !r.marketing_synced_at)
  })

  it('copies waiting choices to Resend once copying is on, and later ones at once', async () => {
    Object.assign(process.env, { PARALLAX_MARKETING_SYNC: 'on', RESEND_API_KEY: 're_test', RESEND_SEGMENT_ID: 'seg_1' })
    const marketing = require('../services/marketing')
    const db = { query: (...a) => pool.query(...a) }
    assert.ok(await marketing.syncPending(db) >= 1)
    assert.deepEqual(resend.contacts.get(email(ada)), { email: email(ada), unsubscribed: false, first_name: ada, last_name: '', segments: [{ id: 'seg_1' }] })
    assert.equal(await marketing.syncPending(db, { userId: (await pool.query('SELECT id FROM users WHERE auth_id = $1', [ada])).rows[0].id }), 0)

    // Someone who never said yes isn't sent to Resend at all
    await prefs(bea, false)
    assert.ok(!resend.calls.some(c => c[1] === email(bea)))

    // No: the contact is unsubscribed, at once
    resend.calls.length = 0
    await prefs(ada, false)
    assert.equal(resend.contacts.get(email(ada)).unsubscribed, true)
    // Yes again: updated, not made twice
    await prefs(ada, true)
    assert.equal(resend.contacts.get(email(ada)).unsubscribed, false)
    assert.deepEqual(resend.calls.map(c => c[0]), ['PATCH', 'PATCH'])
  })

  it('keeps a choice Resend didn\'t take, for the next try', async () => {
    resend.fail = true
    assert.equal((await prefs(ada, false)).status, 200)
    assert.equal(resend.contacts.get(email(ada)).unsubscribed, false)
    const r = await row(ada)
    assert.ok(r.marketing_synced_at < r.marketing_changed_at)
    const admin_ = (await call(admin, 'GET', '/api/admin/promotions')).body.email
    assert.equal(admin_.pending >= 1, true)
    assert.equal(admin_.sync, true)

    resend.fail = false
    const marketing = require('../services/marketing')
    await marketing.syncPending({ query: (...a) => pool.query(...a) })
    assert.equal(resend.contacts.get(email(ada)).unsubscribed, true)
  })

  it('takes unsubscribes and spam complaints from Resend\'s signed webhook', async () => {
    await prefs(ada, true)
    // Without a secret there's no webhook
    assert.equal((await webhook({ type: 'contact.updated', data: { email: email(ada), unsubscribed: true } })).status, 404)
    process.env.RESEND_WEBHOOK_SECRET = SECRET

    // Wrong key, or too old: refused
    assert.equal((await webhook({ type: 'contact.updated', data: { email: email(ada), unsubscribed: true } }, { secret: 'whsec_' + Buffer.from('other').toString('base64') })).status, 400)
    assert.equal((await webhook({ type: 'contact.updated', data: { email: email(ada), unsubscribed: true } }, { at: Math.floor(Date.now() / 1000) - 3600 })).status, 400)
    assert.equal((await call(ada, 'GET', '/api/me/email-preferences')).body.optedIn, true)

    // A contact.updated that isn't an unsubscribe changes nothing
    assert.equal((await webhook({ type: 'contact.updated', data: { email: email(ada), unsubscribed: false } })).status, 200)
    assert.equal((await call(ada, 'GET', '/api/me/email-preferences')).body.optedIn, true)

    assert.equal((await webhook({ type: 'contact.updated', data: { email: email(ada).toUpperCase(), unsubscribed: true } })).status, 200)
    assert.equal((await call(ada, 'GET', '/api/me/email-preferences')).body.optedIn, false)
    const r = await row(ada)
    assert.equal(r.marketing_synced_at.getTime(), r.marketing_changed_at.getTime())

    await prefs(ada, true)
    await webhook({ type: 'email.complained', data: { to: [email(ada)] } })
    assert.equal((await call(ada, 'GET', '/api/me/email-preferences')).body.optedIn, false)
  })

  it('stops when the account is to be deleted, and forgets the contact when it is', async () => {
    await prefs(bea, true)
    assert.ok(resend.contacts.has(email(bea)))
    assert.equal((await call(bea, 'POST', '/api/me/deletion', { confirm: email(bea) })).status, 200)
    assert.equal((await call(bea, 'GET', '/api/me/email-preferences')).body.optedIn, false)
    assert.equal(resend.contacts.get(email(bea)).unsubscribed, true)

    const accountDeletion = require('../services/account-deletion')
    const marketing = require('../services/marketing')
    const { rows: [{ id }] } = await pool.query('SELECT id FROM users WHERE auth_id = $1', [bea])
    await pool.query("UPDATE users SET deletion_scheduled_at = NOW() - interval '1 minute' WHERE id = $1", [id])
    assert.equal(await accountDeletion.deleteAccountNow(pool, id, { stripe: null, forgetMarketing: marketing.forget }), true)
    assert.ok(!resend.contacts.has(email(bea)))
  })

  it('counts yeses for /admin', async () => {
    await prefs(admin, true)
    const s = (await call(admin, 'GET', '/api/admin/promotions')).body.email
    assert.ok(s.optedIn >= 1)
    assert.deepEqual([s.sync, s.segment, s.webhook], [true, true, true])
  })
})
