// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The app as the hosted site builds it (cloud mode, Better Auth), for the
// specs in e2e/app. Its own sign-in code runs unchanged: the faked API
// (fake-api.ts) or the test server (live-server.cjs) answers it. Built into
// e2e/.app, never client/dist. It reads no .env. From e2e/: npm run build:app

import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { mergeConfig } from 'vite'
import base from '../../client/vite.config.js'

const here = path.dirname(fileURLToPath(import.meta.url))

process.env.VITE_PARALLAX_MODE = 'cloud'
process.env.VITE_AUTH_PROVIDER = 'better-auth'

export default mergeConfig(base, {
  root: path.resolve(here, '../../client'),
  envDir: here,
  build: { outDir: path.resolve(here, '../.app'), emptyOutDir: true },
})
