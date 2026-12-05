// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Sign-in with Better Auth, in cloud mode with AUTH_PROVIDER=better-auth.
// Clerk stays the default until the cutover; see authProvider().
//
// Better Auth keeps its sessions behind a cookie that only /api/auth/* and
// /api/session-token read. Every other request carries a short-lived bearer
// token from /api/session-token (./tokens.js), as it carries Clerk's today.
//
// Better Auth ships only as ES modules. require() of it works on Node 22,
// which the cloud image runs; it is loaded only when it is the provider, so
// self-hosted and desktop builds never load it.

const IS_CLOUD = process.env.PARALLAX_MODE === 'cloud'

// 'clerk' or 'better-auth' in cloud mode; null when self-hosted (no sign-in)
function authProvider() {
  if (!IS_CLOUD) return null
  return process.env.AUTH_PROVIDER === 'better-auth' ? 'better-auth' : 'clerk'
}

// Better Auth's tables, prefixed so they can't be confused with Parallax's
// own (users above all), with snake_case columns like the rest of the schema.
// migrations/048_better_auth.sql creates them.
const SCHEMA = {
  user: {
    modelName: 'auth_user',
    fields: { emailVerified: 'email_verified', createdAt: 'created_at', updatedAt: 'updated_at' },
  },
  session: {
    modelName: 'auth_session',
    fields: {
      userId: 'user_id', expiresAt: 'expires_at', ipAddress: 'ip_address', userAgent: 'user_agent',
      createdAt: 'created_at', updatedAt: 'updated_at',
    },
  },
  account: {
    modelName: 'auth_account',
    fields: {
      userId: 'user_id', accountId: 'account_id', providerId: 'provider_id',
      accessToken: 'access_token', refreshToken: 'refresh_token', idToken: 'id_token',
      accessTokenExpiresAt: 'access_token_expires_at', refreshTokenExpiresAt: 'refresh_token_expires_at',
      createdAt: 'created_at', updatedAt: 'updated_at',
    },
  },
  verification: {
    modelName: 'auth_verification',
    fields: { expiresAt: 'expires_at', createdAt: 'created_at', updatedAt: 'updated_at' },
  },
}
const RATE_LIMIT_TABLE = { modelName: 'auth_rate_limit', fields: { lastRequest: 'last_request' } }

// Google and GitHub, each only when its OAuth app's credentials are set
function socialProviders(env = process.env) {
  const providers = {}
  if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
    providers.google = { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET, prompt: 'select_account' }
  }
  if (env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET) {
    // Better Auth asks for read:user and user:email, so a private primary
    // address still comes through
    providers.github = { clientId: env.GITHUB_CLIENT_ID, clientSecret: env.GITHUB_CLIENT_SECRET }
  }
  return providers
}

// clientId → client_id, requirePKCE → require_pkce
const snake = name => name.replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/([A-Z])([A-Z][a-z])/g, '$1_$2').toLowerCase()

// A plugin's tables, prefixed auth_ and with snake_case columns like the
// core ones above, read from the plugin itself: { oauthClient: { modelName:
// 'auth_oauth_client', fields: { clientId: 'client_id', … } }, … }
function snakeSchemaOf(plugin) {
  const { getAuthTables } = require('better-auth/db')
  const core = getAuthTables({})
  const schema = {}
  for (const [model, table] of Object.entries(getAuthTables({ plugins: [plugin] }))) {
    if (core[model]) continue
    const fields = Object.fromEntries(Object.keys(table.fields).filter(f => /[A-Z]/.test(f)).map(f => [f, snake(f)]))
    schema[model] = { modelName: `auth_${snake(model)}`, fields }
  }
  return schema
}

