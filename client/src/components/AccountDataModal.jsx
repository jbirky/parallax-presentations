// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Your data (cloud only), from the dashboard's account menu: news email yes
// or no, download everything in the account as one zip, and delete the account. Deleting is
// scheduled 30 days ahead (server/services/account-deletion.js): until then
// the account works, and Keep my account cancels it. The owner of a team with
// others in it hands the team over first, in Teams.

import { useEffect, useState } from 'react'
import { X, Download, Trash2, Database } from 'lucide-react'
import { api } from '../utils/api'
import { useI18n, Trans } from '../i18n'

const muted = { fontSize: 12, color: 'var(--text-secondary, #6b6b70)', margin: 0, lineHeight: 1.5 }
const heading = { fontSize: 13, fontWeight: 600, margin: 0 }

// locale: the language showing (useI18n); English by default
export const formatDay = (iso, locale = 'en-US') => new Date(iso).toLocaleDateString(locale, { month: 'long', day: 'numeric', year: 'numeric' })

export default function AccountDataModal({ onClose, onChanged, onManageTeams }) {
  const { t, locale } = useI18n()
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
          <h3 id="account-data-title" style={{ margin: 0, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}><Database size={16} /> {t('account.data.title')}</h3>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 4 }} aria-label={t('account.data.close')}><X size={16} /></button>
        </div>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h4 style={heading}>{t('account.data.email')}</h4>
          <label style={{ ...muted, display: 'flex', gap: 8, alignItems: 'flex-start', cursor: 'pointer' }}>
            <input type="checkbox" checked={!!news} disabled={news === null || !!scheduled} onChange={e => toggleNews(e.target.checked)}
              style={{ marginTop: 2, flexShrink: 0 }} aria-label={t('account.data.newsLabel')} />
            <span>
              {t('account.data.news')}{scheduled ? ` ${t('account.data.newsOff')}` : ''}
            </span>
          </label>
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 16, borderTop: '1px solid var(--border, rgba(127,127,127,0.25))' }}>
          <h4 style={heading}>{t('account.data.download')}</h4>
          <p style={muted}>
            {t('account.data.downloadNote')}
          </p>
          <div>
            <button className="btn btn-secondary" onClick={download} disabled={downloading}>
              <Download size={13} /> {downloading ? t('account.data.starting') : t('account.data.download')}
            </button>
          </div>
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 16, borderTop: '1px solid var(--border, rgba(127,127,127,0.25))' }}>
          <h4 style={{ ...heading, color: 'var(--danger)' }}>{t('account.data.delete')}</h4>
          {!summary ? (
            <p style={muted}>{error ? '' : t('account.data.loading')}</p>
          ) : scheduled ? (
            <>
              <p style={muted}>
                <Trans k="account.data.scheduled" vars={{ date: formatDay(scheduled, locale) }} components={{ b: <strong /> }} />
              </p>
              <div>
                <button className="btn btn-primary" disabled={busy} onClick={() => act(() => api.cancelAccountDeletion())}>
                  {t('account.data.keep')}
                </button>
              </div>
              <p style={muted}>{t('account.data.linksStayOff')}</p>
            </>
          ) : blocked ? (
            <>
              <p style={muted}>
                {t('account.data.blocked', { count: summary.blockingTeams.length, teams: summary.blockingTeams.map(team => team.name).join(', ') })}
              </p>
              {onManageTeams && (
                <div><button className="btn btn-secondary" onClick={() => onManageTeams(summary.blockingTeams[0].id)}>{t('account.data.openTeams')}</button></div>
              )}
            </>
          ) : !asking ? (
            <>
              <p style={muted}>
                {t('account.data.grace', { days: summary.graceDays })}
              </p>
              <div>
                <button className="btn btn-ghost" style={{ color: 'var(--danger)' }} onClick={() => setAsking(true)}>
                  <Trash2 size={13} /> {t('account.data.ask')}
                </button>
              </div>
            </>
          ) : (
            <>
              <p style={muted}>{t('account.data.deletes', { days: summary.graceDays })}</p>
              <ul style={{ ...muted, paddingLeft: 18, margin: 0 }}>
                <li>
                  {summary.shared > 0
                    ? t('account.data.presentationsShared', { count: summary.presentations, shared: summary.shared })
                    : t('account.data.presentations', { count: summary.presentations })}
                </li>
                <li>{t('account.data.otherData')}</li>
                <li>{t('account.data.signIn')}</li>
              </ul>
              {summary.team_presentations > 0 && (
                <p style={muted}>
                  {t('account.data.teamPresentations', { count: summary.team_presentations })}
                </p>
              )}
              <p style={muted}>{t('account.data.linksOff')}</p>
              <label style={{ ...muted, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span><Trans k="account.data.typeToConfirm" vars={{ email: summary.email }} components={{ b: <strong /> }} /></span>
                <input className="prop-input" value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="off" spellCheck={false}
                  aria-label={t('account.data.emailLabel')} />
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary" style={{ background: 'var(--danger)', borderColor: 'var(--danger)' }} disabled={!matches || busy}
                  onClick={() => act(() => api.requestAccountDeletion(confirm))}>
                  {t('account.data.confirmDelete', { days: summary.graceDays })}
                </button>
                <button className="btn btn-ghost" onClick={() => { setAsking(false); setConfirm('') }}>{t('account.data.cancel')}</button>
              </div>
            </>
          )}
        </section>

        {error && <p role="alert" style={{ ...muted, color: 'var(--danger)' }}>{error}</p>}
      </div>
    </div>
  )
}
