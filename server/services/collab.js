// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Live editing, in the cloud version. Each presentation is a Yjs document (the
// deck model in deck-doc.js) that its editors' browsers keep in step over a
// WebSocket at /collab, served by Hocuspocus. The document is the
// presentation: its state is kept in presentations.ydoc, and
// presentations.data is written from it a couple of seconds after a change
// (at most ten while edits keep coming), so everything that reads data
// (export, share links, GitHub, Zenodo, versions) sees the edits.
//
// A document is built from data the first time the presentation is opened
// live; from then on its ydoc is what counts. A save through the HTTP API (a
// guest, a tab that couldn't connect, a restored version) is applied to the
// document, not written over data, so it reaches everyone editing.
//
// The desktop app keeps a copy of each presentation's document on the
// computer, edits it there with or without a network, and brings it in step
// here when it can (electron/cloud-sync.js, services/cloud-replica.js). It
// connects with its device token (an OAuth access token for kind = 'device',
// services/sync-feed.js) and is let in as the person it signs in for. Before
// the first edit it brings after a quiet spell, beforeDeviceEdit saves a
// version, so the person can undo a whole offline session in one restore.
//
// Hocuspocus keeps one copy of each open document per server process, which
// is what lets the server build a document from data without two copies
// racing. Running more than one process would need its Redis extension.

const { minimumAppVersion, tooOld } = require('./app-version')
const { randomUUID } = require('crypto')
const Y = require('yjs')
const decoding = require('lib0/decoding')
const syncProtocol = require('y-protocols/sync')
const { WebSocketServer } = require('ws')
const { Hocuspocus, MessageType } = require('@hocuspocus/server')
const { Forbidden } = require('@hocuspocus/common')
const { loadDeck, writeDeck, readDeck, withIds, META_KEYS } = require('./deck-doc')
const { presentationAccess } = require('./collaboration')
const { isValidUUID } = require('../middleware/security')

const PATH = '/collab'
const MAX_MESSAGE_BYTES = 16 * 1024 * 1024
const META = new Set(META_KEYS)
// As in pg-storage: fields kept in columns don't count as a change
const UNSAVED_FIELDS = `'{id,createdAt,updatedAt,expiresAt,version}'::text[]`

// A presentation's data, or a deck saved through the API, as a deck for the
// document: without the server's fields, a slide from before elements given
// its HTML as a text element (as the editor does when it opens one), and
// every slide and element with an id
function deckFromData(data) {
  const deck = {}
  for (const [key, value] of Object.entries(data || {})) if (!META.has(key)) deck[key] = value
  if (Array.isArray(deck.slides)) {
    deck.slides = deck.slides.map(slide => slide && !Array.isArray(slide.elements)
      ? { ...slide, elements: slide.html ? [{ id: randomUUID(), type: 'text', x: 80, y: 100, width: 800, height: 340, zIndex: 1, content: slide.html }] : [] }
      : slide)
  }
  return withIds(deck, randomUUID)
}

// Limits on the WebSocket, so one visitor can't swamp the server. A tab
// sends at most one message per 30 ms window while something changes
// (utils/liveDeck.js), plus its presence.
const LIMITS = {
  connectsPerMinute: 60,        // new WebSockets per visitor (IP)
  messagesPerSecond: 60,        // per connection, averaged over...
  messageBurst: 600,            // ...this many messages
  bytesPerMinute: 64 * 1024 * 1024,
  // What one presentation's document may grow to. The largest decks are a
  // few hundred KB; storing encodes the whole document every few seconds,
  // so one without a limit could be grown until that took the server's memory
  documentBytes: 50 * 1024 * 1024,
}
const TooManyMessages = { code: 4429, reason: 'Too many messages' }
const TooLarge = { code: 4413, reason: 'Presentation too large' }

// A message's type (sync, awareness, …), after the document's name
function messageType(rawMessage) {
  const message = decoding.createDecoder(rawMessage)
  decoding.readVarString(message)
  return decoding.readVarUint(message)
}

// Allows `rate` things a second on average, and `burst` at once
function tokenBucket(rate, burst, now = Date.now) {
  let tokens = burst
  let last = now()
  return (cost = 1) => {
    const t = now()
    tokens = Math.min(burst, tokens + (t - last) / 1000 * rate)
    last = t
    if (tokens < cost) return false
    tokens -= cost
    return true
  }
}

