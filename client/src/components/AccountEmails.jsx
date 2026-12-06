// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Email addresses, in Account (AccountModal): the one you sign in with, and
// more you add, each verified with a six-digit code emailed to it
// (server/services/user-emails.js). A verified school address gets the
// education price.

import { useEffect, useState } from 'react'
import { api } from '../utils/api'
import { useT } from '../i18n'

const muted = { fontSize: 12, color: 'var(--text-secondary, #6b6b70)', margin: 0, lineHeight: 1.5 }

export default function AccountEmails() {
  const t = useT()
  const [data, setData] = useState(null)
  const [adding, setAdding] = useState('')
  const [codes, setCodes] = useState({})
  const [busy, setBusy] = useState(null)
  const [message, setMessage] = useState(null)

  const load = () => api.getEmails().then(setData).catch(err => setMessage({ ok: false, text: err.message }))
  useEffect(() => { load() }, [])

  const act = async (key, fn, ok) => {
    setBusy(key)
    setMessage(null)
    try {
      const result = await fn()
      await load()
      if (ok) setMessage({ ok: true, text: typeof ok === 'function' ? ok(result) : ok })
      return true
    } catch (err) {
      setMessage({ ok: false, text: err.message })
      return false
    } finally {
      setBusy(null)
    }
  }

  const send = email => act(`send:${email}`, () => api.addEmail(email), r => t('dialogs.accountEmails.codeSent', { email: r.email, minutes: r.minutes }))
  const add = async e => {
    e.preventDefault()
    if (await send(adding.trim())) setAdding('')
  }
  const verify = (e, email) => {
    e.preventDefault()
    return act(`verify:${email}`, () => api.verifyEmail(email, codes[email] || ''), t('dialogs.accountEmails.verified', { email }))
  }

  if (!data) return <p style={muted}>{t('common.loading')}</p>
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <p style={muted}>{t('dialogs.accountEmails.education')}</p>
      <ul className="account-providers">
        {data.signInEmail && (
          <li><span>{data.signInEmail}</span><span style={{ ...muted, flex: 'none' }}>{t('dialogs.accountEmails.signIn')}</span></li>
        )}
        {data.emails.map(({ email, verified, pending }) => (
          <li key={email} style={{ flexWrap: 'wrap' }}>
            <span style={{ overflowWrap: 'anywhere' }}>{email}</span>
            {verified ? <span style={{ ...muted, flex: 'none', color: 'var(--success)' }}>{t('dialogs.accountEmails.verifiedTag')}</span> : (
              <button className="btn btn-ghost" onClick={() => send(email)} disabled={!!busy || !data.canSend}>
                {busy === `send:${email}` ? t('dialogs.accountEmails.sending') : pending ? t('dialogs.accountEmails.sendNew') : t('dialogs.accountEmails.sendOne')}
              </button>
            )}
            <button className="btn btn-ghost" aria-label={t('dialogs.accountEmails.remove', { email })} disabled={!!busy}
              onClick={() => act(`remove:${email}`, () => api.removeEmail(email), t('dialogs.accountEmails.removed', { email }))}>{t('common.remove')}</button>
            {!verified && pending && (
              <form onSubmit={e => verify(e, email)} style={{ display: 'flex', gap: 8, width: '100%' }}>
                <input className="form-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder={t('dialogs.accountEmails.codePlaceholder')}
                  aria-label={t('dialogs.accountEmails.codeLabel', { email })} value={codes[email] || ''}
                  onChange={e => setCodes(c => ({ ...c, [email]: e.target.value.replace(/\D/g, '') }))} style={{ flex: 1 }} />
                <button className="btn btn-primary" disabled={!!busy || (codes[email] || '').length !== 6}>
                  {busy === `verify:${email}` ? t('dialogs.accountEmails.checking') : t('dialogs.accountEmails.verify')}
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
      {data.canSend ? (
        <form onSubmit={add} style={{ display: 'flex', gap: 8 }}>
          <input className="form-input" type="email" placeholder="you@school.edu" aria-label={t('dialogs.accountEmails.another')}
            value={adding} onChange={e => setAdding(e.target.value)} style={{ flex: 1 }} />
          <button className="btn btn-secondary" disabled={!!busy || !adding.trim()}>
            {busy === `send:${adding.trim()}` ? t('dialogs.accountEmails.sending') : t('dialogs.accountEmails.sendCode')}
          </button>
        </form>
      ) : <p style={muted}>{t('dialogs.accountEmails.cantSend')}</p>}
      {message && (
        <p role={message.ok ? 'status' : 'alert'} style={{ ...muted, color: message.ok ? 'var(--success)' : 'var(--hp-tag, var(--danger))' }}>{message.text}</p>
      )}
    </div>
  )
}
