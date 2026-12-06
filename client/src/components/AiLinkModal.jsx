// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// AI collaborator links (cloud only, the owner's): a link to this
// presentation that an AI chat app (Claude, ChatGPT, …) adds as a connector,
// so the AI can read and change the slides (server/mcp). The owner names a
// link, picks how long it lasts, and copies it, once; the list below renews
// and revokes links.

import { useEffect, useState } from 'react'
import { X, Copy, Bot, RefreshCw, Trash2 } from 'lucide-react'
import { api } from '../utils/api'
import { useT, Trans, tActive, intlLocale } from '../i18n'

const muted = { fontSize: 12, color: '#a0a0b0', margin: 0, lineHeight: 1.5 }
const inputStyle = { flex: 1, minWidth: 0, padding: '8px 12px', borderRadius: 6, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 13, boxSizing: 'border-box' }
const LIFETIMES = [7, 30, 90, null]

const dateOf = iso => new Date(iso).toLocaleDateString(intlLocale(), { month: 'short', day: 'numeric', year: 'numeric' })
export function ago(iso) {
  const minutes = Math.round((Date.now() - new Date(iso)) / 60000)
  if (minutes < 2) return tActive('dialogs.aiLink.ago.justNow')
  if (minutes < 60) return tActive('dialogs.aiLink.ago.minutes', { count: minutes })
  if (minutes < 48 * 60) return tActive('dialogs.aiLink.ago.hours', { count: Math.round(minutes / 60) })
  return dateOf(iso)
}
export function linkStatus(link) {
  const expiry = link.expired ? tActive('dialogs.aiLink.status.expired') : link.expiresAt ? tActive('dialogs.aiLink.status.expires', { date: dateOf(link.expiresAt) }) : tActive('dialogs.aiLink.status.never')
  return link.lastUsedAt ? tActive('dialogs.aiLink.status.used', { expiry, ago: ago(link.lastUsedAt) }) : tActive('dialogs.aiLink.status.notUsed', { expiry })
}

// Where the link goes in each app
export function ConnectSteps({ url }) {
  const step = { margin: '0 0 8px', fontSize: 12, color: '#c8c8d4', lineHeight: 1.5 }
  return (
    <div>
      <p style={step}><Trans k="dialogs.aiLink.steps.claude" components={{ b: <strong /> }} /></p>
      <p style={step}><Trans k="dialogs.aiLink.steps.claudeCode" components={{ b: <strong /> }} /> <code style={{ fontSize: 11, wordBreak: 'break-all' }}>claude mcp add --transport http parallax {url}</code></p>
      <p style={step}><Trans k="dialogs.aiLink.steps.chatgpt" components={{ b: <strong /> }} /></p>
      <p style={{ ...step, marginBottom: 0 }}><Trans k="dialogs.aiLink.steps.pasted" /></p>
    </div>
  )
}