// A tab says who it is in its presence (utils/presence.js), and may only
// say it's the user it signed in as. A message that names anyone else, or
// says it's an AI collaborator link (whose presence only the server holds,
// server/mcp/presence.js), is refused, which closes the connection.
function checkPresence(rawMessage, userId) {
  const message = decoding.createDecoder(rawMessage)
  decoding.readVarString(message)
  if (decoding.readVarUint(message) !== MessageType.Awareness) return
  const update = decoding.createDecoder(decoding.readVarUint8Array(message))
  const count = decoding.readVarUint(update)
  for (let i = 0; i < count; i++) {
    decoding.readVarUint(update)
    decoding.readVarUint(update)
    const state = JSON.parse(decoding.readVarString(update))
    if (state && ((state.user != null && state.user !== userId) || state.ai != null)) throw Forbidden
  }
}

// An update in a sync message that the document doesn't hold yet: an edit,
// rather than a replica telling the server what it already has
const EMPTY_UPDATE = 2
function bringsEdits(document, update) {
  if (!update || update.byteLength <= EMPTY_UPDATE) return false
  try {
    return !Y.snapshotContainsUpdate(Y.snapshot(document), update)
  } catch {
    return true
  }
}
// How often a device that keeps sending edits says so (beforeDeviceEdit)
const DEVICE_EDIT_EVERY_MS = 60 * 1000

