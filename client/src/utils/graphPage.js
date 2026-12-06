// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// A graph element: expressions typed as in Desmos, drawn in an iframe by
// graphRuntime with the parser from graphParser. The page carries both as
// source, so a presented or exported deck needs no library for them.

import { createMathParser } from './graphParser'
import { graphRuntime } from './graphRuntime'
import { graphFields } from './graphFields'
import { graph3d } from './graph3d'

// Desmos's colors, and brighter ones that read on a dark slide
export const GRAPH_COLORS = {
  light: ['#c74440', '#2d70b3', '#388c46', '#6042a6', '#fa7e19', '#000000'],
  dark: ['#ff6b64', '#5aa9ff', '#4cc36a', '#b18cff', '#ffa447', '#ffffff'],
}

// What a graph element keeps, besides its place on the slide. dims 3 makes
// it a 3D graph, with a camera (turn, tilt) and maybe a spin when presented.
// xScale and yScale are 'linear' (or missing) or 'log', for a 2D graph
export const GRAPH_FIELDS = ['expressions', 'view', 'equalScale', 'grid', 'axes', 'axisNumbers', 'xLabel', 'yLabel', 'zLabel', 'theme', 'background', 'showSliders', 'lockView', 'dims', 'camera', 'spin', 'colorBar', 'xScale', 'yScale']

export const DEFAULT_VIEW = { xMin: -10, xMax: 10, yMin: -7, yMax: 7 }
export const DEFAULT_VIEW_3D = { xMin: -10, xMax: 10, yMin: -10, yMax: 10, zMin: -10, zMax: 10 }
export const DEFAULT_CAMERA = { turn: 35, tilt: 25 }

export function newExpressionId() {
  return Math.random().toString(36).slice(2, 10)
}

export function defaultGraph(dark) {
  const colors = GRAPH_COLORS[dark ? 'dark' : 'light']
  return {
    expressions: [
      { id: newExpressionId(), text: 'y = a sin(bx)', color: colors[0] },
      { id: newExpressionId(), text: 'a = 2', slider: { min: -5, max: 5, step: 0.1 } },
      { id: newExpressionId(), text: 'b = 1', slider: { min: 0, max: 4, step: 0.05 } },
    ],
    view: { ...DEFAULT_VIEW },
    equalScale: true,
    grid: true,
    axes: true,
    axisNumbers: true,
    xLabel: '',
    yLabel: '',
    theme: dark ? 'dark' : 'light',
    background: 'transparent',
    showSliders: true,
    lockView: false,
  }
}

// A 3D graph's surfaces wave across its box: a sliders' worth of z = f(x, y)
export function defaultGraph3d(dark) {
  const colors = GRAPH_COLORS[dark ? 'dark' : 'light']
  return {
    ...defaultGraph(dark),
    dims: 3,
    expressions: [
      { id: newExpressionId(), text: 'z = a sin(bx) cos(by)', color: colors[1] },
      { id: newExpressionId(), text: 'a = 4', slider: { min: -10, max: 10, step: 0.1 } },
      { id: newExpressionId(), text: 'b = 0.5', slider: { min: 0, max: 2, step: 0.05 } },
    ],
    view: { ...DEFAULT_VIEW_3D },
    camera: { ...DEFAULT_CAMERA },
    zLabel: '',
    spin: false,
  }
}

// A log axis's range is positive: what isn't keeps its top (a thousandth
// of it at the bottom), or else becomes 0.1 to 100
function logRange(lo, hi) {
  if (lo > 0 && hi > lo) return [lo, hi]
  if (hi > 0) return [hi / 1000, hi]
  return [0.1, 100]
}

