// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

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
  retries: 0,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  reporter: CI
    ? [['list'], ['github'], ['html', { open: 'never', outputFolder: 'playwright-report-electron' }], ['./support/results-reporter.ts', { suite: 'electron' }]]
    : [['list'], ['html', { open: 'never', outputFolder: 'playwright-report-electron' }]],
  use: { trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [{ name: 'electron' }],
})
