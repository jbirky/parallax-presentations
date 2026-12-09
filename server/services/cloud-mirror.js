// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The desktop app's offline copy of a Parallax account, as the app's own
// server shows it (self-hosted mode, when SLIDES_CLOUD_DIR names the copy's
// folder). electron/cloud-sync.js keeps the folder in step with the site and
// hands its controls over with setBridge; this reads the folder, so a
// presentation in it opens and presents with no network.
//
//   GET  /api/cloud                     signed in or not, the last sync, and the
//                                       presentations the copy holds
//   POST /api/cloud/sign-in             opens the browser to sign in (answers at
//                                       once; GET /api/cloud says how it went)
//   POST /api/cloud/sign-out            signs out and removes the copy
//   POST /api/cloud/sync                syncs now
//   GET  /api/cloud/decks/:id/present   the presentation's page, built here
//   POST /api/cloud/decks/:id/save-as-new
//                                       a presentation the site refused (deleted
//                                       or unshared there while edited here),
//                                       saved as a new presentation of this app's
//                                       own, with the edits made here and its
//                                       files; the copy then goes
//   /uploads/<path>                     a file the copy holds, for a path no
//                                       local presentation has (uploadsFallback)

const crypto = require('crypto')
const fs = require('fs')
const path = require('path')
const express = require('express')
const { META_KEYS, withIds, writeDeck, readDeck: readDocDeck } = require('./deck-doc')

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const SHA256 = /^[0-9a-f]{64}$/

// The app's controls: { status(), signIn(), signOut(), sync(), replicas },
// from electron/cloud-sync.js; none outside the desktop app
let bridge = null
function setBridge(b) { bridge = b }

const readJson = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return null } }

// The copy's state: what the app says, else what its folder last recorded
function stateOf(dir) {
  if (bridge) return bridge.status()
  const s = readJson(path.join(dir, 'state.json')) || {}
  return { signedIn: !!s.signedIn, account: s.account || null, lastSync: s.lastSync || null, offline: !!s.offline, problem: s.problem || null, syncing: false }
}
// The folder of the account whose copy it is, or null
function accountDir(dir) {
  const id = stateOf(dir).account?.id || (readJson(path.join(dir, 'state.json')) || {}).account?.id
  return id && UUID.test(id) ? path.join(dir, id) : null
}

// The presentations the copy holds, the most recently changed first
function listDecks(dir) {
  const root = accountDir(dir)
  if (!root) return []
  const decksDir = path.join(root, 'decks')
  let ids = []
  try { ids = fs.readdirSync(decksDir).filter(id => UUID.test(id)) } catch { return [] }
  const replicas = replicasOf()
  // Files added here that the site refused (storage full, say): per deck,
  // how many, and the reason of the first
  const refusedFiles = {}
  for (const [name, entry] of Object.entries(readJson(path.join(root, 'uploads.json')) || {})) {
    if (entry?.status !== 'refused') continue
    const deckId = name.split('/')[0]
    const r = refusedFiles[deckId] || (refusedFiles[deckId] = { count: 0, code: entry.code || null })
    r.count++
  }
  const has = id => { try { return !!replicas?.exists(id) } catch { return false } }
  const unsent = id => { try { return !!replicas?.editedSince(id) } catch { return false } }
  return ids.map(id => readJson(path.join(decksDir, id, 'meta.json')))
    .filter(m => m && UUID.test(m.id))
    .map(m => ({
      id: m.id, title: m.title, role: m.role, updatedAt: m.updatedAt, slideCount: m.slideCount || 0, filesMissing: (m.notKept || []).length,
      // Level 2: whether it opens in the editor here, and has changes made
      // here that haven't reached the account yet
      editable: has(m.id) && !m.refused && (m.role === 'owner' || m.role === 'editor'),
      refused: !!m.refused,
      unsent: unsent(m.id),
      filesNotSent: refusedFiles[m.id]?.count || 0,
      filesNotSentWhy: refusedFiles[m.id]?.code || null,
    }))
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
}

// A presentation in the copy: { deck, deckData, plugins }, or null
function readDeck(dir, id) {
  const root = accountDir(dir)
  if (!root || !UUID.test(id)) return null
  const here = path.join(root, 'decks', id)
  if (!fs.existsSync(path.join(here, 'meta.json'))) return null
  // The replica's deck (level 2), with the edits made here, else the deck as
  // the site last gave it
  let deck = null
  try { deck = bridge?.replicas?.deck(id) || null } catch (err) { console.error(`Offline copy: reading ${id}'s replica failed:`, err.message) }
  deck = deck || readJson(path.join(here, 'deck.json'))
  if (!deck) return null
  const data = readJson(path.join(here, 'data.json')) || {}
  return { deck, deckData: data.deckData || undefined, plugins: data.plugins || {} }
}

