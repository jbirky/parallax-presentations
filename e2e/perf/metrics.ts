// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// How a presented deck's speed and memory are measured (cross-platform
// testing, phase 4). Everything is taken from outside the deck: nothing is
// added to what audiences get.

import type { Page } from '@playwright/test'

declare global {
  interface Window {
    Reveal: any
    __perf: { lcp: number | null; cls: number | null; longTasks: { start: number; ms: number }[] | null }
  }
}

// Added to the page before the deck's own scripts. Marks `deck-ready` when the
// first slide is there to see: reveal.js ready, and the slide's frames loaded.
export function collectors() {
  if (window !== window.top) return
  const supported = (type: string) => !!window.PerformanceObserver?.supportedEntryTypes?.includes(type)
  const perf: Window['__perf'] = window.__perf = {
    lcp: null,
    cls: supported('layout-shift') ? 0 : null,
    longTasks: supported('longtask') ? [] : null,
  }
  const observe = (type: string, take: (entry: any) => void) => {
    if (supported(type)) new PerformanceObserver(list => list.getEntries().forEach(take)).observe({ type, buffered: true })
  }
  observe('largest-contentful-paint', e => { perf.lcp = e.startTime })
  observe('layout-shift', e => { if (!e.hadRecentInput) perf.cls! += e.value })
  observe('longtask', e => perf.longTasks!.push({ start: e.startTime, ms: e.duration }))

  // A frame's load event doesn't bubble, and can't be asked for afterwards
  const loaded = new WeakSet<EventTarget>()
  document.addEventListener('load', e => { if ((e.target as Element).tagName === 'IFRAME') loaded.add(e.target!) }, true)
  const look = () => {
    const slide = window.Reveal?.isReady?.() && window.Reveal.getCurrentSlide()
    if (slide && [...slide.querySelectorAll('iframe')].every(f => loaded.has(f as EventTarget))) performance.mark('deck-ready')
    else requestAnimationFrame(look)
  }
  requestAnimationFrame(look)
}

const longest = (tasks: { start: number; ms: number }[] | null, since: number) =>
  tasks && Math.max(0, ...tasks.filter(t => t.start >= since).map(t => t.ms))

// Opens a deck: ms to the first slide, LCP, CLS, and the longest task in the
// 2 s after. What a browser can't measure is null.
export async function load(page: Page, url: string) {
  await page.goto(url)
  await page.waitForFunction(() => performance.getEntriesByName('deck-ready').length > 0, null, { timeout: 120_000 })
  await page.waitForTimeout(2000)
  const found = await page.evaluate(() => ({ ...window.__perf, ready: performance.getEntriesByName('deck-ready')[0].startTime }))
  return { ttfs: found.ready, lcp: found.lcp, cls: found.cls, longtask: longest(found.longTasks, found.ready) }
}

// Time between frames while the deck advances, going back to the start from
// its end, and the longest task meanwhile
export async function advance(page: Page, advances = 20) {
  const found = await page.evaluate(async n => {
    const frames: number[] = []
    let last = 0
    let going = true
    const tick = (now: number) => {
      if (last) frames.push(now - last)
      last = now
      if (going) requestAnimationFrame(tick)
    }
    const since = performance.now()
    requestAnimationFrame(tick)
    const deck = window.Reveal
    for (let i = 0; i < n; i++) {
      if (deck.isLastSlide() && !deck.availableFragments().next) deck.slide(0)
      else deck.next()
      // The slide transition takes 800 ms
      await new Promise(resolve => setTimeout(resolve, 900))
    }
    going = false
    return { frames, since, longTasks: window.__perf.longTasks }
  }, advances)
  return { frames: found.frames, longtask: longest(found.longTasks, found.since) }
}

// Frames that didn't come at 60 a second
export const dropped = (frames: number[]) => frames.reduce((n, ms) => n + Math.max(0, Math.round(ms / (1000 / 60)) - 1), 0)

// MB the JavaScript heap grows from the first slide change to the last
// (Chromium)
export async function heapGrowth(page: Page, changes = 100) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Performance.enable')
  const heap = async () => {
    await page.waitForTimeout(1000)
    await cdp.send('HeapProfiler.collectGarbage')
    const { metrics } = await cdp.send('Performance.getMetrics')
    return metrics.find(m => m.name === 'JSHeapUsedSize')!.value
  }
  const go = (i: number) => page.evaluate(n => window.Reveal.slide(n % window.Reveal.getHorizontalSlides().length), i)
  await go(1)
  const first = await heap()
  for (let i = 2; i <= changes; i++) {
    await go(i)
    await page.waitForTimeout(100)
  }
  return (await heap() - first) / 2 ** 20
}

// A laptop a quarter as fast (Chromium)
export async function throttle(page: Page, rate = 4) {
  await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate })
}
