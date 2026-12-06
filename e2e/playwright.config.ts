// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Browser tests of Parallax: presented decks in every browser and device
// profile below (cross-platform testing, phases 1 and 2). Pushes run
// chromium; the nightly runs the rest (.github/workflows/e2e-nightly.yml).
// Fixture decks are rendered to static pages and served
// by support/render-fixtures.mjs. Linux screenshots are made inside the
// Playwright Docker image of the pinned version, as CI runs them:
//
//   docker run --rm --ipc=host --user $(id -u):$(id -g) -e HOME=/tmp -v "$PWD":/app -w /app/e2e \
//     mcr.microsoft.com/playwright:v1.63.0-noble npx playwright test --update-snapshots

import { defineConfig, devices } from '@playwright/test'

const PORT = Number(process.env.E2E_PORT || 4173)
const CI = !!process.env.CI

// A desktop browser at the slide's own size, so a screenshot is one slide
const desktop = (name: string, device: string, extra: object = {}) =>
  ({ name, use: { ...devices[device], viewport: { width: 960, height: 540 }, deviceScaleFactor: 1, ...extra } })

export default defineConfig({
  testDir: './specs',
  outputDir: './test-results',
  snapshotPathTemplate: '{testDir}/../__screenshots__/{projectName}/{platform}/{testFileName}/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: CI,
  retries: 0,
  workers: CI ? 4 : undefined,
  // The macOS and Windows runners are slow: Edge's first start can take over
  // 30 s, as can an iPhone going through a deck's slides
  timeout: process.platform === 'linux' ? 30_000 : 90_000,
  reporter: CI
    ? [['list'], ['github'], ['html', { open: 'never', outputFolder: 'playwright-report' }], ['./support/results-reporter.ts', { suite: 'present' }]]
    : [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  expect: {
    // 15 s to get two identical shots in a row: an iPhone's, at 3x, on a
    // 3-core macOS runner beside other workers, took over 5
    toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: 'disabled', caret: 'hide', scale: 'css', stylePath: './support/screenshot.css', timeout: 15_000 },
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
    desktop('chromium', 'Desktop Chrome'),
    desktop('firefox', 'Desktop Firefox'),
    desktop('webkit', 'Desktop Safari'),
    // The installed Chrome and Edge, not Playwright's builds: on Windows,
    // where the nightly runs them (its runners come with both)
    ...(process.platform === 'win32' ? [
      desktop('chrome', 'Desktop Chrome', { channel: 'chrome' }),
      desktop('msedge', 'Desktop Edge', { channel: 'msedge' }),
    ] : []),
    // Phones and tablets: viewport, touch, pixel ratio and user agent only
    // (WebKit is not Safari, nor Chromium Chrome for Android)
    { name: 'iphone', use: { ...devices['iPhone 15'] } },
    { name: 'ipad', use: { ...devices['iPad (gen 7) landscape'] } },
    { name: 'pixel', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `node support/render-fixtures.mjs --serve --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}/text-layouts.html`,
    reuseExistingServer: !CI,
    timeout: 60_000,
    stdout: 'pipe',
  },
})
