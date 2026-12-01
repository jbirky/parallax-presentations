// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// Bar and pie chart elements (toolbar: Charts → Bar chart, Pie chart):
// categories and their values, typed or pasted as a table. Made in
// ChartEditorModal.
//
// The source is a table, comma- or tab-separated (so cells paste in from a
// spreadsheet), under a few optional settings lines:
//
//   title Cost per user, per month
//   format $0.00
//   colors #2B5CFF, #8DB0FF, #EE2B2B
//   Plan, Servers, Storage, Card fees, Note
//   Free, 0.075, 0.005, 0, no revenue
//   "Pro, monthly", 0.08, 0.02, 0.65, of $10 · 92% margin
//
// The header names the series; the first column names the categories. A
// column called Note (or any column of words) is a line of text under each
// category's total. A pie chart plots the first series.
//
// Steps reveal the chart a category (or slice) or a series at a time: each
// is a diagramCore part (data-fx-at), so a deck needs only diagramDeckScript.

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const n1 = v => String(Math.round(v * 10) / 10)

export const CHART_FIELDS = ['kind', 'source', 'theme', 'orient', 'mode', 'totals', 'legend', 'labels', 'donut', 'reveal', 'stepStart', 'dimPast']
const LIMITS = { source: 20000, rows: 60, series: 12 }
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
const PAD = 8

const COLORS = {
  dark: { ink: '#FAFAF7', muted: '#C4C4C2', grid: 'rgba(255,255,255,0.08)', axis: 'rgba(255,255,255,0.3)', note: '#8DB0FF', warn: '#f5a524',
    palette: ['#2B5CFF', '#8DB0FF', '#EE2B2B', '#F5A524', '#3CCB8F', '#B57CFF', '#2EC4D6', '#F06FAE', '#A3E635', '#FB923C', '#94A3B8', '#FDE047'] },
  light: { ink: '#1A1A1A', muted: '#55575C', grid: 'rgba(0,0,0,0.09)', axis: 'rgba(0,0,0,0.35)', note: '#2B5CFF', warn: '#b45309',
    palette: ['#2B5CFF', '#7FA2F5', '#D92B2B', '#D08700', '#139E6A', '#8A55D6', '#1597AD', '#D6457F', '#65A30D', '#EA580C', '#64748B', '#CA8A04'] },
}

// Rough text widths, for laying out labels without a browser
export function textW(s, fs = 13, bold = false) {
  let w = 0
  for (const ch of String(s)) w += /[il.,:;'|!·]/.test(ch) ? 0.3 : /[mwMW@%]/.test(ch) ? 0.85 : /[A-Z0-9$#&]/.test(ch) ? 0.64 : ch === ' ' ? 0.28 : 0.53
  return w * fs * (bold ? 1.06 : 1)
}

// ---------- The source

// A line's cells: tabs if it has any, else commas, with "quoted" cells
function cellsOf(line) {
  if (line.includes('\t')) return line.split('\t').map(c => c.trim())
  const out = []
  let cur = '', q = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++ }
      else if (ch === '"') q = false
      else cur += ch
    } else if (ch === '"' && !cur.trim()) { q = true; cur = '' }
    else if (ch === ',') { out.push(cur.trim()); cur = '' }
    else cur += ch
  }
  out.push(cur.trim())
  return out
}

// A cell's number ("$1,200", "45%", "−3"), or null for words; empty is 0
export function numberOf(cell) {
  const s = String(cell ?? '').trim()
  if (!s) return 0
  const t = s.replace(/[−–]/g, '-').replace(/[$€£¥%\s]/g, '').replace(/(\d),(?=\d{3}\b)/g, '$1')
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null
  return Number(t)
}

