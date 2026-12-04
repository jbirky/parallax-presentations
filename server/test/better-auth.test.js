// Signing in with Better Auth (AUTH_PROVIDER=better-auth, server/auth),
// against the Postgres in TEST_DATABASE_URL. Users and sessions come from
// Better Auth's test helpers (ctx.test) instead of Google or GitHub. Needs
// Node 22: Better Auth ships only as ES modules, and Hocuspocus needs it too.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('crypto')
const Y = require('yjs')
const { DB, startCloudServer, BETTER_AUTH_TEST_SECRET } = require('./helpers')

const nodeMajor = Number(process.versions.node.split('.')[0])
const skip = !DB ? 'TEST_DATABASE_URL is not set' : nodeMajor < 22 ? 'Better Auth needs Node 22' : false

// helpers.js clears PARALLAX_PUBLIC_URL, so the site is prod's
const ORIGIN = 'https://parallax-presentations.com'

describe('signing in with Better Auth', { skip }, () => {
  let t, ctx, tokens
  const providers = []
  const mail = []
  const realFetch = globalThis.fetch

  before(async () => {
    t = await startCloudServer({ env: {
      AUTH_PROVIDER: 'better-auth', BETTER_AUTH_SECRET: BETTER_AUTH_TEST_SECRET,
      GITHUB_CLIENT_ID: 'gh-test-client', GITHUB_CLIENT_SECRET: 'gh-test-secret',
      GOOGLE_CLIENT_ID: 'google-test-client', GOOGLE_CLIENT_SECRET: 'google-test-secret',
      // Email sign-in is on when the server sends email; Resend is faked below
      RESEND_API_KEY: 're_test', PARALLAX_EMAIL_FROM: 'Parallax <test@parallax.test>',
    } })
    globalThis.fetch = async (url, opts = {}) => {
      if (String(url) !== 'https://api.resend.com/emails') return realFetch(url, opts)
      const body = JSON.parse(opts.body)
      mail.push({ to: body.to[0], subject: body.subject, text: body.text, code: /\b(\d{6})\b/.exec(body.subject)?.[1] })
      return new Response(JSON.stringify({ id: `email-${mail.length}` }), { status: 200 })
    }
    ctx = await require('../auth').getAuth().$context
    tokens = require('../auth/tokens')
  })

  after(async () => {
    globalThis.fetch = realFetch
    for (const k of ['RESEND_API_KEY', 'PARALLAX_EMAIL_FROM']) delete process.env[k]
    for (const provider of providers) provider.destroy()
    delete process.env.ADMIN_USER_IDS
    await t?.stop()
  })

  // A person signed in with Better Auth: their auth_user and session cookie
  async function signedIn(name) {
    const user = await ctx.test.saveUser(ctx.test.createUser({ email: `${t.user(name)}@test.local`, name, emailVerified: true }))
    const { headers } = await ctx.test.login({ userId: user.id })
    return { user, cookie: headers.get('cookie') }
  }

  async function sessionToken(cookie) {
    const res = await fetch(`${t.base}/api/session-token`, { headers: cookie ? { cookie } : {} })
    return { status: res.status, body: await res.json(), cache: res.headers.get('cache-control') }
  }

  async function api(token, method, url, body) {
    const res = await fetch(t.base + url, {
      method,
      headers: { ...(token && { authorization: `Bearer ${token}` }), ...(body && { 'content-type': 'application/json' }) },
      body: body && JSON.stringify(body),
    })
    let json = null
    try { json = await res.json() } catch {}
    return { status: res.status, body: json }
  }

  it('sends sign-ins to GitHub and Google, coming back to this site', async () => {
    const start = provider => fetch(`${t.base}/api/auth/sign-in/social`, {
      method: 'POST', headers: { origin: ORIGIN, 'content-type': 'application/json' },
      body: JSON.stringify({ provider, callbackURL: '/dashboard' }),
    }).then(r => r.json())
    const github = new URL((await start('github')).url)
    assert.equal(github.origin + github.pathname, 'https://github.com/login/oauth/authorize')
    assert.equal(github.searchParams.get('client_id'), 'gh-test-client')
    assert.equal(github.searchParams.get('redirect_uri'), `${ORIGIN}/api/auth/callback/github`)
    assert.ok(github.searchParams.get('scope').split(' ').includes('user:email'))
    const google = new URL((await start('google')).url)
    assert.equal(google.hostname, 'accounts.google.com')
    assert.equal(google.searchParams.get('redirect_uri'), `${ORIGIN}/api/auth/callback/google`)
    assert.equal(google.searchParams.get('prompt'), 'select_account')
  })

  it('trades the session cookie for a short-lived bearer token', async () => {
    const { user, cookie } = await signedIn('ada')
    const res = await sessionToken(cookie)
    assert.equal(res.status, 200)
    assert.equal(res.cache, 'no-store')
    const claims = await tokens.verifyToken(res.body.token, { origin: ORIGIN })
    assert.equal(claims.sub, user.id)
    assert.ok(res.body.expiresAt > Date.now() + 9 * 60_000)

    assert.equal((await sessionToken(null)).status, 401)
    assert.equal((await sessionToken('better-auth.session_token=forged.value')).status, 401)
  })

  it('signs in to the API with the token, making one account from the Better Auth profile', async () => {
    const { user, cookie } = await signedIn('grace')
    const { token } = (await sessionToken(cookie)).body
    const first = await api(token, 'GET', '/api/me')
    assert.equal(first.status, 200, JSON.stringify(first.body))
    assert.equal((await api(token, 'GET', '/api/me')).body.id, first.body.id)

    const { rows } = await t.pool.query('SELECT id, email, name, auth_provider FROM users WHERE auth_id = $1', [user.id])
    assert.equal(rows.length, 1)
    assert.deepEqual(rows[0], { id: first.body.id, email: user.email, name: 'grace', auth_provider: 'better-auth' })
  })

  it('makes one account when the first requests come at once', async () => {
    const { user, cookie } = await signedIn('twins')
    const { token } = (await sessionToken(cookie)).body
    const results = await Promise.all([1, 2, 3, 4].map(() => api(token, 'GET', '/api/me')))
    assert.deepEqual(results.map(r => r.status), [200, 200, 200, 200])
    assert.equal(new Set(results.map(r => r.body.id)).size, 1)
    const { rows } = await t.pool.query('SELECT count(*)::int AS n FROM users WHERE auth_id = $1', [user.id])
    assert.equal(rows[0].n, 1)
  })

  it('refuses requests without a token of its own', async () => {
    const { user } = await signedIn('mallory')
    assert.equal((await api(null, 'GET', '/api/me')).status, 401)
    const expired = await tokens.mintToken({ userId: user.id, sessionId: 's', origin: ORIGIN, ttl: -60 })
    assert.equal((await api(expired.token, 'GET', '/api/me')).status, 401)
    const otherSite = await tokens.mintToken({ userId: user.id, sessionId: 's', origin: 'https://dev.parallax-presentations.com' })
    assert.equal((await api(otherSite.token, 'GET', '/api/me')).status, 401)
    assert.equal((await api('not-a-token', 'GET', '/api/me')).status, 401)
    // Clerk is off: the stub's X-Test-User header means nothing
    assert.equal((await t.call(t.user('mallory'), 'GET', '/api/me')).status, 401)
  })

  it('gives no new token once the session is signed out', async () => {
    const { cookie } = await signedIn('linus')
    assert.equal((await sessionToken(cookie)).status, 200)
    const out = await fetch(`${t.base}/api/auth/sign-out`, { method: 'POST', headers: { cookie, origin: ORIGIN, 'content-type': 'application/json' }, body: '{}' })
    assert.equal(out.status, 200, await out.text())
    assert.equal((await sessionToken(cookie)).status, 401)
  })

  it('lists admins by account UUID', async () => {
    const { cookie } = await signedIn('root')
    const { token } = (await sessionToken(cookie)).body
    const me = await api(token, 'GET', '/api/me')
    assert.equal(me.body.isAdmin, false)
    process.env.ADMIN_USER_IDS = `someone-else, ${me.body.id}`
    assert.equal((await api(token, 'GET', '/api/me')).body.isAdmin, true)
    delete process.env.ADMIN_USER_IDS
  })

  it('counts the verified sign-in address for the education price, not an unverified one', async () => {
    const education = require('../services/education')
    const signUp = async (email, emailVerified) => {
      const user = await ctx.test.saveUser(ctx.test.createUser({ email, name: 'Student', emailVerified }))
      const { headers } = await ctx.test.login({ userId: user.id })
      const { token } = (await sessionToken(headers.get('cookie'))).body
      const me = await api(token, 'GET', '/api/me')
      return { userId: me.body.id, authId: user.id, provider: 'better-auth' }
    }
    assert.deepEqual(await education.educationFor(t.pool, await signUp(`kim-${t.run}@cs.uw.edu`, true)), { eligible: true, domain: 'cs.uw.edu' })
    assert.deepEqual(await education.educationFor(t.pool, await signUp(`lee-${t.run}@ox.ac.uk`, false)), { eligible: false, domain: null })
    assert.deepEqual(await education.educationFor(t.pool, await signUp(`max-${t.run}@gmail.com`, true)), { eligible: false, domain: null })
  })

  it('disconnects a sign-in the way the Account dialog asks, but not the last one', async () => {
    const { user, cookie } = await signedIn('unlinker')
    await ctx.internalAdapter.linkAccount({ userId: user.id, providerId: 'github', accountId: `gh-u-${t.run}` })
    await ctx.internalAdapter.linkAccount({ userId: user.id, providerId: 'google', accountId: `g-u-${t.run}` })
    const call = (method, path, body) => fetch(`${t.base}/api/auth${path}`, {
      method, headers: { origin: ORIGIN, cookie, 'content-type': 'application/json' }, ...(body && { body: JSON.stringify(body) }),
    })
    const list = async () => (await (await call('GET', '/list-accounts')).json()).map(a => ({ id: a.id, providerId: a.providerId }))
    const accounts = await list()
    assert.deepEqual(accounts.map(a => a.providerId).sort(), ['github', 'google'])
    const github = accounts.find(a => a.providerId === 'github')
    const res = await call('POST', '/unlink-account', { accountId: github.id })
    assert.equal(res.status, 200, await res.clone().text())
    assert.deepEqual((await list()).map(a => a.providerId), ['google'])
    const google = (await list())[0]
    assert.equal((await call('POST', '/unlink-account', { accountId: google.id })).status, 400, 'the only way back in stays')
  })

  it('deletes the Better Auth user, its sessions and sign-ins, with the account', async () => {
    const accountDeletion = require('../services/account-deletion')
    const { user, cookie } = await signedIn('leaver')
    await ctx.internalAdapter.linkAccount({ userId: user.id, providerId: 'github', accountId: `gh-${t.run}` })
    const { token } = (await sessionToken(cookie)).body
    const me = (await api(token, 'GET', '/api/me')).body
    await t.pool.query("INSERT INTO user_emails (user_id, email, verified_at) VALUES ($1, $2, NOW())", [me.id, `leaver-${t.run}@school.edu`])
    assert.equal((await api(token, 'POST', '/api/me/deletion', { confirm: user.email })).status, 200)
    await t.pool.query("UPDATE users SET deletion_scheduled_at = NOW() - interval '1 minute' WHERE id = $1", [me.id])

    assert.equal(await accountDeletion.deleteAccountNow(t.pool, me.id, { stripe: null }), true)
    const count = async (table, column, id) => (await t.pool.query(`SELECT count(*)::int AS n FROM ${table} WHERE ${column} = $1`, [id])).rows[0].n
    assert.equal(await count('users', 'id', me.id), 0)
    assert.equal(await count('user_emails', 'user_id', me.id), 0)
    assert.equal(await count('auth_user', 'id', user.id), 0)
    assert.equal(await count('auth_session', 'user_id', user.id), 0)
    assert.equal(await count('auth_account', 'user_id', user.id), 0)
    assert.equal((await sessionToken(cookie)).status, 401)
  })

  it('signs a person moved from Clerk in to their own account, decks and all', async () => {
    const seed = require('../auth/seed-from-clerk')
    const userId = crypto.randomUUID()
    const address = `moved-${t.run}@gmail.com`
    await t.pool.query("INSERT INTO users (id, email, name, auth_provider, auth_id) VALUES ($1, $2, 'Moved', 'clerk', $3)", [userId, address, `user_moved_${t.run}`])
    await t.pool.query("INSERT INTO presentations (id, user_id, title, data) VALUES ($1, $2, 'From Clerk days', '{}')", [crypto.randomUUID(), userId])
    const clerkClient = { users: { getUserList: async () => ({ data: [{
      id: `user_moved_${t.run}`, firstName: 'Moved', lastName: '', primaryEmailAddressId: 'e1',
      emailAddresses: [{ id: 'e1', emailAddress: address, verification: { status: 'verified' } }],
      externalAccounts: [{ provider: 'oauth_google', providerUserId: `g-moved-${t.run}` }],
    }] }) } }
    await seed.seedFromClerk({ pool: t.pool, clerkClient, apply: true })
    const { rows: [{ auth_id: authId }] } = await t.pool.query('SELECT auth_id FROM users WHERE id = $1', [userId])

    const { headers } = await ctx.test.login({ userId: authId })
    const { token } = (await sessionToken(headers.get('cookie'))).body
    const me = await api(token, 'GET', '/api/me')
    assert.equal(me.body.id, userId)
    const decks = await api(token, 'GET', '/api/presentations')
    assert.ok(decks.body.some(d => d.title === 'From Clerk days'))
  })

  // Signing in, or up, with an emailed code
  const authPost = (path, body) => fetch(`${t.base}/api/auth${path}`, {
    method: 'POST', headers: { origin: ORIGIN, 'content-type': 'application/json' }, body: JSON.stringify(body),
  })
  async function emailCode(address) {
    const sent = await authPost('/email-otp/send-verification-otp', { email: address, type: 'sign-in' })
    assert.equal(sent.status, 200, await sent.clone().text())
    const message = mail.findLast(m => m.to === address)
    assert.ok(message, 'a code was emailed')
    return message
  }
  const cookieOf = res => res.headers.getSetCookie().map(c => c.split(';')[0]).join('; ')

  it('signs up with a code emailed to the address, naming the account after it', async () => {
    const address = `nora-${t.run}@example.org`
    const message = await emailCode(address)
    assert.equal(message.subject, `${message.code} is your Parallax sign-in code`)
    assert.match(message.text, /10 minutes/)

    const wrong = await authPost('/sign-in/email-otp', { email: address, otp: message.code === '000000' ? '111111' : '000000' })
    assert.equal(wrong.status, 400)
    assert.equal((await wrong.json()).code, 'INVALID_OTP')

    const signIn = await authPost('/sign-in/email-otp', { email: address, otp: message.code })
    assert.equal(signIn.status, 200, await signIn.clone().text())
    const { token } = (await sessionToken(cookieOf(signIn))).body
    const me = await api(token, 'GET', '/api/me')
    assert.equal(me.status, 200)
    const { rows: [account] } = await t.pool.query(
      `SELECT u.name, u.email, u.auth_provider, a.email_verified FROM users u JOIN auth_user a ON a.id = u.auth_id WHERE u.id = $1`, [me.body.id])
    assert.deepEqual(account, { name: `nora-${t.run}`, email: address, auth_provider: 'better-auth', email_verified: true })
    // A code works once
    assert.notEqual((await authPost('/sign-in/email-otp', { email: address, otp: message.code })).status, 200)
  })

  it('signs someone who signed up with Google in to the same account with an emailed code', async () => {
    const { user, cookie } = await signedIn('gail')
    const { token } = (await sessionToken(cookie)).body
    const before = (await api(token, 'GET', '/api/me')).body.id
    const message = await emailCode(user.email)
    const signIn = await authPost('/sign-in/email-otp', { email: user.email, otp: message.code })
    const again = (await sessionToken(cookieOf(signIn))).body.token
    assert.equal((await api(again, 'GET', '/api/me')).body.id, before)
  })

  it('keeps no picture sent with an email-code sign-up', async () => {
    const address = `pix-${t.run}@example.org`
    const message = await emailCode(address)
    const signIn = await authPost('/sign-in/email-otp', { email: address, otp: message.code, name: 'Pix', image: 'https://tracker.example/p.gif' })
    assert.equal(signIn.status, 200, await signIn.clone().text())
    const { rows: [user] } = await t.pool.query('SELECT name, image FROM auth_user WHERE email = $1', [address])
    assert.deepEqual(user, { name: 'Pix', image: null })
  })

  it('sends one address only so many codes an hour, from anywhere', async () => {
    const { CODES_PER_ADDRESS_PER_HOUR } = require('../auth')
    const address = `flood-${t.run}@example.org`
    for (let i = 0; i < CODES_PER_ADDRESS_PER_HOUR; i++) await emailCode(address)
    const sent = mail.length
    const more = await authPost('/email-otp/send-verification-otp', { email: address.toUpperCase(), type: 'sign-in' })
    assert.equal(more.status, 429)
    assert.equal((await more.json()).code, 'TOO_MANY_CODES')
    assert.equal(mail.length, sent, 'no email')
    // Another address is unaffected
    await emailCode(`other-${t.run}@example.org`)
  })

  it('links a Google or GitHub sign-in to an account by email only when the provider verified it', () => {
    const { authOptions } = require('../auth')
    const { accountLinking } = authOptions({ origin: ORIGIN, secret: 'x'.repeat(32), env: {} }).account
    assert.equal(accountLinking.trustedProviders, undefined)
    assert.notEqual(accountLinking.requireLocalEmailVerified, false)
  })

  it('has no password, change-address or change-profile routes', async () => {
    for (const path of ['/email-otp/request-password-reset', '/email-otp/reset-password', '/email-otp/change-email', '/email-otp/request-email-change', '/email-otp/check-verification-otp', '/email-otp/verify-email', '/update-user']) {
      assert.equal((await authPost(path, { email: 'x@example.org' })).status, 404, path)
    }
  })

  it('offers what is set up on the sign-in page', () => {
    const { signInOptions } = require('../auth')
    const env = { GITHUB_CLIENT_ID: 'a', GITHUB_CLIENT_SECRET: 'b' }
    assert.deepEqual(signInOptions(env), { providers: ['github'], email: true, turnstileSiteKey: null })
    assert.deepEqual(signInOptions({ ...env, TURNSTILE_SITE_KEY: 'site', TURNSTILE_SECRET_KEY: 'secret' }).turnstileSiteKey, 'site')
    // In production, email codes need the bot check
    assert.equal(signInOptions({ ...env, NODE_ENV: 'production' }).email, false)
    assert.equal(signInOptions({ ...env, NODE_ENV: 'production', TURNSTILE_SITE_KEY: 'site', TURNSTILE_SECRET_KEY: 'secret' }).email, true)
  })

  // The presenter's window (livePresentInWindow) is a page of the site's own
  // origin that sends no token: its requests carry the session cookie
  it('takes the session cookie from the presenter window of a live session, and only there', async () => {
    const { cookie } = await signedIn('presenter')
    const { token } = (await sessionToken(cookie)).body
    const deck = await api(token, 'POST', '/api/presentations', { title: 'Live talk', slides: [{ id: 'a', elements: [] }, { id: 'b', elements: [] }] })
    assert.equal(deck.status, 201, JSON.stringify(deck.body))
    const { sessionId } = (await api(token, 'POST', `/api/presentations/${deck.body.id}/live/start`)).body
    const slide = (headers) => fetch(`${t.base}/api/live/${sessionId}/slide`, {
      method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: '{"flatIndex":1}',
    })
    assert.equal((await slide({ cookie })).status, 200)
    const stop = new AbortController()
    const feed = await fetch(`${t.base}/api/live/${sessionId}/presenter`, { headers: { cookie }, signal: stop.signal })
    assert.equal(feed.status, 200)
    stop.abort()
    // Someone else's session isn't the presenter's, and no session is no one
    const other = await signedIn('heckler')
    assert.equal((await slide({ cookie: other.cookie })).status, 404)
    assert.equal((await slide({})).status, 401)
    // The rest of the API still wants the token
    assert.equal((await fetch(`${t.base}/api/me`, { headers: { cookie } })).status, 401)
  })

  it('opens live editing with the same token', async () => {
    const { HocuspocusProvider } = require('@hocuspocus/provider')
    const { cookie } = await signedIn('editor')
    const { token } = (await sessionToken(cookie)).body
    const deck = await api(token, 'POST', '/api/presentations', { title: 'Live with Better Auth' })
    assert.equal(deck.status, 201, JSON.stringify(deck.body))

    const connect = tokenSent => new Promise(resolve => {
      const provider = new HocuspocusProvider({
        url: `${t.base.replace('http', 'ws')}/collab`, name: deck.body.id, document: new Y.Doc(), token: tokenSent,
        onSynced: () => resolve('synced'),
        onAuthenticationFailed: () => resolve('refused'),
      })
      providers.push(provider)
    })
    assert.equal(await connect(token), 'synced')
    const expired = await tokens.mintToken({ userId: 'nobody', sessionId: 's', origin: ORIGIN, ttl: -60 })
    assert.equal(await connect(expired.token), 'refused')
  })
})
