// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// Email addresses, in Account (AccountModal): the one you sign in with, and
// more you add, each verified with a six-digit code emailed to it
// (server/services/user-emails.js). A verified school address gets the
// education price.

import { useEffect, useState } from 'react'
import { api } from '../utils/api'

const muted = { fontSize: 12, color: 'var(--text-secondary, #6b6b70)', margin: 0, lineHeight: 1.5 }

export default function AccountEmails() {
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

  const send = email => act(`send:${email}`, () => api.addEmail(email), r => `A code is on its way to ${r.email}. It works for ${r.minutes} minutes.`)
  const add = async e => {
    e.preventDefault()
    if (await send(adding.trim())) setAdding('')
  }
  const verify = (e, email) => {
    e.preventDefault()
    return act(`verify:${email}`, () => api.verifyEmail(email, codes[email] || ''), `${email} is verified.`)
  }

  if (!data) return <p style={muted}>Loading…</p>
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <p style={muted}>Students and educators: add your school address and verify it for the education price.</p>
      <ul className="account-providers">
        {data.signInEmail && (
          <li><span>{data.signInEmail}</span><span style={{ ...muted, flex: 'none' }}>Sign-in address</span></li>
        )}
        {data.emails.map(({ email, verified, pending }) => (
          <li key={email} style={{ flexWrap: 'wrap' }}>
            <span style={{ overflowWrap: 'anywhere' }}>{email}</span>
            {verified ? <span style={{ ...muted, flex: 'none', color: 'var(--success)' }}>Verified</span> : (
              <button className="btn btn-ghost" onClick={() => send(email)} disabled={!!busy || !data.canSend}>
                {busy === `send:${email}` ? 'Sending…' : pending ? 'Send a new code' : 'Send a code'}
              </button>
            )}
            <button className="btn btn-ghost" aria-label={`Remove ${email}`} disabled={!!busy}
              onClick={() => act(`remove:${email}`, () => api.removeEmail(email), `${email} is removed.`)}>Remove</button>
            {!verified && pending && (
              <form onSubmit={e => verify(e, email)} style={{ display: 'flex', gap: 8, width: '100%' }}>
                <input className="form-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="6-digit code"
                  aria-label={`Code sent to ${email}`} value={codes[email] || ''}
                  onChange={e => setCodes(c => ({ ...c, [email]: e.target.value.replace(/\D/g, '') }))} style={{ flex: 1 }} />
                <button className="btn btn-primary" disabled={!!busy || (codes[email] || '').length !== 6}>
                  {busy === `verify:${email}` ? 'Checking…' : 'Verify'}
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
      {data.canSend ? (
        <form onSubmit={add} style={{ display: 'flex', gap: 8 }}>
          <input className="form-input" type="email" placeholder="you@school.edu" aria-label="Another email address"
            value={adding} onChange={e => setAdding(e.target.value)} style={{ flex: 1 }} />
          <button className="btn btn-secondary" disabled={!!busy || !adding.trim()}>
            {busy === `send:${adding.trim()}` ? 'Sending…' : 'Send code'}
          </button>
        </form>
      ) : <p style={muted}>This server can’t send email, so addresses can’t be added here.</p>}
      {message && (
        <p role={message.ok ? 'status' : 'alert'} style={{ ...muted, color: message.ok ? 'var(--success)' : 'var(--hp-tag, var(--danger))' }}>{message.text}</p>
      )}
    </div>
  )
}
