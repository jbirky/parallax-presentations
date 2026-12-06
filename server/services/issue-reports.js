// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Problems people report from the app (migration 037), cloud only: POST
// /api/reports takes one from anyone, signed in, a guest or signed out, at
// most LIMIT an hour from one account or address. Admins list them in /admin
// › Reports and move each through STATUSES. A new report pings NTFY_URL, if
// set, with its number and category only: what people wrote stays here.
// (Self-hosted, the dialog opens a GitHub issue instead.)

const CATEGORIES = [
  ['bug', 'Something doesn’t work'],
  ['presenting', 'Presenting'],
  ['export', 'Import or export'],
  ['collaboration', 'Working with others'],
  ['ai', 'AI agents'],
  ['other', 'Something else'],
]
const STATUSES = ['new', 'triaged', 'fixed', 'wontfix']
const MODES = ['cloud', 'selfhosted', 'desktop']

const MAX = { title: 200, body: 5000, expected: 2000, email: 254, path: 500, userAgent: 400, message: 1000, stack: 8000 }
const LIMIT = 5
const WINDOW_MS = 60 * 60 * 1000

class ReportError extends Error {
  constructor(message, status = 400) { super(message); this.status = status }
}

const text = (v, max) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null)
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Where it happened, keeping only what's known: the path without its query
// string or hash (they can hold tokens), and an MCP link's secret cut out
function cleanContext(c = {}) {
  if (!c || typeof c !== 'object') c = {}
  const out = {}
  const path = text(c.path, MAX.path)
  if (path) out.path = path.split(/[?#]/)[0].replace(/^\/mcp\/[^/]+/, '/mcp/…')
  if (typeof c.presentationId === 'string' && UUID.test(c.presentationId)) out.presentationId = c.presentationId
  const ua = text(c.userAgent, MAX.userAgent)
  if (ua) out.userAgent = ua
  if (typeof c.viewport === 'string' && /^\d{1,5}x\d{1,5}$/.test(c.viewport)) out.viewport = c.viewport
  if (MODES.includes(c.mode)) out.mode = c.mode
  return out
}

function cleanError(e) {
  if (!e || typeof e !== 'object') return null
  const out = {}
  const message = text(e.message, MAX.message)
  if (message) out.message = message
  const stack = text(e.stack, MAX.stack)
  if (stack) out.stack = stack
  const componentStack = text(e.componentStack, MAX.stack)
  if (componentStack) out.componentStack = componentStack
  return Object.keys(out).length ? out : null
}

// A report from a request body, checked: { category, title, body, expected,
// email, context, error }; a title is needed, the rest is optional
function cleanReport(b = {}) {
  const category = CATEGORIES.some(([id]) => id === b.category) ? b.category : 'other'
  const title = text(b.title, MAX.title)
  if (!title) throw new ReportError('Say in a few words what went wrong')
  const email = text(b.email, MAX.email)
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ReportError('That email address doesn’t look right')
  return {
    category, title, email,
    body: text(b.body, MAX.body) || '',
    expected: text(b.expected, MAX.expected),
    context: cleanContext(b.context),
    error: cleanError(b.error),
  }
}

// At most LIMIT reports an hour for each key (an account, or an address)
function createLimiter({ limit = LIMIT, windowMs = WINDOW_MS, now = Date.now } = {}) {
  const hits = new Map()
  return function allow(key) {
    const t = now()
    const recent = (hits.get(key) || []).filter(at => t - at < windowMs)
    if (recent.length >= limit) { hits.set(key, recent); return false }
    recent.push(t)
    hits.set(key, recent)
    if (hits.size > 10000) for (const [k, v] of hits) if (!v.some(at => t - at < windowMs)) hits.delete(k)
    return true
  }
}

// sender: 'account', 'guest' or 'anonymous'. A guest's account is deleted
// when their session ends, so their report isn't tied to it.
async function createReport(storage, { userId, sender, report }) {
  const { rows } = await storage.query(
    `INSERT INTO issue_reports (user_id, sender, email, category, title, body, expected, context, error)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id, created_at`,
    [sender === 'account' ? userId : null, sender, report.email, report.category, report.title, report.body,
      report.expected, JSON.stringify(report.context), report.error ? JSON.stringify(report.error) : null]
  )
  return { id: Number(rows[0].id), createdAt: rows[0].created_at }
}

const rowToReport = r => ({
  id: Number(r.id), sender: r.sender, email: r.email || r.account_email || null, name: r.account_name || null,
  category: r.category, title: r.title, body: r.body, expected: r.expected,
  context: r.context || {}, error: r.error, status: r.status, createdAt: r.created_at, updatedAt: r.updated_at,
})

// Newest first; status 'all' or one of STATUSES. Also the count in each status.
async function listReports(storage, { status = 'new', limit = 200 } = {}) {
  const where = STATUSES.includes(status) ? 'WHERE r.status = $1' : ''
  const params = where ? [status, limit] : [limit]
  const { rows } = await storage.query(
    `SELECT r.*, u.email AS account_email, u.name AS account_name
       FROM issue_reports r LEFT JOIN users u ON u.id = r.user_id
       ${where} ORDER BY r.created_at DESC LIMIT $${params.length}`,
    params
  )
  const { rows: counts } = await storage.query('SELECT status, count(*)::int AS n FROM issue_reports GROUP BY status')
  return {
    reports: rows.map(rowToReport),
    counts: Object.fromEntries(STATUSES.map(s => [s, counts.find(c => c.status === s)?.n || 0])),
  }
}

async function setStatus(storage, id, status) {
  if (!STATUSES.includes(status)) throw new ReportError(`“${status}” isn’t a status`)
  const { rows } = await storage.query(
    'UPDATE issue_reports SET status = $2, updated_at = NOW() WHERE id = $1 RETURNING id, status, updated_at', [id, status]
  )
  if (!rows.length) throw new ReportError('No such report', 404)
  return { id: Number(rows[0].id), status: rows[0].status, updatedAt: rows[0].updated_at }
}

// Pings the admin's phone through ntfy, without what was written
async function notify({ id, category }, { url = process.env.NTFY_URL, origin = '', fetchImpl = globalThis.fetch } = {}) {
  if (!url) return false
  try {
    const label = CATEGORIES.find(([c]) => c === category)?.[1] || category
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: { Title: `Parallax: problem report #${id}`, Tags: 'bug', ...(origin ? { Click: `${origin}/admin#reports` } : {}) },
      body: `${label}. Read it in /admin › Reports.`,
    })
    return res.ok
  } catch (err) {
    console.error('Report notification failed:', err.message)
    return false
  }
}

module.exports = { CATEGORIES, STATUSES, LIMIT, ReportError, cleanReport, cleanContext, createLimiter, createReport, listReports, setStatus, notify }
