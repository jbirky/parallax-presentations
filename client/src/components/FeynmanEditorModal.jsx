// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The Feynman diagram editor. Line styles on the left; in the middle, the
// diagram on the slide's color; on the right, what's selected, or the whole
// diagram's checks and steps. With a line style, a drag between two points
// draws a line (out of the middle of a line, it splits it there, and a click
// on a line restyles it); Select moves vertices and lines, and a selected
// line's handle bends it or turns its loop. Preview build steps through the
// diagram as the presented slide will.

import { useState, useRef, useMemo, useLayoutEffect, useCallback, useEffect } from 'react'
import { X } from 'lucide-react'
import {
  UNIT, FEYNMAN_TYPES, FEYNMAN_TOOLS, VERTEX_KINDS, FEYNMAN_TEMPLATES, FEYNMAN_COLORS, FEYNMAN_CSS,
  feynmanModel, drawDiagram, feynmanSvg, feynmanTikz, flowWarnings, maxStep, vertexStep, degrees, diagramBounds,
  lineGeometry, vertexMap, nearestOnLine, snapTo, addVertex, addLine, splitLine, reverseLine, mergeDropped,
  removeParts, mirrorDiagram, rotateDiagram, stepsByTime, applyFeynmanStep, texRuns,
} from '../utils/feynmanDiagram'
import { texHtml } from './FeynmanView'
import { useT, lowerName } from '../i18n'

const ACCENT = '#818cf8'
const inputStyle = {
  padding: '5px 7px', background: 'var(--bg-hover, #252530)', border: '1px solid var(--border, #333)', borderRadius: 4,
  color: 'var(--text-primary, #fff)', fontSize: 12, boxSizing: 'border-box', width: '100%', minWidth: 0,
}
const texInput = { ...inputStyle, fontFamily: "'Fira Code','JetBrains Mono',monospace" }
const smallLabel = { fontSize: 11, color: 'var(--text-muted, #888)' }
const sectionTitle = { fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted, #888)' }
const iconButton = { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted, #888)', padding: 3, display: 'flex', alignItems: 'center' }
const smallButton = { fontSize: 12, padding: '4px 10px' }
const section = { display: 'flex', flexDirection: 'column', gap: 7 }
const row = { display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }

const clone = d => JSON.parse(JSON.stringify(d))
const isDark = hex => {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex || '')
  if (!m) return true
  return 0.299 * parseInt(m[1], 16) + 0.587 * parseInt(m[2], 16) + 0.114 * parseInt(m[3], 16) < 140
}
// A step's name: From the start, Step 1, …
const stepName = (t, n) => (n === 0 ? t('diagrams.common.fromStart') : t('diagrams.common.stepN', { n }))

// The window of the diagram the canvas shows, in cm, 5:3 like the canvas
function fitView(d) {
  const b = diagramBounds(d), pad = 1.2
  let w = Math.max(8, b.x1 - b.x0 + 2 * pad), h = Math.max(4.8, b.y1 - b.y0 + 2 * pad)
  if (w / h > 5 / 3) h = w * 3 / 5; else w = h * 5 / 3
  const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2
  return { x0: cx - w / 2, y0: cy - h / 2, w, h }
}
function nearestVertex(d, p, except) {
  let best = null, bd = 0.26
  for (const v of d.vertices) {
    if (v.id === except) continue
    const dist = Math.hypot(v.x - p.x, v.y - p.y)
    if (dist < bd) { bd = dist; best = v }
  }
  return best
}
const findPart = (d, sel) => !sel ? null : sel.kind === 'v' ? d.vertices.find(v => v.id === sel.id) : d.edges.find(e => e.id === sel.id)

// A line style's picture, for the tool buttons
function miniLine(type) {
  const u = 36, len = 1.3
  const m = { vertices: [{ id: 'a', x: 0, y: 0, kind: 'none' }, { id: 'b', x: len, y: 0, kind: 'none' }], edges: [{ id: 'm', from: 'a', to: 'b', particle: type, bend: 0, step: 0 }], captions: {} }
  return `<svg viewBox="${-0.06 * u} ${-0.22 * u} ${(len + 0.12) * u} ${0.44 * u}" width="50" height="16" style="display:block;overflow:visible">${drawDiagram(m, { U: u, ink: 'currentColor', lw: 1.7 }).svg}</svg>`
}
function kindIcon(k) {
  const line = '<path d="M-11 0H11" stroke="currentColor" stroke-width="1.5" opacity=".55"/>'
  const shapes = {
    auto: '<text x="0" y="4.5" text-anchor="middle" font-size="12" fill="currentColor" font-style="italic" font-family="serif">a</text>',
    none: line,
    dot: line + '<circle r="3.6" fill="currentColor"/>',
    blob: line + '<circle r="7" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.5"/>',
    crossed: line + '<circle r="5.5" fill="var(--bg-card, #1e1e2e)" stroke="currentColor" stroke-width="1.4"/><path d="M-3.8-3.8L3.8 3.8M-3.8 3.8L3.8-3.8" stroke="currentColor" stroke-width="1.3"/>',
    empty: line + '<circle r="3.6" fill="var(--bg-card, #1e1e2e)" stroke="currentColor" stroke-width="1.4"/>',
    square: line + '<rect x="-3.6" y="-3.6" width="7.2" height="7.2" fill="currentColor"/>',
  }
  return `<svg viewBox="-11 -9 22 18" width="22" height="18" style="overflow:visible">${shapes[k]}</svg>`
}
// A chip's TeX, as text with sub- and superscripts
function TexFace({ tex }) {
  return texRuns(tex).map((r, i) => {
    const face = r.it ? <i>{r.t}</i> : r.t
    return r.lvl > 0 ? <sup key={i}>{face}</sup> : r.lvl < 0 ? <sub key={i}>{face}</sub> : <span key={i}>{face}</span>
  })
}
function Chips({ items, onPick }) {
  if (!items.length) return null
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
      {items.map(tex => (
        <button key={tex} type="button" title={tex} onClick={() => onPick(tex)}
          style={{ fontFamily: "'Latin Modern Roman', 'Times New Roman', serif", fontSize: 14, lineHeight: 1.4, padding: '0 8px', borderRadius: 999, border: '1px solid var(--border, #333)', background: 'var(--bg-hover, #252530)', color: 'var(--text-primary, #fff)', cursor: 'pointer' }}>
          <TexFace tex={tex} />
        </button>
      ))}
    </div>
  )
}
function Swatches({ value, ink, onChange }) {
  const t = useT()
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {[null, ...FEYNMAN_COLORS].map(c => (
        <button key={c || 'ink'} type="button" aria-pressed={(value || null) === c} aria-label={c ? t('diagrams.feynman.colorN', { color: c }) : t('diagrams.common.diagramColor')} title={c || t('diagrams.common.diagramColor')}
          onClick={() => onChange(c)}
          style={{ width: 22, height: 22, borderRadius: '50%', padding: 0, cursor: 'pointer', background: c || ink, border: '2px solid var(--bg-card, #1e1e2e)', boxShadow: `0 0 0 ${(value || null) === c ? 2 : 1}px ${(value || null) === c ? 'var(--accent, #6366f1)' : 'var(--border-light, #444)'}` }} />
      ))}
    </div>
  )
}
function Stepper({ value, onChange, label }) {
  const t = useT()
  const b = { width: 28, height: 26, border: 'none', background: 'none', color: 'var(--text-primary, #fff)', cursor: 'pointer', fontSize: 15 }
  return (
    <span role="group" aria-label={label} style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--border, #333)', borderRadius: 6, overflow: 'hidden', background: 'var(--bg-hover, #252530)' }}>
      <button type="button" style={b} aria-label={t('diagrams.common.earlier')} onClick={() => onChange(Math.max(0, value - 1))}>−</button>
      <output style={{ minWidth: 104, textAlign: 'center', fontSize: 12, lineHeight: '26px', borderInline: '1px solid var(--border, #333)', fontVariantNumeric: 'tabular-nums' }}>{stepName(t, value)}</output>
      <button type="button" style={b} aria-label={t('diagrams.common.later')} onClick={() => onChange(Math.min(1000, value + 1))}>+</button>
    </span>
  )
}

