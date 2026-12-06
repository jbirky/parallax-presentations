// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// /admin › Reports: the problems people reported from the app
// (server/services/issue-reports.js), newest first, filtered by status. Each
// shows who sent it, where it happened and a crash's error; its status moves
// it along, and Reply opens an email to whoever left an address.

import { useCallback, useEffect, useState } from 'react'
import { api } from '../utils/api'
import { CATEGORIES } from './ReportProblem'
import * as ui from './adminStyles'

export const STATUSES = [['new', 'New'], ['triaged', 'Triaged'], ['fixed', 'Fixed'], ['wontfix', 'Won’t fix']]
const control = { fontSize: 13, padding: '5px 8px', width: 'auto' }
const categoryLabel = id => CATEGORIES.find(([c]) => c === id)?.[1] || id
const senderLabel = r => (r.sender === 'account' ? (r.name ? `${r.name} · ${r.email}` : r.email) : r.sender === 'guest' ? `Guest${r.email ? ` · ${r.email}` : ''}` : `Signed out${r.email ? ` · ${r.email}` : ''}`)
const when = iso => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

function Report({ report, onStatus }) {
  const [busy, setBusy] = useState(false)
  const c = report.context || {}
  const change = async status => {
    setBusy(true)
    try { await onStatus(report.id, status) } finally { setBusy(false) }
  }
  const reply = report.email && `mailto:${report.email}?subject=${encodeURIComponent(`Re: your Parallax report #${report.id}: ${report.title}`)}`
  return (
    <article style={ui.card} className="admin-report">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'baseline', justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>#{report.id} {report.title}</h3>
        <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {reply && <a href={reply} className="btn btn-secondary" style={{ ...control, textDecoration: 'none' }}>Reply</a>}
          <select className="form-select" aria-label={`Status of report ${report.id}`} value={report.status} disabled={busy}
            onChange={e => change(e.target.value)} style={control}>
            {STATUSES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </span>
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', flexWrap: 'wrap', gap: '4px 12px' }}>
        <span style={ui.chip}>{categoryLabel(report.category)}</span>
        <span>{when(report.createdAt)}</span>
        <span>{senderLabel(report)}</span>
      </div>
      {report.body && <p style={{ margin: 0, fontSize: 13, whiteSpace: 'pre-wrap', color: 'var(--text-primary)' }}>{report.body}</p>}
      {report.expected && <p style={{ margin: 0, fontSize: 13, whiteSpace: 'pre-wrap', color: 'var(--text-secondary)' }}><strong>Expected:</strong> {report.expected}</p>}
      <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '2px 12px', fontSize: 12, color: 'var(--text-secondary)' }}>
        {c.path && <><dt>Page</dt><dd style={{ margin: 0 }}><code>{c.path}</code></dd></>}
        {c.presentationId && <><dt>Presentation</dt><dd style={{ margin: 0 }}><code>{c.presentationId}</code></dd></>}
        {c.mode && <><dt>App</dt><dd style={{ margin: 0 }}>{c.mode}{c.viewport ? ` · ${c.viewport}` : ''}</dd></>}
        {c.userAgent && <><dt>Browser</dt><dd style={{ margin: 0, wordBreak: 'break-word' }}>{c.userAgent}</dd></>}
      </dl>
      {report.error && (
        <details style={{ fontSize: 12 }}>
          <summary style={{ cursor: 'pointer', color: 'var(--hp-tag, #ef4444)' }}>Crash: {report.error.message || 'error'}</summary>
          <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: 11, margin: '6px 0 0', maxHeight: 320, overflow: 'auto' }}>
            {[report.error.stack, report.error.componentStack].filter(Boolean).join('\n\nComponents:\n')}
          </pre>
        </details>
      )}
    </article>
  )
}

export default function AdminReportsPanel() {
  const [status, setStatus] = useState('new')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const load = useCallback(() => {
    setError('')
    api.getAdminReports(status).then(setData, err => setError(err.message))
  }, [status])
  useEffect(() => { load() }, [load])

  const onStatus = async (id, next) => {
    try {
      await api.setReportStatus(id, next)
      load()
    } catch (err) { setError(err.message) }
  }

  const counts = data?.counts || {}
  return (
    <section style={ui.panel} className="admin-reports">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h2 style={ui.h2}>Problem reports</h2>
          <p style={ui.sub}>Sent from Help › Report a problem, the account menu, the shortcuts sheet and the crash screen. Each new one pings ntfy, if NTFY_URL is set.</p>
        </div>
        <select className="form-select" aria-label="Show reports" value={status} onChange={e => setStatus(e.target.value)} style={control}>
          {STATUSES.map(([id, label]) => <option key={id} value={id}>{label}{data ? ` (${counts[id] || 0})` : ''}</option>)}
          <option value="all">All</option>
        </select>
      </div>
      {error && <p role="alert" style={{ ...ui.error, fontSize: 12 }}>{error}</p>}
      {data && !data.reports.length && <p style={ui.sub}>No {status === 'all' ? '' : `${STATUSES.find(([id]) => id === status)?.[1].toLowerCase()} `}reports.</p>}
      <div style={{ display: 'grid', gap: 12 }}>
        {data?.reports.map(r => <Report key={r.id} report={r} onStatus={onStatus} />)}
      </div>
    </section>
  )
}
