// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// /admin › Performance: the nightly performance run's reports
// (e2e/perf/nightly.sh on epyc, server/services/perf-reports.js). What the
// last run measured and what failed, the runs before it, and its dashboard
// page as report.mjs drew it, in a sandboxed frame: its own script draws the
// charts, and it can reach nothing of this page.

import { useEffect, useState } from 'react'
import { api } from '../utils/api'
import * as ui from './adminStyles'

const REPO = 'https://github.com/jbirky/parallax-presentations/commit/'
const when = iso => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
const sha = s => (s ? <a href={REPO + s} target="_blank" rel="noreferrer" style={{ fontFamily: 'var(--font-mono, monospace)' }}>{s.slice(0, 8)}</a> : '—')
const status = r => (r.failing ? `${r.failing} of ${r.metrics} failing` : `all ${r.metrics} within budget`)

export default function AdminPerformancePanel() {
  const [data, setData] = useState(undefined)
  const [error, setError] = useState('')
  useEffect(() => { api.getPerfReports().then(setData, err => setError(err.message)) }, [])

  const header = (
    <>
      <h2 style={ui.h2}>Performance</h2>
      <p style={ui.sub}>The nightly run on epyc: the dev branch’s fixture decks in Chromium (also with the CPU 4x slower), Firefox and WebKit, and the editor’s built size, judged against budgets and the last 14 runs.</p>
    </>
  )
  if (error) return <section style={ui.panel}>{header}<p role="alert" style={{ ...ui.error, fontSize: 13, margin: 0 }}>Couldn’t load the reports: {error}</p></section>
  if (data === undefined) return <section style={ui.panel}>{header}<p style={{ ...ui.sub, margin: 0 }}>Loading…</p></section>
  if (!data.latest) {
    return (
      <section style={ui.panel}>{header}
        <p style={{ fontSize: 13, margin: 0 }}>
          {data.configured
            ? 'No report yet. The nightly run sends one after it measures.'
            : 'Reports aren’t set up on this server. It needs PERF_REPORT_TOKEN, and the nightly run that same token and this server’s address in report.env.'}
        </p>
      </section>
    )
  }

  const { latest, runs } = data
  const dark = document.documentElement.getAttribute('data-theme') === 'dark'
  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <section style={ui.panel} aria-labelledby="admin-perf-latest">
        {header}
        <p id="admin-perf-latest" style={{ fontSize: 14, margin: '0 0 12px', color: 'var(--text-primary)' }}>
          <strong style={{ color: latest.failing.length ? 'var(--hp-tag)' : undefined }}>{status({ ...latest, failing: latest.failing.length })}</strong>
          {' '}· ran {when(latest.at)} at {sha(latest.sha)}
        </p>
        {latest.failing.length > 0 && (
          <ul className="admin-perf-failing" style={{ margin: '0 0 6px', paddingLeft: 18, fontSize: 13, display: 'grid', gap: 3 }}>
            {latest.failing.map(f => <li key={f.key}><code>{f.key}</code>: {f.value ?? '—'} {f.unit}, {f.why}</li>)}
          </ul>
        )}
        {runs.length > 1 && (
          <details style={{ marginTop: 10 }}>
            <summary style={{ cursor: 'pointer', fontSize: 13 }}>Earlier runs ({runs.length - 1})</summary>
            <table style={{ borderCollapse: 'collapse', width: '100%', marginTop: 8 }}>
              <thead><tr><th style={ui.th}>Ran</th><th style={ui.th}>Commit</th><th style={ui.th}>Result</th></tr></thead>
              <tbody>
                {runs.slice(1).map(r => (
                  <tr key={r.at}>
                    <td style={ui.td}>{when(r.at)}</td>
                    <td style={ui.td}>{sha(r.sha)}</td>
                    <td style={{ ...ui.td, color: r.failing ? 'var(--hp-tag)' : undefined }}>{status(r)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        )}
      </section>
      {latest.html && (
        <iframe title="Performance dashboard" srcDoc={latest.html} sandbox="allow-scripts"
          style={{ width: '100%', height: '80vh', minHeight: 520, border: '1px solid var(--border)', background: dark ? '#0b0b0b' : '#f9f9f9', colorScheme: dark ? 'dark' : 'light' }} />
      )}
    </div>
  )
}
