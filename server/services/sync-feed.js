// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// What the desktop app reads to keep an offline copy of a person's
// presentations (level 1 of offline sync: a read-only mirror), in the cloud
// version. The app signs in with OAuth as an app of its own
// (electron/cloud-sync.js, server/mcp/oauth.js), which ai_tokens records as
// kind = 'device'; every request sends that access token as a Bearer header.
//
//   GET /api/sync/manifest                 every presentation the copy holds,
//                                          each with a stamp that changes when
//                                          its content or its data does
//   GET /api/sync/decks/:id                one presentation: the deck as saved,
//                                          the data its slides read, its
//                                          plugin elements' pages, and the
//                                          files it points at
//   GET /api/sync/decks/:id/files/<path>   one of those files
//   POST /api/sync/sign-out                the app signing out
//
// The copy holds the presentations a person owns (not a team's) and those
// shared with them. The app asks for the manifest on launch, every few
// minutes and when asked, and fetches only what changed; a presentation gone
// from the manifest (deleted, unshared) leaves the copy. A device signed out
// in account settings gets 401 with signedOut, and stops.

const crypto = require('crypto')
const express = require('express')
const { revokeToken: revokeDevice } = require('./ai-tokens')
const fs = require('fs')

// The files a deck points at: /uploads/<path> anywhere in it (pictures,
// videos, fonts in its stylesheet, files its embeds load)
const UPLOAD_REF = /\/uploads\/([A-Za-z0-9][A-Za-z0-9._\-/]*[A-Za-z0-9])/g
function uploadRefs(deck) {
  const refs = new Set()
  const text = JSON.stringify(deck)
  for (const m of text.matchAll(UPLOAD_REF)) {
    const name = m[1]
    if (!name.split('/').includes('..') && name.length <= 300) refs.add(name)
  }
  return refs
}

// The presentations a person's copy holds: their own (outside teams) and
// those shared with them, unexpired, with a stamp from the deck's last
// change and its linked datasets' versions (a live dataset's new version
// changes what its graphs show)
const MANIFEST_SQL = `
  SELECT p.id, p.title, p.updated_at AS "updatedAt",
         CASE WHEN p.user_id = $1 THEN 'owner' ELSE 'editor' END AS role,
         (SELECT string_agg(pd.dataset_id::text || ':' || COALESCE(pd.pinned_version_id::text, d.current_version_id::text, '') || ':' || d.updated_at::text, ',' ORDER BY pd.dataset_id)
            FROM presentation_datasets pd JOIN datasets d ON d.id = pd.dataset_id
           WHERE pd.presentation_id = p.id) AS "dataStamp"
    FROM presentations p
   WHERE p.is_template = false
     AND (p.expires_at IS NULL OR p.expires_at > NOW())
     AND ((p.user_id = $1 AND p.team_id IS NULL)
          OR EXISTS (SELECT 1 FROM presentation_collaborators c WHERE c.presentation_id = p.id AND c.user_id = $1))
   ORDER BY p.updated_at DESC`

const stampOf = row => crypto.createHash('sha256')
  .update(`${new Date(row.updatedAt).toISOString()}|${row.dataStamp || ''}`).digest('hex').slice(0, 24)

async function manifest(storage, userId) {
  const { rows: [user] } = await storage.query('SELECT id, email, name FROM users WHERE id = $1', [userId])
  const { rows } = await storage.query(MANIFEST_SQL, [userId])
  return {
    account: { id: user.id, email: user.email, name: user.name || '' },
    decks: rows.map(r => ({ id: r.id, title: r.title || 'Untitled', updatedAt: r.updatedAt, role: r.role, stamp: stampOf(r) })),
  }
}

