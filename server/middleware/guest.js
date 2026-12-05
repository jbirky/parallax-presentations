// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Guest mode auth: resolves an X-Guest-Token header to the session's user and
// limits guests to the routes the editor needs. Anything not listed here
// (plugins, sharing, live sessions, GitHub/Zenodo/Zotero, templates, fonts,
// PowerPoint import, billing, ...) needs an account.

const rateLimit = require('express-rate-limit')
const { clientIpKey } = require('./security')
const { PLAN_LIMITS } = require('./auth')
const { checkUpload, refuseUpload } = require('./upload-quota')
const { touchGuestSession, guestKeyPrefix } = require('../services/guest-service')

const GUEST_ROUTES = [
  ['POST', /^\/api\/guest\/(resume|activity)$/],
  ['GET', /^\/api\/me$/],
  // Presentations and version history
  ['GET POST', /^\/api\/presentations$/],
  ['GET PUT DELETE', /^\/api\/presentations\/[^/]+$/],
  ['GET', /^\/api\/presentations\/[^/]+\/export$/],
  ['GET', /^\/api\/presentations\/[^/]+\/snapshots$/],
  ['POST', /^\/api\/presentations\/[^/]+\/snapshot$/],
  ['GET', /^\/api\/presentations\/[^/]+\/snapshots\/[^/]+\/data$/],
  ['DELETE', /^\/api\/presentations\/[^/]+\/snapshots\/[^/]+$/],
  ['POST', /^\/api\/presentations\/[^/]+\/restore\/[^/]+$/],
  // Uploads
  ['POST', /^\/api\/upload$/],
  ['POST', /^\/api\/presentations\/[^/]+\/upload$/],
  ['GET', /^\/api\/presentations\/[^/]+\/uploads$/],
  ['GET', /^\/api\/uploads$/],
  ['DELETE', /^\/api\/uploads\/[^/]+$/],
  // Datasets
  ['GET POST', /^\/api\/datasets$/],
  ['GET PATCH DELETE', /^\/api\/datasets\/[^/]+$/],
  ['GET', /^\/api\/datasets\/[^/]+\/data$/],
  ['PUT', /^\/api\/datasets\/[^/]+\/transforms$/],
  ['POST', /^\/api\/datasets\/[^/]+\/transforms\/preview$/],
  ['GET POST', /^\/api\/presentations\/[^/]+\/datasets$/],
  ['DELETE', /^\/api\/presentations\/[^/]+\/datasets\/[^/]+$/],
  ['GET', /^\/api\/presentations\/[^/]+\/datasets\/[^/]+\/data$/],
  // Copies of an example deck's datasets, for the deck made from it
  ['POST', /^\/api\/examples\/[^/]+\/datasets$/],
  // Fonts and templates read-only
  ['GET', /^\/api\/fonts$/],
  ['GET', /^\/api\/fonts\/file\/[^/]+$/],
  ['GET', /^\/api\/templates(\/[^/]+)?$/],
]

const UPLOAD_ROUTES = [
  /^\/api\/upload$/,
  /^\/api\/presentations\/[^/]+\/upload$/,
  /^\/api\/datasets$/,
]

function isGuestRoute(method, path) {
  return GUEST_ROUTES.some(([methods, re]) => methods.split(' ').includes(method) && re.test(path))
}

const GUEST_UPLOAD_MESSAGES = {
  scope: 'guest',
  fileTooBig: limit => `Guest uploads are limited to ${limit} per file.`,
  storageFull: limit => `Guest storage is full (${limit}). Delete some files to upload more.`,
}

function guestAuth(storage) {
  return async (req, res, next) => {
    const token = req.get('X-Guest-Token')
    if (!token || !req.path.startsWith('/api/')) return next()
    try {
      const session = await touchGuestSession(storage, token, { activity: req.method !== 'GET' })
      if (!session) return res.status(401).json({ error: 'This guest session has ended.', code: 'guest_expired' })
      if (!isGuestRoute(req.method, req.path)) {
        return res.status(403).json({ error: 'Create a free account to use this feature.', code: 'guest_forbidden' })
      }
      // The guest token wins over a signed-in visitor's Clerk session cookie,
      // which the browser sends to /try too
      req.userId = session.userId
      req.authId = null
      req.userPlan = 'guest'
      req.isGuest = true
      req.guestKeyPrefix = guestKeyPrefix(session.id)
      if (req.method === 'POST' && UPLOAD_ROUTES.some(re => re.test(req.path))) {
        const problem = await checkUpload(storage, req, PLAN_LIMITS.guest, GUEST_UPLOAD_MESSAGES)
        if (problem) return refuseUpload(req, res, problem)
      }
      next()
    } catch (err) {
      console.error('Guest auth error:', err.message)
      res.status(500).json({ error: 'Guest session error' })
    }
  }
}

const guestCreateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: clientIpKey,
  validate: { xForwardedForHeader: false },
  message: { error: 'Too many guest sessions from this network. Please try again later.' },
})

module.exports = { guestAuth, guestCreateLimiter }
