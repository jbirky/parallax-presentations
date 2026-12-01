// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// Browser tests of Parallax (cross-platform testing, phase 1: presented
// decks in Chromium). Fixture decks are rendered to static pages and served
// by support/render-fixtures.mjs. Linux screenshots are made inside the
// Playwright Docker image of the pinned version, as CI runs them:
//
//   docker run --rm --ipc=host --user $(id -u):$(id -g) -e HOME=/tmp -v "$PWD":/app -w /app/e2e \
//     mcr.microsoft.com/playwright:v1.63.0-noble npx playwright test --update-snapshots

import { defineConfig, devices } from '@playwright/test'

const PORT = Number(process.env.E2E_PORT || 4173)
const CI = !!process.env.CI

export default defineConfig({
  testDir: './specs',
  outputDir: './test-results',
  snapshotPathTemplate: '{testDir}/../__screenshots__/{projectName}/{platform}/{testFileName}/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: CI,
  retries: 0,
  workers: CI ? 4 : undefined,
  timeout: 30_000,
  reporter: CI
    ? [['list'], ['github'], ['html', { open: 'never', outputFolder: 'playwright-report' }]]
    : [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: 'disabled', caret: 'hide', scale: 'css' },
  },
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    viewport: { width: 960, height: 540 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 } },
  ],
  webServer: {
    command: `node support/render-fixtures.mjs --serve --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}/text-layouts.html`,
    reuseExistingServer: !CI,
    timeout: 60_000,
    stdout: 'pipe',
  },
})
