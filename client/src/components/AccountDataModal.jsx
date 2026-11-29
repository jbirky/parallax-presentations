// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// Your data (cloud only), from the dashboard's account menu: news email yes
// or no, download everything in the account as one zip, and delete the account. Deleting is
// scheduled 30 days ahead (server/services/account-deletion.js): until then
// the account works, and Keep my account cancels it. The owner of a team with
// others in it hands the team over first, in Teams.

import { useEffect, useState } from 'react'
import { X, Download, Trash2, Database } from 'lucide-react'
import { api } from '../utils/api'

const muted = { fontSize: 12, color: 'var(--text-secondary, #6b6b70)', margin: 0, lineHeight: 1.5 }
const heading = { fontSize: 13, fontWeight: 600, margin: 0 }

export const formatDay = iso => new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

export default function AccountDataModal({ onClose, onChanged, onManageTeams }) {
  const [summary, setSummary] = useState(null)
  const [confirm, setConfirm] = useState('')
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { api.getAccountDeletion().then(setSummary).catch(err => setError(err.message)) }, [])

  // News and offers by email (server/services/marketing.js)
  const [news, setNews] = useState(null)
  useEffect(() => { api.getEmailPreferences().then(c => setNews(c.optedIn)).catch(() => {}) }, [])
  const toggleNews = async on => {
    setError('')
    setNews(on)
    try { setNews((await api.setEmailPreferences(on)).optedIn) } catch (err) { setNews(!on); setError(err.message) }
  }

  const download = async () => {
    setError('')
    setDownloading(true)
    try {
      const { url } = await api.startAccountExport()
      // The browser downloads the zip itself, as the server writes it
      const a = document.createElement('a')
      a.href = url
      a.rel = 'noopener'
      document.body.appendChild(a)
      a.click()
      a.remove()
    } catch (err) { setError(err.message) }
    setTimeout(() => setDownloading(false), 3000)
  }

  const act = async fn => {
    setBusy(true)
    setError('')
    try {
      const next = await fn()
      setSummary(next)
      onChanged?.(next.scheduledAt)
    } catch (err) {
      setError(err.message)
      if (err.blockingTeams) setSummary(s => ({ ...s, blockingTeams: err.blockingTeams }))
    }
    setBusy(false)
  }

  const scheduled = summary?.scheduledAt
  const blocked = summary?.blockingTeams?.length > 0
  const matches = summary && confirm.trim().toLowerCase() === summary.email.toLowerCase()

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}
      onKeyDown={e => { if (e.key === 'Escape') onClose() }}>
      <div className="modal" role="dialog" aria-labelledby="account-data-title" style={{ width: 520, maxWidth: '92vw', maxHeight: '88vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 id="account-data-title" style={{ margin: 0, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}><Database size={16} /> Your data</h3>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 4 }} aria-label="Close"><X size={16} /></button>
        </div>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h4 style={heading}>Email</h4>
          <label style={{ ...muted, display: 'flex', gap: 8, alignItems: 'flex-start', cursor: 'pointer' }}>
            <input type="checkbox" checked={!!news} disabled={news === null || !!scheduled} onChange={e => toggleNews(e.target.checked)}
              style={{ marginTop: 2, flexShrink: 0 }} aria-label="Email me news and offers" />
            <span>
              Email me news and offers from Parallax, a few times a year. Email about your account, such as team
              invitations, comes either way.{scheduled ? ' Off while your account is due to be deleted.' : ''}
            </span>
          </label>
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 16, borderTop: '1px solid var(--border, rgba(127,127,127,0.25))' }}>
          <h4 style={heading}>Download everything</h4>
          <p style={muted}>
            One zip of your account: each presentation as Parallax saves it and as a web page, with its files,
            and your datasets, themes and fonts. A large account takes a while.
          </p>
          <div>
            <button className="btn btn-secondary" onClick={download} disabled={downloading}>
              <Download size={13} /> {downloading ? 'Starting…' : 'Download everything'}
            </button>
          </div>
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 16, borderTop: '1px solid var(--border, rgba(127,127,127,0.25))' }}>
          <h4 style={{ ...heading, color: 'var(--danger)' }}>Delete your account</h4>
          {!summary ? (
            <p style={muted}>{error ? '' : 'Loading…'}</p>
          ) : scheduled ? (
            <>
              <p style={muted}>
                Your account and everything in it will be deleted on <strong>{formatDay(scheduled)}</strong>.
                Until then it works as before, and you can download everything above.
              </p>
              <div>
                <button className="btn btn-primary" disabled={busy} onClick={() => act(() => api.cancelAccountDeletion())}>
                  Keep my account
                </button>
              </div>
              <p style={muted}>Share links and AI tokens turned off when you asked stay off; turn them on again if you want them.</p>
            </>
          ) : blocked ? (
            <>
              <p style={muted}>
                You own {summary.blockingTeams.map(t => t.name).join(', ')}, with other people in {summary.blockingTeams.length === 1 ? 'it' : 'them'}.
                Hand {summary.blockingTeams.length === 1 ? 'it' : 'each'} to one of its admins in Teams first, then come back here.
              </p>
              {onManageTeams && (
                <div><button className="btn btn-secondary" onClick={() => onManageTeams(summary.blockingTeams[0].id)}>Open Teams</button></div>
              )}
            </>
          ) : !asking ? (
            <>
              <p style={muted}>
                Your account is deleted {summary.graceDays} days after you ask. Until then you can change your mind.
              </p>
              <div>
                <button className="btn btn-ghost" style={{ color: 'var(--danger)' }} onClick={() => setAsking(true)}>
                  <Trash2 size={13} /> Delete my account…
                </button>
              </div>
            </>
          ) : (
            <>
              <p style={muted}>In {summary.graceDays} days, Parallax deletes:</p>
              <ul style={{ ...muted, paddingLeft: 18, margin: 0 }}>
                <li>
                  your {summary.presentations} presentation{summary.presentations === 1 ? '' : 's'}, their versions and files
                  {summary.shared > 0 && <>, including {summary.shared} shared with others, who lose access</>}
                </li>
                <li>your datasets, themes, fonts, folders and connected services</li>
                <li>your sign-in, and any subscription (it stops renewing now)</li>
              </ul>
              {summary.team_presentations > 0 && (
                <p style={muted}>
                  The {summary.team_presentations} presentation{summary.team_presentations === 1 ? '' : 's'} you made in teams stay with {summary.team_presentations === 1 ? 'its team' : 'their teams'}, passing to each team&apos;s owner.
                </p>
              )}
              <p style={muted}>Share links, AI collaborator links and AI tokens turn off now. Backups age out within a year.</p>
              <label style={{ ...muted, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span>Type <strong>{summary.email}</strong> to confirm</span>
                <input className="prop-input" value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="off" spellCheck={false}
                  aria-label="Your email address" />
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary" style={{ background: 'var(--danger)', borderColor: 'var(--danger)' }} disabled={!matches || busy}
                  onClick={() => act(() => api.requestAccountDeletion(confirm))}>
                  Delete my account in {summary.graceDays} days
                </button>
                <button className="btn btn-ghost" onClick={() => { setAsking(false); setConfirm('') }}>Cancel</button>
              </div>
            </>
          )}
        </section>

        {error && <p role="alert" style={{ ...muted, color: 'var(--danger)' }}>{error}</p>}
      </div>
    </div>
  )
}
