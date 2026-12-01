// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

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

const muted = { fontSize: 12, color: 'var(--text-secondary, #6b6b70)', margin: 0, lineHeight: 1.5 }

// What a sign-in coming back to the dashboard says about connecting, from
// its URL: { ok, message } or null
export function linkNoticeFromUrl(search = window.location.search) {
  const q = new URLSearchParams(search)
  if (q.get('account') === 'linked') return { ok: true, message: 'Connected. You can sign in with it from now on.' }
  if (q.get('account') === 'link-failed') return { ok: false, message: errorMessage(q.get('error') || 'unable_to_link_account') }
  return null
}

export default function AccountModal({ onClose, notice = null }) {
  const { user } = useSession()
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
      setMessage({ ok: true, message: `${providerName(id)} is disconnected.` })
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
          <h2 id="account-title" style={{ margin: 0, flex: 1 }}>Account</h2>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 4 }} aria-label="Close" autoFocus><X size={16} /></button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="account-avatar" style={{ width: 44, height: 44, cursor: 'default', fontSize: 16 }}><Avatar user={user} /></span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{user?.name || user?.email}</div>
            {user?.name && <div style={muted}>{user.email}</div>}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, margin: 0 }}>Sign in with</h3>
          <p style={muted}>
            Connect both to sign in with either. Your name and picture come from the one you signed up with.
            {emailSignIn().enabled && user?.email && <> You can also sign in with a code emailed to {user.email}.</>}
          </p>
          {accounts === null ? <p style={muted}>Loading…</p> : (
            <ul className="account-providers">
              {signInProviders().map(id => (
                <li key={id}>
                  <span>{providerName(id)}</span>
                  {linked(id) ? (
                    <button className="btn btn-secondary" onClick={() => disconnect(id)} disabled={!!busy || count <= 1}
                      title={count <= 1 ? 'Your only way to sign in: connect another first' : undefined}>
                      {busy === id ? 'Disconnecting…' : 'Disconnect'}
                    </button>
                  ) : (
                    <button className="btn btn-primary" onClick={() => connect(id)} disabled={!!busy}>
                      {busy === id ? `Opening ${providerName(id)}…` : 'Connect'}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
          {message && (
            <p role={message.ok ? 'status' : 'alert'} style={{ ...muted, color: message.ok ? 'var(--success)' : 'var(--hp-tag, var(--danger))' }}>{message.message}</p>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, margin: 0 }}>Email addresses</h3>
          <AccountEmails />
        </div>
      </div>
    </div>
  )
}
