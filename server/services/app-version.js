// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The oldest desktop app that may sync with this site (offline sync, phase
// 4): one older is asked to update, and keeps its changes on the computer
// meanwhile. The app says its version in the X-Parallax-App-Version header
// (/api/sync) and in /collab's ?app= parameter. Apps before 1.3.1 say
// nothing; they're 1.3.0, the first that synced. PARALLAX_MIN_DESKTOP_VERSION
// raises the minimum, when a change to the site would break older apps.

const UNSAID = '1.3.0'
const DEFAULT_MINIMUM = '1.3.0'
const VERSION = /^\d+\.\d+\.\d+$/

const parts = v => String(v).split('.').map(Number)
// Whether version a comes before b (both MAJOR.MINOR.PATCH)
function before(a, b) {
  const x = parts(a), y = parts(b)
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i]
  return false
}

const minimumAppVersion = (env = process.env) => (VERSION.test(env.PARALLAX_MIN_DESKTOP_VERSION || '') ? env.PARALLAX_MIN_DESKTOP_VERSION : DEFAULT_MINIMUM)

// Whether an app saying `said` (or nothing) is too old to sync
function tooOld(said, minimum = minimumAppVersion()) {
  const version = VERSION.test(String(said || '').trim()) ? String(said).trim() : UNSAID
  return before(version, minimum)
}

module.exports = { minimumAppVersion, tooOld, before }