// The MCP authorization server, for AI apps signing in to /mcp
// (server/mcp/oauth.js), as phase 0 of the move to Better Auth tested it
// with claude.ai and ChatGPT:
// - mcp() is Better Auth's OAuth provider with MCP's defaults: apps sign the
//   person in at /sign-in, agree at /oauth/consent, and get access tokens
//   for <origin>/mcp (RFC 8707);
// - cimd(): apps identify by a Client ID Metadata Document, as claude.ai and
//   ChatGPT do; dynamic registration stays on for apps that don't;
// - jwt() signs those tokens. Its own browser token (/token and the
//   set-auth-jwt header) is off: the browser's API token is ./tokens.js.
function oauthPlugins(origin) {
  const { jwt } = require('better-auth/plugins')
  const { mcp } = require('@better-auth/mcp')
  const { cimd } = require('@better-auth/cimd')
  const { fetchClientMetadataResource } = require('@better-auth/cimd/node')
  const make = schema => [
    jwt({ disableSettingJwtHeader: true, schema: schema?.jwt }),
    mcp({
      loginPage: '/sign-in',
      consentPage: '/oauth/consent',
      resource: `${origin}/mcp`,
      scopes: ['openid', 'profile', 'email', 'offline_access'],
      allowDynamicClientRegistration: true,
      allowUnauthenticatedClientRegistration: true,
      clientRegistrationDefaultApplicationType: 'infer',
      // Apps exchange and refresh tokens from their own servers, so one
      // address (claude.ai's, ChatGPT's) speaks for all their users: the
      // default 20 a minute per address would turn people away once enough
      // of them connect. Codes (PKCE) and refresh tokens guard these anyway.
      rateLimit: { token: { window: 60, max: 600 }, revoke: { window: 60, max: 300 } },
      schema: schema?.mcp,
    }),
    cimd({ fetchClientMetadataResource, metadataProfile: 'mcp-2026-07-28' }),
  ]
  const [jwtPlugin, mcpPlugin] = make()
  return make({ jwt: snakeSchemaOf(jwtPlugin), mcp: snakeSchemaOf(mcpPlugin) })
}

// Signing in with a code emailed to the address: on when the server sends
// email (services/email.js) and, in production, has the Turnstile keys for a
// bot check before each code. Signing up the same way: an address that has
// no account gets one.
const emailSignInEnabled = (env = process.env) => require('../services/email').isEnabled()
  && (env.NODE_ENV !== 'production' || !!(env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY))

// Codes sent to one address: at most this many an hour, whatever the IP
// (Better Auth's own limit is per IP). Each code allows 5 tries, so this
// also bounds guessing, and stops anyone mailing someone codes over and over.
const CODES_PER_ADDRESS_PER_HOUR = 5

// The message with the code, in the language the browser asking reads
// (services/locale.js requestLocale), English if none
function signInCodeEmail(otp, locale = 'en') {
  const { serverT } = require('../i18n')
  const t = key => serverT(locale, `email.signIn.${key}`, { code: otp })
  return { subject: t('subject'), text: `${t('body')}\n\n${t('expires')}\n` }
}

function emailPlugins(env = process.env) {
  if (!emailSignInEnabled(env)) return []
  const { emailOTP } = require('better-auth/plugins')
  const plugins = [emailOTP({
    otpLength: 6,
    expiresIn: 10 * 60,
    allowedAttempts: 5,
    storeOTP: 'hashed',
    // Sign-in only: there are no passwords to reset, and the other types
    // come from routes that are off (disabledPaths below)
    async sendVerificationOTP({ email, otp, type }, ctx) {
      if (type !== 'sign-in') return
      const emailService = require('../services/email')
      const locale = require('../services/locale').requestLocale(ctx?.headers || ctx?.request?.headers) || 'en'
      await emailService.send({ to: email, ...signInCodeEmail(otp, locale), replyTo: 'support@parallax-presentations.com' })
    },
  })]
  // A bot check before a code is sent, with the keys guest mode uses
  if (env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY) {
    const { captcha } = require('better-auth/plugins')
    plugins.push(captcha({ provider: 'cloudflare-turnstile', secretKey: env.TURNSTILE_SECRET_KEY, endpoints: ['/email-otp/send-verification-otp'] }))
  }
  return plugins
}

// What the sign-in page offers, for the meta tag on the app's page
// (index.js): { providers: ['google', 'github'], email, turnstileSiteKey }
function signInOptions(env = process.env) {
  const email = emailSignInEnabled(env)
  return {
    providers: Object.keys(socialProviders(env)),
    email,
    turnstileSiteKey: email && env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY ? env.TURNSTILE_SITE_KEY : null,
  }
}

