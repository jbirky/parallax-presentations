// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The app as the hosted site builds it (cloud mode), for the specs in
// e2e/app: Clerk is replaced by a stub whose user the spec chooses
// (auth-stub.jsx), and nothing else. Built into e2e/.app, never client/dist,
// so a build anyone could sign in to as anyone is never packaged or served.
// It reads no .env. From e2e/: npm run build:app

import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { mergeConfig } from 'vite'
import base from '../../client/vite.config.js'

const here = path.dirname(fileURLToPath(import.meta.url))

process.env.VITE_PARALLAX_MODE = 'cloud'
process.env.VITE_CLERK_PUBLISHABLE_KEY = 'pk_e2e'

export default mergeConfig(base, {
  root: path.resolve(here, '../../client'),
  envDir: here,
  build: { outDir: path.resolve(here, '../.app'), emptyOutDir: true },
  resolve: { alias: { '@clerk/clerk-react': path.join(here, 'auth-stub.jsx') } },
})