function validView(v, dims3, { xLog = false, yLog = false } = {}) {
  const base = dims3 ? DEFAULT_VIEW_3D : DEFAULT_VIEW
  const n = k => (v && isFinite(+v[k]) ? +v[k] : base[k])
  let { xMin, xMax, yMin, yMax } = { xMin: n('xMin'), xMax: n('xMax'), yMin: n('yMin'), yMax: n('yMax') }
  if (!(xMax > xMin)) ({ xMin, xMax } = base)
  if (!(yMax > yMin)) ({ yMin, yMax } = base)
  if (xLog && !dims3) [xMin, xMax] = logRange(xMin, xMax)
  if (yLog && !dims3) [yMin, yMax] = logRange(yMin, yMax)
  if (!dims3) return { xMin, xMax, yMin, yMax }
  let { zMin, zMax } = { zMin: n('zMin'), zMax: n('zMax') }
  if (!(zMax > zMin)) ({ zMin, zMax } = base)
  return { xMin, xMax, yMin, yMax, zMin, zMax }
}

// The colors of stability a graph draws fixed points and separatrices in:
// the slide's theme's (themes.js slidePalette's stable and unstable), each a
// hex color, or none
export function graphStability(palette) {
  const out = {}
  for (const k of ['stable', 'unstable']) if (typeof palette?.[k] === 'string' && /^#[0-9a-f]{3,8}$/i.test(palette[k])) out[k] = palette[k]
  return Object.keys(out).length ? out : null
}

// The graph as its page reads it. `showAll` draws expressions that appear
// at a step (the editor, thumbnails and the PDF show the finished graph).
// `stability` is the slide's palette (or its colors of stability), for the
// fixed points and separatrices.
export function graphConfig(el, { snapshotKey = null, print = false, editor = false, showAll = false, data, rowsOver, stability } = {}) {
  const config = {}
  for (const key of GRAPH_FIELDS) if (el[key] !== undefined) config[key] = el[key]
  const colors = graphStability(stability)
  if (colors) config.stability = colors
  config.expressions = Array.isArray(el.expressions) ? el.expressions : []
  config.view = validView(el.view, el.dims === 3, { xLog: el.xScale === 'log', yLog: el.yScale === 'log' })
  // The rows its data lines plot, by line id: written in, since a graph's
  // frame can't fetch them (see setGraphDataSource)
  let rows = data !== undefined ? data : dataSource && hasDataLines(el) ? dataSource(el) : null
  // Rows that stand in for some lines': a presented deck's, for poll lines
  if (rowsOver) rows = { ...rows, ...rowsOver }
  if (rows) config.data = rows
  if (el.dims === 3) {
    const c = el.camera || {}
    config.camera = { turn: isFinite(+c.turn) ? +c.turn : DEFAULT_CAMERA.turn, tilt: isFinite(+c.tilt) ? Math.max(-89, Math.min(89, +c.tilt)) : DEFAULT_CAMERA.tilt }
  }
  return { ...config, snapshotKey, print, editor, showAll: showAll || print || editor }
}

// For the editor's snapshot key: a thumbnail isn't reused after a change,
// nor once its data lines' rows have come (or changed), nor in another
// theme's colors of stability
export function graphSnapshotContent(el, stability) {
  const rows = dataSource && hasDataLines(el) ? dataSource(el) : null
  const marks = rows ? Object.keys(rows).sort().map(id => [id, rows[id] && rows[id].version]) : null
  const colors = graphStability(stability)
  return JSON.stringify(GRAPH_FIELDS.map(k => el[k]).concat(marks ? [marks] : [], colors ? [colors] : []))
}

// Whether a graph plots any dataset's rows
export function hasDataLines(el) {
  return Array.isArray(el.expressions) && el.expressions.some(e => e && e.data && typeof e.data === 'object')
}

// Where graphs' data lines get their rows when a page is built without them:
// the editor registers its store (graphData.js), which has fetched them; on
// the server nothing is registered, and decks are given their rows instead
let dataSource = null
export function setGraphDataSource(fn) {
  dataSource = typeof fn === 'function' ? fn : null
}


// The runtime, parser, field numerics and 3D drawing as source, made once
let pageCode = null

// What a deck's graphs share, written into the deck once: the code above,
// with two graphs or more (or a graph's pages, in print), and the columns they
// plot. A graph's page has all of it, since its frame may not be able to reach
// the deck's page, so the deck puts it in before the frame loads
// (graphSharedHtml). Short columns stay in the graph's page.
const SHARED_LENGTH = 100
const COLUMNS_MARK = '<!--graph-columns-->', CODE_MARK = '/*graph-code*/'
// slides: the deck's, or a print's pages' slides, one for each page
export function graphShared(slides) {
  const numbers = new Map()
  const graphs = (slides || []).reduce((n, s) => n + (s?.elements || []).filter(el => el.type === 'graph').length, 0)
  return {
    code: graphs > 1,
    size: () => numbers.size,
    values: () => [...numbers.keys()],
    // The column's number: the same array has the same one
    add(values) {
      if (!numbers.has(values)) numbers.set(values, numbers.size)
      return numbers.get(values)
    },
  }
}

// The config without the rows that are shared columns, and where each goes:
// [line id, field, column number]
function shareRows(config, columns) {
  const shared = [], data = {}
  for (const [id, row] of Object.entries(config.data || {})) {
    data[id] = row
    if (!row || typeof row !== 'object') continue
    data[id] = {}
    for (const [field, values] of Object.entries(row)) {
      if (Array.isArray(values) && values.length >= SHARED_LENGTH) shared.push([id, field, columns.add(values)])
      else data[id][field] = values
    }
  }
  return shared.length ? { config: { ...config, data }, shared } : { config, shared }
}

// A graph's iframe attributes: its page, or with anything shared (`parts`,
// from graphShared()) its page for the deck to finish
export function graphFrameAttrs(el, opts = {}, parts = null) {
  const attr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  const { html, shared } = graphPage(el, opts, parts)
  if (!shared.length && !parts?.code) return `srcdoc="${attr(html)}"`
  return `data-graph-page="${attr(html)}" data-graph-columns="${[...new Set(shared.map(s => s[2]))].join(' ')}"`
}

// After the slides: what the graphs share, and what puts it in their pages
export function graphSharedHtml(parts) {
  if (!parts.size() && !parts.code) return ''
  // In a <script>: no "</script>" or "<!--" can come from the data
  const code = parts.code ? `  <script type="text/plain" id="pp-graph-code">${graphCode()}</script>\n` : ''
  const tags = parts.values().map((values, n) => `  <script type="application/json" id="pp-graph-column-${n}">${JSON.stringify(values).replace(/</g, '\\u003c')}</script>\n`).join('')
  return `\n${code}${tags}  <script>
    document.querySelectorAll('iframe[data-graph-page]').forEach(function (frame) {
      var columns = frame.getAttribute('data-graph-columns').split(' ').filter(Boolean).map(function (n) {
        return n + ':' + document.getElementById('pp-graph-column-' + n).textContent;
      });
      var page = frame.getAttribute('data-graph-page');
      frame.removeAttribute('data-graph-page');
      frame.removeAttribute('data-graph-columns');
      // The code first: a column may have its mark as text
      var code = document.getElementById('pp-graph-code');
      if (code) page = page.replace('${CODE_MARK}', function () { return code.textContent; });
      frame.setAttribute('srcdoc', page.replace('${COLUMNS_MARK}', function () { return '<script>var graphColumns={' + columns.join(',') + '}<\\/script>'; }));
    });
  </script>`
}

export function graphPageHtml(el, opts = {}) {
  return graphPage(el, opts, null).html
}

function graphCode() {
  if (!pageCode) {
    // Its own code has no "</script" or "<!--", and a minifier can't make one
    // that ends the script: in code, "<!--" is "< !--"; in a string, "<\/" is "</"
    pageCode = `(${graphRuntime.toString()})((${createMathParser.toString()})(), (${graphFields.toString()})(), (${graph3d.toString()})(), `
      .replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '< !--')
  }
  return pageCode
}

