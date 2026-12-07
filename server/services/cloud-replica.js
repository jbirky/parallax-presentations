// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The desktop app's own copy of each cloud presentation's Yjs document (level
// 2 of offline sync), kept beside the read-only mirror's files
// (electron/cloud-sync.js). The desktop editor edits this document with or
// without a network; whenever there is one, sync() brings it in step with the
// site's document at /collab (services/collab.js), which merges edits from
// both sides as it does for two people editing at once.
//
//   <account>/decks/<id>/doc.yupdates   every update, appended as it happens
//   <account>/decks/<id>/replica.json   what the site last confirmed it holds,
//                                       and since when there are edits it lacks
//
// The log is a run of records, each a 4-byte length (little-endian) and a
// Yjs update. An update counts as saved once it's written and fsynced, so a
// crash loses nothing that was saved; a record cut short by a crash is
// dropped when the log is next read. Past COMPACT_BYTES or COMPACT_ENTRIES,
// the log is rewritten as one update holding the whole document.
//
// A replica starts empty and is filled from the site's document on its first
// sync (not from deck.json), so both sides share one history and merge.

const fs = require('fs')
const path = require('path')
const Y = require('yjs')
const { readDeck } = require('./deck-doc')

const LOG = 'doc.yupdates'
const STATE = 'replica.json'
const COMPACT_BYTES = 1024 * 1024
const COMPACT_ENTRIES = 500
const MAX_RECORD_BYTES = 64 * 1024 * 1024
const SYNC_MS = 60 * 1000
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// The origin of the push of edits made here (sync)
const PUSH = Symbol('replica push')

// The site refused this presentation: deleted, unshared, or the device was
// signed out
class Refused extends Error {}

const b64 = bytes => Buffer.from(bytes).toString('base64')
const readJson = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return null } }

function writeAtomic(file, data) {
  const tmp = `${file}.${process.pid}.tmp`
  const fd = fs.openSync(tmp, 'w')
  try {
    fs.writeSync(fd, data)
    fs.fsyncSync(fd)
  } finally {
    fs.closeSync(fd)
  }
  fs.renameSync(tmp, file)
}

// One presentation's log. load(doc) applies what it holds and drops a
// record cut short; append(update) writes one record and fsyncs it;
// compact(doc) rewrites it as one record
function createLog(file) {
  let fd = null
  let bytes = 0
  let entries = 0

  function load(doc) {
    let buf
    try { buf = fs.readFileSync(file) } catch (err) {
      if (err.code !== 'ENOENT') throw err
      buf = Buffer.alloc(0)
    }
    let at = 0
    let good = 0
    entries = 0
    while (at + 4 <= buf.length) {
      const length = buf.readUInt32LE(at)
      if (length > MAX_RECORD_BYTES || at + 4 + length > buf.length) break
      try {
        Y.applyUpdate(doc, buf.subarray(at + 4, at + 4 + length))
      } catch {
        break
      }
      at += 4 + length
      good = at
      entries++
    }
    // Whatever follows the last whole record was cut short: drop it
    if (good < buf.length) {
      fs.mkdirSync(path.dirname(file), { recursive: true })
      fs.truncateSync(file, good)
    }
    bytes = good
  }

  function open() {
    if (fd === null) {
      fs.mkdirSync(path.dirname(file), { recursive: true })
      fd = fs.openSync(file, 'a')
    }
    return fd
  }

  function append(update) {
    const record = Buffer.alloc(4 + update.byteLength)
    record.writeUInt32LE(update.byteLength, 0)
    Buffer.from(update.buffer, update.byteOffset, update.byteLength).copy(record, 4)
    const f = open()
    fs.writeSync(f, record)
    fs.fsyncSync(f)
    bytes += record.length
    entries++
  }

  const needsCompacting = () => bytes > COMPACT_BYTES || entries > COMPACT_ENTRIES

  function compact(doc) {
    const state = Y.encodeStateAsUpdate(doc)
    const record = Buffer.alloc(4 + state.byteLength)
    record.writeUInt32LE(state.byteLength, 0)
    Buffer.from(state).copy(record, 4)
    close()
    writeAtomic(file, record)
    bytes = record.length
    entries = 1
  }

  function close() {
    if (fd !== null) {
      fs.closeSync(fd)
      fd = null
    }
  }

  return { load, append, compact, close, needsCompacting, size: () => ({ bytes, entries }) }
}

