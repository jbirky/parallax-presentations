// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The browser side of Better Auth (server/auth): the session, sign-in and
// sign-out, the bearer token every API request carries, and the Google and
// GitHub accounts linked to the user. Plain fetch calls to Better Auth's
// routes under /api/auth, so the client needs no Better Auth package.

const BASE = '/api/auth'
const _fetch = (...args) => globalThis.fetch(...args)

// What useSession() returns: loaded once the first check answers
let state = { loaded: false, signedIn: false, user: null }
const listeners = new Set()
function set(next) {
  state = { ...state, ...next }
  listeners.forEach(fn => fn())
}
export const getState = () => state
export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

const userOf = u => (u ? { id: u.id, name: u.name || '', email: u.email || '', image: u.image || null } : null)

async function post(path, body = {}, headers = {}) {
  const res = await _fetch(BASE + path, {
    method: 'POST', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) throw Object.assign(new Error(json?.message || `Request failed (${res.status})`), { code: json?.code, status: res.status })
  return json
}

// Asks the server who is signed in
let checking = null
export function refreshSession() {
  checking ||= _fetch(`${BASE}/get-session`, { credentials: 'same-origin', cache: 'no-store' })
    .then(res => (res.ok ? res.json() : null))
    .catch(() => null)
    .then(json => set({ loaded: true, signedIn: !!json?.user, user: userOf(json?.user) }))
    .finally(() => { checking = null })
  return checking
}

// The bearer token for API requests (server/auth/tokens.js), kept until a
// minute before it expires; null when no one is signed in
let token = null
let fetchingToken = null
export function getToken() {
  if (token && token.expiresAt - 60_000 > Date.now()) return Promise.resolve(token.token)
  fetchingToken ||= _fetch('/api/session-token', { credentials: 'same-origin', cache: 'no-store' })
    .then(async res => {
      if (res.status === 401) {
        token = null
        // The session ended (signed out elsewhere, or expired)
        if (state.signedIn) set({ signedIn: false, user: null })
        return null
      }
      if (!res.ok) throw new Error(`Could not get a sign-in token (${res.status})`)
      token = await res.json()
      return token.token
    })
    .finally(() => { fetchingToken = null })
  return fetchingToken
}

// The signed query an AI app's sign-in (/api/auth/oauth2/authorize) sent
// this page with, to pass back as oauth_query; '' on an ordinary page.
// Better Auth signs every parameter it sent, so this page's own (?error=)
// stay out.
export function oauthQuery(search = window.location.search) {
  const q = new URLSearchParams(search)
  if (!q.has('sig')) return ''
  q.delete('error')
  q.delete('error_description')
  return q.toString()
}

// Off to Google or GitHub, coming back to returnTo (a path on this site).
// A failed or canceled sign-in comes back to errorTo with ?error=<code>.
// Signing in for an AI app carries its signed query, so Better Auth goes on
// to the consent page and back to the app afterwards.
export async function signIn(provider, { returnTo = '/dashboard', errorTo } = {}) {
  const oauth_query = oauthQuery()
  errorTo ||= window.location.pathname + (oauth_query ? `?${oauth_query}` : '')
  const { url } = await post('/sign-in/social', { provider, callbackURL: returnTo, errorCallbackURL: errorTo, ...(oauth_query && { oauth_query }) })
  window.location.assign(url)
}

// Signing in, or up, with a code emailed to the address: first the code is
// sent (captcha: Turnstile's token, when the server asks for one)…
export async function sendEmailCode(email, { captcha } = {}) {
  await post('/email-otp/send-verification-otp', { email: email.trim(), type: 'sign-in' }, captcha ? { 'x-captcha-response': captcha } : {})
}

// …then the code signs in, and the browser goes on to returnTo, or, for an
// AI app's sign-in, where Better Auth says (its consent page)
export async function signInWithEmailCode(email, otp, { returnTo = '/dashboard' } = {}) {
  const oauth_query = oauthQuery()
  const json = await post('/sign-in/email-otp', { email: email.trim(), otp: otp.trim(), ...(oauth_query && { oauth_query }) })
  window.location.assign(json?.url || returnTo)
}

// The app asking to sign in (on the consent page): { client_name,
// client_uri, logo_uri, … }
export async function publicClient(clientId) {
  const res = await _fetch(`${BASE}/oauth2/public-client?client_id=${encodeURIComponent(clientId)}`, { credentials: 'same-origin', cache: 'no-store' })
  const json = await res.json().catch(() => null)
  if (!res.ok) throw new Error(json?.message || `Could not look up the app (${res.status})`)
  return json
}

// Allow or deny the app; Better Auth answers with where to go next (back to
// the app, with a code or access_denied)
export async function consent(accept) {
  const { url } = await post('/oauth2/consent', { accept, oauth_query: oauthQuery() })
  window.location.assign(url)
}

export async function signOut() {
  try { await post('/sign-out') } finally {
    token = null
    set({ signedIn: false, user: null })
    window.location.assign('/')
  }
}

// The Google and GitHub accounts linked to the signed-in user:
// [{ providerId, accountId }]
export async function listAccounts() {
  const res = await _fetch(`${BASE}/list-accounts`, { credentials: 'same-origin', cache: 'no-store' })
  if (!res.ok) throw new Error(`Could not list the connected accounts (${res.status})`)
  return (await res.json()).filter(a => a.providerId !== 'credential')
}

// Connect another provider: off to it, then back to returnTo; a failure
// comes back with ?error=<code> added
export async function linkAccount(provider, { returnTo, errorTo = returnTo }) {
  const { url } = await post('/link-social', { provider, callbackURL: returnTo, errorCallbackURL: errorTo })
  window.location.assign(url)
}

// Disconnect one, as listAccounts gave it (Better Auth names it by its own
// row id, not the provider's); Better Auth refuses to unlink the last one
export async function unlinkAccount(account) {
  await post('/unlink-account', { accountId: account.id })
}

// For tests: forget the session and token
export function _reset() {
  state = { loaded: false, signedIn: false, user: null }
  token = null
  checking = null
  fetchingToken = null
}
