// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Speed and memory of the fixture decks (cross-platform testing, phase 4).
// Timing is only comparable on one machine left alone, so these run nightly on
// epyc (perf/run.sh) and not on GitHub's runners. One at a time.

import { defineConfig, devices } from '@playwright/test'

const PORT = Number(process.env.E2E_PERF_PORT || 4176)

const desktop = (name: string, device: string) =>
  ({ name, use: { ...devices[device], viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 } })

export default defineConfig({
  testDir: './perf',
  testMatch: 'perf.spec.ts',
  outputDir: './test-results-perf',
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 15 * 60_000,
  reporter: [['list']],
  webServer: {
    command: `node support/render-fixtures.mjs --serve --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}/text-layouts.html`,
    reuseExistingServer: false,
    timeout: 60_000,
    stdout: 'pipe',
  },
  use: { baseURL: `http://127.0.0.1:${PORT}` },
  projects: [
    desktop('chromium', 'Desktop Chrome'),
    // The CPU throttled 4x (perf.spec.ts), for a low-end laptop
    desktop('chromium-slow', 'Desktop Chrome'),
    desktop('firefox', 'Desktop Firefox'),
    desktop('webkit', 'Desktop Safari'),
  ],
})
