// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Load scenarios for a load-test server (serve.js, filled by setup.js); run
// with scripts/loadtest/run.sh <scenario>. Each visitor has an address of
// its own (CF-Connecting-IP), as through Cloudflare, so per-address limits
// apply as they would to a real crowd.
//
//   landing  the home page, at a rising rate (a launch, a link going round)
//   share    a shared deck's page, at a rising rate (a class opening a link)
//   live     people following a live session (held event streams), rising
//   editors  people editing: each opens a deck, then autosaves every 3-6 s
//   mcp      AI agents drawing slides (render_slide), rising
//   mixed    a busy day: editors and a class on a share link, with probes

import http from 'k6/http'
import { check, sleep } from 'k6'
import { Trend, Counter } from 'k6/metrics'

const BASE = __ENV.BASE || 'http://parallax-load-app:3002'
const C = JSON.parse(open(__ENV.CONFIG || '/load/config.json'))
const SCENARIO = __ENV.SCENARIO || 'share'
const SCALE = Number(__ENV.SCALE || 1)

const probe = new Trend('probe_ms', true)
const saves = new Counter('saves')
const conflicts = new Counter('save_conflicts')

const ip = () => `10.${(__VU >> 8) & 255}.${__VU & 255}.${1 + (__ITER % 250)}`
const hdr = (extra = {}) => ({ headers: { 'CF-Connecting-IP': ip(), ...extra }, timeout: '60s' })
const s = n => Math.max(1, Math.round(n * SCALE))

const rising = (exec, rates, holdS = 60) => ({
  executor: 'ramping-arrival-rate', exec, startRate: rates[0], timeUnit: '1s',
  preAllocatedVUs: 50, maxVUs: 3000,
  stages: rates.flatMap(r => [{ target: s(r), duration: '10s' }, { target: s(r), duration: `${holdS}s` }]),
})

const SCENARIOS = {
  landing: { landing: rising('landing', [10, 50, 100, 200, 400, 800]) },
  share: { share: rising('share', [1, 2, 4, 6, 8, 12, 16]) },
  live: {
    live: { executor: 'ramping-vus', exec: 'live', startVUs: 0, stages: [100, 500, 1000, 2000, 4000].flatMap(n => [{ target: s(n), duration: '20s' }, { target: s(n), duration: '40s' }]) },
    presenter: { executor: 'constant-arrival-rate', exec: 'presenter', rate: 1, timeUnit: '10s', duration: '5m', preAllocatedVUs: 2 },
    probe: { executor: 'constant-arrival-rate', exec: 'probeApi', rate: 1, timeUnit: '1s', duration: '5m', preAllocatedVUs: 5 },
  },
  editors: {
    editors: { executor: 'ramping-vus', exec: 'editor', startVUs: 0, stages: [20, 50, 100, 150, 200].flatMap(n => [{ target: Math.min(C.editors.length, s(n)), duration: '15s' }, { target: Math.min(C.editors.length, s(n)), duration: '45s' }]) },
    probe: { executor: 'constant-arrival-rate', exec: 'probeApi', rate: 1, timeUnit: '1s', duration: '5m', preAllocatedVUs: 5 },
  },
  mcp: {
    mcp: { executor: 'ramping-vus', exec: 'mcp', startVUs: 1, stages: [{ target: s(1), duration: '1m' }, { target: s(2), duration: '2m' }, { target: s(4), duration: '2m' }] },
    probe: { executor: 'constant-arrival-rate', exec: 'probeApi', rate: 1, timeUnit: '1s', duration: '5m', preAllocatedVUs: 5 },
  },
  mixed: {
    editors: { executor: 'constant-vus', exec: 'editor', vus: Math.min(C.editors.length, s(40)), duration: '4m' },
    share: { executor: 'constant-arrival-rate', exec: 'share', rate: s(2), timeUnit: '1s', duration: '4m', preAllocatedVUs: 20, maxVUs: 500 },
    landing: { executor: 'constant-arrival-rate', exec: 'landing', rate: s(20), timeUnit: '1s', duration: '4m', preAllocatedVUs: 20 },
    live: { executor: 'constant-vus', exec: 'live', vus: s(200), duration: '4m' },
    probe: { executor: 'constant-arrival-rate', exec: 'probeApi', rate: 1, timeUnit: '1s', duration: '4m', preAllocatedVUs: 5 },
  },
}