export default function FeynmanEditorModal({ initial, slideBg = '#1e1e2e', isNew, onSave, onClose }) {
  const t = useT()
  const start = useMemo(() => feynmanModel(initial), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [diagram, setDiagram] = useState(() => ({ vertices: start.vertices, edges: start.edges, captions: start.captions }))
  const [settings, setSettings] = useState({ color: start.color, stepStart: start.stepStart, dimPast: start.dimPast })
  const [sel, setSel] = useState(null)
  const [tool, setTool] = useState('select')
  const [lastLine, setLastLine] = useState('photon')
  const [view, setView] = useState(() => fitView(start))
  const [ghost, setGhost] = useState(null)
  const [preview, setPreview] = useState(null) // { step, animate, n }
  const [showTikz, setShowTikz] = useState(false)
  const [copied, setCopied] = useState(false)
  const [, setHistoryTick] = useState(0)
  const past = useRef([]), future = useRef([]), typingKey = useRef(null), drag = useRef(null)
  const diagramRef = useRef(diagram)
  const svgRef = useRef(null), previewRef = useRef(null), dialogRef = useRef(null)
  const startJson = useRef(JSON.stringify({ diagram, settings }))

  const ink = settings.color
  const mark = isDark(slideBg) ? '#6e7591' : '#a3a9bd'
  const warn = useMemo(() => flowWarnings(diagram), [diagram])
  const steps = useMemo(() => maxStep(diagram), [diagram])

  useEffect(() => { dialogRef.current?.focus({ preventScroll: true }) }, [])

  // Every change to the diagram goes through here, so it can be undone. A
  // key groups changes into one, such as the keystrokes typed into a field.
  const commit = useCallback((next, before, key = null) => {
    if (!key || key !== typingKey.current) {
      past.current.push(before)
      if (past.current.length > 300) past.current.shift()
      future.current = []
      setHistoryTick(t => t + 1)
    }
    typingKey.current = key
    diagramRef.current = next
    setDiagram(next)
  }, [])
  const edit = useCallback((fn, key = null) => {
    const before = JSON.stringify(diagramRef.current)
    const next = JSON.parse(before)
    const out = fn(next)
    if (JSON.stringify(next) !== before) commit(next, before, key)
    return out
  }, [commit])
  const editSelected = useCallback((fn, key) => edit(d => { const o = findPart(d, sel); if (o) fn(o, d) }, key), [edit, sel])
  const restore = useCallback((json, into) => {
    into.current.push(JSON.stringify(diagramRef.current))
    const d = JSON.parse(json)
    typingKey.current = null
    diagramRef.current = d
    setDiagram(d)
    setSel(s => (findPart(d, s) ? s : null))
    setHistoryTick(t => t + 1)
  }, [])
  const undo = useCallback(() => { if (past.current.length) restore(past.current.pop(), future) }, [restore])
  const redo = useCallback(() => { if (future.current.length) restore(future.current.pop(), past) }, [restore])

  const pickTool = t => { setTool(t); if (t !== 'select') setLastLine(t) }

  // ---------- The canvas
  const markup = useMemo(() => drawDiagram(ghost || diagram, {
    ink, labels: texHtml, editor: true, sel, warn, grid: true, view, mark, accent: ACCENT, warnColor: '#f5a524',
  }).svg, [ghost, diagram, ink, sel, warn, view, mark])

  const world = ev => {
    const svg = svgRef.current, pt = svg.createSVGPoint()
    pt.x = ev.clientX; pt.y = ev.clientY
    const p = pt.matrixTransform(svg.getScreenCTM().inverse())
    return { x: p.x / UNIT, y: -p.y / UNIT }
  }
  const snap = (v, ev) => (ev.altKey ? Math.round(v * 100) / 100 : snapTo(v))

  // The diagram with the line being drawn, to show it as it's drawn
  const withLine = (dr, p, ev) => {
    const m = clone(diagramRef.current)
    const from = dr.startV || addVertex(m, dr.startPt.x, dr.startPt.y)
    const end = nearestVertex(diagramRef.current, p)
    const to = end ? end.id : addVertex(m, snap(p.x, ev), snap(p.y, ev))
    if (to !== from) addLine(m, from, to, tool)
    return m
  }

  const onPointerDown = ev => {
    if (ev.button > 0) return
    ev.preventDefault()
    dialogRef.current?.focus({ preventScroll: true })
    typingKey.current = null
    const p = world(ev), d = diagramRef.current
    const vt = nearestVertex(d, p), handle = ev.target.closest('[data-h]'), et = ev.target.closest('[data-e]')
    try { svgRef.current.setPointerCapture(ev.pointerId) } catch { /* not every pointer can be captured */ }
    const before = JSON.stringify(d)
    if (tool === 'select') {
      if (handle && sel?.kind === 'e') drag.current = { kind: handle.dataset.h, id: sel.id, before, work: JSON.parse(before) }
      else if (vt) { setSel({ kind: 'v', id: vt.id }); drag.current = { kind: 'vertex', id: vt.id, start: p, ox: vt.x, oy: vt.y, before, work: JSON.parse(before) } }
      else if (et) {
        const e = d.edges.find(x => x.id === et.dataset.e), V = vertexMap(d)
        setSel({ kind: 'e', id: e.id })
        drag.current = { kind: 'edge', id: e.id, start: p, orig: [V[e.from].x, V[e.from].y, V[e.to].x, V[e.to].y], before, work: JSON.parse(before) }
      } else setSel(null)
      return
    }
    if (vt) drag.current = { kind: 'new', startV: vt.id, sp: p }
    else if (et) {
      const e = d.edges.find(x => x.id === et.dataset.e)
      if (e.from === e.to) drag.current = { kind: 'new', onEdge: e.id, startPt: { x: snap(p.x, ev), y: snap(p.y, ev) }, sp: p }
      else {
        const g = lineGeometry(vertexMap(d), e), t = nearestOnLine(g, p), [x, y] = g.at(t)
        drag.current = { kind: 'new', onEdge: e.id, split: true, t, startPt: { x, y }, sp: p }
      }
    } else drag.current = { kind: 'new', startPt: { x: snap(p.x, ev), y: snap(p.y, ev) }, sp: p }
  }

  const onPointerMove = ev => {
    const dr = drag.current
    if (!dr) return
    const p = world(ev)
    if (dr.kind === 'new') {
      dr.moved = dr.moved || Math.hypot(p.x - dr.sp.x, p.y - dr.sp.y) > 0.12
      if (dr.moved) setGhost(withLine(dr, p, ev))
      return
    }
    const w = dr.work, V = vertexMap(w)
    if (dr.kind === 'vertex') {
      const v = V[dr.id]
      v.x = snap(dr.ox + p.x - dr.start.x, ev); v.y = snap(dr.oy + p.y - dr.start.y, ev)
    } else if (dr.kind === 'edge') {
      const e = w.edges.find(x => x.id === dr.id), A = V[e.from], B = V[e.to], [ax, ay, bx, by] = dr.orig
      const dx = snap(p.x - dr.start.x, ev), dy = snap(p.y - dr.start.y, ev)
      A.x = ax + dx; A.y = ay + dy
      if (B !== A) { B.x = bx + dx; B.y = by + dy }
    } else if (dr.kind === 'bend') {
      const e = w.edges.find(x => x.id === dr.id), A = V[e.from], B = V[e.to]
      const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1
      const off = ((p.x - (A.x + B.x) / 2) * -dy + (p.y - (A.y + B.y) / 2) * dx) / d
      let b = Math.min(1.6, Math.max(-1.6, off / (d / 2)))
      // Snaps straight, and to a semicircle
      if (Math.abs(b) < 0.07) b = 0
      else if (Math.abs(Math.abs(b) - 1) < 0.07) b = Math.sign(b)
      e.bend = Math.round(b * 100) / 100
    } else if (dr.kind === 'loop') {
      const e = w.edges.find(x => x.id === dr.id), A = V[e.from]
      const dx = p.x - A.x, dy = p.y - A.y
      e.loopAngle = (Math.round(Math.atan2(dy, dx) * 180 / Math.PI / 15) * 15 + 360) % 360
      e.loopSize = Math.round(Math.min(3, Math.max(0.5, Math.hypot(dx, dy))) * 4) / 4
    }
    const next = { ...w }
    diagramRef.current = next
    setDiagram(next)
  }

  const onPointerUp = ev => {
    const dr = drag.current
    drag.current = null
    if (!dr) return
    if (dr.kind !== 'new') {
      const w = { ...dr.work }
      if (dr.kind === 'vertex') { const kept = mergeDropped(w, dr.id); if (kept) setSel({ kind: 'v', id: kept }) }
      if (JSON.stringify(w) !== dr.before) commit(w, dr.before)
      else { diagramRef.current = w; setDiagram(w) }
      return
    }
    setGhost(null)
    if (!dr.moved) {
      // A click on a line restyles it
      if (dr.onEdge) { edit(d => { const e = d.edges.find(x => x.id === dr.onEdge); if (e) e.particle = tool }); setSel({ kind: 'e', id: dr.onEdge }) }
      return
    }
    const p = world(ev), end = nearestVertex(diagramRef.current, p)
    if (end && end.id === dr.startV) return
    const endPt = end ? null : { x: snap(p.x, ev), y: snap(p.y, ev) }
    if (endPt && !dr.startV && Math.hypot(endPt.x - dr.startPt.x, endPt.y - dr.startPt.y) < 0.01) return
    const id = edit(d => {
      const from = dr.startV || (dr.split ? splitLine(d, dr.onEdge, dr.t) : addVertex(d, dr.startPt.x, dr.startPt.y))
      const to = end ? end.id : addVertex(d, endPt.x, endPt.y)
      return addLine(d, from, to, tool).id
    })
    setSel({ kind: 'e', id })
  }

  const onPointerCancel = () => {
    const dr = drag.current
    drag.current = null
    setGhost(null)
    if (dr?.before) { const d = JSON.parse(dr.before); diagramRef.current = d; setDiagram(d) }
  }

  const deleteSelected = () => {
    if (!sel) return
    edit(d => removeParts(d, sel))
    setSel(null)
  }
  const transform = fn => {
    if (!diagramRef.current.vertices.length) return
    edit(fn)
    setView(fitView(diagramRef.current))
  }
  const loadTemplate = key => {
    const tp = FEYNMAN_TEMPLATES.find(x => x.key === key)
    if (!tp) return
    const d = tp.build()
    commit(d, JSON.stringify(diagramRef.current))
    setSel(null)
    setView(fitView(d))
  }

  // ---------- Preview build: the slide's drawing, stepped as it will be
  const previewSvg = useMemo(() => (preview ? feynmanSvg({ ...diagram, ...settings }, { deck: 'editor', labels: texHtml }) : ''), [preview != null, diagram, settings]) // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (preview && previewRef.current) applyFeynmanStep(previewRef.current, preview.step, preview.animate, settings.dimPast)
  }, [preview, previewSvg, settings.dimPast])
  const startPreview = () => { setSel(null); setTool('select'); setPreview({ step: 0, animate: false, n: 0 }) }
  const goStep = delta => setPreview(pv => {
    if (!pv) return pv
    const step = Math.min(steps, Math.max(0, pv.step + delta))
    return step === pv.step ? pv : { step, animate: delta > 0, n: pv.n + 1 }
  })
  const replay = () => {
    setPreview(pv => ({ ...pv, step: 0, animate: false, n: pv.n + 1 }))
    setTimeout(() => goStep(1), 250)
  }

  // ---------- Keys
  const onKeyDown = ev => {
    // Nothing here reaches the editor's own shortcuts (Delete, Ctrl+Z, …)
    ev.stopPropagation()
    const typing = ev.target.closest?.('input, textarea, select')
    const mod = ev.metaKey || ev.ctrlKey, k = ev.key.toLowerCase()
    if (mod && (k === 'z' || k === 'y')) {
      if (typing || preview) return
      ev.preventDefault()
      if (k === 'y' || ev.shiftKey) redo(); else undo()
      return
    }
    if (typing || mod || ev.altKey) return
    if (preview) {
      if (ev.key === 'ArrowRight' || ev.key === ' ' || ev.key === 'PageDown') { ev.preventDefault(); goStep(1) }
      else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); goStep(-1) }
      else if (ev.key === 'Escape') setPreview(null)
      return
    }
    if ((ev.key === 'Delete' || ev.key === 'Backspace') && sel) { ev.preventDefault(); deleteSelected(); return }
    if (ev.key === 'Escape') { setSel(null); setTool('select'); return }
    if (k === 'v') { pickTool('select'); return }
    const pick = FEYNMAN_TOOLS.find(x => FEYNMAN_TYPES[x].key === k)
    if (pick) pickTool(pick)
  }

  // ---------- Saving
  const result = () => ({ ...diagram, captions: Object.fromEntries(Object.entries(diagram.captions).filter(([, v]) => v && v.trim())), ...settings })
  const tikz = useMemo(() => feynmanTikz({ ...diagram, ...settings }), [diagram, settings])
  const save = () => onSave(result())
  const cancel = () => {
    if (JSON.stringify({ diagram, settings }) !== startJson.current && !confirm(t('diagrams.common.discardDiagram'))) return
    onClose()
  }
  const copyTikz = async () => {
    try { await navigator.clipboard.writeText(tikz); setCopied(true); setTimeout(() => setCopied(false), 1500) }
    catch (err) { alert(t('diagrams.common.copyFailed', { message: err.message })) }
  }

  const rail = useMemo(() => Object.fromEntries(FEYNMAN_TOOLS.map(k => [k, miniLine(k)])), [])
  const selected = findPart(diagram, sel)
  const hint = preview
    ? t('diagrams.feynman.previewHint')
    : tool === 'select'
      ? (sel ? t('diagrams.feynman.hint.selected') : t('diagrams.feynman.hint.select'))
      : t('diagrams.feynman.hint.draw', { name: lowerName(t(`diagrams.feynman.line.${tool}`)) })

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <style>{FEYNMAN_CSS}</style>
      <div ref={dialogRef} role="dialog" aria-label={t('diagrams.feynman.title')} tabIndex={-1} onKeyDown={onKeyDown}
        style={{ background: 'var(--bg-card, #1e1e2e)', borderRadius: 12, width: 'min(1320px, 96vw)', height: 'min(860px, 94vh)', display: 'flex', flexDirection: 'column', border: '1px solid var(--border, #333)', overflow: 'hidden', outline: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 16px', borderBottom: '1px solid var(--border, #333)', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary, #fff)' }}>{t('diagrams.feynman.title')}</span>
          <span role="status" style={{ ...smallLabel, fontSize: 12, flex: '1 1 260px', minWidth: 0 }}>{hint}</span>
          <div style={row}>
            <select aria-label={t('diagrams.common.startFromTemplate')} value="" disabled={!!preview} onChange={e => loadTemplate(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
              <option value="" disabled>{t('diagrams.common.startFrom')}</option>
              {FEYNMAN_TEMPLATES.map(tp => <option key={tp.key} value={tp.key}>{t(`diagrams.feynman.templates.${tp.key}`)}</option>)}
            </select>
            <button className="btn btn-secondary" style={smallButton} disabled={!!preview || !past.current.length} onClick={undo} title={t('diagrams.common.undoKeys', { keys: 'Ctrl+Z' })}>{t('common.undo')}</button>
            <button className="btn btn-secondary" style={smallButton} disabled={!!preview || !future.current.length} onClick={redo} title={t('diagrams.common.redoKeys', { keys: 'Ctrl+Shift+Z' })}>{t('common.redo')}</button>
            <button className="btn btn-secondary" style={smallButton} disabled={!!preview} onClick={() => transform(mirrorDiagram)} title={t('diagrams.feynman.mirrorTitle')}>{t('diagrams.feynman.mirror')}</button>
            <button className="btn btn-secondary" style={smallButton} disabled={!!preview} onClick={() => transform(rotateDiagram)} title={t('diagrams.feynman.rotateTitle')}>{t('diagrams.feynman.rotate')}</button>
            <button className="btn btn-secondary" style={smallButton} disabled={!!preview} onClick={() => setView(fitView(diagram))} title={t('diagrams.feynman.fitTitle')}>{t('diagrams.common.fit')}</button>
            {preview
              ? <button className="btn btn-primary" style={smallButton} onClick={() => setPreview(null)}>{t('diagrams.common.backToEditing')}</button>
              : <button className="btn btn-primary" style={smallButton} onClick={startPreview} disabled={!diagram.edges.length}>{t('diagrams.common.previewBuild')}</button>}
          </div>
          <a href="/#docs/tutorials/feynman-diagrams" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: 'var(--text-muted, #888)' }}>{t('diagrams.common.howToUse')}</a>
          <button onClick={cancel} aria-label={t('common.close')} style={iconButton}><X size={18} /></button>
        </div>

        <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          {/* Line styles */}
          <div role="toolbar" aria-label={t('diagrams.feynman.lineStyles')} style={{ width: 140, flex: 'none', borderRight: '1px solid var(--border, #333)', padding: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, alignContent: 'start', overflowY: 'auto', opacity: preview ? 0.4 : 1, pointerEvents: preview ? 'none' : undefined }}>
            <button type="button" aria-pressed={tool === 'select'} onClick={() => pickTool('select')} title={t('diagrams.circuit.selectTitle', { keys: 'V' })}
              style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 8, padding: '7px 9px', borderRadius: 6, fontSize: 12, cursor: 'pointer', color: 'var(--text-primary, #fff)', border: `1px solid ${tool === 'select' ? 'var(--accent, #6366f1)' : 'transparent'}`, background: tool === 'select' ? 'rgba(99,102,241,0.18)' : 'none' }}>
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 1.5v11.2l3-2.9 2 4.6 2-.9-2-4.5h4.1z" fill="currentColor" /></svg>
              {t('diagrams.circuit.select')} <span style={{ ...smallLabel, fontSize: 10 }}>V</span>
            </button>
            {FEYNMAN_TOOLS.map(k => {
              const type = FEYNMAN_TYPES[k], name = t(`diagrams.feynman.line.${k}`)
              return (
                <button key={k} type="button" aria-pressed={tool === k} onClick={() => pickTool(k)} title={t('diagrams.feynman.toolTitle', { name, usual: t(`diagrams.feynman.usual.${k}`) }) + (type.key ? ` (${type.key.toUpperCase()})` : '')}
                  style={{ display: 'grid', justifyItems: 'center', alignContent: 'start', gap: 3, padding: '7px 2px 6px', borderRadius: 6, fontSize: 10.5, lineHeight: 1.2, cursor: 'pointer', color: 'var(--text-primary, #fff)', textAlign: 'center', border: `1px solid ${tool === k ? 'var(--accent, #6366f1)' : 'transparent'}`, background: tool === k ? 'rgba(99,102,241,0.18)' : 'none' }}>
                  <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: rail[k] }} />
                  {name}
                </button>
              )
            })}
          </div>

          {/* The diagram */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', padding: 14, gap: 10 }}>
            <div style={{ flex: 1, minHeight: 0, position: 'relative', borderRadius: 6, overflow: 'hidden', background: slideBg, boxShadow: '0 0 0 1px var(--border, #333)' }}>
              {preview
                ? <div ref={previewRef} style={{ position: 'absolute', inset: '6%' }} dangerouslySetInnerHTML={{ __html: previewSvg }} />
                : <svg ref={svgRef} viewBox={`${view.x0 * UNIT} ${-(view.y0 + view.h) * UNIT} ${view.w * UNIT} ${view.h * UNIT}`} preserveAspectRatio="xMidYMid meet"
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', touchAction: 'none', userSelect: 'none', cursor: tool === 'select' ? 'default' : 'crosshair' }}
                    onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerCancel}
                    dangerouslySetInnerHTML={{ __html: markup }} />}
            </div>
            {preview && (
              <div style={{ ...row, fontSize: 12.5, color: 'var(--text-secondary, #ccc)' }}>
                <button className="btn btn-secondary" style={smallButton} onClick={() => goStep(-1)} disabled={preview.step <= 0} aria-label={t('diagrams.common.previousStep')}>◀</button>
                <span style={{ minWidth: 92, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>{t('diagrams.common.stepOf', { n: preview.step, total: steps })}</span>
                <button className="btn btn-secondary" style={smallButton} onClick={() => goStep(1)} disabled={preview.step >= steps} aria-label={t('diagrams.common.nextStep')}>▶</button>
                <button className="btn btn-secondary" style={smallButton} onClick={replay}>{t('diagrams.common.replay')}</button>
                {!steps && <span style={smallLabel}>{t('diagrams.feynman.noSteps')}</span>}
              </div>
            )}
            {showTikz && (
              <pre style={{ margin: 0, maxHeight: 200, overflow: 'auto', padding: '10px 12px', borderRadius: 6, background: 'var(--bg-hover, #252530)', border: '1px solid var(--border, #333)', fontSize: 11.5, lineHeight: 1.55, color: 'var(--text-primary, #fff)', fontFamily: "'Fira Code','JetBrains Mono',monospace" }}>{tikz}</pre>
            )}
          </div>

          {/* What's selected, or the diagram */}
          <div style={{ width: 280, flex: 'none', borderLeft: '1px solid var(--border, #333)', overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 18, fontSize: 12, color: 'var(--text-secondary, #ccc)' }}>
            {selected && sel.kind === 'e' && (
              <LinePanel e={selected} ink={ink} steps={steps} editSelected={editSelected} onDelete={deleteSelected} />
            )}
            {selected && sel.kind === 'v' && (
              <VertexPanel v={selected} diagram={diagram} ink={ink} steps={steps} lastLine={lastLine} editSelected={editSelected} edit={edit}
                onDelete={deleteSelected} onSelect={setSel} />
            )}
            {!selected && (
              <DiagramPanel diagram={diagram} settings={settings} setSettings={setSettings} warn={warn} steps={steps} edit={edit} preview={preview} />
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderTop: '1px solid var(--border, #333)' }}>
          <button className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => setShowTikz(v => !v)} aria-pressed={showTikz}>{showTikz ? t('diagrams.common.hideTikz') : t('diagrams.common.showTikz')}</button>
          <button className="btn btn-secondary" style={{ fontSize: 12 }} onClick={copyTikz} disabled={!diagram.vertices.length}>{copied ? t('common.copied') : t('diagrams.feynman.copyTikz')}</button>
          <span style={{ flex: 1 }} />
          <button className="btn btn-secondary" style={{ fontSize: 12 }} onClick={cancel}>{t('common.cancel')}</button>
          <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={save} disabled={!diagram.edges.length}>{isNew ? t('common.insert') : t('common.save')}</button>
        </div>
      </div>
    </div>
  )
}

