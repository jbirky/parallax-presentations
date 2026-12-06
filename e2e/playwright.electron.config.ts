// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The desktop app (cross-platform testing, phase 5), launched by
// support/electron.ts: from source, with the editor built first, or as a
// packaged build named by PARALLAX_ELECTRON_EXE (the release workflow). On
// Linux without a display, run it under xvfb-run.
//
//   npm run build:electron && npm run test:electron

import { defineConfig } from '@playwright/test'

const CI = !!process.env.CI

export default defineConfig({
  testDir: './electron',
  outputDir: './test-results-electron',
  // One app at a time: each starts a server and a window
  workers: 1,
  forbidOnly: CI,
  // One retry on CI, in a fresh worker: on GitHub's macOS runners about one
  // packaged-app launch in 14 never returns from electron.launch (the app is
  // up, both debugger connections made), and a timed-out launch leaks
  // rejections that fail the rest of its test. A retry that passes shows as
  // flaky in the report
  retries: CI ? 1 : 0,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  reporter: CI
    ? [['list'], ['github'], ['html', { open: 'never', outputFolder: 'playwright-report-electron' }], ['./support/results-reporter.ts', { suite: 'electron' }]]
    : [['list'], ['html', { open: 'never', outputFolder: 'playwright-report-electron' }]],
  use: { trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [{ name: 'electron' }],
})
