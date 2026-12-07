// The server in cloud mode for tests, against the Postgres in
// TEST_DATABASE_URL (a database for tests, with the migrations run). Clerk is
// stubbed out: a request's user is its X-Test-User header, and a live editing
// token is the user's Clerk ID. .env isn't read, and R2 is off.

const assert = require('node:assert/strict')
const path = require('path')
const os = require('os')
const fs = require('fs')
const crypto = require('crypto')

const DB = process.env.TEST_DATABASE_URL
// The test database's certificate is self-signed, so the server (and any
// PgStorage a test makes) mustn't check it, as it would the real database's
const DB_UNVERIFIED = DB && (DB.includes('sslmode=') ? DB : DB + (DB.includes('?') ? '&' : '?') + 'sslmode=no-verify')
const serverDir = path.join(__dirname, '..')

// The test plan's limits: none (startCloudServer's setPlan)
const TEST_PLAN = {
  id: 'test', name: 'Test (no limits)', storageBytes: 1e12, maxPresentations: Infinity, maxFileBytes: null,
  stripePriceId: null, priceLabel: null, public: false, sortOrder: 99, liveDatasets: 1000, minRefresh: 'hourly',
  perSeat: false, minSeats: null, maxTranslations: null, maxCollaborators: null, prices: [],
}

function stub(moduleName, exports) {
  const file = require.resolve(moduleName, { paths: [serverDir] })
  require.cache[file] = { id: file, filename: file, loaded: true, exports, children: [], paths: [] }
}

// Starts the server; resolves to { base, server, pool, run, call, … }.
// env: more environment variables for the server, such as AUTH_PROVIDER, or
// PARALLAX_PUBLIC_URL for a server that is its own site (prod's otherwise),
// with the port it names.
async function startCloudServer({ env = {}, port = 0 } = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'parallax-test-'))
  Object.assign(process.env, {
    PARALLAX_MODE: 'cloud', PARALLAX_DB: 'postgres', DATABASE_URL: DB_UNVERIFIED, NODE_ENV: 'test',
    // Clerk's Frontend API is https://clerk.parallax.test (server/mcp/oauth.js)
    CLERK_PUBLISHABLE_KEY: 'pk_test_' + Buffer.from('clerk.parallax.test$').toString('base64'),
    SLIDES_DATA_DIR: path.join(tmp, 'data'), SLIDES_UPLOADS_DIR: path.join(tmp, 'uploads'),
    // Joining through an invite link doesn't earn the owner Pro, so owners
    // stay on Free; invite-rewards.test.js turns it on
    PARALLAX_INVITE_REWARD_DAYS: '0',
    // Cloud mode won't start without it (index.js)
    PARALLAX_ENCRYPTION_KEY: '0'.repeat(64),
    ...env,
  })
  delete process.env.PARALLAX_STORAGE
  delete process.env.PARALLAX_PUBLIC_URL
  if (env.PARALLAX_PUBLIC_URL) process.env.PARALLAX_PUBLIC_URL = env.PARALLAX_PUBLIC_URL
  stub('dotenv', { config: () => ({ parsed: {} }) })
  // What the server asks Clerk to check, by call
  const clerkOptions = {}
  // The email addresses Clerk has for an account, by auth id; a verified
  // <id>@test.local otherwise
  const clerkEmails = {}
  stub('@clerk/express', {
    clerkMiddleware: options => {
      clerkOptions.middleware = options
      clerkOptions.handler = (req, res, next) => { req.testUser = req.get('X-Test-User') || null; next() }
      return clerkOptions.handler
    },
    getAuth: req => ({ userId: req.testUser }),
    requireAuth: () => (req, res, next) => next(),
    verifyToken: async (token, options) => { clerkOptions.verifyToken = options; return { sub: token } },
    clerkClient: {
      users: { getUser: async id => ({
        emailAddresses: clerkEmails[id] || [{ emailAddress: `${id}@test.local`, verification: { status: 'verified' } }],
        firstName: id, lastName: '', imageUrl: '',
      }) },
      // An OAuth access token Clerk gave an app (server/mcp/oauth.js) is, in
      // these tests, "oat:<Clerk ID>:<client id>"
      authenticateRequest: async (request, options) => {
        clerkOptions.authenticateRequest = { url: request.url, ...options }
        const m = /^Bearer oat:([^:]+):(.+)$/.exec(request.headers.get('authorization') || '')
        return m
          ? { isAuthenticated: true, toAuth: () => ({ tokenType: 'oauth_token', userId: m[1], clientId: m[2], scopes: ['profile'] }) }
          : { isAuthenticated: false, toAuth: () => ({ tokenType: 'oauth_token', userId: null, clientId: null }) }
      },
      oauthApplications: { get: async id => ({ name: `App ${id}` }) },
    },
  })
  // The server's cleanup timers mustn't keep the tests running
  const setIntervalBefore = global.setInterval
  global.setInterval = (...args) => setIntervalBefore(...args).unref()
  const { app, attachLiveEditing } = require('../index.js')
  global.setInterval = setIntervalBefore

  const server = await new Promise(resolve => {
    const s = app.listen(port, '127.0.0.1', () => resolve(s))
  })
  attachLiveEditing(server)
  const base = `http://127.0.0.1:${server.address().port}`
  const { Pool } = require('pg')
  const pool = new Pool({ connectionString: DB, ssl: { rejectUnauthorized: false } })
  const run = crypto.randomBytes(4).toString('hex')

  async function call(who, method, url, body, headers = {}) {
    const raw = Buffer.isBuffer(body)
    const res = await fetch(base + url, {
      method,
      headers: {
        ...(who && { 'X-Test-User': who }),
        ...(body !== undefined && !raw && { 'Content-Type': 'application/json' }),
        ...headers,
      },
      body: body === undefined ? undefined : raw ? body : JSON.stringify(body),
    })
    const text = await res.text()
    let json = null
    try { json = JSON.parse(text) } catch {}
    return { status: res.status, body: json }
  }

  async function userId(who) {
    const { rows } = await pool.query('SELECT id FROM users WHERE auth_id = $1', [who])
    return rows[0].id
  }

  async function createDeck(who, title, extra = {}) {
    const res = await call(who, 'POST', '/api/presentations', { title, ...extra })
    assert.equal(res.status, 201, JSON.stringify(res.body))
    return res.body.id
  }

  // Makes `who` an editor of `id`, which `owner` owns
  async function invite(owner, id, who) {
    const { inviteToken } = (await call(owner, 'POST', `/api/presentations/${id}/invite`)).body
    assert.equal((await call(who, 'POST', `/api/invites/${inviteToken}/accept`)).status, 200)
  }

  // A plan with no limits, "test", for tests whose people would otherwise
  // run into the Free plan's (presentations, editors, translations, live
  // datasets) though the limits aren't what they test. It exists only in the
  // test database (a row, kept through an admin's plan edits reloading the
  // table) and in this server's plans. Tests of the limits stay on Free.
  await pool.query(
    `INSERT INTO plans (id, name, storage_bytes, max_presentations, public, sort_order, live_datasets, min_refresh, max_translations, max_collaborators)
     VALUES ('test', 'Test (no limits)', $1, NULL, FALSE, 99, 1000, 'hourly', NULL, NULL)
     ON CONFLICT (id) DO NOTHING`, [TEST_PLAN.storageBytes])
  const plans = require('../services/plans')
  plans.PLAN_LIMITS.test = { ...plans.planFor('pro'), ...TEST_PLAN }

  // Puts `who` on `plan` ('test', 'free', 'pro'…) the way an admin does, so
  // their next request reads it (the server caches each account's plan).
  // Makes the account first if it isn't there yet. Not for AUTH_PROVIDER=
  // better-auth servers, whose users aren't X-Test-User names.
  async function setPlan(who, plan) {
    const admin = `plan-admin-${run}`
    await call(admin, 'GET', '/api/me')
    await call(who, 'GET', '/api/me')
    const before = process.env.ADMIN_USER_IDS
    process.env.ADMIN_USER_IDS = [before, await userId(admin)].filter(Boolean).join(',')
    try {
      const res = await call(admin, 'POST', `/api/admin/users/${await userId(who)}/plan`, { plan })
      assert.equal(res.status, 200, `${who} onto ${plan}: ${JSON.stringify(res.body)}`)
    } finally {
      if (before === undefined) delete process.env.ADMIN_USER_IDS
      else process.env.ADMIN_USER_IDS = before
    }
  }

  async function stop() {
    server.close()
    await pool.end()
  }

  return { base, server, pool, run, user: name => `${name}-${run}`, call, userId, createDeck, invite, setPlan, stop, clerkOptions, clerkEmails }
}

