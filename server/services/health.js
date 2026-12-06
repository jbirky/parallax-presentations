// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// What GET /api/health reports: whether this server is up and its database
// answering, and, to a request from this machine (not through Cloudflare),
// its request and error counts by minute, its latency, event-loop delay and
// memory, for scripts/monitor/prod-check.sh to alert on.
//
// The database's state comes from the queries the site makes anyway, not
// from a query of the health check's own: a check every few minutes would
// keep Neon from ever going idle.

const { monitorEventLoopDelay } = require('perf_hooks')

const MINUTES = 15
// Upper bounds (ms) of the latency histogram's bins; the last bin is open
const BINS = [50, 100, 250, 500, 1000, 2500, 5000, 10000]
// A percentile in the open bin: over the last bound (JSON has no Infinity)
const OPEN_BIN_MS = BINS[BINS.length - 1] + 1
// A database error this recent, with no success since, makes the site down
const DB_STALE_MS = 5 * 60 * 1000

// SQLSTATE classes that mean the database itself is unwell (connection
// exception, insufficient resources, operator intervention), not the query
const DB_DOWN_CLASSES = new Set(['08', '53', '57'])
function isDbOutage(err) {
  if (!err) return false
  if (typeof err.code === 'string' && /^[0-9A-Z]{5}$/.test(err.code)) return DB_DOWN_CLASSES.has(err.code.slice(0, 2))
  // No SQLSTATE: the connection failed (ECONNREFUSED, ETIMEDOUT, "Connection
  // terminated", a TLS error)
  return true
}

function createHealth({ now = Date.now, started = now() } = {}) {
  const minutes = new Map()
  const db = { okAt: null, errorAt: null, error: null }
  const loop = monitorEventLoopDelay({ resolution: 20 })
  loop.enable()
  let lastLoop = { p50: 0, p99: 0, max: 0 }
  const loopTimer = setInterval(() => {
    lastLoop = { p50: loop.percentile(50) / 1e6, p99: loop.percentile(99) / 1e6, max: loop.max / 1e6 }
    loop.reset()
  }, 60 * 1000)
  loopTimer.unref?.()

  function bucket(t) {
    const m = Math.floor(t / 60000)
    let b = minutes.get(m)
    if (!b) {
      b = { requests: 0, s4xx: 0, s429: 0, s5xx: 0, bins: new Array(BINS.length + 1).fill(0) }
      minutes.set(m, b)
      for (const k of minutes.keys()) if (k <= m - MINUTES) minutes.delete(k)
    }
    return b
  }

  function record(status, ms) {
    const b = bucket(now())
    b.requests++
    if (status >= 500) b.s5xx++
    else if (status === 429) { b.s429++; b.s4xx++ }
    else if (status >= 400) b.s4xx++
    if (ms != null) {
      let i = BINS.findIndex(x => ms <= x)
      if (i < 0) i = BINS.length
      b.bins[i]++
    }
  }

  // Express middleware: counts every response by status, and its time,
  // except streams (live sessions' event streams) that stay open by design
  function middleware(req, res, next) {
    const t0 = process.hrtime.bigint()
    res.on('finish', () => {
      const streaming = String(res.getHeader('Content-Type') || '').startsWith('text/event-stream')
      record(res.statusCode, streaming ? null : Number(process.hrtime.bigint() - t0) / 1e6)
    })
    next()
  }

  // Watches a pg Pool's queries for database outages (promise calls only;
  // a callback call passes through untouched)
  function watchPool(pool) {
    if (!pool || pool.__healthWatched) return pool
    const query = pool.query.bind(pool)
    pool.query = (...args) => {
      if (typeof args[args.length - 1] === 'function') return query(...args)
      return query(...args).then(
        r => { db.okAt = now(); return r },
        err => {
          if (isDbOutage(err)) { db.errorAt = now(); db.error = String(err.code || err.message || err).slice(0, 120) }
          throw err
        })
    }
    pool.__healthWatched = true
    return pool
  }

  function dbState() {
    if (db.errorAt && (!db.okAt || db.errorAt > db.okAt) && now() - db.errorAt < DB_STALE_MS) return 'error'
    return db.okAt ? 'ok' : 'unknown'
  }

  // Totals over the last n whole minutes plus the current one
  function window(n) {
    const m = Math.floor(now() / 60000)
    const out = { requests: 0, s4xx: 0, s429: 0, s5xx: 0, bins: new Array(BINS.length + 1).fill(0) }
    for (let k = m - n + 1; k <= m; k++) {
      const b = minutes.get(k)
      if (!b) continue
      out.requests += b.requests; out.s4xx += b.s4xx; out.s429 += b.s429; out.s5xx += b.s5xx
      b.bins.forEach((c, i) => { out.bins[i] += c })
    }
    const timed = out.bins.reduce((a, c) => a + c, 0)
    const pct = q => {
      if (!timed) return null
      let seen = 0
      for (let i = 0; i < out.bins.length; i++) {
        seen += out.bins[i]
        if (seen >= q * timed) return i < BINS.length ? BINS[i] : OPEN_BIN_MS
      }
      return null
    }
    const { bins, ...counts } = out
    return { ...counts, errorRate: out.requests ? out.s5xx / out.requests : 0, p50Ms: pct(0.5), p95Ms: pct(0.95), p99Ms: pct(0.99) }
  }

  function summary() {
    const state = dbState()
    return { ok: state !== 'error', db: state }
  }

  function details(extra = {}) {
    const mem = process.memoryUsage()
    return {
      ...summary(),
      uptimeSeconds: Math.round((now() - started) / 1000),
      dbLastOk: db.okAt && new Date(db.okAt).toISOString(),
      dbLastError: db.errorAt && { at: new Date(db.errorAt).toISOString(), error: db.error },
      requests: { last1m: window(1), last5m: window(5), last15m: window(15) },
      eventLoopMs: { ...lastLoop, nowMax: loop.max / 1e6 },
      memory: { rssBytes: mem.rss, heapUsedBytes: mem.heapUsed, externalBytes: mem.external },
      ...extra,
    }
  }

  return { middleware, watchPool, record, summary, details, window, dbState, stop: () => { clearInterval(loopTimer); loop.disable() } }
}

// A request from this machine: one through Cloudflare carries
// CF-Connecting-IP (Cloudflare sets it on every request it passes on, and a
// visitor can't remove it), and one through a proxy X-Forwarded-For
function isLocalRequest(req) {
  return !req.headers['cf-connecting-ip'] && !req.headers['x-forwarded-for']
}

module.exports = { createHealth, isLocalRequest, isDbOutage, BINS }
