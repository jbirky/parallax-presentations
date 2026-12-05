// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The sign-in page: Clerk's sign-in box, or, with Better Auth, Continue with
// Google and Continue with GitHub, and a code emailed to an address (when the
// server sends email). message says why ("Sign in to accept the
// invitation"); returnTo is where a sign-in comes back to.

import { useEffect, useRef, useState } from 'react'
import { SignIn } from '@clerk/clerk-react'
import { authProvider, emailSignIn, signInProviders } from './index'
import * as betterAuth from './betterAuth'
import { codeErrorMessage, errorFromUrl, errorMessage, providerName } from './errors'
import { loadTurnstile } from '../utils/turnstile'
import BetaBadge from '../components/BetaBadge'

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  )
}

function GitHubMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  )
}

const MARKS = { google: GoogleMark, github: GitHubMark }

// Email me a code, then the code: signs in an address with an account, and
// makes one for an address without
function EmailCode({ returnTo, disabled }) {
  const { turnstileSiteKey } = emailSignIn()
  const [email, setEmail] = useState('')
  const [sentTo, setSentTo] = useState(null)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [captcha, setCaptcha] = useState(null)
  const widgetRef = useRef(null)
  const codeRef = useRef(null)

  // The bot check, before a code is sent
  useEffect(() => {
    if (!turnstileSiteKey || sentTo) return
    let widgetId
    let cancelled = false
    loadTurnstile().then(turnstile => {
      if (cancelled || !widgetRef.current) return
      widgetId = turnstile.render(widgetRef.current, {
        sitekey: turnstileSiteKey,
        theme: document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark',
        size: 'flexible',
        callback: setCaptcha,
        'expired-callback': () => setCaptcha(null),
        'error-callback': () => setError('The verification check failed to load. Reload the page and try again.'),
      })
    }).catch(err => setError(err.message))
    return () => {
      cancelled = true
      if (widgetId !== undefined) window.turnstile?.remove(widgetId)
    }
  }, [turnstileSiteKey, sentTo])
  useEffect(() => { if (sentTo) codeRef.current?.focus() }, [sentTo])

  const send = async e => {
    e?.preventDefault()
    setBusy(true)
    setError('')
    try {
      await betterAuth.sendEmailCode(email, { captcha })
      setSentTo(email.trim())
      setCode('')
    } catch (err) {
      setError(codeErrorMessage(err))
      setCaptcha(null)
      window.turnstile?.reset()
    }
    setBusy(false)
  }

  const verify = async e => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await betterAuth.signInWithEmailCode(sentTo, code, { returnTo })
    } catch (err) {
      setError(codeErrorMessage(err))
      setBusy(false)
    }
  }

  if (sentTo) {
    return (
      <form className="signin-email" onSubmit={verify}>
        <p className="signin-legal" style={{ textAlign: 'left', margin: 0 }} role="status">
          We sent a 6-digit code to <strong>{sentTo}</strong>. It works for 10 minutes.
        </p>
        <input ref={codeRef} className="signin-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6}
          placeholder="6-digit code" aria-label="Code from the email" value={code}
          onChange={e => setCode(e.target.value.replace(/\D/g, ''))} />
        <button type="submit" className="signin-provider" disabled={busy || code.length !== 6}>{busy ? 'Signing in…' : 'Sign in'}</button>
        {error && <p className="signin-error" role="alert">{error}</p>}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <button type="button" className="signin-back" onClick={() => { setSentTo(null); setError('') }}>Use another address</button>
          <button type="button" className="signin-back" onClick={() => send()} disabled={busy}>Send a new code</button>
        </div>
      </form>
    )
  }
  return (
    <form className="signin-email" onSubmit={send}>
      <input className="signin-input" type="email" autoComplete="email" required placeholder="you@example.com"
        aria-label="Email address" value={email} onChange={e => setEmail(e.target.value)} />
      {turnstileSiteKey && <div ref={widgetRef} />}
      <button type="submit" className="signin-provider" disabled={disabled || busy || !email.trim() || (turnstileSiteKey && !captcha)}>
        {busy ? 'Sending…' : 'Email me a code'}
      </button>
      {error && <p className="signin-error" role="alert">{error}</p>}
    </form>
  )
}

// Better Auth: one button per provider the server has set up
function ProviderButtons({ returnTo }) {
  const [error, setError] = useState(() => errorMessage(errorFromUrl()))
  const [going, setGoing] = useState(null)
  const go = async provider => {
    setError('')
    setGoing(provider)
    try {
      // A canceled or failed sign-in comes back here, with ?error=
      await betterAuth.signIn(provider, { returnTo })
    } catch (err) {
      setGoing(null)
      setError(err.message || errorMessage('unknown'))
    }
  }
  return (
    <div className="signin-box">
      {/* For the weeks after the switch from Clerk; goes with Clerk in phase 6 */}
      <p className="signin-note">
        Parallax has a new sign-in. Had an account already? Use the same Google or GitHub account, or its email address, and everything is where you left it.
      </p>
      {signInProviders().map(id => {
        const Mark = MARKS[id]
        return (
          <button key={id} type="button" className="signin-provider" onClick={() => go(id)} disabled={!!going} aria-busy={going === id}>
            {Mark && <Mark />}
            <span>{going === id ? `Opening ${providerName(id)}…` : `Continue with ${providerName(id)}`}</span>
          </button>
        )
      })}
      {!signInProviders().length && !emailSignIn().enabled && <p className="signin-error" role="alert">Sign-in isn’t set up on this server yet.</p>}
      {error && <p className="signin-error" role="alert">{error}</p>}
      {emailSignIn().enabled && (<>
        {signInProviders().length > 0 && <div className="signin-or" role="separator"><span>or</span></div>}
        <EmailCode returnTo={returnTo} disabled={!!going} />
      </>)}
      <p className="signin-legal">
        New here? Any of these makes your account. By continuing you agree to the <a href="/privacy">privacy policy</a>.
      </p>
    </div>
  )
}

export default function SignInPage({ message, returnTo = '/dashboard' }) {
  const provider = authProvider()
  return (
    <div className="signin-page">
      <div style={{ textAlign: 'center' }}>
        <h1 className="signin-title" onClick={() => { window.location.href = '/' }}>
          <span style={{ color: 'var(--accent, #6366f1)' }}>P</span>arallax<BetaBadge />
        </h1>
        <p className="signin-message">{message}</p>
      </div>
      {provider === 'better-auth' ? <ProviderButtons returnTo={returnTo} /> : (
        <SignIn routing="hash" afterSignInUrl={returnTo} afterSignUpUrl={returnTo === '/dashboard' ? undefined : returnTo} appearance={{
          variables: { colorPrimary: '#6366f1', colorBackground: '#2a2a3e', colorText: '#f0f0f0', colorInputBackground: '#3a3a52', colorInputText: '#f0f0f0' },
          elements: { socialButtonsBlockButton: { backgroundColor: '#ffffff', color: '#1a1a2e', borderColor: '#e0e0e0' } },
        }} />
      )}
      <button onClick={() => { window.location.href = '/' }} className="signin-back">
        &larr; Back to home
      </button>
    </div>
  )
}
