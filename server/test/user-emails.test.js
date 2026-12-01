// More email addresses on an account, verified with a code
// (services/user-emails.js, /api/me/emails), and the education price
// counting them; against the Postgres in TEST_DATABASE_URL. Resend is faked.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const { DB, startCloudServer } = require('./helpers')

describe('added email addresses', { skip: !DB && 'TEST_DATABASE_URL is not set' }, () => {
  let t, call, education, sent
  const realFetch = globalThis.fetch

  before(async () => {
    t = await startCloudServer()
    call = t.call
    education = require('../services/education')
    Object.assign(process.env, { RESEND_API_KEY: 're_test', PARALLAX_EMAIL_FROM: 'Parallax <test@parallax.test>' })
    sent = []
    globalThis.fetch = async (url, opts = {}) => {
      if (String(url) !== 'https://api.resend.com/emails') return realFetch(url, opts)
      const body = JSON.parse(opts.body)
      sent.push({ to: body.to[0], subject: body.subject, text: body.text, code: /\b(\d{6})\b/.exec(body.subject)?.[1] })
      return new Response(JSON.stringify({ id: `email-${sent.length}` }), { status: 200 })
    }
  })

  after(async () => {
    globalThis.fetch = realFetch
    delete process.env.RESEND_API_KEY
    delete process.env.PARALLAX_EMAIL_FROM
    await t?.stop()
  })

  const lastCode = to => [...sent].reverse().find(m => m.to === to)?.code
  // A minute has passed since the last code to this address
  const aMinuteLater = email => t.pool.query("UPDATE user_emails SET code_sent_at = NOW() - interval '2 minutes' WHERE lower(email) = $1", [email])

  it('adds an address once its emailed code is entered', async () => {
    const kim = t.user('kim')
    assert.equal((await call(kim, 'GET', '/api/me')).status, 200)
    const school = `kim-${t.run}@cs.uw.edu`

    const add = await call(kim, 'POST', '/api/me/emails', { email: ` ${school.toUpperCase()} ` })
    assert.equal(add.status, 201, JSON.stringify(add.body))
    assert.deepEqual(add.body, { email: school, minutes: 15 })
    const message = sent.at(-1)
    assert.equal(message.to, school)
    assert.match(message.subject, /^\d{6} is your Parallax verification code$/)
    assert.match(message.text, /15 minutes/)

    let list = await call(kim, 'GET', '/api/me/emails')
    assert.equal(list.body.signInEmail, `${kim}@test.local`)
    assert.deepEqual(list.body.emails, [{ email: school, verified: false, pending: true }])

    const wrong = String((Number(message.code) + 1) % 1_000_000).padStart(6, '0')
    const miss = await call(kim, 'POST', '/api/me/emails/verify', { email: school, code: wrong })
    assert.equal(miss.status, 400)
    assert.equal(miss.body.error, 'That code isn’t right. 4 tries left.')

    const hit = await call(kim, 'POST', '/api/me/emails/verify', { email: school, code: message.code })
    assert.deepEqual(hit.body, { email: school, verified: true })
    list = await call(kim, 'GET', '/api/me/emails')
    assert.deepEqual(list.body.emails, [{ email: school, verified: true, pending: false }])
    const { rows: [row] } = await t.pool.query('SELECT code_hash FROM user_emails WHERE lower(email) = $1', [school])
    assert.equal(row.code_hash, null)
  })

  it('counts a verified added school address for the education price', async () => {
    const lee = t.user('lee')
    await call(lee, 'GET', '/api/me')
    const account = { userId: await t.userId(lee), authId: lee, provider: 'clerk' }
    assert.deepEqual(await education.educationFor(t.pool, account), { eligible: false, domain: null })

    const school = `lee-${t.run}@unimelb.edu.au`
    await call(lee, 'POST', '/api/me/emails', { email: school })
    assert.deepEqual(await education.educationFor(t.pool, account), { eligible: false, domain: null }, 'not before it is verified')
    await call(lee, 'POST', '/api/me/emails/verify', { email: school, code: lastCode(school) })
    assert.deepEqual(await education.educationFor(t.pool, account), { eligible: true, domain: 'unimelb.edu.au' })
  })

  it('takes five wrong codes, then needs a new one, sent no sooner than a minute later', async () => {
    const max = t.user('max')
    await call(max, 'GET', '/api/me')
    const email = `max-${t.run}@school.edu`
    await call(max, 'POST', '/api/me/emails', { email })
    const code = lastCode(email)
    const wrong = code === '000000' ? '111111' : '000000'
    for (let i = 0; i < 5; i++) await call(max, 'POST', '/api/me/emails/verify', { email, code: wrong })
    const locked = await call(max, 'POST', '/api/me/emails/verify', { email, code })
    assert.equal(locked.status, 400)
    assert.equal(locked.body.error, 'Too many wrong codes. Send a new one.')

    const tooSoon = await call(max, 'POST', '/api/me/emails', { email })
    assert.equal(tooSoon.status, 429)
    await aMinuteLater(email)
    assert.equal((await call(max, 'POST', '/api/me/emails', { email })).status, 201)
    assert.notEqual(lastCode(email), undefined)
    assert.equal((await call(max, 'POST', '/api/me/emails/verify', { email, code })).status, code === lastCode(email) ? 200 : 400, 'the old code is gone')
    assert.equal((await call(max, 'POST', '/api/me/emails/verify', { email, code: lastCode(email) })).status, 200)
  })

  it('refuses an expired code', async () => {
    const ann = t.user('ann')
    await call(ann, 'GET', '/api/me')
    const email = `ann-${t.run}@school.edu`
    await call(ann, 'POST', '/api/me/emails', { email })
    await t.pool.query("UPDATE user_emails SET code_expires_at = NOW() - interval '1 second' WHERE lower(email) = $1", [email])
    const res = await call(ann, 'POST', '/api/me/emails/verify', { email, code: lastCode(email) })
    assert.equal(res.status, 400)
    assert.equal(res.body.error, 'That code has expired. Send a new one.')
  })

  it('refuses the sign-in address, a non-address, and one verified on another account', async () => {
    const bo = t.user('bo')
    const cy = t.user('cy')
    for (const who of [bo, cy]) await call(who, 'GET', '/api/me')
    assert.equal((await call(bo, 'POST', '/api/me/emails', { email: `${bo}@test.local` })).status, 400)
    assert.equal((await call(bo, 'POST', '/api/me/emails', { email: 'not an address' })).status, 400)

    const shared = `shared-${t.run}@school.edu`
    // Both may ask; the first to verify keeps it
    await call(bo, 'POST', '/api/me/emails', { email: shared })
    const boCode = lastCode(shared)
    await call(cy, 'POST', '/api/me/emails', { email: shared })
    const cyCode = lastCode(shared)
    assert.equal((await call(cy, 'POST', '/api/me/emails/verify', { email: shared, code: cyCode })).status, 200)
    const late = await call(bo, 'POST', '/api/me/emails/verify', { email: shared, code: boCode })
    assert.equal(late.status, 409)
    await t.pool.query("UPDATE user_emails SET code_sent_at = NULL WHERE lower(email) = $1", [shared])
    assert.equal((await call(bo, 'POST', '/api/me/emails', { email: shared })).status, 409)
  })

  it('removes an address, and keeps no more than five', async () => {
    const dee = t.user('dee')
    await call(dee, 'GET', '/api/me')
    for (let i = 1; i <= 5; i++) assert.equal((await call(dee, 'POST', '/api/me/emails', { email: `dee${i}-${t.run}@school.edu` })).status, 201)
    const sixth = await call(dee, 'POST', '/api/me/emails', { email: `dee6-${t.run}@school.edu` })
    assert.equal(sixth.status, 400)
    assert.equal((await call(dee, 'DELETE', `/api/me/emails/${encodeURIComponent(`dee1-${t.run}@school.edu`)}`)).status, 200)
    assert.equal((await call(dee, 'GET', '/api/me/emails')).body.emails.length, 4)
    assert.equal((await call(dee, 'DELETE', `/api/me/emails/${encodeURIComponent('nobody@school.edu')}`)).status, 404)
  })

  it('says so when the code can’t be sent, and lets you ask again at once', async () => {
    const eve = t.user('eve')
    await call(eve, 'GET', '/api/me')
    const email = `eve-${t.run}@school.edu`
    const working = globalThis.fetch
    globalThis.fetch = async (url, opts) => (String(url) === 'https://api.resend.com/emails'
      ? new Response(JSON.stringify({ message: 'Resend is down' }), { status: 500 }) : working(url, opts))
    const failed = await call(eve, 'POST', '/api/me/emails', { email })
    globalThis.fetch = working
    assert.equal(failed.status, 502)
    assert.match(failed.body.error, /Resend is down/)
    assert.equal((await call(eve, 'POST', '/api/me/emails', { email })).status, 201)
  })

  it('needs the server to send email', async () => {
    const fay = t.user('fay')
    await call(fay, 'GET', '/api/me')
    delete process.env.RESEND_API_KEY
    const res = await call(fay, 'POST', '/api/me/emails', { email: `fay-${t.run}@school.edu` })
    process.env.RESEND_API_KEY = 're_test'
    assert.equal(res.status, 503)
    assert.equal((await call(fay, 'GET', '/api/me/emails')).body.canSend, true)
  })
})
