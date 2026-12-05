// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// /oauth/consent, with Better Auth: an AI app (claude.ai, ChatGPT, …)
// signing in to Parallax's MCP server asks to work in the account. Better
// Auth sends the person here, signed in, with a signed query naming the app
// and what it asks for (server/auth's mcp plugin); Allow or Deny goes back
// to the app. Shown once per app, until consent is removed.

import { useEffect, useState } from 'react'
import { Bot, Check } from 'lucide-react'
import { useSession } from '../auth'
import * as betterAuth from '../auth/betterAuth'
import { Avatar } from '../components/AccountMenu'
import BetaBadge from '../components/BetaBadge'
import { Trans, useT } from '../i18n'

// The scopes shown, each with what it lets the app see in plain words
// (pages.consent.scopes.<id>); access to presentations comes with any
// sign-in to /mcp
const SCOPES = ['profile', 'email', 'offline_access']

export default function OAuthConsent() {
  const t = useT()
  const { user } = useSession()
  const query = new URLSearchParams(window.location.search)
  const clientId = query.get('client_id') || ''
  const scopes = (query.get('scope') || '').split(' ').filter(s => SCOPES.includes(s))
  const [client, setClient] = useState(null)
  const [error, setError] = useState(query.has('sig') ? '' : t('pages.consent.notHere'))
  const [busy, setBusy] = useState(null)

  useEffect(() => {
    if (!clientId) return
    betterAuth.publicClient(clientId).then(setClient).catch(err => setError(err.message))
  }, [clientId])

  // claude.ai's document lives on claude.ai, ChatGPT's on chatgpt.com: the
  // host says who it is, whatever name the document gives. An app that
  // registered itself (DCR) names itself as it likes, and its client_uri
  // proves nothing: show where the sign-in goes back to (redirect_uri, in
  // the query Better Auth signed), and say it isn't verified
  const verified = /^https:\/\//.test(clientId)
  let host = ''
  try { host = new URL(verified ? clientId : query.get('redirect_uri')).host } catch { /* no host */ }
  const name = client?.client_name || host || t('pages.consent.anApp')

  const answer = async accept => {
    setBusy(accept ? 'allow' : 'deny')
    setError('')
    try {
      await betterAuth.consent(accept)
    } catch (err) {
      setBusy(null)
      setError(err.message)
    }
  }

  return (
    <div className="signin-page">
      <h1 className="signin-title" onClick={() => { window.location.href = '/' }} style={{ fontSize: 28 }}>
        <span style={{ color: 'var(--accent, #6366f1)' }}>P</span>arallax<BetaBadge />
      </h1>
      <div className="signin-box" role="dialog" aria-labelledby="consent-title" style={{ width: 'min(420px, 100%)', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {verified && client?.logo_uri
            ? <img src={client.logo_uri} alt="" width="40" height="40" style={{ borderRadius: 8 }} referrerPolicy="no-referrer" />
            : <span className="account-avatar" style={{ width: 40, height: 40, cursor: 'default' }}><Bot size={20} /></span>}
          <h2 id="consent-title" style={{ fontSize: 18, margin: 0, lineHeight: 1.3 }}>{t('pages.consent.wants', { name })}</h2>
        </div>
        {verified
          ? host && <p className="signin-legal" style={{ textAlign: 'left', margin: 0 }}><Trans k="pages.consent.from" vars={{ host }} components={{ b: <strong /> }} /></p>
          : (
            <p className="signin-note" style={{ margin: 0 }}>
              {host
                ? <Trans k="pages.consent.unverifiedHost" vars={{ host }} components={{ b: <strong /> }} />
                : t('pages.consent.unverified')}
            </p>
          )}

        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
            <span className="account-avatar" style={{ width: 28, height: 28, cursor: 'default', fontSize: 11 }}><Avatar user={user} /></span>
            <span><Trans k="pages.consent.signedInAs" vars={{ who: user.email || user.name }} components={{ b: <strong /> }} /></span>
          </div>
        )}

        <div>
          <p style={{ fontSize: 13, margin: '0 0 8px', fontWeight: 600 }}>{t('pages.consent.ableTo')}</p>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
            {[t('pages.consent.presentations'), ...scopes.map(s => t(`pages.consent.scopes.${s}`))].map(line => (
              <li key={line} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}><Check size={14} style={{ marginTop: 2, flexShrink: 0, color: 'var(--success)' }} />{line}</li>
            ))}
          </ul>
        </div>
        <p className="signin-legal" style={{ textAlign: 'left', margin: 0 }}>
          {t('pages.consent.undo')}
        </p>

        {error && <p className="signin-error" role="alert">{error}</p>}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={() => answer(false)} disabled={!!busy || !query.has('sig')}>
            {busy === 'deny' ? t('pages.consent.goingBack') : t('pages.consent.deny')}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => answer(true)} disabled={!!busy || !query.has('sig')}>
            {busy === 'allow' ? t('pages.consent.allowing') : t('pages.consent.allow')}

          </button>
        </div>
      </div>
    </div>
  )
}
