// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs-extra')
const multer = require('multer')
const { v4: uuidv4 } = require('uuid')
const { execFile } = require('child_process')
const crypto = require('crypto')
const os = require('os')

const app = express()
const PORT = process.env.PORT || 3002

// Support custom data directory (used by Electron to write to user's app data folder)
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })
const createStorage = require('./storage')
const storage = createStorage()
const { authStack, requireUser, isAdmin, IS_CLOUD, AUTH_PROVIDER, PLAN_LIMITS } = require('./middleware/auth')
const { vendorFiles } = require('./middleware/vendor')
// The hosted service stores people's GitHub, Zotero and Zenodo tokens,
// translation keys and live datasets' secrets encrypted, so it won't start
// without the key
if (IS_CLOUD && !require('./utils/crypto').hasEncryptionKey()) {
  throw new Error('PARALLAX_ENCRYPTION_KEY must be 64 hex characters in cloud mode (openssl rand -hex 32)')
}
const { isR2Enabled, streamFromR2, putBufferToR2, deleteFromR2, deleteManyFromR2, uploadToR2 } = require('./services/r2')
const { handleUpload: r2Upload, deletePresentationAndFiles } = require('./services/upload-service')
const { setUploadHeaders, uploadContentType } = require('./utils/upload-headers')
const { localizeLibraries } = require('./services/libraries')
const {
  GUEST_IDLE_HOURS, isGuestModeEnabled, verifyTurnstile, guestSessionsMayExist,
  createGuestSession, closeGuestSession, sweepGuestSessions, endAllGuestSessions,
} = require('./services/guest-service')
const { startSystemSampling, systemStats, recordUsage, getAdminOverview, setUserPlan } = require('./services/admin-service')
const { createHealth, isLocalRequest } = require('./services/health')
const {
  loadPlans, listPlans, planFor, priceFor, assignablePlans, purchasablePlans, teamPlans, toJSON: planJSON,
  PlanError, createPlan, updatePlan, deletePlan, addPlanPrice, removePlanPrice,
} = require('./services/plans')
const { guestAuth, guestCreateLimiter } = require('./middleware/guest')
const { uploadQuota, storageUsedBytes, teamStorageUsedBytes, teamStorageBytes } = require('./middleware/upload-quota')
const collaboration = require('./services/collaboration')
const teams = require('./services/teams')
const accountDeletion = require('./services/account-deletion')
const inviteRewards = require('./services/invite-rewards')
const promotions = require('./services/promotions')
const marketing = require('./services/marketing')
const { writeAccountExport } = require('./services/account-export')
const emailService = require('./services/email')
const { teamInviteEmail } = require('./services/team-invite-email')
const teamSpace = require('./services/team-space')
const folders = require('./services/folders')
const teamLibrary = require('./services/team-library')
const aiLinks = require('./services/ai-links')
const aiTokens = require('./services/ai-tokens')
const { createMcpRoute } = require('./mcp')
const { createOAuth, createBetterAuthOAuth } = require('./mcp/oauth')
const { deckAccess: deckAccessFor, ownerOnly, canEdit, canCopy } = collaboration
const deckLocks = require('./services/deck-locks')
const education = require('./services/education')
const signupSurvey = require('./services/signup-survey')
const issueReports = require('./services/issue-reports')
const { requestIdMiddleware } = require('./services/request-id')
const { ingestDataset, saveUpload, datasetName, applyQuery, deleteDatasetFile } = require('./services/dataset-service')
const { readView, preview, refreshOutputColumns } = require('./services/dataset-views')
const { normalizeTransforms } = require('./services/dataset-transforms')
const { createSandboxLookup, folderPluginTypes } = require('./services/plugin-embed')
const communityPlugins = require('./services/community-plugins')
const pluginImport = require('./services/plugin-import')
const pluginTagCheck = require('./services/plugin-tag-check')
const { renewSlideIds } = require('./services/click-actions')
const deckHtml = require('./services/deck-html')
// A deck's translations (client/src/utils/translations.js)
const { localizeDeck, pickDeckLang, requestLanguages, deckLanguages, cleanLang, deckLanguageMenu } = require('./mcp/shared')
const { deckDataFor, readsData } = require('./services/deck-data')
const { createDeckPageCache, sendPage } = require('./services/deck-page-cache')
const { createLiveSessions, qaOf, LiveError } = require('./services/live-sessions')
const joinPage = require('./services/join-page')
const reviewPage = require('./services/review-page')
const { resultsCsv } = require('./services/live-results')
const {
  corsConfig, helmetConfig, clientIpKey, apiLimiter, uploadLimiter, sourceFetchLimiter, pluginImportLimiter, authLimiter, deckPageLimiter, mcpLinkLimiter, mcpMissLimiter, mcpTokenLimiter, statsLimiter, localOnly, listenHost,
  presenterLimiter, liveAudienceLimiter, liveVoteLimiter,
  requireValidId, requireValidSlug, requireValidSHA, validateUpload, isValidUUID, ALLOWED_UPLOAD_EXTENSIONS,
  safeErrorMessage, PUBLIC_ORIGIN,
} = require('./middleware/security')

const DATA_DIR = process.env.SLIDES_DATA_DIR || path.join(__dirname, 'data')
const UPLOADS_BASE = process.env.SLIDES_UPLOADS_DIR || path.join(__dirname, 'uploads')
const UPLOADS_DIR = UPLOADS_BASE
// The desktop app's offline copy of a Parallax account, when it keeps one
// (electron/cloud-sync.js); never in the cloud version
const CLOUD_DIR = !IS_CLOUD && process.env.SLIDES_CLOUD_DIR ? path.resolve(process.env.SLIDES_CLOUD_DIR) : null

// The file in the uploads folder that a deck's /uploads/<relativePath> names,
// or null for one that leads out of it (/uploads/../../proc/self/environ):
// publishing reads what a deck points at and puts it in the owner's repo
function uploadsFile(relativePath) {
  const root = path.resolve(UPLOADS_DIR)
  const filePath = path.resolve(root, relativePath)
  return filePath.startsWith(root + path.sep) ? filePath : null
}

fs.ensureDirSync(DATA_DIR)
fs.ensureDirSync(UPLOADS_DIR)

// Multer storage config
const multerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (isR2Enabled()) {
      const tmpDir = path.join(os.tmpdir(), 'parallax-uploads')
      fs.ensureDirSync(tmpDir)
      cb(null, tmpDir)
    } else {
      const dir = req.params.id ? path.join(UPLOADS_DIR, req.params.id) : UPLOADS_DIR
      fs.ensureDirSync(dir)
      cb(null, dir)
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${uuidv4()}${ext}`)
  }
})
const upload = multer({ storage: multerStorage, limits: { fileSize: 500 * 1024 * 1024 } }) // 500MB limit for video
// Plan storage limits, checked before multer writes the file
const storageQuota = uploadQuota(storage)
// Owner or editor of the presentation in the route's :id (or another param)
const deckAccess = (param = 'id') => deckAccessFor(storage, param)

// The desktop app's copies of cloud presentations (services/cloud-mirror.js):
// opened and saved under their own ids, as this app's own presentations are,
// when its own storage doesn't have the id, and edited live over /collab
// from their replicas (services/local-collab.js), with or without a network
let localCollab = null
if (CLOUD_DIR) {
  const mirror = require('./services/cloud-mirror')
  const ownGet = storage.getPresentation.bind(storage)
  const ownUpdate = storage.updatePresentation.bind(storage)
  storage.getPresentation = async (id, ...rest) => (await ownGet(id, ...rest)) || mirror.replicaPresentation(CLOUD_DIR, id)
  storage.updatePresentation = async (id, data, ...rest) =>
    (await ownGet(id)) ? ownUpdate(id, data, ...rest) : mirror.saveReplicaPresentation(CLOUD_DIR, id, data)
  const { createLocalCollab } = require('./services/local-collab')
  localCollab = createLocalCollab({
    replicas: mirror.replicas,
    deckInfo: id => mirror.deckInfo(CLOUD_DIR, id),
    onOpen: mirror.openLive,
    onClose: mirror.closeLive,
  })
}

// Live editing over a WebSocket at /collab (cloud only; services/collab.js).
// Hocuspocus needs Node 22, which the desktop app's server may not have, so
// it's loaded only here. Reading a presentation stores its live edits first,
// and saving one goes into its live document.
let collab = null
if (IS_CLOUD && storage.query) {
  const { createCollab } = require('./services/collab')
  const { deviceEditVersion } = require('./services/sync-feed')
  collab = createCollab({
    storage,
    userIdForToken,
    // The desktop app's copy, with its device token (services/sync-feed.js);
    // mcpOAuth is made further down, before the server listens
    deviceForToken: async token => {
      const account = await mcpOAuth?.account(token)
      return account && !account.off && account.device ? { id: account.id, userId: account.userId, name: account.name } : null
    },
    beforeDeviceEdit: change => deviceEditVersion(storage, change),
    ipOf: req => req.headers['cf-connecting-ip'] || req.socket.remoteAddress,
  })
  storage.beforeRead = collab.flush
  storage.liveSave = collab.applySave
  // Stopping the server stores every open document first
  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.once(signal, async () => {
      await collab.flushAll()
      process.exit(0)
    })
  }
}

// The account a sign-in token is for: the WebSocket has no auth middleware,
// so it checks the token the browser sends for API requests itself (a Clerk
// session token, or Better Auth's from /api/session-token)
async function userIdForToken(token) {
  let sub
  if (AUTH_PROVIDER === 'better-auth') {
    ({ sub } = await require('./auth/tokens').verifyToken(token, { origin: PUBLIC_ORIGIN }))
  } else {
    const { verifyToken } = require('@clerk/express')
    ;({ sub } = await verifyToken(token, { secretKey: process.env.CLERK_SECRET_KEY, authorizedParties: [PUBLIC_ORIGIN] }))
    // An account already moved to Better Auth keeps its Clerk id in clerk_id
    const { rows } = await storage.query('SELECT id FROM users WHERE auth_id = $1 OR clerk_id = $1', [sub])
    return rows[0]?.id || null
  }
  const { rows } = await storage.query('SELECT id FROM users WHERE auth_id = $1', [sub])
  return rows[0]?.id || null
}

// An id for each request, in X-Request-Id and on its log lines (services/request-id.js)
app.use(requestIdMiddleware())

// Live presenting and audience polls (services/live-sessions.js)
const presenting = createLiveSessions({ storage })

// Uptime and error rate (services/health.js): counts every response, so first
const health = createHealth()
if (storage.pool) health.watchPool(storage.pool)
app.use(health.middleware)
// Up, and the database answering; to a request from this machine, the
// numbers scripts/monitor/prod-check.sh alerts on
app.get('/api/health', (req, res) => {
  res.set('Cache-Control', 'no-store')
  const summary = health.summary()
  if (!isLocalRequest(req)) return res.status(summary.ok ? 200 : 503).json(summary)
  res.status(summary.ok ? 200 : 503).json(health.details({
    container: IS_CLOUD ? systemStats() : null,
    collab: collab ? { connections: collab.hocuspocus.getConnectionsCount(), documents: collab.hocuspocus.getDocumentsCount() } : null,
    liveSessions: presenting.stats(),
    queues: { slideRenders: queueLength(), toolsRunning, toolsWaiting: toolQueue.length },
  }))
})

app.use(helmetConfig())
if (!IS_CLOUD) app.use(localOnly())
// Library files, uploads, the example decks' files and a live session's slide
// feed are public, and the pages that use them are sandboxed (sendDeckPage),
// so their requests come from origin null: those answer any origin, without
// credentials. So do AI collaborator links, whose secret is in the URL, not a
// cookie (a browser-based MCP client calls them from its own origin), and
// their viewer's preview pages, which it fetches to draw where it can't
// frame them (server/mcp/viewer.js).
// So do the parts of the MCP sign-in a browser-based app calls itself,
// which take no cookies: discovery, registration, tokens, keys.
const PUBLIC_CORS = /^\/(vendor|uploads|examples|mcp|ai-preview)\/|^\/mcp$|^\/\.well-known\/(oauth-|openid-configuration)|^\/api\/auth\/(oauth2\/(token|register|revoke|introspect|userinfo)|jwks)$|^\/api\/live\/[^/]+\/(stream|status)$/
// An app that signs in to /mcp from a page reads the 401's WWW-Authenticate
const publicCors = cors({ exposedHeaders: ['WWW-Authenticate', 'Mcp-Session-Id'] })
const appCors = cors(corsConfig())
app.use((req, res, next) => (PUBLIC_CORS.test(req.path) ? publicCors : appCors)(req, res, next))

// Stripe webhook — must be before express.json() to get raw body
const stripeService = require('./services/stripe')
if (stripeService.isEnabled()) {
  app.post('/api/billing/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    try {
      const { planChangedFor, teamsChanged } = await stripeService.handleWebhook(storage, req.body, req.headers['stripe-signature'])
      // Their next request reads the new plan instead of the cached one
      for (const authId of planChangedFor) provisionCache.delete(authId)
      // A team that lapsed or came back: its decks reopen with the rights it has now
      for (const teamId of teamsChanged) await reconnectTeamDecks(teamId)
      res.json({ received: true })
    } catch (err) {
      console.error('Stripe webhook error:', err.message)
      res.status(400).json({ error: err.message })
    }
  })
}

// Resend's webhook: unsubscribes and spam complaints for news email
// (services/marketing.js). Raw body, for the signature.
if (IS_CLOUD) {
  app.post('/api/email/webhook', express.raw({ type: '*/*', limit: '1mb' }), async (req, res) => {
    if (!process.env.RESEND_WEBHOOK_SECRET || !storage.query) return res.status(404).json({ error: 'Not found' })
    const raw = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : ''
    if (!marketing.verifyWebhook(raw, req.headers)) return res.status(400).json({ error: 'Bad signature' })
    try {
      const changed = await marketing.handleWebhookEvent(storage, JSON.parse(raw))
      if (changed) console.log(`Email webhook: ${changed} account(s) unsubscribed from news email`)
      res.json({ received: true })
    } catch (err) {
      console.error('Email webhook error:', err.message)
      res.status(500).json({ error: 'Failed' })
    }
  })
}

// Better Auth's own routes (server/auth) when it is the sign-in provider:
// sign-in, the Google and GitHub callbacks, sign-out and the session; and the
// session's bearer token for API requests. Before express.json(): Better Auth
// reads request bodies itself.
if (AUTH_PROVIDER === 'better-auth' && storage.pool) {
  const { getAuth } = require('./auth')
  const { toNodeHandler } = require('better-auth/node')
  app.all('/api/auth/*', toNodeHandler(getAuth({ pool: storage.pool, origin: PUBLIC_ORIGIN })))
  app.get('/api/session-token', require('./auth/tokens').sessionTokenRoute({ getAuth, origin: PUBLIC_ORIGIN }))
}

app.use(express.json({ limit: '10mb' }))
if (isR2Enabled()) {
  app.get('/uploads/*', async (req, res) => {
    const urlPath = req.path.replace(/^\/uploads\//, '')
    if (urlPath.includes('..') || urlPath.startsWith('/')) return res.status(400).send('Invalid path')
    try {
      const { rows } = await storage.query(
        'SELECT storage_key, content_type FROM uploads WHERE filename = $1',
        [urlPath]
      )
      if (!rows.length) return res.status(404).send('Not found')
      const { body, contentLength } = await streamFromR2(rows[0].storage_key)
      // By its name, not the type it was stored with (utils/upload-headers.js)
      setUploadHeaders(res, urlPath)
      if (contentLength) res.setHeader('Content-Length', contentLength)
      // Guest files are deleted with their session, so nothing may cache them
      res.setHeader('Cache-Control', rows[0].storage_key.startsWith('guest/') ? 'private, no-store' : 'public, max-age=31536000, immutable')
      body.pipe(res)
    } catch (err) {
      console.error('R2 proxy error:', err.message)
      res.status(500).send('Storage error')
    }
  })
} else {
  app.use('/uploads', express.static(UPLOADS_DIR, {
    setHeaders(res, filePath) { setUploadHeaders(res, filePath) }
  }))
  // The desktop app's offline copy of a Parallax account
  // (services/cloud-mirror.js): its presentations' files, for paths this
  // app's own presentations don't have
  if (CLOUD_DIR) app.use('/uploads', require('./services/cloud-mirror').uploadsFallback(CLOUD_DIR, setUploadHeaders))
}

// ---- Docs API (public, before auth) ----

const { buildIndex: buildDocsIndex, searchDocs } = require('./services/docs-search')
const DOCS_DIR = path.join(__dirname, '..', 'docs')

// The docs' page list, in groups, and where retired pages went: docs/nav.json,
// which the docs site's sidebar (docs/.vitepress/config.js) reads too
// ?lang= names a language: the names in it, from docs/<lang>/labels.json
// (English where it has none). Translated pages live at docs/<lang>/<page>.md.
const docsLang = req => { const l = accountLocale.normalizeLocale(String(req.query.lang || '')); return l && l !== 'en' ? l : null }
app.get('/api/docs/sidebar', (req, res) => {
  const navFile = path.join(DOCS_DIR, 'nav.json')
  if (!fs.existsSync(navFile)) return res.json({ groups: [], redirects: {} })
  const nav = JSON.parse(fs.readFileSync(navFile, 'utf8'))
  const lang = docsLang(req)
  const labelsFile = lang && path.join(DOCS_DIR, lang, 'labels.json')
  if (labelsFile && fs.existsSync(labelsFile)) {
    const labels = JSON.parse(fs.readFileSync(labelsFile, 'utf8'))
    const name = text => labels[text] || text
    nav.groups = (nav.groups || []).map(g => ({ ...g, text: name(g.text), items: (g.items || []).map(i => ({ ...i, text: name(i.text) })) }))
  }
  res.json(nav)
})

// Searching the docs, for the Docs tab's search box (services/docs-search.js)
let docsIndex = null
app.get('/api/docs/search', apiLimiter, (req, res) => {
  try {
    if (!docsIndex) docsIndex = fs.existsSync(path.join(DOCS_DIR, 'nav.json')) ? buildDocsIndex(DOCS_DIR) : []
    res.json({ results: searchDocs(docsIndex, String(req.query.q || '').slice(0, 200)) })
  } catch (err) {
    console.error('Docs search error:', err.message)
    res.status(500).json({ error: 'Search failed' })
  }
})

app.get('/api/docs/:section/:page', (req, res) => {
  const { section, page } = req.params
  const safe = (s) => s.replace(/[^a-z0-9_-]/gi, '')
  const filePath = path.join(DOCS_DIR, safe(section), safe(page) + '.md')
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Doc not found' })
  // The page in the language asked for, if it's translated; Content-Language
  // says which the page is, so the Docs tab can say when it's English
  const lang = docsLang(req)
  const translated = lang && path.join(DOCS_DIR, lang, safe(section), safe(page) + '.md')
  const found = translated && fs.existsSync(translated)
  res.set('Content-Language', found ? lang : 'en')
  res.type('text/plain').send(fs.readFileSync(found ? translated : filePath, 'utf8').replace(/^---\n[\s\S]*?\n---\n+/, ''))
})

const docsPublic = path.join(DOCS_DIR, 'public')
if (fs.existsSync(docsPublic)) {
  app.use('/parallax-presentations', express.static(docsPublic))
}

// ---- What link previews and search engines see (public, before auth) ----
// The head tags of each page (services/site-pages.js), robots.txt and
// sitemap.xml. Search engines index only the hosted site, and not dev
// (PARALLAX_NOINDEX=1).
const sitePages = require('./services/site-pages')
const SEARCH_INDEXING = IS_CLOUD && process.env.PARALLAX_NOINDEX !== '1'
const siteOrigin = req => PUBLIC_ORIGIN || `${req.protocol}://${req.get('host')}`
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(sitePages.robotsTxt({ origin: siteOrigin(req), index: SEARCH_INDEXING }))
})
app.get('/sitemap.xml', async (req, res) => {
  try {
    const { examples: cards, templates } = await examples.landingExamples(storage)
    const plugins = SEARCH_INDEXING ? (await communityPlugins.galleryPlugins(storage)).map(p => p.slug) : []
    res.type('application/xml').send(sitePages.sitemapXml({ origin: siteOrigin(req), examples: SEARCH_INDEXING ? cards : [], templates: SEARCH_INDEXING && IS_CLOUD ? templates : [], plugins }))
  } catch (err) {
    res.status(500).type('text/plain').send('Sitemap unavailable')
  }
})

