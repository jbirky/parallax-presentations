// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Before the real-device run (playwright.devices.config.ts): stops it with a
// plain reason when it couldn't work, rather than letting every spec time
// out on BrowserStack.

import { chromium, type FullConfig } from '@playwright/test'
import { DEVICES, endpoint } from './caps'
import { deviceCaps } from './run'

export default async function globalSetup(config: FullConfig) {
  const user = process.env.BROWSERSTACK_USERNAME, key = process.env.BROWSERSTACK_ACCESS_KEY
  if (!user || !key) throw new Error("BrowserStack credentials aren't set (BROWSERSTACK_USERNAME, BROWSERSTACK_ACCESS_KEY)")

  // The open-source plan runs 5 sessions at once; another run using them all
  // would leave these queued until they time out
  const res = await fetch('https://api.browserstack.com/automate/plan.json', { headers: { Authorization: 'Basic ' + Buffer.from(`${user}:${key}`).toString('base64') } })
  if (!res.ok) throw new Error(`BrowserStack's plan API answered ${res.status}: check the credentials`)
  const plan = await res.json() as { parallel_sessions_running: number; parallel_sessions_max_allowed: number }
  console.log(`BrowserStack: ${plan.parallel_sessions_running} of ${plan.parallel_sessions_max_allowed} sessions in use`)
  if (plan.parallel_sessions_running >= plan.parallel_sessions_max_allowed) {
    throw new Error(`BrowserStack's sessions are all in use (${plan.parallel_sessions_running} of ${plan.parallel_sessions_max_allowed}): try again when the other run is done`)
  }

  // One session on the first device, to see BrowserStack Local reach the
  // fixture server
  const baseURL = config.projects[0].use.baseURL!
  // BrowserStack refuses the session itself when the tunnel isn't up
  let browser: Awaited<ReturnType<typeof chromium.connect>> | undefined
  try {
    browser = await chromium.connect(endpoint(deviceCaps(DEVICES[0].caps, 'global setup')), { timeout: 240_000 })
    const page = await (await browser.newContext()).newPage()
    const res = await page.goto(new URL('/text-layouts.html', baseURL).href, { timeout: 60_000 })
    if (!res?.ok()) throw new Error(`answered ${res?.status() ?? 'nothing'}`)
  } catch (err) {
    throw new Error(`BrowserStack Local isn't reaching the fixture server at ${baseURL}: ${(err as Error).message.split('\n')[0]}`)
  } finally {
    await browser?.close()
  }
}