// Waits until check() is truthy, or fails after `ms`
async function until(check, what, ms = 5000) {
  const end = Date.now() + ms
  for (;;) {
    const value = await check()
    if (value) return value
    if (Date.now() > end) throw new Error(`Timed out waiting for ${what}`)
    await new Promise(resolve => setTimeout(resolve, 25))
  }
}

// A plugin in the server's own plugin folder (DATA_DIR/plugins), the way a
// self-hosted server is given one: its manifest, and a page showing #val
function addFolderPlugin(dataDir, { slug = 'local-counter', id = 'org.example.counter', type = 'counter' } = {}) {
  const dir = path.join(dataDir, 'plugins', slug)
  fs.mkdirSync(path.join(dir, 'dist'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'parallax-plugin.json'), JSON.stringify({
    id, name: 'Counter', version: '1.0.0', sandbox: './sandbox.html', contributes: { elementTypes: [{ type, label: 'Counter' }] },
  }))
  fs.writeFileSync(path.join(dir, 'dist', 'sandbox.html'), '<!DOCTYPE html><html><head></head><body><div id="val">0</div></body></html>')
}

// Better Auth's secret in the tests (AUTH_PROVIDER=better-auth): the same
// every run, since it encrypts the signing keys kept in the test database
const BETTER_AUTH_TEST_SECRET = 'parallax-tests-better-auth-secret-0123456789abcdef'

module.exports = { DB, DB_UNVERIFIED, startCloudServer, until, addFolderPlugin, BETTER_AUTH_TEST_SECRET }
