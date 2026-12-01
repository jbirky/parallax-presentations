// AI apps signing in to /mcp with Parallax as the authorization server
// (AUTH_PROVIDER=better-auth: server/auth's mcp, cimd and jwt plugins, and
// server/mcp/oauth.js createBetterAuthOAuth), the MCP authorization flow end
// to end, as claude.ai and ChatGPT ran it in phase 0. The app registers by
// dynamic registration here (a CIMD document needs a public https address);
// the person signs in with Better Auth's test helpers. Against the Postgres
// in TEST_DATABASE_URL; needs Node 22.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('crypto')
const { DB, startCloudServer, BETTER_AUTH_TEST_SECRET } = require('./helpers')

const nodeMajor = Number(process.versions.node.split('.')[0])
const skip = !DB ? 'TEST_DATABASE_URL is not set' : nodeMajor < 22 ? 'Better Auth needs Node 22' : false

// helpers.js clears PARALLAX_PUBLIC_URL, so the site is prod's
const ORIGIN = 'https://parallax-presentations.com'
const REDIRECT = 'http://127.0.0.1:9999/callback'
const b64u = buf => Buffer.from(buf).toString('base64url')
// A response's JSON, or an error saying what came instead
async function jsonOf(res) {
  const text = await res.text()
  try { return JSON.parse(text) } catch { throw new Error(`${res.url} answered ${res.status}: ${text.slice(0, 300)}`) }
}

