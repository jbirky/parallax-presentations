// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Ray diagram elements (toolbar: Science → Ray diagram): lenses, mirrors,
// prisms and glass on an optical axis, with an object, a beam, a laser or a
// point source shining at them. opticsTrace.js traces every ray; this file
// holds the element's model, its drawing (canvas, thumbnails, decks, PDF
// pages, PPTX), what it works out (the readout), TikZ, steps and templates.
// Made in OpticsEditorModal.
//
// The rays aren't stored: they're traced from the parts whenever the element
// is drawn. Each ray, and the image, can have a step: in a deck a ray is a
// diagramCore part whose path draws in (pxfx-reveal, pathLength 1), so a
// deck needs only diagramDeckScript.

import * as O from './opticsTrace'

const { add, sub, mul, dot, len, norm, uvec, angOf, perp, frame, focal, D2R } = O

const MATH_FONT = "'STIX Two Text', 'Latin Modern Roman', 'Times New Roman', Times, serif"
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const n2 = v => String(Math.round(v * 100) / 100)
const f2 = v => { const r = Math.round(v * 100) / 100; return String(Object.is(r, -0) ? 0 : r) }
const sig3 = v => { const a = Math.abs(v); if (a < 0.0005) return '0'; return a >= 100 ? String(Math.round(v)) : String(Number(v.toPrecision(3))) }
const clone = o => JSON.parse(JSON.stringify(o))

// ---------- Labels: a small part of TeX as SVG text
const GREEK = { theta: 'θ', alpha: 'α', beta: 'β', lambda: 'λ', mu: 'μ', phi: 'φ', delta: 'δ' }
function texRuns(src) {
  src = String(src || '')
  const runs = []
  let i = 0
  const push = (t, lvl, it) => { if (!t) return; const r = runs[runs.length - 1]; if (r && r.lvl === lvl && r.it === it) r.t += t; else runs.push({ t, lvl, it }) }
  function atom(lvl, up) {
    const c = src[i]
    if (c === undefined) return
    if (c === '{') { i++; while (i < src.length && src[i] !== '}') group1(lvl, up); i++; return }
    if (c === '\\') {
      const m = /^\\([A-Za-z]+|.)/.exec(src.slice(i))
      i += m[0].length
      const name = m[1]
      if (name === 'text' || name === 'mathrm') { atom(lvl, true); return }
      if (GREEK[name]) { push(GREEK[name], lvl, !up); return }
      if (name === 'prime') { push('′', lvl, false); return }
      push(name, lvl, false)
      return
    }
    i++
    if (/[A-Za-z]/.test(c)) push(c, lvl, !up)
    else if (c === "'") push('′', lvl, false)
    else push(c, lvl, false)
  }
  function group1(lvl, up) {
    if (src[i] === '^' || src[i] === '_') { const l = src[i] === '^' ? 1 : -1; i++; atom(lvl || l, up); return }
    atom(lvl, up)
  }
  while (i < src.length) group1(0, false)
  return runs
}
function texSvg(src, X, Y, fs, fill, anchor = 'middle', extra = '') {
  let cur = 0, spans = ''
  for (const r of texRuns(src)) {
    const target = r.lvl > 0 ? -0.42 : r.lvl < 0 ? 0.25 : 0
    spans += `<tspan dy="${n2((target - cur) * fs)}" font-size="${n2(r.lvl ? fs * 0.72 : fs)}" font-style="${r.it ? 'italic' : 'normal'}">${esc(r.t)}</tspan>`
    cur = target
  }
  return `<text${extra} x="${n2(X)}" y="${n2(Y + fs * 0.34)}" text-anchor="${anchor}" font-family="${esc(MATH_FONT)}" font-size="${n2(fs)}" fill="${esc(fill)}">${spans}</text>`
}
function texHtml(src) {
  return texRuns(src).map(r => { const t = esc(r.t), b = r.it ? `<i>${t}</i>` : t; return r.lvl > 0 ? `<sup>${b}</sup>` : r.lvl < 0 ? `<sub>${b}</sub>` : b }).join('')
}
const captionHtml = text => String(text || '').split(/(\$[^$]*\$)/).map(p => (p.length > 1 && p[0] === '$' && p.endsWith('$') ? `<span class="m">${texHtml(p.slice(1, -1))}</span>` : esc(p))).join('')

// ---------- Parts and light the editor adds, in their usual form
const PART_KINDS = {
  lens: { name: 'Converging lens', make: x => ({ kind: 'lens', x, y: 0, rot: 0, f: 10, aperture: 4, label: 'L', look: 'symbol', marks: true }) },
  dlens: { name: 'Diverging lens', make: x => ({ kind: 'lens', x, y: 0, rot: 0, f: -10, aperture: 4, label: 'L', look: 'symbol', marks: true }) },
  concave: { name: 'Concave mirror', make: x => ({ kind: 'mirror', x, y: 0, rot: 0, R: 20, aperture: 5, hole: 0, exact: false, label: 'M', marks: true }) },
  convex: { name: 'Convex mirror', make: x => ({ kind: 'mirror', x, y: 0, rot: 0, R: -20, aperture: 5, hole: 0, exact: false, label: 'M', marks: true }) },
  flatmirror: { name: 'Plane mirror', make: x => ({ kind: 'flatmirror', x, y: 0, rot: 0, length: 8, label: '' }) },
  block: { name: 'Glass block', make: x => ({ kind: 'block', x, y: 0, rot: 0, w: 4, h: 6, glass: 'crown' }) },
  prism: { name: 'Prism', make: x => ({ kind: 'prism', x, y: 0, rot: 0, size: 6, apex: 60, glass: 'flint' }) },
  semicircle: { name: 'Semicircle', make: x => ({ kind: 'semicircle', x, y: 0, rot: 0, r: 4, glass: 'acrylic' }) },
  glasslens: { name: 'Glass lens', make: x => ({ kind: 'glasslens', x, y: 0, rot: 0, R1: 15, R2: -15, t: 1.6, d: 7, glass: 'crown' }) },
  interface: { name: 'Water surface', make: x => ({ kind: 'interface', x, y: 0, rot: 0, glass: 'water' }) },
  stop: { name: 'Aperture stop', make: x => ({ kind: 'stop', x, y: 0, rot: 0, aperture: 5, opening: 1.5 }) },
  screen: { name: 'Screen', make: x => ({ kind: 'screen', x, y: 0, rot: 0, aperture: 5 }) },
}
const SOURCE_KINDS = {
  object: { name: 'Object', make: x => ({ kind: 'object', x, y: 0, h: 3, label: 'O', fan: 0, rays: [{ kind: 'parallel', on: true, step: 0 }, { kind: 'center', on: true, step: 0 }, { kind: 'focal', on: true, step: 0 }, { kind: 'C', on: false, step: 0 }, { kind: 'vertex', on: false, step: 0 }] }) },
  point: { name: 'Point source', make: x => ({ kind: 'point', x, y: 1, fan: 7, color: '#a78bfa' }) },
  beam: { name: 'Parallel beam', make: x => ({ kind: 'beam', x, y: 0, angle: 0, width: 5, count: 5, light: null, color: '#fbbf24' }) },
  laser: { name: 'Laser', make: x => ({ kind: 'laser', x, y: 2, angle: -10, light: 650 }) },
}
const KIND_NAME = { lens: 'Lens', mirror: 'Mirror', flatmirror: 'Plane mirror', block: 'Glass block', prism: 'Prism', semicircle: 'Semicircle', glasslens: 'Glass lens', interface: 'Boundary', stop: 'Aperture stop', screen: 'Screen', object: 'Object', point: 'Point source', beam: 'Parallel beam', laser: 'Laser' }
const AXIAL = { lens: 1, mirror: 1, stop: 1, screen: 1, glasslens: 1 }

function baseModel() {
  return {
    type: 'raydiagram', unit: 'cm', convention: 'real', ambient: 1, parts: [], sources: [],
    rays: { arrows: true, virtual: true, normals: false, angles: false, partial: false, extendPlanes: true },
    image: { show: true, label: 'I', step: 0 }, captions: {}, stepStart: 1, dimPast: false,
  }
}
function newId(m, prefix) {
  const used = new Set([...m.parts, ...m.sources].map(p => p.id))
  let k = 1
  while (used.has(prefix + k)) k++
  return prefix + k
}