// ---- Example decks (public, before auth) ----
// The landing page's examples (services/landing-examples.js): the list; each
// example's own page (/examples/<slug>, services/site-pages.js) around its
// deck, which is served in a sandbox like a share link (/examples/<slug>/deck,
// built once per version of the deck); each as a deck for a guest to start
// from; and the thumbnails the server drew. Anything else under /examples
// (built-in thumbnails, the molecule's structure file) is a static file.
const examples = require('./services/landing-examples')
const exampleData = require('./services/example-datasets')
const { renderFirstSlide, chromiumPath, queueLength, ThumbnailError } = require('./services/slide-thumbnail')
const EXAMPLE_SLUG = /^[a-z0-9-]{1,64}$/
const exampleHtml = new Map()
// An example's deck page is built again when the deck changes, or the data
// it plots (services/example-datasets.js)
const exampleDeckVersion = async found => `${found.version}|${await exampleData.exampleDataVersion(found.deck, { localDir: DATA_DIR })}`
app.get('/api/examples', async (req, res) => {
  try {
    res.json(await examples.landingExamples(storage))
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})
app.get('/examples/:slug/deck', deckPageLimiter, async (req, res, next) => {
  try {
    const { slug } = req.params
    const found = EXAMPLE_SLUG.test(slug) && await examples.getExampleDeck(storage, slug)
    if (!found) return next()
    const version = await exampleDeckVersion(found)
    const locale = viewerLocale(req)
    // Its content in the viewer's language, when it's translated into it
    const lang = contentLang(req, found.deck)
    const cacheKey = `${slug}|${locale}|${lang || ''}`
    let page = exampleHtml.get(cacheKey)
    if (!page || page.version !== version) {
      const deckData = await exampleData.exampleDeckData(found.deck, { localDir: DATA_DIR, pluginSandbox: await pluginSandboxes(found.deck) })
      // A template's own page moves its deck (the deck's bridge)
      page = { version, html: localizeLibraries(await generateRevealHTML(localizeDeck(found.deck, lang), { notes: false, deckData, bridge: true, locale, // The landing page's hero has the page's own language picker
        langMenu: slug === deckHtml.HERO_EXAMPLE ? undefined : langMenu(found.deck, lang, `/examples/${slug}/deck`) })) }
      exampleHtml.set(cacheKey, page)
    }
    sendDeckPage(res, page.html)
  } catch (err) {
    next(err)
  }
})
// An example's own page: those shown on the landing page, and its top deck
app.get('/examples/:slug', deckPageLimiter, async (req, res, next) => {
  try {
    const { slug } = req.params
    if (!EXAMPLE_SLUG.test(slug)) return next()
    const { hero, examples: cards } = await examples.landingExamples(storage)
    let example = cards.find(e => e.slug === slug)
    if (!example && slug === hero) {
      const row = (await examples.listExamples(storage)).find(e => e.slug === slug)
      example = { slug, field: row.field, title: row.title, desc: row.description, tags: row.tags, thumbnail: row.builtin && !row.ownDeck ? `/examples/thumbs/${slug}.jpg` : null }
    }
    if (!example) return next()
    res.vary('Accept-Language').vary('Cookie')
    res.type('html').send(sitePages.examplePage({
      ...sitePageLang(req),
      origin: siteOrigin(req), example, others: cards.filter(e => e.slug !== slug),
      guestEnabled: isGuestModeEnabled(), analytics: analyticsOn ? { websiteId: UMAMI_WEBSITE_ID } : null,
      index: SEARCH_INDEXING && example.slug !== hero, cloud: IS_CLOUD,
    }))
  } catch (err) {
    next(err)
  }
})

// ---- Landing page templates' own pages (public, before auth) ----
// A template on the landing page's Templates tab as a page of its own
// (services/site-pages.js): its deck, live, with every slide drawn small to
// jump to (services/template-slides.js), each slide's contents, its theme,
// and Use this template, which the app's /templates/<slug>/use answers.
// Cloud only, as templates are.
const templateSlides = require('./services/template-slides').createTemplateSlides({ dir: path.join(DATA_DIR, 'template-slides') })
// A template on the Templates tab, its deck, and the tab's others; or null
async function shownTemplate(slug) {
  if (!IS_CLOUD || !EXAMPLE_SLUG.test(slug)) return null
  const { templates } = await examples.landingExamples(storage)
  const template = templates.find(e => e.slug === slug)
  const found = template && await examples.getExampleDeck(storage, slug)
  return found ? { template, found, others: templates.filter(e => e.slug !== slug) } : null
}
app.get('/templates/:slug', deckPageLimiter, async (req, res, next) => {
  try {
    const shown = await shownTemplate(req.params.slug)
    if (!shown) return next()
    res.vary('Accept-Language').vary('Cookie')
    res.type('html').send(sitePages.templatePage({
      ...sitePageLang(req),
      origin: siteOrigin(req), template: shown.template, facts: deckHtml.templateFacts(shown.found.deck), others: shown.others,
      guestEnabled: isGuestModeEnabled(), analytics: analyticsOn ? { websiteId: UMAMI_WEBSITE_ID } : null, index: SEARCH_INDEXING,
    }))
  } catch (err) {
    next(err)
  }
})
// Whether its slides are drawn yet, and where they are; the first to ask
// has them drawn
app.get('/templates/:slug/slides.json', deckPageLimiter, async (req, res) => {
  try {
    const shown = await shownTemplate(req.params.slug)
    if (!shown) return res.status(404).json({ error: 'No such template' })
    const { slug } = req.params
    const s = templateSlides.status(slug, await exampleDeckVersion(shown.found), `http://127.0.0.1:${req.socket.localPort}/examples/${slug}/deck`)
    res.setHeader('Cache-Control', 'no-store')
    res.json(s.ready ? { ready: true, count: s.count, path: `/templates/${slug}/slides/${s.key}/` } : { ready: false, drawing: s.drawing })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})
// A slide, drawn small; its path names the deck's version, so it never changes
app.get('/templates/:slug/slides/:key/:n.jpg', (req, res, next) => {
  const { slug, key, n } = req.params
  const jpeg = EXAMPLE_SLUG.test(slug) && /^\d{1,3}$/.test(n) && templateSlides.image(slug, key, Number(n))
  if (!jpeg) return next()
  res.setHeader('Content-Type', 'image/jpeg')
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
  res.send(jpeg)
})

// ---- The plugin gallery (public, before auth) ----
// /plugins, every listed community plugin, and each one's own page
// (services/plugin-pages.js); and a plugin's live preview: its sandbox page
// with the data a new element starts with, given the way decks give it,
// and served in a sandbox like a deck. Cloud only. /plugins/<slug>/install
// is the app's (client/src/pages/PluginInstallPage.jsx).
const pluginPages = require('./services/plugin-pages')
const GALLERY_SLUG = /^[a-z0-9][a-z0-9_-]{0,63}$/
const pageAnalytics = () => (analyticsOn ? { websiteId: UMAMI_WEBSITE_ID } : null)
// /privacy, /security and /support: the hosted service's privacy policy, how
// it protects data (with /.well-known/security.txt), and where to find help
// (services/legal-pages.js, from server/content/*.md). Cloud only.
const legalPages = require('./services/legal-pages')
const translationServices = require('./services/translation-services')
for (const name of legalPages.LEGAL_PAGES) {
  app.get(`/${name}`, deckPageLimiter, async (req, res, next) => {
    if (!IS_CLOUD) return next()
    try {
      res.vary('Accept-Language').vary('Cookie')
      const page = await legalPages.legalPage(name, { origin: siteOrigin(req), analytics: pageAnalytics(), index: SEARCH_INDEXING, lang: sitePageLang(req).lang })
      // A page not written yet (the terms of service, for now)
      if (!page) return next()
      res.type('html').send(page)
    } catch (err) {
      next(err)
    }
  })
}
app.get('/.well-known/security.txt', deckPageLimiter, (req, res, next) => {
  if (!IS_CLOUD) return next()
  res.type('text/plain').send(legalPages.securityTxt({ origin: siteOrigin(req) }))
})
app.get('/plugins', deckPageLimiter, async (req, res, next) => {
  if (!IS_CLOUD) return next()
  try {
    const plugins = await communityPlugins.galleryPlugins(storage)
    res.vary('Accept-Language').vary('Cookie')
    res.type('html').send(pluginPages.galleryPage({ origin: siteOrigin(req), plugins, analytics: pageAnalytics(), index: SEARCH_INDEXING, ...sitePageLang(req) }))
  } catch (err) {
    next(err)
  }
})
app.get('/plugins/:slug', deckPageLimiter, async (req, res, next) => {
  if (!IS_CLOUD || !GALLERY_SLUG.test(req.params.slug)) return next()
  try {
    const plugin = await communityPlugins.galleryPlugin(storage, req.params.slug)
    if (!plugin) return next()
    res.vary('Accept-Language').vary('Cookie')
    res.type('html').send(await pluginPages.pluginPage({ origin: siteOrigin(req), plugin, analytics: pageAnalytics(), index: SEARCH_INDEXING, ...sitePageLang(req) }))
  } catch (err) {
    next(err)
  }
})
app.get('/plugins/:slug/preview', deckPageLimiter, async (req, res, next) => {
  if (!IS_CLOUD || !GALLERY_SLUG.test(req.params.slug)) return next()
  try {
    const plugin = await communityPlugins.galleryPlugin(storage, req.params.slug)
    const file = plugin && await communityPlugins.versionFile(storage, plugin.pluginId, plugin.version)
    if (!file?.content || file.status !== 'approved') return next()
    const type = plugin.manifest?.contributes?.elementTypes?.[0] || {}
    const size = type.defaultSize || { width: 640, height: 420 }
    res.setHeader('X-Robots-Tag', 'noindex')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    sendDeckPage(res, deckHtml.buildStaticPluginSrcdoc(communityPlugins.sandboxPage(file), { data: type.defaultData || {}, width: size.width, height: size.height }))
  } catch (err) {
    next(err)
  }
})

app.get('/api/examples/:slug', async (req, res) => {
  try {
    const found = EXAMPLE_SLUG.test(req.params.slug) && await examples.getExampleDeck(storage, req.params.slug)
    if (!found) return res.status(404).json({ error: 'No such example' })
    res.json({ id: `example-${req.params.slug}`, ...found.deck })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})
app.get('/examples/thumbs/:slug.jpg', async (req, res, next) => {
  try {
    const jpeg = EXAMPLE_SLUG.test(req.params.slug) && await examples.getThumbnail(storage, req.params.slug)
    if (!jpeg) return next()
    res.setHeader('Content-Type', 'image/jpeg')
    // Its link names the version (?v=), so a changed one has a new link
    res.setHeader('Cache-Control', req.query.v ? 'public, max-age=31536000, immutable' : 'public, max-age=300')
    res.send(jpeg)
  } catch (err) {
    next(err)
  }
})

// ---- Analytics (public, before auth) ----
// Umami counts visits to the landing page and what's done there, when
// UMAMI_URL (Umami as this server reaches it) and UMAMI_WEBSITE_ID are set.
// The page loads Umami's script from /stats/script.js and sends its events to
// /stats/api/send on this site, and the server passes both on, so Umami's own
// pages stay private. Umami sets no cookies, and the script sends nothing for
// a browser that asks not to be tracked.
const UMAMI_URL = (process.env.UMAMI_URL || '').replace(/\/+$/, '')
const UMAMI_WEBSITE_ID = /^[0-9a-f-]{36}$/i.test(process.env.UMAMI_WEBSITE_ID || '') ? process.env.UMAMI_WEBSITE_ID : null
const analyticsOn = !!(UMAMI_URL && UMAMI_WEBSITE_ID)
let umamiScript = null
app.get('/api/analytics', (req, res) => {
  res.json(analyticsOn ? { websiteId: UMAMI_WEBSITE_ID, script: '/stats/script.js' } : {})
})
app.get('/stats/script.js', async (req, res) => {
  if (!analyticsOn) return res.status(404).end()
  try {
    if (!umamiScript || Date.now() - umamiScript.at > 60 * 60 * 1000) {
      const r = await fetch(`${UMAMI_URL}/script.js`)
      if (!r.ok) throw new Error(`Umami answered ${r.status}`)
      umamiScript = { body: await r.text(), at: Date.now() }
    }
    res.type('application/javascript').set('Cache-Control', 'public, max-age=3600').send(umamiScript.body)
  } catch (err) {
    console.error('Analytics script error:', err.message)
    res.status(502).end()
  }
})
app.post('/stats/api/send', statsLimiter, async (req, res) => {
  if (!analyticsOn) return res.status(404).end()
  // Only events for this site's own website
  if (req.body?.payload?.website !== UMAMI_WEBSITE_ID) return res.status(400).json({ error: 'Unknown website' })
  try {
    const headers = {
      'Content-Type': 'application/json',
      'User-Agent': req.get('User-Agent') || '',
      // Umami reads the visitor's address from this, as Cloudflare sends it
      'CF-Connecting-IP': req.get('CF-Connecting-IP') || req.ip,
    }
    for (const name of ['x-umami-website-id', 'x-umami-hostname', 'x-umami-cache']) {
      if (req.get(name)) headers[name] = req.get(name)
    }
    const r = await fetch(`${UMAMI_URL}/api/send`, { method: 'POST', headers, body: JSON.stringify(req.body) })
    res.status(r.status).type(r.headers.get('content-type') || 'application/json').send(await r.text())
  } catch (err) {
    console.error('Analytics send error:', err.message)
    res.status(502).end()
  }
})

// Plugin assets (public, before auth — sandbox iframes need these). Sent
// with the sandbox header, so a plugin's page opened at its own address runs
// with an origin of its own, null, never as this site; a plugin's main
// script, which the editor imports, isn't a page and isn't affected.
const userPluginsDir = path.join(DATA_DIR, 'plugins')
const bundledPluginsDir = path.join(__dirname, '..', 'plugins')
const PLUGIN_FILE_SANDBOX = 'sandbox allow-scripts'
fs.ensureDirSync(userPluginsDir)
app.use('/api/plugins/:slug/assets', requireValidSlug(), (req, res, next) => {
  res.setHeader('Content-Security-Policy', PLUGIN_FILE_SANDBOX)
  res.setHeader('X-Content-Type-Options', 'nosniff')
  const slug = req.params.slug
  const userDir = path.join(userPluginsDir, slug, 'dist')
  const bundledDir = path.join(bundledPluginsDir, slug, 'dist')
  if (fs.existsSync(userDir)) {
    express.static(userDir)(req, res, next)
  } else if (fs.existsSync(bundledDir)) {
    express.static(bundledDir)(req, res, next)
  } else {
    next()
  }
})

// Plugin listing (public, before auth — needed by client plugin loader)
app.get('/api/plugins', async (req, res) => {
  try {
    const plugins = await storage.listPlugins()
    res.json(plugins)
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// A community plugin with no approved version isn't listed yet
const listedPlugin = async slug => {
  const plugin = await storage.getPlugin(slug)
  return plugin && (!plugin.community || plugin.published) ? plugin : null
}

app.get('/api/plugins/:slug', async (req, res) => {
  try {
    const plugin = await listedPlugin(req.params.slug)
    if (!plugin) return res.status(404).json({ error: 'Plugin not found' })
    res.json(plugin)
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

app.get('/api/plugins/:slug/manifest', async (req, res) => {
  try {
    const plugin = await listedPlugin(req.params.slug)
    if (!plugin) return res.status(404).json({ error: 'Plugin not found' })
    res.json(plugin.manifest)
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// The deck viewer's preview of an AI collaborator link's deck
// (server/mcp/viewer.js), ahead of sign-in: AI chat apps frame it on other
// sites, where a redirect to Clerk (its handshake) is blocked, and it needs
// no account. mcpRoute is made further down, before any request comes.
app.get('/ai-preview/:token', deckPageLimiter, (req, res, next) => (mcpRoute ? mcpRoute.preview(req, res) : next()))
// The account-level MCP server behind AI access tokens (server/mcp/account.js),
// ahead of sign-in too: its token is the sign-in, sent as a Bearer header,
// which Clerk would otherwise read as one of its own
app.all('/mcp', mcpMissLimiter, mcpTokenLimiter, (req, res, next) => (mcpRoute ? mcpRoute.account(req, res) : next()))
// A file sent to an address request_upload gave (server/mcp/index.js): the
// address is the sign-in, used once
app.all('/mcp/upload/:ticket', mcpMissLimiter, (req, res, next) => (mcpRoute ? mcpRoute.upload(req, res) : next()))
// How an AI chat app signs in to /mcp with OAuth (server/mcp/oauth.js): the
// protected resource metadata a 401 from /mcp points at, and Clerk's
// authorization server metadata for apps written to an older MCP spec. Not
// found where there's no sign-in (self-hosted).
const mcpSignIn = (req, res, next) => (mcpRoute?.oauth?.enabled ? next() : res.status(404).json({ error: 'Not found' }))
app.get(['/.well-known/oauth-protected-resource', '/.well-known/oauth-protected-resource/mcp'], mcpSignIn, (req, res) => {
  res.set('Cache-Control', 'public, max-age=300').json(mcpRoute.oauth.resourceMetadata(siteOrigin(req)))
})
// With Better Auth the authorization server is <origin>/api/auth, so RFC
// 8414 puts its metadata at /.well-known/oauth-authorization-server/api/auth
// (and OpenID's likewise); the bare paths answer the same, as Clerk's did
app.get(['/.well-known/oauth-authorization-server', '/.well-known/oauth-authorization-server/mcp', '/.well-known/oauth-authorization-server/api/auth'], mcpSignIn, async (req, res) => {
  try {
    res.set('Cache-Control', 'public, max-age=300').json(await mcpRoute.oauth.authorizationServerMetadata())
  } catch (err) {
    console.error('MCP OAuth: the authorization server\'s metadata failed:', err.message)
    res.status(502).json({ error: 'The sign-in server could not be reached. Try again shortly.' })
  }
})
app.get(['/.well-known/openid-configuration', '/.well-known/openid-configuration/api/auth'], mcpSignIn, async (req, res, next) => {
  if (!mcpRoute.oauth.openIdConfiguration) return next()
  try {
    res.set('Cache-Control', 'public, max-age=300').json(await mcpRoute.oauth.openIdConfiguration())
  } catch (err) {
    console.error('MCP OAuth: the OpenID configuration failed:', err.message)
    res.status(502).json({ error: 'The sign-in server could not be reached. Try again shortly.' })
  }
})

// Auth: in cloud mode, reads the sign-in (Clerk's session, or Better Auth's
// bearer token) and attaches req.userId. Self-hosted: req.userId = null.
authStack().forEach(mw => app.use(mw))

// Signed-in users' account id and plan by auth ID, for PROVISION_TTL. A plan
// change, from an admin or a Stripe webhook, drops the account's entry, by
// users.auth_id. An account moved to Better Auth ahead of the switch is
// cached under the Clerk id it signs in with, so delete() also drops entries
// whose account has that auth_id.
class ProvisionCache extends Map {
  delete(authId) {
    let hit = super.delete(authId)
    for (const [key, entry] of this) if (entry.authId === authId) hit = super.delete(key) || hit
    return hit
  }
}
const provisionCache = new ProvisionCache()

// User provisioning (cloud mode only): maps the provider's auth ID (Clerk's
// or Better Auth's) → internal UUID. On first authenticated request, creates
// a row in the users table.
let clerkClient = null
if (AUTH_PROVIDER === 'clerk') {
  try { clerkClient = require('@clerk/express').clerkClient } catch {}
}
const PROVISION_TTL = 5 * 60 * 1000

// The account for an auth ID, { id, plan }, made the first time that person
// signs in: by the middleware below, or by an app signing them in to /mcp
// (server/mcp/oauth.js, Clerk's ids). provider: who issued the id.
async function provisionUser(authId, provider = AUTH_PROVIDER) {
  const cached = provisionCache.get(authId)
  if (cached && Date.now() - cached.cachedAt < PROVISION_TTL) return cached

  // A Clerk id may be in clerk_id: the account was moved to Better Auth
  // ahead of the switch (auth/seed-from-clerk.js) and still signs in with Clerk
  const { rows } = await storage.query(
    `SELECT id, auth_id, plan, plan_expires_at FROM users WHERE auth_id = $1${provider === 'clerk' ? ' OR clerk_id = $1' : ''}`, [authId])
  if (rows.length) {
    let plan = rows[0].plan
    // Pro from invite rewards that has ended (services/invite-rewards.js)
    if (rows[0].plan_expires_at && rows[0].plan_expires_at <= new Date()
      && (await inviteRewards.expireRewards(storage, { userId: rows[0].id })).length) plan = 'free'
    const found = { id: rows[0].id, authId: rows[0].auth_id, plan, cachedAt: Date.now() }
    provisionCache.set(authId, found)
    return found
  }

  let email = `${authId}@auth.local`
  let name = ''
  let avatarUrl = ''
  if (provider === 'better-auth') {
    // Better Auth keeps the profile in its own table: no network call
    const { rows: [profile] } = await storage.query('SELECT email, name, image FROM auth_user WHERE id = $1', [authId])
    if (!profile) throw new Error('No Better Auth user for this token')
    email = profile.email || email
    name = profile.name || ''
    avatarUrl = profile.image || ''
  } else if (clerkClient) {
    try {
      const cu = await clerkClient.users.getUser(authId)
      email = cu.emailAddresses?.[0]?.emailAddress || email
      name = [cu.firstName, cu.lastName].filter(Boolean).join(' ')
      avatarUrl = cu.imageUrl || ''
    } catch (e) { console.error('Clerk user fetch failed:', e.message) }
  }

  const id = uuidv4()
  // Two first requests at once: the second finds the first's row
  const { rows: [inserted] } = await storage.query(
    `INSERT INTO users (id, email, name, avatar_url, auth_provider, auth_id) VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (auth_id) DO NOTHING RETURNING id`,
    [id, email, name, avatarUrl, provider, authId]
  )
  if (!inserted) return provisionUser(authId, provider)
  const made = { id, authId, plan: 'free', cachedAt: Date.now() }
  provisionCache.set(authId, made)
  return made
}

if (IS_CLOUD) {
  app.use(async (req, res, next) => {
    if (!req.userId) return next()
    const authId = req.userId
    req.authId = authId
    try {
      const account = await provisionUser(authId)
      req.userId = account.id
      req.userPlan = account.plan
    } catch (err) {
      console.error('User provisioning error:', err.message)
      return res.status(500).json({ error: 'User provisioning failed' })
    }
    next()
  })
}

// Guest mode: try the editor without an account. A guest session and all of
// its files are deleted when its tab closes or after GUEST_IDLE_HOURS idle.
if (IS_CLOUD) {
  app.get('/api/guest/config', (req, res) => {
    const enabled = isGuestModeEnabled()
    res.json({ enabled, turnstileSiteKey: enabled ? process.env.TURNSTILE_SITE_KEY : null, idleHours: GUEST_IDLE_HOURS })
  })

  app.post('/api/guest', guestCreateLimiter, async (req, res) => {
    if (!isGuestModeEnabled()) return res.status(404).json({ error: 'Guest mode is not available' })
    try {
      const ok = await verifyTurnstile(req.body?.turnstileToken, req.get('CF-Connecting-IP') || req.ip)
      if (!ok) return res.status(403).json({ error: 'Verification failed. Please try again.' })
      res.status(201).json(await createGuestSession(storage))
    } catch (err) {
      console.error('Guest session error:', err.message)
      res.status(500).json({ error: 'Could not start a guest session' })
    }
  })

  // Sent with navigator.sendBeacon when the tab closes, which can't set
  // headers, so the token comes as the plain-text body.
  app.post('/api/guest/close', express.text(), async (req, res) => {
    try {
      if (typeof req.body === 'string' && req.body) await closeGuestSession(storage, req.body)
      res.status(204).end()
    } catch (err) {
      res.status(500).end()
    }
  })

  app.use(guestAuth(storage))

  app.post('/api/guest/resume', async (req, res) => {
    if (!req.isGuest) return res.status(401).json({ error: 'This guest session has ended.', code: 'guest_expired' })
    try {
      const { rows } = await storage.query(
        'SELECT id FROM presentations WHERE user_id = $1 AND is_template = false ORDER BY created_at LIMIT 1',
        [req.userId]
      )
      res.json({ presentationId: rows[0]?.id || null, idleHours: GUEST_IDLE_HOURS })
    } catch (err) {
      res.status(500).json({ error: safeErrorMessage(err) })
    }
  })

  // Recorded as activity by guestAuth; nothing else to do
  app.post('/api/guest/activity', (req, res) => res.status(204).end())
}

// GET /api/plans — the listed plans, for pricing and upgrade options, each
// with its prices and marked purchasable when billing is on and it has one;
// and the plans teams are bought on, by the seat. Public, so it can be shown
// before anyone signs in.
if (IS_CLOUD) {
  const shownPlan = p => {
    const { stripePriceId, public: _public, sortOrder, ...shown } = planJSON(p)
    return shown
  }
  app.get('/api/plans', (req, res) => {
    const billing = stripeService.isEnabled()
    res.json({
      billing,
      plans: listPlans().filter(p => p.public && !p.perSeat).map(p => ({ ...shownPlan(p), purchasable: billing && p.prices.length > 0 })),
      teamPlans: billing ? teamPlans().map(shownPlan) : [],
    })
  })
}

// A community plugin version's sandbox page, with its CSP, and its other
// files, as the editor and the plugin pages load them: anyone's once it's
// approved, signed in or not, and before that its importer's and admins'.
// Sent with the sandbox header, like the plugin folders' assets.
const PLUGIN_VERSION_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/
const PLUGIN_ID_RE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/
async function sendPluginVersionFile(req, res, filePath) {
  const { pluginId, version } = req.params
  if (!PLUGIN_ID_RE.test(pluginId) || !PLUGIN_VERSION_RE.test(version) || !IS_CLOUD) return res.status(404).json({ error: 'Not found' })
  if (!(await communityPlugins.hasTables(storage))) return res.status(404).json({ error: 'Not found' })
  const file = await communityPlugins.versionFile(storage, pluginId, version, filePath)
  if (!file?.content || !communityPlugins.canSee(file, { userId: req.userId, admin: isAdmin(req) })) return res.status(404).json({ error: 'Not found' })
  res.setHeader('Content-Security-Policy', PLUGIN_FILE_SANDBOX)
  res.setHeader('X-Content-Type-Options', 'nosniff')
  // Its status can change (revoked), so it's checked each time
  res.setHeader('Cache-Control', 'private, no-cache')
  if (filePath === null) res.type('html').send(communityPlugins.sandboxPage(file))
  else res.type(file.contentType).send(file.content)
}
app.get('/api/plugin-versions/:pluginId/:version/sandbox', async (req, res) => {
  try { await sendPluginVersionFile(req, res, null) } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})
app.get('/api/plugin-files/:pluginId/:version/*', async (req, res) => {
  try { await sendPluginVersionFile(req, res, req.params[0]) } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// "Download everything" (services/account-export.js). A signed-in POST to
// /api/me/export makes a short-lived link, so the browser downloads the zip
// itself, streamed, rather than holding it in memory first.
const EXPORT_TICKET_MS = 5 * 60 * 1000
const exportTickets = new Map() // ticket -> { userId, expires }
const exportsRunning = new Set() // users with an export being written
if (IS_CLOUD) {
  app.get('/api/account-export/:ticket', async (req, res) => {
    const ticket = exportTickets.get(req.params.ticket)
    exportTickets.delete(req.params.ticket)
    if (!ticket || ticket.expires < Date.now()) return res.status(404).json({ error: 'This download link has expired. Start the download again.' })
    if (exportsRunning.has(ticket.userId)) return res.status(429).json({ error: 'A download of your account is already running' })
    exportsRunning.add(ticket.userId)
    const day = new Date().toISOString().slice(0, 10)
    res.setHeader('Content-Type', 'application/zip')
    res.setHeader('Content-Disposition', `attachment; filename="parallax-export-${day}.zip"`)
    res.setHeader('Cache-Control', 'private, no-store')
    try {
      await writeAccountExport(storage, ticket.userId, res, {
        deckJson: id => storage.getPresentation(id, ticket.userId),
        deckHtml: async deck => generateRevealHTML(deck, { deckData: await deckData(deck, ticket.userId) }),
        localFile: uploadsFile,
        dataDir: DATA_DIR,
      })
    } catch (err) {
      console.error('Account export failed:', err.message)
      if (!res.headersSent) res.status(500).json({ error: safeErrorMessage(err) })
      else res.destroy(err)
    } finally {
      exportsRunning.delete(ticket.userId)
    }
  })
}

// --- Problem reports (cloud only; services/issue-reports.js) ---
// POST /api/reports from anyone: signed in, a guest, or signed out (so
// before the sign-in check below). Admins
// list them (GET /api/admin/reports?status=new|triaged|fixed|wontfix|all)
// and change a report's status (PATCH /api/admin/reports/:id).
const reportLimiter = issueReports.createLimiter()
const clientIp = req => req.headers['cf-connecting-ip'] || req.socket.remoteAddress || ''
function reportRoute(handler, { admin = false } = {}) {
  return async (req, res) => {
    if (!IS_CLOUD || !storage.query || (admin && !isAdmin(req))) return res.status(404).json({ error: 'Not found' })
    try {
      await handler(req, res)
    } catch (err) {
      if (err instanceof issueReports.ReportError) return res.status(err.status).json({ error: err.message })
      console.error('Report error:', err.message)
      res.status(500).json({ error: safeErrorMessage(err) })
    }
  }
}

app.post('/api/reports', reportRoute(async (req, res) => {
  const report = issueReports.cleanReport(req.body || {})
  const sender = req.isGuest ? 'guest' : req.userId ? 'account' : 'anonymous'
  if (!reportLimiter(sender === 'account' ? `u:${req.userId}` : `ip:${clientIp(req)}`)) {
    return res.status(429).json({ error: `That’s ${issueReports.LIMIT} reports this hour. Write to support@parallax-presentations.com, or try again later.` })
  }
  const made = await issueReports.createReport(storage, { userId: req.userId, sender, report })
  issueReports.notify({ id: made.id, category: report.category }, { origin: PUBLIC_ORIGIN })
  res.status(201).json(made)
}))

app.get('/api/admin/reports', reportRoute(async (req, res) => {
  res.json(await issueReports.listReports(storage, { status: String(req.query.status || 'new') }))
}, { admin: true }))

app.patch('/api/admin/reports/:id', reportRoute(async (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isSafeInteger(id) || id < 1) return res.status(404).json({ error: 'No such report' })
  res.json(await issueReports.setStatus(storage, id, req.body?.status))
}, { admin: true }))

// The nightly performance run's reports, with their own token (see
// GET /api/admin/perf)
const perfReports = require('./services/perf-reports')
app.post('/api/perf/reports', async (req, res) => {
  if (!storage.query || !process.env.PERF_REPORT_TOKEN) return res.status(404).json({ error: 'Not found' })
  if (!perfReports.authorized(req.headers.authorization)) return res.status(401).json({ error: 'Not authorized' })
  try {
    res.status(201).json(await perfReports.save(storage, req.body))
  } catch (err) {
    if (err instanceof perfReports.PerfReportError) return res.status(err.status).json({ error: err.message })
    console.error('Performance report error:', err.message)
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// The desktop app's offline copy (services/sync-feed.js), with the access
// token it signed in with rather than a session: before the sign-in check
if (IS_CLOUD && storage.query) {
  const { createSyncRoutes } = require('./services/sync-feed')
  app.use('/api/sync', createSyncRoutes({
    storage,
    getOAuth: () => mcpOAuth,
    presentationAccess: collaboration.presentationAccess,
    deckData,
    pluginSandboxes,
    openFile: async row => {
      if (isR2Enabled() && !String(row.storageKey).startsWith('local:')) {
        const { body, contentLength } = await streamFromR2(row.storageKey)
        return { stream: body, size: contentLength }
      }
      const file = uploadsFile(row.filename)
      return file && fs.existsSync(file) ? { stream: fs.createReadStream(file), size: fs.statSync(file).size } : null
    },
    localFile: uploadsFile,
    limiter: apiLimiter,
    // Files added to a deck on the computer (level 2), under the names the
    // app gave them, with the plan's limits of any upload
    quota: storageQuota,
    allowedExtensions: ALLOWED_UPLOAD_EXTENSIONS,
    keep: async (tmp, { name, deckId, ownerId, sha256 }) => {
      const contentType = uploadContentType(name)
      let storageKey = `local:${name}`
      let size = fs.statSync(tmp).size
      if (isR2Enabled()) {
        storageKey = `${ownerId}/${name}`
        ;({ size } = await uploadToR2(tmp, storageKey, contentType))
      } else {
        const dest = uploadsFile(name)
        if (!dest) throw new Error('Not a file name')
        fs.ensureDirSync(path.dirname(dest))
        fs.copySync(tmp, dest)
      }
      await storage.query(
        'INSERT INTO uploads (id, presentation_id, user_id, filename, storage_key, content_type, size_bytes, file_hash) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
        [uuidv4(), deckId, ownerId, name, storageKey, contentType, size, sha256])
    },
  }))
}

// Protect all /api routes in cloud mode, but for a live session's feed and
// votes, which its audience uses without signing in
const LIVE_AUDIENCE = /^\/live\/[^/]+\/(stream|status|texts|vote|market|ask|upvote|review)$/
app.use('/api', (req, res, next) => (LIVE_AUDIENCE.test(req.path) ? next() : requireUser(req, res, next)))
// A live session's requests have limits of their own: a whole room's phones
// may share one address
app.use('/api', (req, res, next) => (req.path.startsWith('/live/') ? next() : apiLimiter(req, res, next)))

// Plan quota check helper
// Templates and saved versions are whole decks kept in the database (up to
// 10 MB each), outside the storage a plan counts, so each has a number limit
// on every plan. The most anyone had on 2026-09-27 was one template and no
// versions.
const MAX_TEMPLATES = 20
const MAX_VERSIONS = 50

// Whether `sql` (with `params`) counts fewer than `limit`; else answers 403
async function belowLimit(res, sql, params, limit, message, code) {
  if (!storage.query) return true
  const { rows } = await storage.query(sql, params)
  if (rows[0].count < limit) return true
  res.status(403).json({ error: 'limit_reached', message, code, vars: { limit }, limit, current: rows[0].count })
  return false
}
const belowTemplateLimit = (req, res) => belowLimit(res,
  'SELECT COUNT(*)::int AS count FROM presentations WHERE user_id = $1 AND is_template = true', [req.userId],
  MAX_TEMPLATES, `You can keep up to ${MAX_TEMPLATES} templates. Delete one to save another.`, 'template_limit')

// A plan's presentation limit is how many of their own they can have: at
// it, making another is refused. An account already past it (after leaving
// Pro, say) keeps them all, its newest editable and the rest read-only
// (services/deck-locks.js).
async function checkPresentationQuota(req, res) {
  if (!IS_CLOUD || !req.userId) return true
  const limits = planFor(req.userPlan)
  if (limits.maxPresentations === Infinity) return true
  const { rows } = await storage.query(
    'SELECT COUNT(*)::int as count FROM presentations WHERE user_id = $1 AND team_id IS NULL AND is_template = false',
    [req.userId]
  )
  if (rows[0].count >= limits.maxPresentations) {
    const n = limits.maxPresentations
    res.status(403).json({
      error: 'presentation_limit_reached',
      ...(req.isGuest
        ? { message: 'Guest mode is limited to one presentation.', code: 'guest_presentation_limit' }
        : { message: `The ${limits.name} plan holds ${n} presentation${n === 1 ? '' : 's'}. Delete one to make another.`, code: 'presentation_limit', vars: { plan: limits.name, count: n } }),
      limit: n, current: rows[0].count,
    })
    return false
  }
  return true
}

const accountLocale = require('./services/locale')
const { translationLimit, translationLimitProblem } = require('./services/translation-limit')
const { serverT, formatDay } = require('./i18n')

// GET /api/me — returns user plan and usage
app.get('/api/me', async (req, res) => {
  if (!IS_CLOUD) return res.json({ plan: null, presentationCount: 0, limits: null })
  try {
    const limits = planFor(req.userPlan)
    const { rows } = await storage.query(
      'SELECT COUNT(*)::int as count FROM presentations WHERE user_id = $1 AND team_id IS NULL AND is_template = false',
      [req.userId]
    )
    res.json({
      id: req.userId,
      plan: limits.id,
      planName: limits.name,
      presentationCount: rows[0].count,
      storageUsed: await storageUsedBytes(storage, req.userId),
      limits: {
        // How many of their own presentations they can have (past it, after
        // a downgrade, the newest stay editable and older ones read-only)
        maxPresentations: limits.maxPresentations === Infinity ? null : limits.maxPresentations,
        storageBytes: limits.storageBytes,
        maxFileBytes: limits.maxFileBytes,
      },
      billing: stripeService.isEnabled(),
      isAdmin: isAdmin(req),
      // The sign-up questions, not answered yet (services/signup-survey.js)
      survey: { pending: !req.isGuest && !!req.userId && await signupSurvey.isPending(storage, req.userId) },
      // When the account is to be deleted, if its owner asked (services/account-deletion.js)
      deletionScheduledAt: await deletionScheduledAt(req.userId),
      // Whether they said yes to news and offers by email (services/marketing.js)
      marketingEmail: req.isGuest ? false : (await marketing.getChoice(storage, req.userId)).optedIn,
      // Pro earned by bringing people in through invite links: { days,
      // planExpiresAt, joined }, or null (services/invite-rewards.js)
      inviteRewards: req.isGuest ? null : await inviteRewards.rewardSummary(storage, req.userId),
      // The language they read Parallax in, or null if never chosen (services/locale.js)
      locale: req.isGuest || !storage.query ? null : await accountLocale.getLocale(storage, req.userId),
    })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// --- The terms and policies an account agrees to (cloud only, signed-in
// accounts; services/agreements.js). GET /api/me/agreements: { pending }, the
// documents still to agree to; POST { versions: { <document>: <version> } }
// agrees to them (409 if one changed meanwhile). The app asks before
// anything else (client/src/components/AgreementGate.jsx).
const agreements = require('./services/agreements')
function agreementRoute(handler) {
  return async (req, res) => {
    if (!IS_CLOUD || !storage.query || req.isGuest || !req.userId) return res.status(404).json({ error: 'Not found' })
    try {
      await handler(req, res)
    } catch (err) {
      if (err instanceof agreements.AgreementError) return res.status(err.status).json({ error: err.message, code: err.code })
      res.status(500).json({ error: safeErrorMessage(err) })
    }
  }
}
app.get('/api/me/agreements', agreementRoute(async (req, res) => {
  res.json({ pending: await agreements.pending(storage, req.userId) })
}))
app.post('/api/me/agreements', agreementRoute(async (req, res) => {
  res.json({ pending: await agreements.accept(storage, req.userId, req.body?.versions) })
}))

// --- The sign-up questions (cloud only, signed-in accounts; services/signup-survey.js) ---
// GET /api/me/survey: { questions, answers }; PUT saves answers (every
// question optional, at least one answered).
function surveyRoute(handler) {
  return async (req, res) => {
    if (!IS_CLOUD || !storage.query || req.isGuest || !req.userId) return res.status(404).json({ error: 'Not found' })
    try {
      await handler(req, res)
    } catch (err) {
      if (err instanceof signupSurvey.SurveyError) return res.status(err.status).json({ error: err.message })
      res.status(500).json({ error: safeErrorMessage(err) })
    }
  }
}

app.get('/api/me/survey', surveyRoute(async (req, res) => {
  res.json({ questions: signupSurvey.QUESTIONS, answers: await signupSurvey.getAnswers(storage, req.userId) })
}))

app.put('/api/me/survey', surveyRoute(async (req, res) => {
  res.json({ answers: await signupSurvey.saveAnswers(storage, req.userId, req.body || {}) })
}))

// --- Your data: download everything, and delete the account (cloud only,
// signed-in accounts; services/account-export.js, services/account-deletion.js)
async function deletionScheduledAt(userId) {
  if (!storage.query || !userId) return null
  const { rows } = await storage.query('SELECT deletion_scheduled_at FROM users WHERE id = $1', [userId])
  return rows[0]?.deletion_scheduled_at ? rows[0].deletion_scheduled_at.toISOString() : null
}
function accountRoute(handler) {
  return async (req, res) => {
    if (!IS_CLOUD || !storage.query || req.isGuest || !req.userId) return res.status(404).json({ error: 'Not found' })
    try {
      await handler(req, res)
    } catch (err) {
      if (err instanceof accountDeletion.AccountError) {
        return res.status(err.status).json({ error: err.message, ...(err.blockingTeams ? { blockingTeams: err.blockingTeams } : {}) })
      }
      console.error('Account route error:', err.message)
      res.status(500).json({ error: safeErrorMessage(err) })
    }
  }
}

// POST /api/me/export: a link that downloads the account as a zip, for 5 minutes
app.post('/api/me/export', accountRoute(async (req, res) => {
  for (const [t, v] of exportTickets) if (v.expires < Date.now()) exportTickets.delete(t)
  const ticket = crypto.randomBytes(24).toString('base64url')
  exportTickets.set(ticket, { userId: req.userId, expires: Date.now() + EXPORT_TICKET_MS })
  res.json({ url: `/api/account-export/${ticket}` })
}))

// The language they read Parallax in (services/locale.js): PUT { locale }
// with a supported code; answers { locale }
app.put('/api/me/locale', accountRoute(async (req, res) => {
  const locale = await accountLocale.setLocale(storage, req.userId, req.body?.locale)
  if (!locale) return res.status(400).json({ error: `Say locale: one of ${accountLocale.SUPPORTED.join(', ')}`, code: 'bad_locale' })
  res.json({ locale })
}))

// News and offers by email (services/marketing.js): GET { optedIn, at };
// PUT { optedIn } says yes or no
app.get('/api/me/email-preferences', accountRoute(async (req, res) => {
  res.json(await marketing.getChoice(storage, req.userId))
}))
app.put('/api/me/email-preferences', accountRoute(async (req, res) => {
  if (typeof req.body?.optedIn !== 'boolean') return res.status(400).json({ error: 'Say optedIn: true or false' })
  res.json(await marketing.setChoice(storage, req.userId, req.body.optedIn))
}))

// More email addresses on the account, verified with a code
// (services/user-emails.js), such as a school address for the education
// price. GET lists them with the sign-in address; POST { email } sends a
// code; POST /verify { email, code } checks it; DELETE removes one.
const userEmails = require('./services/user-emails')
const userEmailRoute = handler => accountRoute(async (req, res) => {
  try { await handler(req, res) } catch (err) {
    if (err instanceof userEmails.UserEmailError) return res.status(err.status).json({ error: err.message })
    throw err
  }
})
app.get('/api/me/emails', userEmailRoute(async (req, res) => {
  const { rows: [me] } = await storage.query('SELECT email FROM users WHERE id = $1', [req.userId])
  res.json({ signInEmail: me?.email || null, emails: await userEmails.listEmails(storage, req.userId), canSend: emailService.isEnabled() })
}))
app.post('/api/me/emails', authLimiter, userEmailRoute(async (req, res) => {
  if (!emailService.isEnabled()) return res.status(503).json({ error: 'This server can’t send email, so addresses can’t be verified here' })
  const sent = await userEmails.startVerification(storage, req.userId, req.body?.email, {
    send: async ({ to, code, minutes }) => emailService.send({ to, ...userEmails.codeEmail({ code, minutes, locale: await accountLocale.getLocale(storage, req.userId) || 'en' }), replyTo: 'support@parallax-presentations.com' }),
  })
  res.status(201).json(sent)
}))
app.post('/api/me/emails/verify', authLimiter, userEmailRoute(async (req, res) => {
  res.json(await userEmails.confirmEmail(storage, req.userId, req.body?.email, req.body?.code))
}))
app.delete('/api/me/emails/:email', userEmailRoute(async (req, res) => {
  await userEmails.removeEmail(storage, req.userId, req.params.email)
  res.json({ removed: true })
}))

// GET: what deleting would take, and the date if asked; POST { confirm: email }
// schedules it; DELETE keeps the account
app.get('/api/me/deletion', accountRoute(async (req, res) => {
  res.json(await accountDeletion.deletionSummary(storage, req.userId))
}))
app.post('/api/me/deletion', accountRoute(async (req, res) => {
  const summary = await accountDeletion.requestDeletion(storage, req.userId, { confirm: req.body?.confirm })
  console.log(`Account ${req.userId} scheduled for deletion on ${summary.scheduledAt}`)
  // Asking to delete the account stops news email at once
  await marketing.setChoice(storage, req.userId, false).catch(err => console.error('Marketing opt-out failed:', err.message))
  if (emailService.isEnabled()) {
    // In the account's language (server/i18n), English if none
    const locale = await accountLocale.getLocale(storage, req.userId) || 'en'
    const t = (key, vars) => serverT(locale, `email.deletion.${key}`, vars)
    const day = formatDay(locale, summary.scheduledAt)
    emailService.send({
      to: summary.email,
      subject: t('subject'),
      text: `${t('body', { day })}\n\n`
        + `${t('keep', { url: `${req.headers.origin || 'https://parallax-presentations.com'}/dashboard` })}\n\n`
        + `${t('download')}\n`,
      replyTo: 'support@parallax-presentations.com',
      idempotencyKey: `account-deletion-${req.userId}-${summary.scheduledAt}`,
    }).catch(err => console.error('Deletion email failed:', err.message))
  }
  res.json(summary)
}))
app.delete('/api/me/deletion', accountRoute(async (req, res) => {
  const summary = await accountDeletion.cancelDeletion(storage, req.userId)
  console.log(`Account ${req.userId} kept: deletion canceled`)
  res.json(summary)
}))


// GET /api/admin/overview — sign-ups, per-user storage and processing, and
// container CPU/memory. Not found for anyone who isn't an admin.
app.get('/api/admin/overview', async (req, res) => {
  if (!isAdmin(req)) return res.status(404).json({ error: 'Not found' })
  try {
    res.json({ ...await getAdminOverview(storage, PLAN_LIMITS), billingEnabled: stripeService.isEnabled() })
  } catch (err) {
    console.error('Admin overview error:', err.message)
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/admin/guest-sessions/end-all — ends every guest session and
// deletes its work. Not found for anyone who isn't an admin.
app.post('/api/admin/guest-sessions/end-all', async (req, res) => {
  if (!IS_CLOUD || !isAdmin(req)) return res.status(404).json({ error: 'Not found' })
  try {
    const result = await endAllGuestSessions(storage)
    console.log(`Admin ended ${result.ended} guest sessions`)
    res.json(result)
  } catch (err) {
    console.error('End guest sessions error:', err.message)
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/admin/users/:id/plan — puts an account on another plan, given as
// { plan }. Not found for anyone who isn't an admin.
app.post('/api/admin/users/:id/plan', async (req, res) => {
  if (!IS_CLOUD || !isAdmin(req)) return res.status(404).json({ error: 'Not found' })
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: 'Invalid id' })
  const plan = req.body?.plan
  if (!assignablePlans().includes(plan)) return res.status(400).json({ error: 'Unknown plan' })
  try {
    const result = await setUserPlan(storage, PLAN_LIMITS, req.params.id, plan)
    if (!result) return res.status(404).json({ error: 'Account not found' })
    // Their next request reads the new plan instead of the cached one
    if (result.authId) provisionCache.delete(result.authId)
    console.log(`Admin moved account ${req.params.id} from ${result.previousPlan} to ${plan}`)
    res.json({ previousPlan: result.previousPlan, plan, hasSubscription: result.hasSubscription, unexpired: result.unexpired })
  } catch (err) {
    console.error('Plan change error:', err.message)
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// Plans: POST /api/admin/plans adds one, PUT /api/admin/plans/:id saves one
// and DELETE /api/admin/plans/:id removes one no account is on. Not found for
// anyone who isn't an admin.
function planRoute(handler) {
  return async (req, res) => {
    if (!IS_CLOUD || !isAdmin(req)) return res.status(404).json({ error: 'Not found' })
    try {
      await handler(req, res)
    } catch (err) {
      if (err instanceof PlanError || err instanceof education.EducationError || err instanceof promotions.PromotionError) return res.status(err.status).json({ error: err.message })
      console.error('Plan edit error:', err.message)
      res.status(500).json({ error: safeErrorMessage(err) })
    }
  }
}

app.post('/api/admin/plans', planRoute(async (req, res) => {
  const plan = await createPlan(storage, req.body || {})
  console.log(`Admin added plan ${plan.id}`)
  res.status(201).json({ plan: planJSON(plan) })
}))

app.put('/api/admin/plans/:id', planRoute(async (req, res) => {
  const { plan } = await updatePlan(storage, req.params.id, req.body || {})
  console.log(`Admin saved plan ${plan.id}`)
  res.json({ plan: planJSON(plan) })
}))

app.delete('/api/admin/plans/:id', planRoute(async (req, res) => {
  await deletePlan(storage, req.params.id)
  console.log(`Admin deleted plan ${req.params.id}`)
  res.json({ success: true })
}))

// A plan's prices: POST /api/admin/plans/:id/prices adds one ({ priceId,
// and, when Stripe isn't set up here to describe it, interval and
// amountCents }), DELETE …/prices/:priceId stops selling at one.
app.post('/api/admin/plans/:id/prices', planRoute(async (req, res) => {
  const describe = process.env.STRIPE_SECRET_KEY ? stripeService.describePrice : null
  const plan = await addPlanPrice(storage, req.params.id, req.body || {}, describe)
  console.log(`Admin added price ${req.body?.priceId} to plan ${req.params.id}`)
  res.status(201).json({ plan: planJSON(plan) })
}))

app.delete('/api/admin/plans/:id/prices/:priceId', planRoute(async (req, res) => {
  const plan = await removePlanPrice(storage, req.params.id, req.params.priceId)
  console.log(`Admin removed price ${req.params.priceId} from plan ${req.params.id}`)
  res.json({ plan: planJSON(plan) })
}))

// The education price's school domains, beyond those known by their ending
// (services/education.js): GET lists them, with whether the coupon is set
// and what it takes off; POST { domain, note? } adds one; DELETE removes one.
app.get('/api/admin/education-domains', planRoute(async (req, res) => {
  const coupon = education.educationCoupon()
  let discount = null
  if (coupon && stripeService.isEnabled()) discount = await stripeService.describeCoupon(coupon)
  res.json({ domains: await education.listDomains(storage), coupon: coupon ? { id: coupon, ...(discount || {}) } : null })
}))

app.post('/api/admin/education-domains', planRoute(async (req, res) => {
  const row = await education.addDomain(storage, req.body?.domain, req.body?.note)
  console.log(`Admin added education domain ${row.domain}`)
  res.status(201).json({ domain: row })
}))

app.delete('/api/admin/education-domains/:domain', planRoute(async (req, res) => {
  await education.removeDomain(storage, req.params.domain)
  console.log(`Admin removed education domain ${req.params.domain}`)
  res.json({ success: true })
}))

// Promotions (services/promotions.js): GET lists accounts on a plan for a set
// time, invite rewards, the reward's length, and Stripe promotion codes (null
// while billing is off; codesError when Stripe failed).
app.get('/api/admin/promotions', planRoute(async (req, res) => {
  let codes = null, codesError = null
  if (stripeService.isEnabled()) {
    try { codes = await promotions.listCodes(stripeService.getStripe()) } catch (err) { codesError = safeErrorMessage(err) }
  }
  res.json({
    temporary: await promotions.listTemporaryPlans(storage),
    ...(await promotions.listInviteRewards(storage)),
    rewardDays: inviteRewards.rewardDays(),
    maxGrantDays: promotions.MAX_GRANT_DAYS,
    plans: assignablePlans().filter(p => p !== 'free'),
    billing: stripeService.isEnabled(), codes, codesError,
    email: await marketing.summary(storage),
  })
}))

// Body: { email | userId, plan, days, note? }: the plan for that many days,
// then back to Free
app.post('/api/admin/promotions/grants', planRoute(async (req, res) => {
  const { email, userId, plan, days, note } = req.body || {}
  const grant = await promotions.grantPlan(storage, { email, userId, plan, days, note, grantedBy: req.userId }, assignablePlans())
  if (grant.authId) provisionCache.delete(grant.authId)
  console.log(`Admin gave ${grant.email} ${grant.plan} until ${grant.until}`)
  const { authId, ...rest } = grant
  res.status(201).json(rest)
}))

// Ends an account's plan for a set time now
app.delete('/api/admin/promotions/grants/:userId', planRoute(async (req, res) => {
  if (!isValidUUID(req.params.userId)) return res.status(400).json({ error: 'Invalid id' })
  const authId = await promotions.endGrant(storage, req.params.userId)
  if (authId === null) return res.status(404).json({ error: 'That account has no plan for a set time' })
  provisionCache.delete(authId)
  console.log(`Admin ended the plan for a set time of ${req.params.userId}`)
  res.json({ success: true })
}))

// Stripe promotion codes: POST makes a coupon and its code; PATCH { active }
// turns one off or back on
app.post('/api/admin/promotions/codes', planRoute(async (req, res) => {
  if (!stripeService.isEnabled()) return res.status(409).json({ error: 'Billing is switched off (PARALLAX_BILLING)' })
  const code = await promotions.createCode(stripeService.getStripe(), req.body || {})
  console.log(`Admin made promotion code ${code.code}`)
  res.status(201).json(code)
}))

app.patch('/api/admin/promotions/codes/:id', planRoute(async (req, res) => {
  if (!stripeService.isEnabled()) return res.status(409).json({ error: 'Billing is switched off (PARALLAX_BILLING)' })
  const code = await promotions.setCodeActive(stripeService.getStripe(), req.params.id, req.body?.active)
  console.log(`Admin turned promotion code ${code.code} ${code.active ? 'on' : 'off'}`)
  res.json(code)
}))

// The sign-up answers, for admins: GET /api/admin/survey totals them;
// /api/admin/survey.csv is every answer, one account a line
app.get('/api/admin/survey', planRoute(async (req, res) => {
  res.json({ questions: signupSurvey.QUESTIONS, ...await signupSurvey.summary(storage) })
}))

app.get('/api/admin/survey.csv', planRoute(async (req, res) => {
  res.set('Content-Type', 'text/csv; charset=utf-8')
  res.set('Content-Disposition', `attachment; filename="parallax-signup-answers-${new Date().toISOString().slice(0, 10)}.csv"`)
  res.send(await signupSurvey.csv(storage))
}))

// ---- Billing API ----
if (IS_CLOUD && stripeService.isEnabled()) {
  // Body: { plan, priceId? }, one of the plans for sale, at one of its prices
  // (its monthly one by default)
  app.post('/api/billing/checkout', authLimiter, requireUser, async (req, res) => {
    try {
      const plan = purchasablePlans().find(p => p.id === req.body?.plan)
      if (!plan) return res.status(400).json({ error: 'That plan isn’t for sale' })
      if (plan.id === req.userPlan) return res.status(400).json({ error: 'You’re already on that plan' })
      const price = req.body?.priceId ? plan.prices.find(p => p.priceId === req.body.priceId) : plan.prices[0]
      if (!price) return res.status(400).json({ error: 'The plan isn’t sold at that price' })
      const { rows } = await storage.query('SELECT email, name FROM users WHERE id = $1', [req.userId])
      if (!rows[0]) return res.status(404).json({ error: 'User not found' })
      // Students and educators: the education coupon, for a verified school email
      const coupon = education.educationCoupon()
      const school = coupon ? await education.educationFor(storage, { userId: req.userId, authId: req.authId, provider: AUTH_PROVIDER }) : { eligible: false }
      const baseUrl = req.headers.origin || 'https://parallax-presentations.com'
      const session = await stripeService.createCheckoutSession(
        storage, req.userId, rows[0].email, rows[0].name, plan,
        `${baseUrl}/dashboard?billing=success`,
        `${baseUrl}/dashboard?billing=cancel`,
        price,
        { coupon: school.eligible ? coupon : null }
      )
      res.json({ url: session.url, education: school.eligible })
    } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
  })

  // GET /api/billing/discounts — what the person's checkout takes off:
  // { promotionCodes, education: { percentOff, amountOffCents, duration,
  // durationMonths, eligible, domain } or null when there's no education price }
  app.get('/api/billing/discounts', requireUser, async (req, res) => {
    try {
      const coupon = education.educationCoupon()
      const discount = coupon ? await stripeService.describeCoupon(coupon) : null
      const school = discount ? await education.educationFor(storage, { userId: req.userId, authId: req.authId, provider: AUTH_PROVIDER }) : null
      res.json({ promotionCodes: true, education: discount ? { ...discount, ...school } : null })
    } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
  })

  app.post('/api/billing/portal', requireUser, async (req, res) => {
    try {
      const session = await stripeService.createPortalSession(storage, req.userId)
      res.json({ url: session.url })
    } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
  })

  app.get('/api/billing/status', requireUser, async (req, res) => {
    try {
      const status = await stripeService.getSubscriptionStatus(storage, req.userId)
      res.json(status)
    } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
  })

  app.post('/api/billing/cancel', requireUser, async (req, res) => {
    try {
      const result = await stripeService.cancelSubscription(storage, req.userId)
      res.json(result)
    } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
  })

  app.post('/api/billing/resume', requireUser, async (req, res) => {
    try {
      await stripeService.resumeSubscription(storage, req.userId)
      res.json({ ok: true })
    } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
  })
}

// Transcode a video file to H.264 MP4 if its codec isn't web-compatible.
// Returns the (possibly new) filename. Deletes the original on success.
const WEB_VIDEO_CODECS = new Set(['h264', 'vp8', 'vp9', 'av1', 'hevc', 'vp08', 'vp09'])
// ffmpeg, LibreOffice and pdftoppm on an uploaded file: in a child process
// the server doesn't wait on (a synchronous one held every request and live
// editing connection until it finished), killed after `timeout`, two at a
// time, and with none of the server's environment (its database, storage and
// sign-in keys), since they parse whatever was uploaded
const TOOL_ENV = { PATH: process.env.PATH, HOME: '/tmp', LANG: 'C.UTF-8' }
const TOOLS_AT_ONCE = 2
let toolsRunning = 0
const toolQueue = []

async function runTool(cmd, args, { timeout }) {
  if (toolsRunning >= TOOLS_AT_ONCE) await new Promise(resolve => toolQueue.push(resolve))
  toolsRunning++
  try {
    return await new Promise((resolve, reject) => {
      execFile(cmd, args, { timeout, killSignal: 'SIGKILL', env: TOOL_ENV, maxBuffer: 16 * 1024 * 1024 }, (err, stdout) => err ? reject(err) : resolve(stdout))
    })
  } finally {
    toolsRunning--
    toolQueue.shift()?.()
  }
}

async function videoNeedsTranscode(filePath) {
  try {
    const codec = String(await runTool('ffprobe', [
      '-v', 'error', '-select_streams', 'v:0',
      '-show_entries', 'stream=codec_name',
      '-of', 'default=noprint_wrappers=1:nokey=1',
      filePath
    ], { timeout: 30000 })).trim().toLowerCase()
    return !!codec && !WEB_VIDEO_CODECS.has(codec)
  } catch (e) {
    console.error('Video probe error:', e.message)
    return false
  }
}

// Converts an uploaded video if needed, recording the conversion as the
// uploader's processing time
async function convertUploadedVideo(req, filePath) {
  const started = Date.now()
  const converted = await transcodeVideoIfNeeded(filePath)
  if (converted !== filePath) {
    recordUsage(storage, { userId: req.userId, kind: 'video_conversion', durationMs: Date.now() - started, bytes: req.file.size })
  }
  return converted
}

// The video as MP4/H.264, or as it was if it plays already, or if ffmpeg
// fails or takes over 10 minutes
async function transcodeVideoIfNeeded(filePath) {
  if (!await videoNeedsTranscode(filePath)) return filePath
  const dir = path.dirname(filePath)
  const base = path.basename(filePath, path.extname(filePath))
  const outPath = path.join(dir, `${base}.mp4`)
  try {
    await runTool('ffmpeg', [
      '-i', filePath,
      '-c:v', 'libx264', '-preset', 'fast', '-crf', '23',
      '-c:a', 'aac',
      '-movflags', '+faststart',
      '-y', outPath
    ], { timeout: 10 * 60 * 1000 })
    if (outPath !== filePath) fs.removeSync(filePath)
    return outPath
  } catch (e) {
    console.error('Video transcode error:', e.message)
    if (outPath !== filePath) fs.removeSync(outPath)
    return filePath
  }
}



// A deck's page (share links, live sessions, exports, GitHub and Zenodo), from
// the generator the editor's windows use (services/deck-html.js, built from
// the client's utils/generateHTML.js). Plugin elements get their sandbox page
// from pluginSandboxes. opts.notes: false leaves speaker notes out, for
// pages anyone with a link can open; opts.customFonts are the deck's fonts.
async function generateRevealHTML(presentation, opts = {}) {
  return deckHtml.generateRevealHTML(presentation, { ...opts, pluginSandbox: await pluginSandboxes(presentation) })
}
// A deck's plugin elements' sandbox pages: a community plugin's from the
// database, at the version its element records (services/community-plugins.js),
// and the rest from the plugins' folders
async function pluginSandboxes(presentation) {
  const lookup = createSandboxLookup([userPluginsDir, bundledPluginsDir])
  let community = new Map()
  if (IS_CLOUD) {
    try {
      community = await communityPlugins.sandboxesFor(storage, presentation)
    } catch (err) {
      console.error('Community plugin pages failed:', err.message)
    }
  }
  return el => {
    if (!el.pluginId) return null
    const page = el.pluginVersion ? community.get(communityPlugins.versionKey(el.pluginId, el.pluginVersion)) : undefined
    return page !== undefined ? page : lookup(el.pluginId)
  }
}

// The data its slides read from the deck's datasets (services/deck-data.js),
// as opts.deckData; ownerId is whose datasets they are. A deck whose data
// can't be listed is still built, its graphs saying so
async function deckData(presentation, ownerId) {
  try {
    return await deckDataFor(storage, presentation, { ownerId, localDir: DATA_DIR, pluginSandbox: await pluginSandboxes(presentation) })
  } catch (err) {
    console.error('Deck data failed:', err.message)
    return undefined
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// GET /api/presentations - list summaries
// Each one past its owner's plan's limit is marked locked (read-only)
app.get('/api/presentations', async (req, res) => {
  try {
    let own = await storage.listPresentations(req.userId, { personalOnly: true })
    let shared = IS_CLOUD && storage.query && !req.isGuest
      ? await collaboration.listSharedPresentations(storage, req.userId)
      : []
    if (IS_CLOUD && storage.query && !req.isGuest) {
      own = await deckLocks.markLocked(storage, own, { userId: req.userId, userPlan: req.userPlan })
      shared = (await deckLocks.markLocked(storage, shared)).map(({ ownerPlan, ...p }) => p)
    }
    res.json([...own, ...shared])
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// A new presentation with one slide, in the Title Slide layout, its
// placeholders empty
function blankPresentation({ title, theme, transition } = {}) {
  const now = new Date().toISOString()
  return {
    id: uuidv4(),
    title: title || 'Untitled Presentation',
    theme: theme || 'black',
    transition: transition || 'slide',
    slides: [
      {
        id: uuidv4(),
        // The editor's Title Slide layout (SLIDE_TEMPLATES.title in
        // client/src/pages/EditorPage.jsx): empty placeholders, showing
        // their hints and shrinking their text to fit, on the theme's
        // background (no background of its own)
        layout: 'title',
        elements: [{
          id: uuidv4(),
          type: 'text', placeholder: 'title', sizeMode: 'shrink',
          x: 60, y: 150, width: 840, height: 120, zIndex: 1,
          content: '<h2 style="text-align:center"></h2>'
        }, {
          id: uuidv4(),
          type: 'text', placeholder: 'subtitle', sizeMode: 'shrink',
          x: 120, y: 282, width: 720, height: 80, zIndex: 2,
          content: '<p style="text-align:center"></p>'
        }],
        notes: ''
      }
    ],
    createdAt: now,
    updatedAt: now
  }
}

// A new presentation's language (deck.lang, the language its content is
// written in): the one the client sent (the author's interface language),
// else the account's interface language, else English
async function newDeckLang(req, sent) {
  const code = require('./mcp/shared').cleanLang(sent)
  if (code) return code
  if (req.userId && !req.isGuest) {
    const chosen = await accountLocale.getLocale(storage, req.userId)
    if (chosen) return chosen
  }
  return 'en'
}

// POST /api/presentations - create new (optionally from template)
// With { teamId, folderId? }, it's made in that team (cloud only), for its
// owner, admins and members; team decks don't count toward a personal plan.
// With { folderId } alone, it goes in one of the person's own folders.
app.post('/api/presentations', async (req, res) => {
  try {
    const { teamId, folderId, ...body } = req.body || {}
    if (folderId && !isValidUUID(folderId)) return res.status(400).json({ error: 'Invalid id' })
    let team = null
    let ownFolder = null
    try {
      if (teamId !== undefined && teamId !== null) {
        if (!IS_CLOUD || !storage.query || req.isGuest || !req.userId) return res.status(404).json({ error: 'Not found' })
        if (!isValidUUID(teamId)) return res.status(400).json({ error: 'Invalid id' })
        team = await teamSpace.deckTarget(storage, req.userId, teamId, folderId || null)
      } else {
        if (!(await checkPresentationQuota(req, res))) return
        if (folderId && !req.isGuest) ownFolder = (await folders.getFolder(storage, ownPlace(req), folderId)).id
      }
    } catch (err) {
      if (err instanceof teams.TeamError || err instanceof folders.FolderError) return res.status(err.status).json({ error: err.message })
      throw err
    }
    const { title, theme, transition, templateId, slides: providedSlides, lang: sentLang, ...extraFields } = body
    const now = new Date().toISOString()
    let presentation

    if (providedSlides && Array.isArray(providedSlides)) {
      // Create from provided slide data (preset templates)
      presentation = {
        ...extraFields,
        id: uuidv4(),
        title: title || 'Untitled Presentation',
        theme: theme || extraFields.theme || 'black',
        transition: transition || extraFields.transition || 'slide',
        slides: providedSlides.map(s => ({
          ...s,
          id: s.id || uuidv4(),
          elements: (s.elements || []).map(el => ({ ...el, id: el.id || uuidv4() }))
        })),
        createdAt: now,
        updatedAt: now
      }
      delete presentation.isTemplate
      delete presentation.description
      delete presentation.thumbnail
    } else if (templateId) {
      // Create from template: their own, or for a team's deck one of the team's
      if (!isValidUUID(templateId)) return res.status(400).json({ error: 'Invalid id' })
      let template = await storage.getTemplate(templateId, req.userId)
      if (!template && team) template = await teamLibrary.templateForTeam(storage, team.teamId, templateId)
      if (template) {
        const cloned = JSON.parse(JSON.stringify(template))
        presentation = {
          ...cloned,
          id: uuidv4(),
          title: title || cloned.title || 'Untitled Presentation',
          createdAt: now,
          updatedAt: now,
          // New slide and element ids, with the template's links following them
          slides: renewSlideIds(cloned.slides, uuidv4),
        }
        // Remove template-specific fields
        delete presentation.isTemplate
      }
    }

    // A copy keeps the language its content is written in, which its
    // translations (deck.languages) are from; a new deck's is the person's
    const ownLang = presentation && !cleanLang(sentLang) ? cleanLang(presentation.lang) : null
    if (!presentation) presentation = blankPresentation({ title, theme, transition })
    presentation.lang = ownLang || await newDeckLang(req, sentLang)

    const created = await storage.createPresentation(presentation, req.userId)
    if (team) {
      await storage.query('UPDATE presentations SET team_id = $2, folder_id = $3 WHERE id = $1', [created.id, team.teamId, team.folderId])
      Object.assign(created, team)
    } else if (ownFolder) {
      await storage.setPresentationFolder(created.id, ownFolder)
      created.folderId = ownFolder
    }
    res.status(201).json(created)
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// GET /api/admin/stats?days=7|30|90 — the landing page's visitors and what
// they did, from Umami, with the accounts made in the period. Not found for
// anyone who isn't an admin; { configured: false } where Umami isn't set up.
const umamiStats = require('./services/umami-stats')
app.get('/api/admin/stats', async (req, res) => {
  if (!IS_CLOUD || !isAdmin(req)) return res.status(404).json({ error: 'Not found' })
  try {
    const titles = Object.fromEntries((await examples.listExamples(storage)).map(e => [e.slug, e.title]))
    res.json(await umamiStats.landingStats(storage, Number(req.query.days) || 30, { titles }))
  } catch (err) {
    if (err instanceof umamiStats.StatsError) return res.status(err.status).json({ error: err.message })
    console.error('Landing statistics error:', err.message)
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// The nightly performance run's reports (e2e/perf/nightly.sh on epyc).
// POST /api/perf/reports takes one with PERF_REPORT_TOKEN as its bearer
// token (not found without one set); GET /api/admin/perf lists them for
// /admin's Performance tab, with the newest one's dashboard page. Not found
// for anyone who isn't an admin. The POST route is above the sign-in check.
app.get('/api/admin/perf', async (req, res) => {
  if (!isAdmin(req)) return res.status(404).json({ error: 'Not found' })
  if (!storage.query) return res.json({ configured: false, runs: [], latest: null })
  try {
    res.json(await perfReports.overview(storage))
  } catch (err) {
    console.error('Performance reports error:', err.message)
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// ---- The landing page's examples, edited from /admin ----
// Each not found for anyone who isn't an admin. Adding or updating an
// example draws its thumbnail from its page on this server; if that can't be
// done, the example still changes and the response says why (thumbnailError).
function exampleRoute(handler) {
  return async (req, res) => {
    if (!IS_CLOUD || !isAdmin(req)) return res.status(404).json({ error: 'Not found' })
    try {
      await handler(req, res)
    } catch (err) {
      if (err instanceof examples.ExampleError) return res.status(err.status).json({ error: err.message })
      console.error('Example edit error:', err.message)
      res.status(500).json({ error: safeErrorMessage(err) })
    }
  }
}
async function drawExampleThumbnail(req, slug) {
  try {
    await examples.setThumbnail(storage, slug, await renderFirstSlide(`http://127.0.0.1:${req.socket.localPort}/examples/${slug}/deck`))
    return null
  } catch (err) {
    if (!(err instanceof ThumbnailError)) console.error('Example thumbnail error:', err.message)
    return err.message
  }
}
// The admin's own presentation, or a refusal
async function ownPresentation(req, id) {
  const presentation = isValidUUID(id) ? await storage.getPresentation(id, req.userId) : null
  if (!presentation) throw new examples.ExampleError('That presentation isn’t one of yours, or is gone', 404)
  return presentation
}
app.get('/api/admin/examples', exampleRoute(async (req, res) => {
  res.json({ examples: await examples.listExamples(storage), thumbnails: !!chromiumPath() })
}))
// { presentationId, field, title, description, tags }
app.post('/api/admin/examples', exampleRoute(async (req, res) => {
  const example = await examples.createExample(storage, await ownPresentation(req, req.body?.presentationId), req.body || {})
  const thumbnailError = await drawExampleThumbnail(req, example.slug)
  console.log(`Admin added landing example ${example.slug}`)
  res.status(201).json({ example: await examples.getRow(storage, example.slug), thumbnailError })
}))
// { slugs }: the examples in order
app.put('/api/admin/examples/order', exampleRoute(async (req, res) => {
  res.json({ examples: await examples.setOrder(storage, req.body?.slugs) })
}))
// { field, title, description, tags, card, hero, kind }, each optional. A
// card made a template takes its speaker notes from the presentation it came
// from, when that's the admin's
app.put('/api/admin/examples/:slug', exampleRoute(async (req, res) => {
  const before = await examples.getRow(storage, req.params.slug)
  let example = await examples.updateExample(storage, req.params.slug, req.body || {})
  if (before.kind !== 'template' && example.kind === 'template' && isValidUUID(example.sourcePresentationId)) {
    const source = await storage.getPresentation(example.sourcePresentationId, req.userId)
    if (source) example = await examples.refreshExample(storage, req.params.slug, source)
  }
  res.json({ example })
}))
// The deck copied again from the presentation it came from
app.post('/api/admin/examples/:slug/refresh', exampleRoute(async (req, res) => {
  const { sourcePresentationId } = await examples.getRow(storage, req.params.slug)
  if (!sourcePresentationId) throw new examples.ExampleError('This example didn’t come from a presentation')
  await examples.refreshExample(storage, req.params.slug, await ownPresentation(req, sourcePresentationId))
  const thumbnailError = await drawExampleThumbnail(req, req.params.slug)
  res.json({ example: await examples.getRow(storage, req.params.slug), thumbnailError })
}))
app.post('/api/admin/examples/:slug/thumbnail', exampleRoute(async (req, res) => {
  await examples.getRow(storage, req.params.slug)
  const thumbnailError = await drawExampleThumbnail(req, req.params.slug)
  res.json({ example: await examples.getRow(storage, req.params.slug), thumbnailError })
}))
// A presentation of the admin's made from the example's deck, which the
// example then comes from, to edit it in the editor
app.post('/api/admin/examples/:slug/copy', exampleRoute(async (req, res) => {
  const example = await examples.getRow(storage, req.params.slug)
  const { deck } = await examples.getExampleDeck(storage, req.params.slug)
  if (!(await checkPresentationQuota(req, res))) return
  const created = await storage.createPresentation({ ...deck, id: uuidv4(), title: example.title }, req.userId, null)
  await examples.refreshExample(storage, req.params.slug, created)
  res.status(201).json({ example: await examples.getRow(storage, req.params.slug), presentation: { id: created.id, title: created.title } })
}))
app.delete('/api/admin/examples/:slug', exampleRoute(async (req, res) => {
  await examples.deleteExample(storage, req.params.slug)
  console.log(`Admin deleted landing example ${req.params.slug}`)
  res.json({ ok: true })
}))

// --- Templates ---

// GET /api/templates
app.get('/api/templates', async (req, res) => {
  try {
    res.json(await storage.listTemplates(req.userId))
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/templates - create new template
app.post('/api/templates', async (req, res) => {
  try {
    if (!await belowTemplateLimit(req, res)) return
    const template = await storage.createTemplate(req.body, req.userId)
    res.status(201).json(template)
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// GET /api/templates/:id
app.get('/api/templates/:id', requireValidId(), async (req, res) => {
  try {
    const template = await storage.getTemplate(req.params.id, req.userId)
    if (!template) return res.status(404).json({ error: 'Not found' })
    res.json(template)
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// PUT /api/templates/:id
app.put('/api/templates/:id', requireValidId(), async (req, res) => {
  try {
    const updated = await storage.updateTemplate(req.params.id, req.body, req.userId)
    if (!updated) return res.status(404).json({ error: 'Not found' })
    res.json(updated)
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// DELETE /api/templates/:id
app.delete('/api/templates/:id', requireValidId(), async (req, res) => {
  try {
    const deleted = await storage.deleteTemplate(req.params.id, req.userId)
    if (!deleted) return res.status(404).json({ error: 'Not found' })
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/presentations/:id/save-as-template
app.post('/api/presentations/:id/save-as-template', requireValidId(), async (req, res) => {
  try {
    if (!await belowTemplateLimit(req, res)) return
    const template = await storage.saveAsTemplate(req.params.id, req.body.title, req.userId)
    if (!template) return res.status(404).json({ error: 'Not found' })
    res.status(201).json(template)
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// GET /api/presentations/:id - get full presentation
app.get('/api/presentations/:id', requireValidId(), deckAccess(), async (req, res) => {
  try {
    const presentation = await storage.getPresentation(req.params.id, req.deck.ownerId)
    if (!presentation) return res.status(404).json({ error: 'Not found' })
    res.json(presentation)
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// PUT /api/presentations/:id - update. A body with the version it was made
// from is refused (409) when someone has saved a newer one since.
app.put('/api/presentations/:id', requireValidId(), deckAccess(), canEdit, async (req, res) => {
  try {
    // Past its plan's translation limit, no language is added (services/translation-limit.js)
    const limit = translationLimit(req.deck.ownerPlan)
    if (limit !== null && req.body && Array.isArray(req.body.languages) && req.body.languages.length > limit) {
      const before = await storage.getPresentation(req.params.id, req.deck.ownerId)
      const problem = before && translationLimitProblem(req.deck.ownerPlan, before, { ...before, ...req.body })
      if (problem) return res.status(403).json({ error: problem.code, ...problem, limit })
    }
    const updated = await storage.updatePresentation(req.params.id, req.body, req.deck.ownerId, { baseVersion: req.body?.version })
    if (!updated) return res.status(404).json({ error: 'Not found' })
    if (updated.conflict) {
      return res.status(409).json({ error: 'conflict', message: 'Someone else saved this presentation since your copy was loaded.', version: updated.version })
    }
    res.json(updated)
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// GET /api/presentations/:id/uploads - list uploaded files
app.get('/api/presentations/:id/uploads', requireValidId(), deckAccess(), async (req, res) => {
  try {
    const pres = await storage.getPresentation(req.params.id, req.deck.ownerId)
    if (!pres) return res.status(404).json({ error: 'Not found' })
    const { rows } = await storage.query(
      'SELECT id, filename, content_type, size_bytes, created_at FROM uploads WHERE presentation_id = $1 ORDER BY created_at DESC',
      [req.params.id]
    )
    res.json(rows.map(r => ({
      id: r.id,
      url: `/uploads/${r.filename}`,
      contentType: r.content_type,
      size: r.size_bytes,
      createdAt: r.created_at,
      name: r.filename.split('/').pop(),
    })))
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// GET /api/uploads - list all uploaded files for the current user
app.get('/api/uploads', async (req, res) => {
  try {
    // A duplicated presentation has its own rows for the original's files;
    // list each file once, under the presentation that uploaded it
    const { rows } = await storage.query(
      `SELECT * FROM (
         SELECT DISTINCT ON (u.storage_key)
                u.id, u.filename, u.content_type, u.size_bytes, u.created_at, u.presentation_id,
                p.title as presentation_title
           FROM uploads u
           LEFT JOIN presentations p ON p.id = u.presentation_id
          WHERE u.user_id = $1
          ORDER BY u.storage_key, u.created_at
       ) files
       ORDER BY created_at DESC`,
      [req.userId]
    )
    res.json(rows.map(r => ({
      id: r.id,
      url: `/uploads/${r.filename}`,
      name: r.filename.split('/').pop(),
      contentType: r.content_type,
      size: Number(r.size_bytes || 0),
      createdAt: r.created_at,
      presentationId: r.presentation_id,
      presentationTitle: r.presentation_title || null,
    })))
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// DELETE /api/uploads/:id - delete a single uploaded file
app.delete('/api/uploads/:id', requireValidId(), async (req, res) => {
  try {
    const { rows } = await storage.query(
      'SELECT id, filename, storage_key, size_bytes FROM uploads WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    )
    if (!rows.length) return res.status(404).json({ error: 'File not found' })

    if (isR2Enabled()) {
      try { await deleteFromR2(rows[0].storage_key) } catch (e) {
        console.error('R2 delete failed:', e.message)
      }
    } else {
      const localPath = path.join(UPLOADS_DIR, rows[0].storage_key.replace(/^anonymous\//, ''))
      if (fs.existsSync(localPath)) fs.removeSync(localPath)
    }

    // Deleting the file removes it from every presentation that uses it
    await storage.query('DELETE FROM uploads WHERE user_id = $1 AND storage_key = $2', [req.userId, rows[0].storage_key])
    // A font's file: the font goes too, rather than staying listed without it
    if (rows[0].filename.startsWith('fonts/')) {
      await storage.query('DELETE FROM user_fonts WHERE user_id = $1 AND url = $2',
        [req.userId, `/api/fonts/file/${rows[0].filename.slice('fonts/'.length)}`])
    }
    res.json({ success: true, freedBytes: Number(rows[0].size_bytes || 0) })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// --- Datasets ---

// POST /api/datasets — upload a dataset (CSV, JSON, TSV)
app.post('/api/datasets', uploadLimiter, storageQuota, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' })
  try {
    const name = req.body.name || undefined
    const result = await ingestDataset(req.file.path, req.file.originalname, {
      userId: req.userId, localDir: DATA_DIR, keyPrefix: req.guestKeyPrefix,
    })
    if (name) result.name = datasetName(name)
    // Uploading under a name already used replaces that dataset, unless it's
    // a live one: its source would fetch over the upload
    const previous = await storage.getDatasetByName(result.name, req.userId)
    if (previous && previous.sourceKind !== 'upload') {
      deleteDatasetFile(result.storageKey, DATA_DIR).catch(() => {})
      return res.status(409).json({ error: `"${result.name}" is a live dataset. Upload this file under another name.` })
    }
    let ds = await saveUpload(storage, result, req.userId, { previous, localDir: DATA_DIR })
    if (ds.transforms.length) {
      await refreshOutputColumns(storage, ds, { ownerId: req.userId, localDir: DATA_DIR })
      ds = await storage.getDataset(ds.id, req.userId)
    }
    res.status(201).json(ds)
  } catch (err) {
    if (req.file && req.file.path) fs.removeSync(req.file.path)
    res.status(400).json({ error: err.message })
  }
})

// --- Live datasets ---
// Fetched from a URL or a TAP query, then on a schedule (live-datasets.js).
// On in self-hosted builds unless PARALLAX_LIVE_DATASETS=off; in the cloud
// only with PARALLAX_LIVE_DATASETS=on. These come before /api/datasets/:id,
// which would take "sources" or "live" for an id.

const LIVE_DATASETS = IS_CLOUD ? process.env.PARALLAX_LIVE_DATASETS === 'on' : process.env.PARALLAX_LIVE_DATASETS !== 'off'
const live = require('./services/live-datasets')
const { TAP_PRESETS, SourceError, normalizeSource } = require('./services/live-sources')

const liveOn = (req, res, next) => (LIVE_DATASETS ? next() : res.status(404).json({ error: 'Live datasets aren’t turned on for this server' }))
// The caller's plan, or null where there are no plans
const planOf = req => (IS_CLOUD ? planFor(req.userPlan) : null)

function sendLiveError(res, err) {
  if (err.sourceError || err.fetchError) return res.status(422).json({ error: err.message })
  if (err.code === 'duplicate') return res.status(409).json({ error: err.message })
  res.status(500).json({ error: safeErrorMessage(err) })
}

// A refresh asked for by hand, unless one is already running
async function refreshNow(id) {
  if (!await storage.leaseDataset(id, 600)) return { outcome: 'busy' }
  return live.refreshDataset(storage, id, { localDir: DATA_DIR })
}

// GET /api/datasets/sources — what the editor offers for making live datasets
app.get('/api/datasets/sources', async (req, res) => {
  if (!LIVE_DATASETS) return res.json({ enabled: false })
  try {
    const plan = planOf(req)
    res.json({
      enabled: true,
      presets: TAP_PRESETS,
      schedules: live.SCHEDULE_ORDER.filter(s => live.allowedSchedule(s, plan)),
      allowance: plan ? { used: await storage.countLiveDatasets(req.userId), limit: plan.liveDatasets, plan: plan.name } : null,
    })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// POST /api/datasets/sources/test — fetch a source once, saving nothing:
// its columns, row count and first 20 rows
app.post('/api/datasets/sources/test', liveOn, sourceFetchLimiter, async (req, res) => {
  try {
    const { sourceKind, source, secret } = req.body || {}
    res.json(await live.testSource(sourceKind, source, { secret, plan: planOf(req) }))
  } catch (err) { sendLiveError(res, err) }
})

// POST /api/datasets/live — make a live dataset: { name, sourceKind, source,
// schedule, secret }. Its first fetch must work
app.post('/api/datasets/live', liveOn, sourceFetchLimiter, async (req, res) => {
  try {
    const plan = planOf(req)
    if (plan && await storage.countLiveDatasets(req.userId) >= plan.liveDatasets) {
      const n = plan.liveDatasets
      return res.status(403).json({
        code: n ? 'live_limit' : 'live_none',
        vars: { plan: plan.name, count: n },
        error: n
          ? `The ${plan.name} plan has ${n} live dataset${n === 1 ? '' : 's'}, and you’re using ${n === 1 ? 'it' : 'all of them'}.`
          : `The ${plan.name} plan doesn’t include live datasets.`,
      })
    }
    const ds = await live.createLiveDataset(storage, { userId: req.userId, plan, keyPrefix: req.guestKeyPrefix }, req.body || {}, { localDir: DATA_DIR })
    res.status(201).json(ds)
  } catch (err) { sendLiveError(res, err) }
})

// PATCH /api/datasets/:id/source — change a live dataset's source, schedule
// or header secret ('' removes it). A new source or secret is fetched at once
// The dataset a route's :id names, as the caller may use it: { ds, ownerId },
// ownerId being whose it is (storage calls are made as them). Their own, or
// a team's they're in (services/team-library.js); `change` asks to change it.
// Answers 404 (or 403) and resolves to null when they can't.
async function datasetOr404(req, res, { change = false } = {}) {
  try {
    const found = await teamLibrary.datasetFor(storage, req.params.id, req.userId, { change })
    if (!found) res.status(404).json({ error: 'Dataset not found' })
    return found
  } catch (err) {
    if (err instanceof teams.TeamError) { res.status(err.status).json({ error: err.message }); return null }
    throw err
  }
}

app.patch('/api/datasets/:id/source', requireValidId(), liveOn, async (req, res) => {
  try {
    const found = await datasetOr404(req, res, { change: true })
    if (!found) return
    const { ds, ownerId } = found
    if (ds.sourceKind === 'upload') return res.status(400).json({ error: 'An uploaded dataset has no source to change' })
    const body = req.body || {}
    const changes = {}
    if (body.source !== undefined) changes.source = normalizeSource(ds.sourceKind, body.source)
    if (body.schedule !== undefined) {
      // A team's dataset refreshes on the team's plan
      const plan = ds.teamId ? planFor((await storage.getDatasetForFetch(ds.id)).plan) : planOf(req)
      if (!live.allowedSchedule(body.schedule, plan)) {
        throw new SourceError(plan ? `The ${plan.name} plan refreshes at most ${plan.minRefresh}` : 'Refresh hourly, daily, weekly or by hand')
      }
      changes.schedule = body.schedule
      changes.nextFetchAt = live.nextFetch(body.schedule)
    }
    if (body.secret !== undefined) {
      if (body.secret) live.parseSecret(body.secret)
      changes.sourceSecret = body.secret || ''
    }
    await storage.updateDatasetSource(ds.id, ownerId, changes)
    const refresh = changes.source || changes.sourceSecret !== undefined ? await refreshNow(ds.id) : null
    res.json({ dataset: await storage.getDataset(ds.id, ownerId), refresh })
  } catch (err) { sendLiveError(res, err) }
})

// POST /api/datasets/:id/refresh — fetch a live dataset now; a minute apart
app.post('/api/datasets/:id/refresh', requireValidId(), liveOn, async (req, res) => {
  try {
    const found = await datasetOr404(req, res, { change: true })
    if (!found) return
    const { ds, ownerId } = found
    if (ds.sourceKind === 'upload') return res.status(400).json({ error: 'An uploaded dataset has no source to fetch' })
    const [last] = await storage.listDatasetFetches(ds.id, 1)
    if (last && Date.now() - new Date(last.startedAt).getTime() < 60 * 1000) {
      return res.status(429).json({ error: 'This dataset was fetched less than a minute ago. Try again in a moment.' })
    }
    const result = await refreshNow(ds.id)
    if (result.outcome === 'busy') return res.status(409).json({ error: 'This dataset is being fetched right now' })
    res.json({ ...result, dataset: await storage.getDataset(ds.id, ownerId) })
  } catch (err) { sendLiveError(res, err) }
})

// GET /api/datasets/:id/versions — its saved versions, newest first
app.get('/api/datasets/:id/versions', requireValidId(), async (req, res) => {
  try {
    const found = await datasetOr404(req, res)
    if (!found) return
    const { ds } = found
    const versions = await storage.listDatasetVersions(ds.id)
    res.json(versions.map(({ storageKey, etag, lastModified, ...v }) => ({ ...v, current: v.id === ds.currentVersionId })))
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// GET /api/datasets/:id/fetches — its last 50 fetches
app.get('/api/datasets/:id/fetches', requireValidId(), async (req, res) => {
  try {
    const found = await datasetOr404(req, res)
    if (!found) return
    const { ds } = found
    res.json(await storage.listDatasetFetches(ds.id, 50))
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// GET /api/datasets — list user's datasets; ?teamId= adds that team's
// (each with teamId), for a team's presentation
app.get('/api/datasets', async (req, res) => {
  try {
    const own = await storage.listDatasets(req.userId)
    const teamId = req.query.teamId
    if (!teamId || !IS_CLOUD || !storage.query || req.isGuest) return res.json(own)
    if (!isValidUUID(teamId)) return res.status(400).json({ error: 'Invalid id' })
    res.json([...own, ...await teamLibrary.listDatasets(storage, teamId, req.userId)])
  } catch (err) {
    if (err instanceof teams.TeamError) return res.status(err.status).json({ error: err.message, ...err.coded })
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/datasets/:id/team — give one of the caller's datasets to a team
// they add to: { teamId }. They keep using it; it counts against the team.
app.post('/api/datasets/:id/team', requireValidId(), async (req, res) => {
  try {
    if (!IS_CLOUD || !storage.query || req.isGuest || !req.userId) return res.status(404).json({ error: 'Not found' })
    if (!isValidUUID(req.body?.teamId)) return res.status(400).json({ error: 'Invalid id' })
    res.json(await teamLibrary.shareDataset(storage, req.params.id, req.userId, req.body.teamId))
  } catch (err) {
    if (err instanceof teams.TeamError) return res.status(err.status).json({ error: err.message, ...err.coded })
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// GET /api/datasets/:id — get dataset metadata
app.get('/api/datasets/:id', requireValidId(), async (req, res) => {
  try {
    const found = await datasetOr404(req, res)
    if (found) res.json(found.ds)
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// A data request's query: columns, limit, offset, orderBy and where
function queryOptions(req) {
  const opts = {}
  if (req.query.columns) opts.columns = req.query.columns.split(',')
  if (req.query.limit) opts.limit = parseInt(req.query.limit)
  if (req.query.offset) opts.offset = parseInt(req.query.offset)
  if (req.query.orderBy) opts.orderBy = req.query.orderBy
  if (req.query.where) {
    try { opts.where = JSON.parse(req.query.where) } catch {}
  }
  return opts
}

// A read whose transforms no longer run (a column they name went away)
// says which step and why
function sendDataError(res, err) {
  if (err.transformError || err.exprError) return res.status(422).json({ error: err.message, code: 'transform' })
  res.status(500).json({ error: safeErrorMessage(err) })
}

// PUT /api/datasets/:id/transforms — save a dataset's transforms ({ transforms:
// [steps] }), checked by running them; answers with the dataset and a preview
// POST /api/datasets/:id/transforms/preview — run steps without saving them
async function runTransformsFor(req, res, save) {
  try {
    const found = await datasetOr404(req, res, { change: save })
    if (!found) return
    const { ds, ownerId } = found
    const steps = normalizeTransforms((req.body || {}).transforms)
    const { table } = await readView(storage, ds, { steps, ownerId, localDir: DATA_DIR })
    const shown = preview(table)
    if (!save) return res.json({ preview: shown })
    const saved = await storage.setDatasetTransforms(ds.id, ownerId, steps, steps.length ? shown.columns : null)
    res.json({ dataset: saved, preview: shown })
  } catch (err) {
    if (err.transformError || err.exprError) return res.status(422).json({ error: err.message })
    res.status(500).json({ error: safeErrorMessage(err) })
  }
}
app.put('/api/datasets/:id/transforms', requireValidId(), (req, res) => runTransformsFor(req, res, true))
app.post('/api/datasets/:id/transforms/preview', requireValidId(), (req, res) => runTransformsFor(req, res, false))

// GET /api/datasets/:id/data — fetch dataset rows (column-oriented)
app.get('/api/datasets/:id/data', requireValidId(), async (req, res) => {
  try {
    const found = await datasetOr404(req, res)
    if (!found) return
    const { ds, ownerId } = found
    const data = await readView(storage, ds, { versionId: req.query.version, ownerId, raw: req.query.raw === '1', localDir: DATA_DIR })
    if (!data) return res.status(404).json({ error: 'Version not found' })
    res.json(applyQuery(data.table, data.columns, queryOptions(req)))
  } catch (err) { sendDataError(res, err) }
})

// PATCH /api/datasets/:id — rename a dataset
app.patch('/api/datasets/:id', requireValidId(), async (req, res) => {
  try {
    const found = await datasetOr404(req, res, { change: true })
    if (!found) return
    const ds = await storage.updateDataset(req.params.id, { name: req.body.name }, found.ownerId)
    if (!ds) return res.status(404).json({ error: 'Dataset not found' })
    res.json(ds)
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// DELETE /api/datasets/:id — delete a dataset and its stored file
app.delete('/api/datasets/:id', requireValidId(), async (req, res) => {
  try {
    const found = await datasetOr404(req, res, { change: true })
    if (!found) return
    const ds = await storage.deleteDataset(req.params.id, found.ownerId)
    if (!ds) return res.status(404).json({ error: 'Dataset not found' })
    for (const key of ds.storageKeys) {
      try { await deleteDatasetFile(key, DATA_DIR) } catch (e) {
        console.error('Dataset file cleanup failed:', e.message)
      }
    }
    res.json({ success: true })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// POST /api/presentations/:pid/datasets — link a dataset to a presentation
// A presentation's datasets are its owner's, and a team's presentation's
// the team's: one of the caller's own linked to a team's presentation goes
// to the team (movedToTeam), so all its members can read it.
app.post('/api/presentations/:pid/datasets', requireValidId('pid'), deckAccess('pid'), canEdit, async (req, res) => {
  const { pid } = req.params
  const { datasetId, alias } = req.body
  if (!datasetId) return res.status(400).json({ error: 'datasetId is required' })
  if (!isValidUUID(datasetId)) return res.status(400).json({ error: 'Invalid id' })
  try {
    const pres = await storage.getPresentation(pid, req.deck.ownerId)
    if (!pres) return res.status(404).json({ error: 'Presentation not found' })
    let movedToTeam = false
    if (req.deck.teamId && req.userId) {
      const mine = await storage.getDataset(datasetId, req.userId)
      if (mine && !mine.teamId) {
        await teamLibrary.shareDataset(storage, datasetId, req.userId, req.deck.teamId)
        movedToTeam = true
      }
    }
    if (!movedToTeam && !await teamLibrary.deckDataset(storage, datasetId, req.deck)) return res.status(404).json({ error: 'Dataset not found' })
    await storage.linkDatasetToPresentation(pid, datasetId, alias)
    res.json({ success: true, movedToTeam })
  } catch (err) {
    if (err instanceof teams.TeamError) return res.status(err.status).json({ error: err.message, ...err.coded })
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// Whether the caller may use presentation `pid`'s datasets: deckAccess checks
// editors, but leaves guests (and self-hosted) to storage, and the dataset
// links aren't looked up by owner
const ownsDeck = async (req, pid) => !!(await storage.getPresentation(pid, req.deck.ownerId))

// DELETE /api/presentations/:pid/datasets/:did — unlink a dataset
app.delete('/api/presentations/:pid/datasets/:did', requireValidId('pid'), deckAccess('pid'), canEdit, async (req, res) => {
  try {
    if (!await ownsDeck(req, req.params.pid)) return res.status(404).json({ error: 'Presentation not found' })
    await storage.unlinkDatasetFromPresentation(req.params.pid, req.params.did)
    res.json({ success: true })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// GET /api/presentations/:pid/datasets — list datasets linked to a presentation
app.get('/api/presentations/:pid/datasets', requireValidId('pid'), deckAccess('pid'), async (req, res) => {
  try {
    if (!await ownsDeck(req, req.params.pid)) return res.status(404).json({ error: 'Presentation not found' })
    res.json(await storage.getPresentationDatasets(req.params.pid))
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// GET /api/presentations/:pid/datasets/:did/data — fetch data for a linked dataset
// (only a linked one: editors reach the owner's datasets through this)
app.get('/api/presentations/:pid/datasets/:did/data', requireValidId('pid'), deckAccess('pid'), async (req, res) => {
  try {
    if (!await ownsDeck(req, req.params.pid)) return res.status(404).json({ error: 'Presentation not found' })
    const link = (await storage.getPresentationDatasets(req.params.pid)).find(d => d.id === req.params.did)
    if (!link) return res.status(404).json({ error: 'Dataset not found' })
    const found = await teamLibrary.deckDataset(storage, req.params.did, req.deck)
    if (!found) return res.status(404).json({ error: 'Dataset not found' })
    // The deck's pinned version unless the request names one (or "current")
    const data = await readView(storage, found.ds, {
      versionId: req.query.version || link.pinnedVersionId, ownerId: found.ownerId, raw: req.query.raw === '1', localDir: DATA_DIR,
    })
    if (!data) return res.status(404).json({ error: 'Version not found' })
    res.json(applyQuery(data.table, data.columns, queryOptions(req)))
  } catch (err) { sendDataError(res, err) }
})

// PUT /api/presentations/:pid/datasets/:did/pin — hold a dataset at one
// version for this deck ({ versionId }), or follow the current one again
// ({ versionId: null })
app.put('/api/presentations/:pid/datasets/:did/pin', requireValidId('pid'), requireValidId('did'), deckAccess('pid'), canEdit, async (req, res) => {
  try {
    if (!await ownsDeck(req, req.params.pid)) return res.status(404).json({ error: 'Presentation not found' })
    const linked = await storage.getPresentationDatasets(req.params.pid)
    if (!linked.some(d => d.id === req.params.did)) return res.status(404).json({ error: 'Dataset not found' })
    const versionId = (req.body && req.body.versionId) || null
    if (versionId && (!isValidUUID(versionId) || !await storage.getDatasetVersion(req.params.did, versionId))) {
      return res.status(404).json({ error: 'Version not found' })
    }
    await storage.setPinnedVersion(req.params.pid, req.params.did, versionId)
    res.json({ pinnedVersionId: versionId })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// POST /api/examples/:slug/datasets — copies of the datasets an example deck
// plots, as the caller's own, linked to the presentation they made from it
// ({ presentationId }): a guest who opens the example in the editor sees
// its data there too
app.post('/api/examples/:slug/datasets', uploadLimiter, async (req, res) => {
  try {
    const presentationId = req.body && req.body.presentationId
    if (!EXAMPLE_SLUG.test(req.params.slug) || !isValidUUID(presentationId)) return res.status(400).json({ error: 'Give an example and a presentation' })
    const found = await examples.getExampleDeck(storage, req.params.slug)
    if (!found) return res.status(404).json({ error: 'Example not found' })
    if (!await storage.getPresentation(presentationId, req.userId)) return res.status(404).json({ error: 'Presentation not found' })
    const plan = planOf(req)
    const linked = await exampleData.copyExampleDatasets(storage, found.deck, {
      userId: req.userId, keyPrefix: req.guestKeyPrefix, presentationId, localDir: DATA_DIR,
      checkRoom: bytes => live.checkRoom(storage, req.userId, plan, bytes),
    })
    res.json({ datasets: linked.map(ds => ({ id: ds.id, name: ds.name })) })
  } catch (err) {
    if (err.sourceError) return res.status(413).json({ error: err.message })
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/landing-templates/:slug/use — a presentation of the caller's made
// from one of the landing page's templates (services/landing-examples.js),
// with copies of the datasets it plots: the Templates tab's Use this
// template, after signing in (client/src/pages/TemplateUsePage.jsx)
app.post('/api/landing-templates/:slug/use', uploadLimiter, async (req, res) => {
  try {
    const template = EXAMPLE_SLUG.test(req.params.slug) && await examples.templateToUse(storage, req.params.slug)
    if (!template) return res.status(404).json({ error: 'That template isn’t available any more' })
    if (!(await checkPresentationQuota(req, res))) return
    const created = await storage.createPresentation({ ...template.deck, id: uuidv4(), title: template.title, lang: await newDeckLang(req, req.body?.lang) }, req.userId, null)
    try {
      const plan = planOf(req)
      await exampleData.copyExampleDatasets(storage, template.deck, {
        userId: req.userId, keyPrefix: req.guestKeyPrefix, presentationId: created.id, localDir: DATA_DIR,
        checkRoom: bytes => live.checkRoom(storage, req.userId, plan, bytes),
      })
    } catch (err) {
      // The slides are theirs anyway; a graph without its data says so
      console.warn(`Template ${req.params.slug}: datasets not copied:`, err.message)
    }
    res.status(201).json({ id: created.id, title: created.title })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// --- Custom Fonts ---

// GET /api/fonts - list user's custom fonts; ?teamId= adds that team's (each
// with teamId), for a team's presentation
app.get('/api/fonts', async (req, res) => {
  // The self-hosted version and the desktop app keep no custom fonts
  if (!storage.query) return res.json([])
  try {
    const { rows } = await storage.query(
      'SELECT id, family_name, source, url, created_at FROM user_fonts WHERE user_id = $1 AND team_id IS NULL ORDER BY family_name',
      [req.userId]
    )
    const own = rows.map(r => ({ id: r.id, familyName: r.family_name, source: r.source, url: r.url, createdAt: r.created_at }))
    const teamId = req.query.teamId
    if (!teamId || !IS_CLOUD || req.isGuest || !req.userId) return res.json(own)
    if (!isValidUUID(teamId)) return res.status(400).json({ error: 'Invalid id' })
    res.json([...own, ...await teamLibrary.listFonts(storage, teamId, req.userId)])
  } catch (err) {
    if (err instanceof teams.TeamError) return res.status(err.status).json({ error: err.message, ...err.coded })
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/fonts/upload - upload a TTF/OTF/WOFF font file
app.post('/api/fonts/upload', uploadLimiter, storageQuota, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' })
    const ext = path.extname(req.file.originalname).toLowerCase()
    if (!['.ttf', '.otf', '.woff', '.woff2'].includes(ext)) {
      fs.removeSync(req.file.path)
      return res.status(400).json({ error: 'Only TTF, OTF, WOFF, and WOFF2 files are supported' })
    }
    const familyName = req.body.familyName || path.basename(req.file.originalname, ext)

    let fontUrl
    if (isR2Enabled()) {
      const filename = `${uuidv4()}${ext}`
      const storageKey = `fonts/${req.userId}/${filename}`
      const contentType = {
        '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff': 'font/woff', '.woff2': 'font/woff2',
      }[ext] || 'application/octet-stream'
      const buffer = fs.readFileSync(req.file.path)
      await putBufferToR2(storageKey, buffer, contentType)
      fs.removeSync(req.file.path)
      fontUrl = `/api/fonts/file/${filename}`
      await storage.query(
        'INSERT INTO uploads (presentation_id, user_id, filename, storage_key, content_type, size_bytes) VALUES ($1, $2, $3, $4, $5, $6)',
        [null, req.userId, `fonts/${filename}`, storageKey, contentType, buffer.length]
      )
    } else {
      const fontsDir = path.join(UPLOADS_DIR, 'fonts')
      fs.ensureDirSync(fontsDir)
      const filename = `${uuidv4()}${ext}`
      fs.moveSync(req.file.path, path.join(fontsDir, filename))
      fontUrl = `/uploads/fonts/${filename}`
    }

    const id = uuidv4()
    await storage.query(
      'INSERT INTO user_fonts (id, user_id, family_name, source, url) VALUES ($1, $2, $3, $4, $5)',
      [id, req.userId, familyName, 'upload', fontUrl]
    )
    res.json({ id, familyName, source: 'upload', url: fontUrl })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// GET /api/fonts/file/:filename - serve uploaded font files from R2
app.get('/api/fonts/file/:filename', async (req, res) => {
  try {
    const filename = req.params.filename
    if (filename.includes('..') || filename.includes('/')) return res.status(400).send('Invalid')
    if (isR2Enabled()) {
      const { rows } = await storage.query(
        "SELECT storage_key, content_type FROM uploads WHERE filename = $1",
        [`fonts/${filename}`]
      )
      if (!rows.length) return res.status(404).send('Not found')
      const { body } = await streamFromR2(rows[0].storage_key)
      setUploadHeaders(res, filename)
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
      body.pipe(res)
    } else {
      const filePath = path.join(UPLOADS_DIR, 'fonts', filename)
      if (!fs.existsSync(filePath)) return res.status(404).send('Not found')
      setUploadHeaders(res, filename)
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
      res.sendFile(filePath)
    }
  } catch (err) { res.status(500).send('Error') }
})

// POST /api/fonts/google - add a Google Font by family name
app.post('/api/fonts/google', async (req, res) => {
  try {
    const { familyName } = req.body
    if (!familyName || typeof familyName !== 'string') return res.status(400).json({ error: 'familyName is required' })
    const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(familyName)}:wght@100;200;300;400;500;600;700;800;900&display=swap`
    const id = uuidv4()
    await storage.query(
      'INSERT INTO user_fonts (id, user_id, family_name, source, url) VALUES ($1, $2, $3, $4, $5)',
      [id, req.userId, familyName, 'google', url]
    )
    res.json({ id, familyName, source: 'google', url })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// The fonts a deck's exported page loads: the person's own, and its team's
// for a team's deck, each family once
async function deckFonts(userId, deckId) {
  if (!storage.query) return []
  const { rows } = await storage.query(
    `SELECT family_name, source, url FROM user_fonts
      WHERE user_id = $1 OR team_id = (SELECT team_id FROM presentations WHERE id = $2)
      ORDER BY team_id NULLS FIRST`,
    [userId, deckId]
  ).catch(() => ({ rows: [] }))
  const seen = new Set()
  return rows.filter(r => !seen.has(r.family_name) && seen.add(r.family_name))
    .map(r => ({ familyName: r.family_name, source: r.source, url: r.url }))
}

// Deletes an uploaded font's file, found from its URL: /api/fonts/file/<name>
// is in R2 with an uploads row (which is what counts it toward storage), and
// /uploads/fonts/<name> is on disk
async function deleteFontFile(url, userId) {
  const name = path.basename(url || '')
  if (!name) return
  if (url.startsWith('/api/fonts/file/')) {
    const { rows } = await storage.query(
      'DELETE FROM uploads WHERE user_id = $1 AND filename = $2 RETURNING storage_key', [userId, `fonts/${name}`]
    )
    for (const { storage_key } of rows) {
      try { await deleteFromR2(storage_key) } catch (e) { console.error('R2 delete failed:', e.message) }
    }
  } else if (url.startsWith('/uploads/fonts/')) {
    fs.removeSync(path.join(UPLOADS_DIR, 'fonts', name))
  }
}

// DELETE /api/fonts/:id - remove a custom font, and an uploaded one's file
// (A file a team's copy of the font still uses is kept for the team.)
app.delete('/api/fonts/:id', requireValidId(), async (req, res) => {
  try {
    const { rows } = await storage.query(
      'DELETE FROM user_fonts WHERE id = $1 AND user_id = $2 AND team_id IS NULL RETURNING source, url', [req.params.id, req.userId]
    )
    if (!rows.length) return res.status(404).json({ error: 'Font not found' })
    if (rows[0].source === 'upload' && !(await teamLibrary.fontFileShared(storage, rows[0].url))) await deleteFontFile(rows[0].url, req.userId)
    res.json({ success: true })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// --- Theme library ---
// Each person's saved themes (client/src/utils/customTheme.js, checked by
// cleanThemeDoc from the client's bundle). A deck keeps its own copy of the
// theme it used, so changing a saved theme never changes a deck until its
// owner takes the update in the Themes panel.

const themeDocs = require('./mcp/shared')

// The document a request body describes, or a 400 saying what's wrong
function themeDocFrom(req, res) {
  try {
    return themeDocs.cleanThemeDoc(req.body)
  } catch (err) {
    if (err instanceof themeDocs.ThemeDocError) { res.status(400).json({ error: err.message }); return null }
    throw err
  }
}

// GET /api/themes - the person's saved themes, by name; ?teamId= adds that
// team's (each with teamId), for a team's presentation
app.get('/api/themes', async (req, res) => {
  try {
    const own = await storage.listThemes(req.userId)
    const teamId = req.query.teamId
    if (!teamId || !IS_CLOUD || !storage.query || req.isGuest || !req.userId) return res.json(own)
    if (!isValidUUID(teamId)) return res.status(400).json({ error: 'Invalid id' })
    res.json([...own, ...await teamLibrary.listThemes(storage, teamId, req.userId)])
  } catch (err) {
    if (err instanceof teams.TeamError) return res.status(err.status).json({ error: err.message, ...err.coded })
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/themes - save a theme (Save as theme, Import)
app.post('/api/themes', async (req, res) => {
  try {
    const doc = themeDocFrom(req, res)
    if (!doc) return
    if ((await storage.listThemes(req.userId)).length >= themeDocs.MAX_LIBRARY_THEMES) {
      return res.status(400).json({ error: `You can save up to ${themeDocs.MAX_LIBRARY_THEMES} themes. Delete one to save another.` })
    }
    res.status(201).json(await storage.createTheme(doc, req.userId))
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// PUT /api/themes/:id - replace a saved theme (Save changes), a new version
app.put('/api/themes/:id', requireValidId(), async (req, res) => {
  try {
    const doc = themeDocFrom(req, res)
    if (!doc) return
    const theme = await storage.updateTheme(req.params.id, doc, req.userId)
    if (!theme) return res.status(404).json({ error: 'Theme not found' })
    res.json(theme)
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// DELETE /api/themes/:id - decks that used it keep their copy
app.delete('/api/themes/:id', requireValidId(), async (req, res) => {
  try {
    if (!(await storage.deleteTheme(req.params.id, req.userId))) return res.status(404).json({ error: 'Theme not found' })
    res.json({ success: true })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// DELETE /api/presentations/:id
app.delete('/api/presentations/:id', requireValidId(), deckAccess(), ownerOnly, async (req, res) => {
  try {
    const deleted = await deletePresentationAndFiles(storage, req.params.id, req.deck.ownerId)
    if (!deleted) return res.status(404).json({ error: 'Not found' })
    collab?.closeDocument(req.params.id)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/presentations/:id/duplicate
// A personal presentation is copied by its owner; a team's by its owner,
// admins and members, into the same team and folder.
// A read-only one (past the owner's plan's limit) can be copied: the copy is
// their newest, so it can be edited.
app.post('/api/presentations/:id/duplicate', requireValidId(), deckAccess(), canCopy, async (req, res) => {
  try {
    const { teamId, teamRole } = req.deck
    if (teamId ? !['owner', 'admin', 'member'].includes(teamRole) : req.deck.role !== 'owner') {
      return res.status(403).json({ error: 'Only the owner can copy this presentation' })
    }
    if (!teamId && !(await checkPresentationQuota(req, res))) return
    const copy = await storage.duplicatePresentation(req.params.id, req.userId, { readAs: req.deck.ownerId })
    if (!copy) return res.status(404).json({ error: 'Not found' })
    if (teamId) {
      const { rows } = await storage.query('SELECT folder_id FROM presentations WHERE id = $1', [req.params.id])
      await storage.query('UPDATE presentations SET team_id = $2, folder_id = $3, expires_at = NULL WHERE id = $1', [copy.id, teamId, rows[0]?.folder_id || null])
      Object.assign(copy, { teamId, folderId: rows[0]?.folder_id || null })
      delete copy.expiresAt
    } else if (!req.isGuest) {
      // Next to the original, in the same folder of theirs
      const folderId = await storage.getPresentationFolder(req.params.id)
      if (folderId) await storage.setPresentationFolder(copy.id, folderId)
      copy.folderId = folderId
    }
    res.status(201).json(copy)
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/upload (legacy global upload)
app.post('/api/upload', uploadLimiter, storageQuota, upload.single('file'), validateUpload, async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' })
  try {
    let filePath = req.file.path
    if (req.file.mimetype.startsWith('video/')) {
      if (req.isGuest && await videoNeedsTranscode(filePath)) {
        fs.removeSync(filePath)
        return res.status(415).json({ error: 'Guest mode only accepts web-ready video (MP4/H.264 or WebM). Convert it first or create an account.' })
      }
      filePath = await convertUploadedVideo(req, filePath)
    }
    if (isR2Enabled()) {
      const result = await r2Upload(filePath, req.file.originalname, {
        presentationId: null, userId: req.userId, storage, keyPrefix: req.guestKeyPrefix,
      })
      return res.json(result)
    }
    res.json({ url: `/uploads/${path.basename(filePath)}` })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/presentations/:id/upload (per-presentation upload)
app.post('/api/presentations/:id/upload', requireValidId(), deckAccess(), canEdit, uploadLimiter, storageQuota, upload.single('file'), validateUpload, async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' })
  try {
    const pres = await storage.getPresentation(req.params.id, req.deck.ownerId)
    if (!pres) { fs.removeSync(req.file.path); return res.status(404).json({ error: 'Not found' }) }
    let filePath = req.file.path
    if (req.file.mimetype.startsWith('video/')) {
      if (req.isGuest && await videoNeedsTranscode(filePath)) {
        fs.removeSync(filePath)
        return res.status(415).json({ error: 'Guest mode only accepts web-ready video (MP4/H.264 or WebM). Convert it first or create an account.' })
      }
      filePath = await convertUploadedVideo(req, filePath)
    }
    if (isR2Enabled()) {
      const result = await r2Upload(filePath, req.file.originalname, {
        presentationId: req.params.id, userId: req.deck.ownerId, storage, keyPrefix: req.guestKeyPrefix,
      })
      return res.json(result)
    }
    // A copy of a cloud presentation (the desktop app): the app sends the file on
    if (CLOUD_DIR && pres.cloudCopy) require('./services/cloud-mirror').uploaded(req.params.id, path.basename(filePath))
    res.json({ url: `/uploads/${req.params.id}/${path.basename(filePath)}` })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/presentations/:id/import-pptx — convert PPTX to per-slide PNG images
app.post('/api/presentations/:id/import-pptx', requireValidId(), deckAccess(), canEdit, uploadLimiter, storageQuota, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' })
  const pres = await storage.getPresentation(req.params.id, req.deck.ownerId)
  if (!pres) { fs.removeSync(req.file.path); return res.status(404).json({ error: 'Not found' }) }
  const tmpDir = path.join(os.tmpdir(), uuidv4())
  try {
    fs.ensureDirSync(tmpDir)
    const pptxPath = path.join(tmpDir, 'presentation.pptx')
    fs.moveSync(req.file.path, pptxPath)
    const started = Date.now()

    // Convert PPTX → PDF, with a LibreOffice profile of its own: runs share
    // HOME, and a second LibreOffice on the same profile hands its file to the
    // first and exits without converting it (two imports at once)
    const profile = require('url').pathToFileURL(path.join(tmpDir, 'lo-profile')).href
    await runTool('libreoffice', [
      `-env:UserInstallation=${profile}`, '--headless', '--norestore', '--convert-to', 'pdf', '--outdir', tmpDir, pptxPath
    ], { timeout: 120000 })

    const pdfPath = path.join(tmpDir, 'presentation.pdf')
    if (!fs.existsSync(pdfPath)) throw new Error('LibreOffice PDF conversion failed')

    // Convert PDF pages → PNG images at 150 dpi
    await runTool('pdftoppm', ['-r', '150', '-png', pdfPath, path.join(tmpDir, 'slide')], { timeout: 120000 })
    recordUsage(storage, { userId: req.userId, kind: 'powerpoint_import', durationMs: Date.now() - started, bytes: req.file.size })

    const pngFiles = fs.readdirSync(tmpDir)
      .filter(f => /^slide-?\d+\.png$/.test(f))
      .sort((a, b) => {
        const n = s => parseInt(s.match(/(\d+)/)[1])
        return n(a) - n(b)
      })

    // The slide images can be much bigger than the file: they have to fit in
    // the storage left on the owner's plan, as the file had to
    if (isR2Enabled() && storage.query) {
      const plan = planFor(req.deck.role === 'owner' && !req.deck.teamId ? req.userPlan : req.deck.ownerPlan)
      const bytes = pngFiles.reduce((sum, f) => sum + fs.statSync(path.join(tmpDir, f)).size, 0)
      if (plan.storageBytes && await storageUsedBytes(storage, req.deck.ownerId) + bytes > plan.storageBytes) {
        return res.status(413).json({ error: `The slides as images (${Math.round(bytes / (1024 * 1024))} MB) don't fit in the storage left on the ${plan.name} plan.` })
      }
    }

    if (isR2Enabled()) {
      const urls = []
      for (const f of pngFiles) {
        const result = await r2Upload(path.join(tmpDir, f), f, {
          presentationId: req.params.id, userId: req.deck.ownerId, storage,
        })
        urls.push(result.url)
      }
      res.json({ urls })
    } else {
      const uploadDir = path.join(UPLOADS_DIR, req.params.id)
      fs.ensureDirSync(uploadDir)
      const urls = pngFiles.map(f => {
        const id = uuidv4()
        fs.copySync(path.join(tmpDir, f), path.join(uploadDir, `${id}.png`))
        return `/uploads/${req.params.id}/${id}.png`
      })
      res.json({ urls })
    }
  } catch (err) {
    console.error('PPTX import error:', err.message)
    res.status(500).json({ error: safeErrorMessage(err) })
  } finally {
    fs.removeSync(tmpDir)
  }
})

// GET /api/presentations/:id/export - download HTML
app.get('/api/presentations/:id/export', requireValidId(), deckAccess(), async (req, res) => {
  try {
    const presentation = await storage.getPresentation(req.params.id, req.deck.ownerId)
    if (!presentation) return res.status(404).json({ error: 'Not found' })
    // ?lang= exports one of its translations; else it's as written
    const html = await generateRevealHTML(deckInLang(presentation, req.query.lang), { deckData: await deckData(presentation, req.deck.ownerId) })
    const filename = `${(presentation.title || 'presentation').replace(/[^a-z0-9]/gi, '_')}.html`
    res.setHeader('Content-Type', 'text/html')
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    res.send(html)
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// A page built from a deck, in a sandbox. A deck runs its author's code (HTML
// embeds, and anything in its text), so its page gets an origin of its own,
// null: it can't read this site's cookies or storage, or use the API as
// whoever opened it. Links and web page actions open outside the sandbox.
const DECK_PAGE_SANDBOX = 'sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals allow-downloads allow-pointer-lock'
// The language a deck page's own words (controls, polls) are in: ?lang=,
// else the viewer's browser (services/locale.js requestLocale), else English.
// The deck's content stays as written.
// An example's or template's own page's language (services/site-pages.js),
// as a deck page's viewer has it, and ?lang= to carry on its links when the
// address chose it
function sitePageLang(req) {
  const asked = accountLocale.normalizeLocale(String(req.query?.lang || ''))
  return { lang: viewerLocale(req), langQuery: asked ? `?lang=${asked}` : '' }
}

function viewerLocale(req) {
  return accountLocale.normalizeLocale(String(req.query?.lang || '')) || accountLocale.requestLocale(req.headers) || 'en'
}

// The language a deck page shows its content in (deck.lang and its
// translations, deck.languages): ?lang= when the deck has it, else the one the
// viewer last picked from its language menu (rememberLang), else the one its
// author pinned its links to (deck.shareLang), else the viewer's languages
// (?lang=, the parallax_locale cookie, Accept-Language) matched to the deck's
// by primary subtag, else the deck's own
function contentLang(req, deck) {
  return pickDeckLang(deck, { explicit: req.query?.lang, remembered: rememberedLang(req, deck), preferred: requestLanguages(req.query, req.headers) })
}

// A deck's polls' words, by poll id (pollElement.js pollId): what a phone
// shows of each
const POLL_TEXT_FIELDS = ['question', 'lowLabel', 'highLabel', 'prefix', 'suffix']
function pollTexts(deck) {
  const out = {}
  for (const slide of deck?.slides || []) {
    for (const el of slide?.elements || []) {
      if (el?.type !== 'poll') continue
      const id = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64)
      if (!id) continue
      const texts = {}
      for (const key of POLL_TEXT_FIELDS) if (typeof el[key] === 'string' && el[key]) texts[key] = el[key].slice(0, 500)
      if (Array.isArray(el.options)) texts.options = el.options.map(o => String(o ?? '').slice(0, 200))
      out[id] = texts
    }
  }
  return out
}

// A viewer's pick from a translated deck's language menu, kept in a cookie
// for that deck (share page, live session, its polls on a phone): the menu's
// links carry ?lang=, and the pages they open remember it
const deckLangCookie = deck => `parallax_deck_lang_${String(deck?.id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64)}`
function rememberedLang(req, deck) {
  if (!deck?.id || !deckLanguages(deck).length) return null
  const name = deckLangCookie(deck)
  const m = new RegExp(`(?:^|;\\s*)${name}=([A-Za-z0-9-]{2,35})`).exec(String(req.headers?.cookie || ''))
  return m ? m[1] : null
}
function rememberLang(req, res, deck, lang) {
  const asked = cleanLang(req.query?.lang)
  if (!deck?.id || !asked || asked !== lang) return
  res.append('Set-Cookie', `${deckLangCookie(deck)}=${encodeURIComponent(lang)}; Path=/; Max-Age=31536000; SameSite=Lax${PUBLIC_ORIGIN.startsWith('https:') ? '; Secure' : ''}`)
}

// A translated deck page's language menu (generateHTML.js langMenuHtml): each
// language a link to `url` with ?lang=; undefined for a deck with none
function langMenu(deck, current, url) {
  const items = deckLanguageMenu(deck, code => `${url}?lang=${encodeURIComponent(code)}`)
  return items.length > 1 ? { current, items } : undefined
}

// An explicit language only (exports): the deck in `lang` when it's one of
// its translations, else as written
const deckInLang = (deck, lang) => (typeof lang === 'string' && lang ? localizeDeck(deck, lang) : deck)

// <link rel="alternate" hreflang> for each language a translated deck reads
// in, its own first, at `url` with ?lang=; '' for a deck with no translations
function hreflangLinks(deck, url) {
  const langs = deckLanguages(deck)
  if (!langs.length) return ''
  const own = cleanLang(deck.lang)
  return [...(own ? [own] : []), ...langs]
    .map(lang => `<link rel="alternate" hreflang="${escapeHtml(lang)}" href="${escapeHtml(`${url}?lang=${encodeURIComponent(lang)}`)}">`).join('')
}
const withHeadLinks = (html, links) => (links ? html.replace('</head>', `${links}</head>`) : html)

const DECK_PAGE_HEADERS = { 'Content-Type': 'text/html', Vary: 'Accept-Language, Cookie', 'Content-Security-Policy': DECK_PAGE_SANDBOX }
function sendDeckPage(res, html) {
  for (const [name, value] of Object.entries(DECK_PAGE_HEADERS)) res.setHeader(name, value)
  res.send(html)
}

// Share links' and live sessions' pages, built once per version of what's in
// them (services/deck-page-cache.js)
const deckPages = createDeckPageCache()
// What a deck's page shows of its datasets: each one's version as the deck
// reads it, so new data builds the page again
async function deckDataKey(presentation) {
  if (!readsData(presentation)) return ''
  const linked = await storage.getPresentationDatasets(presentation.id)
  return linked.map(ds => [ds.id, ds.alias || '', ds.pinnedVersionId || ds.currentVersionId || '', ds.updatedAt || '', JSON.stringify(ds.transforms || null)].join(':')).join(',')
}
// A deck page from the cache: key, what else the page depends on; build(),
// its HTML and whether its data came through
async function cachedDeckPage(req, res, presentation, key, build) {
  // Its version, or (self-hosted, which keeps none) when it was last saved, to the millisecond
  const version = presentation.version ?? (presentation.updatedAt ? new Date(presentation.updatedAt).getTime() : '')
  const fullKey = [presentation.id, version, viewerLocale(req), ...key, await deckDataKey(presentation)].join('|')
  const page = await deckPages.get(fullKey, async () => {
    const built = await build()
    return { html: built.html, keep: !(built.wantedData && !built.deckData) }
  })
  sendPage(req, res, page, DECK_PAGE_HEADERS)
}

// The desktop app's offline copy (services/cloud-mirror.js): its state and
// controls, and its presentations' pages, built here from what it holds
if (CLOUD_DIR) {
  const { createCloudMirrorRoutes } = require('./services/cloud-mirror')
  const localPlugin = createSandboxLookup([userPluginsDir, bundledPluginsDir])
  app.use('/api/cloud', createCloudMirrorRoutes({
    dir: CLOUD_DIR,
    render: async (deck, { deckData, pluginSandbox }, req) => localizeLibraries(await deckHtml.generateRevealHTML(deckInLang(deck, req.query.lang), { deckData, pluginSandbox, locale: viewerLocale(req) })),
    sendDeckPage,
    localPlugin: el => localPlugin(el.pluginId),
    createLocal: deck => storage.createPresentation(deck),
    uploadsDir: UPLOADS_DIR,
  }))
}

// GET /api/presentations/:id/present - serve in browser
app.get('/api/presentations/:id/present', requireValidId(), deckAccess(), async (req, res) => {
  try {
    const presentation = await storage.getPresentation(req.params.id, req.deck.ownerId)
    if (!presentation) return res.status(404).json({ error: 'Not found' })
    sendDeckPage(res, localizeLibraries(await generateRevealHTML(deckInLang(presentation, req.query.lang), { deckData: await deckData(presentation, req.deck.ownerId), locale: viewerLocale(req) })))
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// --- Share Links ---

// Share links and live presenting are for the cloud version. Self-hosted, the
// editor has no sign-in, so anyone who could open a link could already open
// every presentation; and at localhost, nobody else can open one anyway.
if (!IS_CLOUD) {
  app.use(['/share', '/live', '/j', '/m', '/api/live', '/api/presentations/:id/share', '/api/presentations/:id/live',
    '/api/invites', '/api/presentations/:id/collaborators', '/api/presentations/:id/invite',
    '/api/presentations/:id/ai-links', '/api/me/ai-tokens', '/mcp', '/ai-preview', '/api/landing-templates',
    '/api/teams', '/api/team-invites', '/api/admin/teams'],
    (req, res) => res.status(404).json({ error: 'Not available in the self-hosted version' }))
}

// Helper: read/write share tokens


// POST /api/presentations/:id/share - enable sharing, return token
app.post('/api/presentations/:id/share', requireValidId(), deckAccess(), ownerOnly, async (req, res) => {
  try {
    const result = await storage.createShareToken(req.params.id, req.deck.ownerId)
    if (!result) return res.status(404).json({ error: 'Not found' })
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// DELETE /api/presentations/:id/share - disable sharing
app.delete('/api/presentations/:id/share', requireValidId(), deckAccess(), ownerOnly, async (req, res) => {
  try {
    res.json(await storage.deleteShareToken(req.params.id, req.deck.ownerId))
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// GET /api/presentations/:id/share - get share status
app.get('/api/presentations/:id/share', requireValidId(), deckAccess(), async (req, res) => {
  try {
    // Only its owners see its share link
    if (req.deck.role !== 'owner') return res.json({ shared: false, token: null })
    res.json(await storage.getShareStatus(req.params.id, req.deck.ownerId))
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// GET /share/:token - public view of shared presentation
// --- Editing with others (cloud only; see services/collaboration.js) ---

// GET /api/presentations/:id/collaborators - the owner and editors, the
// caller's role and id, and for the owner, the invite link's token
app.get('/api/presentations/:id/collaborators', requireValidId(), deckAccess(), async (req, res) => {
  try {
    let people = await collaboration.listCollaborators(storage, req.params.id)
    const inviteToken = req.deck.role === 'owner' ? await collaboration.getInviteToken(storage, req.params.id) : null
    // Editors may not know each other (anyone with the invite link can join):
    // they see the owner's email and their own, and only a hint of the rest
    if (req.deck.role !== 'owner') {
      people = people.map(p => (p.role === 'owner' || p.id === req.userId ? p : { ...p, email: collaboration.emailHint(p.email) }))
    }
    // locked: past its owner's plan's limit, so read-only (services/deck-locks.js)
    const locked = !!req.deck.locked
    res.json({
      role: req.deck.role, you: req.userId, people, inviteToken, teamId: req.deck.teamId || null, teamRole: req.deck.teamRole || null,
      locked, lockedMessage: locked ? deckLocks.lockedMessage(req.deck.ownerPlan, { own: req.deck.ownerId === req.userId }) : null,
      // How many languages it can be translated into on its plan, or null
      // for no limit (services/translation-limit.js)
      translations: { limit: translationLimit(req.deck.ownerPlan), plan: planFor(req.deck.ownerPlan).name },
      // How many people besides its owner can join it as editors, or null
      collaborators: { limit: collaboration.collaboratorLimit(req.deck.ownerPlan), plan: planFor(req.deck.ownerPlan).name },
      // Days of Pro its owner gets for each newcomer who joins through the
      // invite link (services/invite-rewards.js); 0 when there's no reward
      inviteRewardDays: req.deck.ownerId === req.userId && !req.deck.teamId ? inviteRewards.rewardDays() : 0,
    })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/presentations/:id/invite - turn the invite link on, with a new
// token; a link given out before stops working
app.post('/api/presentations/:id/invite', requireValidId(), deckAccess(), ownerOnly, async (req, res) => {
  try {
    res.json({ inviteToken: await collaboration.setInviteToken(storage, req.params.id, true) })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// DELETE /api/presentations/:id/invite - turn the invite link off
app.delete('/api/presentations/:id/invite', requireValidId(), deckAccess(), ownerOnly, async (req, res) => {
  try {
    res.json({ inviteToken: await collaboration.setInviteToken(storage, req.params.id, false) })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// DELETE /api/presentations/:id/collaborators/:userId - the owner removes an
// editor, or an editor leaves
app.delete('/api/presentations/:id/collaborators/:userId', requireValidId(), requireValidId('userId'), deckAccess(), async (req, res) => {
  if (req.deck.role !== 'owner' && req.params.userId !== req.userId) {
    return res.status(403).json({ error: 'Only the owner can remove other editors' })
  }
  try {
    if (!(await collaboration.removeCollaborator(storage, req.params.id, req.params.userId))) {
      return res.status(404).json({ error: 'Not an editor of this presentation' })
    }
    collab?.disconnectUser(req.params.id, req.params.userId)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// GET /api/invites/:token - the presentation an invite link is for
app.get('/api/invites/:token', requireValidId('token'), async (req, res) => {
  try {
    const invite = await collaboration.describeInvite(storage, req.params.token, req.userId)
    if (!invite) return res.status(404).json({ error: 'This invite link has been turned off or replaced.' })
    // Days of Pro joining gives someone new (services/invite-rewards.js)
    const welcome = req.isGuest ? 0 : await inviteRewards.welcomeDays(storage, invite.id, req.userId)
    res.json({ ...invite, welcomeDays: welcome })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/invites/:token/accept - become an editor of that presentation
app.post('/api/invites/:token/accept', requireValidId('token'), async (req, res) => {
  try {
    const joined = await collaboration.acceptInvite(storage, req.params.token, req.userId)
    if (!joined) return res.status(404).json({ error: 'This invite link has been turned off or replaced.' })
    // Its plan allows no more editors (services/collaboration.js)
    if (joined.full) {
      const { limit, plan } = joined.full
      return res.status(403).json({
        error: 'collaborator_limit', code: 'collaborator_limit', vars: { plan, count: limit },
        message: `This presentation is on the ${plan} plan, which allows ${limit} editor${limit === 1 ? '' : 's'} besides its owner, and it has ${limit === 1 ? 'one' : 'them all'}. Ask its owner to remove someone or upgrade.`,
      })
    }
    const { added, ...rest } = joined
    // Someone new to Parallax, brought in by the link, earns its owner Pro
    if (added && !req.isGuest) {
      try {
        const reward = await inviteRewards.rewardInvite(storage, { presentationId: joined.id, inviteeId: req.userId })
        if (reward?.inviterAuthId) provisionCache.delete(reward.inviterAuthId)
        if (reward?.inviteeUntil) {
          provisionCache.delete(req.authId)
          rest.welcomeDays = reward.days
        }
      } catch (err) { console.error('Invite reward failed:', err.message) }
    }
    res.json(rest)
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// --- Folders for a person's own presentations (services/folders.js) ---
// Self-hosted too, where the one person's folders have no owner. Guests have
// one presentation and no folders.

const ownPlace = req => ({ userId: req.userId || null })
const placeError = err => err instanceof teams.TeamError || err instanceof folders.FolderError

function folderRoute(handler) {
  return async (req, res) => {
    if (req.isGuest || (IS_CLOUD && !req.userId)) return res.status(403).json({ error: 'Sign in to use folders' })
    try {
      await handler(req, res)
    } catch (err) {
      if (placeError(err)) return res.status(err.status).json({ error: err.message })
      console.error('Folder error:', err.message)
      res.status(500).json({ error: safeErrorMessage(err) })
    }
  }
}

const parentIdOf = req => {
  const parentId = req.body?.parentId
  if (parentId === undefined || parentId === null) return parentId
  return isValidUUID(parentId) ? parentId : false
}

// GET /api/folders - the person's folders
app.get('/api/folders', folderRoute(async (req, res) => {
  res.json({ folders: await folders.listFolders(storage, ownPlace(req)) })
}))

// POST /api/folders - a new folder: { name, parentId? }
app.post('/api/folders', folderRoute(async (req, res) => {
  const parentId = parentIdOf(req)
  if (parentId === false) return res.status(400).json({ error: 'Invalid id' })
  res.status(201).json(await folders.createFolder(storage, ownPlace(req), { name: req.body?.name, parentId: parentId || null, createdBy: req.userId || null }))
}))

// PATCH /api/folders/:id - rename it ({ name }) or move it ({ parentId }, null
// for the top level)
app.patch('/api/folders/:id', requireValidId(), folderRoute(async (req, res) => {
  const parentId = parentIdOf(req)
  if (parentId === false) return res.status(400).json({ error: 'Invalid id' })
  res.json(await folders.updateFolder(storage, ownPlace(req), req.params.id, { name: req.body?.name, parentId }))
}))

// DELETE /api/folders/:id - delete it; what's in it moves up into its parent
app.delete('/api/folders/:id', requireValidId(), folderRoute(async (req, res) => {
  await folders.deleteFolder(storage, ownPlace(req), req.params.id)
  res.json({ success: true })
}))

// PUT /api/presentations/:id/location - move a presentation: { teamId,
// folderId }, teamId null for one of the caller's own folders (folderId
// null for none). Self-hosted, there are only the person's own folders.
app.put('/api/presentations/:id/location', requireValidId(), folderRoute(async (req, res) => {
  const teamId = req.body?.teamId || null
  const folderId = req.body?.folderId || null
  if ((teamId && !isValidUUID(teamId)) || (folderId && !isValidUUID(folderId))) return res.status(400).json({ error: 'Invalid id' })
  if (!storage.query) {
    if (teamId) return res.status(404).json({ error: 'Not found' })
    if (!(await storage.getPresentation(req.params.id))) return res.status(404).json({ error: 'Not found' })
    await folders.placeDeck(storage, ownPlace(req), req.params.id, folderId)
    return res.json({ teamId: null, folderId, ownerChanged: false, sameSpace: true })
  }
  const moved = await teamSpace.moveDeck(storage, req.params.id, req.userId || null, req.userPlan, { teamId, folderId })
  // Who can open it changed: everyone reconnects
  if (!moved.sameSpace) collab?.closeDocument(req.params.id)
  res.json(moved)
}))

// --- Teams (cloud only; services/teams.js) ---
// Members with roles, seats and invite links. Guests can't be in a team.

function teamRoute(handler) {
  return async (req, res) => {
    if (req.isGuest || !req.userId) return res.status(403).json({ error: 'Sign in to use teams' })
    try {
      await handler(req, res)
    } catch (err) {
      if (placeError(err)) return res.status(err.status).json({ error: err.message })
      console.error('Team error:', err.message)
      res.status(500).json({ error: safeErrorMessage(err) })
    }
  }
}

// --- A team's library (cloud only; services/team-library.js) ---
// Its themes, fonts, datasets and templates. Members of the team use them;
// the owner, admins and members add to them.

app.get('/api/teams/:id/library', requireValidId(), teamRoute(async (req, res) => {
  const [themes, fonts, datasets, templates] = await Promise.all([
    teamLibrary.listThemes(storage, req.params.id, req.userId),
    teamLibrary.listFonts(storage, req.params.id, req.userId),
    teamLibrary.listDatasets(storage, req.params.id, req.userId),
    teamLibrary.listTemplates(storage, req.params.id, req.userId),
  ])
  res.json({ themes, fonts, datasets, templates })
}))

app.post('/api/teams/:id/themes', requireValidId(), teamRoute(async (req, res) => {
  const doc = themeDocFrom(req, res)
  if (!doc) return
  res.status(201).json(await teamLibrary.createTheme(storage, req.params.id, req.userId, doc))
}))

app.put('/api/teams/:id/themes/:themeId', requireValidId(), requireValidId('themeId'), teamRoute(async (req, res) => {
  const doc = themeDocFrom(req, res)
  if (!doc) return
  res.json(await teamLibrary.updateTheme(storage, req.params.id, req.userId, req.params.themeId, doc))
}))

app.delete('/api/teams/:id/themes/:themeId', requireValidId(), requireValidId('themeId'), teamRoute(async (req, res) => {
  await teamLibrary.deleteTheme(storage, req.params.id, req.userId, req.params.themeId)
  res.json({ success: true })
}))

// { familyName } adds a Google font; { fontId } shares one of the caller's
app.post('/api/teams/:id/fonts', requireValidId(), teamRoute(async (req, res) => {
  const { familyName, fontId } = req.body || {}
  if (fontId && !isValidUUID(fontId)) return res.status(400).json({ error: 'Invalid id' })
  res.status(201).json(await teamLibrary.addFont(storage, req.params.id, req.userId, { familyName, fontId }))
}))

app.delete('/api/teams/:id/fonts/:fontId', requireValidId(), requireValidId('fontId'), teamRoute(async (req, res) => {
  await teamLibrary.deleteFont(storage, req.params.id, req.userId, req.params.fontId)
  res.json({ success: true })
}))

app.get('/api/teams/:id/templates', requireValidId(), teamRoute(async (req, res) => {
  res.json(await teamLibrary.listTemplates(storage, req.params.id, req.userId))
}))

// { presentationId, title? }: a template of one of the team's presentations
app.post('/api/teams/:id/templates', requireValidId(), teamRoute(async (req, res) => {
  const { presentationId, title } = req.body || {}
  if (!isValidUUID(presentationId)) return res.status(400).json({ error: 'Invalid id' })
  res.status(201).json(await teamLibrary.saveTemplate(storage, req.params.id, req.userId, presentationId, title))
}))

app.delete('/api/teams/:id/templates/:templateId', requireValidId(), requireValidId('templateId'), teamRoute(async (req, res) => {
  await teamLibrary.deleteTemplate(storage, req.params.id, req.userId, req.params.templateId)
  res.json({ success: true })
}))


const accountEmail = async userId => (await storage.query('SELECT email FROM users WHERE id = $1', [userId])).rows[0]?.email || ''
const validInviteToken = (req, res, next) => (teams.TOKEN_PATTERN.test(req.params.token)
  ? next() : res.status(404).json({ error: 'This invite link has expired or been revoked.' }))

// GET /api/teams - the teams the caller belongs to
app.get('/api/teams', teamRoute(async (req, res) => {
  res.json({ teams: await teams.listTeams(storage, req.userId) })
}))

// GET /api/teams/:id - a team, its members and, for owners and admins, its
// invite links
app.get('/api/teams/:id', requireValidId(), teamRoute(async (req, res) => {
  const team = await teams.getTeam(storage, req.params.id, req.userId)
  // For its owner's billing: the fewest seats its plan sells, and whether it can be paid for here
  // and whether invite links for an email address are emailed there
  res.json({ ...team, minSeats: planFor(team.plan).minSeats || 1, billing: stripeService.isEnabled(), inviteEmails: emailService.isEnabled() })
}))

// PATCH /api/teams/:id - rename it: { name }
app.patch('/api/teams/:id', requireValidId(), teamRoute(async (req, res) => {
  res.json(await teams.renameTeam(storage, req.params.id, req.userId, req.body?.name))
}))

// POST /api/teams/:id/invites - a new invite link: { role, email?, days? }.
// The answer's token is the only time the link's secret is shown. A link for
// an email address is emailed there too, where this server sends email
// (services/email.js): `emailed` says whether it went, and `emailError` why
// not, so the person inviting can send the link themselves.
app.post('/api/teams/:id/invites', requireValidId(), teamRoute(async (req, res) => {
  const { role, email, days } = req.body || {}
  const made = await teams.createInvite(storage, req.params.id, req.userId, { role, email, days })
  res.status(201).json(made.invite.email ? { ...made, ...await emailTeamInvite(req, made) } : made)
}))

// The invitation for an invite link made for one address, emailed there:
// { emailed, emailError? }. Someone inviting can have at most
// INVITE_EMAILS_PER_HOUR sent in an hour; past that, the link is still made.
const INVITE_EMAILS_PER_HOUR = 20
async function emailTeamInvite(req, { token, invite }) {
  if (!emailService.isEnabled()) return { emailed: false, emailError: 'This server doesn’t send email.' }
  if (await teams.recentEmailInvites(storage, req.userId) > INVITE_EMAILS_PER_HOUR) {
    return { emailed: false, emailError: `You’ve had ${INVITE_EMAILS_PER_HOUR} invitations emailed in the last hour, the most there can be.` }
  }
  try {
    const found = await teams.findInvite(storage, token)
    const origin = siteOrigin(req)
    const message = teamInviteEmail({
      teamName: found.teamName, invitedBy: found.invitedBy, role: invite.role, email: invite.email,
      expiresAt: invite.expiresAt, url: `${origin}/teams/join/${token}`, origin,
      // The invitee's language if they have an account, else the inviter's
      locale: await accountLocale.localeForEmail(storage, invite.email) || await accountLocale.getLocale(storage, req.userId) || 'en',
    })
    await emailService.send({ to: invite.email, ...message, replyTo: 'support@parallax-presentations.com', idempotencyKey: `team-invite-${invite.id}` })
    return { emailed: true }
  } catch (err) {
    console.error('Couldn’t email a team invitation:', err.message)
    return { emailed: false, emailError: 'The email couldn’t be sent.' }
  }
}

// DELETE /api/teams/:id/invites/:inviteId - revoke an invite link
app.delete('/api/teams/:id/invites/:inviteId', requireValidId(), requireValidId('inviteId'), teamRoute(async (req, res) => {
  await teams.revokeInvite(storage, req.params.id, req.userId, req.params.inviteId)
  res.json({ success: true })
}))

// Closes userId's live editing of the team's decks (everyone's, without
// userId), so it reconnects with the rights they have now, or not at all
async function reconnectTeamDecks(teamId, userId = null) {
  if (!collab) return
  for (const id of await teamSpace.teamDeckIds(storage, teamId)) {
    if (userId) collab.disconnectUser(id, userId)
    else collab.closeDocument(id)
  }
}

// PATCH /api/teams/:id/members/:userId - change someone's role: { role }
app.patch('/api/teams/:id/members/:userId', requireValidId(), requireValidId('userId'), teamRoute(async (req, res) => {
  const result = await teams.changeRole(storage, req.params.id, req.userId, req.params.userId, req.body?.role)
  await reconnectTeamDecks(req.params.id, req.params.userId)
  res.json(result)
}))

// DELETE /api/teams/:id/members/:userId - remove someone, or leave. Their
// decks stay with the team; the AI collaborator links they made on its
// decks are revoked.
app.delete('/api/teams/:id/members/:userId', requireValidId(), requireValidId('userId'), teamRoute(async (req, res) => {
  await teams.removeMember(storage, req.params.id, req.userId, req.params.userId)
  await reconnectTeamDecks(req.params.id, req.params.userId)
  for (const linkId of await teamSpace.revokeTeamLinks(storage, req.params.id, req.params.userId)) mcpRoute?.leave(linkId)
  res.json({ success: true })
}))

// GET /api/teams/:id/space - the team's folders and presentations, and its storage
app.get('/api/teams/:id/space', requireValidId(), teamRoute(async (req, res) => {
  res.json(await teamSpace.listTeamSpace(storage, req.params.id, req.userId))
}))

// POST /api/teams/:id/folders - a new folder: { name, parentId? }
app.post('/api/teams/:id/folders', requireValidId(), teamRoute(async (req, res) => {
  const parentId = req.body?.parentId || null
  if (parentId && !isValidUUID(parentId)) return res.status(400).json({ error: 'Invalid id' })
  res.status(201).json(await teamSpace.createFolder(storage, req.params.id, req.userId, { name: req.body?.name, parentId }))
}))

// PATCH /api/teams/:id/folders/:folderId - rename it ({ name }) or move it
// ({ parentId }, null for the top level)
app.patch('/api/teams/:id/folders/:folderId', requireValidId(), requireValidId('folderId'), teamRoute(async (req, res) => {
  const parentId = parentIdOf(req)
  if (parentId === false) return res.status(400).json({ error: 'Invalid id' })
  res.json(await teamSpace.updateFolder(storage, req.params.id, req.userId, req.params.folderId, { name: req.body?.name, parentId }))
}))

// DELETE /api/teams/:id/folders/:folderId - delete it; what's in it moves
// up into its parent
app.delete('/api/teams/:id/folders/:folderId', requireValidId(), requireValidId('folderId'), teamRoute(async (req, res) => {
  await teamSpace.deleteFolder(storage, req.params.id, req.userId, req.params.folderId)
  res.json({ success: true })
}))

// POST /api/teams/:id/transfer - the owner hands the team to an admin: { userId }
app.post('/api/teams/:id/transfer', requireValidId(), teamRoute(async (req, res) => {
  if (!isValidUUID(req.body?.userId)) return res.status(400).json({ error: 'Invalid id' })
  await teams.transferOwnership(storage, req.params.id, req.userId, req.body.userId)
  res.json({ success: true })
}))

// --- Paying for teams (services/stripe.js), when billing is on ---
// A team is bought by its owner at checkout, for a number of seats at one
// of a per-seat plan's prices. The webhook makes it when the subscription
// starts, and keeps its seats and status in step after.
if (stripeService.isEnabled()) {
  const siteOf = req => req.headers.origin || 'https://parallax-presentations.com'
  const teamPrice = priceId => {
    const found = priceFor(priceId)
    return found?.plan.perSeat ? found : null
  }
  // The fewest seats a team can pay for: its plan's, and those in use
  const fewestSeats = (plan, used = 0) => Math.max(1, plan.minSeats || 1, used)

  // POST /api/teams/checkout - buy a new team: { name, seats, priceId }
  app.post('/api/teams/checkout', authLimiter, teamRoute(async (req, res) => {
    const found = teamPrice(req.body?.priceId)
    if (!found) return res.status(400).json({ error: 'Teams aren’t sold at that price' })
    const name = teams.cleanName(req.body?.name)
    const seats = teams.cleanSeats(req.body?.seats)
    const min = fewestSeats(found.plan)
    if (seats < min) return res.status(400).json({ error: `A team has at least ${min} seats` })
    const session = await stripeService.createTeamCheckoutSession(storage, {
      owner: { id: req.userId, email: await accountEmail(req.userId) },
      team: { name }, seats, minSeats: min, plan: found.plan, price: found.price,
      successUrl: `${siteOf(req)}/dashboard?teamCheckout=done`, cancelUrl: `${siteOf(req)}/dashboard`,
    })
    res.json({ url: session.url })
  }))

  // POST /api/teams/:id/billing/checkout - its owner starts paying for a team
  // an admin of the site made: { priceId, seats? }
  app.post('/api/teams/:id/billing/checkout', requireValidId(), authLimiter, teamRoute(async (req, res) => {
    const team = await teams.billingOf(storage, req.params.id, req.userId)
    if (team.subscriptionId) return res.status(409).json({ error: 'This team is paid for already' })
    const found = teamPrice(req.body?.priceId)
    if (!found) return res.status(400).json({ error: 'Teams aren’t sold at that price' })
    const min = fewestSeats(found.plan, team.seatsUsed)
    const seats = Math.max(min, req.body?.seats !== undefined ? teams.cleanSeats(req.body.seats) : team.seats)
    const session = await stripeService.createTeamCheckoutSession(storage, {
      owner: { id: req.userId, email: await accountEmail(req.userId) },
      team: { id: team.id, name: team.name, customerId: team.customerId }, seats, minSeats: min, plan: found.plan, price: found.price,
      successUrl: `${siteOf(req)}/dashboard?team=${team.id}`, cancelUrl: `${siteOf(req)}/dashboard?team=${team.id}`,
    })
    res.json({ url: session.url })
  }))

  // POST /api/teams/:id/billing/portal - Stripe's billing page for the team
  // (payment method, invoices, canceling), for its owner
  app.post('/api/teams/:id/billing/portal', requireValidId(), teamRoute(async (req, res) => {
    const team = await teams.billingOf(storage, req.params.id, req.userId)
    if (!team.customerId) return res.status(409).json({ error: 'This team isn’t paid for through Stripe' })
    const session = await stripeService.createTeamPortalSession(team.customerId, `${siteOf(req)}/dashboard?team=${team.id}`)
    res.json({ url: session.url })
  }))

  // PUT /api/teams/:id/seats - its owner changes how many seats it pays for:
  // { seats }. Stripe prorates the difference.
  app.put('/api/teams/:id/seats', requireValidId(), teamRoute(async (req, res) => {
    const team = await teams.billingOf(storage, req.params.id, req.userId)
    if (!team.subscriptionId) return res.status(409).json({ error: 'This team isn’t paid for through Stripe' })
    const seats = teams.cleanSeats(req.body?.seats)
    if (seats < team.seatsUsed) return res.status(400).json({ error: `${team.seatsUsed} seats are in use; remove people or make them viewers first` })
    const min = fewestSeats(planFor(team.plan))
    if (seats < min) return res.status(400).json({ error: `A team has at least ${min} seats` })
    await stripeService.setTeamSeats(storage, team, seats)
    res.json({ seats })
  }))
}

// GET /api/team-invites/:token - what a team invite link offers the caller
app.get('/api/team-invites/:token', validInviteToken, teamRoute(async (req, res) => {
  res.json(await teams.describeInvite(storage, req.params.token, req.userId, await accountEmail(req.userId)))
}))

// POST /api/team-invites/:token/accept - join that team
app.post('/api/team-invites/:token/accept', validInviteToken, teamRoute(async (req, res) => {
  res.json(await teams.acceptInvite(storage, req.params.token, req.userId, await accountEmail(req.userId)))
}))

// Teams for admins of the site: GET lists them, POST makes one for an
// account ({ name, ownerEmail, seats, plan }), PUT changes seats, plan or
// status, DELETE removes one with no presentations. Not found for anyone who
// isn't an admin.
function adminTeamRoute(handler) {
  return async (req, res) => {
    if (!isAdmin(req)) return res.status(404).json({ error: 'Not found' })
    try {
      await handler(req, res)
    } catch (err) {
      if (err instanceof teams.TeamError) return res.status(err.status).json({ error: err.message, ...err.coded })
      console.error('Admin team error:', err.message)
      res.status(500).json({ error: safeErrorMessage(err) })
    }
  }
}

app.get('/api/admin/teams', adminTeamRoute(async (req, res) => {
  res.json({ teams: await teams.adminListTeams(storage), plans: assignablePlans() })
}))

app.post('/api/admin/teams', adminTeamRoute(async (req, res) => {
  const team = await teams.adminCreateTeam(storage, req.body || {}, assignablePlans())
  console.log(`Admin made team ${team.id}`)
  res.status(201).json({ team })
}))

app.put('/api/admin/teams/:id', requireValidId(), adminTeamRoute(async (req, res) => {
  const { seats, plan, status } = req.body || {}
  const team = await teams.adminUpdateTeam(storage, req.params.id, { seats, plan, status }, assignablePlans())
  if (status !== undefined) await reconnectTeamDecks(req.params.id)
  res.json({ team })
}))

app.delete('/api/admin/teams/:id', requireValidId(), adminTeamRoute(async (req, res) => {
  await teams.adminDeleteTeam(storage, req.params.id)
  console.log(`Admin deleted team ${req.params.id}`)
  res.json({ success: true })
}))

// --- AI collaborator links (cloud only; services/ai-links.js, server/mcp) ---
// The owner makes, renews and revokes them. A link is an MCP server at
// /mcp/<secret> that an AI chat app adds as a connector.

// The link's MCP server and page, made here so revoking a link can take it
// out of the avatars
// An AI link's slides are drawn from the page a share link has
const mcpDeckPage = async (deck, ownerId, opts = {}) => localizeLibraries(await generateRevealHTML(deck, { notes: false, deckData: await deckData(deck, ownerId), ...opts }))
// A presentation an AI access token makes (server/mcp/account.js): blank in
// a theme, or one of the landing page's templates with copies of the
// datasets it plots, as Use this template makes it. Null when there's no such
// template.
// submit_plugin on /mcp (mcp/account.js): a repo's version tags with what
// became of each here, or one imported for review, as the editor's plugin
// import does (/api/plugin-repos/lookup and /import)
const mcpPlugins = {
  async lookup(repo) {
    const info = await pluginImport.lookupRepo(repo)
    const imported = await communityPlugins.hasTables(storage) ? await communityPlugins.importedVersions(storage, info.owner, info.repo) : {}
    return { ...info, tags: info.tags.map(t => ({ ...t, status: imported[t.version] || null })) }
  },
  async submit({ userId, repo, tag }) {
    if (!(await communityPlugins.hasTables(storage))) throw new pluginImport.PluginImportError('Community plugins need migration 021 on this server’s database', { status: 503 })
    const fetched = await pluginImport.fetchVersion(repo, tag)
    return communityPlugins.saveVersion(storage, fetched, { submittedBy: userId, reservedTypes: folderPluginTypes([bundledPluginsDir, userPluginsDir]) })
  },
}

async function mcpCreateDeck({ userId, userPlan, title, theme, template }) {
  // In the account's interface language, else English
  const lang = (await accountLocale.getLocale(storage, userId)) || 'en'
  if (!template) return storage.createPresentation({ ...blankPresentation({ title, theme }), lang }, userId)
  const found = EXAMPLE_SLUG.test(template) && await examples.templateToUse(storage, template)
  if (!found) return null
  const created = await storage.createPresentation({ ...found.deck, id: uuidv4(), title: title || found.title, lang }, userId, null)
  try {
    await exampleData.copyExampleDatasets(storage, found.deck, {
      userId, presentationId: created.id, localDir: DATA_DIR,
      checkRoom: bytes => live.checkRoom(storage, userId, planFor(userPlan), bytes),
    })
  } catch (err) {
    console.warn(`Template ${template} for an AI token: datasets not copied:`, err.message)
  }
  return created
}
// Pictures an AI adds (server/mcp/index.js's add_image and uploads): kept
// with a presentation's uploads, as the editor keeps them, on its owner's
// storage (or its team's), within the plan
const mcpUploads = {
  async store({ buffer, filename, deckId, ownerId }) {
    const ext = path.extname(filename).toLowerCase()
    if (isR2Enabled()) {
      const dir = path.join(os.tmpdir(), 'parallax-uploads')
      fs.ensureDirSync(dir)
      const tmp = path.join(dir, `${uuidv4()}${ext}`)
      fs.writeFileSync(tmp, buffer)
      return (await r2Upload(tmp, filename, { presentationId: deckId, userId: ownerId, storage })).url
    }
    const dir = path.join(UPLOADS_DIR, deckId)
    fs.ensureDirSync(dir)
    const name = `${uuidv4()}${ext}`
    fs.writeFileSync(path.join(dir, name), buffer)
    return `/uploads/${deckId}/${name}`
  },
  async exists(deckId, src) {
    const rest = src.slice('/uploads/'.length)
    if (!rest.startsWith(`${deckId}/`) || rest.includes('..')) return false
    if (isR2Enabled()) {
      const { rows } = await storage.query('SELECT 1 FROM uploads WHERE filename = $1 AND presentation_id = $2 LIMIT 1', [rest, deckId])
      return rows.length > 0
    }
    const file = path.resolve(UPLOADS_DIR, rest)
    return file.startsWith(path.resolve(UPLOADS_DIR) + path.sep) && fs.existsSync(file)
  },
  // An upload's bytes, for import_plot to read a figure sent with
  // request_upload; null when it's gone or over maxBytes
  async read(deckId, src, maxBytes) {
    if (!(await mcpUploads.exists(deckId, src))) return null
    const rest = src.slice('/uploads/'.length)
    if (isR2Enabled()) {
      const { rows } = await storage.query('SELECT storage_key FROM uploads WHERE filename = $1 AND presentation_id = $2 LIMIT 1', [rest, deckId])
      if (!rows.length) return null
      const { body, contentLength } = await streamFromR2(rows[0].storage_key)
      if (contentLength && contentLength > maxBytes) { body.destroy?.(); return null }
      const chunks = []
      let got = 0
      for await (const chunk of body) {
        got += chunk.length
        if (got > maxBytes) { body.destroy?.(); return null }
        chunks.push(chunk)
      }
      return Buffer.concat(chunks)
    }
    const file = path.resolve(UPLOADS_DIR, rest)
    if (fs.statSync(file).size > maxBytes) return null
    return fs.readFileSync(file)
  },
  async room(access, bytes) {
    const plan = planFor(access.ownerPlan)
    const size = n => `${Math.round(n / 1024 / 1024)} MB`
    if (plan.maxFileBytes && bytes > plan.maxFileBytes) return `Files are limited to ${size(plan.maxFileBytes)} each on the ${plan.name} plan.`
    const limit = access.teamId ? teamStorageBytes(plan, access.seats) : plan.storageBytes
    if (!limit || limit === Infinity) return null
    const used = access.teamId ? await teamStorageUsedBytes(storage, access.teamId) : await storageUsedBytes(storage, access.ownerId)
    return used + bytes > limit ? `The presentation's storage is full (${size(limit)} on the ${plan.name} plan), so the picture can't be added. The person can delete some files, or upgrade.` : null
  },
}
// Data an AI adds (server/mcp/index.js's add_dataset and data uploads): a
// dataset of the person's, as an upload under Tools › Datasets makes one,
// shared with the deck's team when it's a team's, and linked to the deck.
// Never replaces a dataset of theirs: a name in use gets _2, _3, ….
const mcpDatasets = {
  async add({ buffer, filename, name, deckId, userId, teamId }) {
    const dir = path.join(os.tmpdir(), 'parallax-datasets')
    fs.ensureDirSync(dir)
    const tmp = path.join(dir, `${uuidv4()}${path.extname(filename).toLowerCase()}`)
    fs.writeFileSync(tmp, buffer)
    // What reading the file finds wrong with it, said to the AI
    const problem = message => Object.assign(new Error(message), { dataProblem: true })
    let result
    try {
      result = await ingestDataset(tmp, filename, { userId, localDir: DATA_DIR })
    } catch (err) {
      throw problem(`The data couldn't be read: ${err.message}`)
    }
    const base = datasetName(name || result.name).slice(0, 60) || 'data'
    let unique = base
    for (let i = 2; await storage.getDatasetByName(unique, userId); i++) unique = `${base}_${i}`
    result.name = unique
    let ds = await saveUpload(storage, result, userId, { previous: null, localDir: DATA_DIR })
    if (teamId) {
      try {
        ds = await teamLibrary.shareDataset(storage, ds.id, userId, teamId)
      } catch (err) {
        if (err instanceof teams.TeamError) throw problem(`The dataset was made but couldn't join the team's: ${err.message}`)
        throw err
      }
    }
    await storage.linkDatasetToPresentation(deckId, ds.id, null)
    return {
      name: unique, rows: ds.rowCount ?? null, columns: (ds.columns || []).map(c => c.name),
      description: await require('./mcp/datasets').describe(storage, ds, { ownerId: userId, localDir: DATA_DIR }),
    }
  },
}
// Apps signing in to /mcp with OAuth (server/mcp/oauth.js): Clerk's (off
// without a Clerk publishable key), or Parallax's own with Better Auth
const mcpOAuth = !IS_CLOUD || !storage.query ? null
  : AUTH_PROVIDER === 'better-auth' ? createBetterAuthOAuth({
    storage, getAuth: () => require('./auth').getAuth(), provision: authId => provisionUser(authId, 'better-auth'), origin: PUBLIC_ORIGIN,
  })
    : createOAuth({
      storage, clerkClient, provision: authId => provisionUser(authId, 'clerk'),
      safeFetch: (...args) => require('./services/safe-fetch').safeFetch(...args),
    })
const mcpRoute = IS_CLOUD && storage.query ? createMcpRoute({ storage, origin: siteOrigin, collab, deckPage: mcpDeckPage, sandbox: DECK_PAGE_SANDBOX, localDir: DATA_DIR, createDeck: mcpCreateDeck, plugins: mcpPlugins, uploads: mcpUploads, datasetStore: mcpDatasets, oauth: mcpOAuth }) : null

const aiLinkFailed = (res, err) => res.status(err.status || 500).json({ error: err.expose ? err.message : safeErrorMessage(err) })
const signedInOnly = (req, res, next) => (req.isGuest ? res.status(403).json({ error: 'Sign in to make AI collaborator links' }) : next())
// Who makes a deck's AI collaborator links: its owner, and on a team deck the
// team's members as well (not viewers, nor people invited to the deck alone)
const aiLinkMakers = (req, res, next) => (req.deck?.role === 'owner' || (req.deck?.teamRole === 'member' && req.deck.role === 'editor')
  ? next() : res.status(403).json({ error: 'Only the owner can do this' }))
const aiLinkUrl = (req, secret) => `${siteOrigin(req)}/mcp/${secret}`

// GET /api/presentations/:id/ai-links - the presentation's links, without
// their secrets
app.get('/api/presentations/:id/ai-links', requireValidId(), deckAccess(), aiLinkMakers, signedInOnly, async (req, res) => {
  try {
    res.json({ links: await aiLinks.listLinks(storage, req.params.id) })
  } catch (err) {
    aiLinkFailed(res, err)
  }
})

// POST /api/presentations/:id/ai-links { name, days } - a new link, with its
// URL, which isn't given again; days is 7, 30 or 90, or null for never
app.post('/api/presentations/:id/ai-links', requireValidId(), deckAccess(), aiLinkMakers, signedInOnly, async (req, res) => {
  try {
    const { secret, ...link } = await aiLinks.createLink(storage, {
      presentationId: req.params.id, userId: req.userId, name: req.body?.name, days: req.body?.days,
    })
    res.status(201).json({ ...link, url: aiLinkUrl(req, secret) })
  } catch (err) {
    aiLinkFailed(res, err)
  }
})

// POST /api/presentations/:id/ai-links/:linkId/renew { days } - the link
// lasts `days` from now, with the same URL
app.post('/api/presentations/:id/ai-links/:linkId/renew', requireValidId(), requireValidId('linkId'), deckAccess(), aiLinkMakers, signedInOnly, async (req, res) => {
  try {
    const link = await aiLinks.renewLink(storage, req.params.id, req.params.linkId, req.body?.days)
    if (!link) return res.status(404).json({ error: 'No such AI collaborator link' })
    res.json(link)
  } catch (err) {
    aiLinkFailed(res, err)
  }
})

// DELETE /api/presentations/:id/ai-links/:linkId - the link stops working
app.delete('/api/presentations/:id/ai-links/:linkId', requireValidId(), requireValidId('linkId'), deckAccess(), aiLinkMakers, signedInOnly, async (req, res) => {
  try {
    if (!(await aiLinks.revokeLink(storage, req.params.id, req.params.linkId))) return res.status(404).json({ error: 'No such AI collaborator link' })
    mcpRoute?.leave(req.params.linkId)
    res.json({ success: true })
  } catch (err) {
    aiLinkFailed(res, err)
  }
})

// /mcp/:secret - the link itself: MCP for a connector, a page for a person
if (mcpRoute) app.all('/mcp/:secret', mcpMissLimiter, mcpLinkLimiter, mcpRoute)

// --- AI access tokens (cloud only; services/ai-tokens.js, server/mcp/account.js) ---
// A person's tokens for the account-level MCP server at /mcp, which an AI
// agent such as Claude Code sends as a Bearer header. Each reaches every
// presentation its person can open.
const aiTokenMakers = (req, res, next) => (req.isGuest || !req.userId ? res.status(403).json({ error: 'Sign in to make AI access tokens' }) : next())

// GET /api/me/ai-tokens - the person's tokens, without their secrets; the
// apps they connected by signing in; the address an agent sends tokens to;
// and whether apps can sign in there
app.get('/api/me/ai-tokens', aiTokenMakers, async (req, res) => {
  try {
    res.json({
      tokens: await aiTokens.listTokens(storage, req.userId),
      apps: await aiTokens.listApps(storage, req.userId),
      server: `${siteOrigin(req)}/mcp`,
      signIn: !!mcpRoute?.oauth?.enabled,
    })
  } catch (err) {
    aiLinkFailed(res, err)
  }
})

// POST /api/me/ai-tokens { name, days, scopes } - a new token, with its
// secret, which isn't given again; days is 30, 90 or 365
app.post('/api/me/ai-tokens', aiTokenMakers, async (req, res) => {
  try {
    const { secret, ...token } = await aiTokens.createToken(storage, {
      userId: req.userId, name: req.body?.name, days: req.body?.days, scopes: req.body?.scopes,
    })
    res.status(201).json({ ...token, secret, server: `${siteOrigin(req)}/mcp` })
  } catch (err) {
    aiLinkFailed(res, err)
  }
})

// DELETE /api/me/ai-tokens/:tokenId - the token stops working, or the
// connected app is turned off, and it leaves the avatars
app.delete('/api/me/ai-tokens/:tokenId', requireValidId('tokenId'), aiTokenMakers, async (req, res) => {
  try {
    if (!(await aiTokens.revokeToken(storage, req.userId, req.params.tokenId))) return res.status(404).json({ error: 'No such AI access token' })
    mcpRoute?.oauth?.forget()
    mcpRoute?.leave(req.params.tokenId)
    res.json({ success: true })
  } catch (err) {
    aiLinkFailed(res, err)
  }
})

// POST /api/me/ai-tokens/:tokenId/allow - a connected app the person turned
// off can sign in again
app.post('/api/me/ai-tokens/:tokenId/allow', requireValidId('tokenId'), aiTokenMakers, async (req, res) => {
  try {
    if (!(await aiTokens.allowApp(storage, req.userId, req.params.tokenId))) return res.status(404).json({ error: 'No such app turned off' })
    mcpRoute?.oauth?.forget()
    res.json({ success: true })
  } catch (err) {
    aiLinkFailed(res, err)
  }
})

app.get('/share/:token', deckPageLimiter, requireValidId('token'), async (req, res) => {
  try {
    const presentation = await storage.getSharedPresentation(req.params.token)
    if (!presentation) return res.status(404).send('Presentation not found or sharing disabled')

    // Its content in the viewer's language when it's translated into it; the
    // page's own words in theirs either way
    const lang = contentLang(req, presentation)
    rememberLang(req, res, presentation, lang)
    const origin = siteOrigin(req)
    await cachedDeckPage(req, res, presentation, ['share', req.params.token, lang || '', origin], async () => {
      const data = await deckData(presentation, await storage.getPresentationOwner(presentation.id))
      const html = localizeLibraries(await generateRevealHTML(localizeDeck(presentation, lang), { notes: false, deckData: data, locale: viewerLocale(req), langMenu: langMenu(presentation, lang, `/share/${req.params.token}`) }))
      return { html: withHeadLinks(html, hreflangLinks(presentation, `${origin}/share/${req.params.token}`)), wantedData: readsData(presentation), deckData: data }
    })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// --- Live Sessions ---

// A live session request: its errors say what's wrong
const liveRoute = handler => async (req, res) => {
  try {
    await handler(req, res)
  } catch (err) {
    if (err instanceof LiveError) return res.status(err.status).json({ error: err.message })
    console.error('Live session error:', err.message)
    res.status(500).json({ error: safeErrorMessage(err) })
  }
}
// Only whoever started the session changes it or hears its votes: its code is
// given to the audience
const presenterRoute = handler => [presenterLimiter, liveRoute(async (req, res) => {
  const session = await presenting.get(req.params.sessionId)
  if (!session || session.userId !== req.userId) return res.status(404).json({ error: 'Session not found' })
  await handler(req, res, session)
})]
const audienceRoute = handler => [liveAudienceLimiter, liveRoute(async (req, res) => {
  const session = await presenting.get(req.params.sessionId)
  if (!session) return res.status(404).json({ error: 'Session not found' })
  await handler(req, res, session)
})]

// POST /api/presentations/:id/live/start
app.post('/api/presentations/:id/live/start', requireValidId(), deckAccess(), ownerOnly, liveRoute(async (req, res) => {
  const presentation = await storage.getPresentation(req.params.id, req.deck.ownerId)
  if (!presentation) return res.status(404).json({ error: 'Not found' })
  const session = await presenting.start({ presentationId: req.params.id, userId: req.userId, ownerId: req.deck.ownerId, plan: req.userPlan, qa: qaOf(presentation) })
  // reviewToken opens the review page, /m/<code>#<reviewToken>, which only the
  // presenter should have
  res.json({ sessionId: session.code, url: `/live/${session.code}`, joinUrl: `/j/${session.code}`, maxVoters: session.maxVoters, reviewToken: session.moderatorToken })
}))

// GET /api/presentations/:id/live/sessions — its sessions of the last 30 days,
// with their polls' results
app.get('/api/presentations/:id/live/sessions', requireValidId(), deckAccess(), ownerOnly, liveRoute(async (req, res) => {
  res.json({ sessions: await presenting.history(req.params.id) })
}))

// GET /api/presentations/:id/live/sessions/:code/results.csv — a session's
// answers, a row each
app.get('/api/presentations/:id/live/sessions/:code/results.csv', requireValidId(), deckAccess(), ownerOnly, liveRoute(async (req, res) => {
  const polls = await presenting.sessionPolls(req.params.id, req.params.code)
  if (!polls) return res.status(404).json({ error: 'Session not found' })
  res.set('Content-Type', 'text/csv; charset=utf-8')
  res.set('Content-Disposition', `attachment; filename="poll-results-${req.params.code}.csv"`)
  res.send(resultsCsv(polls))
}))

// POST /api/presentations/:id/live/stop
app.post('/api/presentations/:id/live/stop', requireValidId(), liveRoute(async (req, res) => {
  const session = await presenting.get(req.body?.sessionId)
  if (!session || session.userId !== req.userId) return res.status(404).json({ error: 'Session not found' })
  await presenting.end(session)
  res.json({ ok: true })
}))

// POST /api/live/:sessionId/slide — the presenter's window shows a slide
app.post('/api/live/:sessionId/slide', presenterRoute(async (req, res, session) => {
  const { flatIndex } = req.body
  if (!Number.isInteger(flatIndex) || flatIndex < 0 || flatIndex > 10000) return res.status(400).json({ error: 'flatIndex required' })
  await presenting.move(session, flatIndex)
  res.json({ ok: true, viewers: session.viewers.size })
}))

// POST /api/live/:sessionId/poll — { poll, state } opens, closes or reveals a
// poll; { poll: null } when the slide showing has none
app.post('/api/live/:sessionId/poll', presenterRoute(async (req, res, session) => {
  res.json(await presenting.setPoll(session, req.body?.poll ?? null, req.body?.state))
}))

// GET /api/live/:sessionId/presenter — SSE of votes, for the presenter
app.get('/api/live/:sessionId/presenter', presenterRoute((req, res, session) => presenting.present(session, req, res)))

// GET /api/live/:sessionId/stream — SSE for viewers and phones
app.get('/api/live/:sessionId/stream', audienceRoute((req, res, session) => presenting.watch(session, req, res)))

// GET /api/live/:sessionId/status — check if session exists
app.get('/api/live/:sessionId/status', audienceRoute((req, res, session) => {
  res.json({ viewers: session.viewers.size, currentSlide: session.currentSlide })
}))

// GET /api/live/:sessionId/texts — a translated deck's polls in the phone's
// language (contentLang), by poll id, for the phone's page to show in place of
// the presenter's (services/join-page.js): { lang, polls: { id: { question,
// options, lowLabel, highLabel, prefix, suffix } } }, no polls for a deck
// that isn't translated
app.get('/api/live/:sessionId/texts', audienceRoute(async (req, res, session) => {
  res.set('Cache-Control', 'no-store')
  const presentation = await storage.getPresentation(session.presentationId, session.ownerId)
  if (!presentation || !deckLanguages(presentation).length) return res.json({ lang: null, polls: {} })
  const lang = contentLang(req, presentation)
  res.json({ lang, polls: pollTexts(localizeDeck(presentation, lang)) })
}))

// POST /api/live/:sessionId/vote — { poll, voter, choices }, or { poll, voter,
// value } for a number poll, rating or market order, or { poll, voter, words }:
// a phone's answer. Each passes on the phone's network, which can add only so
// many new phones and questions to a session (live-sessions.js NETWORK_LIMITS)
app.post('/api/live/:sessionId/vote', liveVoteLimiter, audienceRoute(async (req, res, session) => {
  res.json(await presenting.vote(session, req.body || {}, clientIpKey(req)))
}))

// POST /api/live/:sessionId/market — { poll, voter }: a phone's part in a
// market, and once it closes what that came to
app.post('/api/live/:sessionId/market', liveVoteLimiter, audienceRoute(async (req, res, session) => {
  res.json(await presenting.trade(session, req.body || {}, clientIpKey(req)))
}))

// POST /api/live/:sessionId/ask — { voter, text }: a question for the Q&A;
// /upvote — { voter, question, on }: an upvote on one, or taken back
app.post('/api/live/:sessionId/ask', liveVoteLimiter, audienceRoute(async (req, res, session) => {
  res.json(await presenting.ask(session, req.body || {}, clientIpKey(req)))
}))
app.post('/api/live/:sessionId/upvote', liveVoteLimiter, audienceRoute(async (req, res, session) => {
  res.json(await presenting.upvote(session, req.body || {}, clientIpKey(req)))
}))

// GET and POST /api/live/:sessionId/review — the words of a session's word
// clouds, and the presenter's say on them ({ poll, words, status }), for
// whoever has the review page's token
const reviewRoute = handler => [liveAudienceLimiter, liveRoute(async (req, res) => {
  const session = await presenting.get(req.params.sessionId)
  if (!session || !presenting.canModerate(session, req.get('x-review-token'))) return res.status(404).json({ error: 'Session not found' })
  res.set('Cache-Control', 'no-store')
  await handler(req, res, session)
})]
app.get('/api/live/:sessionId/review', reviewRoute((req, res, session) => {
  res.json(presenting.reviewView(session))
}))
app.post('/api/live/:sessionId/review', reviewRoute(async (req, res, session) => {
  res.json(await presenting.review(session, req.body || {}))
}))

// GET /m/:code — the page the presenter reviews typed words on
app.get(['/m', '/m/:code'], deckPageLimiter, (req, res) => {
  res.set('Cache-Control', 'no-store')
  res.type('html').send(reviewPage())
})

// GET /j and /j/:code — the page a phone answers polls on
app.get(['/j', '/j/:code'], deckPageLimiter, (req, res) => {
  res.set('Cache-Control', 'public, max-age=300')
  res.set('Vary', 'Accept-Language, Cookie')
  res.type('html').send(joinPage(viewerLocale(req)))
})

// GET /live/:sessionId — serve viewer page (public, no auth)
app.get('/live/:id', deckPageLimiter, async (req, res) => {
  try {
    const session = await presenting.get(req.params.id)
    if (!session) return res.status(404).send('Live session not found or has ended.')
    const presentation = await storage.getPresentation(session.presentationId, session.ownerId)
    if (!presentation) return res.status(404).send('Presentation not found')

    // The audience's copy shows each poll with a link to answer it, never its
    // correct answers
    const live = { viewer: true, joinUrl: `${PUBLIC_ORIGIN}/j/${session.code}`, code: session.code }
    const lang = contentLang(req, presentation)
    rememberLang(req, res, presentation, lang)
    await cachedDeckPage(req, res, presentation, ['live', session.code, lang || ''], async () => {
      const data = await deckData(presentation, (await storage.getPresentationOwner(presentation.id)) || session.userId)
      const baseHtml = localizeLibraries(await generateRevealHTML(localizeDeck(presentation, lang), { notes: false, deckData: data, live, locale: viewerLocale(req), langMenu: langMenu(presentation, lang, `/live/${session.code}`) }))
      const liveScript = `
      <script>
      // ── Live session viewer ──────────────────────────────────
      (function() {
        var sessionId = '${session.code}';
        var unlocked = new Set([0]);
        var maxUnlocked = 0;
        // Under the deck's Fullscreen button
        var badge = document.createElement('div');
        badge.style.cssText = 'position:fixed;top:56px;right:12px;z-index:99999;background:rgba(34,197,94,0.9);color:white;padding:6px 12px;border-radius:20px;font-family:-apple-system,sans-serif;font-size:12px;font-weight:600;display:flex;align-items:center;gap:6px;backdrop-filter:blur(4px);pointer-events:none;transition:background 0.3s;';
        badge.innerHTML = '<span style="width:8px;height:8px;border-radius:50%;background:white;display:inline-block"></span> LIVE';
        document.body.appendChild(badge);

        function say(background, dot, word) {
          badge.style.background = background;
          badge.innerHTML = '<span style="width:8px;height:8px;border-radius:50%;background:' + dot + ';display:inline-block"></span> ' + word;
        }

        var es;
        function over() {
          say('rgba(100,100,100,0.8)', '#999', 'ENDED');
          es.close();
        }

        function connect() {
          es = new EventSource('/api/live/' + sessionId + '/stream');
          es.onopen = function() { say('rgba(34,197,94,0.9)', 'white', 'LIVE'); };

          es.onmessage = function(e) {
            var data = JSON.parse(e.data);
            if (data.type === 'init' || data.type === 'slide') {
              data.unlocked.forEach(function(i) { unlocked.add(i); });
              maxUnlocked = Math.max.apply(null, Array.from(unlocked));
              if (data.type === 'init') {
                // Join on the presenter's slide, once the deck is ready
                var join = function() { var at = flatToHV(data.currentSlide); Reveal.slide(at.h, at.v); };
                if (Reveal.isReady()) join(); else Reveal.on('ready', join);
              }
            }
            if (data.type === 'ended') over();
          };

          es.onerror = function() {
            say('rgba(239,68,68,0.9)', 'white', 'RECONNECTING');
            // A refused feed, as a gateway's 502 while the server restarts, is
            // closed for good: unless the session is over, open another
            if (es.readyState !== 2) return;
            var again = function() { setTimeout(connect, 5000); };
            fetch('/api/live/' + sessionId + '/status').then(function(res) {
              if (res.status === 404) over(); else again();
            }, again);
          };
        }
        connect();

        // Build flat→(h,v) map after Reveal is ready
        var flatMap = [];
        Reveal.on('ready', function() {
          var slides = Reveal.getSlides();
          slides.forEach(function(s) {
            flatMap.push(Reveal.getIndices(s));
          });
        });

        function flatToHV(fi) {
          if (flatMap[fi]) return flatMap[fi];
          return { h: fi, v: 0 };
        }

        function currentFlat() {
          // As the presenter's window counts them
          return Reveal.getSlides().indexOf(Reveal.getCurrentSlide());
        }

        // Intercept navigation — block forward past unlocked
        Reveal.on('slidechanged', function(e) {
          var fi = currentFlat();
          if (fi > maxUnlocked) {
            var target = flatMap[maxUnlocked] || { h: 0, v: 0 };
            Reveal.slide(target.h, target.v);
          }
        });
      })();
      <\/script>`

      const lastBodyIdx = baseHtml.lastIndexOf('</body>')
      const html = lastBodyIdx >= 0
        ? baseHtml.slice(0, lastBodyIdx) + liveScript + '\n</body>' + baseHtml.slice(lastBodyIdx + 7)
        : baseHtml + liveScript
      return { html, wantedData: readsData(presentation), deckData: data }
    })
  } catch (err) {
    res.status(500).send('Error loading presentation')
  }
})

// --- Version History ---

// POST /api/presentations/:id/snapshot
app.post('/api/presentations/:id/snapshot', requireValidId(), deckAccess(), canEdit, async (req, res) => {
  try {
    if (!await belowLimit(res, 'SELECT COUNT(*)::int AS count FROM snapshots WHERE presentation_id = $1', [req.params.id],
      MAX_VERSIONS, `A presentation can keep up to ${MAX_VERSIONS} saved versions. Delete one in History to save another.`, 'version_limit')) return
    const result = await storage.createSnapshot(req.params.id, req.body.name, req.deck.ownerId)
    if (!result) return res.status(404).json({ error: 'Not found' })
    res.json(result)
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// GET /api/presentations/:id/snapshots - list snapshots
app.get('/api/presentations/:id/snapshots', requireValidId(), deckAccess(), async (req, res) => {
  try {
    res.json(await storage.listSnapshots(req.params.id, req.deck.ownerId))
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// POST /api/presentations/:id/restore/:snapshotId - restore a snapshot
app.post('/api/presentations/:id/restore/:snapshotId', requireValidId(), requireValidId('snapshotId'), deckAccess(), canEdit, async (req, res) => {
  try {
    const restored = await storage.restoreSnapshot(req.params.id, req.params.snapshotId, req.deck.ownerId)
    if (!restored) return res.status(404).json({ error: 'Snapshot or presentation not found' })
    res.json(restored)
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// DELETE /api/presentations/:id/snapshots/:snapshotId - the owner only: an
// editor could otherwise delete every version, leaving nothing to restore
app.delete('/api/presentations/:id/snapshots/:snapshotId', requireValidId(), requireValidId('snapshotId'), deckAccess(), ownerOnly, async (req, res) => {
  try {
    await storage.deleteSnapshot(req.params.id, req.params.snapshotId, req.deck.ownerId)
    res.json({ success: true })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// GET /api/presentations/:id/snapshots/:snapshotId/data - get snapshot data without restoring
app.get('/api/presentations/:id/snapshots/:snapshotId/data', requireValidId(), requireValidId('snapshotId'), deckAccess(), async (req, res) => {
  try {
    const data = await storage.getSnapshotData(req.params.id, req.params.snapshotId, req.deck.ownerId)
    if (!data) return res.status(404).json({ error: 'Snapshot not found' })
    res.json(data)
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// --- GitHub Integration ---

// GET /api/github/config - get saved config (token is masked)
app.get('/api/github/config', async (req, res) => {
  try {
    const config = await storage.getGithubConfig(req.userId)
    res.json({ owner: config.owner || '', repo: config.repo || '', hasToken: !!config.token, pagesUrl: config.pagesUrl || '' })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/github/config - save config
app.post('/api/github/config', async (req, res) => {
  try {
    const updated = await storage.setGithubConfig(req.body, req.userId)
    res.json({ owner: updated.owner || '', repo: updated.repo || '', hasToken: !!updated.token, pagesUrl: updated.pagesUrl || '' })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// GET /api/zotero/config - get saved Zotero config (key is masked)
app.get('/api/zotero/config', async (req, res) => {
  try {
    const config = await storage.getZoteroConfig(req.userId)
    res.json({ zoteroUserId: config.zoteroUserId || '', hasApiKey: !!config.apiKey })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/zotero/config - save Zotero credentials
app.post('/api/zotero/config', async (req, res) => {
  try {
    await storage.setZoteroConfig(req.body, req.userId)
    res.json({ zoteroUserId: req.body.zoteroUserId || '', hasApiKey: !!req.body.apiKey })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// DELETE /api/zotero/config - disconnect Zotero
app.delete('/api/zotero/config', async (req, res) => {
  try {
    await storage.setZoteroConfig({ zoteroUserId: '', apiKey: '' }, req.userId)
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// GET /api/zotero/proxy/* - proxy requests to Zotero API with stored credentials
app.get('/api/zotero/proxy/*', async (req, res) => {
  try {
    const config = await storage.getZoteroConfig(req.userId)
    if (!config.apiKey || !config.zoteroUserId) {
      return res.status(400).json({ error: 'Zotero not configured' })
    }
    // Only the user's own collections and items, as the bibliography asks
    // for them, and only as JSON: the path arrives decoded (..%2f reaches
    // other api.zotero.org paths), and Zotero's own type, sent back from
    // this site, could make an attachment a page here
    const zoteroPath = req.params[0]
    if (!/^(collections|items)(\/[A-Za-z0-9]+){0,3}$/.test(zoteroPath)) return res.status(400).json({ error: 'Invalid Zotero path' })
    const qs = new URL(req.url, 'http://localhost').search
    const url = `https://api.zotero.org/users/${encodeURIComponent(config.zoteroUserId)}/${zoteroPath}${qs}`
    const zRes = await fetch(url, {
      headers: { 'Zotero-API-Version': '3', 'Zotero-API-Key': config.apiKey },
      redirect: 'error',
    })
    const body = await zRes.text()
    let data
    try { data = JSON.parse(body) } catch { data = { error: `Zotero answered ${zRes.status}` } }
    res.status(zRes.status)
      .set('Total-Results', zRes.headers.get('total-results') || '0')
      .json(data)
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// --- Translation services ---
// The person's own DeepL or Google Cloud Translation key, for the review
// panel's "Translate with DeepL" and "Translate with Google"
// (services/translation-services.js): the keys stay here, and the panel sends
// plain-text pieces to translate

// GET /api/translate/config - which services have a key: { deepl, google }
app.get('/api/translate/config', async (req, res) => {
  try {
    const config = await storage.getTranslationConfig(req.userId)
    res.json({ deepl: !!config.deepl, google: !!config.google })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// PUT /api/translate/config/:provider { key } - a key, checked with the
// service before it's kept; '' removes it
app.put('/api/translate/config/:provider', async (req, res) => {
  try {
    const { provider } = req.params
    if (!translationServices.PROVIDERS.includes(provider)) return res.status(404).json({ error: 'No such translation service' })
    const key = typeof req.body?.key === 'string' ? req.body.key.trim() : null
    if (key === null || key.length > 200 || /\s/.test(key)) return res.status(400).json({ error: 'key must be the key as the service gives it, or "" to remove it' })
    if (key) {
      const problem = await translationServices.checkKey(provider, key)
      if (problem) return res.status(400).json({ error: problem })
    }
    const updated = await storage.setTranslationConfig({ [provider]: key }, req.userId)
    res.json({ deepl: !!updated.deepl, google: !!updated.google })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// POST /api/translate { provider, source, target, texts } - plain texts
// translated with the person's key: { texts }, in order
app.post('/api/translate', async (req, res) => {
  try {
    const { provider, source, target, texts } = req.body || {}
    const config = await storage.getTranslationConfig(req.userId)
    const key = translationServices.PROVIDERS.includes(provider) ? config[provider] : ''
    res.json({ texts: await translationServices.translateTexts({ provider, key, texts, source, target }) })
  } catch (err) {
    if (err instanceof translationServices.TranslationServiceError) return res.status(err.status).json({ error: err.message })
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// --- Zenodo Integration ---

// Publishing to Zenodo is turned off for now; the code stays for when it's
// brought back. Set this to true (and ZENODO_ENABLED in the client's
// EditorPage.jsx) to turn it on again.
const ZENODO_ENABLED = false
if (!ZENODO_ENABLED) {
  app.use(['/api/zenodo', '/api/presentations/:id/zenodo'],
    (req, res) => res.status(404).json({ error: 'Publishing to Zenodo is turned off' }))
}

// GET /api/zenodo/config
app.get('/api/zenodo/config', async (req, res) => {
  try {
    const config = await storage.getZenodoConfig(req.userId)
    res.json({ hasToken: !!config.token, sandbox: config.sandbox })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// POST /api/zenodo/config
app.post('/api/zenodo/config', async (req, res) => {
  try {
    const updated = await storage.setZenodoConfig(req.body, req.userId)
    res.json({ hasToken: !!updated.token, sandbox: updated.sandbox })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// DELETE /api/zenodo/config
app.delete('/api/zenodo/config', async (req, res) => {
  try {
    await storage.setZenodoConfig({ token: '', sandbox: false }, req.userId)
    res.json({ ok: true })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// GET /api/presentations/:id/zenodo/status - check if this presentation has been published
app.get('/api/presentations/:id/zenodo/status', requireValidId(), async (req, res) => {
  try {
    const { rows } = await storage.query(
      'SELECT deposition_id, doi, zenodo_url, sandbox, published_at, concept_recid FROM zenodo_publications WHERE presentation_id = $1 AND user_id = $2 ORDER BY published_at DESC LIMIT 1',
      [req.params.id, req.userId]
    )
    if (!rows.length) return res.json({ published: false })
    const { rows: allVersions } = await storage.query(
      'SELECT doi, zenodo_url, published_at FROM zenodo_publications WHERE presentation_id = $1 AND user_id = $2 ORDER BY published_at DESC',
      [req.params.id, req.userId]
    )
    res.json({
      published: true,
      depositionId: rows[0].deposition_id,
      conceptRecid: rows[0].concept_recid,
      doi: rows[0].doi,
      url: rows[0].zenodo_url,
      sandbox: rows[0].sandbox,
      publishedAt: rows[0].published_at,
      versionCount: allVersions.length,
      versions: allVersions,
    })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// POST /api/presentations/:id/zenodo/publish - publish presentation to Zenodo
app.post('/api/presentations/:id/zenodo/publish', requireValidId(), async (req, res) => {
  try {
    const config = await storage.getZenodoConfig(req.userId)
    if (!config.token) return res.status(400).json({ error: 'Zenodo not configured. Save your API token first.' })

    const stored = await storage.getPresentation(req.params.id, req.userId)
    if (!stored) return res.status(404).json({ error: 'Presentation not found' })
    // Published without its present-mode ink and practice runs, which are private to the author
    const { annotationSets, practiceRuns, ...presentation } = stored

    const { creators, description, keywords, license } = req.body
    if (!creators || !creators.length) return res.status(400).json({ error: 'At least one creator is required' })

    const baseUrl = config.sandbox ? 'https://sandbox.zenodo.org' : 'https://zenodo.org'
    const token = config.token
    const zen = async (endpoint, opts = {}) => {
      const r = await fetch(`${baseUrl}/api${endpoint}`, {
        ...opts,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          ...opts.headers,
        },
      })
      const body = await r.json().catch(() => ({}))
      if (!r.ok) {
        let msg = body.message || ''
        if (body.errors) msg += (msg ? ': ' : '') + body.errors.map(e => `${e.field}: ${e.message || e.messages?.join(', ')}`).join('; ')
        throw new Error(msg || JSON.stringify(body) || `Zenodo API ${r.status}`)
      }
      return body
    }

    // 1. Create deposition — new version if previously published, fresh otherwise
    const { rows: prevPubs } = await storage.query(
      'SELECT deposition_id, concept_recid FROM zenodo_publications WHERE presentation_id = $1 AND user_id = $2 AND sandbox = $3 ORDER BY published_at DESC LIMIT 1',
      [req.params.id, req.userId, config.sandbox]
    )
    let deposition, isNewVersion = false
    if (prevPubs.length && prevPubs[0].deposition_id) {
      const prevId = prevPubs[0].deposition_id
      const nvRes = await zen(`/deposit/depositions/${prevId}/actions/newversion`, { method: 'POST' })
      const draftUrl = nvRes.links?.latest_draft
      if (!draftUrl) throw new Error('Zenodo did not return a draft URL for the new version')
      const draftRes = await fetch(draftUrl, { headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } })
      if (!draftRes.ok) throw new Error(`Failed to fetch new version draft: ${draftRes.status}`)
      deposition = await draftRes.json()
      isNewVersion = true
      // Delete old files from the draft so we can upload fresh ones
      const filesRes = await zen(`/deposit/depositions/${deposition.id}/files`)
      for (const f of (Array.isArray(filesRes) ? filesRes : [])) {
        await fetch(`${baseUrl}/api/deposit/depositions/${deposition.id}/files/${f.id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` },
        })
      }
    } else {
      deposition = await zen('/deposit/depositions', {
        method: 'POST',
        body: JSON.stringify({}),
      })
    }
    const depositionId = deposition.id
    const bucketUrl = deposition.links?.bucket

    // Helper: upload a file to the deposition (bucket API with fallback to files API)
    const zenUploadFile = async (filename, buffer, contentType) => {
      if (bucketUrl) {
        const r = await fetch(`${bucketUrl}/${filename}`, {
          method: 'PUT',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/octet-stream' },
          body: buffer,
        })
        if (r.ok) return
        console.error(`Zenodo bucket upload failed for ${filename}: ${r.status} ${await r.text().catch(() => '')}`)
      }
      // Fallback: old files API (multipart form upload)
      const form = new FormData()
      form.set('file', new Blob([buffer], { type: contentType }), filename)
      const r = await fetch(`${baseUrl}/api/deposit/depositions/${depositionId}/files`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: form,
      })
      if (!r.ok) {
        const body = await r.text().catch(() => '')
        throw new Error(`File upload failed for ${filename}: ${r.status} ${body}`)
      }
    }

    // 2. Prepare export: rewrite asset paths for self-contained HTML. The
    // page is in one of its translations with { lang }, else as written;
    // presentation.json keeps every translation
    const exportPres = JSON.parse(JSON.stringify(deckInLang(presentation, req.body?.lang)))
    const uploadPaths = new Set()
    const collectUploads = (str) => { for (const m of str.matchAll(/\/uploads\/[^\s"'<>)]+/g)) uploadPaths.add(m[0]) }
    for (const slide of presentation.slides || []) {
      for (const el of slide.elements || []) {
        if (el.src && el.src.startsWith('/uploads/')) uploadPaths.add(el.src)
        if (el.poster && el.poster.startsWith('/uploads/')) uploadPaths.add(el.poster)
        if (el.src2 && el.src2.startsWith('/uploads/')) uploadPaths.add(el.src2)
        if (el.content) collectUploads(el.content)
      }
      if (slide.background?.image?.startsWith('/uploads/')) uploadPaths.add(slide.background.image)
    }

    const assetName = (p) => path.basename(p)
    const rewriteUploads = (str) => str.replace(/\/uploads\/[^\s"'<>)]+/g, m => `./assets/${assetName(m)}`)
    for (const slide of exportPres.slides || []) {
      for (const el of slide.elements || []) {
        if (el.src && el.src.startsWith('/uploads/')) el.src = `./assets/${assetName(el.src)}`
        if (el.poster && el.poster.startsWith('/uploads/')) el.poster = `./assets/${assetName(el.poster)}`
        if (el.src2 && el.src2.startsWith('/uploads/')) el.src2 = `./assets/${assetName(el.src2)}`
        if (el.content && el.content.includes('/uploads/')) el.content = rewriteUploads(el.content)
      }
      if (slide.background?.image?.startsWith('/uploads/')) slide.background.image = `./assets/${assetName(slide.background.image)}`
    }

    const userFonts = await deckFonts(req.userId, req.params.id)

    let htmlContent = await generateRevealHTML(exportPres, { customFonts: userFonts, deckData: await deckData(presentation, req.userId), locale: viewerLocale(req) })
    const jsonContent = JSON.stringify(presentation, null, 2)

    // 2b. Inject citation slide with pre-reserved DOI
    const preresDoi = deposition.metadata?.prereserve_doi?.doi || ''
    if (preresDoi) {
      const year = new Date().getFullYear()
      const title = escapeHtml(presentation.title || 'Untitled Presentation')
      const authorNames = creators.map(c => escapeHtml(c.name)).join(' and ')
      const firstAuthorLast = (creators[0]?.name || 'Author').split(',')[0].trim().toLowerCase().replace(/\s+/g, '')
      const bibKey = `${firstAuthorLast}${year}${(presentation.title || 'presentation').split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, '')}`
      const doiUrl = `https://doi.org/${preresDoi}`

      const bibtex = [
        `@misc{${bibKey},`,
        `  author    = {${creators.map(c => c.name).join(' and ')}},`,
        `  title     = {${presentation.title || 'Untitled Presentation'}},`,
        `  year      = {${year}},`,
        `  publisher = {Zenodo},`,
        `  doi       = {${preresDoi}},`,
        `  url       = {${doiUrl}}`,
        `}`,
      ].join('\n')

      const slideW = presentation.slideWidth || 960
      const slideH = presentation.slideHeight || 540
      const citationSlide = `
    <section>
      <div style="position:absolute;left:40px;top:30px;width:${slideW - 80}px;height:${slideH - 60}px;overflow:auto;z-index:1">
        <h2 style="font-size:28px;margin:0 0 20px;color:rgba(255,255,255,0.95)">Cite this Presentation</h2>
        <div style="margin-bottom:20px;">
          <div style="font-size:14px;color:rgba(255,255,255,0.5);margin-bottom:6px;">DOI</div>
          <a href="${doiUrl}" target="_blank" rel="noopener" style="font-size:20px;color:#818cf8;text-decoration:underline;word-break:break-all;">${doiUrl}</a>
        </div>
        <div>
          <div style="font-size:14px;color:rgba(255,255,255,0.5);margin-bottom:6px;">BibTeX</div>
          <pre style="background:rgba(0,0,0,0.4);border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:14px 18px;font-size:13px;line-height:1.6;color:rgba(255,255,255,0.85);font-family:'Fira Code','JetBrains Mono',monospace;overflow-x:auto;white-space:pre;margin:0;">${escapeHtml(bibtex)}</pre>
        </div>
      </div>
    </section>`

      htmlContent = htmlContent.replace(
        '    </div>\n  </div>',
        citationSlide + '\n    </div>\n  </div>'
      )
    }

    // 3. Upload presentation files
    await zenUploadFile('presentation.html', Buffer.from(htmlContent, 'utf8'), 'text/html')
    await zenUploadFile('presentation.json', Buffer.from(jsonContent, 'utf8'), 'application/json')

    // 4. Upload asset files
    for (const uploadPath of uploadPaths) {
      const relativePath = uploadPath.replace(/^\/uploads\//, '')
      try {
        let fileBuffer, contentType = 'application/octet-stream'
        if (isR2Enabled()) {
          const { rows } = await storage.query('SELECT storage_key, content_type FROM uploads WHERE filename = $1', [relativePath])
          if (!rows.length) continue
          contentType = rows[0].content_type || contentType
          const { body } = await streamFromR2(rows[0].storage_key)
          const chunks = []
          for await (const chunk of body) chunks.push(chunk)
          fileBuffer = Buffer.concat(chunks)
        } else {
          const filePath = uploadsFile(relativePath)
          if (!filePath || !fs.existsSync(filePath)) continue
          fileBuffer = fs.readFileSync(filePath)
        }
        await zenUploadFile(`assets_${assetName(uploadPath)}`, fileBuffer, contentType)
      } catch (e) { console.error(`Zenodo asset upload failed for ${uploadPath}:`, e.message) }
    }

    // 6. Set metadata
    const metadata = {
      title: presentation.title || 'Untitled Presentation',
      upload_type: 'presentation',
      description: description || `Presentation created with Parallax.`,
      publication_date: new Date().toISOString().split('T')[0],
      access_right: 'open',
      creators: creators.map(c => {
        const entry = { name: c.name }
        if (c.affiliation) entry.affiliation = c.affiliation
        if (c.orcid) entry.orcid = c.orcid
        return entry
      }),
    }
    if (keywords && keywords.length) metadata.keywords = keywords
    if (license) metadata.license = license

    await zen(`/deposit/depositions/${depositionId}`, {
      method: 'PUT',
      body: JSON.stringify({ metadata }),
    })

    // 7. Publish
    const published = await zen(`/deposit/depositions/${depositionId}/actions/publish`, {
      method: 'POST',
    })

    const doi = published.doi || published.metadata?.doi || ''
    const zenodoUrl = published.links?.html || published.links?.record_html || `${baseUrl}/records/${depositionId}`
    const conceptRecid = published.conceptrecid || published.metadata?.relations?.version?.[0]?.parent?.pid_value || ''

    // 8. Record in database
    await storage.query(
      'INSERT INTO zenodo_publications (presentation_id, user_id, deposition_id, doi, zenodo_url, sandbox, concept_recid) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [req.params.id, req.userId, depositionId, doi, zenodoUrl, config.sandbox, conceptRecid]
    )

    res.json({ doi, url: zenodoUrl, depositionId, isNewVersion, conceptRecid })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/presentations/:id/github/push - push presentation to GitHub
app.post('/api/presentations/:id/github/push', async (req, res) => {
  try {
    const config = await storage.getGithubConfig(req.userId)
    if (!config.token || !config.owner || !config.repo) {
      return res.status(400).json({ error: 'GitHub not configured. Set token, owner, and repo first.' })
    }

    const stored = await storage.getPresentation(req.params.id, req.userId)
    if (!stored) return res.status(404).json({ error: 'Presentation not found' })
    // Pushed without its present-mode ink and practice runs, which are private to the author
    const { annotationSets, practiceRuns, ...presentation } = stored

    const { token, owner, repo } = config
    const gh = (endpoint, opts = {}) => {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 30000)
      return fetch(`https://api.github.com${endpoint}`, {
        ...opts,
        signal: controller.signal,
        headers: {
          'Authorization': `token ${token}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
          ...opts.headers,
        },
      }).then(async r => {
        clearTimeout(timer)
        const body = await r.json().catch(() => ({}))
        if (!r.ok) throw new Error(body.message || `GitHub API ${r.status}`)
        return body
      }).catch(err => {
        clearTimeout(timer)
        if (err.name === 'AbortError') throw new Error(`GitHub API timeout on ${endpoint}`)
        throw err
      })
    }

    // Folder name from presentation title
    const folderName = (presentation.title || 'untitled').replace(/[^a-z0-9_-]/gi, '_').toLowerCase()

    // Collect all /uploads/ paths referenced in the presentation
    const uploadPaths = new Set()
    const collectUploads = (str) => { for (const m of str.matchAll(/\/uploads\/[^\s"'<>)]+/g)) uploadPaths.add(m[0]) }
    for (const slide of presentation.slides || []) {
      for (const el of slide.elements || []) {
        if (el.src && el.src.startsWith('/uploads/')) uploadPaths.add(el.src)
        if (el.poster && el.poster.startsWith('/uploads/')) uploadPaths.add(el.poster)
        if (el.src2 && el.src2.startsWith('/uploads/')) uploadPaths.add(el.src2)
        if (el.content) collectUploads(el.content)
      }
      if (slide.background?.image?.startsWith('/uploads/')) uploadPaths.add(slide.background.image)
    }

    // Rewrite /uploads/path to ./assets/filename for self-contained HTML. The
    // page is in one of its translations with { lang }, else as written;
    // presentation.json keeps every translation
    const exportPres = JSON.parse(JSON.stringify(deckInLang(presentation, req.body?.lang)))
    const assetName = (p) => path.basename(p)
    const rewriteUploads = (str) => str.replace(/\/uploads\/[^\s"'<>)]+/g, m => `./assets/${assetName(m)}`)
    for (const slide of exportPres.slides || []) {
      for (const el of slide.elements || []) {
        if (el.src && el.src.startsWith('/uploads/')) el.src = `./assets/${assetName(el.src)}`
        if (el.poster && el.poster.startsWith('/uploads/')) el.poster = `./assets/${assetName(el.poster)}`
        if (el.src2 && el.src2.startsWith('/uploads/')) el.src2 = `./assets/${assetName(el.src2)}`
        if (el.content && el.content.includes('/uploads/')) el.content = rewriteUploads(el.content)
      }
      if (slide.background?.image?.startsWith('/uploads/')) slide.background.image = `./assets/${assetName(slide.background.image)}`
    }
    const ghUserFonts = await deckFonts(req.userId, req.params.id)

    const htmlContent = await generateRevealHTML(exportPres, { customFonts: ghUserFonts, deckData: await deckData(presentation, req.userId) })
    const jsonContent = JSON.stringify(presentation, null, 2)

    // Get default branch
    const repoInfo = await gh(`/repos/${owner}/${repo}`)
    const branch = repoInfo.default_branch || 'main'

    // Check if repo has any commits (empty repo)
    let latestCommitSha = null
    let baseTreeSha = null
    try {
      const refData = await gh(`/repos/${owner}/${repo}/git/ref/heads/${branch}`)
      latestCommitSha = refData.object.sha
      const commitData = await gh(`/repos/${owner}/${repo}/git/commits/${latestCommitSha}`)
      baseTreeSha = commitData.tree.sha
    } catch {
      // Repo is empty — bootstrap with an initial commit via the Contents API
      // (the Git Data API doesn't work on repos with zero commits)
      await gh(`/repos/${owner}/${repo}/contents/.gitkeep`, {
        method: 'PUT',
        body: JSON.stringify({ message: 'Initial commit', content: '' }),
      })
      const refData = await gh(`/repos/${owner}/${repo}/git/ref/heads/${branch}`)
      latestCommitSha = refData.object.sha
      const commitData = await gh(`/repos/${owner}/${repo}/git/commits/${latestCommitSha}`)
      baseTreeSha = commitData.tree.sha
    }

    // Discover existing presentation folders in the repo tree
    const existingFolders = new Set()
    if (baseTreeSha) {
      const rootTree = await gh(`/repos/${owner}/${repo}/git/trees/${baseTreeSha}`)
      for (const item of rootTree.tree || []) {
        if (item.type === 'tree' && item.path !== '.github') {
          existingFolders.add(item.path)
        }
      }
    }
    existingFolders.add(folderName)

    // Build README with links to all presentations
    const readmeLines = [`# Presentations\n`]
    const sortedFolders = [...existingFolders].sort()
    for (const folder of sortedFolders) {
      const displayName = folder.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
      const pagesUrl = config.pagesUrl || `https://${owner}.github.io/${repo}`
      const viewUrl = `${pagesUrl}/${encodeURIComponent(folder)}/presentation.html`
      readmeLines.push(`- [${displayName}](${viewUrl})`)
    }
    const readmeContent = readmeLines.join('\n') + '\n'

    // Upload asset files to GitHub as blobs (parallel, batches of 5)
    const assetBlobs = []
    const assetUploads = [...uploadPaths].map(uploadPath => async () => {
      const relativePath = uploadPath.replace(/^\/uploads\//, '')
      try {
        let fileBuffer
        if (isR2Enabled()) {
          const { rows } = await storage.query('SELECT storage_key FROM uploads WHERE filename = $1', [relativePath])
          if (!rows.length) return null
          const { body } = await streamFromR2(rows[0].storage_key)
          const chunks = []
          for await (const chunk of body) chunks.push(chunk)
          fileBuffer = Buffer.concat(chunks)
        } else {
          const filePath = uploadsFile(relativePath)
          if (!filePath || !fs.existsSync(filePath)) return null
          fileBuffer = fs.readFileSync(filePath)
        }
        const blob = await gh(`/repos/${owner}/${repo}/git/blobs`, {
          method: 'POST',
          body: JSON.stringify({ content: fileBuffer.toString('base64'), encoding: 'base64' }),
        })
        return { path: `${folderName}/assets/${assetName(uploadPath)}`, mode: '100644', type: 'blob', sha: blob.sha }
      } catch (e) { console.error(`Asset upload failed for ${uploadPath}:`, e.message); return null }
    })
    for (let i = 0; i < assetUploads.length; i += 5) {
      const batch = assetUploads.slice(i, i + 5).map(fn => fn())
      const results = await Promise.all(batch)
      assetBlobs.push(...results.filter(Boolean))
    }

    // Create blobs for HTML, JSON, README (parallel)
    const [htmlBlob, jsonBlob, readmeBlob] = await Promise.all([
      gh(`/repos/${owner}/${repo}/git/blobs`, {
        method: 'POST',
        body: JSON.stringify({ content: Buffer.from(htmlContent).toString('base64'), encoding: 'base64' }),
      }),
      gh(`/repos/${owner}/${repo}/git/blobs`, {
        method: 'POST',
        body: JSON.stringify({ content: Buffer.from(jsonContent).toString('base64'), encoding: 'base64' }),
      }),
      gh(`/repos/${owner}/${repo}/git/blobs`, {
        method: 'POST',
        body: JSON.stringify({ content: Buffer.from(readmeContent).toString('base64'), encoding: 'base64' }),
      }),
    ])

    // Create a new tree with our files, assets, + README
    const treePayload = {
      tree: [
        { path: `${folderName}/presentation.html`, mode: '100644', type: 'blob', sha: htmlBlob.sha },
        { path: `${folderName}/presentation.json`, mode: '100644', type: 'blob', sha: jsonBlob.sha },
        { path: 'README.md', mode: '100644', type: 'blob', sha: readmeBlob.sha },
        ...assetBlobs,
      ],
    }
    if (baseTreeSha) treePayload.base_tree = baseTreeSha
    const newTree = await gh(`/repos/${owner}/${repo}/git/trees`, {
      method: 'POST',
      body: JSON.stringify(treePayload),
    })

    // Create a commit (no parents for initial commit)
    const now = new Date()
    const dateStr = now.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
    const defaultMessage = `${presentation.title || 'Untitled'} [${dateStr} ${timeStr}]`
    const commitMessage = (req.body && req.body.message) ? req.body.message : defaultMessage
    const commitPayload = {
      message: commitMessage,
      tree: newTree.sha,
      parents: latestCommitSha ? [latestCommitSha] : [],
    }
    const newCommit = await gh(`/repos/${owner}/${repo}/git/commits`, {
      method: 'POST',
      body: JSON.stringify(commitPayload),
    })

    // Update or create the branch reference
    if (latestCommitSha) {
      await gh(`/repos/${owner}/${repo}/git/refs/heads/${branch}`, {
        method: 'PATCH',
        body: JSON.stringify({ sha: newCommit.sha }),
      })
    } else {
      await gh(`/repos/${owner}/${repo}/git/refs`, {
        method: 'POST',
        body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: newCommit.sha }),
      })
    }

    res.json({
      success: true,
      commitSha: newCommit.sha,
      url: `https://github.com/${owner}/${repo}/tree/${branch}/${folderName}`,
    })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// GET /api/presentations/:id/github/history - list git commits for this presentation
app.get('/api/presentations/:id/github/history', async (req, res) => {
  try {
    const config = await storage.getGithubConfig(req.userId)
    if (!config.token || !config.owner || !config.repo) {
      return res.status(400).json({ error: 'GitHub not configured' })
    }
    const presentation = await storage.getPresentation(req.params.id, req.userId)
    if (!presentation) return res.status(404).json({ error: 'Not found' })

    const { token, owner, repo } = config
    const folderName = (presentation.title || 'untitled').replace(/[^a-z0-9_-]/gi, '_').toLowerCase()

    const response = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/commits?path=${encodeURIComponent(folderName)}/presentation.json&per_page=50`,
      { headers: { Authorization: `token ${token}`, Accept: 'application/vnd.github.v3+json' } }
    )
    if (!response.ok) {
      const body = await response.json().catch(() => ({}))
      return res.status(response.status).json({ error: body.message || 'GitHub API error' })
    }
    const commits = await response.json()
    res.json(commits.map(c => ({
      sha: c.sha,
      message: c.commit.message,
      date: c.commit.committer.date,
      author: c.commit.author.name,
    })))
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// GET /api/presentations/:id/github/version/:sha - fetch presentation.json at a specific commit
app.get('/api/presentations/:id/github/version/:sha', requireValidId(), requireValidSHA(), async (req, res) => {
  try {
    const config = await storage.getGithubConfig(req.userId)
    if (!config.token || !config.owner || !config.repo) {
      return res.status(400).json({ error: 'GitHub not configured' })
    }
    const presentation = await storage.getPresentation(req.params.id, req.userId)
    if (!presentation) return res.status(404).json({ error: 'Not found' })

    const { token, owner, repo } = config
    const folderName = (presentation.title || 'untitled').replace(/[^a-z0-9_-]/gi, '_').toLowerCase()
    const filePath = `${folderName}/presentation.json`

    const response = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents/${encodeURIComponent(filePath)}?ref=${req.params.sha}`,
      { headers: { Authorization: `token ${token}`, Accept: 'application/vnd.github.v3+json' } }
    )
    if (!response.ok) {
      const body = await response.json().catch(() => ({}))
      return res.status(response.status).json({ error: body.message || 'GitHub API error' })
    }
    const file = await response.json()
    const content = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'))
    res.json(content)
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/github/browse-repo - scan a GitHub repo for Parallax presentations
app.post('/api/github/browse-repo', async (req, res) => {
  try {
    const { url } = req.body
    if (!url || typeof url !== 'string') return res.status(400).json({ error: 'URL is required' })

    const match = url.match(/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?(?:\/|$)/)
    if (!match) return res.status(400).json({ error: 'Invalid GitHub URL. Expected format: https://github.com/owner/repo' })
    const [, owner, repo] = match

    const config = await storage.getGithubConfig(req.userId)
    const headers = { Accept: 'application/vnd.github.v3+json' }
    if (config.token) headers.Authorization = `token ${config.token}`

    const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers })
    if (!repoRes.ok) {
      const body = await repoRes.json().catch(() => ({}))
      return res.status(repoRes.status).json({ error: body.message || 'Repository not found or not accessible' })
    }
    const repoInfo = await repoRes.json()
    const branch = repoInfo.default_branch || 'main'

    const treeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`, { headers })
    if (!treeRes.ok) {
      return res.status(treeRes.status).json({ error: 'Failed to read repository contents' })
    }
    const tree = await treeRes.json()

    const jsonFiles = (tree.tree || []).filter(
      item => item.type === 'blob' && item.path.endsWith('/presentation.json')
    )

    const presentations = await Promise.all(jsonFiles.map(async (item) => {
      const folder = item.path.replace(/\/presentation\.json$/, '')
      let title = folder.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
      let slideCount = 0
      try {
        const contentRes = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/contents/${encodeURIComponent(item.path)}?ref=${branch}`,
          { headers }
        )
        if (contentRes.ok) {
          const file = await contentRes.json()
          const data = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'))
          if (data.title) title = data.title
          slideCount = (data.slides || []).length
        }
      } catch {}
      return { folder, title, slideCount }
    }))

    res.json({ owner, repo, branch, presentations })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// POST /api/presentations/fork - fork a presentation from a GitHub repo
app.post('/api/presentations/fork', async (req, res) => {
  try {
    if (!(await checkPresentationQuota(req, res))) return

    const { owner, repo, folder, branch: reqBranch } = req.body
    if (!owner || !repo || !folder) return res.status(400).json({ error: 'owner, repo, and folder are required' })
    if (!/^[a-z0-9_-]+$/i.test(owner) || !/^[a-z0-9_.-]+$/i.test(repo)) {
      return res.status(400).json({ error: 'Invalid owner or repo name' })
    }
    if (/[\/\\]|\.\./.test(folder)) return res.status(400).json({ error: 'Invalid folder name' })

    const config = await storage.getGithubConfig(req.userId)
    const headers = { Accept: 'application/vnd.github.v3+json' }
    if (config.token) headers.Authorization = `token ${config.token}`

    const branch = reqBranch || 'main'
    const jsonPath = `${folder}/presentation.json`

    const jsonRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents/${encodeURIComponent(jsonPath)}?ref=${branch}`,
      { headers }
    )
    if (!jsonRes.ok) return res.status(404).json({ error: 'presentation.json not found in that folder' })
    const jsonFile = await jsonRes.json()
    const presData = JSON.parse(Buffer.from(jsonFile.content, 'base64').toString('utf8'))

    // Discover asset files in the folder's assets/ subdirectory
    const treeRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`,
      { headers }
    )
    const tree = treeRes.ok ? await treeRes.json() : { tree: [] }
    const assetPrefix = `${folder}/assets/`
    const assetFiles = (tree.tree || []).filter(
      item => item.type === 'blob' && item.path.startsWith(assetPrefix)
    )

    // Download and re-upload each asset, building a path rewrite map. In the
    // cloud they go on the user's storage and count against their plan
    const pathMap = {}
    const plan = planFor(req.userPlan)
    const quota = isR2Enabled() && storage.query ? { used: await storageUsedBytes(storage, req.userId) } : null
    const storedKeys = []
    let addedBytes = 0
    for (const asset of assetFiles) {
      const filename = path.basename(asset.path)
      if (quota && plan.storageBytes && quota.used + addedBytes + (asset.size || 0) > plan.storageBytes) {
        await Promise.all([
          deleteManyFromR2(storedKeys).catch(e => console.error('Fork assets not deleted:', e.message)),
          storedKeys.length && storage.query('DELETE FROM uploads WHERE storage_key = ANY($1)', [storedKeys]),
        ])
        return res.status(413).json({ error: `Its files don't fit in your storage (${Math.round(plan.storageBytes / (1024 * 1024))} MB on the ${plan.name} plan).` })
      }
      if (quota && plan.maxFileBytes && (asset.size || 0) > plan.maxFileBytes) continue
      try {
        const blobRes = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/git/blobs/${asset.sha}`,
          { headers: { ...headers, Accept: 'application/vnd.github.v3+json' } }
        )
        if (!blobRes.ok) continue
        const blob = await blobRes.json()
        const buffer = Buffer.from(blob.content, 'base64')

        if (isR2Enabled()) {
          const newFilename = `${uuidv4()}${path.extname(filename)}`
          const contentType = {
            '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
            '.gif': 'image/gif', '.svg': 'image/svg+xml', '.webp': 'image/webp',
            '.mp4': 'video/mp4', '.webm': 'video/webm', '.pdf': 'application/pdf',
          }[path.extname(filename).toLowerCase()] || 'application/octet-stream'
          const storageKey = `uploads/${newFilename}`
          await putBufferToR2(storageKey, buffer, contentType)
          await storage.query(
            'INSERT INTO uploads (filename, storage_key, content_type, size_bytes, presentation_id, user_id) VALUES ($1, $2, $3, $4, $5, $6)',
            [newFilename, storageKey, contentType, buffer.length, null, req.userId]
          )
          storedKeys.push(storageKey)
          addedBytes += buffer.length
          pathMap[`./assets/${filename}`] = `/uploads/${newFilename}`
        } else {
          const destDir = path.join(UPLOADS_DIR, 'forked')
          fs.ensureDirSync(destDir)
          const newFilename = `${uuidv4()}${path.extname(filename)}`
          fs.writeFileSync(path.join(destDir, newFilename), buffer)
          pathMap[`./assets/${filename}`] = `/uploads/forked/${newFilename}`
        }
      } catch (e) { console.error(`Fork asset download failed for ${asset.path}:`, e.message) }
    }

    // Rewrite asset paths in the presentation data
    const rewrite = (str) => {
      let result = str
      for (const [oldPath, newPath] of Object.entries(pathMap)) {
        result = result.split(oldPath).join(newPath)
      }
      return result
    }
    const presStr = rewrite(JSON.stringify(presData))
    const forkedPres = JSON.parse(presStr)

    // Clean up and create as a new presentation
    delete forkedPres.id
    delete forkedPres.createdAt
    delete forkedPres.updatedAt
    delete forkedPres.expiresAt
    forkedPres.title = (forkedPres.title || 'Untitled') + ' (fork)'
    // New slide and element ids, with links and show/hide following them
    forkedPres.slides = renewSlideIds(forkedPres.slides, uuidv4)

    const created = await storage.createPresentation(forkedPres, req.userId)
    // Its files go with it when it's deleted
    if (storedKeys.length) await storage.query('UPDATE uploads SET presentation_id = $1 WHERE storage_key = ANY($2)', [created.id, storedKeys])

    res.json({
      ...created,
      forkedFrom: { owner, repo, folder, branch },
      assetsImported: Object.keys(pathMap).length,
    })
  } catch (err) {
    res.status(500).json({ error: safeErrorMessage(err) })
  }
})

// ---- Plugin API (authenticated routes) ----

if (IS_CLOUD) {
  // Only listed community plugins are installed; the others load for everyone
  app.post('/api/plugins/:slug/install', requireValidSlug(), requireUser, async (req, res) => {
    try {
      const plugin = await storage.getPlugin(req.params.slug)
      if (!plugin || !plugin.community || !plugin.published) return res.status(404).json({ error: 'Plugin not found' })
      await storage.installPlugin(plugin.id, req.userId)
      res.json({ ok: true })
    } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
  })

  app.delete('/api/plugins/:slug/install', requireValidSlug(), requireUser, async (req, res) => {
    try {
      const plugin = await storage.getPlugin(req.params.slug)
      if (!plugin) return res.status(404).json({ error: 'Plugin not found' })
      await storage.uninstallPlugin(plugin.id, req.userId)
      res.json({ ok: true })
    } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
  })

  app.get('/api/me/plugins', requireUser, async (req, res) => {
    try {
      const plugins = await storage.getInstalledPlugins(req.userId)
      res.json(plugins)
    } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
  })

  // ---- Community plugins: imported from a GitHub repo's tag
  // (services/plugin-import.js), stored and reviewed
  // (services/community-plugins.js) ----

  const importRefused = (res, err) => (err.importError
    ? res.status(err.status).json({ error: err.message, ...(err.problems && { problems: err.problems }) })
    : res.status(500).json({ error: safeErrorMessage(err) }))
  const communityReady = async res => {
    if (await communityPlugins.hasTables(storage)) return true
    res.status(503).json({ error: 'Community plugins need migration 021 on this server’s database' })
    return false
  }

  // A repo's details and its version tags, each with its status here if
  // it's been imported
  app.post('/api/plugin-repos/lookup', requireUser, pluginImportLimiter, async (req, res) => {
    try {
      if (!(await communityReady(res))) return
      const repo = await pluginImport.lookupRepo(req.body?.url)
      const imported = await communityPlugins.importedVersions(storage, repo.owner, repo.repo)
      res.json({ ...repo, tags: repo.tags.slice(0, 30).map(t => ({ name: t.name, version: t.version, status: imported[t.version] || null })) })
    } catch (err) { importRefused(res, err) }
  })

  // Imports a repo's tag as a version waiting for review
  app.post('/api/plugin-repos/import', requireUser, pluginImportLimiter, async (req, res) => {
    try {
      if (!(await communityReady(res))) return
      const { url, tag } = req.body || {}
      if (typeof tag !== 'string' || !tag) return res.status(400).json({ error: 'Choose a version tag to import' })
      const fetched = await pluginImport.fetchVersion(url, tag)
      const reservedTypes = folderPluginTypes([bundledPluginsDir, userPluginsDir])
      res.status(201).json(await communityPlugins.saveVersion(storage, fetched, { submittedBy: req.userId, reservedTypes }))
    } catch (err) { importRefused(res, err) }
  })

  app.get('/api/me/plugin-submissions', requireUser, async (req, res) => {
    try {
      if (!(await communityPlugins.hasTables(storage))) return res.json([])
      res.json(await communityPlugins.submissions(storage, req.userId))
    } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
  })

  // Admins: the versions to review, and their decisions
  const REVIEW_STATUSES = ['pending', 'approved', 'rejected', 'revoked', 'all']
  app.get('/api/admin/plugin-versions', async (req, res) => {
    if (!isAdmin(req)) return res.status(404).json({ error: 'Not found' })
    try {
      if (!(await communityReady(res))) return
      const status = REVIEW_STATUSES.includes(req.query.status) ? req.query.status : 'pending'
      res.json(await communityPlugins.versionsForReview(storage, { status: status === 'all' ? null : status }))
    } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
  })

  const REVIEW_PAST = { approve: 'approved', reject: 'rejected', revoke: 'revoked' }
  app.post('/api/admin/plugin-versions/:id/:action', requireValidId(), async (req, res) => {
    const { id, action } = req.params
    if (!isAdmin(req) || !REVIEW_PAST[action]) return res.status(404).json({ error: 'Not found' })
    try {
      if (!(await communityReady(res))) return
      const before = await communityPlugins.getVersion(storage, id)
      if (!before) return res.status(404).json({ error: 'Version not found' })
      const after = await communityPlugins.reviewVersion(storage, id, action, { note: req.body?.note, reviewerId: req.userId })
      if (!after) return res.status(409).json({ error: `A version that’s ${before.status} can’t be ${REVIEW_PAST[action]}` })
      res.json(after)
    } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
  })

  // Each night at 03:30, server time, the listed plugins' repos are checked
  // for new version tags, imported for review (services/plugin-tag-check.js).
  // Only on a production server, so tests and local runs leave GitHub alone.
  const NIGHTLY_PLUGIN_CHECK = process.env.NODE_ENV === 'production' && process.env.PLUGIN_TAG_CHECK !== 'off'
  const checkPluginTags = () => pluginTagCheck.checkPluginTags(storage, { reservedTypes: folderPluginTypes([bundledPluginsDir, userPluginsDir]) })
  if (NIGHTLY_PLUGIN_CHECK) pluginTagCheck.scheduleNightly(checkPluginTags)

  // Admins: how many versions wait for review and what the last check
  // found, and that check, now
  app.get('/api/admin/plugin-versions/summary', async (req, res) => {
    if (!isAdmin(req)) return res.status(404).json({ error: 'Not found' })
    try {
      res.json({ pending: await communityPlugins.pendingCount(storage), lastCheck: pluginTagCheck.lastCheck(), checking: pluginTagCheck.checkRunning(), nightly: NIGHTLY_PLUGIN_CHECK })
    } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
  })
  app.post('/api/admin/plugin-versions/check', async (req, res) => {
    if (!isAdmin(req)) return res.status(404).json({ error: 'Not found' })
    try {
      if (!(await communityReady(res))) return
      res.json(await checkPluginTags())
    } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
  })
}


app.get('/api/presentations/:id/plugins', requireValidId(), deckAccess(), async (req, res) => {
  try {
    const pres = await storage.getPresentation(req.params.id, req.deck.ownerId)
    if (!pres) return res.status(404).json({ error: 'Not found' })
    const plugins = await storage.getPresentationPlugins(req.params.id)
    res.json(plugins)
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

app.post('/api/presentations/:id/plugins', requireValidId(), deckAccess(), canEdit, async (req, res) => {
  try {
    const pres = await storage.getPresentation(req.params.id, req.deck.ownerId)
    if (!pres) return res.status(404).json({ error: 'Not found' })
    const { pluginId, config } = req.body
    await storage.enablePluginForPresentation(req.params.id, pluginId, config)
    res.json({ ok: true })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

app.delete('/api/presentations/:id/plugins/:pluginId', requireValidId(), deckAccess(), canEdit, async (req, res) => {
  try {
    const pres = await storage.getPresentation(req.params.id, req.deck.ownerId)
    if (!pres) return res.status(404).json({ error: 'Not found' })
    await storage.disablePluginForPresentation(req.params.id, req.params.pluginId)
    res.json({ ok: true })
  } catch (err) { res.status(500).json({ error: safeErrorMessage(err) }) }
})

// In production, serve client build with SPA fallback
if (process.env.NODE_ENV === 'production') {
  // Support both Docker layout (../client/dist) and Electron layout (resourcesPath/client/dist)
  let clientDist = path.join(__dirname, '..', 'client', 'dist')
  if (!fs.existsSync(clientDist) && process.resourcesPath) {
    clientDist = path.join(process.resourcesPath, 'client', 'dist')
  }
  if (fs.existsSync(clientDist)) {
    app.use('/vendor', vendorFiles(path.join(clientDist, 'vendor')))
    // The app's page, with the head tags for where it opens
    // Who signs people in, for the client's auth adapter (client/src/auth):
    // read at runtime, so switching AUTH_PROVIDER is a restart, not a rebuild
    const signIn = AUTH_PROVIDER === 'better-auth' ? require('./auth').signInOptions() : null
    const authMeta = signIn
      ? `<meta name="parallax-auth" content="better-auth" data-providers="${signIn.providers.join(',')}"${signIn.email ? ' data-email="on"' : ''}${signIn.turnstileSiteKey ? ` data-turnstile="${signIn.turnstileSiteKey.replace(/[^\w-]/g, '')}"` : ''} />`
      : AUTH_PROVIDER ? `<meta name="parallax-auth" content="${AUTH_PROVIDER}" />` : ''
    const indexTemplate = fs.readFileSync(path.join(clientDist, 'index.html'), 'utf8').replace('</head>', `${authMeta}</head>`)
    const sendApp = (req, res) => {
      res.type('html').send(sitePages.appHtml(indexTemplate, { origin: siteOrigin(req), path: req.path, index: SEARCH_INDEXING }))
    }
    app.get(['/', '/index.html'], sendApp)
    // A language's landing page without its slash goes to the one with it
    app.get(/^\/[a-z]{2}$/, (req, res, next) => (sitePages.landingLocale(`${req.path}/`) ? res.redirect(301, `${req.path}/`) : next()))
    app.use(express.static(clientDist, { index: false }))
    app.get('*', sendApp)
  }
}

// Global error handler — prevents stack traces and internal paths from leaking
app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err.message)
  res.status(err.status || 500).json({ error: safeErrorMessage(err), requestId: req.requestId })
})

// When required as a module (Electron), export startServer. Otherwise start directly.
async function startServer(port) {
  const p = port || PORT
  // Until they load, the built-in plans apply
  if (IS_CLOUD) {
    try { await loadPlans(storage) } catch (err) { console.error('Could not load plans:', err.message) }
  }
  // Live datasets due a fetch, every minute; only a running server fetches,
  // not one a test starts
  if (LIVE_DATASETS) live.startRefreshLoop(storage, { localDir: DATA_DIR })
  return new Promise((resolve) => {
    const host = listenHost()
    const server = app.listen(p, host, () => {
      console.log(`Server running on http://localhost:${p}${host === '127.0.0.1' ? ' (this computer only)' : ` (listening on ${host})`}`)
      resolve(server)
    })
    attachLiveEditing(server)
  })
}

// Serves live editing's WebSocket on an HTTP server: in the cloud version,
// and in the desktop app for its copies of cloud presentations
function attachLiveEditing(server) {
  collab?.attach(server)
  localCollab?.attach(server)
}

// Periodic cleanup. (Presentations no longer expire: past a plan's limit
// they're read-only, services/deck-locks.js.)
if (IS_CLOUD) {
  // Guest sessions: closed tabs (after a short grace period) and idle
  // sessions. Skipped while none exist, so the database can go idle.
  let sweepingGuests = false
  setInterval(async () => {
    if (sweepingGuests || !guestSessionsMayExist()) return
    sweepingGuests = true
    try {
      const deleted = await sweepGuestSessions(storage)
      if (deleted > 0) console.log(`Cleanup: deleted ${deleted} guest sessions`)
    } catch (err) {
      console.error('Guest cleanup error:', err.message)
    } finally {
      sweepingGuests = false
    }
  }, 60 * 1000)

  // Live sessions nobody is presenting, and old ones with their votes
  setInterval(() => {
    presenting.sweep().then(n => { if (n) console.log(`Cleanup: deleted ${n} old live sessions`) })
      .catch(err => console.error('Live session sweep error:', err.message))
  }, 60 * 60 * 1000)

  // Accounts whose deletion date has passed (services/account-deletion.js)
  let sweepingAccounts = false
  setInterval(async () => {
    if (sweepingAccounts || !storage.query) return
    sweepingAccounts = true
    try {
      const deleted = await accountDeletion.sweepDeletions(storage, {
        clerkClient, onDeleted: user => provisionCache.delete(user.auth_id), forgetMarketing: marketing.forget,
      })
      if (deleted > 0) console.log(`Cleanup: deleted ${deleted} accounts`)
    } catch (err) {
      console.error('Account deletion sweep error:', err.message)
    } finally {
      sweepingAccounts = false
    }
  }, 60 * 60 * 1000)

  // News-email choices waiting to be copied to Resend (services/marketing.js)
  setInterval(async () => {
    if (!storage.query || !marketing.syncEnabled()) return
    try {
      const n = await marketing.syncPending(storage)
      if (n) console.log(`Marketing: copied ${n} email choice(s) to Resend`)
    } catch (err) {
      console.error('Marketing sync error:', err.message)
    }
  }, 10 * 60 * 1000)

  // Reward Pro that has ended goes back to Free (services/invite-rewards.js)
  setInterval(async () => {
    if (!storage.query) return
    try {
      const ended = await inviteRewards.expireRewards(storage)
      ended.forEach(authId => provisionCache.delete(authId))
      if (ended.length) console.log(`Cleanup: ${ended.length} invite-reward Pro plans ended`)
    } catch (err) {
      console.error('Invite reward sweep error:', err.message)
    }
  }, 60 * 60 * 1000)

  // Container CPU and memory for the admin dashboard
  startSystemSampling()
}

if (require.main === module) {
  startServer()
}

module.exports = { app, startServer, attachLiveEditing }
