// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Cloudflare Turnstile, the bot check before a guest session starts
// (GuestPage) and before a sign-in code is emailed (auth/SignInPage)
export function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    script.onload = () => resolve(window.turnstile)
    script.onerror = () => reject(new Error('Could not load the verification check. Please reload the page.'))
    document.head.appendChild(script)
  })
}