// ---------- What it works out
function analyze(m) {
  const sc = { parts: m.parts, sources: m.sources, ambient: m.ambient, rays: m.rays }
  let tr = O.traceScene(sc, m.view ? { box: m.view } : {})
  // An image past the parts widens the drawing (viewOf): trace again to its
  // edge, so the rays reach the image
  if (!m.view) {
    const v = viewOf(m, tr), b = tr.box
    if (v.x0 < b.x0 || v.x1 > b.x1 || v.y0 < b.y0 || v.y1 > b.y1) tr = O.traceScene(sc, { box: v })
  }
  const res = { tr, notes: [], objects: [], lasers: [], beams: [] }
  for (const s of m.sources) {
    if (s.kind === 'object' || s.kind === 'point') {
      const img = tr.images[s.id]
      const st = img && img.history ? O.steps(sc, img.history) : []
      res.objects.push({ s, img, steps: st })
    } else if (s.kind === 'laser') {
      const evs = tr.paths.filter(p => p.source === s.id && !p.ray.partial).flatMap(p => p.events.filter(e => e.kind === 'refract'))
      res.lasers.push({ s, evs })
    } else if (s.kind === 'beam') {
      const ps = tr.paths.filter(p => p.source === s.id && !p.ray.partial && p.end !== 'blocked')
      const split = ps.filter(p => typeof p.lam === 'number')
      res.beams.push({ s, ps, split })
    }
  }
  res.maxStep = maxStep(m)
  return res
}
function maxStep(m) {
  let s = m.image.step || 0
  for (const src of m.sources) {
    s = Math.max(s, src.step || 0, src.fanStep || 0)
    for (const r of src.rays || []) if (r.on) s = Math.max(s, r.step || 0)
  }
  for (const k of Object.keys(m.captions)) if (m.captions[k]) s = Math.max(s, +k)
  return s
}
const raySteps = (m, path) => path.step || 0