// decksDir(): the folder of the account's presentations, or null when no one
// is signed in. WebSocket: the client the sync connects with (ws, in Node).
function createReplicas({ decksDir, WebSocket: BaseWebSocket = globalThis.WebSocket, log = console }) {
  // A socket closed while it's still connecting (a deck closed while
  // offline) reports an error after the provider has stopped listening; in
  // Node that would be an uncaught exception, so each socket keeps a
  // listener of its own
  const WebSocket = BaseWebSocket && typeof BaseWebSocket.prototype?.on === 'function'
    ? class extends BaseWebSocket { constructor(...args) { super(...args); this.on('error', () => {}) } }
    : BaseWebSocket
  // Open documents: id → { doc, log, refs, origins, state }
  const open = new Map()

  const folderOf = id => {
    const root = decksDir()
    if (!root || !UUID.test(id)) throw new Error('No such presentation')
    return path.join(root, id)
  }
  const statePath = id => path.join(folderOf(id), STATE)

  // A replica that exists on disk: it has been filled by a sync
  function exists(id) {
    try { return fs.existsSync(statePath(id)) } catch { return false }
  }

  // { confirmed (base64 state vector), syncedAt, editedSince }
  const stateOf = id => (open.get(id)?.state) || readJson(statePath(id)) || {}
  function saveState(id, change) {
    const replica = open.get(id)
    const next = { ...stateOf(id), ...change }
    fs.mkdirSync(folderOf(id), { recursive: true })
    writeAtomic(statePath(id), JSON.stringify(next, null, 2))
    if (replica) replica.state = next
    return next
  }

  // Edits made here that the site hasn't confirmed: since when, or null
  const editedSince = id => stateOf(id).editedSince || null

  // The document of presentation `id`, loaded from its log, for as long as
  // the caller holds it: { doc, release() }. Every change to it, from the
  // editor or a sync, is appended to the log.
  function acquire(id) {
    let replica = open.get(id)
    if (!replica) {
      const folder = folderOf(id)
      const doc = new Y.Doc()
      const updates = createLog(path.join(folder, LOG))
      updates.load(doc)
      replica = { doc, log: updates, refs: 0, origins: new Set(), state: readJson(path.join(folder, STATE)) || {} }
      doc.on('update', (update, origin) => {
        replica.log.append(update)
        if (replica.log.needsCompacting()) replica.log.compact(doc)
        // An edit made here (not one the site sent): remember there's
        // something to send
        if (!replica.origins.has(origin) && !replica.state.editedSince) saveState(id, { editedSince: new Date().toISOString() })
      })
      open.set(id, replica)
    }
    replica.refs++
    let released = false
    return {
      doc: replica.doc,
      release: () => {
        if (released) return
        released = true
        if (--replica.refs > 0) return
        replica.log.close()
        replica.doc.destroy()
        open.delete(id)
      },
    }
  }

  // The presentation as a deck, read from its replica, or null
  function deck(id) {
    if (!exists(id)) return null
    const held = acquire(id)
    try {
      const d = readDeck(held.doc)
      return Array.isArray(d.slides) ? d : null
    } finally {
      held.release()
    }
  }

  // Removes a presentation's replica (it left the copy)
  function remove(id) {
    if (open.has(id)) return false
    fs.rmSync(path.join(folderOf(id), LOG), { force: true })
    fs.rmSync(statePath(id), { force: true })
    return true
  }

  // Brings presentations in step with the site, one after another over one
  // connection: url is the site's /collab, token(): the device's access
  // token. For each id, the site sends what the replica lacks and takes what
  // it lacks. Returns { [id]: 'synced' | 'refused' | 'failed' }.
  async function sync(ids, { url, token, timeoutMs = SYNC_MS }) {
    const { HocuspocusProvider, HocuspocusProviderWebsocket } = require('@hocuspocus/provider')
    const results = {}
    // Open in the editor: already in step as it changes (connect)
    for (const id of ids) if (connected.has(id)) results[id] = 'synced'
    ids = ids.filter(id => !connected.has(id))
    if (!ids.length) return results
    const socket = new HocuspocusProviderWebsocket({ url, WebSocketPolyfill: WebSocket, maxAttempts: 1, messageReconnectTimeout: timeoutMs })
    try {
      for (const id of ids) {
        try {
          await syncOne(id, { HocuspocusProvider, socket, token, timeoutMs })
          results[id] = 'synced'
        } catch (err) {
          results[id] = err instanceof Refused ? 'refused' : 'failed'
          if (!(err instanceof Refused)) log.warn?.(`Offline copy: ${id} didn't sync: ${err.message}`)
          // The connection is gone: the rest wait for the next sync
          if (!(err instanceof Refused) && socket.status !== 'connected') {
            for (const rest of ids.slice(ids.indexOf(id) + 1)) results[rest] = 'failed'
            break
          }
        }
      }
    } finally {
      socket.destroy()
    }
    return results
  }

  // Sends the site the edits made here since it last confirmed (what it
  // lacks, all the same if it has some already), as an update it confirms.
  // The provider's own answer to the site's first message isn't confirmed,
  // so it can't be waited on.
  function pushEdits(provider, replica, doc) {
    if (!replica.state.editedSince) return
    const confirmed = replica.state.confirmed ? Buffer.from(replica.state.confirmed, 'base64') : undefined
    let diff
    try { diff = Y.encodeStateAsUpdate(doc, confirmed) } catch { diff = Y.encodeStateAsUpdate(doc) }
    if (diff.byteLength > 2) provider.documentUpdateHandler(diff, PUSH)
  }
  const confirm = (id, doc) => saveState(id, { confirmed: b64(Y.encodeStateVector(doc)), syncedAt: new Date().toISOString(), editedSince: null })

  async function syncOne(id, { HocuspocusProvider, socket, token, timeoutMs }) {
    const held = acquire(id)
    const replica = open.get(id)
    let provider
    try {
      await new Promise((resolve, reject) => {
        let settled = false
        const done = err => {
          if (settled) return
          settled = true
          clearTimeout(timer)
          err ? reject(err) : resolve()
        }
        const timer = setTimeout(() => done(new Error('The site took too long to answer')), timeoutMs)
        // Once the site has sent its side, the edits made here go
        let pushed = false
        const check = () => {
          if (!provider?.isSynced) return
          if (!pushed) {
            pushed = true
            pushEdits(provider, replica, held.doc)
          }
          if (!provider.hasUnsyncedChanges) done()
        }
        provider = new HocuspocusProvider({
          websocketProvider: socket,
          name: id,
          document: held.doc,
          token,
          awareness: null,
          onSynced: check,
          onUnsyncedChanges: check,
          onAuthenticationFailed: () => done(new Refused('Refused')),
          onClose: () => done(new Error('The connection closed')),
        })
        // Updates the site sends arrive with the provider as their origin
        replica.origins.add(provider)
        provider.attach()
      })
      confirm(id, held.doc)
    } finally {
      if (provider) {
        replica.origins.delete(provider)
        provider.destroy()
      }
      held.release()
    }
  }

  // Keeps presentation `id` connected to the site while it's open in the
  // editor, so edits go both ways as they're made, and on each reconnect
  // after a spell offline. url, token() as for sync; onRefused() when the
  // site won't let it in. Returns close().
  const connected = new Map()
  function connect(id, { url, token, onRefused = () => {} }) {
    if (connected.has(id)) return connected.get(id)
    const { HocuspocusProvider, HocuspocusProviderWebsocket } = require('@hocuspocus/provider')
    const held = acquire(id)
    const replica = open.get(id)
    // Nothing comes from the site while no one else edits, so the socket
    // waits long before it decides the connection is lost
    const socket = new HocuspocusProviderWebsocket({ url, WebSocketPolyfill: WebSocket, messageReconnectTimeout: 10 * 60 * 1000, maxDelay: 60 * 1000 })
    let closed = false
    const settle = () => { if (!closed && provider.isSynced && !provider.hasUnsyncedChanges) confirm(id, held.doc) }
    const provider = new HocuspocusProvider({
      websocketProvider: socket,
      name: id,
      document: held.doc,
      token,
      awareness: null,
      // Synced again after each reconnect: the edits made meanwhile go
      onSynced: ({ state }) => { if (state) { pushEdits(provider, replica, held.doc); settle() } },
      onUnsyncedChanges: settle,
      onAuthenticationFailed: () => onRefused(),
    })
    replica.origins.add(provider)
    provider.attach()
    const close = () => {
      if (closed) return
      closed = true
      connected.delete(id)
      replica.origins.delete(provider)
      provider.destroy()
      socket.destroy()
      held.release()
    }
    connected.set(id, close)
    return close
  }
  const isConnected = id => connected.has(id)
  const disconnect = id => { connected.get(id)?.() }

  // Closes every open document (signing out, quitting)
  function closeAll() {
    for (const close of [...connected.values()]) close()
    for (const replica of open.values()) {
      replica.log.close()
      replica.doc.destroy()
    }
    open.clear()
  }

  return { acquire, deck, exists, editedSince, remove, sync, connect, isConnected, disconnect, closeAll }
}

module.exports = { createReplicas, createLog, Refused, LOG, STATE }
