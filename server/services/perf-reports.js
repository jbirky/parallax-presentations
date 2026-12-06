// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The nightly performance run's reports (e2e/perf/report.mjs --summary),
// which nightly.sh sends with PERF_REPORT_TOKEN, for /admin's Performance
// tab: what each run measured and what failed, and the latest run's
// dashboard page.

const crypto = require('crypto')

const KEEP = 60
const MAX_HTML = 4 * 1024 * 1024
const MAX_FAILING = 500

class PerfReportError extends Error {
  constructor(message, status = 400) { super(message); this.status = status }
}

// Whether a request carries the token, compared in constant time; never
// when the server has none
function authorized(header, token = process.env.PERF_REPORT_TOKEN) {
  if (!token) return false
  const given = crypto.createHash('sha256').update(String(header || '').replace(/^Bearer\s+/i, '')).digest()
  const expected = crypto.createHash('sha256').update(token).digest()
  return crypto.timingSafeEqual(given, expected)
}

function clean(body) {
  if (!body || typeof body !== 'object') throw new PerfReportError('Send the report as JSON')
  const at = new Date(body.at)
  if (!body.at || Number.isNaN(at.getTime())) throw new PerfReportError('The report needs the time it ran (at)')
  if (typeof body.html !== 'string' || !body.html.trim()) throw new PerfReportError('The report needs its dashboard (html)')
  if (body.html.length > MAX_HTML) throw new PerfReportError('The dashboard is too large', 413)
  const failing = Array.isArray(body.failing) ? body.failing.slice(0, MAX_FAILING).map(f => ({
    key: String(f?.key ?? '').slice(0, 200),
    value: Number.isFinite(f?.value) ? f.value : null,
    unit: String(f?.unit ?? '').slice(0, 20),
    why: String(f?.why ?? '').slice(0, 200),
  })) : []
  return {
    at: at.toISOString(),
    sha: String(body.sha ?? '').replace(/[^0-9a-f]/gi, '').slice(0, 40),
    metrics: Number.isInteger(body.metrics) && body.metrics >= 0 ? body.metrics : 0,
    failing,
    html: body.html,
  }
}

// Keeps a report (the same run sent again replaces it), keeps the page of
// the newest run only, and drops the oldest runs past KEEP
async function save(storage, body) {
  const r = clean(body)
  await storage.query(
    `INSERT INTO perf_reports (run_at, sha, metrics, failing, html) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (run_at) DO UPDATE SET sha = EXCLUDED.sha, metrics = EXCLUDED.metrics, failing = EXCLUDED.failing, html = EXCLUDED.html, received_at = NOW()`,
    [r.at, r.sha, r.metrics, JSON.stringify(r.failing), r.html],
  )
  // Only the newest page is shown, and each charts the history before it
  await storage.query('UPDATE perf_reports SET html = NULL WHERE html IS NOT NULL AND run_at < (SELECT MAX(run_at) FROM perf_reports)')
  await storage.query(`DELETE FROM perf_reports WHERE id NOT IN (SELECT id FROM perf_reports ORDER BY run_at DESC LIMIT ${KEEP})`)
  return { at: r.at, sha: r.sha, metrics: r.metrics, failing: r.failing.length }
}

// The runs kept, newest first, and the newest one's failures and page;
// { configured: false } when no token is set and nothing was ever sent
async function overview(storage) {
  const { rows } = await storage.query('SELECT run_at, sha, metrics, failing, received_at FROM perf_reports ORDER BY run_at DESC')
  const configured = Boolean(process.env.PERF_REPORT_TOKEN) || rows.length > 0
  if (!rows.length) return { configured, runs: [], latest: null }
  const { rows: [page] } = await storage.query('SELECT html FROM perf_reports WHERE run_at = $1', [rows[0].run_at])
  const runs = rows.map(r => ({ at: r.run_at.toISOString(), sha: r.sha, metrics: r.metrics, failing: r.failing.length }))
  return { configured, runs, latest: { ...runs[0], receivedAt: rows[0].received_at.toISOString(), failing: rows[0].failing, html: page?.html ?? null } }
}

module.exports = { save, overview, authorized, PerfReportError, KEEP }
