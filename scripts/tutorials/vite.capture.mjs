// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The app as the hosted site builds it (cloud mode), with Clerk replaced by a
// signed-in stub (clerk-stub.jsx) and live editing's connection by one with
// no server (live-stub.js), for capture.py to drive. capture.py runs
// the build; by hand, from client/:
//   VITE_PARALLAX_MODE=cloud VITE_CLERK_PUBLISHABLE_KEY=pk_capture \
//     node ../node_modules/vite/bin/vite.js build -c ../scripts/tutorials/vite.capture.mjs --outDir <dir>
// It reads no .env: the mode and key come from the environment.

import path from 'path'
import { fileURLToPath } from 'url'
import { mergeConfig } from 'vite'
import base from '../../client/vite.config.js'

const here = path.dirname(fileURLToPath(import.meta.url))

export default mergeConfig(base, {
  root: path.resolve(here, '../../client'),
  envDir: here,
  resolve: {
    alias: {
      '@clerk/clerk-react': path.join(here, 'clerk-stub.jsx'),
      '@hocuspocus/provider': path.join(here, 'live-stub.js'),
    },
  },
  // Turns on the i18n provider's window.__parallaxLocale, for capture.py
  // --lang to switch the editor's language between a step's shots
  define: {
    'import.meta.env.VITE_CAPTURE': JSON.stringify('1'),
  },
})