// ---------- Drawing (in cm; y flipped). o: { ink, accent, step, animate, dim, sel, editor }
function viewOf(m, tr) {
  if (m.view) return m.view
  const b = tr.box
  // Images that fall on the drawing widen it a little; far ones don't
  let { x0, x1, y0, y1 } = b
  for (const id in tr.images) {
    const im = tr.images[id]
    if (im && im.tip && im.tip.pt && !im.far) { x0 = Math.min(x0, im.tip.pt[0] - 1.5); x1 = Math.max(x1, im.tip.pt[0] + 1.5); y0 = Math.min(y0, im.tip.pt[1] - 1.5); y1 = Math.max(y1, im.tip.pt[1] + 1.5) }
  }
  return { x0, x1, y0, y1 }
}
function render(m, a, o) {
  const tr = a.tr, ink = o.ink
  const v = o.view || viewOf(m, tr)
  const W = v.x1 - v.x0, H = v.y1 - v.y0
  const k = Math.max(W, H * 16 / 9) / 34     // one visual unit, in cm
  const fs = 0.62 * k, sw = 0.065 * k
  const X = p => n2(p[0]), Y = p => n2(-p[1])
  const step = o.step == null ? a.maxStep : o.step
  const shown = s => step >= (s || 0)
  const imgCls = s => (o.deck && s > 0 ? `class="pxfx-part pxfx-v" data-fx-at="${s}"` : `class="img${cls(s)}"`)
  const cls = s => (o.animate != null && s === o.animate && s > 0 ? ' fx-new' : '') + (o.dim && s > 0 && s < step ? ' fx-past' : '')
  const line = (p, q, attrs) => `<path d="M${X(p)} ${Y(p)}L${X(q)} ${Y(q)}" ${attrs}/>`
  let back = '', mid = '', rays = '', front = '', top = ''

  // The optical axis
  const axial = m.parts.some(p => AXIAL[p.kind]) || m.sources.some(s => s.kind === 'object')
  if (axial) back += line([v.x0, 0], [v.x1, 0], `stroke="${esc(ink)}" stroke-opacity=".35" stroke-width="${n2(sw * 0.7)}" stroke-dasharray="${n2(k * 0.6)} ${n2(k * 0.35)}"`)

  // Glass, under everything
  for (const p of m.parts) {
    if (!O.REFRACTOR[p.kind]) continue
    const F = frame(p), sel = o.sel === p.id
    const GLASS_COLOR = glassColor(o)
    const fill = `fill="${GLASS_COLOR}" fill-opacity="${p.kind === 'interface' ? 0.12 : 0.18}" stroke="${sel ? esc(o.accent) : GLASS_COLOR}" stroke-opacity="${sel ? 1 : 0.75}" stroke-width="${n2(sw * (sel ? 1.6 : 1))}"`
    let d = ''
    if (p.kind === 'block') { const w = p.w / 2, h = p.h / 2; d = [[-w, -h], [w, -h], [w, h], [-w, h]].map((q, i) => (i ? 'L' : 'M') + X(F.world(...q)) + ' ' + Y(F.world(...q))).join('') + 'Z' }
    else if (p.kind === 'prism') d = O.prismPts(p).map((q, i) => (i ? 'L' : 'M') + X(F.world(...q)) + ' ' + Y(F.world(...q))).join('') + 'Z'
    else if (p.kind === 'semicircle') { const a1 = F.world(0, -p.r), a2 = F.world(0, p.r); d = `M${X(a1)} ${Y(a1)}A${n2(p.r)} ${n2(p.r)} 0 0 0 ${X(a2)} ${Y(a2)}Z` }
    else if (p.kind === 'glasslens') {
      const L = O.lensSurfaces(p), pts = []
      for (let i = 0; i <= 24; i++) { const y = -L.h + 2 * L.h * i / 24; pts.push(F.world(L.s2(y), y)) }
      for (let i = 24; i >= 0; i--) { const y = -L.h + 2 * L.h * i / 24; pts.push(F.world(L.s1(y), y)) }
      d = pts.map((q, i) => (i ? 'L' : 'M') + X(q) + ' ' + Y(q)).join('') + 'Z'
    } else if (p.kind === 'interface') {
      // The medium beyond it, to the edge of the drawing
      const big = 4 * Math.max(W, H), c = [F.world(0, -big), F.world(big, -big), F.world(big, big), F.world(0, big)]
      d = c.map((q, i) => (i ? 'L' : 'M') + X(q) + ' ' + Y(q)).join('') + 'Z'
    }
    back += `<path d="${d}" ${fill}/>`
    if (p.kind !== 'interface') back += texSvg(O.GLASSES[p.glass] ? O.GLASSES[p.glass].name : `n = ${p.glass}`, ...[F.world(0, 0)].map(q => [q[0], -q[1] + (p.kind === 'semicircle' ? 0 : 0)])[0], fs * 0.62, ink, 'middle', ' opacity=".55"')
  }
  if (m.parts.some(p => p.kind === 'interface') || m.ambient !== 1) { /* the ambient medium shows through its readout */ }

  // How far past their edges textbook rays reached each ideal part
  const reach = {}
  for (const p of tr.paths) for (const e of p.events) if (e.beyond) { const part = m.parts.find(q => q.id === e.part); if (part) { const t = Math.abs(frame(part).local(e.P)[1]); reach[e.part] = Math.max(reach[e.part] || 0, t) } }

  // The parts
  for (const p of m.parts) {
    const F = frame(p), sel = o.sel === p.id, col = sel ? o.accent : ink
    if (p.kind === 'lens') {
      const a = p.aperture, A = F.world(0, a), B = F.world(0, -a)
      if (reach[p.id]) { const r = reach[p.id] + 0.4; mid += line(F.world(0, r), F.world(0, -r), `stroke="${esc(ink)}" stroke-opacity=".4" stroke-width="${n2(sw * 0.8)}" stroke-dasharray="${n2(k * 0.25)} ${n2(k * 0.25)}"`) }
      if (p.look === 'shape') {
        const bulge = Math.min(a * 0.35, 1.4 * k) * (p.f > 0 ? 1 : -1), w0 = p.f > 0 ? 0.08 * k : 0.35 * k
        const P = (s, t) => F.world(s, t)
        const top1 = P(-w0, a), top2 = P(w0, a), bot1 = P(-w0, -a), bot2 = P(w0, -a), cl = P(-w0 - bulge, 0), cr = P(w0 + bulge, 0)
        mid += `<path d="M${X(top1)} ${Y(top1)}Q${X(cl)} ${Y(cl)} ${X(bot1)} ${Y(bot1)}L${X(bot2)} ${Y(bot2)}Q${X(cr)} ${Y(cr)} ${X(top2)} ${Y(top2)}Z" fill="${glassColor(o)}" fill-opacity=".22" stroke="${esc(col)}" stroke-width="${n2(sw)}"/>`
      } else {
        mid += line(A, B, `stroke="${esc(col)}" stroke-width="${n2(sw * 1.3)}"`)
        // Arrowheads out for converging, in for diverging
        const h = 0.45 * k, w = 0.32 * k
        for (const [tip, dir] of [[A, F.T], [B, mul(F.T, -1)]]) {
          const out = p.f > 0
          const apex = out ? tip : sub(tip, mul(dir, h))
          const baseC = out ? sub(tip, mul(dir, h)) : tip
          const l = add(baseC, mul(F.N, w)), r = sub(baseC, mul(F.N, w))
          mid += `<path d="M${X(apex)} ${Y(apex)}L${X(l)} ${Y(l)}L${X(r)} ${Y(r)}Z" fill="${esc(col)}"/>`
        }
      }
      if (p.label) mid += texSvg(p.label, F.world(0, p.aperture + 0.7 * k)[0], -F.world(0, p.aperture + 0.7 * k)[1], fs, ink)
    } else if (p.kind === 'mirror') {
      const R = p.R, a = p.aperture, hole = p.hole || 0
      const arc = (t0, t1, attrs) => {
        let d = ''
        for (let i = 0; i <= 32; i++) { const t = t0 + (t1 - t0) * i / 32, q = F.world(O.sag(R, t), t); d += (i ? 'L' : 'M') + X(q) + ' ' + Y(q) }
        return `<path d="${d}" fill="none" ${attrs}/>`
      }
      if (reach[p.id]) { const r = Math.min(reach[p.id] + 0.4, Math.abs(R) * 0.95); mid += arc(-r, r, `stroke="${esc(ink)}" stroke-opacity=".4" stroke-width="${n2(sw * 0.8)}" stroke-dasharray="${n2(k * 0.25)} ${n2(k * 0.25)}"`) }
      const pieces = hole > 0 ? [[-a, -hole], [hole, a]] : [[-a, a]]
      for (const [t0, t1] of pieces) {
        mid += arc(t0, t1, `stroke="${esc(col)}" stroke-width="${n2(sw * 1.6)}"`)
        // Hatching on the back
        for (let t = t0 + 0.25 * k; t < t1 - 0.05 * k; t += 0.45 * k) {
          const q = F.world(O.sag(R, t), t), r2 = add(q, add(mul(F.N, 0.4 * k), mul(F.T, -0.25 * k)))
          mid += line(q, r2, `stroke="${esc(col)}" stroke-opacity=".6" stroke-width="${n2(sw * 0.7)}"`)
        }
      }
      if (p.exact) mid += texSvg('exact', F.world(0.9 * k, -a - 0.7 * k)[0], -F.world(0.9 * k, -a - 0.7 * k)[1], fs * 0.6, ink, 'middle', ' opacity=".55"')
      if (p.label) mid += texSvg(p.label, F.world(0, a + 0.8 * k)[0], -F.world(0, a + 0.8 * k)[1], fs, ink)
    } else if (p.kind === 'flatmirror') {
      const A = F.world(0, p.length / 2), B = F.world(0, -p.length / 2)
      mid += line(A, B, `stroke="${esc(col)}" stroke-width="${n2(sw * 1.6)}"`)
      for (let t = -p.length / 2 + 0.25 * k; t < p.length / 2; t += 0.45 * k) {
        const q = F.world(0, t), r2 = add(q, add(mul(F.N, 0.4 * k), mul(F.T, -0.25 * k)))
        mid += line(q, r2, `stroke="${esc(col)}" stroke-opacity=".6" stroke-width="${n2(sw * 0.7)}"`)
      }
    } else if (p.kind === 'stop') {
      for (const sg of [1, -1]) mid += line(F.world(0, sg * p.opening), F.world(0, sg * p.aperture), `stroke="${esc(col)}" stroke-width="${n2(sw * 3)}" stroke-linecap="butt"`)
    } else if (p.kind === 'screen') {
      mid += line(F.world(0, p.aperture), F.world(0, -p.aperture), `stroke="${esc(col)}" stroke-width="${n2(sw * 3.2)}" stroke-opacity=".75"`)
    } else if (p.kind === 'interface') {
      const big = 4 * Math.max(W, H)
      mid += line(F.world(0, -big), F.world(0, big), `stroke="${esc(sel ? o.accent : glassColor(o))}" stroke-width="${n2(sw * (sel ? 1.6 : 1.1))}"`)
    }
    // Focal points and centers of curvature
    if ((p.kind === 'lens' || p.kind === 'mirror') && p.marks !== false && Math.abs(F.N[1]) < 1e-9) {
      const f = focal(p), marks = []
      if (p.kind === 'lens') {
        marks.push([F.world(-f, 0), 'F'], [F.world(f, 0), "F'"])
        marks.push([F.world(-2 * f, 0), '2F'], [F.world(2 * f, 0), "2F'"])
      } else {
        marks.push([F.world(-f, 0), 'F'], [F.world(-p.R, 0), 'C'])
      }
      for (const [q, lb] of marks) {
        if (q[0] < v.x0 - 0.5 || q[0] > v.x1 + 0.5) continue
        front += `<circle cx="${X(q)}" cy="${Y(q)}" r="${n2(0.16 * k)}" fill="${esc(ink)}"/>`
        front += texSvg(lb, q[0], -q[1] + 0.85 * k, fs * 0.82, ink)
        if (o.editor && o.sel === p.id && (lb === 'F' || (p.kind === 'mirror' && lb === 'C'))) top += `<circle data-h="${lb === 'C' ? 'C' : 'F'}" cx="${X(q)}" cy="${Y(q)}" r="${n2(0.42 * k)}" fill="${esc(o.accent)}" fill-opacity=".85" stroke="#fff" stroke-width="${n2(sw * 0.6)}"><title>Drag to change the ${lb === 'C' ? 'radius' : 'focal length'}</title></circle>`
      }
    }
    if (o.editor && o.sel === p.id && !AXIAL[p.kind] || (o.editor && o.sel === p.id && (p.kind === 'mirror' || p.kind === 'glasslens'))) {
      const r = (p.r || p.size || Math.max(p.w || 0, p.h || 0) / 2 || p.length / 2 || p.aperture || p.d / 2 || 3) + 1.2 * k
      if (p.kind !== 'interface' || true) { const q = F.world(0, r); top += `<circle data-h="rot" cx="${X(q)}" cy="${Y(q)}" r="${n2(0.38 * k)}" fill="#fff" stroke="${esc(o.accent)}" stroke-width="${n2(sw * 0.8)}"><title>Drag to turn it</title></circle>` }
    }
  }

  // Rays
  const imgs = tr.images
  for (const pth of tr.paths) {
    const st = raySteps(m, pth)
    if (!shown(st)) continue
    const pts = pth.pts, color = onSlide(pth.color || ink, o)
    const op = pth.ray.partial ? Math.max(0.25, Math.min(0.8, pth.weight * 6)) : 1
    const w = sw * (pth.principal ? 1.25 : pth.laser ? 1.35 : 1) * (pth.ray.partial ? 0.7 : 1)
    let d = ''
    pts.forEach((q, i) => { d += (i ? 'L' : 'M') + X(q) + ' ' + Y(q) })
    let g = `<path class="ray${o.deck && st > 0 ? ' pxfx-reveal' : ''}" d="${d}" pathLength="1" fill="none" stroke="${esc(color)}" stroke-width="${n2(w)}" stroke-linejoin="round" stroke-linecap="round" stroke-opacity="${n2(op)}"/>`
    let after = ''
    // Arrowheads at the middle of each long enough piece
    if (m.rays.arrows) {
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1], p1 = pts[i], L = len(sub(p1, p0))
        if (L < 2.2 * k) continue
        const u = norm(sub(p1, p0)), c = add(p0, mul(u, L * 0.5)), h = 0.55 * k * (pth.ray.partial ? 0.7 : 1), ww = 0.3 * k * (pth.ray.partial ? 0.7 : 1)
        const tip = add(c, mul(u, h / 2)), b = sub(c, mul(u, h / 2))
        after += `<path d="M${X(tip)} ${Y(tip)}L${X(add(b, mul(perp(u), ww)))} ${Y(add(b, mul(perp(u), ww)))}L${X(sub(b, mul(perp(u), ww)))} ${Y(sub(b, mul(perp(u), ww)))}Z" fill="${esc(color)}" fill-opacity="${n2(op)}"/>`
      }
    }
    // Where the rays seem to come from: dashed, back to a virtual image
    const im = pth.source && imgs[pth.source]
    if (m.rays.virtual && im && im.tip && im.tip.pt && !im.real && !im.far && (pth.principal || pth.fan) && pth.end !== 'blocked' && pts.length > 2) {
      const a0 = pts[pts.length - 2], u = norm(sub(pts[pts.length - 1], a0))
      // As far back as the image, and the focal point a textbook ray is drawn through
      let reachBack = dot(sub(im.tip.pt, a0), u)
      if (pth.principal === 'parallel' && pth.target) { const tp = m.parts.find(q => q.id === pth.target); if (tp) { const F = frame(tp), ff = focal(tp); const fp = tp.kind === 'lens' ? F.world(ff, 0) : F.world(-ff, 0); if (Math.abs(O.cross(sub(fp, a0), u)) < 1e-6) reachBack = Math.min(reachBack, dot(sub(fp, a0), u)) } }
      if (reachBack < -0.05) after += line(a0, add(a0, mul(u, reachBack)), `stroke="${esc(color)}" stroke-width="${n2(w * 0.8)}" stroke-dasharray="${n2(k * 0.35)} ${n2(k * 0.28)}" stroke-opacity=".75"`)
    }
    // A textbook ray aimed at a point it never reaches before it's bent
    if (m.rays.virtual && pth.principal && pth.aim && pts.length > 1) {
      const p0 = pts[0], p1 = pts[1], u = norm(sub(p1, p0)), tAim = dot(sub(pth.aim, p0), u), tHit = len(sub(p1, p0))
      if (tAim > tHit + 0.05) after += line(p1, pth.aim, `stroke="${esc(color)}" stroke-width="${n2(w * 0.8)}" stroke-dasharray="${n2(k * 0.35)} ${n2(k * 0.28)}" stroke-opacity=".75"`)
      else if (tAim < -0.05) after += line(p0, pth.aim, `stroke="${esc(color)}" stroke-width="${n2(w * 0.8)}" stroke-dasharray="${n2(k * 0.35)} ${n2(k * 0.28)}" stroke-opacity=".75"`)
    }
    // Normals and angles where light is refracted
    if ((m.rays.normals || m.rays.angles) && !pth.ray.partial) {
      for (const e of pth.events) {
        if (e.kind !== 'refract') continue
        const nn = e.n, L = 1.6 * k
        if (m.rays.normals) after += line(add(e.P, mul(nn, -L)), add(e.P, mul(nn, L)), `stroke="${esc(ink)}" stroke-opacity=".55" stroke-width="${n2(sw * 0.7)}" stroke-dasharray="${n2(k * 0.2)} ${n2(k * 0.2)}"`)
        if (m.rays.angles && e.th1 > 0.5) {
          const r = 1.05 * k
          const inDir = mul(nn, -1)
          const idx = pth.events.indexOf(e), prev = idx === 0 ? pts[0] : pth.events[idx - 1].P
          const dIn = norm(sub(prev, e.P))
          after += angleArc(e.P, inDir, dIn, r, e.th1, 'θ_1')
          if (!e.tir && e.th2 > 0.5) {
            const nextP = pts[pts.indexOf(e.P) + 1]
            if (nextP) after += angleArc(e.P, nn, norm(sub(nextP, e.P)), r * 1.25, e.th2, 'θ_2')
          }
        }
      }
    }
    rays += o.deck && st > 0
      ? `<g class="pxfx-part" data-fx-at="${st}">${g}${after ? `<g class="pxfx-fade">${after}</g>` : ''}</g>`
      : `<g class="rayg${cls(st)}">${g}${after ? `<g class="rayx">${after}</g>` : ''}</g>`
  }
  function angleArc(P, a, b, r, deg, lb) {
    const A = add(P, mul(a, r)), B = add(P, mul(b, r))
    const sweep = O.cross(a, b) > 0 ? 0 : 1
    const mid = norm(add(a, b)), L = add(P, mul(mid, r + 0.75 * k))
    return `<path d="M${X(A)} ${Y(A)}A${n2(r)} ${n2(r)} 0 0 ${sweep} ${X(B)} ${Y(B)}" fill="none" stroke="${esc(ink)}" stroke-width="${n2(sw * 0.7)}"/>` + texSvg(lb, L[0], -L[1], fs * 0.7, ink)
  }

  // Objects and their images
  for (const s of m.sources) {
    const sel = o.sel === s.id, col = sel ? o.accent : ink
    if (s.kind === 'object') {
      const base = [s.x, s.y || 0], tip = [s.x, (s.y || 0) + s.h]
      front += arrowShape(base, tip, col, sw * 1.9, k)
      front += texSvg(s.label || 'O', s.x, -(tip[1] + Math.sign(s.h || 1) * 0.75 * k), fs, ink)
      if (o.editor && sel) top += `<circle data-h="tip" cx="${X(tip)}" cy="${Y(tip)}" r="${n2(0.42 * k)}" fill="${esc(o.accent)}" stroke="#fff" stroke-width="${n2(sw * 0.6)}"><title>Drag to change its height</title></circle>`
      const im = a.tr.images[s.id]
      if (m.image.show && im && im.tip && im.tip.pt && !im.far && shown(m.image.step)) {
        const foot = im.foot && im.foot.pt ? im.foot.pt : [im.tip.pt[0], 0]
        const ic = im.real ? ink : ink
        front += `<g ${imgCls(m.image.step)}>${arrowShape(foot, im.tip.pt, ic, sw * 1.9, k, im.real ? null : `${n2(k * 0.4)} ${n2(k * 0.3)}`)}${texSvg(m.image.label || 'I', im.tip.pt[0], -(im.tip.pt[1] + Math.sign(im.tip.pt[1] - foot[1] || 1) * 0.75 * k), fs, ink)}</g>`
      }
    } else if (s.kind === 'point') {
      front += `<circle cx="${n2(s.x)}" cy="${n2(-(s.y || 0))}" r="${n2(0.24 * k)}" fill="${esc(col)}"/>`
      const im = a.tr.images[s.id]
      if (m.image.show && im && im.tip && im.tip.pt && !im.far && shown(m.image.step)) front += `<g ${imgCls(m.image.step)}><circle cx="${X(im.tip.pt)}" cy="${Y(im.tip.pt)}" r="${n2(0.24 * k)}" fill="${im.real ? esc(ink) : 'none'}" stroke="${esc(ink)}" stroke-width="${n2(sw * 0.8)}" ${im.real ? '' : `stroke-dasharray="${n2(k * 0.15)} ${n2(k * 0.12)}"`}/>${texSvg(m.image.label || 'I', im.tip.pt[0] + 0.7 * k, -im.tip.pt[1] - 0.3 * k, fs * 0.85, ink, 'start')}</g>`
    } else if (s.kind === 'beam' || s.kind === 'laser') {
      const d = uvec(s.angle || 0), b = [s.x, s.y || 0]
      if (s.kind === 'laser') {
        const n0 = perp(d), L = 1.4 * k, h = 0.38 * k
        const c = [sub(add(b, mul(n0, h)), mul(d, L)), add(b, mul(n0, h)), sub(b, mul(n0, h)), sub(sub(b, mul(n0, h)), mul(d, L))]
        front += `<path d="${c.map((q, i) => (i ? 'L' : 'M') + X(q) + ' ' + Y(q)).join('')}Z" fill="${esc(col)}" fill-opacity=".85"/>`
      } else {
        const n0 = perp(d), A = add(b, mul(n0, s.width / 2 + 0.3 * k)), B = add(b, mul(n0, -s.width / 2 - 0.3 * k))
        front += line(A, B, `stroke="${esc(sel ? o.accent : onSlide(s.color || '#fbbf24', o))}" stroke-opacity=".6" stroke-width="${n2(sw)}" stroke-dasharray="${n2(k * 0.2)} ${n2(k * 0.2)}"`)
      }
      if (o.editor && sel) { const q = add(b, mul(d, 2.6 * k)); top += `<circle data-h="aim" cx="${X(q)}" cy="${Y(q)}" r="${n2(0.4 * k)}" fill="${esc(o.accent)}" stroke="#fff" stroke-width="${n2(sw * 0.6)}"><title>Drag to aim it</title></circle>` }
    }
  }
  const viewBox = `${n2(v.x0)} ${n2(-v.y1)} ${n2(W)} ${n2(H)}`
  return { viewBox, inner: back + mid + rays + front + top, view: v, k }
}
function arrowShape(a, b, color, w, k, dash) {
  const u = norm(sub(b, a)), L = len(sub(b, a))
  if (L < 1e-6) return ''
  const h = Math.min(0.7 * k, L * 0.45), ww = 0.36 * k, base = sub(b, mul(u, h))
  return `<path d="M${n2(a[0])} ${n2(-a[1])}L${n2(base[0])} ${n2(-base[1])}" stroke="${esc(color)}" stroke-width="${n2(w)}"${dash ? ` stroke-dasharray="${dash}"` : ''} fill="none"/>`
    + `<path d="M${n2(b[0])} ${n2(-b[1])}L${n2(base[0] + perp(u)[0] * ww)} ${n2(-(base[1] + perp(u)[1] * ww))}L${n2(base[0] - perp(u)[0] * ww)} ${n2(-(base[1] - perp(u)[1] * ww))}Z" fill="${dash ? 'none' : esc(color)}" stroke="${esc(color)}" stroke-width="${n2(w * 0.5)}"/>`
}

