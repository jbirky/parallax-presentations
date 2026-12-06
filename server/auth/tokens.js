// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The short-lived bearer tokens the browser sends with every API request and
// the live-editing WebSocket when Better Auth is the provider (./index.js).
//
// The browser trades its Better Auth session cookie for one at
// GET /api/session-token. The tokens are signed with a key of their own,
// derived from BETTER_AUTH_SECRET, not with Better Auth's JWT plugin: that
// plugin's keys also sign the OAuth access tokens AI apps use for /mcp, and
// Better Auth advises against handing browsers JWTs signed with them. Only
// this server reads these tokens, so a shared secret (HS256) does.

const crypto = require('crypto')

const TOKEN_TTL_SECONDS = 10 * 60

let signingKey = null
function key() {
  if (!signingKey) {
    const secret = process.env.BETTER_AUTH_SECRET
    if (!secret) throw new Error('BETTER_AUTH_SECRET is not set')
    signingKey = new Uint8Array(crypto.hkdfSync('sha256', secret, '', 'parallax-api-token-v1', 32))
  }
  return signingKey
}

const audienceOf = origin => `${origin}/api`

// A token for a Better Auth user and session; resolves to { token, expiresAt }
async function mintToken({ userId, sessionId, origin, ttl = TOKEN_TTL_SECONDS }) {
  const { SignJWT } = require('jose')
  const now = Math.floor(Date.now() / 1000)
  const token = await new SignJWT({ sid: sessionId })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(userId)
    .setIssuer(origin)
    .setAudience(audienceOf(origin))
    .setIssuedAt(now)
    .setExpirationTime(now + ttl)
    .sign(key())
  return { token, expiresAt: (now + ttl) * 1000 }
}

// The token's claims ({ sub, sid, exp, … }); throws when it is not one of
// ours, for this site, and unexpired
async function verifyToken(token, { origin }) {
  const { jwtVerify } = require('jose')
  const { payload } = await jwtVerify(token, key(), {
    algorithms: ['HS256'],
    issuer: origin,
    audience: audienceOf(origin),
    typ: 'JWT',
    requiredClaims: ['sub', 'exp', 'iat'],
    clockTolerance: 5,
  })
  return payload
}

// The bearer token in an Authorization header, or null
function bearerToken(req) {
  const m = /^Bearer\s+(\S+)$/i.exec(req.get('authorization') || '')
  return m ? m[1] : null
}

// GET /api/session-token: the signed-in browser's token, from its Better
// Auth session cookie
function sessionTokenRoute({ getAuth, origin }) {
  return async (req, res) => {
    try {
      const { fromNodeHeaders } = require('better-auth/node')
      // Not from the cookie cache: a signed-out or revoked session stops
      // getting tokens at once, not up to 5 minutes later
      const session = await getAuth().api.getSession({ headers: fromNodeHeaders(req.headers), query: { disableCookieCache: true } })
      if (!session?.user) return res.status(401).set('Cache-Control', 'no-store').json({ error: 'Not signed in', code: 'not_signed_in' })
      const minted = await mintToken({ userId: session.user.id, sessionId: session.session.id, origin })
      res.set('Cache-Control', 'no-store').json(minted)
    } catch (err) {
      console.error('Session token error:', err.message)
      res.status(500).json({ error: 'Could not check the session' })
    }
  }
}

module.exports = { mintToken, verifyToken, bearerToken, sessionTokenRoute, TOKEN_TTL_SECONDS }