// The /api/sync routes. getOAuth(): server/mcp/oauth.js's checker, whose
// account() knows a desktop app's token (null when apps can't sign in);
// presentationAccess(storage, id, userId): services/collaboration.js;
// deckData(deck, ownerId) and pluginSandboxes(deck): index.js's, as a deck
// page is built; openFile(row): { stream, size } for an uploads row, or null;
// localFile(path): an /uploads path on this server's disk, or null.
function createSyncRoutes({ storage, getOAuth, presentationAccess, deckData, pluginSandboxes, openFile, localFile, limiter }) {
  const router = express.Router()
  if (limiter) router.use(limiter)
  router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next() })

  // The device the Bearer token signs in as
  router.use(async (req, res, next) => {
    const oauth = getOAuth()
    if (!oauth?.enabled || !storage.query) return res.status(404).json({ error: 'Not found' })
    const token = /^Bearer\s+(\S+)\s*$/i.exec(req.get('authorization') || '')?.[1]
    try {
      const account = token ? await oauth.account(token) : null
      if (!account || account.off) {
        return res.status(401).json({ error: 'Signed out: sign in to Parallax again from the desktop app.', signedOut: true })
      }
      if (!account.device) return res.status(403).json({ error: 'Only the Parallax desktop app reads this.' })
      req.device = account
      next()
    } catch (err) {
      next(err)
    }
  })

  // The desktop app signing out: it leaves account settings, as if signed
  // out there
  router.post('/sign-out', async (req, res, next) => {
    try {
      await revokeDevice(storage, req.device.userId, req.device.id)
      getOAuth()?.forget?.()
      res.json({ success: true })
    } catch (err) {
      next(err)
    }
  })

  router.get('/manifest', async (req, res, next) => {
    try {
      const body = await manifest(storage, req.device.userId)
      const etag = `"${crypto.createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 32)}"`
      res.set('ETag', etag)
      if (req.get('if-none-match') === etag) return res.status(304).end()
      res.json(body)
    } catch (err) {
      next(err)
    }
  })

  // The deck, if the device's person can open it and the copy holds it:
  // { deck, access }
  async function heldDeck(req, res) {
    const id = req.params.id
    if (!/^[0-9a-f-]{36}$/i.test(id)) { res.status(404).json({ error: 'Not found' }); return null }
    const access = await presentationAccess(storage, id, req.device.userId)
    if (!access) { res.status(404).json({ error: 'Not found' }); return null }
    const deck = await storage.getPresentation(id, access.ownerId)
    if (!deck) { res.status(404).json({ error: 'Not found' }); return null }
    return { deck, access }
  }

  router.get('/decks/:id', async (req, res, next) => {
    try {
      const held = await heldDeck(req, res)
      if (!held) return
      const { deck, access } = held
      // Its plugin elements' pages, as the deck page would get them
      const sandbox = await pluginSandboxes(deck)
      const plugins = {}
      for (const slide of deck.slides || []) {
        for (const el of slide?.elements || []) {
          if (!el?.pluginId) continue
          const key = `${el.pluginId}@${el.pluginVersion || ''}`
          if (key in plugins) continue
          const page = sandbox(el)
          if (typeof page === 'string') plugins[key] = page
        }
      }
      const refs = [...uploadRefs(deck)]
      const { rows } = refs.length
        ? await storage.query('SELECT DISTINCT ON (filename) filename, file_hash AS sha256, size_bytes AS size FROM uploads WHERE filename = ANY($1::text[])', [refs])
        : { rows: [] }
      const known = new Map(rows.map(r => [r.filename, r]))
      const files = refs.map(name => {
        const r = known.get(name)
        return { name, sha256: r?.sha256 || null, size: r?.size != null ? Number(r.size) : null }
      })
      res.json({
        deck, role: access.role, deckData: (await deckData(deck, access.ownerId)) || null, plugins, files,
      })
    } catch (err) {
      next(err)
    }
  })

  router.get('/decks/:id/files/*', async (req, res, next) => {
    try {
      const name = String(req.params[0] || '')
      const held = await heldDeck(req, res)
      if (!held) return
      // Only a file the deck points at
      if (!uploadRefs(held.deck).has(name)) return res.status(404).json({ error: 'Not found' })
      const { rows: [row] } = await storage.query(
        'SELECT filename, storage_key AS "storageKey", content_type AS "contentType" FROM uploads WHERE filename = $1 LIMIT 1', [name])
      const opened = row ? await openFile(row) : null
      if (opened) {
        if (opened.size) res.set('Content-Length', String(opened.size))
        res.type('application/octet-stream')
        opened.stream.on('error', err => res.destroy(err))
        return opened.stream.pipe(res)
      }
      // Files on this server's disk that have no row (uploaded fonts)
      const onDisk = localFile(name)
      if (onDisk && fs.existsSync(onDisk) && fs.statSync(onDisk).isFile()) {
        res.type('application/octet-stream')
        return fs.createReadStream(onDisk).pipe(res)
      }
      res.status(404).json({ error: 'Not found' })
    } catch (err) {
      next(err)
    }
  })

  router.use((err, req, res, next) => {
    console.error('Sync request failed:', err.message)
    if (!res.headersSent) res.status(500).json({ error: 'Something went wrong' })
    else res.end()
  })
  return router
}

// Edits from the desktop app's copy (services/collab.js, level 2): before the
// first after a quiet spell of DEVICE_GAP_MS, a version of the presentation
// as it is here, named for the computer, so a whole offline session undoes in
// one restore. Each device keeps its latest KEEP_DEVICE_VERSIONS of those per
// presentation. Returns the version's name, or null when none was saved.
const DEVICE_GAP_MS = 10 * 60 * 1000
const KEEP_DEVICE_VERSIONS = 5
async function deviceEditVersion(storage, { presentationId, ownerId, device }, { gap = DEVICE_GAP_MS } = {}) {
  const { rows } = await storage.query(
    `WITH prev AS (SELECT last_edit_at FROM ai_token_edits WHERE token_id = $1 AND presentation_id = $2 FOR UPDATE),
          next AS (INSERT INTO ai_token_edits (token_id, presentation_id, last_edit_at) VALUES ($1, $2, NOW())
                   ON CONFLICT (token_id, presentation_id) DO UPDATE SET last_edit_at = NOW())
     SELECT (SELECT last_edit_at FROM prev) AS prev`,
    [device.id, presentationId])
  const prev = rows[0]?.prev
  if (prev && Date.now() - new Date(prev).getTime() < gap) return null
  const name = `Before edits from ${device.name || 'the desktop app'}`
  const saved = await storage.createSnapshot(presentationId, name, ownerId, { aiTokenId: device.id })
  await storage.query(
    `DELETE FROM snapshots WHERE id IN (
       SELECT id FROM snapshots WHERE presentation_id = $1 AND ai_token_id = $2 ORDER BY created_at DESC OFFSET $3)`,
    [presentationId, device.id, KEEP_DEVICE_VERSIONS])
  return saved ? name : null
}

module.exports = { createSyncRoutes, uploadRefs, manifest, stampOf, deviceEditVersion, DEVICE_GAP_MS }
