// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Built deck pages (share links, live sessions), kept so a popular link
// doesn't build its page again for every view. Building one takes the one
// Node thread for a while (the page is about 2 MB), so the load test's share
// link broke at about 20 views a second; from here each view is a lookup.
//
// A page is kept under a key that names everything it's built from (the
// deck's version, the viewer's language, the version of each dataset it
// plots), so a change shows at once. Some things it's built from change
// without a version (an installed plugin, a dataset a transform joins), so a
// page is also built again after MAX_AGE_MS. Views that ask for a page while
// it's being built wait for that build rather than starting their own.
// Pages are dropped, least recently viewed first, past MAX_BYTES in all.
//
// Each page is kept gzipped too, made once, and sent that way to browsers
// that take it (all of them).

const zlib = require('zlib')
const { promisify } = require('util')
const gzip = promisify(zlib.gzip)

const MAX_AGE_MS = 5 * 60 * 1000
const MAX_BYTES = 96 * 1024 * 1024

function createDeckPageCache({ maxAgeMs = MAX_AGE_MS, maxBytes = MAX_BYTES, now = Date.now } = {}) {
  // key -> { html, gzipped, bytes, at }, in the order last viewed
  const pages = new Map()
  // key -> the build under way
  const building = new Map()
  let bytes = 0

  function drop(key) {
    const page = pages.get(key)
    if (!page) return
    bytes -= page.bytes
    pages.delete(key)
  }

  function keep(key, page) {
    drop(key)
    pages.set(key, page)
    bytes += page.bytes
    for (const oldest of pages.keys()) {
      if (bytes <= maxBytes || oldest === key) break
      drop(oldest)
    }
  }

  // The page for `key`: kept, or made with build(), which resolves to
  // { html, keep } (keep false for a page built around a failure, such as
  // data that couldn't be read, so the next view tries again). Resolves to
  // { html, gzipped }.
  async function get(key, build) {
    const kept = pages.get(key)
    if (kept && now() - kept.at < maxAgeMs) {
      pages.delete(key)
      pages.set(key, kept)
      return kept
    }
    if (building.has(key)) return building.get(key)
    const run = (async () => {
      const built = await build()
      const html = Buffer.from(built.html)
      const page = { html, gzipped: await gzip(html, { level: 6 }), at: now() }
      page.bytes = page.html.length + page.gzipped.length
      if (built.keep === false) drop(key)
      else keep(key, page)
      return page
    })()
    building.set(key, run)
    try {
      return await run
    } finally {
      building.delete(key)
    }
  }

  return { get, size: () => pages.size, bytes: () => bytes, clear: () => { pages.clear(); bytes = 0 } }
}

// Sends a kept page, gzipped when the browser takes it. headers: the deck
// page's own (its type, sandbox and Vary)
function sendPage(req, res, page, headers) {
  for (const [name, value] of Object.entries(headers)) res.setHeader(name, value)
  res.vary('Accept-Encoding')
  if (req.acceptsEncodings('gzip', 'identity') === 'gzip') {
    res.setHeader('Content-Encoding', 'gzip')
    return res.send(page.gzipped)
  }
  res.send(page.html)
}

module.exports = { createDeckPageCache, sendPage, MAX_AGE_MS }
