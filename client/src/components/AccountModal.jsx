// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Account, from the dashboard's account menu, with Better Auth (with Clerk,
// Clerk's own dialog opens instead): who is signed in, the Google and
// GitHub sign-ins linked to the account, to connect or disconnect, and its
// email addresses (AccountEmails). The last
// one can't be disconnected: it is the only way back in.
//
// Connecting goes to the provider and comes back to the dashboard with
// ?account=linked, or ?account=link-failed&error=<code>, which reopens this
// with what happened (notice).

import { useEffect, useState } from 'react'
import { X, UserCircle } from 'lucide-react'
import { useSession, signInProviders, emailSignIn } from '../auth'
import * as betterAuth from '../auth/betterAuth'
import { errorMessage, providerName } from '../auth/errors'
import { Avatar } from './AccountMenu'
import AccountEmails from './AccountEmails'
import { useT } from '../i18n'

const muted = { fontSize: 12, color: 'var(--text-secondary, #6b6b70)', margin: 0, lineHeight: 1.5 }

// What a sign-in coming back to the dashboard says about connecting, from
// its URL: { ok, message } or null (key, when set, says message in the
// language showing)
export function linkNoticeFromUrl(search = window.location.search) {
  const q = new URLSearchParams(search)
  if (q.get('account') === 'linked') return { ok: true, key: 'account.modal.linked', message: 'Connected. You can sign in with it from now on.' }
  if (q.get('account') === 'link-failed') return { ok: false, message: errorMessage(q.get('error') || 'unable_to_link_account') }
  return null
}

export default function AccountModal({ onClose, notice = null }) {
  const { user } = useSession()
  const t = useT()
  const [accounts, setAccounts] = useState(null)
  const [busy, setBusy] = useState(null)
  const [message, setMessage] = useState(notice)

  const load = () => betterAuth.listAccounts().then(setAccounts).catch(err => setMessage({ ok: false, message: err.message }))
  useEffect(() => { load() }, [])

  const linked = id => accounts?.some(a => a.providerId === id)
  const count = accounts?.length || 0

  const connect = async id => {
    setBusy(id)
    setMessage(null)
    try {
      await betterAuth.linkAccount(id, { returnTo: '/dashboard?account=linked', errorTo: '/dashboard?account=link-failed' })
    } catch (err) {
      setBusy(null)
      setMessage({ ok: false, message: errorMessage(err.code?.toLowerCase()) || err.message })
    }
  }

  const disconnect = async id => {
    setBusy(id)
    setMessage(null)
    try {
      await betterAuth.unlinkAccount(accounts.find(a => a.providerId === id))
      await load()
      setMessage({ ok: true, key: 'account.modal.disconnected', vars: { provider: providerName(id) } })
    } catch (err) {
      setMessage({ ok: false, message: err.message })
    }
    setBusy(null)
  }

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}
      onKeyDown={e => { if (e.key === 'Escape') onClose() }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="account-title" style={{ width: 480, maxWidth: '92vw', maxHeight: '88vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <UserCircle size={18} />
          <h2 id="account-title" style={{ margin: 0, flex: 1 }}>{t('account.modal.title')}</h2>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 4 }} aria-label={t('account.modal.close')} autoFocus><X size={16} /></button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="account-avatar" style={{ width: 44, height: 44, cursor: 'default', fontSize: 16 }}><Avatar user={user} /></span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{user?.name || user?.email}</div>
            {user?.name && <div style={muted}>{user.email}</div>}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, margin: 0 }}>{t('account.modal.signInWith')}</h3>
          <p style={muted}>
            {t('account.modal.connectBoth')}
            {emailSignIn().enabled && user?.email && <> {t('account.modal.emailCode', { email: user.email })}</>}
          </p>
          {accounts === null ? <p style={muted}>{t('account.modal.loading')}</p> : (
            <ul className="account-providers">
              {signInProviders().map(id => (
                <li key={id}>
                  <span>{providerName(id)}</span>
                  {linked(id) ? (
                    <button className="btn btn-secondary" onClick={() => disconnect(id)} disabled={!!busy || count <= 1}
                      title={count <= 1 ? t('account.modal.onlyWay') : undefined}>
                      {busy === id ? t('account.modal.disconnecting') : t('account.modal.disconnect')}
                    </button>
                  ) : (
                    <button className="btn btn-primary" onClick={() => connect(id)} disabled={!!busy}>
                      {busy === id ? t('account.modal.opening', { provider: providerName(id) }) : t('account.modal.connect')}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
          {message && (
            <p role={message.ok ? 'status' : 'alert'} style={{ ...muted, color: message.ok ? 'var(--success)' : 'var(--hp-tag, var(--danger))' }}>{message.key ? t(message.key, message.vars) : message.message}</p>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, margin: 0 }}>{t('account.modal.emails')}</h3>
          <AccountEmails />
        </div>
      </div>
    </div>
  )
}