function LinePanel({ e, ink, editSelected, onDelete }) {
  const t = useT()
  const type = FEYNMAN_TYPES[e.particle]
  const loop = e.from === e.to
  return (
    <>
      <section style={section}>
        <div style={sectionTitle}>{t('diagrams.feynman.lineTitle')}</div>
        <label style={{ display: 'grid', gap: 4 }}>
          <span>{t('diagrams.common.style')}</span>
          <select value={e.particle} onChange={ev => editSelected(o => { o.particle = ev.target.value })} style={inputStyle}>
            {FEYNMAN_TOOLS.map(k => <option key={k} value={k}>{t(`diagrams.feynman.line.${k}`)}</option>)}
          </select>
        </label>
        {!loop && (
          <div style={row}>
            <button className="btn btn-secondary" style={smallButton} onClick={() => editSelected(o => reverseLine(o))} title={t('diagrams.feynman.swapEnds')}>{t('diagrams.common.reverse')}</button>
            <button className="btn btn-secondary" style={smallButton} disabled={Math.abs(e.bend || 0) < 0.02} onClick={() => editSelected(o => { o.bend = 0 })}>{t('diagrams.feynman.straighten')}</button>
          </div>
        )}
      </section>
      <section style={section}>
        <label style={{ display: 'grid', gap: 4 }}>
          <span>{t('diagrams.common.label')}</span>
          <input value={e.label} placeholder={t('diagrams.feynman.labelPlaceholder')} spellCheck={false} onChange={ev => editSelected(o => { o.label = ev.target.value }, 'label:' + e.id)} style={texInput} />
        </label>
        <Chips items={type.chips} onPick={tex => editSelected(o => { o.label = tex })} />
        <div style={row}><button className="btn btn-secondary" style={smallButton} disabled={!e.label} onClick={() => editSelected(o => { o.labelSide = -(o.labelSide || 1) })}>{t('diagrams.feynman.moveLabel')}</button></div>
      </section>
      <section style={section}>
        <label style={{ display: 'grid', gap: 4 }}>
          <span>{t('diagrams.feynman.momentum')}</span>
          <input value={e.momentum} placeholder="p, k, q, p_1 + k" spellCheck={false} onChange={ev => editSelected(o => { o.momentum = ev.target.value }, 'momentum:' + e.id)} style={texInput} />
        </label>
        <Chips items={['p', 'k', 'q', 'p_1', 'p_2', "p'"]} onPick={tex => editSelected(o => { o.momentum = tex })} />
        <div style={row}>
          <button className="btn btn-secondary" style={smallButton} disabled={!e.momentum} onClick={() => editSelected(o => { o.momentumSide = -(o.momentumSide || -1) })}>{t('diagrams.feynman.otherSide')}</button>
          <button className="btn btn-secondary" style={smallButton} disabled={!e.momentum} onClick={() => editSelected(o => { o.momentumReverse = !o.momentumReverse })}>{t('diagrams.feynman.otherWay')}</button>
        </div>
      </section>
      <section style={section}>
        <div style={sectionTitle}>{t('common.color')}</div>
        <Swatches value={e.color} ink={ink} onChange={c => editSelected(o => { o.color = c })} />
      </section>
      <section style={section}>
        <div style={sectionTitle}>{t('diagrams.common.appears')}</div>
        <Stepper label={t('diagrams.common.step')} value={e.step || 0} onChange={n => editSelected(o => { o.step = n })} />
      </section>
      <div><button className="btn btn-secondary" style={{ ...smallButton, color: '#e5484d' }} onClick={onDelete}>{t('diagrams.feynman.deleteLine')}</button></div>
    </>
  )
}