// ---------- The readout: what the light does, in words and numbers
function partName(m, id) { const p = m.parts.find(q => q.id === id); return p ? (p.label ? `${p.label}` : KIND_NAME[p.kind].toLowerCase()) : id }
function readout(m, a) {
  const out = []
  const unit = m.unit
  for (const { s, img, steps } of a.objects) {
    const item = { title: s.kind === 'object' ? `Image of ${s.label || 'the object'}` : 'Image of the point source', lines: [], tone: 'ok', eq: null, table: null }
    if (!img) { item.tone = 'warn'; item.lines.push('No lens or mirror in front of it yet.'); out.push(item); continue }
    if (img.blocked) { item.tone = 'warn'; item.lines.push('Its light is blocked before it can form an image.'); out.push(item); continue }
    if (img.infinite) { item.lines.push('At infinity: the rays leave parallel, so no image forms.'); item.tone = 'idle' }
    else {
      // The lens equation only describes the image when nothing else bends the light
      const one = steps.length === 1 && !img.throughGlass ? steps[0] : null
      const part = one && m.parts.find(q => q.id === one.part)
      const where = one && isFinite(one.dI)
        ? `${sig3(Math.abs(one.dI))} ${unit} ${one.dI > 0 ? (part.kind === 'mirror' ? 'in front of the mirror' : 'past the lens') : (part.kind === 'mirror' ? 'behind the mirror' : 'before the lens, on the object’s side')}`
        : `at (${sig3(img.tip.pt[0])}, ${sig3(img.tip.pt[1])})`
      const bits = [where, img.real ? 'real' : 'virtual']
      if (img.m != null) bits.push(img.m < 0 ? 'inverted' : 'upright', `×${sig3(Math.abs(img.m))} (${Math.abs(img.m) > 1.0005 ? 'larger' : Math.abs(img.m) < 0.9995 ? 'smaller' : 'same size'})`)
      item.lines.push(bits.join(' · '))
      if (img.far) item.lines.push('It’s off the diagram.')
      if (one && part && (part.kind === 'lens' || part.kind === 'mirror')) item.eq = equation(m, part, one)
    }
    if (steps.length > 1 && !img.throughGlass) {
      item.table = steps.map(r => ({ name: partName(m, r.part), dO: r.dO, dI: r.dI, m: r.m }))
      const ms = steps.map(r => r.m).filter(x => x != null)
      if (ms.length === steps.length && !img.infinite) item.lines.push(`Total magnification ×${sig3(ms.reduce((x, y) => x * y, 1))}`)
    }
    if (a.tr.paths.some(p => p.source === s.id && p.events.some(e => e.kind === 'refract'))) item.lines.push('Through glass, this is the paraxial image: where rays close to the axis meet.')
    out.push(item)
  }
  for (const { s, ps, split } of a.beams) {
    const item = { title: s.light === 'white' ? 'White light' : 'Parallel beam', lines: [], tone: 'ok' }
    const finals = ps.filter(p => p.end !== 'blocked')
    if (split.length) {
      const byLam = new Map()
      for (const p of split) if (!byLam.has(p.lam)) byLam.set(p.lam, p)
      const red = byLam.get(Math.max(...byLam.keys())), vio = byLam.get(Math.min(...byLam.keys()))
      const dev = p => { let x = angOf(p.dEnd) - (s.angle || 0); x = ((x + 540) % 360) - 180; return Math.abs(x) }
      item.lines.push(`Red is turned ${sig3(dev(red))}°, violet ${sig3(dev(vio))}°: a spread of ${sig3(Math.abs(dev(vio) - dev(red)))}°.`)
    } else if (finals.length) {
      // Afocal: parallel in, parallel out
      const ends = finals.map(p => p.dEnd), parallel = ends.every(e => Math.abs(O.cross(e, ends[0])) < 1e-4)
      const lensHits = finals[0].events.filter(e => e.kind === 'lens' || e.kind === 'mirror').length
      if (parallel && lensHits >= 2 && Math.abs(s.angle || 0) > 0.01) {
        const tin = Math.tan((s.angle || 0) * D2R), tout = ends[0][1] / ends[0][0]
        item.lines.push(`Parallel in, parallel out. Angular magnification ${sig3(tout / tin)}.`)
      }
      const c = finals[Math.floor(finals.length / 2)]
      if (c && c.src && c.src.pt && !parallel) item.lines.push(`The rays meet at (${sig3(c.src.pt[0])}, ${sig3(c.src.pt[1])}).`)
      else if (!parallel && finals.length > 2 && Math.abs(s.angle || 0) < 0.01) {
        // Where each ray crosses the axis: a spread is spherical aberration
        const xs = finals.map(p => { const q = p.pts[p.pts.length - 2], d = p.dEnd; return Math.abs(d[1]) > 1e-9 && Math.abs(q[1]) > 1e-6 ? q[0] - q[1] * d[0] / d[1] : null }).filter(x => x != null)
        if (xs.length > 2) {
          const near = xs.reduce((a, b) => (Math.abs(b - xs[0]) > Math.abs(a - xs[0]) ? b : a), xs[0])
          const lo = Math.min(...xs), hi = Math.max(...xs)
          if (hi - lo > 0.05) item.lines.push(`The rays cross the axis anywhere from x = ${sig3(lo)} to ${sig3(hi)}: the edge rays focus ${sig3(hi - lo)} ${m.unit} short of the ones near the axis. That spread is spherical aberration.`)
          void near
        }
      }
      if (!item.lines.length) item.lines.push(`${finals.length} ray${finals.length === 1 ? '' : 's'} traced.`)
    }
    const allBlocked = a.tr.paths.filter(p => p.source === s.id && p.end === 'blocked').length
    if (allBlocked) item.lines.push(`${allBlocked} ray${allBlocked === 1 ? ' is' : 's are'} blocked on the way.`)
    out.push(item)
  }
  for (const { s, evs } of a.lasers) {
    const item = { title: 'Laser', lines: [], tone: 'ok' }
    for (const e of evs.slice(0, 5)) {
      if (e.th1 < 0.05 && !e.tir) { item.lines.push(`Meets the ${partName(m, e.part)} along the normal, so it doesn’t bend.`); continue }
      if (e.tir) item.lines.push(`Total internal reflection: ${e.th1.toFixed(1)}° is past the critical angle, ${e.critical.toFixed(1)}°.`)
      else item.lines.push(`${e.n1.toFixed(2)} sin ${e.th1.toFixed(1)}° = ${e.n2.toFixed(2)} sin θ, so θ = ${e.th2.toFixed(1)}°${e.critical ? ` (critical angle ${e.critical.toFixed(1)}°)` : ''}`)
    }
    if (!evs.length) item.lines.push('It meets no glass.')
    out.push(item)
  }
  return out
}
// The lens or mirror equation, in the diagram's sign convention
function equation(m, part, r) {
  const f = focal(part), dO = r.dO, dI = r.dI
  if (!isFinite(dO) || !isFinite(dI)) return null
  const mirror = part.kind === 'mirror'
  if (m.convention === 'cartesian') {
    // Distances from the lens or mirror, positive along the incoming light
    const u = -dO, v = mirror ? -dI : dI, fc = mirror ? -f : f
    return mirror
      ? { lines: ['1/v + 1/u = 1/f', `1/v + 1/(${sig3(u)}) = 1/(${sig3(fc)})`, `v = ${sig3(v)} \\text{${m.unit}}`, `m = −v/u = ${sig3(-v / u)}`] }
      : { lines: ['1/v − 1/u = 1/f', `1/v − 1/(${sig3(u)}) = 1/${sig3(fc)}`, `v = ${sig3(v)} \\text{${m.unit}}`, `m = v/u = ${sig3(v / u)}`] }
  }
  return { lines: ['1/f = 1/d_o + 1/d_i', `1/${sig3(f)} = 1/${sig3(dO)} + 1/d_i`, `d_i = ${sig3(dI)} \\text{${m.unit}}`, `m = −d_i/d_o = ${sig3(-dI / dO)}`] }
}

