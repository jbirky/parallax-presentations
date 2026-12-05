// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Helpers for driving the editor from a spec, and the `test` the editor specs
// use: the app's build with the faked API, failing on any page error or
// console.error in any of its windows (the same rule as errors.ts).

import { test as base, expect, type BrowserContext, type Locator, type Page } from '@playwright/test'
import { ALLOWED_ERRORS } from './errors'
import { FakeApi, type Deck } from './fake-api'
import { offline } from './offline'

// Collects what goes wrong in any page of a context. A file another host
// didn't give isn't counted, as the specs are offline; the app's own are.
export function watch(context: BrowserContext, problems: string[], origin: string) {
  const elsewhere = (url: string) => /^https?:/.test(url) && !url.startsWith(`${origin}/`)
  context.on('weberror', e => problems.push(`pageerror: ${e.error().message}`))
  context.on('console', m => {
    if (m.type() !== 'error' || ALLOWED_ERRORS.some(re => re.test(m.text()))) return
    if (/^Failed to load resource/.test(m.text()) && elsewhere(m.location().url)) return
    problems.push(`console.error: ${m.text()} (${m.location().url})`)
  })
}

export const test = base.extend<{ api: FakeApi; expected: RegExp[] }>({
  // Errors one spec expects, besides the allowlist: it pushes patterns here
  expected: async ({}, use) => { await use([]) },
  api: [async ({ context, baseURL, expected }, use) => {
    const problems: string[] = []
    const api = new FakeApi()
    watch(context, problems, new URL(baseURL!).origin)
    await offline(context, new URL(baseURL!).origin)
    await api.serve(context, new URL(baseURL!).origin)
    await use(api)
    expect(problems.filter(p => !expected.some(re => re.test(p))), 'errors in the app').toEqual([])
  }, { auto: true }],
})
export { expect }

const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'untitled'

export async function openEditor(page: Page, deck: Pick<Deck, 'title'>) {
  await page.goto(`/dashboard/${slug(deck.title)}`)
  await expect(page.getByRole('button', { name: 'Present', exact: true }).first()).toBeVisible({ timeout: 20_000 })
  await expect(canvas(page)).toBeVisible()
}

export const canvas = (page: Page) => page.locator('.slide-canvas').first()
export const elements = (page: Page) => canvas(page).locator('[data-element-id]')

// Drags from a point, in steps, as a hand does
export async function drag(page: Page, from: { x: number; y: number }, dx: number, dy: number, rest = 0) {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x + dx / 2, from.y + dy / 2, { steps: 5 })
  if (rest) await page.waitForTimeout(rest)
  await page.mouse.move(from.x + dx, from.y + dy, { steps: 5 })
  await page.mouse.up()
}

export const middle = async (el: Locator) => {
  const b = (await el.boundingBox())!
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
}

// Ctrl, or ⌘ where the app takes it (utils/shortcuts.js decides the same way:
// by the browser's platform, not the machine the test runs on)
export const mod = (page: Page) => page.evaluate(() => (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? 'Meta' : 'Control'))

export async function pickInsert(page: Page, menu: 'Insert' | 'Charts' | 'Diagrams', item: string, sub?: string) {
  await page.getByRole('button', { name: menu, exact: true }).first().click()
  await page.locator('.insert-item:not(.insert-sub)').filter({ hasText: item }).first().click()
  if (sub) await page.locator('.insert-sub').filter({ hasText: sub }).first().click()
}