export default function AiLinkModal({ presentationId, onClose }) {
  const t = useT()
  const [links, setLinks] = useState(null)
  const [name, setName] = useState('Claude')
  const [days, setDays] = useState(30)
  const [made, setMade] = useState(null) // the link just made, with its URL
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = async () => setLinks((await api.getAiLinks(presentationId)).links)
  useEffect(() => { load().catch(err => setError(err.message)) }, [presentationId]) // eslint-disable-line react-hooks/exhaustive-deps

  const act = async fn => {
    setBusy(true)
    setError('')
    try { await fn() } catch (err) { setError(err.message) }
    setBusy(false)
  }
  const make = () => act(async () => {
    const link = await api.createAiLink(presentationId, { name, days })
    setMade(link)
    setCopied(false)
    await load()
  })
  const copy = () => {
    navigator.clipboard?.writeText(made.url).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      onKeyDown={e => { if (e.key === 'Escape') onClose() }}>
      <div role="dialog" aria-labelledby="ai-links-title" style={{ background: '#1e1e2e', borderRadius: 12, padding: 24, width: 480, maxWidth: '92vw', maxHeight: '88vh', overflowY: 'auto', boxShadow: '0 8px 32px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 id="ai-links-title" style={{ margin: 0, fontSize: 16, color: '#e0e0e0', display: 'flex', alignItems: 'center', gap: 8 }}><Bot size={16} /> {t('dialogs.aiLink.title')}</h3>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 4 }} aria-label={t('common.close')}><X size={16} /></button>
        </div>
        <p style={muted}>{t('dialogs.aiLink.intro')}</p>

        {made ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 14, borderRadius: 8, background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.3)' }}>
            <p style={{ ...muted, color: '#e0e0e0' }}><Trans k="dialogs.aiLink.copyNow" vars={{ name: made.name }} components={{ b: <strong /> }} /></p>
            <div style={{ display: 'flex', gap: 8 }}>
              <input readOnly value={made.url} style={inputStyle} onFocus={e => e.target.select()} aria-label={t('dialogs.aiLink.linkLabel')} />
              <button className="btn btn-secondary" onClick={copy} style={{ flexShrink: 0 }}><Copy size={13} /> {copied ? t('common.copied') : t('common.copy')}</button>
            </div>
            <ConnectSteps url={made.url} />
            <button className="btn btn-ghost" style={{ alignSelf: 'flex-start', fontSize: 12 }} onClick={() => setMade(null)}>{t('dialogs.aiLink.makeAnother')}</button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <label style={{ flex: '1 1 160px', display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#a0a0b0' }}>
              {t('common.name')}
              <input value={name} maxLength={40} onChange={e => setName(e.target.value)} style={inputStyle} placeholder="Claude"
                onKeyDown={e => { if (e.key === 'Enter' && name.trim() && !busy) make() }} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#a0a0b0' }}>
              {t('dialogs.aiLink.lasts')}
              <select className="prop-input" value={days === null ? 'never' : String(days)} onChange={e => setDays(e.target.value === 'never' ? null : Number(e.target.value))}
                style={{ padding: '7px 8px' }}>
                {LIFETIMES.map(d => <option key={String(d)} value={d === null ? 'never' : String(d)}>{d === null ? t('dialogs.aiLink.lifetime.never') : t('dialogs.aiLink.lifetime.days', { count: d })}</option>)}
              </select>
            </label>
            <button className="btn btn-primary" disabled={busy || !name.trim()} onClick={make}>{t('dialogs.aiLink.make')}</button>
          </div>
        )}

        <div>
          <div style={{ fontSize: 12, color: '#a0a0b0', fontWeight: 600, marginBottom: 6 }}>{t('dialogs.aiLink.listTitle')}</div>
          {links === null ? <p style={muted}>{t('common.loading')}</p> : !links.length ? <p style={muted}>{t('dialogs.aiLink.noneYet')}</p> : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
              {links.map(link => (
                <li key={link.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0' }}>
                  <span aria-hidden style={{ width: 28, height: 28, borderRadius: '50%', background: '#3a3a52', color: '#c7d2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Bot size={14} /></span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, color: '#e0e0e0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {link.name} <span style={{ color: '#a0a0b0', fontSize: 11 }}>…{link.hint}</span>
                    </div>
                    <div style={{ fontSize: 11, color: link.expired ? '#f59e0b' : '#a0a0b0' }}>{linkStatus(link)}</div>
                  </div>
                  {(link.expired || link.expiresAt) && (
                    <button className="btn btn-ghost" disabled={busy} title={t('dialogs.aiLink.renewTitle')} aria-label={t('dialogs.aiLink.renew', { name: link.name })} style={{ padding: 4 }}
                      onClick={() => act(async () => { await api.renewAiLink(presentationId, link.id, 30); await load() })}>
                      <RefreshCw size={14} />
                    </button>
                  )}
                  <button className="btn btn-ghost" disabled={busy} title={t('dialogs.aiLink.revokeTitle')} aria-label={t('dialogs.aiLink.revoke', { name: link.name })} style={{ padding: 4, color: 'var(--danger)' }}
                    onClick={() => {
                      if (!confirm(t('dialogs.aiLink.revokeConfirm', { name: link.name }))) return
                      act(async () => {
                        await api.revokeAiLink(presentationId, link.id)
                        if (made?.id === link.id) setMade(null)
                        await load()
                      })
                    }}>
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {error && <p role="alert" style={{ ...muted, color: '#f87171' }}>{error}</p>}
      </div>
    </div>
  )
}