// ---------- TikZ: plain TikZ (arrows.meta, decorations.markings), in cm
function tikz(m, a, opts = {}) {
  const tr = a.tr, v = viewOf(m, tr), L = []
  const P = q => `(${f2(q[0])},${f2(q[1])})`
  const colors = new Map()
  const cn = hex => { const key = hex.replace('#', '').toUpperCase(); if (!colors.has(key)) colors.set(key, 'ray' + (colors.size + 1)); return colors.get(key) }
  const over = (s, body) => (opts.beamer && s > 0 ? `\\only<${s + 1}->{${body}}` : body)
  const body = []
  const axial = m.parts.some(p => AXIAL[p.kind]) || m.sources.some(s => s.kind === 'object')
  if (axial) body.push(`  \\draw[axis] ${P([v.x0, 0])} -- ${P([v.x1, 0])};  % optical axis`)
  for (const p of m.parts) {
    const F = frame(p)
    const name = KIND_NAME[p.kind]
    if (O.REFRACTOR[p.kind]) {
      let pts = []
      if (p.kind === 'block') { const w = p.w / 2, h = p.h / 2; pts = [[-w, -h], [w, -h], [w, h], [-w, h]].map(q => F.world(...q)) }
      else if (p.kind === 'prism') pts = O.prismPts(p).map(q => F.world(...q))
      else if (p.kind === 'semicircle') { for (let i = 0; i <= 24; i++) { const t = -90 + 180 * i / 24; pts.push(F.world(p.r * Math.cos(t * D2R), p.r * Math.sin(t * D2R))) } }
      else if (p.kind === 'glasslens') { const Ls = O.lensSurfaces(p); for (let i = 0; i <= 16; i++) { const y = -Ls.h + 2 * Ls.h * i / 16; pts.push(F.world(Ls.s2(y), y)) } for (let i = 16; i >= 0; i--) { const y = -Ls.h + 2 * Ls.h * i / 16; pts.push(F.world(Ls.s1(y), y)) } }
      else if (p.kind === 'interface') { const big = Math.max(v.x1 - v.x0, v.y1 - v.y0); pts = [F.world(0, -big), F.world(big, -big), F.world(big, big), F.world(0, big)]; body.push(`  \\begin{scope}\\clip ${P([v.x0, v.y0])} rectangle ${P([v.x1, v.y1])};`) }
      body.push(`  \\filldraw[glass] ${pts.map(P).join(' -- ')} -- cycle;  % ${name}, ${O.GLASSES[p.glass] ? O.GLASSES[p.glass].name.toLowerCase() : 'n = ' + p.glass}`)
      if (p.kind === 'interface') body.push('  \\end{scope}')
    } else if (p.kind === 'lens') {
      body.push(`  \\draw[lens, ${p.f > 0 ? '{Stealth}-{Stealth}' : '{Stealth[reversed]}-{Stealth[reversed]}'}] ${P(F.world(0, -p.aperture))} -- ${P(F.world(0, p.aperture))}${p.label ? ` node[above] {$${p.label}$}` : ''};  % ${p.f > 0 ? 'converging' : 'diverging'}, f = ${f2(p.f)}`)
    } else if (p.kind === 'mirror') {
      const pieces = p.hole > 0 ? [[-p.aperture, -p.hole], [p.hole, p.aperture]] : [[-p.aperture, p.aperture]]
      for (const [t0, t1] of pieces) {
        const pts = []
        for (let i = 0; i <= 12; i++) { const t = t0 + (t1 - t0) * i / 12; pts.push(F.world(O.sag(p.R, t), t)) }
        body.push(`  \\draw[mirror] plot[smooth] coordinates {${pts.map(P).join(' ')}};`)
      }
      body.push(`  % ${p.R > 0 ? 'concave' : 'convex'} mirror, R = ${f2(p.R)}, f = ${f2(p.R / 2)}`)
    } else if (p.kind === 'flatmirror') body.push(`  \\draw[mirror] ${P(F.world(0, -p.length / 2))} -- ${P(F.world(0, p.length / 2))};  % plane mirror`)
    else if (p.kind === 'stop') { body.push(`  \\draw[line width=2pt] ${P(F.world(0, p.opening))} -- ${P(F.world(0, p.aperture))} ${P(F.world(0, -p.opening))} -- ${P(F.world(0, -p.aperture))};  % aperture stop`) }
    else if (p.kind === 'screen') body.push(`  \\draw[line width=2.5pt, gray] ${P(F.world(0, -p.aperture))} -- ${P(F.world(0, p.aperture))};  % screen`)
    if ((p.kind === 'lens' || p.kind === 'mirror') && p.marks !== false && Math.abs(F.N[1]) < 1e-9) {
      const f = focal(p)
      const marks = p.kind === 'lens' ? [[F.world(-f, 0), 'F'], [F.world(f, 0), "F'"], [F.world(-2 * f, 0), '2F'], [F.world(2 * f, 0), "2F'"]] : [[F.world(-f, 0), 'F'], [F.world(-p.R, 0), 'C']]
      for (const [q, lb] of marks) if (q[0] >= v.x0 && q[0] <= v.x1) body.push(`  \\fill ${P(q)} circle (1.5pt) node[below] {$${lb}$};`)
    }
  }
  for (const pth of tr.paths) {
    const st = pth.step || 0, color = cn(pth.color || '#000000')
    const style = pth.ray.partial ? `ray, ${color}, opacity=${f2(Math.max(0.25, Math.min(0.8, pth.weight * 6)))}` : `ray, ${color}`
    const segs = []
    for (let i = 1; i < pth.pts.length; i++) segs.push(`\\draw[${style}] ${P(pth.pts[i - 1])} -- ${P(pth.pts[i])};`)
    body.push(`  ${over(st, segs.join(' '))}`)
  }
  for (const s of m.sources) {
    if (s.kind === 'object') {
      body.push(`  \\draw[object] (${f2(s.x)},${f2(s.y || 0)}) -- ++(0,${f2(s.h)}) node[above] {$${s.label || 'O'}$};`)
      const im = tr.images[s.id]
      if (m.image.show && im && im.tip && im.tip.pt && !im.far) {
        const foot = im.foot && im.foot.pt ? im.foot.pt : [im.tip.pt[0], 0]
        body.push(`  ${over(m.image.step || 0, `\\draw[object${im.real ? '' : ', dashed'}] ${P(foot)} -- ${P(im.tip.pt)} node[${im.tip.pt[1] < foot[1] ? 'below' : 'above'}] {$${m.image.label || 'I'}$};`)}  % ${im.real ? 'real' : 'virtual'} image`)
      }
    }
  }
  const head = ['% Ray diagram, in cm', '% Needs \\usetikzlibrary{arrows.meta, decorations.markings}', '\\begin{tikzpicture}[',
    '  axis/.style={dashed, gray},',
    '  lens/.style={very thick},',
    '  mirror/.style={very thick},',
    '  glass/.style={fill=cyan!12, draw=cyan!60!black},',
    '  object/.style={-{Stealth}, very thick},',
    '  ray/.style={thick, postaction={decorate}, decoration={markings, mark=at position 0.5 with {\\arrow{Stealth}}}},',
    ']']
  for (const [hex, name] of colors) head.push(`  \\definecolor{${name}}{HTML}{${hex}}`)
  return head.concat(body, ['\\end{tikzpicture}']).join('\n')
}