// The file the copy holds for an /uploads path, or null
function uploadFile(dir, urlPath) {
  const root = accountDir(dir)
  if (!root) return null
  const index = readJson(path.join(root, 'files.json')) || {}
  const sha = Object.prototype.hasOwnProperty.call(index, urlPath) ? index[urlPath] : null
  if (!sha || !SHA256.test(sha)) return null
  const file = path.join(root, 'blobs', sha)
  return fs.existsSync(file) ? file : null
}

// Saves presentation `id`, which the site refused, as a new presentation of
// this app's own: createLocal(deck) makes it (index.js's storage), and the
// files it uses are copied into uploadsDir, where this app keeps its own, so
// they stay once the copy is gone. Then the copy and its replica go. Resolves
// to the new presentation, or throws an Error with a status.
async function saveAsNew(dir, id, { createLocal, uploadsDir }) {
  const fail = (status, message) => Object.assign(new Error(message), { status })
  const info = deckInfo(dir, id)
  if (!info) throw fail(404, 'Not found')
  if (!info.refused) throw fail(409, 'This presentation is still in your account')
  const replicas = replicasOf()
  if (replicas?.isConnected?.(id)) throw fail(409, 'Close this presentation in the editor first')
  const held = readDeck(dir, id)
  if (!held) throw fail(404, 'Not found')
  const root = accountDir(dir)
  const here = path.join(root, 'decks', id)
  const meta = readJson(path.join(here, 'meta.json')) || {}
  // Its files: /uploads paths, kept by their SHA-256 in the copy's blobs
  const base = path.resolve(uploadsDir)
  for (const [urlPath, sha] of Object.entries(meta.files || {})) {
    if (!SHA256.test(String(sha))) continue
    const to = path.resolve(base, urlPath)
    if (!to.startsWith(base + path.sep) || fs.existsSync(to)) continue
    const from = path.join(root, 'blobs', sha)
    if (!fs.existsSync(from)) continue
    fs.mkdirSync(path.dirname(to), { recursive: true })
    fs.copyFileSync(from, to)
  }
  const { id: _, cloudCopy, createdAt, updatedAt, version, ...deck } = held.deck
  const created = await createLocal({ ...deck, title: deck.title || info.title || 'Untitled' })
  // The copy is done with: nothing of it is waiting for the site any more.
  // (A replica the editor still holds open stays, with its folder, until the
  // next sync finds it gone.)
  let removed = true
  try { removed = replicas ? replicas.remove(id) !== false : true } catch { removed = false }
  if (removed) fs.rmSync(here, { recursive: true, force: true })
  return created
}

// dir: the copy's folder; render(deck, { deckData, pluginSandbox }, req):
// the page's HTML, as index.js builds a deck's page; sendDeckPage(res, html);
// localPlugin(el): a plugin's page from this app's folders; createLocal(deck)
// and uploadsDir: where Save as a new presentation puts it and its files
function createCloudMirrorRoutes({ dir, render, sendDeckPage, localPlugin = () => null, createLocal = null, uploadsDir = null }) {
  const router = express.Router()

  // The dashboard's whole view: every answer below gives it, so the page can
  // take any of them in place of GET /api/cloud
  const view = status => ({ ...stateOf(dir), ...(status || {}), controls: !!bridge, decks: listDecks(dir) })

  router.get('/', (req, res) => {
    res.set('Cache-Control', 'no-store')
    res.json(view())
  })

  const control = action => async (req, res) => {
    if (!bridge) return res.status(404).json({ error: 'Not found' })
    try {
      if (action === 'signOut') return res.json(view(await bridge.signOut()))
      // These run on, and the dashboard follows them through GET /api/cloud
      bridge[action]().catch(err => console.error(`Offline copy: ${action} failed:`, err.message))
      res.status(202).json(view(bridge.status()))
    } catch (err) {
      res.status(500).json({ error: err.message })
    }
  }
  router.post('/sign-in', control('signIn'))
  router.post('/sign-out', control('signOut'))
  router.post('/sync', control('sync'))

  router.post('/decks/:id/save-as-new', async (req, res) => {
    if (!createLocal || !uploadsDir) return res.status(404).json({ error: 'Not found' })
    try {
      const created = await saveAsNew(dir, req.params.id, { createLocal, uploadsDir })
      res.status(201).json({ id: created.id, title: created.title, ...view() })
    } catch (err) {
      if (!err.status) console.error('Offline copy: saving as a new presentation failed:', err.message)
      res.status(err.status || 500).json({ error: err.status ? err.message : 'The presentation couldn’t be saved' })
    }
  })

  router.get('/decks/:id/present', async (req, res) => {
    const held = readDeck(dir, req.params.id)
    if (!held) return res.status(404).json({ error: 'Not found' })
    try {
      const pluginSandbox = el => {
        if (!el?.pluginId) return null
        const key = `${el.pluginId}@${el.pluginVersion || ''}`
        return Object.prototype.hasOwnProperty.call(held.plugins, key) ? held.plugins[key] : localPlugin(el)
      }
      sendDeckPage(res, await render(held.deck, { deckData: held.deckData, pluginSandbox }, req))
    } catch (err) {
      console.error('Offline copy: building a page failed:', err.message)
      res.status(500).json({ error: 'The presentation couldn’t be built' })
    }
  })

  return router
}

