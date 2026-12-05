// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { describe, it, expect } from 'vitest'
import {
  parseChart, parseFormat, formatValue, numberOf, chartModel, layoutChart, chartSvg, chartBox,
  chartSteps, chartStepAt, chartStepMarkers, hasChart, chartCsv, CHART_TEMPLATES, defaultChart,
} from './chartData'

const COSTS = `title Cost per user, per month
format $0.00
colors #2B5CFF, #8DB0FF, #EE2B2B
Plan, Servers and database, File storage, Card fees (Stripe), Note
Free, 0.075, 0.005, 0, no revenue
"Pro, monthly", 0.08, 0.02, 0.65, of $10 · 92% margin
Team seat\t0.08\t0.03\t0.53\tof $12 · 95% margin`

describe('reading a chart’s table', () => {
  it('reads settings, series, categories, quoted names, tabs and notes', () => {
    const p = parseChart(COSTS)
    expect(p.title).toBe('Cost per user, per month')
    expect(p.colors).toEqual(['#2B5CFF', '#8DB0FF', '#EE2B2B'])
    expect(p.series.map(s => s.name)).toEqual(['Servers and database', 'File storage', 'Card fees (Stripe)'])
    expect(p.categories).toEqual(['Free', 'Pro, monthly', 'Team seat'])
    expect(p.series[2].values).toEqual([0, 0.65, 0.53])
    expect(p.notes).toEqual(['no revenue', 'of $10 · 92% margin', 'of $12 · 95% margin'])
  })
  it('takes a column of words as the notes even when it isn’t called Note', () => {
    const p = parseChart('Year, Count, Why\n2025, 3, a start\n2026, 5, more')
    expect(p.series).toHaveLength(1)
    expect(p.notes).toEqual(['a start', 'more'])
  })
  it('reads numbers as people write them', () => {
    expect(numberOf('$1,200')).toBe(1200)
    expect(numberOf('45%')).toBe(45)
    expect(numberOf('−3.5')).toBe(-3.5)
    expect(numberOf('')).toBe(0)
    expect(numberOf('n/a')).toBe(null)
  })
  it('says what’s missing', () => {
    expect(parseChart('').error).toMatch(/header row/)
    expect(parseChart('A, B').error).toMatch(/row for each category/)
    expect(parseChart('A, B\nx, y').error).toBeTruthy()
  })
  it('formats values with a prefix, decimals and a suffix', () => {
    expect(formatValue(0.075, parseFormat('$0.00'))).toBe('$0.08')
    expect(formatValue(1234.5, parseFormat('$#,##0'))).toBe('$1,235')
    expect(formatValue(82, parseFormat('0%'))).toBe('82%')
    expect(formatValue(-2.25, parseFormat('0.0 kg'))).toBe('−2.3 kg')
    expect(formatValue(3.14159, parseFormat(''), 2)).toBe('3.14')
  })
})

describe('drawing charts', () => {
  it('draws a stacked bar chart like the reference: legend, a row each, totals with notes', () => {
    const svg = chartSvg({ id: 'c1', kind: 'bar', source: COSTS })
    expect(svg).toContain('Servers and database')
    expect(svg).toContain('$0.75')     // the Pro row's total
    expect(svg).toContain('of $10 · 92% margin')
    expect(svg).toContain('fill="#EE2B2B"')
    expect(svg).not.toContain('<script')
  })
  it('draws every template, bars and pies, both ways round and both colors', () => {
    for (const t of CHART_TEMPLATES) {
      for (const extra of [{}, { orient: 'vertical' }, { mode: 'grouped' }, { theme: 'light', donut: true }]) {
        const el = { id: 't', kind: t.kind, source: t.source, ...t.settings, ...extra }
        expect(layoutChart(el).error).toBeUndefined()
        expect(chartSvg(el)).toMatch(/^<svg[^>]*viewBox/)
      }
    }
  })
  it('escapes what people type', () => {
    const svg = chartSvg({ kind: 'bar', source: 'A, <b>\n<script>, 3' })
    expect(svg).not.toContain('<script>')
    expect(svg).toContain('&lt;script&gt;')
  })
  it('shows an error card for a table it can’t read', () => {
    expect(chartSvg({ kind: 'pie', source: 'A, B\nx, 0' })).toContain('Pie chart')
    expect(chartBox({ kind: 'bar', source: '' })).toEqual({ w: 520, h: 140 })
  })
  it('draws negative bars to the left of zero', () => {
    const L = layoutChart({ kind: 'bar', source: 'A, v\nup, 5\ndown, -3' })
    expect(L.axis.lo).toBeLessThan(0)
    expect(L.X(-3)).toBeLessThan(L.X(0))
  })
  it('a pie draws its first column, as shares', () => {
    const L = layoutChart({ kind: 'pie', source: 'Item, A, B\nx, 1, 9\ny, 3, 9' })
    expect(L.slices.map(s => s.frac)).toEqual([0.25, 0.75])
  })
})