// ---------- Templates: the cases the design was checked against
const objRays = (on, steps) => ['parallel', 'center', 'focal', 'C', 'vertex'].map((k, i) => ({ kind: k, on: on.includes(k), step: steps ? (steps[k] || 0) : 0 }))
const T = (key, name, build) => ({ key, name, build })
export const OPTICS_TEMPLATES = [
  T('camera', 'Camera: object beyond 2F', () => ({ ...baseModel(),
    parts: [{ id: 'L1', ...PART_KINDS.lens.make(0) }],
    sources: [{ id: 'O1', ...SOURCE_KINDS.object.make(-25), h: 3, rays: objRays(['parallel', 'center', 'focal'], { parallel: 1, center: 2, focal: 3 }) }],
    image: { show: true, label: 'I', step: 4 },
    captions: { 1: 'A ray parallel to the axis bends through $F\'$.', 2: 'A ray through the center goes straight on.', 3: 'A ray through $F$ leaves parallel.', 4: 'They meet at the image: real, inverted and smaller.' } })),
  T('magnifier', 'Magnifying glass: object inside F', () => ({ ...baseModel(),
    parts: [{ id: 'L1', ...PART_KINDS.lens.make(0) }],
    sources: [{ id: 'O1', ...SOURCE_KINDS.object.make(-6), h: 2, rays: objRays(['parallel', 'center', 'focal'], { parallel: 1, center: 2, focal: 3 }) }],
    image: { show: true, label: 'I', step: 4 },
    captions: { 3: 'The rays spread apart after the lens.', 4: 'Traced back, they meet behind the object: a virtual, upright, larger image.' } })),
  T('diverging', 'Diverging lens', () => ({ ...baseModel(),
    parts: [{ id: 'L1', ...PART_KINDS.dlens.make(0) }],
    sources: [{ id: 'O1', ...SOURCE_KINDS.object.make(-20), h: 3, rays: objRays(['parallel', 'center', 'focal'], { parallel: 1, center: 2, focal: 3 }) }],
    image: { show: true, label: 'I', step: 4 } })),
  T('concave', 'Concave mirror: object between F and C', () => ({ ...baseModel(),
    parts: [{ id: 'M1', ...PART_KINDS.concave.make(0) }],
    sources: [{ id: 'O1', ...SOURCE_KINDS.object.make(-15), h: 2, rays: objRays(['parallel', 'focal', 'vertex'], { parallel: 1, focal: 2, vertex: 3 }) }],
    image: { show: true, label: 'I', step: 4 } })),
  T('convex', 'Convex mirror', () => ({ ...baseModel(),
    parts: [{ id: 'M1', ...PART_KINDS.convex.make(0) }],
    sources: [{ id: 'O1', ...SOURCE_KINDS.object.make(-20), h: 3, rays: objRays(['parallel', 'focal', 'vertex'], { parallel: 1, focal: 2, vertex: 3 }) }],
    image: { show: true, label: 'I', step: 4 } })),
  T('snell', 'Snell’s law and total internal reflection', () => ({ ...baseModel(),
    rays: { arrows: true, virtual: true, normals: true, angles: true, partial: true, extendPlanes: true },
    parts: [{ id: 'S1', ...PART_KINDS.semicircle.make(0), r: 5, rot: 0 }],
    sources: [
      { id: 'A1', kind: 'laser', x: 8 * Math.cos(30 * D2R), y: 8 * Math.sin(30 * D2R), angle: 210, light: 650, step: 1 },
      { id: 'A2', kind: 'laser', x: 8 * Math.cos(-50 * D2R), y: 8 * Math.sin(-50 * D2R), angle: 130, light: 520, step: 2 },
    ],
    captions: { 1: 'At 30° the light leaves the acrylic, bent away from the normal.', 2: 'Past the critical angle, 42°, all of it reflects.' } })),
  T('prism', 'Prism: white light into colors', () => ({ ...baseModel(), view: { x0: -11, x1: 13, y0: -9.5, y1: 4.5 },
    parts: [{ id: 'P1', ...PART_KINDS.prism.make(0), size: 7 }],
    sources: [{ id: 'B1', kind: 'beam', x: -9, y: -1.2, angle: 16, width: 0.01, count: 1, light: 'white' }] })),
  T('telescope', 'Keplerian telescope', () => ({ ...baseModel(),
    parts: [{ id: 'L1', ...PART_KINDS.lens.make(0), f: 20, aperture: 3, label: 'Objective', marks: false }, { id: 'L2', ...PART_KINDS.lens.make(25), f: 5, aperture: 2, label: 'Eyepiece', marks: false }],
    sources: [{ id: 'B1', kind: 'beam', x: -8, y: 0.28, angle: 2, width: 2.6, count: 5, light: null, color: '#fbbf24' }],
    captions: { 0: 'Parallel light from a star leaves parallel, at four times the angle.' } })),
  T('aberration', 'Spherical aberration', () => ({ ...baseModel(),
    parts: [{ id: 'M1', kind: 'mirror', x: 0, y: 0, rot: 0, R: 24, aperture: 10, hole: 0, exact: true, label: '', marks: true }],
    sources: [{ id: 'B1', kind: 'beam', x: -24, y: 0, angle: 0, width: 18, count: 19, light: null, color: '#fbbf24' }],
    captions: { 0: 'A spherical mirror brings rays far from the axis to a focus short of $F$.' } })),
  T('cassegrain', 'Cassegrain telescope', () => ({ ...baseModel(),
    parts: [{ id: 'M1', kind: 'mirror', x: 0, y: 0, rot: 0, R: 40, aperture: 6, hole: 0.8, exact: false, label: 'Primary', marks: false }, { id: 'M2', kind: 'mirror', x: -15, y: 0, rot: 180, R: -12.5, aperture: 1.6, hole: 0, exact: false, label: 'Secondary', marks: false }, { id: 'S1', kind: 'screen', x: 10, y: 0, rot: 0, aperture: 1.5 }],
    sources: [{ id: 'B1', kind: 'beam', x: -26, y: 0, angle: 0, width: 10, count: 6, light: null, color: '#fbbf24' }],
    captions: { 0: 'The secondary sends the light back through a hole in the primary to a focus behind it.' } })),
  T('depth', 'Apparent depth', () => ({ ...baseModel(),
    parts: [{ id: 'W1', kind: 'interface', x: 0, y: 0, rot: -90, glass: 'water' }],
    sources: [{ id: 'P1', kind: 'point', x: 0, y: -6, fan: 7, color: '#a78bfa' }],
    image: { show: true, label: 'I', step: 0 },
    captions: { 0: 'Seen from above, the source seems nearer: 6 cm deep looks like 4.5.' } })),
]