describe('AI apps signing in to /mcp with Better Auth', { skip }, () => {
  let t, ctx, as, client
  const mail = []
  const realFetch = globalThis.fetch

  before(async () => {
    t = await startCloudServer({ env: {
      AUTH_PROVIDER: 'better-auth', BETTER_AUTH_SECRET: BETTER_AUTH_TEST_SECRET,
      GITHUB_CLIENT_ID: 'gh-test-client', GITHUB_CLIENT_SECRET: 'gh-test-secret',
      RESEND_API_KEY: 're_test', PARALLAX_EMAIL_FROM: 'Parallax <test@parallax.test>',
    } })
    globalThis.fetch = async (url, opts = {}) => {
      if (String(url) !== 'https://api.resend.com/emails') return realFetch(url, opts)
      mail.push(JSON.parse(opts.body))
      return new Response(JSON.stringify({ id: 'email' }), { status: 200 })
    }
    ctx = await require('../auth').getAuth().$context
  })
  after(async () => {
    globalThis.fetch = realFetch
    for (const k of ['RESEND_API_KEY', 'PARALLAX_EMAIL_FROM']) delete process.env[k]
    await t?.stop()
  })

  // The site's public addresses, reached at the test server
  const local = url => url.replace(ORIGIN, t.base)

  async function rpc(token, method, params = {}) {
    const res = await fetch(`${t.base}/mcp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json', Accept: 'application/json, text/event-stream',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(method !== 'initialize' && { 'MCP-Protocol-Version': '2025-11-25' }),
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    })
    const text = await res.text()
    const data = text.startsWith('{') ? text : (text.split('\n').filter(l => l.startsWith('data:')).pop() || 'data:null').slice(5)
    return { status: res.status, body: JSON.parse(data), challenge: res.headers.get('www-authenticate') }
  }
  const initialize = token => rpc(token, 'initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'test', version: '1' } })

  async function signedIn(name) {
    const user = await ctx.test.saveUser(ctx.test.createUser({ email: `${t.user(name)}@test.local`, name, emailVerified: true }))
    const { headers } = await ctx.test.login({ userId: user.id })
    return { user, cookie: headers.get('cookie') }
  }

  // The authorize request an app sends the browser to, with PKCE and the resource
  function authorizeUrl({ state = 'st', challenge }) {
    const url = new URL(local(as.authorization_endpoint))
    Object.entries({
      response_type: 'code', client_id: client.client_id, redirect_uri: REDIRECT, scope: 'openid profile email offline_access',
      state, code_challenge: challenge, code_challenge_method: 'S256', resource: `${ORIGIN}/mcp`,
    }).forEach(([k, v]) => url.searchParams.set(k, v))
    return url
  }
  // Where the authorize endpoint sends the browser: a 302 for a browser's
  // navigation, { redirect, url } for a script's request; either way, the URL
  async function browse(url, cookie) {
    const res = await fetch(url, { redirect: 'manual', headers: { accept: 'text/html', 'sec-fetch-mode': 'navigate', ...(cookie && { cookie }) } })
    const to = res.status === 302 ? res.headers.get('location') : (await res.json().catch(() => ({}))).url
    assert.ok(to, `authorize answered ${res.status}`)
    return new URL(to, ORIGIN)
  }
  const consent = (cookie, query, accept = true) => fetch(`${t.base}/api/auth/oauth2/consent`, {
    method: 'POST', headers: { cookie, origin: ORIGIN, 'content-type': 'application/json' }, body: JSON.stringify({ accept, oauth_query: query }),
  }).then(jsonOf)
  const token = form => fetch(local(as.token_endpoint), { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(form) }).then(async r => ({ status: r.status, body: await jsonOf(r) }))

  // An app connected by `name`: its tokens
  async function connect(name) {
    const { user, cookie } = await signedIn(name)
    const verifier = b64u(crypto.randomBytes(32))
    const challenge = b64u(crypto.createHash('sha256').update(verifier).digest())
    const toConsent = await browse(authorizeUrl({ challenge }), cookie)
    const { url } = await consent(cookie, toConsent.search.slice(1))
    const code = new URL(url).searchParams.get('code')
    const tokens = await token({ grant_type: 'authorization_code', code, redirect_uri: REDIRECT, client_id: client.client_id, code_verifier: verifier, resource: `${ORIGIN}/mcp` })
    return { user, cookie, ...tokens.body }
  }

  it('says where to sign in: the 401, the resource metadata, the authorization server metadata', async () => {
    const none = await initialize(null)
    assert.equal(none.status, 401)
    assert.equal(none.challenge, `Bearer resource_metadata="${ORIGIN}/.well-known/oauth-protected-resource/mcp"`)

    const prm = await (await fetch(`${t.base}/.well-known/oauth-protected-resource/mcp`)).json()
    assert.equal(prm.resource, `${ORIGIN}/mcp`)
    assert.deepEqual(prm.authorization_servers, [`${ORIGIN}/api/auth`])

    as = await (await fetch(`${t.base}/.well-known/oauth-authorization-server/api/auth`)).json()
    assert.equal(as.issuer, `${ORIGIN}/api/auth`)
    assert.equal(as.client_id_metadata_document_supported, true)
    assert.ok(as.code_challenge_methods_supported.includes('S256'))
    assert.ok(as.registration_endpoint)
    // The bare path answers the same, for apps written to an older spec
    assert.equal((await (await fetch(`${t.base}/.well-known/oauth-authorization-server`)).json()).issuer, as.issuer)
    assert.equal((await (await fetch(`${t.base}/.well-known/openid-configuration/api/auth`)).json()).issuer, as.issuer)
    // A browser-based app may read these from its own page
    const cors = await fetch(`${t.base}/.well-known/oauth-authorization-server/api/auth`, { headers: { origin: 'https://inspector.example' } })
    assert.equal(cors.headers.get('access-control-allow-origin'), '*')
  })

  it('registers an app, signs the person in, asks their consent, and gives the app tokens for /mcp', async () => {
    const reg = await fetch(local(as.registration_endpoint), {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ client_name: 'Test agent', redirect_uris: [REDIRECT], grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none' }),
    })
    client = await reg.json()
    assert.equal(reg.status, 201, JSON.stringify(client))
    assert.ok(client.client_id)

    // Not signed in: to the sign-in page, with the signed query
    const verifier = b64u(crypto.randomBytes(32))
    const challenge = b64u(crypto.createHash('sha256').update(verifier).digest())
    const signIn = await browse(authorizeUrl({ challenge }))
    assert.equal(signIn.pathname, '/sign-in')
    assert.ok(signIn.searchParams.get('sig'))
    // Signing in there with Google or GitHub carries the query through
    const social = await fetch(`${t.base}/api/auth/sign-in/social`, {
      method: 'POST', headers: { origin: ORIGIN, 'content-type': 'application/json' },
      body: JSON.stringify({ provider: 'github', callbackURL: '/dashboard', oauth_query: signIn.search.slice(1) }),
    })
    assert.equal(social.status, 200, await social.clone().text())
    assert.match((await social.json()).url, /^https:\/\/github\.com\/login\/oauth\/authorize\?/)
    // …and refuses one that was changed
    const forged = new URLSearchParams(signIn.search)
    forged.set('client_id', 'someone-else')
    const refused = await fetch(`${t.base}/api/auth/sign-in/social`, {
      method: 'POST', headers: { origin: ORIGIN, 'content-type': 'application/json' },
      body: JSON.stringify({ provider: 'github', callbackURL: '/dashboard', oauth_query: forged.toString() }),
    })
    assert.notEqual(refused.status, 200)
    // …and so does signing up there with an emailed code, going on to consent
    const address = `newcomer-${t.run}@example.org`
    const post = (path, body) => fetch(`${t.base}/api/auth${path}`, { method: 'POST', headers: { origin: ORIGIN, 'content-type': 'application/json' }, body: JSON.stringify(body) })
    assert.equal((await post('/email-otp/send-verification-otp', { email: address, type: 'sign-in' })).status, 200)
    const code = /\b(\d{6})\b/.exec(mail.findLast(m => m.to[0] === address).subject)[1]
    const viaEmail = await post('/sign-in/email-otp', { email: address, otp: code, oauth_query: signIn.search.slice(1) })
    const next = await viaEmail.json()
    assert.equal(viaEmail.status, 200, JSON.stringify(next))
    assert.equal(new URL(next.url, ORIGIN).pathname, '/oauth/consent')

    // Signed in: to the consent page
    const { user, cookie } = await signedIn('ada')
    const toConsent = await browse(authorizeUrl({ challenge, state: 'abc' }), cookie)
    assert.equal(toConsent.pathname, '/oauth/consent')
    assert.equal(toConsent.searchParams.get('client_id'), client.client_id)
    const app = await (await fetch(`${t.base}/api/auth/oauth2/public-client?client_id=${encodeURIComponent(client.client_id)}`, { headers: { cookie } })).json()
    assert.equal(app.client_name, 'Test agent')

    const { url } = await consent(cookie, toConsent.search.slice(1))
    const back = new URL(url)
    assert.equal(back.origin + back.pathname, REDIRECT)
    assert.equal(back.searchParams.get('state'), 'abc')

    const tokens = await token({ grant_type: 'authorization_code', code: back.searchParams.get('code'), redirect_uri: REDIRECT, client_id: client.client_id, code_verifier: verifier, resource: `${ORIGIN}/mcp` })
    assert.equal(tokens.status, 200, JSON.stringify(tokens.body))
    assert.ok(tokens.body.refresh_token)
    const claims = JSON.parse(Buffer.from(tokens.body.access_token.split('.')[1], 'base64url'))
    assert.equal(claims.sub, user.id)
    assert.equal(claims.azp, client.client_id)
    assert.ok([].concat(claims.aud).includes(`${ORIGIN}/mcp`))

    // The app works in the account, and shows under AI access by its name
    const init = await initialize(tokens.body.access_token)
    assert.equal(init.status, 200, JSON.stringify(init.body))
    const tools = await rpc(tokens.body.access_token, 'tools/list')
    assert.ok(tools.body.result.tools.some(tool => tool.name === 'list_decks'))
    const { rows } = await t.pool.query(
      `SELECT a.name, a.oauth_client FROM ai_tokens a JOIN users u ON u.id = a.user_id WHERE u.auth_id = $1`, [user.id])
    assert.deepEqual(rows, [{ name: 'Test agent', oauth_client: client.client_id }])
    const { rows: [account] } = await t.pool.query('SELECT auth_provider FROM users WHERE auth_id = $1', [user.id])
    assert.equal(account.auth_provider, 'better-auth')
  })

  it('refreshes the access token', async () => {
    const first = await connect('grace')
    const next = await token({ grant_type: 'refresh_token', refresh_token: first.refresh_token, client_id: client.client_id, resource: `${ORIGIN}/mcp` })
    assert.equal(next.status, 200, JSON.stringify(next.body))
    assert.notEqual(next.body.access_token, first.access_token)
    assert.equal((await initialize(next.body.access_token)).status, 200)
    assert.notEqual(next.body.refresh_token, first.refresh_token, 'the refresh token is rotated')
    // Sent again at once (an app refreshing twice in a race), the spent
    // token replays the same answer instead of minting more (the mcp
    // plugin's refreshTokenReuseInterval)
    const again = await token({ grant_type: 'refresh_token', refresh_token: first.refresh_token, client_id: client.client_id, resource: `${ORIGIN}/mcp` })
    assert.equal(again.body.access_token, next.body.access_token)
  })

  it('lets one app server refresh tokens for many people a minute', () => {
    // claude.ai's and ChatGPT's servers make every user's token requests
    const { authOptions } = require('../auth')
    const rules = authOptions({ origin: ORIGIN, secret: 'x'.repeat(32), env: {} }).plugins.flatMap(p => p.rateLimit || [])
    const rule = path => rules.find(r => r.pathMatcher(path))
    assert.ok(rule('/oauth2/token').max >= 600 && rule('/oauth2/token').window === 60)
    assert.ok(rule('/oauth2/revoke').max >= 300)
    assert.equal(rule('/oauth2/register').max, 5, 'registration stays tight')
  })

  it('refuses tokens that aren’t access tokens for /mcp', async () => {
    const { access_token, cookie } = await connect('mallory')
    const tampered = access_token.slice(0, -6) + 'AAAAAA'
    const bad = await initialize(tampered)
    assert.equal(bad.status, 401)
    assert.equal(bad.challenge, `Bearer error="invalid_token", resource_metadata="${ORIGIN}/.well-known/oauth-protected-resource/mcp"`)
    // The browser's API token, signed in as the same person, is not one
    const session = await (await fetch(`${t.base}/api/session-token`, { headers: { cookie } })).json()
    assert.equal((await initialize(session.token)).status, 401)
    // Nor is a token for the userinfo endpoint alone, or any other audience
    const { SignJWT } = require('jose')
    const forged = await new SignJWT({ azp: client.client_id, scope: 'openid' }).setProtectedHeader({ alg: 'HS256', typ: 'at+jwt' })
      .setIssuer(`${ORIGIN}/api/auth`).setAudience(`${ORIGIN}/mcp`).setSubject('x').setIssuedAt().setExpirationTime('5m').sign(crypto.randomBytes(32))
    assert.equal((await initialize(forged)).status, 401)
    // The session JWT route of Better Auth's jwt plugin is off
    assert.equal((await fetch(`${t.base}/api/auth/token`, { headers: { cookie } })).status, 404)
  })

  it('goes back to the app with access_denied when the person denies it', async () => {
    const { cookie } = await signedIn('linus')
    const challenge = b64u(crypto.createHash('sha256').update('v'.repeat(43)).digest())
    const toConsent = await browse(authorizeUrl({ challenge }), cookie)
    const { url } = await consent(cookie, toConsent.search.slice(1), false)
    assert.equal(new URL(url).searchParams.get('error'), 'access_denied')
  })

  it('refuses a consent whose query was changed', async () => {
    const { cookie } = await signedIn('eve')
    const challenge = b64u(crypto.createHash('sha256').update('w'.repeat(43)).digest())
    const query = (await browse(authorizeUrl({ challenge }), cookie)).searchParams
    query.set('redirect_uri', 'https://evil.example/callback')
    const r = await fetch(`${t.base}/api/auth/oauth2/consent`, {
      method: 'POST', headers: { cookie, origin: ORIGIN, 'content-type': 'application/json' }, body: JSON.stringify({ accept: true, oauth_query: query.toString() }),
    })
    assert.notEqual(r.status, 200)
  })

  it('stops an app the person turned off under AI access', async () => {
    const { access_token, user } = await connect('ida')
    assert.equal((await initialize(access_token)).status, 200)
    const { rows: [app] } = await t.pool.query('SELECT a.id FROM ai_tokens a JOIN users u ON u.id = a.user_id WHERE u.auth_id = $1', [user.id])
    const { headers } = await ctx.test.login({ userId: user.id })
    const api = await (await fetch(`${t.base}/api/session-token`, { headers: { cookie: headers.get('cookie') } })).json()
    const off = await fetch(`${t.base}/api/me/ai-tokens/${app.id}`, { method: 'DELETE', headers: { authorization: `Bearer ${api.token}` } })
    assert.equal(off.status, 200, await off.text())
    assert.equal((await initialize(access_token)).status, 403)
  })
})
