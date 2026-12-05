// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

const { describe, it, before, after, beforeEach } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const os = require('os')
const path = require('path')
const express = require('express')
const { vendorFiles } = require('../middleware/vendor')

describe('the bundled libraries at /vendor', () => {
  let dir, server, base
  // What reached the server's error handler, which logs each as a fault
  let faults

  before(async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'parallax-vendor-'))
    fs.mkdirSync(path.join(dir, 'katex@1.0.0'))
    fs.writeFileSync(path.join(dir, 'katex@1.0.0', 'katex.min.js'), 'window.katex = {}')
    const app = express()
    app.use('/vendor', vendorFiles(dir))
    // As in index.js: the app's page for any other path, then the error handler
    app.get('*', (req, res) => res.send('the app'))
    app.use((err, req, res, _next) => { faults.push(err.message); res.status(err.status || 500).end() })
    server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)) })
    base = `http://127.0.0.1:${server.address().port}`
  })
  after(() => { server.close(); fs.rmSync(dir, { recursive: true, force: true }) })
  beforeEach(() => { faults = [] })

  it('serves a file, to be kept for a year', async () => {
    const res = await fetch(`${base}/vendor/katex@1.0.0/katex.min.js`)
    assert.equal(res.status, 200)
    assert.equal(await res.text(), 'window.katex = {}')
    assert.equal(res.headers.get('cache-control'), 'public, max-age=31536000, immutable')
  })

  it('answers a file that isn’t there with a 404, not the app’s page or a server fault', async () => {
    const res = await fetch(`${base}/vendor/katex@1.0.0/fonts/KaTeX_Main-Regular.woff`)
    assert.equal(res.status, 404)
    assert.notEqual(await res.text(), 'the app')
    assert.equal(res.headers.get('cache-control'), null)
    assert.deepEqual(faults, [])
  })
})