// ---------- Colors that read on the slide: the prototype's are for a dark
// one, so on a light slide the pale ones are drawn deeper
const LIGHT_SWAP = { '#fbbf24': '#d97706', '#a78bfa': '#7c3aed', '#7dd3fc': '#0284c7' }
const isLight = o => !!o.light
function onSlide(color, o) { return isLight(o) && LIGHT_SWAP[String(color).toLowerCase()] ? LIGHT_SWAP[String(color).toLowerCase()] : color }
function glassColor(o) { return isLight(o) ? '#0284c7' : '#7dd3fc' }
function darkInk(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''))
  if (!m) return false
  const v = parseInt(m[1], 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255
  return 0.299 * r + 0.587 * g + 0.114 * b < 128
}

// ---------- The element

export const OPTICS_FIELDS = ['unit', 'convention', 'ambient', 'parts', 'sources', 'rays', 'image', 'captions', 'view', 'color', 'stepStart', 'dimPast']
export { PART_KINDS, SOURCE_KINDS, KIND_NAME, AXIAL, newId, sig3, texHtml, captionHtml }

const LIMITS = { parts: 40, sources: 20, fan: 31, count: 41, step: 60 }
const PART_NUMS = { x: [-1e4, 1e4], y: [-1e4, 1e4], rot: [-3600, 3600], f: [-1e5, 1e5], aperture: [0.05, 1e4], R: [-1e5, 1e5], hole: [0, 1e4], length: [0.05, 1e4], w: [0.05, 1e4], h: [0.05, 1e4], size: [0.05, 1e4], apex: [1, 179], r: [0.05, 1e4], R1: [-1e7, 1e7], R2: [-1e7, 1e7], t: [0, 1e4], d: [0.05, 1e4], opening: [0, 1e4] }
const SOURCE_NUMS = { x: [-1e4, 1e4], y: [-1e4, 1e4], h: [-1e4, 1e4], angle: [-3600, 3600], width: [0, 1e4], spread: [1, 360] }
const num = (v, [lo, hi], dflt) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : dflt }
const stepOf = v => Math.max(0, Math.min(LIMITS.step, Math.round(Number(v) || 0)))
const str = (v, n = 60) => (typeof v === 'string' ? v.slice(0, n) : '')
const ID = /^[A-Za-z][\w-]{0,30}$/
const RAY_KINDS = ['parallel', 'center', 'focal', 'C', 'vertex']

function cleanGlass(g) {
  if (typeof g === 'number') return num(g, [1, 5], 1.5)
  return O.GLASSES[g] ? g : 'crown'
}
function cleanPart(p, used) {
  const kind = p && p.kind
  if (!kind || !KIND_NAME[kind] || SOURCE_KINDS[kind]) return null
  const base = PART_KINDS[kind] ? PART_KINDS[kind].make(0) : PART_KINDS[kind === 'mirror' ? 'concave' : 'lens'].make(0)
  const out = { ...base, kind }
  for (const [k, range] of Object.entries(PART_NUMS)) if (k in base || k === 'x' || k === 'y' || k === 'rot') out[k] = num(p[k], range, base[k] ?? 0)
  if (kind === 'lens' && Math.abs(out.f) < 0.2) out.f = 0.2 * (Math.sign(out.f) || 1)
  if (kind === 'mirror' && Math.abs(out.R) < 0.5) out.R = 0.5 * (Math.sign(out.R) || 1)
  if ('label' in base || p.label != null) out.label = str(p.label, 40)
  if (kind === 'lens') out.look = p.look === 'shape' ? 'shape' : 'symbol'
  if (kind === 'lens' || kind === 'mirror') out.marks = p.marks !== false
  if (kind === 'mirror') out.exact = !!p.exact
  if (O.REFRACTOR[kind]) out.glass = cleanGlass(p.glass ?? base.glass)
  out.id = ID.test(p.id) && !used.has(p.id) ? p.id : null
  return out
}
function cleanSource(s, used) {
  const kind = s && s.kind
  if (!SOURCE_KINDS[kind]) return null
  const base = SOURCE_KINDS[kind].make(0)
  const out = { ...base }
  for (const [k, range] of Object.entries(SOURCE_NUMS)) if (k in base || k === 'x' || k === 'y') out[k] = num(s[k], range, base[k] ?? 0)
  if (kind === 'object') {
    if (Math.abs(out.h) < 0.05) out.h = 0.05 * (Math.sign(out.h) || 1)
    out.label = str(s.label ?? base.label, 40)
    const given = Array.isArray(s.rays) ? s.rays : base.rays
    out.rays = RAY_KINDS.map(k => { const r = given.find(x => x && x.kind === k) || { on: false }; return { kind: k, on: !!r.on, step: stepOf(r.step) } })
    out.fan = Math.max(0, Math.min(LIMITS.fan, Math.round(Number(s.fan) || 0)))
    out.fanStep = stepOf(s.fanStep)
    if (s.target != null && ID.test(s.target)) out.target = s.target
  }
  if (kind === 'point') { out.fan = Math.max(1, Math.min(LIMITS.fan, Math.round(Number(s.fan ?? base.fan) || 1))); out.fanStep = stepOf(s.fanStep) }
  if (kind === 'beam') {
    out.count = Math.max(1, Math.min(LIMITS.count, Math.round(Number(s.count ?? base.count) || 1)))
    out.light = s.light === 'white' ? 'white' : null
  }
  if (kind === 'laser') out.light = [650, 532, 405].includes(Number(s.light)) ? Number(s.light) : num(s.light, [380, 780], 650)
  if (kind === 'point' || kind === 'beam') out.color = /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : base.color
  if (kind === 'beam' || kind === 'laser') out.step = stepOf(s.step)
  out.id = ID.test(s.id) && !used.has(s.id) ? s.id : null
  return out
}

