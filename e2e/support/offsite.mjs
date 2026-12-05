// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Whether a request goes off the fixture server, which keepOffline
// (support/errors.ts) then answers itself. By host and port, not scheme:
// BrowserStack's real iPhone reports a page fetched over http through
// BrowserStack Local as https, and answering that left the deck blank.

/** @param {URL} url @param {string} origin */
export function offsite(url, origin) {
  if (url.protocol === 'data:' || url.protocol === 'blob:') return false
  return url.host !== new URL(origin).host
}

// Whether a console error is iOS Safari's attempt at the fixture server over
// https, which it makes first for an http page, logs, and then loads the
// page over http (a real iPhone through BrowserStack Local)
const TLS_FAILED = 'Failed to load resource: A TLS error caused the secure connection to fail.'
/** @param {string} text @param {string} where @param {string} origin */
export function httpsAttempt(text, where, origin) {
  if (text !== TLS_FAILED || !where) return false
  try {
    const url = new URL(where)
    return url.protocol === 'https:' && url.host === new URL(origin).host
  } catch { return false }
}
