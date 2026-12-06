// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { median, percentile, baseline, judge } from './judge.mjs'

const budgets = {
  metrics: {
    ttfs: { unit: 'ms', budget: 1500, floor: 100 },
    cls: { unit: '', budget: 0.1, floor: 0.02 },
    frame_p95: { unit: 'ms', budget: 20, floor: 3 },
    dropped: { unit: 'frames', floor: 5 },
    bundle: { unit: 'kB', floor: 0, worse: 0.05, against: 'previous' },
  },
  overrides: { heavy: { ttfs: 8000 }, webkit: { frame_p95: null }, 'webkit/heavy': { ttfs: 100 } },
}
const past = (key, ...values) => values.map(v => ({ metrics: v === null ? {} : { [key]: v } }))
const one = (key, value, history = []) => judge({ [key]: value }, history, budgets)[0]

describe('median and percentile', () => {
  it('take the middle, and the value that share of them are under', () => {
    assert.equal(median([5, 1, 3]), 3)
    assert.equal(median([4, 1, 3, 2]), 2.5)
    assert.equal(percentile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 100], 95), 19)
  })
  it('leave out what wasn’t measured, and are null of nothing', () => {
    assert.equal(median([null, 7, undefined]), 7)
    assert.equal(median([]), null)
    assert.equal(percentile([], 95), null)
  })
})

describe('the rolling baseline', () => {
  const key = 'chromium/math/ttfs'
  it('is the median of the last 14 runs that have the metric', () => {
    const history = past(key, 9000, 9000, ...Array(7).fill(100), null, ...Array(7).fill(200))
    assert.equal(baseline(history, key), 150)
  })
  it('needs 5 runs', () => {
    assert.equal(baseline(past(key, 1, 2, 3, 4), key), null)
    assert.equal(baseline(past(key, 1, 2, 3, 4, 5), key), 3)
  })
})

describe('judging a run', () => {
  const key = 'chromium/math/ttfs'
  const usual = past(key, 500, 500, 500, 500, 500)

  it('passes within budget and near the baseline', () => {
    assert.deepEqual(one(key, 590, usual), { key, metric: 'ttfs', value: 590, budget: 1500, baseline: 500, status: 'ok' })
  })
  it('fails over budget', () => {
    assert.equal(one(key, 1501).status, 'over-budget')
    assert.equal(one(key, 1500).status, 'ok')
  })
  it('fails 20% worse than the baseline, though within budget', () => {
    assert.equal(one(key, 601, usual).status, 'worse')
  })
  it('lets a small value grow by less than its floor', () => {
    // 50% more, but 0.01 of layout shift is nothing
    assert.equal(one('chromium/math/cls', 0.03, past('chromium/math/cls', 0.02, 0.02, 0.02, 0.02, 0.02)).status, 'ok')
    assert.equal(one('chromium/math/dropped', 4, past('chromium/math/dropped', 0, 0, 0, 0, 0)).status, 'ok')
    assert.equal(one('chromium/math/dropped', 6, past('chromium/math/dropped', 0, 0, 0, 0, 0)).status, 'worse')
  })
  it('doubles the budget for the throttled project', () => {
    assert.equal(one('chromium-slow/math/ttfs', 2900).status, 'ok')
    assert.equal(one('chromium-slow/math/ttfs', 3001).status, 'over-budget')
  })
  it('takes a deck’s own budget over the metric’s', () => {
    assert.equal(one('chromium/heavy/ttfs', 7000).status, 'ok')
    assert.equal(one('chromium-slow/heavy/ttfs', 17000).status, 'over-budget')
  })
  it('takes a browser’s own, which may be none, and a browser’s deck over both', () => {
    assert.equal(one('webkit/math/frame_p95', 300).status, 'ok')
    assert.equal(one('webkit/math/frame_p95', 300).budget, null)
    assert.equal(one('firefox/math/frame_p95', 21).status, 'over-budget')
    assert.equal(one('webkit/heavy/ttfs', 101).status, 'over-budget')
  })
  it('doesn’t double a budget named for the throttled project itself', () => {
    const named = { ...budgets, overrides: { 'chromium-slow': { ttfs: 400 } } }
    assert.equal(judge({ 'chromium-slow/math/ttfs': 401 }, [], named)[0].status, 'over-budget')
  })
  it('compares the bundle with the run before, from the first one', () => {
    const k = 'node/editor/bundle'
    assert.equal(one(k, 1000).status, 'ok')
    assert.equal(one(k, 1049, past(k, 2000, 1000)).status, 'ok')
    assert.equal(one(k, 1051, past(k, 2000, 1000)).status, 'worse')
  })
  it('refuses a metric no budget names, so none goes unjudged', () => {
    assert.throws(() => one('chromium/math/mystery', 1), /mystery/)
  })
})

describe('budgets.json', () => {
  const own = JSON.parse(fs.readFileSync(new URL('./budgets.json', import.meta.url), 'utf8'))
  it('overrides only metrics there are, saying why', () => {
    for (const [scope, { why, ...limits }] of Object.entries(own.overrides)) {
      assert.ok(why, `${scope} says why`)
      assert.deepEqual(Object.keys(limits).filter(m => !own.metrics[m]), [], scope)
    }
  })
})
