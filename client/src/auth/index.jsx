// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Who is signed in, the same way whoever signs people in: Clerk, until the
// cutover, or Better Auth (server/auth). The rest of the app uses only this:
// <AuthProvider>, useSession(), useAuthActions(), <SignedIn>/<SignedOut>.
//
// The server says which provider it runs in a meta tag on the app's page
// (server/index.js), so switching is a restart, not a rebuild. Without one
// (Vite's dev server), VITE_AUTH_PROVIDER, then Clerk. Self-hosted: no one
// signs in.

import { useEffect, useSyncExternalStore } from 'react'
import { ClerkProvider, useAuth, useUser, useClerk } from '@clerk/clerk-react'
import * as betterAuth from './betterAuth'
import { setTokenGetter } from '../utils/api'

const isCloud = import.meta.env.VITE_PARALLAX_MODE === 'cloud'
const clerkPk = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

function meta() {
  try { return document.querySelector('meta[name="parallax-auth"]') } catch { return null }
}

// 'clerk', 'better-auth', or null (self-hosted, or Clerk without its key)
export function authProvider() {
  if (!isCloud) return null
  const chosen = meta()?.content || import.meta.env.VITE_AUTH_PROVIDER || 'clerk'
  if (chosen === 'better-auth') return 'better-auth'
  return clerkPk ? 'clerk' : null
}

// Whether the server signs people in with emailed codes, and the Turnstile
// site key it checks for bots before sending one (or null)
export function emailSignIn() {
  const m = meta()
  return { enabled: m?.dataset.email === 'on', turnstileSiteKey: m?.dataset.turnstile || null }
}

// The sign-in providers the server has set up, in order: ['google', 'github']
export function signInProviders() {
  const listed = meta()?.dataset.providers
  return (listed === undefined ? ['google', 'github'] : listed.split(',')).filter(Boolean)
}

const PROVIDER = authProvider()

// ── Clerk ────────────────────────────────────────────────
function ClerkTokens() {
  const { getToken } = useAuth()
  useEffect(() => { setTokenGetter(() => getToken()) }, [getToken])
  return null
}

function useClerkSession() {
  const { isLoaded, isSignedIn } = useAuth()
  const { user } = useUser()
  return {
    loaded: !!isLoaded,
    signedIn: !!isSignedIn,
    user: user ? {
      id: user.id,
      name: user.fullName || user.username || '',
      email: user.primaryEmailAddress?.emailAddress || '',
      image: user.imageUrl || null,
    } : null,
  }
}

function useClerkActions() {
  const clerk = useClerk()
  return {
    signOut: () => clerk.signOut({ redirectUrl: '/' }),
    // Clerk's own profile dialog: name, picture, connected accounts
    openAccount: () => clerk.openUserProfile(),
  }
}

// ── Better Auth ──────────────────────────────────────────
function BetterAuthSession({ children }) {
  useEffect(() => {
    setTokenGetter(betterAuth.getToken)
    betterAuth.refreshSession()
  }, [])
  return children
}

function useBetterAuthSession() {
  return useSyncExternalStore(betterAuth.subscribe, betterAuth.getState)
}

const betterAuthActions = { signOut: betterAuth.signOut, openAccount: null }

// ── No sign-in (self-hosted) ─────────────────────────────
const nobody = { loaded: true, signedIn: false, user: null }
const noActions = { signOut: () => {}, openAccount: null }

// ── What the app uses ────────────────────────────────────
export function AuthProvider({ children }) {
  if (PROVIDER === 'clerk') {
    return <ClerkProvider publishableKey={clerkPk}><ClerkTokens />{children}</ClerkProvider>
  }
  if (PROVIDER === 'better-auth') return <BetterAuthSession>{children}</BetterAuthSession>
  return children
}

// { loaded, signedIn, user: { id, name, email, image } | null }
export const useSession = PROVIDER === 'clerk' ? useClerkSession
  : PROVIDER === 'better-auth' ? useBetterAuthSession
    : () => nobody

// { signOut(), openAccount } — openAccount is the provider's own account
// dialog (Clerk's), or null where Parallax draws its own (AccountModal)
export const useAuthActions = PROVIDER === 'clerk' ? useClerkActions
  : PROVIDER === 'better-auth' ? () => betterAuthActions
    : () => noActions

// Children only once the session is known and someone is signed in (or not)
export function SignedIn({ children }) {
  const { loaded, signedIn } = useSession()
  return loaded && signedIn ? children : null
}
export function SignedOut({ children }) {
  const { loaded, signedIn } = useSession()
  return loaded && !signedIn ? children : null
}
