// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Live editing of the desktop app's copies of cloud presentations, on the
// app's own server (level 2 of offline sync). The editor opens a copy as it
// opens a presentation in the cloud: over a WebSocket at /collab
// (client/src/utils/liveDeck.js), here served by Hocuspocus from the copy's
// replica (services/cloud-replica.js) rather than from a database. So the
// editor works the same with or without a network; whenever there is one,
// the replica is kept in step with the site's document as it changes
// (connect, in cloud-replica.js), through onOpen and onClose.
//
// Hocuspocus's document and the replica's are two Y.Docs kept in step: what
// the editor changes goes into the replica (and its log on disk, before the
// editor hears it's saved), and what the site sends the replica goes to the
// editor.
//
// Only the app's own pages may connect: the request must come to localhost
// or 127.0.0.1 on this server's port, from a page there (a WebSocket isn't
// bound by CORS, so another site's page could otherwise reach it).

const Y = require('yjs')
const { WebSocketServer } = require('ws')

const PATH = '/collab'
const MAX_MESSAGE_BYTES = 16 * 1024 * 1024
// The origins of changes passed between the two documents
const FROM_REPLICA = Symbol('from replica')
const FROM_EDITOR = Symbol('from editor')

// Whether an upgrade request comes from one of this app's own pages
function ownPage(req, port) {
  const hosts = new Set([`localhost:${port}`, `127.0.0.1:${port}`])
  const host = String(req.headers.host || '')
  return hosts.has(host) && req.headers.origin === `http://${host}`
}

// replicas: cloud-replica.js's; deckInfo(id): { role, refused } for a
// presentation the copy holds, or null; onOpen(id) / onClose(id): the editor
// has opened it / no one has it open any more
function createLocalCollab({ replicas, deckInfo, onOpen = () => {}, onClose = () => {} }) {
  const { Hocuspocus } = require('@hocuspocus/server')
  const { Forbidden } = require('@hocuspocus/common')
  // Open documents: id → { held, stop() }
  const bridges = new Map()

  const hocuspocus = new Hocuspocus({
    quiet: true,
    async onAuthenticate({ documentName, connectionConfig }) {
      const info = deckInfo(documentName)
      if (!info || !replicas()?.exists(documentName)) throw Forbidden
      // A copy the site refused (deleted, unshared) or that the person can
      // only view: shown, not changed
      if (info.refused || (info.role !== 'owner' && info.role !== 'editor')) connectionConfig.readOnly = true
      return { role: info.role }
    },
    async onLoadDocument({ documentName, document }) {
      const held = replicas().acquire(documentName)
      Y.applyUpdate(document, Y.encodeStateAsUpdate(held.doc), FROM_REPLICA)
      const toReplica = (update, origin) => { if (origin !== FROM_REPLICA) Y.applyUpdate(held.doc, update, FROM_EDITOR) }
      const toEditor = (update, origin) => { if (origin !== FROM_EDITOR) Y.applyUpdate(document, update, FROM_REPLICA) }
      document.on('update', toReplica)
      held.doc.on('update', toEditor)
      bridges.set(documentName, {
        held,
        stop: () => {
          document.off('update', toReplica)
          held.doc.off('update', toEditor)
          held.release()
        },
      })
      try { onOpen(documentName) } catch (err) { console.error('Offline copy: connecting an open presentation failed:', err.message) }
      return document
    },
    async afterUnloadDocument({ documentName }) {
      const bridge = bridges.get(documentName)
      if (!bridge) return
      bridges.delete(documentName)
      bridge.stop()
      try { onClose(documentName) } catch {}
    },
  })

  // Serves /collab on the app's HTTP server
  function attach(server) {
    const sockets = new WebSocketServer({ noServer: true, maxPayload: MAX_MESSAGE_BYTES })
    server.on('upgrade', (req, socket, head) => {
      const url = new URL(req.url, 'http://localhost')
      if (url.pathname !== PATH) return socket.destroy()
      if (!ownPage(req, server.address()?.port)) {
        socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n')
        return
      }
      sockets.handleUpgrade(req, socket, head, ws => {
        const client = hocuspocus.handleConnection(ws, new Request(`http://localhost${url.pathname}${url.search}`))
        ws.on('message', data => client.handleMessage(new Uint8Array(data.buffer, data.byteOffset, data.byteLength)))
        ws.on('close', (code, reason) => client.handleClose({ code, reason: reason.toString() }))
        ws.on('error', err => console.error('Offline copy: editing socket error:', err.message))
      })
    })
    return sockets
  }

  // Closes the editors' connections to a presentation (signed out, say)
  function closeDocument(id) {
    hocuspocus.closeConnections(id)
  }

  return { hocuspocus, attach, closeDocument }
}

module.exports = { createLocalCollab, ownPage, PATH }
