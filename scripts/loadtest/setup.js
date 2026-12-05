// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Fills a load-test server (serve.js) with what the scenarios use: a
// 30-slide talk made of the example decks' slides, shared, and presented
// live; an AI access token; and EDITORS people with a deck each.
// Prints the JSON k6.js reads.

const crypto = require('crypto')
const BASE = process.env.BASE || 'http://127.0.0.1:3010'
// More people than the editors scenario's 200, as its probe takes VU numbers too
const EDITORS = Number(process.env.EDITORS || 220)

async function call(who, method, url, body) {
  const res = await fetch(BASE + url, {
    method,
    headers: { ...(who && { 'X-Test-User': who }), ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`${method} ${url}: ${res.status} ${text.slice(0, 200)}`)
  try { return JSON.parse(text) } catch { return text }
}

const reId = obj => JSON.parse(JSON.stringify(obj), (k, v) => (k === 'id' && typeof v === 'string' ? crypto.randomUUID() : v))

;(async () => {
  const { examples } = await call(null, 'GET', '/api/examples')
  const decks = await Promise.all(examples.map(e => call(null, 'GET', `/api/examples/${e.slug}`)))
  let slides = decks.flatMap(d => d.slides)
  while (slides.length < 30) slides = slides.concat(slides)
  slides = reId(slides.slice(0, 30))

  const owner = 'load-owner'
  const talk = await call(owner, 'POST', '/api/presentations', { title: 'Load test talk', theme: decks[0].theme, slides })
  const share = await call(owner, 'POST', `/api/presentations/${talk.id}/share`)
  const live = await call(owner, 'POST', `/api/presentations/${talk.id}/live/start`)
  const token = await call(owner, 'POST', '/api/me/ai-tokens', { name: 'load test', days: 30 })

  const editors = []
  for (let i = 0; i < EDITORS; i += 20) {
    editors.push(...await Promise.all(Array.from({ length: Math.min(20, EDITORS - i) }, async (_, j) => {
      const who = `load-editor-${i + j}`
      const deck = await call(who, 'POST', '/api/presentations', { title: `Editor ${i + j}`, theme: decks[0].theme, slides: reId(slides.slice(0, 12)) })
      return { who, id: deck.id }
    })))
  }
  process.stdout.write(JSON.stringify({
    talkId: talk.id, shareToken: share.token || share.shareToken, liveSession: live.sessionId,
    mcpToken: token.secret, slideIds: slides.map(s => s.id), editors,
  }))
})().catch(e => { console.error(e.message); process.exit(1) })
