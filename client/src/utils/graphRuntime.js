// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// What runs in a graph element's iframe: draws the graph on a canvas, and
// lets the audience pan, zoom, drag points, move sliders and play them.
// Like createMathParser, it has nothing from outside it (the page embeds its
// source): `P` is the parser, `G` the field numerics (graphFields.js), `G3`
// the 3D meshes and renderer (graph3d.js), `config` the graph (graphPage.js
// graphConfig).
//
// Fields (vector fields, systems, slope fields) draw as arrows, streamlines,
// slope marks or moving particles, with their equilibria, separatrices,
// nullclines and paths; a click on the graph starts a path through it.
//
// A 3D graph (dims 3) draws surfaces, curves and points in a box with WebGL
// 2, copied onto the same canvas, and turns when dragged.
//
// Messages it takes from its parent: 'parallax-resize' (its slide is shown);
// { source: 'parallax-deck', type: 'graph-step', step } (the deck's step, for
// expressions that appear at a step); { source: 'parallax-graph-editor',
// type: 'config', config } (the editor's preview). It sends the editor
// { source: 'parallax-graph', type: 'view' | 'param' } when someone pans or
// moves a slider there, and the slide panel its thumbnail.

export function graphRuntime(P, G, G3, config) {
  let C = config
  const THEMES = {
    light: {
      axis: '#2b2b2b', major: 'rgba(0,0,0,0.14)', minor: 'rgba(0,0,0,0.055)', text: '#3a3a3a',
      halo: 'rgba(255,255,255,0.85)', panel: 'rgba(255,255,255,0.94)', panelText: '#222', border: 'rgba(0,0,0,0.14)', accent: '#2d70b3',
      fg: '#1d2430', pos: '#cf5a1f', neg: '#2470cc', mid: 'rgba(255,255,255,0)', null1: '#388c46', null2: '#6042a6', path: '#2b2b2b',
    },
    dark: {
      axis: 'rgba(255,255,255,0.85)', major: 'rgba(255,255,255,0.16)', minor: 'rgba(255,255,255,0.06)', text: 'rgba(255,255,255,0.8)',
      halo: 'rgba(18,18,28,0.8)', panel: 'rgba(24,24,36,0.9)', panelText: '#eee', border: 'rgba(255,255,255,0.16)', accent: '#6fa8ff',
      fg: '#eef1f6', pos: '#ff9759', neg: '#63a6f7', mid: 'rgba(0,0,0,0)', null1: '#4cc36a', null2: '#b18cff', path: 'rgba(255,255,255,0.9)',
    },
  }
  const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif'
  const MATH_FONT = '"Cambria Math", "Latin Modern Math", "STIX Two Math", "Times New Roman", serif'

  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'position:absolute;left:0;top:0;display:block;touch-action:none;'
  document.body.appendChild(canvas)
  const ctx = canvas.getContext('2d')
  let W = 0, H = 0
  let theme = THEMES.light
  let analysis = null
  let values = {} // sliders' current values
  let view = null
  let step = 0
  let hover = null
  let playing = {} // name -> direction
  let snapshotSent = false
  let frame = 0
  let clicks = []   // paths started with a click: { x, y, field }
  let eqHover = null
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  // How much the deck, editor or preview enlarges this frame, which it
  // can't see (a CSS transform): it draws at that size to stay sharp
  let shownScale = 1
  // Canvas pixels per CSS pixel: the screen's density times that, and at
  // least 3 in a PDF; at most 4, which covers a 4K screen at density 1
  const density = () => Math.min(4, Math.max(1, (window.devicePixelRatio || 1) * (C.print ? Math.max(shownScale, 3) : shownScale)))
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

  const copyView = v => {
    const out = { xMin: +v.xMin, xMax: +v.xMax, yMin: +v.yMin, yMax: +v.yMax }
    if (v.zMin !== undefined) { out.zMin = +v.zMin; out.zMax = +v.zMax }
    return out
  }
  const sameView = (a, b) => ['xMin', 'xMax', 'yMin', 'yMax', 'zMin', 'zMax'].every(k => (a[k] === undefined && b[k] === undefined) || Math.abs(a[k] - b[k]) < 1e-9 * Math.max(1, Math.abs(a[k])))
  const is3d = () => C.dims === 3
  // The 3D camera: turned about z from +x, tilted down to the box
  let cam = { turn: 35, tilt: 25 }, spinAngle = 0, lastSpin = 0
  const copyCam = c => ({ turn: c && isFinite(+c.turn) ? +c.turn : 35, tilt: c && isFinite(+c.tilt) ? +c.tilt : 25 })

  function setConfig(next, keepState) {
    C = next
    theme = THEMES[C.theme] || THEMES.light
    logX = C.xScale === 'log' && C.dims !== 3
    logY = C.yScale === 'log' && C.dims !== 3
    dataStyles = new Map()
    analysis = P.analyze(C.expressions || [], { dims: C.dims })
    const kept = values
    values = {}
    for (const it of analysis.items) {
      if (it.kind === 'param' && it.slider) values[it.name] = keepState && typeof kept[it.name] === 'number' && !C.editor ? kept[it.name] : it.literal
    }
    if (!keepState || C.editor) { view = copyView(C.view); cam = copyCam(C.camera) }
    if (logX || logY) view = logView(view)
    if (!keepState) clicks = []
    geo3Key = ''
    fieldGeo = null
    playing = {}
    for (const e of C.expressions || []) {
      const it = analysis.items.find(i => i.id === e.id)
      if (it && it.kind === 'param' && it.slider && e.slider && e.slider.play && !C.print) playing[it.name] = 1
    }
    step = C.showAll ? Infinity : step
    buildPanel()
    request()
  }

  // The view as drawn: with equal scales, y's range follows the shape
  function shown() {
    if (logX || logY) return logView(view)
    if (C.equalScale === false || !W || !H) return view
    const half = (view.xMax - view.xMin) * H / W / 2
    const mid = (view.yMin + view.yMax) / 2
    return { xMin: view.xMin, xMax: view.xMax, yMin: mid - half, yMax: mid + half }
  }

  // A log axis's range, kept positive: what isn't keeps its top (a
  // thousandth of it at the bottom), or else becomes 0.1 to 100
  function logView(v) {
    const fix = (lo, hi) => (lo > 0 && hi > lo ? [lo, hi] : hi > 0 ? [hi / 1000, hi] : [0.1, 100])
    const [xMin, xMax] = logX ? fix(v.xMin, v.xMax) : [v.xMin, v.xMax]
    const [yMin, yMax] = logY ? fix(v.yMin, v.yMax) : [v.yMin, v.yMax]
    return { xMin, xMax, yMin, yMax }
  }

  function exprOf(it) { return (C.expressions || []).find(e => e.id === it.id) || {} }
  // A line shows from its step, and until the step it leaves at (until);
  // the editor and thumbnails (showAll) show every line
  function visible(it) {
    const e = exprOf(it)
    if (e.hidden) return false
    if (C.showAll) return true
    return (!(e.step > 0) || e.step <= step) && !(e.until > 0 && e.until <= step)
  }

  // Rows that arrive as a deck is presented (a poll's answers), by line id.
  // The view widens to hold them, unless the person has moved it
  let widened = null
  function setData(next) {
    C.data = Object.assign({}, C.data, next)
    dataStyles = new Map()
    const placed = () => (logX || logY ? logView(copyView(C.view)) : copyView(C.view))
    // As the graph opened, as reset, or as widened before
    if (!is3d() && (sameView(view, placed()) || (widened && sameView(view, widened)))) {
      const box = placed()
      for (const id of Object.keys(C.data)) {
        const e = (C.expressions || []).find(x => x.id === id)
        const d = C.data[id]
        if (!e || !e.data || !d || !Array.isArray(d.x) || !Array.isArray(d.y)) continue
        const bars = e.data.mark === 'bars'
        for (let i = 0; i < d.x.length; i++) {
          hold(box, 'x', val(d.x[i]), logX)
          if (bars && Array.isArray(d.x2)) hold(box, 'x', val(d.x2[i]), logX)
          hold(box, 'y', val(d.y[i]), logY)
        }
        // Bars stand on 0
        if (bars && !logY && d.x.length) hold(box, 'y', 0, false)
      }
      view = widened = box
    }
    request()
  }
  // Widens a view's range on one axis to a value, with a twentieth to spare
  function hold(box, axis, v, log) {
    if (!isFinite(v) || (log && v <= 0)) return
    const lo = axis + 'Min', hi = axis + 'Max'
    if (v < box[lo]) box[lo] = log ? v / 1.2 : v === 0 ? 0 : v - (box[hi] - v) / 20
    if (v > box[hi]) box[hi] = log ? v * 1.2 : v + (v - box[lo]) / 20
  }

  // ── Numbers ──────────────────────────────────────────────────────────────
  function niceStep(raw) {
    const p = Math.pow(10, Math.floor(Math.log10(raw)))
    const m = raw / p
    const nice = m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10
    return { step: nice * p, minor: nice === 2 ? 4 : 5 }
  }
  // The multiples of `stepSize` from lo to hi. Never more than a few hundred,
  // and never an endless loop: where k passes 2^53, k + 1 is k
  function ticksBetween(lo, hi, stepSize) {
    if (!(stepSize > 0) || !isFinite(lo) || !isFinite(hi)) return []
    const first = Math.ceil(lo / stepSize), last = Math.floor(hi / stepSize)
    if (!(last - first < 500)) return []
    const out = []
    for (let i = 0; i <= last - first; i++) out.push((first + i) * stepSize)
    return out
  }
  function tickLabel(v, stepSize) {
    if (Math.abs(v) < stepSize * 1e-6) return '0'
    if (stepSize >= 1e6 || stepSize < 1e-5) return v.toExponential(2).replace(/\.?0+e/, 'e').replace('-', '−')
    const decimals = Math.max(0, -Math.floor(Math.log10(stepSize) + 1e-9))
    return (Math.round(v / stepSize) * stepSize).toFixed(decimals).replace('-', '−')
  }
  function fmt(v) {
    if (!isFinite(v)) return 'undefined'
    if (v !== 0 && (Math.abs(v) >= 1e6 || Math.abs(v) < 1e-4)) return v.toExponential(3).replace('-', '−')
    return String(parseFloat(v.toPrecision(4))).replace('-', '−')
  }
  function prettyName(name) {
    const greek = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', lambda: 'λ', sigma: 'σ', omega: 'ω', phi: 'φ', rho: 'ρ', theta: 'θ', mu: 'μ', nu: 'ν', kappa: 'κ', eta: 'η' }
    const i = name.indexOf('_')
    const base = i < 0 ? name : name.slice(0, i)
    return { base: greek[base] || base, sub: i < 0 ? '' : name.slice(i + 1) }
  }

  // ── Drawing ──────────────────────────────────────────────────────────────
  // A log axis places a value by its log10 (Tx, Ty), and 0 and less have no
  // place on it; sx/sy and wx/wy go between values and pixels either way,
  // so curves, contours and tracing follow the scale
  let X0, X1, Y0, Y1, TX0, TX1, TY0, TY1
  let logX = false, logY = false
  const Tx = v => (logX ? (v > 0 ? Math.log10(v) : -Infinity) : v)
  const Ty = v => (logY ? (v > 0 ? Math.log10(v) : -Infinity) : v)
  const sx = x => (Tx(x) - TX0) / (TX1 - TX0) * W
  const sy = y => H - (Ty(y) - TY0) / (TY1 - TY0) * H
  const wx = px => { const t = TX0 + px / W * (TX1 - TX0); return logX ? Math.pow(10, t) : t }
  const wy = py => { const t = TY0 + (H - py) / H * (TY1 - TY0); return logY ? Math.pow(10, t) : t }
  const clampPx = v => (v > 1e5 ? 1e5 : v < -1e5 ? -1e5 : v)
  function setFrame(v) {
    X0 = v.xMin; X1 = v.xMax; Y0 = v.yMin; Y1 = v.yMax
    TX0 = Tx(X0); TX1 = Tx(X1); TY0 = Ty(Y0); TY1 = Ty(Y1)
  }

  function env() {
    const e = P.paramValues(analysis, values)
    e.x = 0; e.y = 0; e.t = 0; e.theta = 0
    return e
  }

  function draw() {
    if (!W || !H || !analysis) return
    if (is3d()) { draw3d(); snapshot(); return }
    setFrame(shown())
    ctx.clearRect(0, 0, W, H)
    if (C.background && C.background !== 'transparent') {
      ctx.fillStyle = C.background
      ctx.fillRect(0, 0, W, H)
    }
    const E = env()
    const ticks = gridAndAxes()
    const items = analysis.items.filter(visible)
    const fg = fieldGeometry(E)
    const fieldsDo = fn => { try { fn() } catch (e) { ctx.globalAlpha = 1; ctx.setLineDash([]) } }
    fieldsDo(() => drawShades(fg))
    // One expression that fails to draw leaves the others drawn
    const each = (kinds, fn) => {
      for (const it of items) {
        if (!kinds.includes(it.kind)) continue
        try { fn(it) } catch (e) { ctx.globalAlpha = 1; ctx.setLineDash([]) }
      }
    }
    each(['region'], it => drawRegion(it, E))
    fieldsDo(() => drawFieldMarks(fg, E))
    dataHits = []
    each(['data'], it => drawData(it))
    each(['explicit', 'function', 'polar', 'parametric', 'implicit'], it => {
      if (it.kind === 'explicit' || (it.kind === 'function' && it.graph)) strokeRuns(explicitRuns(it.f, E, it.axis || 'y'), exprOf(it))
      else if (it.kind === 'polar') strokeRuns(curveRuns(it, E, 'theta'), exprOf(it))
      else if (it.kind === 'parametric') strokeRuns(curveRuns(it, E, 't'), exprOf(it))
      else if (it.kind === 'implicit') strokeRuns(contour(it.F, E), exprOf(it))
    })
    fieldsDo(() => drawFieldPaths(fg, E))
    axisNumbers(ticks)
    axisLabels()
    fieldsDo(() => drawDataKeys(items))
    each(['point'], it => drawPoint(it, E))
    fieldsDo(() => drawFieldPoints(fg, E))
    fieldsDo(() => drawMoving(fg))
    if (hover) drawHover()
    if (eqHover) drawEquilibriumCard(eqHover)
    snapshot()
  }
  // The slide panel's thumbnail, once
  function snapshot() {
    if (C.snapshotKey && !snapshotSent && analysis.items.length) {
      snapshotSent = true
      try { parent.postMessage({ source: 'parallax-embed', type: 'snapshot', key: C.snapshotKey, dataUrl: canvas.toDataURL('image/png') }, '*') } catch (e) { /* keeps its placeholder */ }
    }
  }

  // ── 3D ───────────────────────────────────────────────────────────────────
  const SURFACE_KINDS = ['surface', 'psurface', 'implicit3']
  let r3 = null, geo3 = null, geo3Key = ''
  function box3() {
    const v = view
    return { xMin: v.xMin, xMax: v.xMax, yMin: v.yMin, yMax: v.yMax, zMin: v.zMin !== undefined ? v.zMin : -10, zMax: v.zMax !== undefined ? v.zMax : 10 }
  }
  function env3() { const e = env(); e.z = 0; e.u = 0; e.v = 0; return e }
  const num = (v, d) => (v !== undefined && v !== '' && isFinite(+v) ? +v : d)
  // A value in space's drawing, unless its options say otherwise (the
  // editor's VOLUME_DEFAULTS)
  const VOLUME = { draw: 'slices', levels: 5, opacity: 0.5, density: 'normal', sizeBy: true, contours: false, cmap: 'auto' }
  const isVolume = it => it.kind === 'field3' || (it.kind === 'function' && it.graph === 'w')
  const optNum = v => (v === undefined || v === null || v === '' || !isFinite(+v) ? null : +v)
  const scaleOpts = o => ({ cmap: o.cmap, min: optNum(o.wMin), max: optNum(o.wMax) })
  const modeOf = sc => (sc.kind === 'diverging' ? 3 : 2)
  // Meshes and lines, worked out again only when the box, sliders, lines or step change
  function geometry3(E, box) {
    const key = JSON.stringify([box, values, C.expressions, step, C.grid, C.axes])
    if (geo3 && key === geo3Key) return geo3
    geo3Key = key
    if (geo3 && r3) { geo3.surfaces.forEach(s => r3.free(s.mesh)); geo3.lines.forEach(l => r3.free(l.mesh)); geo3.dots.forEach(d => r3.free(d.mesh)) }
    const surfaces = [], lines = [], points = [], dots = [], bars = [], R = r3 || G3.renderer(document)
    const span = k => box[k + 'Max'] - box[k + 'Min']
    const stepOf = k => G3.niceStep(span(k), 10)
    // A surface colored by a function: its value at each point, the scale, a color bar
    const byFunction = (s, it, o, uv) => {
      if (o.color !== 'function' || !it.colorF) return s
      G3.values(s.mesh, it.colorF, E, uv)
      const sc = G3.colorScale(G3.usedValues(s.mesh), scaleOpts(o))
      G3.fillMissing(s.mesh, sc)
      bars.push({ title: o.colorBy, scale: sc })
      return Object.assign(s, { mode: modeOf(sc), wRange: [sc.min, sc.max] })
    }
    for (const it of analysis.items) {
      if (!visible(it)) continue
      const e = exprOf(it), color = e.color || '#c74440', o = e.surface || {}
      const fine = o.detail === 'fine'
      try {
        if (it.kind === 'surface' || (it.kind === 'function' && it.graph === 'z')) {
          const axis = it.axis || 'z', A = axis === 'z' ? ['x', 'y'] : axis === 'x' ? ['y', 'z'] : ['x', 'z']
          const mesh = G3.explicit(it.f, E, box, axis, fine ? 140 : 72)
          surfaces.push(byFunction({ mesh, color, mode: o.color === 'height' ? 1 : 0, meshStep: o.mesh === false ? [0, 0] : [stepOf(A[0]), stepOf(A[1])], contour: o.contours ? G3.niceStep(span('z'), 12) : 0, lineColor: theme.fg }, it, o, false))
        } else if (it.kind === 'psurface') {
          const u0 = num(e.uMin, 0), u1 = num(e.uMax, 2 * Math.PI), v0 = num(e.vMin, 0), v1 = num(e.vMax, Math.PI), n = fine ? 120 : 64
          const mesh = G3.parametric(it.fx, it.fy, it.fz, E, u0, u1, v0, v1, n, n)
          surfaces.push(byFunction({ mesh, color, mode: o.color === 'height' ? 1 : 0, meshStep: o.mesh === false ? [0, 0] : [(u1 - u0) / 16, (v1 - v0) / 16], contour: o.contours ? G3.niceStep(span('z'), 12) : 0, lineColor: theme.fg }, it, o, true))
        } else if (it.kind === 'implicit3') {
          const mesh = G3.implicit(it.F, E, box, fine ? 72 : 44)
          surfaces.push(byFunction({ mesh, color, mode: o.color === 'height' ? 1 : 0, meshStep: [0, 0], contour: o.contours ? G3.niceStep(span('z'), 12) : 0, lineColor: theme.fg }, it, o, false))
        } else if (it.kind === 'curve3') {
          const runs = G3.curve(it.fx, it.fy, it.fz, E, num(e.min, 0), num(e.max, 2 * Math.PI), 800)
          if (o.color === 'function' && it.colorF) {
            const wOf = p => {
              E.x = p[0]; E.y = p[1]; E.z = p[2]; E.t = p[3]; E.r = Math.hypot(p[0], p[1]); E.theta = Math.atan2(p[1], p[0])
              const v = it.colorF(E)
              return isFinite(v) ? v : NaN
            }
            const sc = G3.colorScale(runs.flatMap(run => run.map(wOf)), scaleOpts(o)), mid = (sc.min + sc.max) / 2
            const mesh = R.lines(runs, p => { const v = wOf(p); return v === v ? v : mid })
            E.x = 0; E.y = 0; E.z = 0; E.t = 0; E.r = 0; E.theta = 0
            lines.push({ mesh, color, width: e.width || 2.5, alpha: 1, mode: modeOf(sc), wRange: [sc.min, sc.max] })
            bars.push({ title: o.colorBy, scale: sc })
          } else lines.push({ mesh: R.lines(runs), color, width: e.width || 2.5, alpha: 1 })
        } else if (isVolume(it)) {
          volume(it, e, E, box, surfaces, dots, bars)
        } else if (it.kind === 'point3') {
          const p = [it.fx(E), it.fy(E), it.fz(E)]
          if (p.every(isFinite)) points.push({ p, e, color })
        }
      } catch (err) { /* the others still draw */ }
    }
    // The box's edges, the floor's grid and the axes
    const X = [box.xMin, box.xMax], Y = [box.yMin, box.yMax], Z = [box.zMin, box.zMax]
    const edges = []
    for (const y of Y) for (const z of Z) edges.push([[X[0], y, z], [X[1], y, z]])
    for (const x of X) for (const z of Z) edges.push([[x, Y[0], z], [x, Y[1], z]])
    for (const x of X) for (const y of Y) edges.push([[x, y, Z[0]], [x, y, Z[1]]])
    lines.push({ mesh: R.lines(edges), color: theme.fg, width: 1, alpha: 0.28, clip: false })
    const floor = Math.min(Math.max(0, box.zMin), box.zMax)
    if (C.grid !== false) {
      const grid = []
      const tx = stepOf('x'), ty = stepOf('y')
      for (let x = Math.ceil(box.xMin / tx) * tx; x <= box.xMax + 1e-9; x += tx) grid.push([[x, box.yMin, floor], [x, box.yMax, floor]])
      for (let y = Math.ceil(box.yMin / ty) * ty; y <= box.yMax + 1e-9; y += ty) grid.push([[box.xMin, y, floor], [box.xMax, y, floor]])
      lines.push({ mesh: R.lines(grid), color: theme.fg, width: 1, alpha: 0.13, clip: false })
    }
    if (C.axes !== false) {
      const ox = Math.min(Math.max(0, box.xMin), box.xMax), oy = Math.min(Math.max(0, box.yMin), box.yMax)
      lines.push({ mesh: R.lines([[[box.xMin, oy, floor], [box.xMax, oy, floor]], [[ox, box.yMin, floor], [ox, box.yMax, floor]], [[ox, oy, box.zMin], [ox, oy, box.zMax]]]), color: theme.fg, width: 1.6, alpha: 0.75, clip: false })
    }
    geo3 = { surfaces, lines, points, dots, bars, floor }
    return geo3
  }
  // w = F(x, y, z), shown as color: slices through the box (unlit, so the
  // colors read true), level surfaces (see-through, at evenly spaced values
  // within its range), or dots at the middles of a grid of cells
  function volume(it, e, E, box, surfaces, dots, bars) {
    const v = { ...VOLUME, ...(e.volume || {}) }, F = it.f, fine = v.detail === 'fine'
    const bar = { title: it.name || 'w' }
    if (v.draw === 'levels') {
      const n = fine ? 60 : 40, grid = G3.sample(F, E, box, n)
      const sc = G3.colorScale(grid, scaleOpts(v)), count = Math.max(1, Math.min(12, Math.round(+v.levels) || 5))
      bar.marks = []
      for (let k = 1; k <= count; k++) {
        const level = sc.min + (sc.max - sc.min) * k / (count + 1)
        const mesh = G3.implicit(F, E, box, n, level, grid)
        mesh.w = new Float32Array(mesh.pos.length / 3).fill(level)
        surfaces.push({ mesh, mode: modeOf(sc), wRange: [sc.min, sc.max], alpha: Math.min(1, Math.max(0.1, +v.opacity || 0.5)), meshStep: [0, 0], contour: 0, lineColor: theme.fg })
        bar.marks.push(level)
      }
      bars.push(Object.assign(bar, { scale: sc }))
    } else if (v.draw === 'points') {
      const n = v.density === 'sparse' ? 9 : v.density === 'dense' ? 18 : 13
      const mesh = G3.cloud(F, E, box, n), sc = G3.colorScale(mesh.w, scaleOpts(v))
      dots.push({ mesh, mode: modeOf(sc), wRange: [sc.min, sc.max], size: n === 9 ? 14 : n === 13 ? 10 : 7, sizeBy: v.sizeBy !== false })
      bars.push(Object.assign(bar, { scale: sc }))
    } else {
      const sc = G3.colorScale(G3.sample(F, E, box, 24), scaleOpts(v))
      for (const k of ['x', 'y', 'z']) {
        if (v.slices && v.slices[k] === false) continue
        const c = it.at && it.at[k] ? it.at[k](E) : (box[k + 'Min'] + box[k + 'Max']) / 2
        if (!(c >= box[k + 'Min'] && c <= box[k + 'Max'])) continue
        const mesh = G3.slice(F, E, box, k, c, fine ? 120 : 64)
        G3.fillMissing(mesh, sc)
        surfaces.push({ mesh, mode: modeOf(sc), wRange: [sc.min, sc.max], lit: 0, meshStep: [0, 0], contour: v.contours ? G3.niceStep(sc.max - sc.min, 10) : 0, contourW: true, lineColor: theme.fg })
      }
      bars.push(Object.assign(bar, { scale: sc }))
    }
  }
  function draw3d() {
    ctx.clearRect(0, 0, W, H)
    if (C.background && C.background !== 'transparent') { ctx.fillStyle = C.background; ctx.fillRect(0, 0, W, H) }
    const box = box3(), E = env3()
    if (!r3) r3 = G3.renderer(document)
    const g = geometry3(E, box)
    const camera = G3.camera(box, cam.turn + spinAngle, cam.tilt, W, H)
    const out = r3.draw(camera, box, W, H, density(), g.surfaces, g.lines, g.dots)
    if (!out) {
      haloText('3D graphs need WebGL 2, which this browser has turned off.', W / 2, H / 2, 'center', 'middle', '14px ' + FONT)
      return
    }
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.drawImage(out, 0, 0)
    ctx.restore()
    labels3(camera, box, g)
    colorBars(g.bars)
  }
  // A key for each value shown as color, down the right side: its map, the
  // ends and middle of its range (0 for a diverging map), marks at the
  // level surfaces drawn, and its name
  function colorBars(bars) {
    if (C.colorBar === false || !bars.length) return
    const top = 66, h = Math.max(60, Math.min(160, H - top - 80)), bw = 10
    const label = v => String(parseFloat(v.toPrecision(3))).replace('-', '−')
    let right = W - 14
    for (const b of bars.slice(0, 3)) {
      const sc = b.scale, x = right - bw
      const yOf = v => top + h - (v - sc.min) / (sc.max - sc.min) * h
      const grad = ctx.createLinearGradient(0, top + h, 0, top)
      for (let i = 0; i <= 20; i++) grad.addColorStop(i / 20, 'rgb(' + G3.colormap(i / 20, sc.kind).map(c => Math.round(c * 255)).join(',') + ')')
      ctx.fillStyle = grad
      ctx.fillRect(x, top, bw, h)
      ctx.strokeStyle = theme.border
      ctx.lineWidth = 1
      ctx.strokeRect(x + 0.5, top + 0.5, bw - 1, h - 1)
      if (b.marks) {
        ctx.beginPath()
        for (const m of b.marks) { const y = Math.round(yOf(m)) + 0.5; ctx.moveTo(x - 3, y); ctx.lineTo(x + bw + 3, y) }
        ctx.strokeStyle = theme.fg
        ctx.stroke()
      }
      const mid = sc.kind === 'diverging' && sc.min < 0 && sc.max > 0 ? 0 : (sc.min + sc.max) / 2
      let widest = 0
      ctx.font = '11px ' + FONT
      for (const v of [sc.max, mid, sc.min]) {
        const t = label(v)
        widest = Math.max(widest, ctx.measureText(t).width)
        haloText(t, x - 5, yOf(v), 'right', 'middle', '11px ' + FONT)
      }
      const title = String(b.title || '').trim(), name = title.length > 16 ? title.slice(0, 15) + '…' : title
      haloText(name, right, top - 17, 'right', 'middle', 'italic 14px ' + MATH_FONT)
      ctx.font = 'italic 14px ' + MATH_FONT
      right -= Math.max(widest + 5 + bw, ctx.measureText(name).width) + 18
    }
  }
  // Numbers along the axes, the axes' names, and the points
  function labels3(camera, box, g) {
    const font = '12px ' + FONT, nameFont = 'italic 16px ' + MATH_FONT
    const ox = Math.min(Math.max(0, box.xMin), box.xMax), oy = Math.min(Math.max(0, box.yMin), box.yMax), oz = g.floor
    // Where an axis points toward the viewer its numbers bunch up over another's: keep the first of any that overlap
    const taken = []
    const fits = (text, x, y, align, size) => {
      ctx.font = size === 16 ? nameFont : font
      const w = ctx.measureText(text).width + 4, h = size + 2
      const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, y0 = y - h / 2
      if (taken.some(b => x0 < b[2] && b[0] < x0 + w && y0 < b[3] && b[1] < y0 + h)) return false
      taken.push([x0, y0, x0 + w, y0 + h])
      return true
    }
    if (C.axes !== false) {
      const names = [['x', C.xLabel || 'x', [box.xMax + (box.xMax - box.xMin) * 0.07, oy, oz]], ['y', C.yLabel || 'y', [ox, box.yMax + (box.yMax - box.yMin) * 0.07, oz]], ['z', C.zLabel || 'z', [ox, oy, box.zMax + (box.zMax - box.zMin) * 0.06]]]
      for (const [, name, p] of names) { const q = camera.project(p); fits(name, q[0], q[1], 'center', 16); haloText(name, q[0], q[1], 'center', 'middle', nameFont) }
    }
    if (C.axes !== false && C.axisNumbers !== false) {
      for (const [k, at] of [['x', t => [t, oy, oz]], ['y', t => [ox, t, oz]], ['z', t => [ox, oy, t]]]) {
        const s = G3.niceStep(box[k + 'Max'] - box[k + 'Min'], 5)
        for (const t of ticksBetween(box[k + 'Min'], box[k + 'Max'], s)) {
          // Not 0, nor the far end, where the axis's name goes
          if (Math.abs(t) < s * 1e-6 || t > box[k + 'Max'] - s * 0.5) continue
          const q = camera.project(at(t)), text = tickLabel(t, s)
          const x = q[0] + (k === 'z' ? -8 : 0), y = q[1] + (k === 'z' ? 0 : 10), align = k === 'z' ? 'right' : 'center'
          if (fits(text, x, y, align, 12)) haloText(text, x, y, align, 'middle', font)
        }
      }
    }
    for (const { p, e, color } of g.points) {
      const q = camera.project(p)
      ctx.beginPath()
      ctx.arc(q[0], q[1], (e.width || 2.5) + 2.5, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
      ctx.lineWidth = 1.5
      ctx.strokeStyle = theme.halo
      ctx.stroke()
      const label = e.label ? e.label : e.showCoords ? '(' + fmt(p[0]) + ', ' + fmt(p[1]) + ', ' + fmt(p[2]) + ')' : ''
      if (label) haloText(label, q[0] + 9, q[1] - 7, 'left', 'bottom', '13px ' + FONT, color)
    }
  }
  // Scroll and pinch scale the box about its middle, as Desmos 3D does
  function zoom3(factor) {
    const b = box3(), out = {}
    for (const k of ['x', 'y', 'z']) {
      const mid = (b[k + 'Min'] + b[k + 'Max']) / 2, half = (b[k + 'Max'] - b[k + 'Min']) / 2 * factor
      if (!(half > 1e-9) || !(half < 1e12)) return
      out[k + 'Min'] = mid - half; out[k + 'Max'] = mid + half
    }
    view = out
    viewChanged()
  }
  function spinning() { return is3d() && C.spin && !C.print && !C.editor && !reduceMotion && !(drag && drag.kind === 'turn') }

  // The lines and numbers along an axis: { majors, minors, label, zero }.
  // Linear: multiples of a nice step about 90 pixels apart. Log: powers of
  // ten (every few, when they crowd), with 2 to 9 between when there's room
  function linearTicks(lo, hi, length, forced) {
    const t = forced || niceStep((hi - lo) * 90 / length)
    return {
      step: t, majors: ticksBetween(lo, hi, t.step), minors: ticksBetween(lo, hi, t.step / t.minor),
      label: v => tickLabel(v, t.step), zero: v => Math.abs(v) < t.step * 1e-6,
    }
  }
  const SUPERSCRIPT = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }
  function logLabel(v) {
    const k = Math.floor(Math.log10(v) + 1e-9)
    const m = Math.round(v / Math.pow(10, k))
    if (k >= -3 && k <= 3) return String(parseFloat(v.toPrecision(6)))
    const power = '10' + String(k).split('').map(c => SUPERSCRIPT[c]).join('')
    return m === 1 ? power : m + '×' + power
  }
  function logTicks(lo, hi, length) {
    const a = Math.log10(lo), b = Math.log10(hi)
    // Under about a decade across, nice linear steps read better
    if (b - a < 0.6) return linearTicks(lo, hi, length)
    const perDecade = length / (b - a)
    const every = perDecade >= 40 ? 1 : Math.ceil(40 / perDecade)
    const mantissas = perDecade >= 360 ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : perDecade >= 180 ? [1, 2, 5] : [1]
    const between = perDecade >= 60 ? [2, 3, 4, 5, 6, 7, 8, 9].filter(m => !mantissas.includes(m)) : []
    const majors = [], minors = []
    for (let k = Math.floor(a); k <= Math.ceil(b) && majors.length + minors.length < 600; k++) {
      const p = Math.pow(10, k)
      for (const m of mantissas) {
        const v = m * p
        if (v >= lo && v <= hi && (m > 1 || ((k % every) + every) % every === 0)) majors.push(v)
      }
      for (const m of between) { const v = m * p; if (v >= lo && v <= hi) minors.push(v) }
    }
    return { majors, minors, label: logLabel, zero: () => false }
  }

  function gridAndAxes() {
    const xt = logX ? logTicks(X0, X1, W) : linearTicks(X0, X1, W)
    const yt = logY ? logTicks(Y0, Y1, H)
      : C.equalScale === false || logX ? linearTicks(Y0, Y1, H) : linearTicks(Y0, Y1, H, xt.step)
    const line = (x0, y0, x1, y1) => { ctx.moveTo(x0, y0); ctx.lineTo(x1, y1) }
    if (C.grid !== false) {
      ctx.lineWidth = 1
      for (const major of [false, true]) {
        ctx.beginPath()
        ctx.strokeStyle = major ? theme.major : theme.minor
        for (const v of major ? xt.majors : xt.minors) { const p = Math.round(sx(v)) + 0.5; line(p, 0, p, H) }
        for (const v of major ? yt.majors : yt.minors) { const p = Math.round(sy(v)) + 0.5; line(0, p, W, p) }
        ctx.stroke()
      }
    }
    if (C.axes !== false) {
      ctx.beginPath()
      ctx.strokeStyle = theme.axis
      ctx.lineWidth = 1.25
      // A log axis has no 0: the other axis runs along the edge
      if (logX) line(0.5, 0, 0.5, H)
      else if (X0 <= 0 && X1 >= 0) { const p = Math.round(sx(0)) + 0.5; line(p, 0, p, H) }
      if (logY) line(0, H - 0.5, W, H - 0.5)
      else if (Y0 <= 0 && Y1 >= 0) { const p = Math.round(sy(0)) + 0.5; line(0, p, W, p) }
      ctx.stroke()
    }
    return { xt, yt }
  }

  function haloText(text, x, y, align, baseline, font, color) {
    ctx.font = font
    ctx.textAlign = align
    ctx.textBaseline = baseline
    ctx.lineJoin = 'round'
    ctx.lineWidth = 3
    ctx.strokeStyle = theme.halo
    ctx.strokeText(text, x, y)
    ctx.fillStyle = color || theme.text
    ctx.fillText(text, x, y)
  }

  function axisNumbers({ xt, yt }) {
    if (C.axisNumbers === false || C.axes === false) return
    const font = '12px ' + FONT
    // Numbers sit by the axis, or along the edge it's past (a log axis's
    // other axis is always at the edge: its 0 is infinitely far)
    const ay = Math.min(Math.max(sy(0), 2), H - 18)
    const ax = Math.min(Math.max(sx(0), 30), W - 4)
    const originShown = X0 <= 0 && X1 >= 0 && Y0 <= 0 && Y1 >= 0
    for (const v of xt.majors) {
      if (xt.zero(v)) continue
      const p = sx(v)
      if (p < 12 || p > W - 12) continue
      haloText(xt.label(v), p, ay + 4, 'center', 'top', font)
    }
    for (const v of yt.majors) {
      if (yt.zero(v)) continue
      const p = sy(v)
      if (p < 10 || p > H - 10) continue
      haloText(yt.label(v), ax - 5, p, 'right', 'middle', font)
    }
    if (originShown) haloText('0', sx(0) - 5, sy(0) + 4, 'right', 'top', font)
  }

  function axisLabels() {
    const font = 'italic 16px ' + MATH_FONT
    if (C.xLabel) haloText(C.xLabel, W - 8, Math.min(Math.max(sy(0), 20), H - 24) - 6, 'right', 'bottom', font)
    // On a log x axis the y numbers run down the left edge: the label goes past them
    if (C.yLabel) haloText(C.yLabel, logX ? 40 : Math.min(Math.max(sx(0), 8), W - 40) + 8, 8, 'left', 'top', font)
  }

  function styleFor(e) {
    ctx.strokeStyle = e.color || '#c74440'
    ctx.lineWidth = e.width || 2.5
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    const w = ctx.lineWidth
    ctx.setLineDash(e.style === 'dashed' ? [w * 3.2, w * 2.4] : e.style === 'dotted' ? [0.01, w * 2.2] : [])
  }

  function strokeRuns(runs, e) {
    styleFor(e)
    ctx.beginPath()
    for (const run of runs) {
      if (run.length < 2) continue
      ctx.moveTo(run[0][0], run[0][1])
      for (let i = 1; i < run.length; i++) ctx.lineTo(run[i][0], run[i][1])
    }
    ctx.stroke()
    ctx.setLineDash([])
  }

  // y = f(x) (or x = f(y)) one sample a pixel. Where it jumps, halving the
  // gap tells a steep curve (the jump shrinks) from a break (tan x, floor x:
  // it doesn't), and the halving's points carry each side up to the break.
  function explicitRuns(f, E, axis) {
    const horiz = axis === 'y'
    // A sample a screen pixel, up to two a CSS pixel
    const k = Math.min(2, density())
    const n = Math.ceil((horiz ? W : H) * k)
    const toWorld = horiz ? px => wx(px / k) : px => wy(px / k)
    const toPx = horiz ? sy : sx
    const key = horiz ? 'x' : 'y'
    const at = u => { E[key] = u; return f(E) }
    const place = (u, val) => (horiz ? [sx(u), clampPx(sy(val))] : [clampPx(sx(val)), sy(u)])
    const runs = []
    let run = [], pu = 0, pv = NaN
    for (let i = 0; i <= n; i++) {
      const u = toWorld(i)
      const val = at(u)
      if (!isFinite(val)) {
        if (run.length) { runs.push(run); run = [] }
        pv = NaN
        continue
      }
      if (isFinite(pv) && Math.abs(toPx(val) - toPx(pv)) > 24) {
        let a = pu, b = u, fa = pv, fb = val, broken = false
        const left = [], right = []
        for (let k = 0; k < 30; k++) {
          const m = (a + b) / 2
          const fm = at(m)
          if (!isFinite(fm)) { broken = true; break }
          if (Math.abs(fm - fa) > Math.abs(fb - fm)) { b = m; fb = fm; right.push(place(m, fm)) } else { a = m; fa = fm; left.push(place(m, fm)) }
        }
        if (broken || Math.abs(toPx(fb) - toPx(fa)) > 2) {
          run.push(...left)
          runs.push(run)
          run = right.reverse()
        }
      }
      run.push(place(u, val))
      pv = val
      pu = u
    }
    if (run.length) runs.push(run)
    return runs
  }

  // Parametric and polar curves over their own range
  function curveRuns(it, E, key) {
    const e = exprOf(it)
    const lo = isFinite(+e.min) && e.min !== '' && e.min != null ? +e.min : 0
    const hi = isFinite(+e.max) && e.max !== '' && e.max != null ? +e.max : 2 * Math.PI
    const n = Math.min(20000, Math.max(800, Math.ceil(Math.abs(hi - lo) * 150)))
    const runs = []
    let run = []
    let prev = null
    for (let i = 0; i <= n; i++) {
      E[key] = lo + (hi - lo) * i / n
      let x, y
      if (key === 't') { x = it.fx(E); y = it.fy(E) } else { const r = it.f(E); x = r * Math.cos(E.theta); y = r * Math.sin(E.theta) }
      if (!isFinite(x) || !isFinite(y)) { if (run.length) runs.push(run); run = []; prev = null; continue }
      const p = [clampPx(sx(x)), clampPx(sy(y))]
      if (prev && Math.abs(p[0] - prev[0]) + Math.abs(p[1] - prev[1]) > W + H) { runs.push(run); run = [] }
      run.push(p)
      prev = p
    }
    if (run.length) runs.push(run)
    return runs
  }

  // Where F(x, y) = 0, by marching squares, joined into lines. A sign change
  // across a pole (1/x = y at x = 0) isn't a crossing.
  function contour(F, E, cellPx) {
    // Cells about 6 screen pixels across, 2 to 4 CSS pixels
    const cell = cellPx || clamp(6 / density(), 2, 4)
    const nx = Math.ceil(W / cell) + 1, ny = Math.ceil(H / cell) + 1
    const vals = new Float64Array(nx * ny)
    for (let j = 0; j < ny; j++) {
      E.y = wy(j * cell)
      for (let i = 0; i < nx; i++) { E.x = wx(i * cell); vals[j * nx + i] = F(E) }
    }
    const points = new Map()
    const cross = (key, i0, j0, i1, j1) => {
      if (points.has(key)) return points.get(key)
      const a = vals[j0 * nx + i0], b = vals[j1 * nx + i1]
      const t = a / (a - b)
      const px = (i0 + (i1 - i0) * t) * cell, py = (j0 + (j1 - j0) * t) * cell
      E.x = wx(px); E.y = wy(py)
      const fp = F(E)
      const p = Math.abs(fp) < 0.5 * (Math.abs(a) + Math.abs(b)) ? [px, py] : null
      points.set(key, p)
      return p
    }
    const edges = new Map() // edge key -> segment indices
    const segs = []
    const add = (k1, p1, k2, p2) => {
      if (!p1 || !p2) return
      const s = segs.length
      segs.push([k1, p1, k2, p2])
      for (const k of [k1, k2]) { if (!edges.has(k)) edges.set(k, []); edges.get(k).push(s) }
    }
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = vals[j * nx + i], b = vals[j * nx + i + 1], c = vals[(j + 1) * nx + i + 1], d = vals[(j + 1) * nx + i]
        if (!(isFinite(a) && isFinite(b) && isFinite(c) && isFinite(d))) continue
        const idx = (a > 0 ? 1 : 0) | (b > 0 ? 2 : 0) | (c > 0 ? 4 : 0) | (d > 0 ? 8 : 0)
        if (idx === 0 || idx === 15) continue
        const T = () => ['h' + (j * nx + i), cross('h' + (j * nx + i), i, j, i + 1, j)]
        const B = () => ['h' + ((j + 1) * nx + i), cross('h' + ((j + 1) * nx + i), i, j + 1, i + 1, j + 1)]
        const L = () => ['v' + (j * nx + i), cross('v' + (j * nx + i), i, j, i, j + 1)]
        const R = () => ['v' + (j * nx + i + 1), cross('v' + (j * nx + i + 1), i + 1, j, i + 1, j + 1)]
        const seg = (e1, e2) => { const p = e1(), q = e2(); add(p[0], p[1], q[0], q[1]) }
        switch (idx) {
          case 1: case 14: seg(L, T); break
          case 2: case 13: seg(T, R); break
          case 3: case 12: seg(L, R); break
          case 4: case 11: seg(R, B); break
          case 6: case 9: seg(T, B); break
          case 7: case 8: seg(L, B); break
          case 5: case 10: {
            E.x = wx((i + 0.5) * cell); E.y = wy((j + 0.5) * cell)
            const centerPositive = F(E) > 0
            if ((idx === 5) === centerPositive) { seg(T, R); seg(B, L) } else { seg(L, T); seg(R, B) }
            break
          }
        }
      }
    }
    // Segments sharing an edge point, walked into lines
    const used = new Uint8Array(segs.length)
    const runs = []
    const walk = (s, fromKey) => {
      const out = []
      let key = fromKey
      while (s >= 0 && !used[s]) {
        used[s] = 1
        const [k1, p1, k2, p2] = segs[s]
        const [nextKey, p] = k1 === key ? [k2, p2] : [k1, p1]
        out.push(p)
        key = nextKey
        s = (edges.get(key) || []).find(o => !used[o])
        if (s === undefined) s = -1
      }
      return out
    }
    const order = [...edges.entries()].filter(([, list]) => list.length === 1).map(([k, list]) => [list[0], k])
    for (let s = 0; s < segs.length; s++) order.push([s, segs[s][0]])
    for (const [s, key] of order) {
      if (used[s]) continue
      const start = segs[s][0] === key ? segs[s][1] : segs[s][3]
      runs.push([start].concat(walk(s, key)))
    }
    return runs
  }

  // A region's fill, of the path just made: a tint of its color, or, with
  // fill 'hatched', diagonal lines in its color over a lighter tint, which
  // keep a tail or a region apart from another in grayscale
  function fillRegion(e) {
    const color = e.color || '#c74440'
    ctx.fillStyle = color
    if (e.fill !== 'hatched') {
      ctx.globalAlpha = 0.28
      ctx.fill()
      ctx.globalAlpha = 1
      return
    }
    ctx.globalAlpha = 0.1
    ctx.fill()
    ctx.save()
    ctx.clip()
    ctx.globalAlpha = 0.85
    ctx.strokeStyle = color
    ctx.lineWidth = 1.3
    ctx.setLineDash([])
    ctx.beginPath()
    for (let c = -H; c < W + 7; c += 7) { ctx.moveTo(c, H); ctx.lineTo(c + H, 0) }
    ctx.stroke()
    ctx.restore()
    ctx.globalAlpha = 1
  }

  function drawRegion(it, E) {
    const e = exprOf(it)
    if (it.axis) {
      // y < f(x): between the curve and the edge, where f is defined
      const runs = explicitRuns(it.f, E, it.axis)
      const horiz = it.axis === 'y'
      const edge = horiz ? (it.side === 'below' ? H + 2 : -2) : (it.side === 'below' ? -2 : W + 2)
      ctx.beginPath()
      for (const run of runs) {
        if (run.length < 2) continue
        ctx.moveTo(run[0][0], run[0][1])
        for (const p of run) ctx.lineTo(p[0], p[1])
        const last = run[run.length - 1], first = run[0]
        if (horiz) { ctx.lineTo(last[0], edge); ctx.lineTo(first[0], edge) } else { ctx.lineTo(edge, last[1]); ctx.lineTo(edge, first[1]) }
        ctx.closePath()
      }
      fillRegion(e)
      strokeRuns(runs, Object.assign({}, e, { style: it.strict ? 'dashed' : e.style }))
      return
    }
    // Anything else: every cell where all the parts hold, then each boundary
    const cell = clamp(4.5 / density(), 1.5, 3)
    ctx.beginPath()
    for (let py = 0; py < H; py += cell) {
      E.y = wy(py + cell / 2)
      let start = -1
      for (let px = 0; px <= W; px += cell) {
        E.x = wx(px + cell / 2)
        const inside = px < W && it.comps.every(c => c.test(E))
        if (inside && start < 0) start = px
        if (!inside && start >= 0) { ctx.rect(start, py, px - start, cell); start = -1 }
      }
    }
    fillRegion(e)
    for (const c of it.comps) strokeRuns(contour(c.g, E), Object.assign({}, e, { style: c.strict ? 'dashed' : e.style }))
  }

  function pointAt(it, E) {
    const x = it.fx(E), y = it.fy(E)
    return isFinite(x) && isFinite(y) ? { x, y, px: sx(x), py: sy(y) } : null
  }

  function drawPoint(it, E) {
    const p = pointAt(it, E)
    if (!p) return
    const e = exprOf(it)
    ctx.beginPath()
    ctx.arc(p.px, p.py, (e.width || 2.5) + 2.5, 0, Math.PI * 2)
    ctx.fillStyle = e.color || '#c74440'
    ctx.fill()
    ctx.lineWidth = 1.5
    ctx.strokeStyle = theme.halo
    ctx.stroke()
    if (it.dragX || it.dragY) {
      ctx.beginPath()
      ctx.arc(p.px, p.py, (e.width || 2.5) + 8, 0, Math.PI * 2)
      ctx.globalAlpha = 0.25
      ctx.fill()
      ctx.globalAlpha = 1
    }
    const label = e.label ? e.label : e.showCoords ? '(' + fmt(p.x) + ', ' + fmt(p.y) + ')' : ''
    if (label) haloText(label, p.px + 9, p.py - 7, 'left', 'bottom', '13px ' + FONT, e.color)
  }

  function drawHover() {
    const { px, py, x, y, color } = hover
    ctx.beginPath()
    ctx.arc(px, py, 4.5, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
    ctx.lineWidth = 1.5
    ctx.strokeStyle = theme.halo
    ctx.stroke()
    // A data row's readout has a line for each of its values
    const lines = hover.lines || ['(' + fmt(x) + ', ' + fmt(y) + ')']
    ctx.font = '12px ' + FONT
    const w = Math.max(...lines.map(t => ctx.measureText(t).width)) + 12
    const h = 8 + lines.length * 15
    const bx = Math.min(Math.max(px + 10, 2), W - w - 2)
    const by = py - h - 8 >= 2 ? py - h - 8 : Math.min(py + 10, H - h - 2)
    ctx.fillStyle = theme.panel
    ctx.strokeStyle = theme.border
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.rect(bx, by, w, h)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = theme.panelText
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    lines.forEach((t, k) => {
      ctx.font = (k === 0 && hover.titled ? '600 ' : '') + '12px ' + FONT
      ctx.fillText(t, bx + 6, by + 11.5 + k * 15)
    })
  }


  // ── Data ─────────────────────────────────────────────────────────────────
  // A data line plots a dataset's rows, given in C.data by line id as
  // columns ({ x, y, x2, color, size, label, xErr, yErr, total }): the
  // editor fetches them, and a deck has them written in. Its options
  // (e.data) say how: mark (points, line or bars), size, opacity, and the
  // columns it colors and sizes by
  const DATA_COLORS = {
    light: ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#4a3aa7', '#e34948'],
    dark: ['#3987e5', '#d95926', '#199e70', '#c98500', '#d55181', '#008300', '#9085e9', '#e66767'],
  }
  const OTHER_COLOR = '#898781'
  let dataStyles = new Map()
  let dataHits = [] // what each data line drew where, for hovering

  const isNum = v => typeof v === 'number' && isFinite(v)
  // A cell's number: an empty cell (null) is no number, never 0
  const val = v => (v === null || v === undefined || v === '' ? NaN : +v)
  function extent(values) {
    let lo = Infinity, hi = -Infinity
    for (const v of values) { if (isNum(v)) { if (v < lo) lo = v; if (v > hi) hi = v } }
    return lo <= hi ? [lo, hi] : null
  }
  const rgb = c => 'rgb(' + c.map(v => Math.round(v * 255)).join(',') + ')'

  // How a line's rows are colored: one color, categories (the commonest
  // eight get the palette, the rest one gray), or a scale over numbers
  function dataStyle(it, e, d) {
    const spec = e.data || {}
    const kept = dataStyles.get(it.id)
    if (kept && kept.d === d && kept.e === e && kept.theme === theme) return kept.style
    let style
    const values = Array.isArray(d.color) ? d.color : null
    if (!values) style = { kind: 'one', color: e.color || DATA_COLORS[C.theme === 'dark' ? 'dark' : 'light'][0] }
    else if (values.every(v => v == null || isNum(v)) && values.some(isNum)) {
      const [lo, hi] = extent(values)
      const span = hi > lo ? hi - lo : 1
      style = { kind: 'scale', title: spec.colorBy, min: lo, max: hi, colorOf: i => (isNum(values[i]) ? rgb(G3.colormap((values[i] - lo) / span, 'viridis')) : OTHER_COLOR) }
    } else {
      const counts = new Map()
      for (const v of values) { const k = v == null ? '' : String(v); counts.set(k, (counts.get(k) || 0) + 1) }
      const palette = DATA_COLORS[C.theme === 'dark' ? 'dark' : 'light']
      const order = [...counts.entries()].filter(([k]) => k !== '').sort((a, b) => b[1] - a[1])
      const colorOf = new Map()
      const cats = order.slice(0, palette.length).map(([name, count], k) => { colorOf.set(name, palette[k]); return { name, count, color: palette[k] } })
      const other = values.length - cats.reduce((n, c) => n + c.count, 0)
      style = { kind: 'cats', title: spec.colorBy, cats, other, colorOf: i => colorOf.get(values[i] == null ? '' : String(values[i])) || OTHER_COLOR }
    }
    dataStyles.set(it.id, { d, e, theme, style })
    return style
  }

  // A point's radius: its size, or by a column's value (area for value)
  function radiusOf(spec, d) {
    const base = clamp(num(spec.size, 3), 0.5, 20)
    if (!Array.isArray(d.size)) return () => base
    const ext = extent(d.size)
    if (!ext) return () => base
    const [lo, hi] = ext
    const span = hi > lo ? hi - lo : 1
    return i => (isNum(d.size[i]) ? 2 + 8 * Math.sqrt(Math.max(0, (d.size[i] - lo) / span)) : base)
  }

  function drawData(it) {
    const e = exprOf(it)
    const spec = e.data || {}
    const d = (C.data || {})[it.id]
    if (!d || !Array.isArray(d.x) || !Array.isArray(d.y)) return
    const n = Math.min(d.x.length, d.y.length)
    const mark = spec.mark === 'line' || spec.mark === 'bars' ? spec.mark : 'points'
    const style = dataStyle(it, e, d)
    const color = style.kind === 'one' ? () => style.color : style.colorOf
    const radius = radiusOf(spec, d)
    const alpha = clamp(num(spec.opacity, mark === 'bars' ? 0.85 : 0.85), 0.05, 1)
    const hit = { it, xs: new Float32Array(n), ys: new Float32Array(n), rows: new Int32Array(n), n: 0, style }
    const pxOf = i => sx(val(d.x[i])), pyOf = i => sy(val(d.y[i]))
    const onCanvas = (px, py, m) => px >= -m && px <= W + m && py >= -m && py <= H + m

    // Error bars under the marks
    if (Array.isArray(d.xErr) || Array.isArray(d.yErr)) {
      ctx.lineWidth = 1
      ctx.globalAlpha = alpha * 0.6
      const byColor = new Map()
      for (let i = 0; i < n; i++) {
        const x = val(d.x[i]), y = val(d.y[i])
        if (!isFinite(x) || !isFinite(y)) continue
        const c = color(i)
        if (!byColor.has(c)) byColor.set(c, new Path2D())
        const path = byColor.get(c)
        const ex = Array.isArray(d.xErr) ? Math.abs(val(d.xErr[i])) || 0 : 0, ey = Array.isArray(d.yErr) ? Math.abs(val(d.yErr[i])) || 0 : 0
        const px = sx(x), py = sy(y)
        if (ex > 0) { const a = clampPx(sx(x - ex)), b = clampPx(sx(x + ex)); if (isFinite(py)) { path.moveTo(isFinite(a) ? a : -1e5, py); path.lineTo(b, py) } }
        if (ey > 0) { const a = clampPx(sy(y - ey)), b = clampPx(sy(y + ey)); if (isFinite(px)) { path.moveTo(px, isFinite(a) ? a : 1e5); path.lineTo(px, b) } }
      }
      for (const [c, path] of byColor) { ctx.strokeStyle = c; ctx.stroke(path) }
      ctx.globalAlpha = 1
    }

    if (mark === 'bars') {
      // A bar from x to x2 (or halfway to its neighbors), up from 0 or the
      // bottom of a log axis
      const base = logY ? H : clamp(sy(0), 0, H)
      const order = Array.from({ length: n }, (_, i) => i).filter(i => isFinite(val(d.x[i])) && isFinite(val(d.y[i]))).sort((a, b) => d.x[a] - d.x[b])
      ctx.globalAlpha = alpha
      order.forEach((i, k) => {
        const top = pyOf(i)
        if (!isFinite(top)) return
        let left, right
        if (Array.isArray(d.x2) && isFinite(val(d.x2[i]))) { left = pxOf(i); right = sx(val(d.x2[i])) } else {
          const prev = k > 0 ? pxOf(order[k - 1]) : null, next = k < order.length - 1 ? pxOf(order[k + 1]) : null
          const here = pxOf(i)
          const half = Math.min(prev === null ? Infinity : here - prev, next === null ? Infinity : next - here) / 2
          const w = isFinite(half) ? half : 6
          left = here - w * 0.9; right = here + w * 0.9
        }
        if (!isFinite(left) || !isFinite(right)) return
        const l = Math.max(Math.min(left, right), -2), r = Math.min(Math.max(left, right), W + 2)
        if (r - l < 0.5) return
        ctx.fillStyle = color(i)
        // A pixel of air between neighboring bars
        ctx.fillRect(l + 0.5, Math.min(top, base), Math.max(0.5, r - l - 1), Math.abs(base - top))
        const mid = (l + r) / 2
        if (onCanvas(mid, top, 0)) { hit.xs[hit.n] = mid; hit.ys[hit.n] = top; hit.rows[hit.n++] = i }
      })
      ctx.globalAlpha = 1
      dataHits.push(hit)
      return
    }

    if (mark === 'line') {
      // In the rows' order: one line, or one for each color's rows
      const paths = new Map()
      const last = new Map()
      for (let i = 0; i < n; i++) {
        const c = color(i)
        const px = pxOf(i), py = pyOf(i)
        if (!paths.has(c)) paths.set(c, new Path2D())
        if (!isFinite(px) || !isFinite(py)) { last.delete(c); continue }
        const cx = clampPx(px), cy = clampPx(py)
        if (last.has(c)) paths.get(c).lineTo(cx, cy); else paths.get(c).moveTo(cx, cy)
        last.set(c, true)
        if (onCanvas(px, py, 0)) { hit.xs[hit.n] = px; hit.ys[hit.n] = py; hit.rows[hit.n++] = i }
      }
      ctx.lineWidth = clamp(num(e.width, 2), 0.5, 12)
      ctx.lineJoin = 'round'
      ctx.lineCap = 'round'
      ctx.setLineDash(e.style === 'dashed' ? [7, 5] : e.style === 'dotted' ? [0.01, 5] : [])
      ctx.globalAlpha = alpha
      for (const [c, path] of paths) { ctx.strokeStyle = c; ctx.stroke(path) }
      ctx.setLineDash([])
      ctx.globalAlpha = 1
      dataHits.push(hit)
      return
    }

    // Points, a path for each color; a ring in the background's color keeps
    // overlapping ones apart
    const paths = new Map()
    for (let i = 0; i < n; i++) {
      const px = pxOf(i), py = pyOf(i)
      if (!isFinite(px) || !isFinite(py)) continue
      const r = radius(i)
      if (!onCanvas(px, py, r)) continue
      const c = color(i)
      if (!paths.has(c)) paths.set(c, new Path2D())
      const path = paths.get(c)
      path.moveTo(px + r, py)
      path.arc(px, py, r, 0, Math.PI * 2)
      hit.xs[hit.n] = px; hit.ys[hit.n] = py; hit.rows[hit.n++] = i
    }
    ctx.lineWidth = 1
    ctx.strokeStyle = theme.halo
    for (const [c, path] of paths) {
      ctx.globalAlpha = 1
      ctx.stroke(path)
      ctx.globalAlpha = alpha
      ctx.fillStyle = c
      ctx.fill(path)
    }
    ctx.globalAlpha = 1
    dataHits.push(hit)
  }

  // Keys for data lines colored by a column, down the top right; and a
  // note for a line whose rows aren't here (or are cut short)
  function drawDataKeys(items) {
    // Below the reset button when it shows
    let top = reset.style.display === 'block' ? 44 : 8
    const notes = [], cut = []
    let sample = false
    for (const it of items) {
      if (it.kind !== 'data') continue
      const e = exprOf(it)
      const spec = e.data || {}
      const d = (C.data || {})[it.id]
      if (!d || !Array.isArray(d.x) || (d.note && !d.x.length)) {
        const name = spec.dataset ? '“' + spec.dataset + '”' : 'this dataset'
        const note = d && (d.error || d.note) ? d.error || d.note : d && d.loading ? 'Loading ' + name + '…' : 'The data from ' + name + ' isn’t available here'
        if (notes.indexOf(note) < 0) notes.push(note)
        continue
      }
      // A poll's answers made up for the editor
      if (d.sample) sample = true
      if (isNum(d.total) && d.total > d.x.length) cut.push('Showing ' + d.x.length.toLocaleString() + ' of ' + d.total.toLocaleString() + ' rows of ' + (spec.dataset || 'data'))
      const style = dataStyle(it, e, d)
      if (style.kind === 'one') continue
      top = style.kind === 'cats' ? catKey(style, top) : scaleKey(style, top)
    }
    notes.forEach((text, k) => haloText(text, W / 2, H / 2 + (k - (notes.length - 1) / 2) * 20, 'center', 'middle', '14px ' + FONT, theme.text))
    cut.forEach((text, k) => haloText(text, W - 8, H - 44 - k * 16, 'right', 'bottom', '12px ' + FONT, theme.text))
    if (sample) haloText('Sample answers', 8, H - 8, 'left', 'bottom', 'italic 12px ' + FONT, theme.text)
  }
  function keyBox(x, y, w, h) {
    ctx.fillStyle = theme.panel
    ctx.strokeStyle = theme.border
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.rect(x, y, w, h)
    ctx.fill()
    ctx.stroke()
  }
  function catKey(style, top) {
    const rows = style.cats.map(c => [c.name, c.color]).concat(style.other ? [['Other', OTHER_COLOR]] : [])
    ctx.font = '12px ' + FONT
    const title = style.title || ''
    const w = Math.min(W * 0.45, Math.max(ctx.measureText(title).width, ...rows.map(r => ctx.measureText(r[0]).width + 18)) + 16)
    const h = 10 + (title ? 16 : 0) + rows.length * 16
    const x = W - w - 8
    keyBox(x, top, w, h)
    let y = top + 6
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    if (title) { ctx.fillStyle = theme.panelText; ctx.font = '600 12px ' + FONT; ctx.fillText(title, x + 8, y, w - 16); y += 16; ctx.font = '12px ' + FONT }
    for (const [name, c] of rows) {
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.arc(x + 12, y + 7, 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = theme.panelText
      ctx.fillText(name || '(none)', x + 22, y, w - 30)
      y += 16
    }
    return top + h + 8
  }
  function scaleKey(style, top) {
    const w = 150, h = 46
    const x = W - w - 8
    keyBox(x, top, w, h)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    ctx.fillStyle = theme.panelText
    ctx.font = '600 12px ' + FONT
    ctx.fillText(style.title || '', x + 8, top + 6, w - 16)
    const grad = ctx.createLinearGradient(x + 8, 0, x + w - 8, 0)
    for (let k = 0; k <= 10; k++) grad.addColorStop(k / 10, rgb(G3.colormap(k / 10, 'viridis')))
    ctx.fillStyle = grad
    ctx.fillRect(x + 8, top + 22, w - 16, 8)
    ctx.font = '11px ' + FONT
    ctx.fillStyle = theme.panelText
    ctx.fillText(fmt(style.min), x + 8, top + 32)
    ctx.textAlign = 'right'
    ctx.fillText(fmt(style.max), x + w - 8, top + 32)
    return top + h + 8
  }

  // The data row nearest the pointer, within a few pixels of its mark
  function dataNear(px, py) {
    let best = null
    for (const hit of dataHits) {
      for (let k = 0; k < hit.n; k++) {
        const d2 = (hit.xs[k] - px) * (hit.xs[k] - px) + (hit.ys[k] - py) * (hit.ys[k] - py)
        if (d2 < 64 && (!best || d2 < best.d2)) best = { d2, hit, k }
      }
    }
    if (!best) return null
    const { hit, k } = best
    const row = hit.rows[k]
    const e = exprOf(hit.it)
    const spec = e.data || {}
    const d = (C.data || {})[hit.it.id] || {}
    const lines = []
    if (Array.isArray(d.label) && d.label[row] != null) lines.push(String(d.label[row]))
    lines.push((spec.x || 'x') + ': ' + fmtValue(d.x[row]))
    if (spec.mark === 'bars' && Array.isArray(d.x2)) lines[lines.length - 1] += ' to ' + fmtValue(d.x2[row])
    lines.push((spec.y || 'y') + ': ' + fmtValue(d.y[row]))
    if (Array.isArray(d.color) && spec.colorBy) lines.push(spec.colorBy + ': ' + fmtValue(d.color[row]))
    if (Array.isArray(d.size) && spec.sizeBy && spec.sizeBy !== spec.colorBy) lines.push(spec.sizeBy + ': ' + fmtValue(d.size[row]))
    const color = hit.style.kind === 'one' ? hit.style.color : hit.style.colorOf(row)
    return { px: hit.xs[k], py: hit.ys[k], color, lines, titled: Array.isArray(d.label) && d.label[row] != null }
  }
  const fmtValue = v => (v == null ? '—' : isNum(v) ? fmt(v) : String(v))

  // ── Fields ───────────────────────────────────────────────────────────────
  // How a field line draws unless its options say otherwise
  const FIELD_DEFAULTS = {
    vector: { draw: 'arrows', density: 'normal', length: 'scaled', colorBy: 'magnitude', shade: 'none', equilibria: false, separatrices: false, nullclines: false, traceDet: false, clicks: true },
    system: { draw: 'streamlines', density: 'normal', length: 'scaled', colorBy: 'line', shade: 'none', equilibria: true, separatrices: true, nullclines: false, traceDet: false, clicks: true },
    slope: { draw: 'slopes', density: 'normal', length: 'equal', colorBy: 'line', shade: 'none', equilibria: false, separatrices: false, nullclines: false, traceDet: false, clicks: true },
  }
  const GRID_PX = { sparse: 54, normal: 38, dense: 27 }
  const STREAM_PX = { sparse: 34, normal: 24, dense: 16 }
  const FIELD_KINDS = ['vector', 'system', 'slope']
  function fieldOptions(e, kind) {
    const d = FIELD_DEFAULTS[kind], f = e.field || {}, o = {}
    for (const k in d) o[k] = f[k] === undefined ? d[k] : f[k]
    // Particles stand still in a PDF and with reduced motion: streamlines instead
    if (o.draw === 'particles' && (C.print || reduceMotion)) o.draw = 'streamlines'
    return o
  }
  // An overlay (equilibria, nullclines…) is shown from its own step, if it has one
  function overlayShown(e, o, key) {
    if (!o[key]) return false
    const at = e.field && e.field.steps ? Number(e.field.steps[key]) : 0
    return !(at > 0) || at <= step
  }
  let fieldGeo = null, fieldKey = ''
  // What the fields draw, worked out again only when the view, size, sliders,
  // lines, step or clicked paths change
  function fieldGeometry(E) {
    const fieldItems = analysis.items.filter(it => FIELD_KINDS.includes(it.kind) && visible(it))
    const pathItems = analysis.items.filter(it => (it.kind === 'trajectory' || it.kind === 'solution') && visible(it))
    if (!fieldItems.length) { fieldGeo = null; return null }
    const box = { xMin: X0, xMax: X1, yMin: Y0, yMax: Y1 }
    const key = JSON.stringify([box, W, H, step, values, C.expressions, clicks])
    if (fieldGeo && key === fieldKey) return fieldGeo
    fieldKey = key
    const out = [0, 0], kx = W / (X1 - X0), ky = H / (Y1 - Y0)
    const fields = fieldItems.map(it => {
      const e = exprOf(it), o = fieldOptions(e, it.kind)
      const F = it.kind === 'slope' ? (env, x, y, r) => { r[0] = 1; r[1] = it.f(env, x, y) } : it.F
      const f = { it, e, o, F, color: e.color || '#c74440' }
      // A typical strength (85th percentile), for arrows' lengths and colors
      const mags = []
      for (let i = 0; i < 24; i++) for (let j = 0; j < 16; j++) {
        F(E, wx((i + 0.5) * W / 24), wy((j + 0.5) * H / 16), out)
        const m = Math.hypot(out[0], out[1])
        if (isFinite(m)) mags.push(m)
      }
      mags.sort((a, b) => a - b)
      f.mRef = (mags.length && (mags[Math.floor(mags.length * 0.85)] || mags[mags.length - 1])) || 1
      f.V = (px, py, r) => { F(E, wx(px), wy(py), out); r[0] = out[0] * kx; r[1] = -out[1] * ky }
      if (o.draw === 'streamlines') f.lines = G.streamlines(f.V, W, H, STREAM_PX[o.density] || 24, { budget: 3e5 })
      if (it.kind !== 'slope' && (overlayShown(e, o, 'equilibria') || overlayShown(e, o, 'separatrices') || overlayShown(e, o, 'traceDet'))) {
        f.eq = G.equilibria(F, E, box)
        if (overlayShown(e, o, 'separatrices')) f.seps = [].concat(...f.eq.map(q => G.separatrices(F, E, q, box)))
      }
      if (it.kind === 'vector' && o.shade !== 'none') f.shade = shadeGrid(F, E, o.shade)
      return f
    })
    const fieldOf = id => fields.find(f => f.it.id === id)
    const paths = []
    for (const it of pathItems) {
      const owner = fieldOf(it.owner)
      if (!owner) continue
      const e = exprOf(it)
      if (it.kind === 'solution') {
        const x0 = it.x0(E), y0 = it.y0(E)
        if (isFinite(x0) && isFinite(y0)) paths.push({ it, e, x0, y0, color: e.color || owner.color, solution: G.solution(owner.it.f, E, x0, y0, box) })
        continue
      }
      const x0 = it.px(E), y0 = it.py(E), dir = (e.traj && e.traj.dir) || 'forward', runs = []
      if (!isFinite(x0) || !isFinite(y0)) continue
      if (dir !== 'backward') runs.push(G.trajectory(owner.F, E, x0, y0, 1, box, { tMax: 400 }))
      if (dir !== 'forward') runs.push(G.trajectory(owner.F, E, x0, y0, -1, box, { tMax: 400 }))
      paths.push({ it, e, x0, y0, runs, color: e.color || owner.color, moving: !!(e.traj && e.traj.moving) })
    }
    const clicked = C.print ? [] : clicks.map(c => {
      const f = fieldOf(c.field)
      if (!f) return null
      if (f.it.kind === 'slope') return { x0: c.x, y0: c.y, color: theme.path, click: true, solution: G.solution(f.it.f, E, c.x, c.y, box) }
      return { x0: c.x, y0: c.y, color: theme.path, click: true, runs: [G.trajectory(f.F, E, c.x, c.y, 1, box, { tMax: 400 }), G.trajectory(f.F, E, c.x, c.y, -1, box, { tMax: 400 })] }
    }).filter(Boolean)
    fieldGeo = { fields, paths, clicked }
    return fieldGeo
  }
  // Divergence, curl or strength on a grid of 8 px cells
  function shadeGrid(F, E, what) {
    const cell = 8, nx = Math.ceil(W / cell), ny = Math.ceil(H / cell), vals = new Float64Array(nx * ny), a = [0, 0], b = [0, 0], all = []
    const hx = (X1 - X0) * 1e-4, hy = (Y1 - Y0) * 1e-4
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = wx((i + 0.5) * cell), y = wy((j + 0.5) * cell)
      let v
      if (what === 'magnitude') { F(E, x, y, a); v = Math.hypot(a[0], a[1]) } else {
        F(E, x + hx, y, a); F(E, x - hx, y, b)
        const dPdx = (a[0] - b[0]) / (2 * hx), dQdx = (a[1] - b[1]) / (2 * hx)
        F(E, x, y + hy, a); F(E, x, y - hy, b)
        const dPdy = (a[0] - b[0]) / (2 * hy), dQdy = (a[1] - b[1]) / (2 * hy)
        v = what === 'divergence' ? dPdx + dQdy : dQdx - dPdy
      }
      vals[j * nx + i] = v
      if (isFinite(v)) all.push(Math.abs(v))
    }
    all.sort((p, q) => p - q)
    return { cell, nx, ny, vals, ref: all[Math.floor(all.length * 0.95)] || 1, what }
  }
  // A pixel a cell, scaled up smoothly
  const shadeCanvas = document.createElement('canvas'), shadeCtx = shadeCanvas.getContext('2d')
  function rgbOf(color) {
    shadeCtx.fillStyle = '#000'
    shadeCtx.fillStyle = color
    const c = shadeCtx.fillStyle
    if (c[0] === '#') { const n = parseInt(c.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255] }
    const m = /(\d+)\D+(\d+)\D+(\d+)/.exec(c)
    return m ? [+m[1], +m[2], +m[3]] : [128, 128, 128]
  }
  function drawShades(g) {
    if (!g) return
    for (const f of g.fields) {
      const s = f.shade
      if (!s) continue
      shadeCanvas.width = s.nx
      shadeCanvas.height = s.ny
      const img = shadeCtx.createImageData(s.nx, s.ny), pos = rgbOf(s.what === 'magnitude' ? f.color : theme.pos), neg = rgbOf(theme.neg)
      for (let k = 0; k < s.nx * s.ny; k++) {
        const v = s.vals[k]
        if (!isFinite(v)) continue
        const t = Math.max(-1, Math.min(1, v / s.ref)), c = t > 0 || s.what === 'magnitude' ? pos : neg
        img.data[4 * k] = c[0]; img.data[4 * k + 1] = c[1]; img.data[4 * k + 2] = c[2]
        img.data[4 * k + 3] = Math.round(255 * (s.what === 'magnitude' ? 0.42 * Math.abs(t) : 0.5 * Math.pow(Math.abs(t), 0.8)))
      }
      shadeCtx.putImageData(img, 0, 0)
      ctx.imageSmoothingEnabled = true
      ctx.drawImage(shadeCanvas, 0, 0, s.nx * s.cell, s.ny * s.cell)
    }
  }
  function arrowHead(x, y, ux, uy, size) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x - ux * size - uy * size * 0.55, y - uy * size + ux * size * 0.55)
    ctx.lineTo(x - ux * size + uy * size * 0.55, y - uy * size - ux * size * 0.55)
    ctx.closePath()
    ctx.fill()
  }
  // Arrows, slope marks or streamlines
  function drawFieldMarks(g, E) {
    if (!g) return
    const out = [0, 0], kx = W / (X1 - X0), ky = H / (Y1 - Y0)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const f of g.fields) {
      const o = f.o, s = GRID_PX[o.density] || 38
      ctx.strokeStyle = f.color
      ctx.fillStyle = f.color
      if (o.draw === 'arrows') {
        ctx.lineWidth = 1.7
        for (let py = s / 2; py < H; py += s) for (let px = s / 2; px < W; px += s) {
          f.F(E, wx(px), wy(py), out)
          const vx = out[0] * kx, vy = -out[1] * ky, m = Math.hypot(out[0], out[1]), pm = Math.hypot(vx, vy)
          if (!(pm > 0) || !isFinite(pm)) continue
          const rel = Math.min(1, m / f.mRef), L = s * 0.8 * (o.length === 'scaled' ? Math.max(0.18, rel) : 1)
          const ux = vx / pm, uy = vy / pm, head = Math.max(3.5, Math.min(7, L * 0.32))
          ctx.globalAlpha = o.colorBy === 'magnitude' ? 0.28 + 0.72 * rel : 1
          ctx.beginPath()
          ctx.moveTo(px - ux * L / 2, py - uy * L / 2)
          ctx.lineTo(px + ux * (L / 2 - head * 0.6), py + uy * (L / 2 - head * 0.6))
          ctx.stroke()
          arrowHead(px + ux * L / 2, py + uy * L / 2, ux, uy, head)
        }
      } else if (o.draw === 'slopes') {
        ctx.lineWidth = 1.6
        ctx.globalAlpha = 0.8
        ctx.beginPath()
        for (let py = s / 2; py < H; py += s) for (let px = s / 2; px < W; px += s) {
          const m = f.it.f(E, wx(px), wy(py))
          if (!isFinite(m)) continue
          const vx = kx, vy = -m * ky, pm = Math.hypot(vx, vy), L = s * 0.62
          ctx.moveTo(px - vx / pm * L / 2, py - vy / pm * L / 2)
          ctx.lineTo(px + vx / pm * L / 2, py + vy / pm * L / 2)
        }
        ctx.stroke()
      } else if (o.draw === 'streamlines' && f.lines) {
        ctx.lineWidth = 1.25
        for (const l of f.lines) {
          const pts = l.pts
          if (o.colorBy === 'magnitude') {
            for (let i = 1; i < pts.length; i++) {
              f.F(E, wx(pts[i][0]), wy(pts[i][1]), out)
              ctx.globalAlpha = 0.25 + 0.7 * Math.min(1, Math.hypot(out[0], out[1]) / f.mRef)
              ctx.beginPath(); ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke()
            }
          } else {
            ctx.globalAlpha = 0.62
            ctx.beginPath()
            ctx.moveTo(pts[0][0], pts[0][1])
            for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1])
            ctx.stroke()
          }
          // Arrowheads along it, with the flow
          ctx.globalAlpha = 0.85
          let acc = 0, next = 130 * 0.45
          for (let k = 1; k < pts.length; k++) {
            const dx = pts[k][0] - pts[k - 1][0], dy = pts[k][1] - pts[k - 1][1], d = Math.hypot(dx, dy)
            acc += d
            if (acc >= next && d > 0) { arrowHead(pts[k][0], pts[k][1], dx / d, dy / d, 5.5); next += 130 }
          }
        }
      }
      ctx.globalAlpha = 1
    }
  }
  // A path in graph coordinates, with arrows the way time runs
  function strokePath(run, color, width, alpha, dash) {
    const pts = run.pts
    if (!pts || pts.length < 2) return
    ctx.strokeStyle = color
    ctx.fillStyle = color
    ctx.globalAlpha = alpha
    ctx.lineWidth = width
    if (dash) ctx.setLineDash(dash)
    ctx.beginPath()
    ctx.moveTo(clampPx(sx(pts[0][0])), clampPx(sy(pts[0][1])))
    for (let i = 1; i < pts.length; i++) ctx.lineTo(clampPx(sx(pts[i][0])), clampPx(sy(pts[i][1])))
    ctx.stroke()
    if (dash) ctx.setLineDash([])
    const forward = pts[pts.length - 1][2] >= pts[0][2]
    let acc = 0, next = 60
    for (let k = 1; k < pts.length; k++) {
      const x0 = sx(pts[k - 1][0]), y0 = sy(pts[k - 1][1]), x1 = sx(pts[k][0]), y1 = sy(pts[k][1]), d = Math.hypot(x1 - x0, y1 - y0)
      if (x1 < 0 || x1 > W || y1 < 0 || y1 > H) continue
      acc += d
      if (acc >= next && d > 0) { const s = forward ? 1 : -1; arrowHead(x1, y1, s * (x1 - x0) / d, s * (y1 - y0) / d, 7); next += 120 }
    }
    ctx.globalAlpha = 1
  }
  // Nullclines, separatrices, paths and solutions
  function drawFieldPaths(g, E) {
    if (!g) return
    const out = [0, 0]
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const f of g.fields) {
      if (f.it.kind !== 'slope' && overlayShown(f.e, f.o, 'nullclines')) {
        strokeRuns(contour(env => { f.F(env, env.x, env.y, out); return out[0] }, E), { color: theme.null1, style: 'dashed', width: 2 })
        strokeRuns(contour(env => { f.F(env, env.x, env.y, out); return out[1] }, E), { color: theme.null2, style: 'dashed', width: 2 })
        E.x = 0; E.y = 0
      }
    }
    // Separatrices: the stable manifolds, solid, then the unstable ones,
    // dashed, over them, so a line that is both is a solid under a dash
    for (const unstable of [false, true]) {
      for (const f of g.fields) {
        const colors = stability(f.color)
        for (const sep of f.seps || []) {
          if (!!sep.unstable !== unstable) continue
          const st = G.manifoldStyle(sep, colors)
          strokePath(sep, st.color, 2.6, 1, st.dash)
        }
      }
    }
    for (const p of g.paths.concat(g.clicked)) {
      if (p.solution) {
        ctx.strokeStyle = p.color
        ctx.lineWidth = p.click ? 2 : (p.e.width || 2.5)
        ctx.beginPath()
        p.solution.forEach((q, i) => (i ? ctx.lineTo(sx(q[0]), clampPx(sy(q[1]))) : ctx.moveTo(sx(q[0]), clampPx(sy(q[1])))))
        ctx.stroke()
      } else for (const r of p.runs) strokePath(r, p.color, p.click ? 2 : (p.e.width || 2.5), p.click ? 0.9 : 1)
    }
  }
  // Equilibria, paths' starting points, keys and the trace–determinant plane
  function drawFieldPoints(g) {
    if (!g) return
    for (const p of g.paths.concat(g.clicked)) {
      const x = sx(p.x0), y = sy(p.y0), drag = p.it && (p.it.dragX || p.it.dragY)
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.arc(x, y, p.click ? 3.5 : drag ? 6 : 4.5, 0, Math.PI * 2)
      ctx.fill()
      if (drag) {
        ctx.globalAlpha = 0.25
        ctx.beginPath()
        ctx.arc(x, y, 11, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1
      }
    }
    for (const f of g.fields) if (f.eq && overlayShown(f.e, f.o, 'equilibria')) for (const q of f.eq) marker(q)
    let keyY = 10
    for (const f of g.fields) {
      if (f.it.kind !== 'slope' && overlayShown(f.e, f.o, 'nullclines')) {
        const polar = f.it.polar
        keyY = nullclineKey(keyY, [[theme.null1, polar ? 'ẋ = 0' : 'x′ = 0'], [theme.null2, polar ? 'ẏ = 0' : 'y′ = 0']])
      }
      if (f.shade && f.shade.what !== 'magnitude') keyY = shadeKey(keyY, f.shade.what)
    }
    const td = g.fields.find(f => f.eq && overlayShown(f.e, f.o, 'traceDet'))
    if (td) traceDet(td)
  }
  // The colors of stability: the theme's (config.stability), or else
  // `ink` (a line's own color, for separatrices), or else the graph's ink;
  // `bg` fills the open glyphs
  function stability(ink, bg) {
    const s = C.stability || {}
    return {
      stable: s.stable || ink || theme.fg,
      unstable: s.unstable || ink || theme.fg,
      neutral: theme.fg,
      bg: bg || (C.background && C.background !== 'transparent' ? C.background : theme.halo),
    }
  }
  // An equilibrium's glyph (graphFields.js glyph): filled attracts, open
  // repels, half filled is a saddle, a dot in a ring a center, a diamond
  // degenerate
  function drawGlyph(kind, x, y, r, colors) {
    for (const s of G.glyph(kind, r, colors)) {
      ctx.beginPath()
      if (s.shape === 'half') { ctx.arc(x, y, s.r, Math.PI / 2, 3 * Math.PI / 2); ctx.closePath() }
      else if (s.shape === 'diamond') { ctx.moveTo(x, y - s.r); ctx.lineTo(x + s.r, y); ctx.lineTo(x, y + s.r); ctx.lineTo(x - s.r, y); ctx.closePath() }
      else ctx.arc(x, y, s.r, 0, Math.PI * 2)
      if (s.fill) { ctx.fillStyle = s.fill; ctx.fill() }
      if (s.stroke) { ctx.strokeStyle = s.stroke; ctx.lineWidth = s.width; ctx.stroke() }
    }
  }
  function marker(q) {
    const x = sx(q.x), y = sy(q.y), r = 7
    if (x < -r || x > W + r || y < -r || y > H + r) return
    drawGlyph(q.kind, x, y, r, stability())
  }
  function nullclineKey(y, entries) {
    let x = 10
    ctx.font = 'italic 14px ' + MATH_FONT
    for (const [color, text] of entries) {
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.setLineDash([7, 5])
      ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x + 24, y + 8); ctx.stroke()
      ctx.setLineDash([])
      haloText(text, x + 30, y + 8, 'left', 'middle', 'italic 14px ' + MATH_FONT)
      x += 30 + ctx.measureText(text).width + 16
    }
    return y + 24
  }
  function shadeKey(y, what) {
    const x = 10, w = 110
    haloText(what === 'divergence' ? 'divergence' : 'curl', x, y + 6, 'left', 'middle', '12px ' + FONT)
    const grad = ctx.createLinearGradient(x, 0, x + w, 0)
    grad.addColorStop(0, theme.neg); grad.addColorStop(0.5, theme.mid); grad.addColorStop(1, theme.pos)
    ctx.fillStyle = grad
    ctx.fillRect(x, y + 16, w, 7)
    ctx.strokeStyle = theme.border
    ctx.lineWidth = 1
    ctx.strokeRect(x, y + 16, w, 7)
    haloText('−', x, y + 26, 'left', 'top', '11px ' + FONT)
    haloText('0', x + w / 2, y + 26, 'center', 'top', '11px ' + FONT)
    haloText('+', x + w, y + 26, 'right', 'top', '11px ' + FONT)
    return y + 46
  }
  // The trace–determinant plane, top right, with where each equilibrium sits
  function traceDet(f) {
    const w = 190, h = 140, x0 = W - w - 10, y0 = 42
    ctx.fillStyle = theme.panel
    ctx.strokeStyle = theme.border
    ctx.lineWidth = 1
    ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.fill(); ctx.stroke()
    let R = 2.4
    for (const q of f.eq) R = Math.max(R, Math.abs(q.trace) * 1.3, Math.sqrt(Math.abs(q.det)) * 1.3)
    const ix = x0 + 10, iy = y0 + 14, iw = w - 20, ih = h - 34
    const tx = t => ix + (t + R) / (2 * R) * iw, dy = d => iy + ih * 0.72 - d / (R * R / 4 * 1.25) * ih * 0.72
    ctx.save()
    ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip()
    ctx.fillStyle = theme.neg
    ctx.globalAlpha = 0.1
    ctx.fillRect(ix, dy(0), iw, ih)
    ctx.globalAlpha = 1
    ctx.strokeStyle = theme.axis
    ctx.beginPath(); ctx.moveTo(ix, dy(0)); ctx.lineTo(ix + iw, dy(0)); ctx.moveTo(tx(0), iy); ctx.lineTo(tx(0), iy + ih); ctx.stroke()
    ctx.strokeStyle = theme.text
    ctx.setLineDash([3, 3])
    ctx.beginPath()
    for (let k = 0; k <= 60; k++) { const t = -R + 2 * R * k / 60; if (k) ctx.lineTo(tx(t), dy(t * t / 4)); else ctx.moveTo(tx(t), dy(t * t / 4)) }
    ctx.stroke()
    ctx.setLineDash([])
    ctx.font = '9.5px ' + FONT
    ctx.fillStyle = theme.text
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    ctx.fillText('saddles', tx(0), dy(0) + 14)
    ctx.fillText('spirals', tx(-R * 0.32), dy(R * R / 4 * 0.85))
    ctx.fillText('spirals', tx(R * 0.32), dy(R * R / 4 * 0.85))
    ctx.textAlign = 'left'; ctx.fillText('nodes', ix + 2, dy(R * R / 4 * 0.12))
    ctx.textAlign = 'right'; ctx.fillText('nodes', ix + iw - 2, dy(R * R / 4 * 0.12))
    const colors = stability(null, theme.panel)
    // (held inside the chart, the whole glyph showing)
    for (const q of f.eq) drawGlyph(q.kind, Math.max(ix + 6, Math.min(ix + iw - 6, tx(q.trace))), Math.max(iy + 6, Math.min(iy + ih - 6, dy(q.det))), 5, colors)
    ctx.restore()
    ctx.font = 'italic 12px ' + MATH_FONT
    ctx.fillStyle = theme.text
    ctx.textBaseline = 'alphabetic'
    ctx.textAlign = 'left'; ctx.fillText('Δ = det', x0 + 8, y0 + h - 7)
    ctx.textAlign = 'right'; ctx.fillText('τ = trace', x0 + w - 8, y0 + h - 7)
  }
  function drawEquilibriumCard(q) {
    const x = sx(q.x), y = sy(q.y)
    // Zero to within the view's rounding reads as 0
    const at = v => fmt(Math.abs(v) < (X1 - X0) * 1e-9 ? 0 : v)
    const lines = [
      q.kind === 'center' ? 'Center (of the linearization)' : q.kind[0].toUpperCase() + q.kind.slice(1),
      '(' + at(q.x) + ', ' + at(q.y) + ')',
      'λ = ' + (q.eig[0][1] ? fmt(q.eig[0][0]) + ' ± ' + fmt(Math.abs(q.eig[0][1])) + 'i' : fmt(q.eig[0][0]) + ', ' + fmt(q.eig[1][0])),
      'τ = ' + fmt(q.trace) + ',  Δ = ' + fmt(q.det),
    ]
    // The first line, its kind, after its glyph
    const indent = i => (i ? 0 : 18)
    const w = Math.max(...lines.map((l, i) => { ctx.font = (i ? '' : '600 ') + '12.5px ' + FONT; return ctx.measureText(l).width + indent(i) })) + 20, h = lines.length * 18 + 12
    const bx = x + 14 + w > W ? x - 14 - w : x + 14, by = Math.max(4, Math.min(H - h - 4, y - h / 2))
    ctx.fillStyle = theme.panel
    ctx.strokeStyle = theme.border
    ctx.lineWidth = 1
    ctx.beginPath(); ctx.rect(bx, by, w, h); ctx.fill(); ctx.stroke()
    drawGlyph(q.kind, bx + 16, by + 15, 5.5, stability(null, theme.panel))
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    lines.forEach((l, i) => { ctx.fillStyle = theme.panelText; ctx.font = (i ? '' : '600 ') + '12.5px ' + FONT; ctx.fillText(l, bx + 10 + indent(i), by + 8 + i * 18) })
  }
  // A path's or solution's starting point, where it can be dragged from
  function startAt(it, E) {
    const x = it.kind === 'solution' ? it.x0(E) : it.px(E), y = it.kind === 'solution' ? it.y0(E) : it.py(E)
    return isFinite(x) && isFinite(y) ? { x, y, px: sx(x), py: sy(y) } : null
  }

  // ── Moving: particles, and dots riding along paths ──────────────────────
  let particles = [], lastStep = 0
  const trailCanvas = document.createElement('canvas'), trail = trailCanvas.getContext('2d')
  const startTime = typeof performance !== 'undefined' ? performance.now() : 0
  function moving(g) {
    if (!g || C.print || reduceMotion) return false
    return g.fields.some(f => f.o.draw === 'particles') || g.paths.some(p => p.moving)
  }
  function drawMoving(g) {
    if (!moving(g)) { particles = []; return }
    const now = performance.now(), d = density()
    const flows = g.fields.filter(f => f.o.draw === 'particles')
    if (flows.length) {
      const dt = lastStep ? Math.min(0.05, (now - lastStep) / 1000) : 0
      lastStep = now
      const TW = Math.round(W * d), TH = Math.round(H * d)
      if (trailCanvas.width !== TW || trailCanvas.height !== TH) { trailCanvas.width = TW; trailCanvas.height = TH; particles = [] }
      trail.setTransform(d, 0, 0, d, 0, 0)
      trail.globalCompositeOperation = 'destination-out'
      trail.fillStyle = 'rgba(0,0,0,0.075)'
      trail.fillRect(0, 0, W, H)
      trail.globalCompositeOperation = 'source-over'
      const want = Math.round(W * H / 700 / flows.length), v = [0, 0], scale = Math.min(W / (X1 - X0), H / (Y1 - Y0))
      for (const f of flows) {
        let mine = particles.filter(q => q.f === f.it.id)
        while (mine.length < want) { const q = { x: Math.random() * W, y: Math.random() * H, age: Math.random() * 4, f: f.it.id }; particles.push(q); mine.push(q) }
        trail.strokeStyle = f.color
        trail.globalAlpha = 0.9
        trail.lineWidth = 1.6
        trail.lineCap = 'round'
        trail.beginPath()
        for (const q of mine) {
          f.V(q.x, q.y, v)
          const m = Math.hypot(v[0], v[1]), speed = 70 * Math.min(2.5, m / (f.mRef * scale || 1))
          const nx = q.x + (m ? v[0] / m * speed * dt : 0), ny = q.y + (m ? v[1] / m * speed * dt : 0)
          q.age += dt
          if (!isFinite(nx) || !isFinite(ny) || nx < 0 || ny < 0 || nx > W || ny > H || q.age > 5 || !m) { q.x = Math.random() * W; q.y = Math.random() * H; q.age = 0; continue }
          trail.moveTo(q.x, q.y); trail.lineTo(nx, ny)
          q.x = nx; q.y = ny
        }
        trail.stroke()
      }
      ctx.save()
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.drawImage(trailCanvas, 0, 0)
      ctx.restore()
    }
    // Dots ride along their paths at the system's own pace
    for (const p of g.paths) {
      if (!p.moving || !p.runs[0]) continue
      const pts = p.runs[0].pts, T = Math.abs(pts[pts.length - 1][2])
      if (!(T > 0)) continue
      const t = ((now - startTime) / 1000 * 1.2) % T
      let k = 0
      while (k < pts.length - 1 && Math.abs(pts[k + 1][2]) < t) k++
      ctx.fillStyle = p.color
      ctx.strokeStyle = theme.halo
      ctx.lineWidth = 2
      ctx.beginPath(); ctx.arc(sx(pts[k][0]), sy(pts[k][1]), 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
    }
  }

  // ── Redrawing ────────────────────────────────────────────────────────────
  let last = 0
  function request() { if (!frame) frame = requestAnimationFrame(tick) }
  function tick(now) {
    frame = 0
    const names = Object.keys(playing)
    if (names.length) {
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
      last = now
      for (const name of names) animate(name, dt)
      syncPanel()
      draw()
      request()
    } else {
      last = 0
      if (spinning()) {
        spinAngle += lastSpin ? Math.min(0.1, (now - lastSpin) / 1000) * 12 : 0
        lastSpin = now
      } else lastSpin = 0
      draw()
      if (moving(fieldGeo) || spinning()) request()
    }
  }
  function sliderOf(name) {
    const it = analysis.items.find(i => i.kind === 'param' && i.name === name)
    const e = it ? exprOf(it) : {}
    const s = e.slider || {}
    const min = isFinite(+s.min) && s.min !== '' ? +s.min : -10
    const max = isFinite(+s.max) && s.max !== '' ? +s.max : 10
    const stepSize = isFinite(+s.step) && +s.step > 0 ? +s.step : 0
    return { min: Math.min(min, max), max: Math.max(min, max), step: stepSize, speed: +s.speed > 0 ? +s.speed : 1 }
  }
  function animate(name, dt) {
    const s = sliderOf(name)
    if (s.max === s.min) return
    let v = values[name] + playing[name] * (s.max - s.min) * dt * s.speed / 4
    if (v > s.max) { v = s.max - (v - s.max); playing[name] = -1 }
    if (v < s.min) { v = s.min + (s.min - v); playing[name] = 1 }
    values[name] = Math.min(s.max, Math.max(s.min, v))
  }

  // ── Sliders on the graph ─────────────────────────────────────────────────
  const panel = document.createElement('div')
  document.body.appendChild(panel)
  let rows = []
  function buildPanel() {
    panel.innerHTML = ''
    rows = []
    const params = analysis.items.filter(it => it.kind === 'param' && it.slider && !exprOf(it).hidden)
    const show = C.showSliders !== false && !C.print && params.length > 0
    panel.style.cssText = 'position:absolute;left:8px;bottom:8px;display:' + (show ? 'flex' : 'none') + ';flex-direction:column;gap:4px;padding:6px 10px;border-radius:8px;max-height:45%;overflow:auto;'
      + 'background:' + theme.panel + ';border:1px solid ' + theme.border + ';color:' + theme.panelText + ';font:13px ' + FONT + ';box-shadow:0 2px 10px rgba(0,0,0,0.15);'
    for (const it of params) {
      const s = sliderOf(it.name)
      const row = document.createElement('div')
      row.style.cssText = 'display:flex;align-items:center;gap:8px;white-space:nowrap;'
      const play = document.createElement('button')
      play.type = 'button'
      play.style.cssText = 'width:22px;height:22px;border-radius:50%;border:1px solid ' + theme.border + ';background:transparent;color:' + theme.panelText + ';cursor:pointer;font-size:10px;line-height:1;padding:0;flex:none;'
      play.title = 'Play'
      play.addEventListener('click', () => {
        if (playing[it.name]) delete playing[it.name]
        else playing[it.name] = 1
        syncPanel()
        request()
      })
      const label = document.createElement('span')
      const nm = prettyName(it.name)
      const base = document.createElement('i')
      base.textContent = nm.base
      base.style.fontFamily = MATH_FONT
      base.style.fontSize = '15px'
      label.appendChild(base)
      if (nm.sub) { const sub = document.createElement('sub'); sub.textContent = nm.sub; label.appendChild(sub) }
      const value = document.createElement('span')
      value.style.cssText = 'min-width:44px;font-variant-numeric:tabular-nums;'
      const range = document.createElement('input')
      range.type = 'range'
      range.min = String(s.min)
      range.max = String(s.max)
      range.step = s.step ? String(s.step) : 'any'
      range.style.cssText = 'width:120px;accent-color:' + theme.accent + ';'
      range.addEventListener('input', () => {
        values[it.name] = +range.value
        delete playing[it.name]
        syncPanel()
        request()
      })
      range.addEventListener('change', () => postEditor({ type: 'param', name: it.name, value: values[it.name] }))
      row.append(play, label, document.createTextNode('='), value, range)
      panel.appendChild(row)
      rows.push({ name: it.name, play, value, range })
    }
    syncPanel()
  }
  function syncPanel() {
    for (const r of rows) {
      const v = values[r.name]
      r.value.textContent = fmt(v)
      if (document.activeElement !== r.range) r.range.value = String(v)
      r.play.textContent = playing[r.name] ? '❚❚' : '▶'
      r.play.title = playing[r.name] ? 'Pause' : 'Play'
    }
  }

  // ── Panning, zooming, dragging points, reading values ────────────────────
  const reset = document.createElement('button')
  reset.type = 'button'
  reset.textContent = '⟲'
  reset.title = 'Back to the starting view'
  document.body.appendChild(reset)
  function styleReset() {
    const changed = view && C.view && (!sameView(view, copyView(C.view)) || (is3d() && (Math.abs(cam.turn - copyCam(C.camera).turn) > 1e-6 || Math.abs(cam.tilt - copyCam(C.camera).tilt) > 1e-6)))
    reset.style.cssText = 'position:absolute;top:8px;right:8px;width:28px;height:28px;border-radius:6px;cursor:pointer;font-size:16px;line-height:1;padding:0;'
      + 'background:' + theme.panel + ';border:1px solid ' + theme.border + ';color:' + theme.panelText + ';display:' + (changed && !C.editor && !C.print ? 'block' : 'none') + ';'
    if (typeof styleClear === 'function') styleClear()
  }
  reset.addEventListener('click', () => { view = copyView(C.view); cam = copyCam(C.camera); spinAngle = 0; styleReset(); request() })
  // Clear paths: those a click started
  const clear = document.createElement('button')
  clear.type = 'button'
  clear.textContent = 'Clear paths'
  document.body.appendChild(clear)
  function styleClear() {
    const right = reset.style.display === 'block' ? 42 : 8
    clear.style.cssText = 'position:absolute;top:8px;right:' + right + 'px;height:28px;border-radius:6px;cursor:pointer;font:12px ' + FONT + ';padding:0 10px;'
      + 'background:' + theme.panel + ';border:1px solid ' + theme.border + ';color:' + theme.panelText + ';display:' + (clicks.length && !C.print ? 'block' : 'none') + ';'
  }
  clear.addEventListener('click', () => { clicks = []; styleClear(); request() })
  // A click (a press that doesn't move) starts a path through it, of the first
  // field that takes clicks; a double-click zooms instead
  let clickTimer = 0
  function clickAt(px, py) {
    if (C.print) return
    const it = analysis.items.find(i => FIELD_KINDS.includes(i.kind) && visible(i) && fieldOptions(exprOf(i), i.kind).clicks)
    if (!it) return
    clearTimeout(clickTimer)
    clickTimer = setTimeout(() => {
      clicks = clicks.concat([{ x: wx(px), y: wy(py), field: it.id }]).slice(-16)
      styleClear()
      request()
    }, 260)
  }

  function postEditor(msg) {
    if (!C.editor) return
    try { parent.postMessage(Object.assign({ source: 'parallax-graph' }, msg), '*') } catch (e) { /* no editor */ }
  }
  let viewTimer = 0
  function viewChanged() {
    hover = null
    styleReset()
    request()
    clearTimeout(viewTimer)
    viewTimer = setTimeout(() => postEditor(is3d() ? { type: 'view', view: copyView(view), camera: { turn: Math.round(cam.turn * 10) / 10, tilt: Math.round(cam.tilt * 10) / 10 } } : { type: 'view', view: copyView(view) }), 200)
  }

  // No closer than a millionth of a millionth of where it's looking (floats
  // tell apart about 1e-16 of it), and no farther out than 1e12 across
  // One axis's range zoomed by `factor` about the point `frac` of the way
  // along it: in log10 on a log axis. Null past what can be drawn
  function zoomAxis(lo, hi, frac, factor, log) {
    const a = log ? Math.log10(lo) : lo, b = log ? Math.log10(hi) : hi
    const c = a + frac * (b - a)
    const na = c - (c - a) * factor, nb = c + (b - c) * factor
    if (!isFinite(na) || !isFinite(nb) || !(nb > na)) return null
    if (log ? nb - na < 1e-6 || nb - na > 600 || na < -300 || nb > 300 : nb - na > 1e12 || nb - na < 1e-12 * Math.max(1, Math.abs(c))) return null
    return log ? [Math.pow(10, na), Math.pow(10, nb)] : [na, nb]
  }
  // One axis's range moved by `frac` of itself: in log10 on a log axis
  function panAxis(lo, hi, frac, log) {
    if (!log) { const d = frac * (hi - lo); return [lo + d, hi + d] }
    const d = frac * (Math.log10(hi) - Math.log10(lo))
    return [lo * Math.pow(10, d), hi * Math.pow(10, d)]
  }

  function zoom(factor, px, py) {
    if (logX || logY) {
      const v = shown()
      const ax = zoomAxis(v.xMin, v.xMax, px / W, factor, logX), ay = zoomAxis(v.yMin, v.yMax, (H - py) / H, factor, logY)
      if (!ax || !ay) return
      view = { xMin: ax[0], xMax: ax[1], yMin: ay[0], yMax: ay[1] }
      viewChanged()
      return
    }
    const v = shown()
    const cx = v.xMin + px / W * (v.xMax - v.xMin)
    const cy = v.yMin + (H - py) / H * (v.yMax - v.yMin)
    const span = Math.min(view.xMax - view.xMin, view.yMax - view.yMin)
    const least = 1e-12 * Math.max(1, Math.abs(cx), Math.abs(cy))
    factor = Math.min(Math.max(factor, least / span), 1e12 / Math.max(view.xMax - view.xMin, view.yMax - view.yMin))
    if (!(factor > 0) || !isFinite(factor)) return
    view = {
      xMin: cx - (cx - view.xMin) * factor, xMax: cx + (view.xMax - cx) * factor,
      yMin: cy - (cy - view.yMin) * factor, yMax: cy + (view.yMax - cy) * factor,
    }
    viewChanged()
  }

  const pointers = new Map()
  let drag = null
  function pos(ev) { const r = canvas.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top] }
  function snap(name, v) {
    const s = sliderOf(name)
    return s.step ? Math.round(v / s.step) * s.step : parseFloat(v.toPrecision(6))
  }

  canvas.addEventListener('pointerdown', ev => {
    const [px, py] = pos(ev)
    pointers.set(ev.pointerId, [px, py])
    canvas.setPointerCapture(ev.pointerId)
    hover = null
    if (is3d()) {
      if (C.lockView) { drag = null; return }
      // A spin so far becomes where it was turned to
      cam.turn += spinAngle; spinAngle = 0
      drag = pointers.size === 2 ? { kind: 'pinch3', box: box3(), start: [...pointers.values()] } : { kind: 'turn', start: [px, py], turn: cam.turn, tilt: cam.tilt }
      return
    }
    if (pointers.size === 2) { drag = { kind: 'pinch', view: copyView(view), start: [...pointers.values()] }; return }
    const E = env()
    for (const it of analysis.items) {
      if (!['point', 'trajectory', 'solution'].includes(it.kind) || !(it.dragX || it.dragY) || !visible(it)) continue
      const p = it.kind === 'point' ? pointAt(it, E) : startAt(it, E)
      if (p && Math.hypot(p.px - px, p.py - py) < 14) { drag = { kind: 'point', it }; return }
    }
    drag = C.lockView ? { kind: 'click', start: [px, py] } : { kind: 'pan', view: copyView(view), start: [px, py], shown: shown() }
  })
  canvas.addEventListener('pointermove', ev => {
    const [px, py] = pos(ev)
    if (pointers.has(ev.pointerId)) pointers.set(ev.pointerId, [px, py])
    if (!drag) { trace(px, py); return }
    if (drag.kind === 'turn') {
      cam.turn = drag.turn - (px - drag.start[0]) * 0.5
      cam.tilt = Math.max(-89, Math.min(89, drag.tilt + (py - drag.start[1]) * 0.5))
      styleReset()
      request()
      return
    }
    if (drag.kind === 'pinch3' && pointers.size === 2) {
      const [a, b] = [...pointers.values()], [a0, b0] = drag.start
      const d0 = Math.hypot(a0[0] - b0[0], a0[1] - b0[1]), d1 = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (d0 > 10 && d1 > 10) { view = Object.assign({}, drag.box); zoom3(d0 / d1) }
      return
    }
    if (drag.kind === 'point') {
      if (drag.it.dragX) values[drag.it.dragX] = snap(drag.it.dragX, wx(px))
      if (drag.it.dragY) values[drag.it.dragY] = snap(drag.it.dragY, wy(py))
      if (drag.it.dragX) delete playing[drag.it.dragX]
      if (drag.it.dragY) delete playing[drag.it.dragY]
      syncPanel()
      request()
    } else if (drag.kind === 'pan') {
      if (Math.hypot(px - drag.start[0], py - drag.start[1]) > 4) drag.moved = true
      if (logX || logY) {
        const ax = panAxis(drag.shown.xMin, drag.shown.xMax, -(px - drag.start[0]) / W, logX)
        const ay = panAxis(drag.shown.yMin, drag.shown.yMax, (py - drag.start[1]) / H, logY)
        view = { xMin: ax[0], xMax: ax[1], yMin: ay[0], yMax: ay[1] }
      } else {
        const dx = (px - drag.start[0]) / W * (drag.shown.xMax - drag.shown.xMin)
        const dy = (py - drag.start[1]) / H * (drag.shown.yMax - drag.shown.yMin)
        view = { xMin: drag.view.xMin - dx, xMax: drag.view.xMax - dx, yMin: drag.view.yMin + dy, yMax: drag.view.yMax + dy }
      }
      viewChanged()
    } else if (drag.kind === 'pinch' && pointers.size === 2 && !C.lockView) {
      const [a, b] = [...pointers.values()]
      const [a0, b0] = drag.start
      const d0 = Math.hypot(a0[0] - b0[0], a0[1] - b0[1]), d1 = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (d0 > 10 && d1 > 10) {
        view = copyView(drag.view)
        zoom(d0 / d1, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
      }
    }
  })
  const end = ev => {
    pointers.delete(ev.pointerId)
    if (drag && drag.kind === 'turn' && !pointers.size) viewChanged()
    if (drag && drag.kind === 'point') {
      for (const name of [drag.it.dragX, drag.it.dragY]) if (name) postEditor({ type: 'param', name, value: values[name] })
    }
    if (drag && (drag.kind === 'click' || (drag.kind === 'pan' && !drag.moved)) && ev.type === 'pointerup' && !pointers.size) {
      const [px, py] = pos(ev)
      if (Math.hypot(px - drag.start[0], py - drag.start[1]) <= 4) clickAt(px, py)
    }
    if (!pointers.size) drag = null
  }
  canvas.addEventListener('pointerup', end)
  canvas.addEventListener('pointercancel', end)
  canvas.addEventListener('pointerleave', () => { if (hover || eqHover) { hover = null; eqHover = null; request() } })
  canvas.addEventListener('wheel', ev => {
    if (C.lockView) return
    ev.preventDefault()
    if (is3d()) { zoom3(Math.exp(ev.deltaY * 0.0015)); return }
    const [px, py] = pos(ev)
    zoom(Math.exp(ev.deltaY * 0.0015), px, py)
  }, { passive: false })
  canvas.addEventListener('dblclick', ev => {
    clearTimeout(clickTimer)
    if (C.lockView) return
    if (is3d()) { zoom3(0.5); return }
    const [px, py] = pos(ev)
    zoom(0.5, px, py)
  })

  // The value of the nearest y = f(x) under the pointer
  function trace(px, py) {
    if (is3d()) { canvas.style.cursor = C.lockView ? 'default' : 'grab'; return }
    // Pointing at an equilibrium reads it
    let near = null
    if (fieldGeo) {
      for (const f of fieldGeo.fields) {
        if (!f.eq || !overlayShown(f.e, f.o, 'equilibria')) continue
        for (const q of f.eq) if (Math.hypot(sx(q.x) - px, sy(q.y) - py) < 10) near = q
      }
    }
    if (near !== eqHover) { eqHover = near; request() }
    if (near) { hover = null; canvas.style.cursor = 'default'; return }
    let best = null
    const E = env()
    for (const it of analysis.items) {
      const curve = it.kind === 'explicit' || (it.kind === 'function' && it.graph)
      if (!curve || !visible(it)) continue
      const e = exprOf(it)
      const horiz = (it.axis || 'y') === 'y'
      const u = horiz ? wx(px) : wy(py)
      E[horiz ? 'x' : 'y'] = u
      const val = it.f(E)
      if (!isFinite(val)) continue
      const d = horiz ? Math.abs(sy(val) - py) : Math.abs(sx(val) - px)
      if (d < 10 && (!best || d < best.d)) {
        best = horiz ? { d, px, py: sy(val), x: u, y: val, color: e.color } : { d, px: sx(val), py, x: val, y: u, color: e.color }
      }
    }
    if (!best && dataHits.length) best = dataNear(px, py)
    const had = !!hover
    hover = best
    canvas.style.cursor = best ? 'crosshair' : C.lockView ? 'default' : 'grab'
    if (best || had) request()
  }

  // ── Size and messages ────────────────────────────────────────────────────
  function resize() {
    const w = window.innerWidth, h = window.innerHeight
    if (!w || !h) return
    W = w; H = h
    const d = density()
    canvas.width = Math.round(w * d)
    canvas.height = Math.round(h * d)
    canvas.style.width = w + 'px'
    canvas.style.height = h + 'px'
    ctx.setTransform(d, 0, 0, d, 0, 0)
    draw()
  }
  window.addEventListener('resize', resize)
  // Clicking into the graph takes the keyboard from the deck: hand the keys
  // that move through the slides back (a slider keeps its arrow keys)
  const NAV_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' ', 'Home', 'End']
  window.addEventListener('keydown', ev => {
    if (C.editor || ev.altKey || ev.ctrlKey || ev.metaKey || !NAV_KEYS.includes(ev.key)) return
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return
    ev.preventDefault()
    try { parent.postMessage({ source: 'parallax-graph', type: 'key', key: ev.key, shift: ev.shiftKey }, '*') } catch (e) { /* no deck */ }
  })
  window.addEventListener('message', ev => {
    if (ev.source !== window.parent) return
    const data = ev.data
    if (data === 'parallax-resize') { clicks = []; styleClear(); resize(); return }
    if (!data || typeof data !== 'object') return
    if (data.type === 'scale' && typeof data.scale === 'number' && data.scale > 0) {
      shownScale = clamp(data.scale, 0.1, 8)
      resize()
      return
    }
    if (data.source === 'parallax-deck' && data.type === 'graph-data' && data.data && typeof data.data === 'object') {
      setData(data.data)
    } else if (data.source === 'parallax-deck' && data.type === 'graph-step' && typeof data.step === 'number' && !C.showAll) {
      step = data.step
      request()
    } else if (data.source === 'parallax-graph-editor' && data.type === 'config' && data.config) {
      setConfig(Object.assign({}, data.config, { editor: true, showAll: true }), true)
      styleReset()
    }
  })

  setConfig(C, false)
  styleReset()
  canvas.style.cursor = C.lockView ? 'default' : 'grab'
  resize()
}
