// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The real server for the specs that need one (live-server.ts starts this):
// the server tests' own (server/test/helpers.js), with their stubbed settings
// and sign-in and no R2, on the Postgres in TEST_DATABASE_URL. It serves the
// app's build too (.app, from vite.app.mjs), as production serves client/dist.
// Prints its address, and stops when its parent's pipe closes.

const path = require('path')
const fs = require('fs')
const { createRequire } = require('module')
const { startCloudServer } = require('../../server/test/helpers')

const APP = path.join(__dirname, '..', '.app')
if (!fs.existsSync(path.join(APP, 'index.html'))) throw new Error('No app build: run npm run build:app in e2e/ first')

startCloudServer().then(({ base }) => {
  const { app } = require('../../server/index.js')
  const express = createRequire(require.resolve('../../server/index.js'))('express')
  // The site is this address, not prod's
  require('../../server/middleware/security').ALLOWED_ORIGINS.push(base)
  app.use(express.static(APP, { index: false }))
  app.get('*', (req, res) => (path.extname(req.path) ? res.sendStatus(404) : res.sendFile(path.join(APP, 'index.html'), { dotfiles: 'allow' })))
  console.log(`e2e-server ${base}`)
  process.stdin.resume().on('end', () => process.exit(0))
}, err => { console.error(err); process.exit(1) })