function VertexPanel({ v, diagram, ink, steps, lastLine, editSelected, edit, onDelete, onSelect }) {
  const t = useT()
  const deg = degrees(diagram)[v.id] || 0
  const auto = vertexStep({ ...diagram }, { ...v, step: null })
  return (
    <>
      <section style={section}>
        <div style={sectionTitle}>{t('diagrams.circuit.vertex')}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 4 }}>
          {VERTEX_KINDS.map(([k]) => (
            <button key={k} type="button" aria-pressed={(v.kind || 'auto') === k} title={k === 'auto' ? t('diagrams.feynman.autoDot') : t(`diagrams.feynman.vertexKind.${k}`)}
              onClick={() => editSelected(o => { o.kind = k })}
              style={{ display: 'grid', justifyItems: 'center', gap: 2, padding: '5px 2px 4px', fontSize: 10.5, borderRadius: 6, cursor: 'pointer', color: 'var(--text-primary, #fff)', border: `1px solid ${(v.kind || 'auto') === k ? 'var(--accent, #6366f1)' : 'var(--border, #333)'}`, background: (v.kind || 'auto') === k ? 'rgba(99,102,241,0.18)' : 'var(--bg-hover, #252530)' }}>
              <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: kindIcon(k) }} />{t(`diagrams.feynman.vertexKind.${k}`)}
            </button>
          ))}
        </div>
        <span style={smallLabel}>{deg === 1 ? t('diagrams.feynman.externalLeg') : t('diagrams.feynman.endsMeet', { count: deg })} {t('diagrams.circuit.at', { x: Math.round(v.x * 100) / 100, y: Math.round(v.y * 100) / 100 })}</span>
      </section>
      <section style={section}>
        <label style={{ display: 'grid', gap: 4 }}>
          <span>{t('diagrams.common.label')}</span>
          <input value={v.label} placeholder={t('diagrams.common.texLike', { example: '\\mu^+' })} spellCheck={false} onChange={ev => editSelected(o => { o.label = ev.target.value }, 'vlabel:' + v.id)} style={texInput} />
        </label>
        <label style={{ display: 'grid', gap: 4 }}>
          <span>{t('diagrams.circuit.labelPosition')}</span>
          <select value={v.labelAt || 'auto'} onChange={ev => editSelected(o => { o.labelAt = ev.target.value })} style={inputStyle}>
            <option value="auto">{t('diagrams.feynman.awayFromLines')}</option>
            <option value="above">{t('diagrams.circuit.above')}</option>
            <option value="below">{t('diagrams.circuit.below')}</option>
            <option value="left">{t('common.left')}</option>
            <option value="right">{t('common.right')}</option>
          </select>
        </label>
      </section>
      <section style={section}>
        <div style={sectionTitle}>{t('common.color')}</div>
        <Swatches value={v.color} ink={ink} onChange={c => editSelected(o => { o.color = c })} />
      </section>
      <section style={section}>
        <label style={{ display: 'grid', gap: 4 }}>
          <span>{t('diagrams.common.appears')}</span>
          <select value={v.step == null ? 'auto' : String(v.step)} onChange={ev => editSelected(o => { o.step = ev.target.value === 'auto' ? null : Number(ev.target.value) })} style={inputStyle}>
            <option value="auto">{t('diagrams.feynman.withFirstLine', { step: lowerName(stepName(t, auto)) })}</option>
            {Array.from({ length: steps + 2 }, (_, i) => <option key={i} value={String(i)}>{stepName(t, i)}</option>)}
          </select>
        </label>
      </section>
      <div style={row}>
        <button className="btn btn-secondary" style={smallButton} title={t('diagrams.feynman.loopTitle', { name: lowerName(t(`diagrams.feynman.line.${lastLine}`)) })}
          onClick={() => { const id = edit(d => addLine(d, v.id, v.id, lastLine).id); onSelect({ kind: 'e', id }) }}>{t('diagrams.feynman.addLoop')}</button>
        <button className="btn btn-secondary" style={{ ...smallButton, color: '#e5484d' }} onClick={onDelete}>{t('diagrams.circuit.deleteVertex')}</button>
      </div>
    </>
  )
}