// --- Editing a copy (level 2) ---
// The app's server opens a presentation the copy holds as it opens its own,
// under the same id (index.js reads and saves through these when its own
// storage doesn't have the id), and edits it live over services/local-collab.js.

const NOT_SAVED = new Set([...META_KEYS, 'cloudCopy'])

// What the copy says of presentation `id`: { title, role, refused,
// updatedAt }, or null when it doesn't hold it
function deckInfo(dir, id) {
  const root = accountDir(dir)
  if (!root || !UUID.test(id)) return null
  const meta = readJson(path.join(root, 'decks', id, 'meta.json'))
  return meta ? { title: meta.title, role: meta.role, refused: !!meta.refused, updatedAt: meta.updatedAt } : null
}

const replicasOf = () => bridge?.replicas || null
// The editor has opened a presentation the copy holds, or closed it: the
// app keeps it connected to the site meanwhile (electron/cloud-sync.js)
const openLive = id => bridge?.openLive?.(id)
// A file was added to a presentation the copy holds: the app sends it on
const uploaded = (id, file) => bridge?.uploaded?.(id, file)
const closeLive = id => bridge?.closeLive?.(id)

// A presentation the copy holds, as the editor opens one, read from its
// replica: with cloudCopy { role, refused }, which tells the editor to edit
// it live here. Null when the copy doesn't hold it, or has no replica of it
// yet (it hasn't synced since level 2).
function replicaPresentation(dir, id) {
  const info = deckInfo(dir, id)
  const replicas = replicasOf()
  if (!info || !replicas?.exists(id)) return null
  const deck = replicas.deck(id)
  if (!deck) return null
  return { ...deck, id, title: deck.title || info.title, createdAt: info.updatedAt, updatedAt: info.updatedAt, cloudCopy: { role: info.role, refused: info.refused } }
}

// Saves a presentation the copy holds (a save from the editor before it
// connected live, a restored version) into its replica, field by field as a
// save always does. Returns the presentation, or null.
function saveReplicaPresentation(dir, id, data) {
  const info = deckInfo(dir, id)
  const replicas = replicasOf()
  if (!info || info.refused || !replicas?.exists(id)) return null
  const held = replicas.acquire(id)
  try {
    const current = readDocDeck(held.doc)
    const next = { ...current }
    for (const [key, value] of Object.entries(data || {})) if (!NOT_SAVED.has(key)) next[key] = value
    writeDeck(held.doc, current, withIds(next, () => crypto.randomUUID()))
  } finally {
    held.release()
  }
  return replicaPresentation(dir, id)
}

// For /uploads, after this app's own files: a file the copy holds
function uploadsFallback(dir, setHeaders) {
  return (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next()
    let urlPath
    try { urlPath = decodeURIComponent(req.path.replace(/^\//, '')) } catch { return next() }
    const file = uploadFile(dir, urlPath)
    if (!file) return next()
    setHeaders?.(res, urlPath)
    res.sendFile(file, { headers: { 'Cache-Control': 'no-cache' } })
  }
}

module.exports = { createCloudMirrorRoutes, saveAsNew, uploadsFallback, setBridge, listDecks, readDeck, uploadFile, deckInfo, replicaPresentation, saveReplicaPresentation, replicas: replicasOf, openLive, closeLive, uploaded }
