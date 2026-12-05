// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Live editing, for the tutorial screenshots only (vite.capture.mjs aliases
// @hocuspocus/provider to this file). There's no server for the editor to
// connect to, so this stands in for its connection (utils/liveDeck.js):
//
// - Usually it never connects, as when live editing is refused, and the
//   editor saves the usual way after its wait (EditorPage's LIVE_WAIT_MS).
// - With localStorage 'tutorial-live' set to '1', it connects at once: it
//   fills the document from the saved presentation, as the server does
//   (server/services/collab.js), and window.__tutorialPeers([{ clientId,
//   state }]) brings in other people's tabs, with states as utils/presence.js
//   describes them.

import * as Y from 'yjs'
import { Awareness, encodeAwarenessUpdate, applyAwarenessUpdate } from 'y-protocols/awareness'
import { loadDeck, withIds, META_KEYS } from '../../client/src/utils/deckDoc'

const live = () => { try { return localStorage.getItem('tutorial-live') === '1' } catch { return false } }

export class HocuspocusProvider {
  constructor({ name, document, onSynced = () => {}, onStatus = () => {} }) {
    this.awareness = new Awareness(document)
    this.peers = []
    if (!live()) {
      setTimeout(() => onStatus({ status: 'disconnected' }), 0)
      return
    }
    onStatus({ status: 'connecting' })
    fetch(`/api/presentations/${encodeURIComponent(name)}`).then(r => r.json()).then(saved => {
      const deck = {}
      for (const [key, value] of Object.entries(saved)) if (!META_KEYS.includes(key)) deck[key] = value
      loadDeck(document, withIds(deck))
      onStatus({ status: 'connected' })
      onSynced({ state: true })
      window.__tutorialPeers = list => this.join(list)
    })
  }

  // Each peer is an awareness of its own, passed on to the editor's whenever
  // it renews its state, so the editor doesn't drop it as gone quiet
  join(list) {
    for (const { clientId, state } of list) {
      const doc = new Y.Doc()
      doc.clientID = clientId
      const peer = new Awareness(doc)
      const send = () => applyAwarenessUpdate(this.awareness, encodeAwarenessUpdate(peer, [clientId]), 'tutorial')
      peer.on('update', send)
      peer.setLocalState(state)
      this.peers.push(peer)
    }
  }

  destroy() {
    this.peers.forEach(peer => peer.destroy())
    this.awareness.destroy()
  }
}