function DiagramPanel({ diagram, settings, setSettings, warn, steps, edit, preview }) {
  const t = useT()
  const counts = {}
  for (const e of diagram.edges) counts[e.step || 0] = (counts[e.step || 0] || 0) + 1
  return (
    <>
      <section style={section}>
        <div style={sectionTitle}>{t('diagrams.optics.diagram')}</div>
        <span style={smallLabel}>{t('diagrams.feynman.vertexCount', { count: diagram.vertices.length })}, {t('diagrams.feynman.lineCount', { count: diagram.edges.length })}{steps ? t('diagrams.circuit.builtIn', { count: steps }) : ''}.</span>
        {diagram.edges.length > 0 && (
          <div role="status" style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: '8px 10px', borderRadius: 6, border: `1px solid ${warn.length ? 'rgba(245,165,36,0.6)' : 'var(--border, #333)'}`, background: 'var(--bg-hover, #252530)' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', marginTop: 4, flex: 'none', background: warn.length ? '#f5a524' : '#22c55e' }} />
            <span>{warn.length
              ? t('diagrams.feynman.flowWarn', { count: warn.length })
              : t('diagrams.feynman.flowOk')}</span>
          </div>
        )}
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {t('diagrams.common.lineColor')}
          <input type="color" value={settings.color} onChange={e => setSettings(s => ({ ...s, color: e.target.value }))}
            style={{ width: 28, height: 22, border: '1px solid var(--border, #333)', borderRadius: 4, cursor: 'pointer', padding: 0, background: 'none' }} />
        </label>
      </section>
      <section style={section}>
        <div style={sectionTitle}>{t('diagrams.circuit.buildSteps')}</div>
        {steps > 0
          ? Array.from({ length: steps }, (_, i) => i + 1).map(n => (
            <div key={n} style={{ display: 'grid', gridTemplateColumns: '20px minmax(0, 1fr)', gap: 6, alignItems: 'center' }}>
              <b style={{ textAlign: 'center', fontVariantNumeric: 'tabular-nums', color: preview?.step === n ? 'var(--accent, #6366f1)' : 'var(--text-muted, #888)' }}>{n}</b>
              <input value={diagram.captions[n] || ''} aria-label={t('diagrams.common.captionFor', { n })} placeholder={t('diagrams.feynman.captionLines', { count: counts[n] || 0 })}
                onChange={e => edit(d => { d.captions[n] = e.target.value }, 'caption:' + n)}
                style={{ ...inputStyle, borderColor: preview?.step === n ? 'var(--accent, #6366f1)' : undefined }} />
            </div>
          ))
          : <span style={smallLabel}>{t('diagrams.feynman.noStepsPanel')}</span>}
        <div style={row}>
          <button className="btn btn-secondary" style={smallButton} disabled={!diagram.edges.length} onClick={() => edit(stepsByTime)} title={t('diagrams.feynman.byTimeTitle')}>{t('diagrams.feynman.byTime')}</button>
          <button className="btn btn-secondary" style={smallButton} disabled={!steps} onClick={() => edit(d => { for (const e of d.edges) e.step = 0; for (const v of d.vertices) v.step = null })}>{t('diagrams.common.clearSteps')}</button>
        </div>
        {steps > 0 && (
          <>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {t('diagrams.common.firstStepAt')}
              <input type="number" min={1} max={1000} value={settings.stepStart}
                onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) setSettings(s => ({ ...s, stepStart: n })) }}
                style={{ ...inputStyle, width: 60 }} />
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={settings.dimPast} onChange={e => setSettings(s => ({ ...s, dimPast: e.target.checked }))} style={{ accentColor: 'var(--accent)' }} />
              {t('diagrams.circuit.fadeEarlier')}
            </label>
          </>
        )}
      </section>
    </>
  )
}