export const options = {
  scenarios: SCENARIOS[SCENARIO],
  summaryTrendStats: ['med', 'p(95)', 'p(99)', 'max'],
  discardResponseBodies: true,
  thresholds: { http_req_failed: ['rate<0.01'], probe_ms: ['p(95)<1000'] },
}

export function landing() {
  const r = http.get(`${BASE}/`, { ...hdr(), tags: { name: 'landing' } })
  check(r, { 'landing 200': x => x.status === 200 })
}

export function share() {
  const r = http.get(`${BASE}/share/${C.shareToken}`, { ...hdr(), tags: { name: 'share' } })
  check(r, { 'share 200': x => x.status === 200 })
}

// One person following a live session: the page, then its event stream held
// open (k6 waits on it until the timeout, as a browser would keep it)
export function live() {
  if (__ITER === 0) http.get(`${BASE}/live/${C.liveSession}`, { ...hdr(), tags: { name: 'live page' } })
  http.get(`${BASE}/api/live/${C.liveSession}/stream`, { headers: { 'CF-Connecting-IP': ip() }, timeout: '50s', tags: { name: 'live stream' }, responseCallback: http.expectedStatuses(200, 0) })
}

let slide = 0
export function presenter() {
  slide = (slide + 1) % 30
  http.post(`${BASE}/api/live/${C.liveSession}/slide`, JSON.stringify({ flatIndex: slide }), hdr({ 'X-Test-User': 'load-owner', 'Content-Type': 'application/json' }))
}

// Someone editing their deck: open it, then autosave every 3-6 s
export function editor() {
  const me = C.editors[(__VU - 1) % C.editors.length]
  const h = hdr({ 'X-Test-User': me.who, 'Content-Type': 'application/json' })
  const opened = http.get(`${BASE}/api/presentations/${me.id}`, { ...h, responseType: 'text', tags: { name: 'open deck' } })
  if (opened.status !== 200) { sleep(5); return }
  const deck = JSON.parse(opened.body)
  for (let i = 0; i < 10; i++) {
    sleep(3 + Math.random() * 3)
    deck.slides[i % deck.slides.length].notes = `edit ${__ITER}.${i} ${Date.now()}`
    const r = http.put(`${BASE}/api/presentations/${me.id}`, JSON.stringify(deck), { ...h, responseType: 'text', tags: { name: 'save' } })
    if (r.status === 200) { saves.add(1); deck.version = JSON.parse(r.body).version ?? deck.version }
    else if (r.status === 409) conflicts.add(1)
  }
}

export function mcp() {
  const n = 1 + Math.floor(Math.random() * 29)
  const call = (name, args) => JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } })
  const auth = { Authorization: `Bearer ${C.mcpToken}`, 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }
  // An agent changes a slide, then looks at it (so no drawing is reused)
  http.post(`${BASE}/mcp`, call('update_slide', { deck: C.talkId, slide: n, notes: `agent ${__VU}.${__ITER}` }), { headers: auth, timeout: '60s', tags: { name: 'update_slide' } })
  const body = call('render_slide', { deck: C.talkId, slide: n })
  const r = http.post(`${BASE}/mcp`, body, { headers: auth, timeout: '300s', tags: { name: 'render_slide' } })
  check(r, { 'render 200': x => x.status === 200 })
  sleep(5)
}

// What any signed-in person feels meanwhile: a small API call
export function probeApi() {
  // A different person each second: one would reach the API's per-person limit
  const r = http.get(`${BASE}/api/me`, { ...hdr({ 'X-Test-User': `load-probe-${__ITER % 60}` }), tags: { name: 'probe' } })
  probe.add(r.timings.duration)
}
