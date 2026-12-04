// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// Whether a request goes off the fixture server, which keepOffline
// (support/errors.ts) then answers itself. By host and port, not scheme:
// BrowserStack's real iPhone reports a page fetched over http through
// BrowserStack Local as https, and answering that left the deck blank.

/** @param {URL} url @param {string} origin */
export function offsite(url, origin) {
  if (url.protocol === 'data:' || url.protocol === 'blob:') return false
  return url.host !== new URL(origin).host
}
