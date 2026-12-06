// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Browser tests of the app itself (cross-platform testing, phase 3): the
// editor with a faked API, and share links, live sessions and co-editing
// against the real server, which needs a test Postgres (TEST_DATABASE_URL)
// and is skipped without one. No screenshots. Build the app first:
//
//   npm run build:app && npm run test:app

import { defineConfig, devices } from '@playwright/test'

const CI = !!process.env.CI
const PORT = Number(process.env.E2E_APP_PORT || 4179)
// Chrome and Edge let a new frame's or window's first requests out before
// Playwright can answer them (support/offline.ts), so they resolve no names
const chromium = { launchOptions: { args: ['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'] } }
const desktop = (name: string, device: string, extra: object = {}) =>
  ({ name, use: { ...devices[device], viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, ...extra } })

export default defineConfig({
  testDir: './app',
  outputDir: './test-results-app',
  fullyParallel: true,
  forbidOnly: CI,
  // Windows runners at times run out of socket buffers (ERR_NO_BUFFER_SPACE,
  // or a fetch failed with no response, which Chromium reports as CORS):
  // one retry there, shown as flaky. None elsewhere.
  retries: process.env.CI && process.platform === 'win32' ? 1 : 0,
  workers: CI ? 4 : 8,
  timeout: process.platform === 'linux' ? 60_000 : 120_000,
  expect: { timeout: 10_000 },
  reporter: CI
    ? [['list'], ['github'], ['html', { open: 'never', outputFolder: 'playwright-report-app' }], ['./support/results-reporter.ts', { suite: 'app' }]]
    : [['list'], ['html', { open: 'never', outputFolder: 'playwright-report-app' }]],
  webServer: {
    command: `node support/serve-app.mjs ${PORT}`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: !CI,
  },
  // 127.0.0.1 is a secure context, which crypto.randomUUID needs
  use: { baseURL: `http://127.0.0.1:${PORT}`, reducedMotion: 'reduce', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    desktop('chromium', 'Desktop Chrome', chromium),
    desktop('firefox', 'Desktop Firefox'),
    desktop('webkit', 'Desktop Safari'),
    // As installed on the nightly's Windows runners
    ...(process.platform === 'win32' ? [desktop('chrome', 'Desktop Chrome', { ...chromium, channel: 'chrome' }), desktop('msedge', 'Desktop Edge', { ...chromium, channel: 'msedge' })] : []),
  ],
})
