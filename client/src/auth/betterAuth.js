// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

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

async function post(path, body = {}) {
  const res = await _fetch(BASE + path, {
    method: 'POST', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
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

// Off to Google or GitHub, coming back to returnTo (a path on this site).
// A failed or canceled sign-in comes back to errorTo with ?error=<code>.
export async function signIn(provider, { returnTo = '/dashboard', errorTo = window.location.pathname } = {}) {
  const { url } = await post('/sign-in/social', { provider, callbackURL: returnTo, errorCallbackURL: errorTo })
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

// Better Auth refuses to unlink the last one
export async function unlinkAccount(providerId) {
  await post('/unlink-account', { providerId })
}

// For tests: forget the session and token
export function _reset() {
  state = { loaded: false, signedIn: false, user: null }
  token = null
  checking = null
  fetchingToken = null
}
