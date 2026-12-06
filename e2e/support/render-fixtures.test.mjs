// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { describe, it, after } from 'node:test'
import assert from 'node:assert/strict'
import { serve } from './render-fixtures.mjs'

describe('the fixture server', () => {
  let server
  after(() => server?.close())
  // Real Safari asks for one (headless browsers don't); a 404 logs an error
  it('answers a favicon with nothing, not a 404', async () => {
    server = await serve(0)
    const res = await fetch(`http://127.0.0.1:${server.address().port}/favicon.ico`)
    assert.equal(res.status, 204)
  })
})
