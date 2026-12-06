// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Helpers for driving a presented deck (reveal.js) from a spec.

import fs from 'node:fs'
import path from 'node:path'
import type { Frame, Page } from '@playwright/test'

const FIXTURES = path.join(__dirname, '..', 'fixtures')

export type Fixture = { name: string; deck: { slides: { id: string; scrollHeight?: number }[] } }

export function fixtures(): Fixture[] {
  return fs.readdirSync(FIXTURES).filter(f => f.endsWith('.json')).sort().map(f => ({
    name: f.replace(/\.json$/, ''),
    deck: JSON.parse(fs.readFileSync(path.join(FIXTURES, f), 'utf8')),
  }))
}

export const fixture = (name: string) => fixtures().find(f => f.name === name)!

declare global {
  interface Window { Reveal: any }
}

// Waits until the frames on the current slide (HTML embeds, graphs, LaTeX),
// and the frames inside them, have loaded and their fonts are ready. An embed
// still fetching its library draws nothing, which a screenshot would take for
// a steady picture.
export async function framesReady(page: Page) {
  const handles = await page.locator('.reveal .slides section.present iframe').elementHandles()
  const frames: Frame[] = []
  for (const h of handles) {
    const f = await h.contentFrame()
    if (f) frames.push(f)
  }
  const ready = async (f: Frame): Promise<void> => {
    await f.waitForLoadState('load').catch(() => {})
    await f.evaluate(() => document.fonts.ready.then(() => new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))))).catch(() => {})
    await Promise.all(f.childFrames().map(ready))
  }
  await Promise.all(frames.map(ready))
}

// Opens a fixture deck and waits for reveal.js, its frames and fonts
export async function openDeck(page: Page, name: string) {
  await page.goto(`/${name}.html`, { waitUntil: 'load' })
  await page.waitForFunction(() => window.Reveal && window.Reveal.isReady())
  await page.evaluate(() => document.fonts.ready)
  await framesReady(page)
}

// Below this width reveal.js shows a deck as its scroll view (its
// scrollActivationWidth): the slides one under another, scrolled, as on a
// phone, with no keys to press
export const SCROLL_VIEW_WIDTH = 435
export const inScrollView = (viewport: { width: number } | null) => !!viewport && viewport.width < SCROLL_VIEW_WIDTH

// The heavy deck's tests: 90 s, and 4 min in WebKit, which takes 3-4 times
// as long as Chromium over the deck (12 MB: each of its 8 graphs inlines the
// same 1.5 MB dataset), and longer still beside other workers. Never less
// than the run's own limit (current): a real device's is 180 s, which
// includes connecting its BrowserStack session
export const slowDeck = (browserName: string, current = 0) => Math.max(current, browserName === 'webkit' ? 240_000 : 90_000)

// Every slide of the deck, in either view (the scroll view wraps each in a page)
export const SLIDES = '.reveal .slides section[data-slide-id]'

export const indices = (page: Page) => page.evaluate(() => window.Reveal.getIndices() as { h: number; v: number; f?: number })
export const slideIndex = async (page: Page) => (await indices(page)).h

// Waits for the next two frames, so what a change set off has been drawn
export const settle = (page: Page) => page.evaluate(() => new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))))

// Goes to slide i at once, without a transition, and waits for its fonts.
// With lastStep, every fragment and step on it is shown too, so a diagram
// that draws itself click by click is whole.
export async function goToSlide(page: Page, i: number, { lastStep = false } = {}) {
  await page.evaluate(([n, last]) => {
    const R = window.Reveal
    if (R.isScrollView()) {
      // Scrolled to, as a phone's reader does. A slide's page is as tall as
      // its steps; its last step shows at the bottom of the page
      const viewport = document.querySelector('.reveal-viewport') as HTMLElement
      const page = document.querySelectorAll('.reveal .slides section[data-slide-id]')[n].closest('.scroll-page') as HTMLElement
      viewport.scrollTop = last ? page.offsetTop + page.offsetHeight - viewport.clientHeight : page.offsetTop
      return
    }
    R.configure({ transition: 'none', backgroundTransition: 'none', fragmentInURL: false })
    R.slide(n, 0)
    if (last) for (let k = 0; k < 200 && R.nextFragment(); k++) {}
  }, [i, lastStep] as const)
  // Polled with evaluate, not waitForFunction with an argument, which never
  // finishes on BrowserStack's real devices
  const there = () => page.evaluate(n => window.Reveal.getIndices().h === n && !document.querySelector('.reveal .slides section.present')?.classList.contains('past'), i)
  for (const end = Date.now() + 30_000; !(await there());) {
    if (Date.now() > end) throw new Error(`goToSlide: slide ${i} wasn't reached in 30 s`)
    await page.waitForTimeout(100)
  }
  await page.evaluate(() => document.fonts.ready)
  await framesReady(page)
  await settle(page)
}
