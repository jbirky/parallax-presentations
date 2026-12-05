// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

const IS_CLOUD = process.env.PARALLAX_MODE === 'cloud'
const { PUBLIC_ORIGIN } = require('./security')
const { authProvider } = require('../auth')

// Who signs people in, in cloud mode: Clerk until the cutover, then Better
// Auth (server/auth). AUTH_PROVIDER picks; null when self-hosted.
const AUTH_PROVIDER = authProvider()

let clerkMiddleware, getAuth

if (AUTH_PROVIDER === 'clerk') {
  const clerk = require('@clerk/express')
  // Only sessions signed in on this site: prod and dev share a Clerk instance,
  // and a token taken on dev would otherwise work on prod
  clerkMiddleware = clerk.clerkMiddleware({ authorizedParties: [PUBLIC_ORIGIN] })
  getAuth = clerk.getAuth
}

// Attaches req.userId to every request: the provider's id for the signed-in
// person (provisioning in index.js turns it into the account's UUID), or null.
// Self-hosted mode: always null (single-user, no auth).
function attachUserId(req, res, next) {
  if (AUTH_PROVIDER === 'clerk') {
    const auth = getAuth(req)
    req.userId = auth?.userId || null
  } else {
    req.userId = null
  }
  next()
}

// Better Auth: the bearer token from /api/session-token (server/auth/tokens.js).
// A missing or bad token is no one, not an error, as with Clerk: guests and
// public pages send none, and routes that need a user say so themselves.
//
// The presenter's window of a live session (livePresentInWindow, a blob: page
// of this site's origin) sends no token: on its routes the session cookie
// signs it in, as Clerk's cookie did. The cookie is SameSite=Lax, so another
// site's page can't send it with these.
const PRESENTER_ROUTE = /^\/api\/live\/[^/]+\/(presenter|slide|poll)$/
function attachBetterAuthUser(req, res, next) {
  req.userId = null
  const token = require('../auth/tokens').bearerToken(req)
  if (!token && PRESENTER_ROUTE.test(req.path) && req.headers.cookie) return userFromCookie(req).finally(() => next())
  if (!token) return next()
  require('../auth/tokens').verifyToken(token, { origin: PUBLIC_ORIGIN })
    .then(claims => { req.userId = claims.sub })
    .catch(() => {})
    .finally(() => next())
}

async function userFromCookie(req) {
  try {
    const { fromNodeHeaders } = require('better-auth/node')
    const session = await require('../auth').getAuth().api.getSession({ headers: fromNodeHeaders(req.headers), query: { disableCookieCache: true } })
    req.userId = session?.user?.id || null
  } catch { /* no one */ }
}

// Middleware that rejects unauthenticated requests in cloud mode.
// In self-hosted mode, it's a no-op passthrough.
function requireUser(req, res, next) {
  if (!IS_CLOUD) return next()
  if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
  next()
}

// Returns the middleware stack to apply to the Express app.
function authStack() {
  if (AUTH_PROVIDER === 'clerk') return [clerkMiddleware, attachUserId]
  if (AUTH_PROVIDER === 'better-auth') return [attachBetterAuthUser]
  return [attachUserId]
}

// Each plan's limits, by plan id; kept up to date from the plans table
const { PLAN_LIMITS } = require('../services/plans')

// Admins are listed in ADMIN_USER_IDS (comma-separated), by Parallax account
// UUID, which stays the same across sign-in providers, or by Clerk user ID
// while Clerk is the provider. Provisioning (index.js) sets req.authId and
// turns req.userId into the account UUID.
function isAdmin(req) {
  if (!IS_CLOUD || !req.authId || req.isGuest) return false
  const ids = (process.env.ADMIN_USER_IDS || '').split(',').map(s => s.trim()).filter(Boolean)
  return ids.includes(req.userId) || (AUTH_PROVIDER === 'clerk' && ids.includes(req.authId))
}

module.exports = { authStack, requireUser, isAdmin, IS_CLOUD, AUTH_PROVIDER, PLAN_LIMITS }