describe('chart steps', () => {
  const bar = { id: 'b1', type: 'chart', kind: 'bar', source: COSTS }
  it('a category or a series a step', () => {
    expect(chartSteps({ ...bar, reveal: 'item' })).toEqual([[1, 1], [2, 2], [3, 3]])
    expect(chartSteps({ ...bar, reveal: 'series', stepStart: 2 })).toEqual([[2, 1], [3, 2], [4, 3]])
    expect(chartSteps(bar)).toEqual([])
    expect(chartStepAt({ ...bar, reveal: 'item' }, 2)).toBe(2)
  })
  it('a pie builds by slice, never by series', () => {
    expect(chartModel({ kind: 'pie', reveal: 'series' }).reveal).toBe('none')
    expect(chartSteps({ ...defaultChart('pie'), type: 'chart', id: 'p', reveal: 'item' })).toHaveLength(5)
  })
  it('the deck’s svg has a part per step, and the slide a marker per step', () => {
    const svg = chartSvg({ ...bar, reveal: 'item' }, { deck: 'b1' })
    expect(svg.match(/data-fx-at="/g)).toHaveLength(3)
    expect(chartStepMarkers({ elements: [{ ...bar, reveal: 'item' }] }).match(/data-fx-step="b1"/g)).toHaveLength(3)
    expect(chartSvg({ ...bar, reveal: 'item' }, { step: 1 })).not.toContain('Team seat')
    expect(hasChart({ slides: [{ elements: [bar] }] })).toBe(true)
  })
})

describe('100% stacked bars', () => {
  it('makes each bar a whole and writes each part’s share in it', () => {
    const el = { kind: 'bar', mode: 'percent', source: 'Q, Yes, No\nA, 30, 10\nB, 5, 15' }
    const L = layoutChart(el)
    expect(L.axis.hi).toBe(100)
    expect(L.bars[0].segs.map(s => s.b)).toEqual([75, 100])
    expect(L.bars[1].segs.map(s => s.b)).toEqual([25, 100])
    const svg = chartSvg(el)
    expect(svg).toContain('75%')
    expect(svg).toContain('>100%<')
  })
})

describe('line charts', () => {
  const src = 'Year, A, B\n2020, 3, 5\n2021, , 6\n2022, 4, 2\n2023, 6, 3'
  it('draws a line per series, with a gap at an empty cell, and labels at the ends', () => {
    const svg = chartSvg({ kind: 'line', source: src })
    // A path per series; A's lone first point is a dot, its line only from 2022
    expect(svg.match(/class="pxch-draw"/g)).toHaveLength(2)
    expect(svg.match(/<circle/g)).toHaveLength(7)
    expect(svg).toContain('  A</tspan>')
    expect(chartModel({ kind: 'line' }).legend).toBe(false)
    expect(chartModel({ kind: 'line' }).labels).toBe('end')
  })
  it('builds point by point, or a line at a time', () => {
    const el = { id: 'l', type: 'chart', kind: 'line', source: src }
    expect(chartSteps({ ...el, reveal: 'item' })).toHaveLength(4)
    expect(chartSteps({ ...el, reveal: 'series' })).toHaveLength(2)
    expect(chartSvg({ ...el, reveal: 'item' }, { step: 1 })).not.toContain('2023')
  })
  it('starts the axis at zero unless the values sit far above it', () => {
    expect(layoutChart({ kind: 'line', source: src }).axis.lo).toBe(0)
    expect(layoutChart({ kind: 'line', source: 'M, h\nJan, 13\nJun, 8\nDec, 13.4' }).axis.lo).toBeGreaterThan(0)
  })
})

describe('waterfall charts', () => {
  const src = 'Item, Amount\nAward, 500\nSalaries, -310\nGift, 40\nLeft, ='
  it('starts with a total, steps each change from the last level, and draws = as the total so far', () => {
    const L = layoutChart({ kind: 'waterfall', source: src })
    expect(L.bars.map(b => [b.segs[0].a, b.segs[0].b])).toEqual([[0, 500], [190, 500], [190, 230], [0, 230]])
    expect(L.bars.map(b => b.label.text)).toEqual(['500', '−310', '+40', '230'])
    expect(L.bars[3].total).toBe(true)
    expect(chartModel({ kind: 'waterfall' }).orient).toBe('vertical')
  })
  it('keys only the kinds of bars it has', () => {
    const svg = chartSvg({ kind: 'waterfall', source: 'Item, v\nStart, 10\nDown, -3\nEnd, =' })
    expect(svg).toContain('Decrease')
    expect(svg).not.toContain('Increase')
  })
  it('needs a start and a change, and builds a bar a step, never by series', () => {
    expect(layoutChart({ kind: 'waterfall', source: 'Item, v\nStart, 10' }).error).toBeTruthy()
    expect(chartModel({ kind: 'waterfall', reveal: 'series' }).reveal).toBe('none')
    expect(chartSteps({ id: 'w', type: 'chart', kind: 'waterfall', source: src, reveal: 'item' })).toHaveLength(4)
  })
})

it('copies the table as CSV, without the settings', () => {
  expect(chartCsv(COSTS).split('\n')[0]).toBe('Plan,Servers and database,File storage,Card fees (Stripe),Note')
  expect(chartCsv(COSTS)).toContain('"Pro, monthly",0.08')
})
