// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// What went wrong, for the ?error=<code> Better Auth adds when a sign-in or
// a connect comes back without succeeding (better-auth's oauth2/errors)

const PROVIDER_NAMES = { google: 'Google', github: 'GitHub' }
export const providerName = id => PROVIDER_NAMES[id] || id

const MESSAGES = {
  access_denied: 'Sign-in was canceled. Choose an account to continue.',
  account_not_linked: 'An account with this email already exists. Sign in the way you signed up, then connect this one from Account.',
  email_not_found: 'That account didn’t share an email address. On GitHub, add a verified email (Settings → Emails), or sign in with Google.',
  email_not_verified: 'That account’s email address isn’t verified. Verify it with the provider, or sign in another way.',
  email_does_not_match: 'That account’s email doesn’t match yours.',
  account_already_linked_to_different_user: 'That account is already connected to a different Parallax account.',
  unable_to_link_account: 'That account couldn’t be connected. Try again, or sign in the way you signed up.',
  state_mismatch: 'The sign-in took too long or was opened in another tab. Try again.',
  state_not_found: 'The sign-in took too long or was opened in another tab. Try again.',
}

// What a failed email code says, by Better Auth's error code
const CODE_MESSAGES = {
  INVALID_OTP: 'That code isn’t right. Check the latest email and try again.',
  OTP_EXPIRED: 'That code has expired. Send a new one.',
  TOO_MANY_ATTEMPTS: 'Too many wrong codes. Send a new one.',
  INVALID_EMAIL: 'That doesn’t look like an email address.',
  MISSING_RESPONSE: 'Finish the verification check first.',
  VERIFICATION_FAILED: 'The verification check failed. Try it again.',
}
export function codeErrorMessage(err) {
  if (err?.status === 429) return 'Too many tries. Wait a minute, then try again.'
  return CODE_MESSAGES[err?.code] || err?.message || 'Something went wrong. Try again.'
}

export function errorMessage(code) {
  if (!code) return ''
  return MESSAGES[code] || 'Something went wrong signing in. Try again.'
}

// The ?error= code on this page, if a sign-in just came back without one
export function errorFromUrl(search = window.location.search) {
  try { return new URLSearchParams(search).get('error') || '' } catch { return '' }
}
