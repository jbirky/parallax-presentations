// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Present-mode specs tagged @device, on a real iPhone and iPad on BrowserStack
// (cross-platform testing, phase 5). The fixture server runs here and the
// devices reach it through BrowserStack Local, at bs-local.com. Run by
// .github/workflows/e2e-devices.yml, by hand or from /promote; locally it
// needs the credentials and a Local tunnel:
//
//   BROWSERSTACK_USERNAME=… BROWSERSTACK_ACCESS_KEY=… npx playwright test -c playwright.devices.config.ts

import { defineConfig } from '@playwright/test'
import type { TestOptions } from './support/errors'
import { DEVICES, endpoint } from './devices/caps'
import { deviceCaps } from './devices/run'

const PORT = Number(process.env.E2E_PORT || 4173)
// support/errors.ts: a BrowserStack session for each test
process.env.PARALLAX_REAL_DEVICES = '1'
const CI = !!process.env.CI

// Each device's screen in CSS pixels, as the trial measured it: not applied
// to the device, but what the specs read to tell reveal's scroll view (a
// phone) from slides
const SCREENS: Record<string, { width: number; height: number }> = {
  'iphone-real': { width: 402, height: 714 },
  'ipad-real': { width: 1032, height: 1290 },
}

export default defineConfig<TestOptions>({
  testDir: './specs',
  outputDir: './test-results-devices',
  grep: /@device/,
  globalSetup: './devices/global-setup.ts',
  forbidOnly: CI,
  fullyParallel: true,
  // The plan's 5 sessions at once
  workers: 5,
  retries: 1,
  timeout: 180_000,
  reporter: CI
    ? [['list'], ['github'], ['html', { open: 'never', outputFolder: 'playwright-report-devices' }], ['./support/results-reporter.ts', { suite: 'devices' }]]
    : [['list'], ['html', { open: 'never', outputFolder: 'playwright-report-devices' }]],
  use: {
    baseURL: `http://bs-local.com:${PORT}`,
    // support/errors.ts: no request routing on a real device
    routeOffsite: false,
    trace: 'off',
    screenshot: 'only-on-failure',
  },
  projects: DEVICES.map(({ name, caps }) => ({
    name,
    use: {
      viewport: SCREENS[name],
      connectOptions: { wsEndpoint: endpoint(deviceCaps(caps, name)), timeout: 240_000 },
    },
  })),
  webServer: {
    command: `node support/render-fixtures.mjs --serve --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}/text-layouts.html`,
    reuseExistingServer: !CI,
    timeout: 60_000,
    stdout: 'pipe',
  },
})