// The options, apart from the database and the test plugin; exported for
// the tests and for generating the migration
function authOptions({ origin, secret, env = process.env }) {
  return {
    appName: 'Parallax',
    baseURL: origin,
    basePath: '/api/auth',
    secret,
    trustedOrigins: [origin],
    // /token: the jwt plugin's browser token (see oauthPlugins). The rest:
    // the email code plugin's routes for passwords and changing addresses,
    // neither of which Parallax has
    disabledPaths: ['/token', '/email-otp/request-password-reset', '/email-otp/reset-password', '/email-otp/check-verification-otp',
      '/email-otp/request-email-change', '/email-otp/change-email', '/email-otp/verify-email',
      // Parallax doesn't change names or pictures through Better Auth, and
      // its image would go to collaborators as an <img src> anyone could set
      '/update-user'],
    plugins: [...oauthPlugins(origin), ...emailPlugins(env)],
    databaseHooks: {
      user: {
        create: {
          // Signing up with an email code gives no name: start with the
          // address's first part, as the account menu would show it. Its
          // picture, if the request sent one, is anyone's URL: only Google's
          // and GitHub's are kept, and those come from social sign-in
          before: async (user, ctx) => ({
            data: {
              ...user,
              name: String(user.name || '').trim() || String(user.email || '').split('@')[0],
              ...(ctx?.path === '/sign-in/email-otp' ? { image: null } : {}),
            },
          }),
        },
      },
    },
    user: SCHEMA.user,
    verification: SCHEMA.verification,
    socialProviders: socialProviders(env),
    account: {
      ...SCHEMA.account,
      // One person's Google and GitHub sign-ins share one account when
      // their emails match and the provider says its address is verified.
      // No trustedProviders: a trusted provider skips that check, so an
      // unverified address at GitHub or Google could take over an account.
      // Connecting one from Account, signed in, may use another address
      accountLinking: { enabled: true, allowDifferentEmails: true },
    },
    session: {
      ...SCHEMA.session,
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    rateLimit: { enabled: true, storage: 'database', ...RATE_LIMIT_TABLE },
    advanced: {
      // Behind Cloudflare, the address the request came from
      ipAddress: { ipAddressHeaders: ['cf-connecting-ip', 'x-forwarded-for'] },
      useSecureCookies: origin.startsWith('https:'),
    },
  }
}

let instance = null

// The per-address limit on codes, before Better Auth makes one (a code made
// and not sent would still reset the tries). Counted in auth_rate_limit,
// under keys of its own; the captcha plugin has already run (onRequest).
function perAddressCodeLimit(pool) {
  const { createAuthMiddleware, APIError } = require('better-auth/api')
  return createAuthMiddleware(async ctx => {
    if (ctx.path !== '/email-otp/send-verification-otp') return
    const email = String(ctx.body?.email || '').trim().toLowerCase()
    if (!email) return
    const now = Date.now()
    const hourAgo = now - 60 * 60 * 1000
    const { rows: [{ count }] } = await pool.query(
      `INSERT INTO auth_rate_limit (id, key, count, last_request) VALUES ($1, $2, 1, $3)
       ON CONFLICT (key) DO UPDATE SET
         count = CASE WHEN auth_rate_limit.last_request < $4 THEN 1 ELSE auth_rate_limit.count + 1 END,
         last_request = CASE WHEN auth_rate_limit.last_request < $4 THEN $3 ELSE auth_rate_limit.last_request END
       RETURNING count`,
      [require('crypto').randomUUID(), `email-code:${email}`, now, hourAgo])
    if (count > CODES_PER_ADDRESS_PER_HOUR) {
      throw new APIError('TOO_MANY_REQUESTS', { message: 'Too many codes for this address. Try again in an hour.', code: 'TOO_MANY_CODES' })
    }
  })
}

// The Better Auth instance, made once. pool: the server's pg Pool.
function getAuth({ pool, origin } = {}) {
  if (instance) return instance
  if (authProvider() !== 'better-auth') throw new Error('Better Auth is not the sign-in provider')
  const secret = process.env.BETTER_AUTH_SECRET
  if (!secret || secret.length < 32) throw new Error('BETTER_AUTH_SECRET must be set, at least 32 characters')
  if (!pool || !origin) throw new Error('getAuth needs the database pool and the site origin the first time')
  const { betterAuth } = require('better-auth')
  const options = authOptions({ origin, secret })
  // ctx.test in the server's tests: users and sessions without a provider.
  // It adds no routes.
  // The tests' requests all come from 127.0.0.1, so rate limits would trip.
  if (process.env.NODE_ENV === 'test') {
    options.plugins.push(require('better-auth/plugins').testUtils())
    options.rateLimit.enabled = false
  }
  options.hooks = { before: perAddressCodeLimit(pool) }
  instance = betterAuth({ ...options, database: pool })
  return instance
}

module.exports = { authProvider, authOptions, socialProviders, signInOptions, getAuth, SCHEMA, CODES_PER_ADDRESS_PER_HOUR }
