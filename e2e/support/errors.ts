// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Every spec fails on an uncaught page error or a console.error, in the page
// or any of its frames, unless it matches the short allowlist below. Specs
// import `test` and `expect` from here instead of from @playwright/test.
//
// Pages are also kept off the network: requests to any host but the fixture
// server are answered here with an empty file of the right type, so a run
// never waits on Google Fonts, fonts.cdnfonts.com or tikzjax.com and draws
// the same thing every time. Text falls back to the image's fonts, and TikZ
// pictures stay blank (cross-platform testing doc, open decision).

import { test as base, expect, type ConsoleMessage, type Page } from '@playwright/test'
import { offsite, httpsAttempt } from './offsite.mjs'

// What may be logged as an error without failing a spec: a pattern per
// entry, with a line on why it's harmless. Keep it short (third-party requests
// are answered by keepOffline, so they log nothing).
export const ALLOWED_ERRORS: RegExp[] = [
  // WebKit's own note when the GPU takes a context away, as a busy macOS
  // runner's does; what drew with it draws again (webgl.spec.ts)
  /^WebGL: context lost\.$/,
  // Chromium's, when p5 listens for device motion in a sketch's sandboxed
  // frame, which isn't given the sensors
  /^Permissions policy violation: accelerometer is not allowed in this document\.$/,
]

const EMPTY: Record<string, { type: string; body: string }> = {
  css: { type: 'text/css', body: '' },
  js: { type: 'text/javascript', body: '' },
}

export async function keepOffline(page: Page, origin: string) {
  await page.route(url => offsite(url, origin), route => {
    const url = new URL(route.request().url())
    const kind = route.request().resourceType()
    if (kind === 'stylesheet' || /\/css2?(\?|$)|\.css$/.test(url.pathname + url.search)) return route.fulfill({ status: 200, contentType: EMPTY.css.type, body: EMPTY.css.body })
    if (kind === 'script' || /\.m?js$/.test(url.pathname)) return route.fulfill({ status: 200, contentType: EMPTY.js.type, body: EMPTY.js.body })
    return route.fulfill({ status: 204, body: '' })
  })
}

type Problem = { kind: 'pageerror' | 'console.error'; text: string; where: string }

// BrowserStack's real devices (playwright.devices.config.ts) allow one
// browser context a session, and Playwright keeps a session for each worker:
// there, each test connects a session of its own, from the project's
// connectOptions, and closes it after
const realDevices = base.extend({
  context: async ({ playwright, baseURL, connectOptions }, use, testInfo) => {
    const browser = await playwright.chromium.connect(connectOptions!.wsEndpoint, { timeout: connectOptions!.timeout })
    try {
      const context = await browser.newContext({ baseURL })
      await use(context)
      // Playwright's own screenshot on failure doesn't reach this context
      if (testInfo.status !== testInfo.expectedStatus) {
        for (const [i, page] of context.pages().entries()) {
          const body = await page.screenshot().catch(() => null)
          if (body) await testInfo.attach(`page-${i + 1}.png`, { body, contentType: 'image/png' })
        }
      }
    } finally {
      await browser.close().catch(() => {})
    }
  },
}) as unknown as typeof base
const root = process.env.PARALLAX_REAL_DEVICES ? realDevices : base

export const test = root.extend<{ routeOffsite: boolean; pageProblems: Problem[] }>({
  // Off on BrowserStack's real devices (playwright.devices.config.ts): with
  // any route set, a real iPhone fetches the page over https, which the
  // fixture server doesn't speak. They take no screenshots, so third-party
  // fonts loading there changes nothing
  routeOffsite: [true, { option: true }],
  pageProblems: [async ({ page, baseURL, routeOffsite }, use, testInfo) => {
    const problems: Problem[] = []
    if (routeOffsite) await keepOffline(page, new URL(baseURL!).origin)
    page.on('pageerror', err => {
      problems.push({ kind: 'pageerror', text: `${err.name}: ${err.message}`, where: page.url() })
    })
    page.on('console', (msg: ConsoleMessage) => {
      if (msg.type() !== 'error') return
      const text = msg.text()
      if (ALLOWED_ERRORS.some(re => re.test(text))) return
      const loc = msg.location()
      if (httpsAttempt(text, loc.url, baseURL!)) return
      problems.push({ kind: 'console.error', text, where: loc.url ? `${loc.url}:${loc.lineNumber}` : page.url() })
    })
    await use(problems)
    if (problems.length) {
      await testInfo.attach('page-errors.json', { body: JSON.stringify(problems, null, 2), contentType: 'application/json' })
    }
    expect(problems, 'errors in the page (support/errors.ts lists the allowed ones)').toEqual([])
  }, { auto: true }],
})

export { expect }
export type TestOptions = { routeOffsite: boolean }
