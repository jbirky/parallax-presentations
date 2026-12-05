// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Real devices on BrowserStack, for Playwright 1.63, as a trial on 12/3
// found them (phase 5, Task 5):
// - Real iPhone and iPad Safari connect with chromium.connect (BrowserStack
//   runs the session whatever the browser type) in about 20 s, 30 s through
//   BrowserStack Local, and goto, evaluate, waitForFunction, touchscreen.tap,
//   mouse.wheel (it scrolls the page), keyboard, click and screenshot all work.
// - The iPhone shows a deck in reveal's scroll view (402 px wide); the iPad
//   reports desktop Safari (iPadOS's default) and shows slides, and there
//   ArrowRight did nothing, as the page had no focus.
// - Android doesn't connect on 1.63 ("Malformed endpoint"): BrowserStack lists
//   it only up to Playwright 1.62, so it's left out.
// - Through Local, the fixture server is reached at http://bs-local.com:<port>/.
// - The open-source plan (Automate Mobile) runs 5 sessions at once:
//   https://api.browserstack.com/automate/plan.json gives
//   parallel_sessions_running and parallel_sessions_max_allowed.

export const DEVICES: { name: string; caps: Record<string, string> }[] = [
  { name: 'iphone-real', caps: { deviceName: 'iPhone 17', osVersion: '26', browserName: 'safari', realMobile: 'true' } },
  { name: 'ipad-real', caps: { deviceName: 'iPad Pro 13 2025', osVersion: '26', browserName: 'safari', realMobile: 'true' } },
]

// The address to connect to, with the credentials from the environment
export function endpoint(caps: Record<string, string>): string {
  const all = {
    ...caps,
    'browserstack.username': process.env.BROWSERSTACK_USERNAME ?? '',
    'browserstack.accessKey': process.env.BROWSERSTACK_ACCESS_KEY ?? '',
    'client.playwrightVersion': '1.63.0',
  }
  return 'wss://cdp.browserstack.com/playwright?caps=' + encodeURIComponent(JSON.stringify(all))
}