// userIdForToken(token): the user a sign-in token is for, or null.
// deviceForToken(token): the desktop app a device token signs in as,
// { id, userId, name }, or null.
// beforeDeviceEdit({ presentationId, ownerId, device }): before a device's
// edits are applied (the first on each connection, then at most once a
// minute), e.g. to save a version.
// ipOf(req): who's asking, for the connection limit.
function createCollab({ storage, userIdForToken, deviceForToken = null, beforeDeviceEdit = null, ipOf = req => req.socket.remoteAddress, debounce = 2000, maxDebounce = 10000, limits = {}, minAppVersion = minimumAppVersion }) {
  limits = { ...LIMITS, ...limits }
  const storeKey = id => `onStoreDocument-${id}`
  // Each open document's size: as encoded when it was loaded or last stored,
  // plus the edits that have come in since (more than they add, since they
  // replace things, until the next store measures it again)
  const sizes = new Map()

  // Stores under way, so a read can wait for one (flush)
  const storing = new Map()

  // Writes the document to ydoc and data. The version goes up, and
  // updated_at moves, only when the presentation changed.
  function store(id, document) {
    const run = (storing.get(id) || Promise.resolve()).catch(() => {}).then(() => writeDocument(id, document))
    storing.set(id, run)
    const forget = () => { if (storing.get(id) === run) storing.delete(id) }
    run.then(forget, forget)
    return run
  }
  async function writeDocument(id, document) {
    const deck = readDeck(document)
    const state = Buffer.from(Y.encodeStateAsUpdate(document))
    sizes.set(id, state.length)
    const changed = `(title IS DISTINCT FROM $3 OR (data - ${UNSAVED_FIELDS}) IS DISTINCT FROM ($4::jsonb - ${UNSAVED_FIELDS}))`
    await storage.query(
      `UPDATE presentations SET
          ydoc = $2,
          updated_at = CASE WHEN ${changed} THEN NOW() ELSE updated_at END,
          version = CASE WHEN ${changed} THEN version + 1 ELSE version END,
          title = $3, data = $4
        WHERE id = $1 AND is_template = false`,
      [id, state, deck.title || 'Untitled', JSON.stringify(deck)]
    )
  }

  const hocuspocus = new Hocuspocus({
    quiet: true,
    debounce,
    maxDebounce,
    async onAuthenticate({ token, documentName, connectionConfig, requestParameters }) {
      if (!isValidUUID(documentName)) throw Forbidden
      let userId = token ? await userIdForToken(token).catch(() => null) : null
      // Not a person's sign-in: perhaps the desktop app's, unless it's too
      // old to sync (services/app-version.js; it learns so from /api/sync)
      let device = null
      if (!userId && token && deviceForToken) {
        device = await deviceForToken(token).catch(() => null)
        if (device && tooOld(requestParameters?.get?.('app'), minAppVersion())) throw Forbidden
        userId = device?.userId || null
      }
      if (!userId) throw Forbidden
      const access = await presentationAccess(storage, documentName, userId)
      if (!access) throw Forbidden
      // A viewer (of a team deck) follows along; the server drops their changes
      // Viewers, and everyone on a presentation past its owner's plan's limit
      if (access.role === 'viewer' || access.locked) connectionConfig.readOnly = true
      return { userId, role: access.role, ownerId: access.ownerId, ...(device && { device: { id: device.id, name: device.name } }) }
    },
    // A device's edits: beforeDeviceEdit first, once per connection and
    // then at most once a minute, and awaited, so a version it saves is from
    // before them
    async beforeSync({ context, connection, document, documentName, type, payload }) {
      if (!context?.device || !beforeDeviceEdit || connection?.readOnly) return
      if (type !== syncProtocol.messageYjsSyncStep2 && type !== syncProtocol.messageYjsUpdate) return
      if (context.deviceEdit && Date.now() - context.deviceEdit.at < DEVICE_EDIT_EVERY_MS) return context.deviceEdit.done
      if (!bringsEdits(document, payload)) return
      const done = Promise.resolve(beforeDeviceEdit({ presentationId: documentName, ownerId: context.ownerId, device: context.device }))
        .catch(err => console.error(`Live editing: before ${documentName}'s edits from a device:`, err.message))
      context.deviceEdit = { at: Date.now(), done }
      return done
    },
    async onLoadDocument({ documentName, document }) {
      const { rows } = await storage.query(
        'SELECT ydoc, data FROM presentations WHERE id = $1 AND is_template = false', [documentName])
      if (!rows.length) throw Forbidden
      const { ydoc, data } = rows[0]
      if (ydoc) {
        try {
          Y.applyUpdate(document, ydoc)
          sizes.set(documentName, ydoc.length)
          return document
        } catch (err) {
          console.error(`Live editing: presentation ${documentName}'s ydoc can't be read, so it's built from data:`, err.message)
        }
      }
      loadDeck(document, deckFromData(data))
      // The document itself is kept at once (not data, nor the version,
      // which wait for an edit): built again on the next load, it would be
      // another history, which a replica that synced with this one (the
      // desktop app's) couldn't merge with
      const state = Buffer.from(Y.encodeStateAsUpdate(document))
      sizes.set(documentName, state.length)
      await storage.query('UPDATE presentations SET ydoc = $2 WHERE id = $1 AND ydoc IS NULL AND is_template = false', [documentName, state])
      return document
    },
    async onStoreDocument({ documentName, document }) {
      await store(documentName, document)
    },
    async afterUnloadDocument({ documentName }) {
      sizes.delete(documentName)
    },
    async beforeHandleMessage({ update, context, documentName }) {
      if (messageType(update) === MessageType.Awareness) return checkPresence(update, context.userId)
      const size = (sizes.get(documentName) || 0) + update.byteLength
      if (size > limits.documentBytes) throw TooLarge
      sizes.set(documentName, size)
    },
  })

  // Stores a document now if a store is waiting, or waits for one under way
  // (as when its last editor has just left), so reading data gets its edits
  async function flush(id) {
    if (hocuspocus.debouncer.isDebounced(storeKey(id))) await hocuspocus.debouncer.executeNow(storeKey(id))
    await storing.get(id)?.catch(() => {})
  }

  // A deck saved through the HTTP API, applied to the presentation's document
  // when it has one (open now, or kept in ydoc): what the save has replaces
  // what the document has, field by field, as saving data always did. With
  // baseVersion, a save from an older version is refused. Returns null when
  // there's no document, for the caller to save data itself; else
  // { conflict: true, version } or { saved: true }.
  async function applySave(id, data, { baseVersion } = {}) {
    if (!hocuspocus.documents.has(id)) {
      const { rows } = await storage.query('SELECT ydoc IS NOT NULL AS live FROM presentations WHERE id = $1', [id])
      if (!rows[0]?.live) return null
    }
    const connection = await hocuspocus.openDirectConnection(id, { server: true })
    try {
      if (Number.isInteger(baseVersion)) {
        await flush(id)
        const { rows } = await storage.query('SELECT version FROM presentations WHERE id = $1', [id])
        if (rows[0]?.version !== baseVersion) return { conflict: true, version: rows[0]?.version }
      }
      await connection.transact(doc => {
        const current = readDeck(doc)
        writeDeck(doc, current, { ...current, ...deckFromData(data) })
      })
    } finally {
      await connection.disconnect()
    }
    return { saved: true }
  }

  // The elements people have open in a presentation's live room (a text box
  // being typed in, or an element whose editor is open): element id → the
  // user id holding it
  function heldElements(id) {
    const held = new Map()
    const document = hocuspocus.documents.get(id)
    for (const state of document ? document.awareness.getStates().values() : []) {
      if (state && state.user && typeof state.editing === 'string') held.set(state.editing, state.user)
    }
    return held
  }

  // An edit the server makes for an AI collaborator link (server/mcp).
  // change(deck, held) gets the deck as it is now and the elements people
  // have open (heldElements), and returns { deck, result }, the deck as it
  // should be; it may throw to change nothing. The deck goes into the
  // presentation's document in one transaction, so everyone editing sees it
  // at once, and is stored as their edits are. A presentation no one has
  // open is loaded for it, as when someone opens it. Returns result.
  async function editDeck(id, change, context = {}) {
    const connection = await hocuspocus.openDirectConnection(id, { ...context, server: true })
    try {
      let result
      await connection.transact(doc => {
        const prev = readDeck(doc)
        const out = change(prev, heldElements(id))
        writeDeck(doc, prev, out.deck)
        result = out.result
      })
      return result
    } finally {
      await connection.disconnect()
    }
  }

  // After a presentation is deleted: everyone editing it is disconnected
  function closeDocument(id) {
    hocuspocus.closeConnections(id)
  }

  // After an editor is removed: their open editors are disconnected, and
  // can't reconnect
  function disconnectUser(id, userId) {
    const document = hocuspocus.documents.get(id)
    for (const connection of document?.getConnections() || []) {
      if (connection.context?.userId === userId) connection.close(Forbidden)
    }
  }

  // New connections per visitor in the last minute
  const connects = new Map()
  const sweep = setInterval(() => connects.clear(), 60 * 1000)
  sweep.unref()

  // Serves /collab on an HTTP server
  function attach(server) {
    const sockets = new WebSocketServer({ noServer: true, maxPayload: MAX_MESSAGE_BYTES })
    server.on('upgrade', (req, socket, head) => {
      const url = new URL(req.url, 'http://localhost')
      if (url.pathname !== PATH) return socket.destroy()
      const ip = ipOf(req)
      const count = (connects.get(ip) || 0) + 1
      connects.set(ip, count)
      if (count > limits.connectsPerMinute) {
        socket.end('HTTP/1.1 429 Too Many Requests\r\nConnection: close\r\nContent-Length: 0\r\n\r\n')
        return
      }
      sockets.handleUpgrade(req, socket, head, ws => {
        const client = hocuspocus.handleConnection(ws, new Request(url))
        const messages = tokenBucket(limits.messagesPerSecond, limits.messageBurst)
        const bytes = tokenBucket(limits.bytesPerMinute / 60, limits.bytesPerMinute)
        ws.on('message', data => {
          if (!messages() || !bytes(data.byteLength)) return ws.close(TooManyMessages.code, TooManyMessages.reason)
          client.handleMessage(new Uint8Array(data.buffer, data.byteOffset, data.byteLength))
        })
        ws.on('close', (code, reason) => client.handleClose({ code, reason: reason.toString() }))
        ws.on('error', err => console.error('Live editing socket error:', err.message))
      })
    })
    return sockets
  }

  // Before the server stops: every open document stored
  async function flushAll() {
    await Promise.all([...hocuspocus.documents.keys()].map(id => flush(id).catch(err =>
      console.error(`Live editing: storing ${id} on shutdown failed:`, err.message))))
  }

  return { hocuspocus, attach, applySave, editDeck, heldElements, flush, flushAll, closeDocument, disconnectUser }
}

module.exports = { createCollab, deckFromData, tokenBucket, PATH }