// A format such as "$0.00", "0%", "0.0 kg" or "€#,##0": what goes before and
// after the number, and its decimals (null: as many as the data needs, to 2)
export function parseFormat(f) {
  const m = /^(.*?)([#0][#0,]*)(?:\.(0+))?(.*)$/.exec(String(f ?? '').trim())
  if (!m) return { prefix: '', suffix: '', decimals: null }
  return { prefix: m[1], suffix: m[4], decimals: m[3] ? m[3].length : 0 }
}

export function formatValue(v, fmt, decimals) {
  const d = fmt.decimals ?? decimals ?? 0
  const neg = v < 0
  const body = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
  return (neg ? '−' : '') + fmt.prefix + body + fmt.suffix
}

const SETTINGS = /^(title|format|colors|colours|max)\b\s*(.*)$/i

// The source read: { title, format, colors, max, categories, series, notes, noteName, decimals } or { error }
export function parseChart(source) {
  const src = String(source ?? '')
  if (src.length > LIMITS.source) return { error: `The table is longer than ${LIMITS.source.toLocaleString('en-US')} characters.` }
  const out = { title: '', format: parseFormat(''), formatText: '', colors: [], max: null, categories: [], series: [], notes: [], noteName: '', decimals: 0 }
  let header = null
  const rows = []
  for (const raw of src.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#') && !/^#[0-9a-f]{3,8}\b/i.test(line)) continue
    const set = !header && !line.includes('\t') && SETTINGS.exec(line)
    if (set) {
      const key = set[1].toLowerCase(), val = set[2].trim()
      if (key === 'title') out.title = val
      else if (key === 'format') { out.format = parseFormat(val); out.formatText = val }
      else if (key === 'colors' || key === 'colours') out.colors = val.split(/[\s,]+/).filter(c => /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(c))
      else if (key === 'max') { const n = numberOf(val); out.max = n && n > 0 ? n : null }
      continue
    }
    if (!header) header = cellsOf(line)
    else rows.push(cellsOf(line))
  }
  if (!header) return { error: 'Write a header row (the categories’ name, then each series’ name), then a row for each category.' }
  if (!rows.length) return { error: 'Add a row for each category under the header: its name, then its values.' }
  if (rows.length > LIMITS.rows) return { error: `A chart can show up to ${LIMITS.rows} categories.` }
  const width = Math.max(header.length, ...rows.map(r => r.length))
  // A column is a note if it's called that, or if its cells are words
  let noteCol = -1
  for (let c = 1; c < width; c++) {
    const named = /^notes?$/i.test(header[c] || '')
    const words = rows.some(r => r[c] && numberOf(r[c]) === null)
    if (named || words) { noteCol = c; break }
  }
  const valueCols = []
  for (let c = 1; c < width; c++) if (c !== noteCol && rows.some(r => (r[c] ?? '') !== '' && numberOf(r[c]) !== null)) valueCols.push(c)
  if (!valueCols.length) return { error: 'The table has no numbers: put each category’s values in the columns after its name.' }
  if (valueCols.length > LIMITS.series) return { error: `A chart can show up to ${LIMITS.series} series (columns of values).` }
  let decimals = 0
  for (const c of valueCols) {
    out.series.push({ name: header[c] || `Series ${out.series.length + 1}`, values: [] })
    for (const r of rows) {
      const m = /\.(\d+)/.exec(String(r[c] ?? '').replace(/[^\d.]/g, ''))
      if (m) decimals = Math.max(decimals, Math.min(2, m[1].length))
    }
  }
  for (const r of rows) {
    out.categories.push(r[0] || '')
    out.series.forEach((s, k) => s.values.push(numberOf(r[valueCols[k]]) ?? 0))
    out.notes.push(noteCol >= 0 ? (r[noteCol] || '') : '')
  }
  out.noteName = noteCol >= 0 ? header[noteCol] || '' : ''
  out.decimals = decimals
  return out
}

// ---------- The element's settings, checked

export function chartModel(el) {
  const start = Math.round(Number(el?.stepStart))
  const kind = el?.kind === 'pie' ? 'pie' : 'bar'
  const reveal = el?.reveal === 'item' || (kind === 'bar' && el?.reveal === 'series') ? el.reveal : 'none'
  return {
    kind,
    source: String(el?.source ?? ''),
    theme: el?.theme === 'light' ? 'light' : 'dark',
    orient: el?.orient === 'vertical' ? 'vertical' : 'horizontal',
    mode: el?.mode === 'grouped' ? 'grouped' : 'stacked',
    totals: el?.totals !== false,
    legend: el?.legend !== false,
    labels: el?.labels === 'value' || el?.labels === 'none' ? el.labels : 'percent',
    donut: !!el?.donut,
    reveal,
    stepStart: start >= 1 && start <= 1000 ? start : 1,
    dimPast: !!el?.dimPast,
  }
}

function niceStep(raw) {
  const p = Math.pow(10, Math.floor(Math.log10(raw)))
  const f = raw / p
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p
}
// Rounded-out ends and the ticks between
function niceAxis(lo, hi) {
  if (hi === lo) hi = lo + 1
  const step = niceStep((hi - lo) / 4)
  const a = Math.floor(lo / step + 1e-9) * step, b = Math.ceil(hi / step - 1e-9) * step
  const ticks = []
  for (let v = a; v <= b + step / 2; v += step) ticks.push(Math.abs(v) < step * 1e-9 ? 0 : v)
  const dec = Math.max(0, -Math.floor(Math.log10(step) + 1e-9))
  return { lo: a, hi: b, ticks, dec: Math.min(4, dec) }
}

// Legend items in lines from x0, wrapping at x1
function legendLines(names, x0, x1) {
  const lines = [[]]
  let x = x0
  names.forEach((name, k) => {
    const w = 17 + textW(name, 13) + 18
    if (x + w > x1 && lines[lines.length - 1].length) { lines.push([]); x = x0 }
    lines[lines.length - 1].push({ k, name, x })
    x += w
  })
  return lines
}

function stepsOf(m, p) {
  if (m.reveal === 'none') return 0
  if (m.kind === 'pie') return p.categories.length
  return m.reveal === 'series' ? p.series.length : p.categories.length
}

// ---------- Layout

export function layoutChart(el) {
  const m = chartModel(el)
  const p = parseChart(m.source)
  if (p.error) return { m, error: p.error }
  const C = COLORS[m.theme]
  const color = k => p.colors[k] || C.palette[k % C.palette.length]
  if (m.kind === 'pie') return layoutPie(m, p, C, color)
  return m.orient === 'vertical' ? layoutVertical(m, p, C, color) : layoutHorizontal(m, p, C, color)
}

// Each category's stack (or group): [{ k, v, a, b }] with a..b in data units
function barsOf(m, p) {
  const stacked = m.mode === 'stacked' || p.series.length === 1
  return p.categories.map((_, i) => {
    let pos = 0, neg = 0
    const segs = p.series.map((s, k) => {
      const v = s.values[i]
      if (!stacked) return { k, v, a: Math.min(0, v), b: Math.max(0, v) }
      if (v >= 0) { const a = pos; pos += v; return { k, v, a, b: pos } }
      const b = neg; neg += v; return { k, v, a: neg, b }
    })
    return { segs, total: p.series.reduce((t, s) => t + s.values[i], 0), pos, neg }
  })
}
function domainOf(m, p, bars) {
  const stacked = m.mode === 'stacked' || p.series.length === 1
  let lo = 0, hi = 0
  for (const b of bars) for (const s of b.segs) { lo = Math.min(lo, stacked ? b.neg : s.a); hi = Math.max(hi, stacked ? b.pos : s.b) }
  if (p.max) hi = Math.max(hi, p.max)
  return niceAxis(lo, hi)
}

function layoutHorizontal(m, p, C, color) {
  const W = 832
  const stacked = m.mode === 'stacked' || p.series.length === 1
  const fmt = p.format, bars = barsOf(m, p)
  const tickFmt = { ...fmt, decimals: fmt.decimals }
  const labelW = Math.min(300, Math.max(40, ...p.categories.map(c => textW(c, 16, true)))) + 22
  const plotX = PAD + labelW
  const totalText = i => formatValue(bars[i].total, fmt, p.decimals)
  const reserve = m.totals
    ? 14 + Math.max(0, ...p.categories.map((_, i) => stacked
      ? Math.max(textW(totalText(i), 15, true), textW(p.notes[i], 12.5))
      : Math.max(...p.series.map(s => textW(formatValue(s.values[i], fmt, p.decimals), 12.5)))))
    : 16
  const plotW = Math.max(160, W - PAD - plotX - reserve)
  let y = PAD
  const title = p.title ? { y: y + 19 } : null
  if (title) y += 30
  const showLegend = m.legend && p.series.length > 1
  const legend = showLegend ? legendLines(p.series.map(s => s.name), plotX, W - PAD) : []
  const legendTop = y
  if (showLegend) y += legend.length * 22 + 8
  const n = p.series.length
  const barH = stacked ? 30 : Math.max(10, Math.min(24, 64 / n))
  const band = stacked ? 50 : Math.max(50, barH * n + 4 * (n - 1) + 22)
  const top = y + 6
  const rows = p.categories.map((name, i) => ({ i, name, y: top + i * band, h: band }))
  const bottom = top + rows.length * band - 6
  const axis = domainOf(m, p, bars)
  const X = v => plotX + (v - axis.lo) / (axis.hi - axis.lo) * plotW
  return { m, p, C, color, kind: 'h', W, H: bottom + 36, stacked, bars, fmt, tickFmt, labelW, plotX, plotW, title, legend, legendTop, rows, top, bottom, axis, X, barH, band, steps: stepsOf(m, p) }
}

function layoutVertical(m, p, C, color) {
  const W = 832, H = 440
  const stacked = m.mode === 'stacked' || p.series.length === 1
  const fmt = p.format, bars = barsOf(m, p)
  const axis = domainOf(m, p, bars)
  const tickLabel = v => formatValue(v, fmt, fmt.decimals ?? axis.dec)
  const plotX = PAD + Math.max(...axis.ticks.map(v => textW(tickLabel(v), 12))) + 12
  let y = PAD
  const title = p.title ? { y: y + 19 } : null
  if (title) y += 30
  const showLegend = m.legend && p.series.length > 1
  const legend = showLegend ? legendLines(p.series.map(s => s.name), plotX, W - PAD) : []
  const legendTop = y
  if (showLegend) y += legend.length * 22 + 8
  const hasNotes = p.notes.some(Boolean)
  const plotTop = y + (m.totals ? 26 : 10)
  const plotBottom = H - PAD - 24 - (hasNotes ? 18 : 0)
  const plotW = W - PAD - plotX
  const slot = plotW / p.categories.length
  const n = p.series.length
  const barW = stacked ? Math.min(96, slot * 0.58) : Math.min(40, (slot * 0.76) / n)
  const Y = v => plotBottom - (v - axis.lo) / (axis.hi - axis.lo) * (plotBottom - plotTop)
  const cols = p.categories.map((name, i) => ({ i, name, x: plotX + slot * i, w: slot }))
  return { m, p, C, color, kind: 'v', W, H, stacked, bars, fmt, tickLabel, plotX, plotW, plotTop, plotBottom, title, legend, legendTop, cols, slot, barW, axis, Y, hasNotes, steps: stepsOf(m, p) }
}

function layoutPie(m, p, C, color) {
  const s = p.series[0]
  const values = s.values.map(v => Math.max(0, v))
  const sum = values.reduce((a, b) => a + b, 0)
  if (!(sum > 0)) return { m, error: 'A pie chart needs some values above zero in its first column of numbers.' }
  let y = PAD
  const title = p.title ? { y: y + 19 } : null
  if (title) y += 34
  const R = 150
  const items = p.categories.map((name, i) => ({ i, name, v: values[i], raw: s.values[i] }))
  const rowH = items.length > 10 ? 22 : 28
  const legendH = m.legend ? items.length * rowH : 0
  const bodyH = Math.max(2 * R + 16, legendH)
  const cx = PAD + 12 + R, cy = y + bodyH / 2
  const legendX = cx + R + 44
  const legendW = m.legend ? Math.max(...items.map(it => textW(it.name, 14) + 12 + textW(pieValueText(it, sum, p), 13))) + 36 : 0
  const W = Math.max(m.legend ? legendX + legendW + PAD : cx + R + 12 + PAD, title ? textW(p.title, 17, true) + 2 * PAD : 0, 420)
  let a = -Math.PI / 2
  const slices = items.map(it => {
    const da = it.v / sum * 2 * Math.PI
    const sl = { ...it, a0: a, a1: a + da, frac: it.v / sum }
    a += da
    return sl
  })
  return { m, p, C, color, kind: 'pie', W, H: y + bodyH + PAD + 4, title, R, cx, cy, sum, slices, legendX, legendTop: cy - legendH / 2, rowH, steps: stepsOf(m, p) }
}

const pct = f => { const v = f * 100; return (v < 10 && v > 0 && Math.round(v) !== v ? v.toFixed(1) : String(Math.round(v))) + '%' }
const pieValueText = (it, sum, p) => formatValue(it.raw, p.format, p.decimals) + '  ' + pct(it.v / sum)

export function chartBox(el) {
  const L = layoutChart(el)
  return L.error ? { w: 520, h: 140 } : { w: L.W, h: L.H }
}

// Black or white text on a color
function onColor(hex) {
  let h = hex.replace('#', '')
  if (h.length === 3) h = h.replace(/./g, c => c + c)
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#111111' : '#FFFFFF'
}

// ---------- Drawing

// The element as an <svg> filling its box. opts: deck (every step a part,
// shown by diagramCore's step script), step (as at that step; default all),
// standalone (with a size, for an image)
export function chartSvg(el, opts = {}) {
  const L = layoutChart(el)
  const theme = el?.theme === 'light' ? 'light' : 'dark', C0 = COLORS[theme]
  const sizeAttr = (w, h) => (opts.standalone ? ` width="${n1(w)}" height="${n1(h)}"` : '')
  const open = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n1(w)} ${n1(h)}" preserveAspectRatio="xMidYMid meet"${sizeAttr(w, h)} style="width:100%;height:100%;display:block;overflow:visible">`
  if (L.error) {
    const w = 520, h = 140
    return open(w, h) +
      `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="8" fill="none" stroke="${C0.warn}" stroke-dasharray="6 4"/>` +
      `<text x="${w / 2}" y="${h / 2 - 6}" text-anchor="middle" font-family="${esc(FONT)}" font-size="15" font-weight="600" fill="${C0.warn}">${el?.kind === 'pie' ? 'Pie chart' : 'Bar chart'}</text>` +
      `<text x="${w / 2}" y="${h / 2 + 16}" text-anchor="middle" font-family="${esc(FONT)}" font-size="12" fill="${C0.ink}">${esc(L.error.length > 76 ? L.error.slice(0, 75) + '…' : L.error)}</text></svg>`
  }
  const at = opts.deck ? null : opts.step != null ? Math.max(0, Math.min(L.steps, opts.step)) : null
  const part = (step, inner) => (!inner ? '' : opts.deck && step > 0 ? `<g class="pxfx-part" data-fx-at="${step}">${inner}</g>` : at == null || step <= at ? inner : '')
  const text = (x, y, s, { fs = 13, fill = L.C.ink, anchor = 'start', weight = 'normal', extra = '' } = {}) =>
    `<text x="${n1(x)}" y="${n1(y)}" font-family="${esc(FONT)}" font-size="${fs}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}"${extra}>${esc(s)}</text>`
  const body = L.kind === 'pie' ? drawPie(L, part, text, opts) : L.kind === 'v' ? drawVertical(L, part, text) : drawHorizontal(L, part, text)
  return open(L.W, L.H).replace('<svg ', `<svg data-ch="${esc(String(el?.id || 'x').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40))}" `) + body + '</svg>'
}

function drawTitle(L, text) {
  return L.title ? text(L.W / 2, L.title.y, L.p.title, { fs: 17, weight: '600', anchor: 'middle' }) : ''
}
// The legend, each series' entry at its step when series build
function drawLegend(L, part, text) {
  let out = ''
  L.legend.forEach((line, j) => {
    const y = L.legendTop + j * 22
    for (const it of line) {
      const g = `<rect x="${n1(it.x)}" y="${n1(y + 2)}" width="12" height="12" fill="${L.color(it.k)}"/>` + text(it.x + 17, y + 13, it.name, { fill: L.C.muted })
      out += L.m.reveal === 'series' ? part(it.k + 1, g) : g
    }
  })
  return out
}

function drawHorizontal(L, part, text) {
  const { m, p, C, X, axis, rows, bars, stacked } = L
  let out = drawTitle(L, text) + drawLegend(L, part, text)
  // Grid and the axis's labels
  for (const v of axis.ticks) {
    const x = X(v)
    out += `<line x1="${n1(x)}" y1="${n1(L.top - 8)}" x2="${n1(x)}" y2="${n1(L.bottom)}" stroke="${v === 0 && axis.lo < 0 ? C.axis : C.grid}" stroke-width="1"/>`
    out += text(x, L.bottom + 28, formatValue(v, L.fmt, L.fmt.decimals ?? axis.dec), { fs: 12, fill: C.muted, anchor: 'middle' })
  }
  const nSeries = p.series.length
  const last = m.reveal === 'series' ? nSeries : 0
  for (const r of rows) {
    const b = bars[r.i]
    const rowStep = m.reveal === 'item' ? r.i + 1 : 0
    const hasNote = !!p.notes[r.i]
    let label = text(PAD, r.y + r.h / 2 + 6 - (hasNote && !stacked && m.totals ? 8 : 0), r.name, { fs: 16, weight: '600' })
    if (hasNote && !stacked && m.totals) label += text(PAD, r.y + r.h / 2 + 14, p.notes[r.i], { fs: 12.5, fill: C.note })
    let row = label, grow = '', growNeg = ''
    b.segs.forEach((s, k) => {
      const x0 = X(s.a), x1 = X(s.b)
      const yb = stacked ? r.y + (r.h - L.barH) / 2 - 3 : r.y + (r.h - (L.barH * nSeries + 4 * (nSeries - 1))) / 2 - 3 + k * (L.barH + 4)
      const w = Math.max(0, x1 - x0)
      if (!w && !(s.v === 0 && !stacked)) return
      const rect = `<rect x="${n1(x0)}" y="${n1(yb)}" width="${n1(Math.max(w, s.v ? 1 : 0))}" height="${n1(L.barH)}" fill="${L.color(k)}"/>`
      let piece = rect
      if (!stacked && m.totals) {
        const label = formatValue(s.v, L.fmt, p.decimals)
        piece += s.v < 0
          ? text(x0 - 6, yb + L.barH / 2 + 4.5, label, { fs: 12.5, fill: C.muted, anchor: 'end', extra: ' class="pxgt-fade"' })
          : text(x1 + 6, yb + L.barH / 2 + 4.5, label, { fs: 12.5, fill: C.muted, extra: ' class="pxgt-fade"' })
      }
      if (m.reveal === 'series') {
        out += part(k + 1, `<g class="${s.v < 0 ? 'pxch-grow-l' : 'pxgt-grow'}">${rect}</g>` + piece.slice(rect.length))
      } else if (s.v < 0) growNeg += piece
      else grow += piece
    })
    if (grow) row += `<g class="pxgt-grow">${grow}</g>`
    if (growNeg) row += `<g class="pxch-grow-l">${growNeg}</g>`
    // The total at the end of the stack, and its note under it
    let total = ''
    if (stacked && m.totals) {
      const yb = r.y + (r.h - L.barH) / 2 - 3
      const neg = b.pos === 0 && b.neg < 0
      const x = neg ? X(b.neg) - 8 : X(b.pos) + 8
      const anchor = neg ? 'end' : 'start'
      const note = p.notes[r.i]
      total = text(x, yb + (note ? 15 : 20), formatValue(b.total, L.fmt, p.decimals), { fs: 15, weight: '600', anchor, extra: ' class="pxgt-fade"' }) +
        (note ? text(x, yb + 29, note, { fs: 12.5, fill: C.note, anchor, extra: ' class="pxgt-fade"' }) : '')
    }
    if (m.reveal === 'series') out += label.length ? row : '', out += part(last, total)
    else out += part(rowStep, row + total)
  }
  return out
}

function drawVertical(L, part, text) {
  const { m, p, C, Y, axis, cols, bars, stacked } = L
  let out = drawTitle(L, text) + drawLegend(L, part, text)
  for (const v of axis.ticks) {
    const y = Y(v)
    out += `<line x1="${n1(L.plotX)}" y1="${n1(y)}" x2="${n1(L.plotX + L.plotW)}" y2="${n1(y)}" stroke="${v === 0 && axis.lo < 0 ? C.axis : C.grid}" stroke-width="1"/>`
    out += text(L.plotX - 8, y + 4, L.tickLabel(v), { fs: 12, fill: C.muted, anchor: 'end' })
  }
  const nSeries = p.series.length
  const last = m.reveal === 'series' ? nSeries : 0
  for (const c of cols) {
    const b = bars[c.i], cx = c.x + c.w / 2
    const step = m.reveal === 'item' ? c.i + 1 : 0
    // The category's name under its bars, shrunk to fit its slot, and its note
    const fs = Math.max(9, Math.min(14, 14 * (c.w - 6) / Math.max(1, textW(c.name, 14, true))))
    let label = text(cx, L.plotBottom + 20, c.name, { fs: n1(fs), weight: '600', anchor: 'middle' })
    if (p.notes[c.i]) label += text(cx, L.plotBottom + 37, p.notes[c.i], { fs: n1(Math.min(12, fs)), fill: C.note, anchor: 'middle' })
    let grow = '', growNeg = ''
    b.segs.forEach((s, k) => {
      const y0 = Y(s.b), y1 = Y(s.a), h = Math.max(0, y1 - y0)
      if (!h) return
      const x = stacked ? cx - L.barW / 2 : cx - (L.barW * nSeries + 3 * (nSeries - 1)) / 2 + k * (L.barW + 3)
      const rect = `<rect x="${n1(x)}" y="${n1(y0)}" width="${n1(L.barW)}" height="${n1(h)}" fill="${L.color(k)}"/>`
      let tag = ''
      if (!stacked && m.totals && L.barW >= 14) {
        const lab = formatValue(s.v, L.fmt, p.decimals)
        tag = text(x + L.barW / 2, s.v < 0 ? y1 + 14 : y0 - 6, lab, { fs: Math.min(12, Math.max(9, L.barW / 2.6)), fill: C.muted, anchor: 'middle', extra: ' class="pxgt-fade"' })
      }
      if (m.reveal === 'series') out += part(k + 1, `<g class="${s.v < 0 ? 'pxch-drop' : 'pxch-rise'}">${rect}</g>` + tag)
      else if (s.v < 0) growNeg += rect + tag
      else grow += rect + tag
    })
    let row = label
    if (grow) row += `<g class="pxch-rise">${grow}</g>`
    if (growNeg) row += `<g class="pxch-drop">${growNeg}</g>`
    let total = ''
    if (stacked && m.totals) {
      const neg = b.pos === 0 && b.neg < 0
      total = text(cx, neg ? Y(b.neg) + 17 : Y(b.pos) - 8, formatValue(b.total, L.fmt, p.decimals), { fs: 14, weight: '600', anchor: 'middle', extra: ' class="pxgt-fade"' })
    }
    if (m.reveal === 'series') out += row + part(last, total)
    else out += part(step, row + total)
  }
  return out
}

function drawPie(L, part, text, opts) {
  const { m, p, C, R, cx, cy, slices, sum } = L
  let out = drawTitle(L, text)
  const r0 = m.donut ? R * 0.58 : 0
  const pt = (r, a) => `${n1(cx + r * Math.cos(a))} ${n1(cy + r * Math.sin(a))}`
  slices.forEach((s, j) => {
    if (!(s.v > 0)) return
    const col = L.color(s.i)
    const big = s.a1 - s.a0 > Math.PI ? 1 : 0
    let d
    if (s.frac > 0.9999) {
      d = `M${pt(R, -Math.PI / 2)}A${R} ${R} 0 1 1 ${pt(R, Math.PI / 2)}A${R} ${R} 0 1 1 ${pt(R, -Math.PI / 2)}Z` +
        (r0 ? `M${pt(r0, -Math.PI / 2)}A${n1(r0)} ${n1(r0)} 0 1 0 ${pt(r0, Math.PI / 2)}A${n1(r0)} ${n1(r0)} 0 1 0 ${pt(r0, -Math.PI / 2)}Z` : '')
    } else if (r0) {
      d = `M${pt(R, s.a0)}A${R} ${R} 0 ${big} 1 ${pt(R, s.a1)}L${pt(r0, s.a1)}A${n1(r0)} ${n1(r0)} 0 ${big} 0 ${pt(r0, s.a0)}Z`
    } else {
      d = `M${n1(cx)} ${n1(cy)}L${pt(R, s.a0)}A${R} ${R} 0 ${big} 1 ${pt(R, s.a1)}Z`
    }
    const origin = opts.deck ? ` style="transform-box:view-box;transform-origin:${n1(cx)}px ${n1(cy)}px"` : ''
    let g = `<path class="pxch-pie"${origin} d="${d}" fill="${col}" fill-rule="evenodd" stroke="${C.ink === '#FAFAF7' ? 'rgba(0,0,0,0.25)' : '#FFFFFF'}" stroke-width="1.5" stroke-linejoin="round"/>`
    // The slice's share (or value) inside it, when it fits
    if (m.labels !== 'none' && s.a1 - s.a0 > 0.32) {
      const mid = (s.a0 + s.a1) / 2, rr = r0 ? (R + r0) / 2 : R * 0.64
      const lab = m.labels === 'value' ? formatValue(s.raw, p.format, p.decimals) : pct(s.frac)
      g += text(cx + rr * Math.cos(mid), cy + rr * Math.sin(mid) + 5, lab, { fs: 14, weight: '600', fill: onColor(col), anchor: 'middle', extra: ' class="pxgt-fade"' })
    }
    // Its legend row: a swatch, the name, the value and share
    if (m.legend) {
      const y = L.legendTop + j * L.rowH + L.rowH / 2
      g += `<rect x="${n1(L.legendX)}" y="${n1(y - 7)}" width="13" height="13" rx="2" fill="${col}"/>` +
        text(L.legendX + 21, y + 5, s.name, { fs: 14 }) +
        text(L.W - PAD, y + 5, pieValueText(s, sum, p), { fs: 13, fill: C.muted, anchor: 'end', extra: ' xml:space="preserve"' })
    }
    out += part(m.reveal === 'item' ? j + 1 : 0, g)
  })
  if (m.donut) {
    out += text(cx, cy + 6, formatValue(p.series[0].values.reduce((a, b) => a + Math.max(0, b), 0), p.format, p.decimals), { fs: 24, weight: '700', anchor: 'middle' }) +
      text(cx, cy + 26, p.series[0].name, { fs: 12.5, fill: C.muted, anchor: 'middle' })
  }
  return out
}

// ---------- Steps

export function chartStepCount(el) {
  const L = layoutChart(el)
  return L.error ? 0 : L.steps
}
// The chart's steps: [[slide step, chart step]]
export function chartSteps(el) {
  if (el?.type !== 'chart') return []
  const n = chartStepCount(el), start = chartModel(el).stepStart
  return Array.from({ length: n }, (_, i) => [start + i, i + 1]).filter(([s]) => s <= 1000)
}
export function chartStepAt(el, slideStep) {
  let at = 0
  for (const [n, s] of chartSteps(el)) if (n <= slideStep) at = s
  return at
}
export function chartStepMarkers(slide) {
  let html = ''
  for (const el of slide?.elements || []) {
    const id = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
    for (const [n, s] of chartSteps(el)) html += `<span class="fragment" data-fragment-index="${n}" data-fx-step="${id}" data-fx-step-at="${s}" aria-hidden="true" style="position:absolute;"></span>`
  }
  return html
}
export function hasChart(presentation) {
  return (presentation?.slides || []).some(s => (s.elements || []).some(el => el.type === 'chart'))
}

// The table as CSV, without the settings lines
export function chartCsv(source) {
  return String(source ?? '').split(/\r?\n/).filter(l => l.trim() && !SETTINGS.exec(l.trim()) && !/^#(?![0-9a-f]{3,8}\b)/i.test(l.trim()))
    .map(l => cellsOf(l.trim()).map(c => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',')).join('\n') + '\n'
}

// ---------- Starting points

export const CHART_TEMPLATES = [
  {
    key: 'stacked', kind: 'bar', name: 'Stacked bars, with notes', settings: { orient: 'horizontal', mode: 'stacked' }, source: `title Telescope hours by instrument
format 0
Semester, Imager, Spectrograph, Polarimeter, Note
2025A, 120, 210, 30, 82% of nights clear
2025B, 140, 180, 45, a new detector
2026A, 95, 260, 40, 71% of nights clear
2026B, 150, 240, 60, best semester yet`,
  },
  {
    key: 'grouped', kind: 'bar', name: 'Grouped columns', settings: { orient: 'vertical', mode: 'grouped' }, source: `title Course survey
format 0%
Question, 2024, 2025, 2026
Clear lectures, 64, 71, 82
Useful homework, 58, 66, 74
Fair exams, 70, 69, 77
Would recommend, 61, 72, 85`,
  },
  {
    key: 'single', kind: 'bar', name: 'One series, as columns', settings: { orient: 'vertical', mode: 'stacked' }, source: `title Exoplanets by discovery method
format #,##0
Method, Planets
Transit, 4300
Radial velocity, 1100
Microlensing, 230
Imaging, 85
Other, 60`,
  },
  {
    key: 'budget', kind: 'pie', name: 'Budget shares', settings: { donut: false }, source: `title Where the grant goes
format $#,##0
Category, Amount
Salaries, 412000
Equipment, 96000
Computing, 54000
Travel, 38000
Publications, 12000`,
  },
  {
    key: 'donut', kind: 'pie', name: 'Donut, with a total', settings: { donut: true, labels: 'percent' }, source: `title Time spent on a project
format 0 h
Activity, Hours
Writing code, 140
Running it, 60
Making figures, 45
Writing the paper, 80
Meetings, 35`,
  },
]

export function defaultChart(kind = 'bar', dark = true) {
  const t = CHART_TEMPLATES.find(x => x.kind === kind)
  return {
    ...chartModel({ kind, theme: dark ? 'dark' : 'light' }),
    ...t.settings,
    source: t.source,
  }
}
