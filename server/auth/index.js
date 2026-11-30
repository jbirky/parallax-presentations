// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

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
    // user:email: a private primary address still comes through
    providers.github = { clientId: env.GITHUB_CLIENT_ID, clientSecret: env.GITHUB_CLIENT_SECRET, scope: ['read:user', 'user:email'] }
  }
  return providers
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
    user: SCHEMA.user,
    verification: SCHEMA.verification,
    socialProviders: socialProviders(env),
    account: {
      ...SCHEMA.account,
      // One person's Google and GitHub sign-ins share one account when
      // their verified emails match
      // Connecting one from Account, signed in, may use another address
      accountLinking: { enabled: true, trustedProviders: ['google', 'github'], allowDifferentEmails: true },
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

// The Better Auth instance, made once. pool: the server's pg Pool.
function getAuth({ pool, origin } = {}) {
  if (instance) return instance
  if (authProvider() !== 'better-auth') throw new Error('Better Auth is not the sign-in provider')
  const secret = process.env.BETTER_AUTH_SECRET
  if (!secret || secret.length < 32) throw new Error('BETTER_AUTH_SECRET must be set, at least 32 characters')
  if (!pool || !origin) throw new Error('getAuth needs the database pool and the site origin the first time')
  const { betterAuth } = require('better-auth')
  const plugins = []
  // ctx.test in the server's tests: users and sessions without a provider.
  // It adds no routes.
  if (process.env.NODE_ENV === 'test') plugins.push(require('better-auth/plugins').testUtils())
  instance = betterAuth({ ...authOptions({ origin, secret }), database: pool, plugins })
  return instance
}

module.exports = { authProvider, authOptions, socialProviders, getAuth, SCHEMA }
