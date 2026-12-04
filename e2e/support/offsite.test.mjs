// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { offsite } from './offsite.mjs'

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
