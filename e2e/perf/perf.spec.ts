// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Measures the fixture decks, each metric the median of PERF_RUNS (5) runs,
// into results/raw/. report.mjs gathers and judges them.

import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Browser, type Page, type TestInfo } from '@playwright/test'
import { fixtures } from '../support/deck'
import { offline } from '../support/offline'
import { collectors, load, advance, dropped, heapGrowth, throttle } from './metrics'
import { median, percentile } from './judge.mjs'

const RUNS = Number(process.env.PERF_RUNS || 5)
// The decks whose slide changes are timed: a short one of text, and the heavy
// one, whose memory is watched too
const MOVING = ['text-layouts', 'heavy']
const OUT = path.join(__dirname, 'results', 'raw')

type Measured = Record<string, number | null>

// Runs `measure` on a page of its own each time, so nothing is cached from the
// run before, and writes each metric's median
async function record(browser: Browser, info: TestInfo, deck: string, kind: string, measure: (page: Page, url: string) => Promise<Measured>) {
  const project = info.project.name
  const { baseURL, viewport, deviceScaleFactor, userAgent } = info.project.use
  const runs: Measured[] = []
  for (let i = 0; i < RUNS; i++) {
    const context = await browser.newContext({ baseURL, viewport, deviceScaleFactor, userAgent, reducedMotion: 'no-preference' })
    await offline(context, new URL(baseURL!).origin)
    await context.addInitScript(collectors)
    const page = await context.newPage()
    const errors: string[] = []
    page.on('pageerror', e => errors.push(e.message))
    if (project.endsWith('-slow')) await throttle(page)
    // Sandboxed, as the app sends a deck to its audience
    runs.push(await measure(page, `/${deck}.html?sandbox`))
    // A deck that broke would measure as a quick one
    expect(errors, 'errors in the deck').toEqual([])
    await context.close()
  }
  const metrics: Record<string, number> = {}
  for (const name of Object.keys(runs[0])) {
    const value = median(runs.map(r => r[name]))
    if (value !== null) metrics[name] = Math.round(value * 1000) / 1000
  }
  fs.mkdirSync(OUT, { recursive: true })
  fs.writeFileSync(path.join(OUT, `${project}--${deck}--${kind}.json`), JSON.stringify({ project, deck, kind, metrics, runs }, null, 1))
}

for (const { name } of fixtures()) {
  test(`load: ${name}`, async ({ browser }, info) => {
    await record(browser, info, name, 'load', load)
  })
}

for (const name of MOVING) {
  test(`slide changes: ${name}`, async ({ browser }, info) => {
    await record(browser, info, name, 'moving', async (page, url) => {
      await load(page, url)
      const { frames, longtask } = await advance(page)
      return { frame_p95: percentile(frames, 95), dropped: dropped(frames), longtask_advancing: longtask }
    })
  })
}

test('memory: heavy', async ({ browser }, info) => {
  test.skip(info.project.name !== 'chromium', 'the heap is read through Chromium’s DevTools protocol')
  await record(browser, info, 'heavy', 'memory', async (page, url) => {
    await load(page, url)
    return { heap_growth: await heapGrowth(page) }
  })
})
