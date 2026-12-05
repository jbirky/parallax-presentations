// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The cloud server for a load test (scripts/loadtest/run.sh): as in
// production, but with Clerk stubbed (the X-Test-User header, or a Bearer
// token on the live-editing socket, is the user's Clerk ID), no .env, and
// its database a throwaway one. Never point it at a real database.

const path = require('path')
const app = process.env.APP_DIR || '/app'
const serverDir = path.join(app, 'server')

if (/neon\.tech|neondb/.test(process.env.DATABASE_URL || '')) throw new Error('refusing: a load test runs on a throwaway database')

function stub(name, exports) {
  const file = require.resolve(name, { paths: [serverDir] })
  require.cache[file] = { id: file, filename: file, loaded: true, exports, children: [], paths: [] }
}
stub('dotenv', { config: () => ({ parsed: {} }) })
stub('@clerk/express', {
  clerkMiddleware: () => (req, res, next) => { req.testUser = req.get('X-Test-User') || null; next() },
  getAuth: req => ({ userId: req.testUser }),
  requireAuth: () => (req, res, next) => next(),
  verifyToken: async token => ({ sub: token }),
  clerkClient: {
    users: { getUser: async id => ({ emailAddresses: [{ emailAddress: `${id}@load.test`, verification: { status: 'verified' } }], firstName: id, lastName: '', imageUrl: '' }) },
    authenticateRequest: async () => ({ isAuthenticated: false, toAuth: () => ({ tokenType: 'oauth_token', userId: null, clientId: null }) }),
    oauthApplications: { get: async id => ({ name: id }) },
  },
})

require(path.join(serverDir, 'index.js')).startServer(process.env.PORT || 3002)
