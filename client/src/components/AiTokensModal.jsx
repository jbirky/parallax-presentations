// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// AI access (cloud only): the AI agents that work in the person's whole
// account through the account-level MCP server at /mcp (server/mcp/account.js),
// listing, making and changing their presentations as they can. Most sign in
// (server/mcp/oauth.js): Claude with the parallax plugin, ChatGPT and other MCP
// apps. Those connected apps are listed first, to turn off or allow again.
// For a script or an agent that can't sign in, the person makes a token: names
// it, picks how long it lasts and whether it may change anything, and copies
// it, once; the list below revokes tokens. Opened from the dashboard's account
// menu, AI access.

import { useEffect, useState } from 'react'
import { X, Copy, Bot, Trash2, Power, Laptop } from 'lucide-react'
import { api } from '../utils/api'
import { linkStatus, ago } from './AiLinkModal'
import { useT, Trans } from '../i18n'

const muted = { fontSize: 12, color: 'var(--text-secondary, #6b6b70)', margin: 0, lineHeight: 1.5 }
const codeStyle = { display: 'block', fontSize: 11, padding: '8px 10px', borderRadius: 6, background: 'rgba(127,127,127,0.12)', whiteSpace: 'pre-wrap', wordBreak: 'break-all', margin: '4px 0 0' }
// How long a token lasts, in days (account.aiTokens.lifetimes.<days>)
const LIFETIMES = [30, 90, 365]
const PROD = 'https://parallax-presentations.com'
export const PLUGIN_REPO = 'jbirky/parallax-agent'

// How to use a token: any MCP client that sends headers, such as Claude Code
// with the server added by hand
export function SetupSteps({ secret, server }) {
  return (
    <div>
      <p style={muted}><Trans k="account.aiTokens.setup" vars={{ server, header: 'Authorization: Bearer <token>' }} components={{ code: <code /> }} /></p>
      <code style={codeStyle}>{`claude mcp add --transport http parallax ${server} --header "Authorization: Bearer ${secret}"`}</code>
    </div>
  )
}

