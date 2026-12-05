// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { offsite, httpsAttempt } from './offsite.mjs'

describe('what keepOffline answers itself (support/errors.ts)', () => {
  const origin = 'http://127.0.0.1:4173'
  it('answers other hosts', () => {
    assert.equal(offsite(new URL('https://fonts.googleapis.com/css2?family=Inter'), origin), true)
    assert.equal(offsite(new URL('http://127.0.0.1:9999/x.js'), origin), true)
  })
  it('lets the fixture server, data: and blob: URLs through', () => {
    assert.equal(offsite(new URL('http://127.0.0.1:4173/math.html'), origin), false)
    assert.equal(offsite(new URL('data:text/plain,hi'), origin), false)
    assert.equal(offsite(new URL('blob:http://127.0.0.1:4173/0f6c'), origin), false)
  })
  // BrowserStack's real iPhone reports a page fetched over http through
  // BrowserStack Local as https: answering it left the deck blank
  it('takes the fixture server over https for the fixture server', () => {
    assert.equal(offsite(new URL('https://bs-local.com:4173/math.html'), 'http://bs-local.com:4173'), false)
  })
})

// iOS Safari tries https first for an http page, logs the failure, then loads
// it over http: on a real iPhone through BrowserStack Local
describe('Safari’s https attempt at the fixture server', () => {
  const origin = 'http://bs-local.com:4173'
  const TLS = 'Failed to load resource: A TLS error caused the secure connection to fail.'
  it('is its own failure, at the fixture server over https', () => {
    assert.equal(httpsAttempt(TLS, 'https://bs-local.com:4173/math.html', origin), true)
  })
  it('is not a TLS failure elsewhere, nor another error there', () => {
    assert.equal(httpsAttempt(TLS, 'https://cdn.example.com/lib.js', origin), false)
    assert.equal(httpsAttempt('Failed to load resource: the server responded with a status of 404 (Not Found)', 'https://bs-local.com:4173/x', origin), false)
    assert.equal(httpsAttempt(TLS, '', origin), false)
  })
})