// The element's settings, checked, as its editor and the server keep them
export function opticsModel(el = {}) {
  const m = baseModel()
  m.convention = el.convention === 'cartesian' ? 'cartesian' : 'real'
  m.ambient = num(el.ambient, [1, 3], 1)
  const used = new Set()
  const withIds = (list, clean, limit) => {
    const out = []
    for (const x of (Array.isArray(list) ? list : []).slice(0, limit)) {
      const c = clean(x, used)
      if (!c) continue
      out.push(c)
      if (c.id) used.add(c.id)
    }
    return out
  }
  m.parts = withIds(el.parts, cleanPart, LIMITS.parts)
  m.sources = withIds(el.sources, cleanSource, LIMITS.sources)
  for (const it of m.parts) if (!it.id) { it.id = newId(m, it.kind === 'lens' ? 'L' : it.kind[0].toUpperCase()); used.add(it.id) }
  for (const it of m.sources) if (!it.id) { it.id = newId(m, it.kind === 'object' ? 'O' : it.kind[0].toUpperCase()); used.add(it.id) }
  const r = el.rays || {}
  m.rays = { arrows: r.arrows !== false, virtual: r.virtual !== false, extendPlanes: r.extendPlanes !== false, normals: !!r.normals, angles: !!r.angles, partial: !!r.partial }
  const im = el.image || {}
  m.image = { show: im.show !== false, label: str(im.label ?? 'I', 40), step: stepOf(im.step) }
  m.captions = {}
  for (const [k, v] of Object.entries(el.captions || {})) { const n = Number(k); if (Number.isInteger(n) && n >= 0 && n <= LIMITS.step && typeof v === 'string' && v.trim()) m.captions[n] = v.slice(0, 300) }
  const v = el.view
  if (v && [v.x0, v.x1, v.y0, v.y1].every(Number.isFinite) && v.x1 - v.x0 > 0.5 && v.y1 - v.y0 > 0.5) m.view = { x0: v.x0, x1: v.x1, y0: v.y0, y1: v.y1 }
  m.color = /^#[0-9a-f]{6}$/i.test(el.color) ? el.color : '#ffffff'
  const start = Math.round(Number(el.stepStart))
  m.stepStart = start >= 1 && start <= 1000 ? start : 1
  m.dimPast = !!el.dimPast
  delete m.type
  return m
}

const fieldsOf = m => Object.fromEntries(OPTICS_FIELDS.filter(k => m[k] !== undefined).map(k => [k, m[k]]))
export function opticsFromTemplate(key, { dark = true } = {}) {
  const t = OPTICS_TEMPLATES.find(x => x.key === key) || OPTICS_TEMPLATES[0]
  return fieldsOf(opticsModel({ ...t.build(), color: dark ? '#ffffff' : '#1a1a1a' }))
}
export function defaultOptics(dark = true) { return opticsFromTemplate('camera', { dark }) }

// Traced once per model: the canvas redraws often
const cache = new Map()
function analyzed(el) {
  const m = opticsModel(el)
  const key = JSON.stringify(m)
  let hit = cache.get(key)
  if (!hit) {
    hit = { m, a: analyze(m) }
    if (cache.size > 40) cache.delete(cache.keys().next().value)
    cache.set(key, hit)
  }
  return hit
}
export function opticsAnalysis(el) { return analyzed(el) }

// The drawing's frame in cm, and the band for captions under it
function frameOf(m, a) {
  const v = viewOf(m, a.tr)
  const W = v.x1 - v.x0, H = v.y1 - v.y0, k = Math.max(W, H * 16 / 9) / 34
  const capH = Object.keys(m.captions).length ? 1.9 * k : 0
  return { v, W, H, k, capH }
}
// The element's natural box, at 40 px a cm (its aspect is what matters)
export function opticsBox(el) {
  const { m, a } = analyzed(el), f = frameOf(m, a)
  const s = 40 * Math.min(1, 34 / Math.max(f.W, 1))
  return { w: Math.round(f.W * s), h: Math.round((f.H + f.capH) * s) }
}

// A caption: text with $…$ math, as SVG text
function captionSvg(text, X, Y, fs, fill, extra = '') {
  let spans = ''
  for (const p of String(text || '').split(/(\$[^$]*\$)/)) {
    if (!p) continue
    if (p.length > 1 && p[0] === '$' && p.endsWith('$')) {
      let cur = 0
      for (const r of texRuns(p.slice(1, -1))) {
        const target = r.lvl > 0 ? -0.42 : r.lvl < 0 ? 0.25 : 0
        spans += `<tspan dy="${n2((target - cur) * fs)}" font-family="${esc(MATH_FONT)}" font-size="${n2(r.lvl ? fs * 0.72 : fs)}" font-style="${r.it ? 'italic' : 'normal'}">${esc(r.t)}</tspan>`
        cur = target
      }
      if (cur) spans += `<tspan dy="${n2(-cur * fs)}"></tspan>`
    } else spans += `<tspan>${esc(p)}</tspan>`
  }
  return `<text${extra} x="${n2(X)}" y="${n2(Y)}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="${n2(fs)}" fill="${esc(fill)}">${spans}</text>`
}

// The element as an <svg> filling its box. opts: step (as at that step;
// default all of it), deck (every step's parts, shown by diagramCore's
// script), standalone (with a size, for an image), editor ({ sel, accent }
// for the editor's handles)
export function opticsSvg(el, opts = {}) {
  const { m, a } = analyzed(el)
  const ink = m.color, light = darkInk(ink)
  const f = frameOf(m, a)
  const step = opts.deck ? a.maxStep : opts.step == null ? a.maxStep : Math.max(0, Math.min(a.maxStep, opts.step))
  const r = render(m, a, { ink, accent: opts.editor?.accent || '#818cf8', step, deck: !!opts.deck, light, sel: opts.editor?.sel ?? null, editor: !!opts.editor, view: opts.view || null })
  let caps = ''
  const capKeys = Object.keys(m.captions).map(Number).sort((x, y) => x - y)
  if (capKeys.length) {
    const fs = 0.78 * f.k, X = f.v.x0 + f.W / 2, Y = -f.v.y0 + f.capH * 0.62
    const shown = opts.deck ? capKeys : [capKeys.filter(k => k <= step).pop()].filter(k => k != null)
    caps = shown.map(k => captionSvg(m.captions[k], X, Y, fs, ink, opts.deck ? ` class="pxfx-cap" data-fx-cap="${k}"` : '')).join('')
  }
  const vb = r.viewBox.split(' ').map(Number)
  vb[3] += f.capH
  const size = opts.standalone ? ` width="${Math.round(vb[2] * 40)}" height="${Math.round(vb[3] * 40)}"` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(n2).join(' ')}" preserveAspectRatio="xMidYMid meet"${size} style="width:100%;height:100%;display:block;overflow:visible">${r.inner}${caps}</svg>`
}

// The drawing's frame in cm, which the editor holds still while dragging
export function opticsView(el) { const { m, a } = analyzed(el); return viewOf(m, a.tr) }
export function opticsReadout(el) { const { m, a } = analyzed(el); return readout(m, a) }
export function opticsTikz(el, opts = {}) { const { m, a } = analyzed(el); return tikz(m, a, opts) }
export function opticsStepCount(el) { return analyzed(el).a.maxStep }

// ---------- Steps

// The diagram's steps: [[slide step, diagram step]]
export function opticsSteps(el) {
  if (el?.type !== 'raydiagram') return []
  const n = opticsStepCount(el), start = opticsModel(el).stepStart
  return Array.from({ length: n }, (_, i) => [start + i, i + 1]).filter(([s]) => s <= 1000)
}
export function opticsStepAt(el, slideStep) {
  let at = 0
  for (const [n, s] of opticsSteps(el)) if (n <= slideStep) at = s
  return at
}
export function opticsStepMarkers(slide) {
  let html = ''
  for (const el of slide?.elements || []) {
    const id = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
    for (const [n, s] of opticsSteps(el)) html += `<span class="fragment" data-fragment-index="${n}" data-fx-step="${id}" data-fx-step-at="${s}" aria-hidden="true" style="position:absolute;"></span>`
  }
  return html
}
export function hasOptics(presentation) {
  return (presentation?.slides || []).some(s => (s.elements || []).some(el => el.type === 'raydiagram'))
}