function graphPage(el, opts, parts) {
  const whole = graphConfig(el, opts)
  const { config, shared } = parts ? shareRows(whole, parts) : { config: whole, shared: [] }
  // What people typed can't end the script either: every < is \u003c
  const json = v => JSON.stringify(v).replace(/</g, '\\u003c')
  const given = shared.length
    ? `(function(c,s){s.forEach(function(p){c.data[p[0]][p[1]]=graphColumns[p[2]]});return c})(${json(config)},${json(shared)})`
    : json(config)
  const code = `${parts?.code ? CODE_MARK : graphCode()}${given});`
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:transparent;-webkit-user-select:none;user-select:none}</style></head><body>${shared.length ? COLUMNS_MARK : ''}<script>${code}</script></body></html>`
  return { html, shared }
}

// The steps a graph's expressions appear and leave at
export function graphSteps(el) {
  const steps = new Set()
  for (const e of el?.expressions || []) {
    if (e?.hidden) continue
    // A line's own step, the step it leaves at, and its field overlays'
    // (equilibria, nullclines…)
    const at = [e?.step, e?.until].concat(e?.field?.steps ? Object.values(e.field.steps) : [])
    for (const v of at) {
      const n = Number(v)
      if (Number.isInteger(n) && n >= 1 && n <= 1000) steps.add(n)
    }
  }
  return [...steps].sort((a, b) => a - b)
}

// A slide's hidden fragments for its graphs' steps, as clickActions'
// stepMarkers are for states; GRAPH_DECK_SCRIPT tells each graph its step
export function graphStepMarkers(slide) {
  let html = ''
  for (const el of slide?.elements || []) {
    if (el.type !== 'graph') continue
    const id = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
    // Reveal renumbers data-fragment-index from 0, so the step is kept apart
    for (const n of graphSteps(el)) html += `<span class="fragment" data-fragment-index="${n}" data-graph-step="${id}" data-graph-step-at="${n}" aria-hidden="true" style="position:absolute;"></span>`
  }
  return html
}

export function hasGraphs(presentation) {
  return (presentation?.slides || []).some(s => (s.elements || []).some(el => el.type === 'graph'))
}

// In a deck with graphs: tells each its step, and moves through the slides
// with the keys a graph hands back once someone has clicked into it
export const GRAPH_DECK_SCRIPT = `
    (function() {
      function stepOf(frame) {
        var slide = frame.closest('section'), id = frame.getAttribute('data-graph-id'), n = 0;
        if (!slide) return 0;
        slide.querySelectorAll('.fragment[data-graph-step]').forEach(function(m) {
          if (m.getAttribute('data-graph-step') === id && m.classList.contains('visible')) n = Math.max(n, +m.getAttribute('data-graph-step-at') || 0);
        });
        return n;
      }
      function send(frame) {
        try { frame.contentWindow.postMessage({ source: 'parallax-deck', type: 'graph-step', step: stepOf(frame) }, '*'); } catch (e) {}
      }
      function sendAll() { document.querySelectorAll('iframe[data-graph-id]').forEach(send); }
      document.querySelectorAll('iframe[data-graph-id]').forEach(function(frame) {
        frame.addEventListener('load', function() { send(frame); });
      });
      ['ready', 'slidechanged', 'fragmentshown', 'fragmenthidden'].forEach(function(name) { Reveal.on(name, sendAll); });
      window.addEventListener('message', function(e) {
        var d = e.data;
        if (!d || d.source !== 'parallax-graph' || d.type !== 'key') return;
        var fromGraph = Array.prototype.some.call(document.querySelectorAll('iframe[data-graph-id]'), function(f) { return f.contentWindow === e.source; });
        if (!fromGraph) return;
        var k = d.key;
        if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !d.shift)) Reveal.next();
        else if (k === 'ArrowLeft' || k === 'PageUp' || (k === ' ' && d.shift)) Reveal.prev();
        else if (k === 'ArrowDown') Reveal.down();
        else if (k === 'ArrowUp') Reveal.up();
        else if (k === 'Home') Reveal.slide(0);
        else if (k === 'End') Reveal.slide(Number.MAX_VALUE);
      });
    })();
`
