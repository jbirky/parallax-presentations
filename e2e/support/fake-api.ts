// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The app's /api, answered from decks kept in memory, so the editor saves and
// reloads with no server (ported from scripts/tutorials/harness.py). Live
// editing is refused the way the server refuses it, so the editor saves over
// HTTP straight away rather than after waiting (EditorPage's LIVE_WAIT_MS).

import { randomUUID } from 'node:crypto'
import type { BrowserContext } from '@playwright/test'

export type Deck = { id: string; title: string; slides: any[]; [key: string]: any }
// An uploaded file as it's served back
export type Upload = { ext: string; type: string; body: Buffer | string }

const ME = {
  id: 'e2e-user', plan: 'free', planName: 'Free', presentationCount: 1, storageUsed: 0,
  limits: { maxPresentations: 5, storageBytes: 250_000_000, maxFileBytes: 50_000_000 },
  billing: false, isAdmin: false, survey: { pending: false },
}

const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')

export class FakeApi {
  decks = new Map<string, Deck>()
  // What each upload became: a stock picture, or what a spec put in `next`, as
  // Playwright doesn't pass on a file's contents (live.spec.ts uploads one for
  // real)
  uploads = new Map<string, Upload>()
  next: Upload | null = null
  // Requests this file has no answer for, which get an empty one
  unknown: string[] = []

  add(deck: Partial<Deck>): Deck {
    const d = { title: 'Untitled', slides: [], ...structuredClone(deck), id: randomUUID() } as Deck
    this.decks.set(d.id, d)
    return d
  }

  private tile(d: Deck) {
    return {
      id: d.id, title: d.title, theme: d.theme, transition: d.transition, slideCount: d.slides.length, folderId: null,
      updatedAt: '2026-12-01T12:00:00Z', createdAt: '2026-12-01T12:00:00Z', thumbnail: null, firstSlide: d.slides[0] || null,
    }
  }

  private answer(method: string, path: string, body: any): any {
    if (path === '/api/presentations') {
      return method === 'GET' ? [...this.decks.values()].map(d => this.tile(d)) : { ...this.add(body || {}), version: 1 }
    }
    const [, id, rest] = /^\/api\/presentations\/([^/]+)(?:\/(.+))?$/.exec(path) || []
    const deck = id && this.decks.get(id)
    if (deck && !rest) {
      if (method === 'PUT' || method === 'PATCH') Object.assign(deck, body, { id })
      return { ...deck, version: 1 }
    }
    if (deck && rest === 'collaborators') {
      return { role: 'owner', you: ME.id, people: [], inviteToken: null, teamId: null, teamRole: null, locked: false, lockedMessage: null }
    }
    if (deck && rest === 'share') return { shared: false, token: null }
    if (path === '/api/me') return ME
    // Better Auth (client/src/auth/betterAuth.js): signed in as ME, whose
    // token the faked API takes without looking
    if (path === '/api/auth/get-session') return { user: { id: ME.id, name: 'E2E', email: 'e2e@test.local' }, session: { userId: ME.id } }
    if (path === '/api/session-token') return { token: 'e2e-token', expiresAt: Date.now() + 3600_000 }
    if (path === '/api/teams') return { teams: [] }
    if (path === '/api/folders') return { folders: [] }
    if (path === '/api/plans') return { plans: [] }
    if (path === '/api/github/config') return { owner: '', repo: '', hasToken: false, pagesUrl: '' }
    this.unknown.push(`${method} ${path}`)
    return method === 'GET' ? [] : {}
  }

  async serve(context: BrowserContext, origin: string) {
    await context.route(url => url.origin === origin && /^\/(api|uploads|stats)\//.test(url.pathname), async route => {
      const req = route.request()
      const { pathname } = new URL(req.url())
      if (pathname.startsWith('/uploads/')) {
        const file = this.uploads.get(pathname)
        return file
          ? route.fulfill({ status: 200, contentType: file.type, headers: { 'Access-Control-Allow-Origin': '*' }, body: file.body })
          : route.fulfill({ status: 404, body: '' })
      }
      if (req.method() === 'POST' && /\/upload$/.test(pathname)) {
        const file = this.next || { ext: 'png', type: 'image/png', body: PIXEL }
        const url = `/uploads/${randomUUID()}.${file.ext}`
        this.uploads.set(url, file)
        // The server keeps it too, for a request that gets past this route
        await fetch(origin + url, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file.body })
        return route.fulfill({ json: { url } })
      }
      let body: any = null
      try { body = req.postDataJSON() } catch { /* not JSON */ }
      return route.fulfill({ json: this.answer(req.method(), pathname, body) })
    })
    await context.routeWebSocket(/\/collab/, ws => {
      ws.onMessage(message => { if (typeof message !== 'string') ws.send(denied(message)) })
    })
  }
}

// Hocuspocus's answer to a token it refuses: the document's name, as the
// message it answers starts, then Auth (2), PermissionDenied (1) and a reason
function denied(message: Buffer) {
  let size = 0, shift = 0, i = 0
  do { size |= (message[i] & 127) << shift; shift += 7 } while (message[i++] & 128)
  const reason = Buffer.from('permission-denied')
  return Buffer.concat([message.subarray(0, i + size), Buffer.from([2, 1, reason.length]), reason])
}
