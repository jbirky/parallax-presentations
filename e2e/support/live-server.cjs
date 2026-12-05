// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The real server for the specs that need one (live-server.ts starts this):
// the server tests' own (server/test/helpers.js), with their stubbed settings
// and no R2, on the Postgres in TEST_DATABASE_URL, signing people in with
// Better Auth as prod does. It is its own site (PARALLAX_PUBLIC_URL), so its
// sign-in cookies are those of an http site, which every browser keeps. POST /e2e/sign-in?name= signs a person up through
// Better Auth's test helpers (NODE_ENV=test only) and answers their session
// cookie. It serves the
// app's build too (.app, from vite.app.mjs), as production serves client/dist.
// Prints its address, and stops when its parent's pipe closes.

const path = require('path')
const fs = require('fs')
const { createRequire } = require('module')
const { startCloudServer, BETTER_AUTH_TEST_SECRET } = require('../../server/test/helpers')

const APP = path.join(__dirname, '..', '.app')
if (!fs.existsSync(path.join(APP, 'index.html'))) throw new Error('No app build: run npm run build:app in e2e/ first')

// A free port, so the site's address is known before it starts
const freePort = () => new Promise(resolve => {
  const probe = require('net').createServer().listen(0, '127.0.0.1', () => { const { port } = probe.address(); probe.close(() => resolve(port)) })
})

freePort().then(port => startCloudServer({ port, env: {
  AUTH_PROVIDER: 'better-auth', BETTER_AUTH_SECRET: BETTER_AUTH_TEST_SECRET, PARALLAX_PUBLIC_URL: `http://127.0.0.1:${port}`,
} })).then(({ base }) => {
  const { app } = require('../../server/index.js')
  const express = createRequire(require.resolve('../../server/index.js'))('express')
  app.post('/e2e/sign-in', async (req, res) => {
    const ctx = await require('../../server/auth').getAuth().$context
    const name = String(req.query.name)
    const user = await ctx.test.saveUser(ctx.test.createUser({ email: `${name}@test.local`, name, emailVerified: true }))
    const { cookies } = await ctx.test.login({ userId: user.id })
    res.json({ cookies })
  })
  app.use(express.static(APP, { index: false }))
  app.get('*', (req, res) => (path.extname(req.path) ? res.sendStatus(404) : res.sendFile(path.join(APP, 'index.html'), { dotfiles: 'allow' })))
  console.log(`e2e-server ${base}`)
  process.stdin.resume().on('end', () => process.exit(0))
}, err => { console.error(err); process.exit(1) })