export default function AiTokensModal({ onClose }) {
  const t = useT()
  const [tokens, setTokens] = useState(null)
  const [apps, setApps] = useState([])
  const [signIn, setSignIn] = useState(false)
  const [server, setServer] = useState('')
  const [name, setName] = useState('')
  const [days, setDays] = useState(90)
  const [writes, setWrites] = useState(true)
  const [made, setMade] = useState(null) // the token just made, with its secret
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    const got = await api.getAiTokens()
    setTokens(got.tokens)
    setApps(got.apps || [])
    setSignIn(!!got.signIn)
    setServer(got.server)
  }
  useEffect(() => { load().catch(err => setError(err.message)) }, [])

  const act = async fn => {
    setBusy(true)
    setError('')
    try { await fn() } catch (err) { setError(err.message) }
    setBusy(false)
  }
  const make = () => act(async () => {
    const token = await api.createAiToken({ name, days, scopes: writes ? ['decks:read', 'decks:write'] : ['decks:read'] })
    setMade(token)
    setCopied(false)
    await load()
  })
  const copy = () => {
    navigator.clipboard?.writeText(made.secret).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}
      onKeyDown={e => { if (e.key === 'Escape') onClose() }}>
      <div className="modal" role="dialog" aria-labelledby="ai-tokens-title" style={{ width: 540, maxWidth: '92vw', maxHeight: '88vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 id="ai-tokens-title" style={{ margin: 0, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}><Bot size={16} /> {t('account.aiTokens.title')}</h3>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 4 }} aria-label={t('account.aiTokens.close')}><X size={16} /></button>
        </div>
        <p style={muted}>
          {t('account.aiTokens.intro')}
        </p>

        {(signIn || apps.length > 0) && (
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>{t('account.aiTokens.connectedApps')}</div>
            {signIn && server && (
              <p style={{ ...muted, marginBottom: 6 }}>
                {t('account.aiTokens.signInIntro')}{' '}
                {server === `${PROD}/mcp` && <><Trans k="account.aiTokens.signInClaude" vars={{ repo: PLUGIN_REPO }} components={{ code: <code /> }} />{' '}</>}
                <Trans k="account.aiTokens.signInOther" vars={{ server }} components={{ code: <code /> }} />
              </p>
            )}
            {apps.length > 0 && (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                {apps.map(app => (
                  <li key={app.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', opacity: app.off ? 0.6 : 1 }}>
                    <span aria-hidden style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{app.device ? <Laptop size={14} /> : <Bot size={14} />}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {app.name} {app.device ? <span style={{ ...muted, fontSize: 11 }}>{t('account.aiTokens.device')}</span> : app.host && <span style={{ ...muted, fontSize: 11 }}>{app.host}</span>}
                      </div>
                      <div style={{ fontSize: 11, opacity: 0.7 }}>{app.off ? t('account.aiTokens.turnedOff') : app.lastUsedAt ? t('account.aiTokens.signedInUsed', { ago: ago(app.lastUsedAt) }) : t('account.aiTokens.signedIn')}</div>
                    </div>
                    {app.off ? (
                      <button className="btn btn-ghost" disabled={busy} style={{ fontSize: 12 }}
                        onClick={() => act(async () => { await api.allowAiApp(app.id); await load() })}>
                        {t('account.aiTokens.allowAgain')}
                      </button>
                    ) : (
                      // A desktop app is signed out rather than turned off: it signs in anew
                      <button className="btn btn-ghost" disabled={busy} style={{ padding: 4, color: 'var(--danger)' }}
                        title={t(app.device ? 'account.aiTokens.signOutDeviceTitle' : 'account.aiTokens.turnOffTitle')}
                        aria-label={t(app.device ? 'account.aiTokens.signOutDeviceLabel' : 'account.aiTokens.turnOffLabel', { name: app.name })}
                        onClick={() => {
                          if (!confirm(t(app.device ? 'account.aiTokens.signOutDeviceConfirm' : 'account.aiTokens.turnOffConfirm', { name: app.name }))) return
                          act(async () => { await api.revokeAiToken(app.id); await load() })
                        }}>
                        <Power size={14} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: -8 }}>{t('account.aiTokens.tokens')}</div>
        <p style={muted}>{t('account.aiTokens.tokensNote')}</p>
        {made ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 14, borderRadius: 8, background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.3)' }}>
            <p style={muted}><Trans k="account.aiTokens.copyNow" vars={{ name: made.name }} components={{ b: <strong /> }} /></p>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="prop-input" readOnly value={made.secret} style={{ flex: 1, minWidth: 0 }} onFocus={e => e.target.select()} aria-label={t('account.aiTokens.tokenLabel')} />
              <button className="btn btn-secondary" onClick={copy} style={{ flexShrink: 0 }}><Copy size={13} /> {copied ? t('account.aiTokens.copied') : t('account.aiTokens.copy')}</button>
            </div>
            <SetupSteps secret={made.secret} server={made.server} />
            <button className="btn btn-ghost" style={{ alignSelf: 'flex-start', fontSize: 12 }} onClick={() => setMade(null)}>{t('account.aiTokens.another')}</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <label style={{ flex: '1 1 180px', display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
                {t('account.aiTokens.name')}
                <input className="prop-input" value={name} maxLength={40} onChange={e => setName(e.target.value)} placeholder={t('account.aiTokens.namePlaceholder')}
                  onKeyDown={e => { if (e.key === 'Enter' && name.trim() && !busy) make() }} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
                {t('account.aiTokens.lasts')}
                <select className="prop-input" value={String(days)} onChange={e => setDays(Number(e.target.value))}>
                  {LIFETIMES.map(d => <option key={d} value={String(d)}>{t(`account.aiTokens.lifetimes.${d}`)}</option>)}
                </select>
              </label>
              <button className="btn btn-primary" disabled={busy || !name.trim()} onClick={make}>{t('account.aiTokens.make')}</button>
            </div>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12 }}>
              <input type="checkbox" checked={writes} onChange={e => setWrites(e.target.checked)} />
              {t('account.aiTokens.writes')}
            </label>
          </div>
        )}

        <div>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>{t('account.aiTokens.yours')}</div>
          {tokens === null ? <p style={muted}>{t('account.aiTokens.loading')}</p> : !tokens.length ? <p style={muted}>{t('account.aiTokens.none')}</p> : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
              {tokens.map(token => (
                <li key={token.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0' }}>
                  <span aria-hidden style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Bot size={14} /></span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {token.name} <span style={{ ...muted, fontSize: 11 }}>…{token.hint}{token.scopes.includes('decks:write') ? '' : ` · ${t('account.aiTokens.readsOnly')}`}</span>
                    </div>
                    <div style={{ fontSize: 11, color: token.expired ? '#d97706' : undefined, opacity: token.expired ? 1 : 0.7 }}>{linkStatus(token)}</div>
                  </div>
                  <button className="btn btn-ghost" disabled={busy} title={t('account.aiTokens.revokeTitle')} aria-label={t('account.aiTokens.revokeLabel', { name: token.name })} style={{ padding: 4, color: 'var(--danger)' }}
                    onClick={() => {
                      if (!confirm(t('account.aiTokens.revokeConfirm', { name: token.name }))) return
                      act(async () => {
                        await api.revokeAiToken(token.id)
                        if (made?.id === token.id) setMade(null)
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
        {server && !made && <p style={muted}>{t('account.aiTokens.sendTo', { server })}</p>}
        {error && <p role="alert" style={{ ...muted, color: '#dc2626' }}>{error}</p>}
      </div>
    </div>
  )
}
