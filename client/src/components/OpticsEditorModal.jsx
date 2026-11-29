// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The ray diagram editor. On the left, the parts and the light to add; in
// the middle, the diagram on the slide's color, where anything can be
// dragged (lenses and mirrors along the axis), a lens's or mirror's focal
// point changes its focal length, glass turns by its handle and a beam or
// laser is aimed by its dot; on the right, what the light does (the image,
// the lens equation worked through, Snell's law) and the selected part's or
// the diagram's settings, its steps and captions, and TikZ.

import { useState, useRef, useMemo, useEffect, useLayoutEffect } from 'react'
import DiagramEditorFrame, { ui, Segmented, PanelTabs } from './DiagramEditorFrame'
import * as O from '../utils/opticsTrace'
import {
  OPTICS_TEMPLATES, PART_KINDS, SOURCE_KINDS, KIND_NAME, AXIAL, newId, sig3, texHtml,
  opticsModel, opticsFromTemplate, opticsSvg, opticsReadout, opticsTikz, opticsAnalysis, opticsView,
} from '../utils/opticsDiagram'
import { DIAGRAM_CSS, applyDiagramStep } from '../utils/diagramCore'
import { safeSvg } from '../utils/safeHtml'

const ACCENT = '#818cf8'
const clone = o => JSON.parse(JSON.stringify(o))
const { add, sub, mul, dot, len, angOf, frame } = O

const I = body => `<svg viewBox="0 0 30 24" width="30" height="22" aria-hidden="true">${body}</svg>`
const ICONS = {
  lens: I('<path d="M15 2v20M15 2l-3 3.5M15 2l3 3.5M15 22l-3-3.5M15 22l3-3.5" stroke="currentColor" stroke-width="1.6" fill="none"/>'),
  dlens: I('<path d="M15 2v20M12 1.5l3 3.5 3-3.5M12 22.5l3-3.5 3 3.5" stroke="currentColor" stroke-width="1.6" fill="none"/>'),
  concave: I('<path d="M13 2q6 10 0 20" stroke="currentColor" stroke-width="2" fill="none"/>'),
  convex: I('<path d="M18 2q-6 10 0 20" stroke="currentColor" stroke-width="2" fill="none"/>'),
  flatmirror: I('<path d="M8 20L22 4M10 22l-2-3M14 17.5l-2-3M18 13l-2-3" stroke="currentColor" stroke-width="1.6" fill="none"/>'),
  block: I('<rect x="9" y="3" width="12" height="18" rx="1" fill="#7dd3fc" fill-opacity=".25" stroke="#7dd3fc"/>'),
  prism: I('<path d="M15 3L25 21H5Z" fill="#7dd3fc" fill-opacity=".25" stroke="#7dd3fc"/>'),
  semicircle: I('<path d="M11 3a9 9 0 0 1 0 18Z" fill="#7dd3fc" fill-opacity=".25" stroke="#7dd3fc"/>'),
  glasslens: I('<path d="M15 2q6 10 0 20q-6-10 0-20Z" fill="#7dd3fc" fill-opacity=".25" stroke="#7dd3fc"/>'),
  interface: I('<rect x="3" y="12" width="24" height="10" fill="#7dd3fc" fill-opacity=".25"/><path d="M3 12h24" stroke="#7dd3fc" stroke-width="1.5"/>'),
  stop: I('<path d="M15 2v7M15 15v7" stroke="currentColor" stroke-width="3.5"/>'),
  screen: I('<path d="M15 2v20" stroke="currentColor" stroke-width="4" stroke-opacity=".7"/>'),
  object: I('<path d="M15 21V6M11 9.5l4-5 4 5" stroke="currentColor" stroke-width="2" fill="none"/>'),
  point: I('<circle cx="9" cy="12" r="2.5" fill="currentColor"/><path d="M12 12h12M12 10l11-5M12 14l11 5" stroke="currentColor" stroke-opacity=".6"/>'),
  beam: I('<path d="M3 6h22M3 12h22M3 18h22" stroke="#fbbf24" stroke-width="1.6"/>'),
  laser: I('<rect x="2" y="9" width="9" height="6" rx="1" fill="currentColor"/><path d="M11 12h15" stroke="#ef4444" stroke-width="2"/>'),
}
const HANDLE_HINT = {
  F: 'Drag the focal point to change the focal length. Drag it past the lens or mirror to switch between converging and diverging.',
  C: 'Drag the center of curvature to change the radius.',
  rot: 'Drag to turn it, in steps of 5°. Hold Shift to turn it freely.',
  aim: 'Drag to aim it, in steps of 1°. Hold Shift to aim it freely.',
  tip: 'Drag to change the object’s height.',
}
const DEFAULT_HINT = 'Add parts and light from the left. Drag anything to move it; select it to change it on the right.'

const segDist = (p, a, b) => { const e = sub(b, a), L2 = dot(e, e); const t = L2 ? Math.max(0, Math.min(1, dot(sub(p, a), e) / L2)) : 0; return len(sub(p, add(a, mul(e, t)))) }
function hitTest(m, p, tol) {
  // Light first, as it's small and sits in front
  for (const s of [...m.sources].reverse()) {
    const b = [s.x, s.y || 0]
    if (s.kind === 'object' && segDist(p, b, [s.x, (s.y || 0) + s.h]) < tol * 1.4) return s
    if ((s.kind === 'point' || s.kind === 'laser') && len(sub(p, b)) < tol * 2) return s
    if (s.kind === 'beam') { const n = O.perp(O.uvec(s.angle || 0)); if (segDist(p, add(b, mul(n, s.width / 2)), add(b, mul(n, -s.width / 2))) < tol * 1.4) return s }
    if (s.kind === 'laser') { const d = O.uvec(s.angle || 0); if (segDist(p, sub(b, mul(d, 1.5)), b) < tol * 1.5) return s }
  }
  for (const part of [...m.parts].reverse()) {
    const F = frame(part)
    if (part.kind === 'lens' || part.kind === 'stop' || part.kind === 'screen') { if (segDist(p, F.world(0, -part.aperture), F.world(0, part.aperture)) < tol * 1.3) return part }
    else if (part.kind === 'flatmirror') { if (segDist(p, F.world(0, -part.length / 2), F.world(0, part.length / 2)) < tol * 1.3) return part }
    else if (part.kind === 'mirror') { const l = F.local(p); if (Math.abs(l[1]) <= part.aperture + tol && Math.abs(l[0] - O.sag(part.R, Math.max(-part.aperture, Math.min(part.aperture, l[1])))) < tol * 1.4) return part }
    else if (part.kind === 'interface') { if (Math.abs(F.local(p)[0]) < tol * 1.2) return part }
    else if (O.REFRACTOR[part.kind] && O.insidePart(part, p)) return part
  }
  return null
}
const snapTo = (v, g, free) => (free ? v : Math.round(v / g) * g)
const fmtD = v => (v === Infinity || v === -Infinity ? '∞' : v == null ? '—' : sig3(v))

// A number field that commits what's typed once it reads as a number
function Num({ label, value, onChange, min, max, step = 'any', width }) {
  const [text, setText] = useState(value == null ? '' : String(+(+value).toFixed(3)))
  const focused = useRef(false)
  useEffect(() => { if (!focused.current) setText(value == null ? '' : String(+(+value).toFixed(3))) }, [value])
  return (
    <label style={{ display: 'grid', gap: 3, flex: width ? 'none' : '1 1 80px', width, minWidth: 0 }}>
      <span style={ui.smallLabel}>{label}</span>
      <input type="number" value={text} min={min} max={max} step={step} aria-label={label} style={ui.input}
        onFocus={() => { focused.current = true }} onBlur={() => { focused.current = false; setText(value == null ? '' : String(+(+value).toFixed(3))) }}
        onChange={e => { setText(e.target.value); const v = Number(e.target.value); if (e.target.value !== '' && Number.isFinite(v)) onChange(v) }} />
    </label>
  )
}
function Text({ label, value, onChange, placeholder }) {
  return (
    <label style={{ display: 'grid', gap: 3, flex: '1 1 80px', minWidth: 0 }}>
      <span style={ui.smallLabel}>{label}</span>
      <input value={value || ''} placeholder={placeholder} aria-label={label} style={ui.input} maxLength={40} onChange={e => onChange(e.target.value)} />
    </label>
  )
}
const Check = ({ checked, onChange, children }) => (
  <label style={ui.check}><input type="checkbox" checked={!!checked} onChange={e => onChange(e.target.checked)} style={{ accentColor: 'var(--accent)' }} /> {children}</label>
)
const Note = ({ children }) => <p style={{ ...ui.smallLabel, margin: 0, lineHeight: 1.45 }}>{children}</p>

export default function OpticsEditorModal({ initial, slideBg, isNew, onSave, onClose }) {
  const [d, setD] = useState(() => opticsModel(initial))
  const [sel, setSel] = useState(null)
  const [tab, setTab] = useState('light')
  const [preview, setPreview] = useState(null) // { step, animate, n }
  const [hint, setHint] = useState(null)
  const [beamer, setBeamer] = useState(false)
  const [copied, setCopied] = useState('')
  const [, force] = useState(0)
  const past = useRef([]), future = useRef([]), lastKey = useRef(null)
  const startJson = useRef(JSON.stringify(d))
  const dialogRef = useRef(null), canvasRef = useRef(null), previewRef = useRef(null)
  const drag = useRef(null)
  const [frozen, setFrozen] = useState(null)
  const dark = useMemo(() => !/^#?(?:[0-9a-f]{6})$/i.test(d.color) || (() => { const v = parseInt(d.color.replace('#', ''), 16); return 0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255) >= 128 })(), [d.color])

  useEffect(() => { dialogRef.current?.focus() }, [])

  // ---------- Changes and undo. A run of edits to one field is one undo step
  const edit = (fn, key = null) => {
    setD(prev => {
      const next = clone(prev)
      const out = fn(next)
      const m = out && out.parts ? out : next
      if (JSON.stringify(m) === JSON.stringify(prev)) return prev
      if (!key || key !== lastKey.current) { past.current.push(prev); future.current = [] }
      lastKey.current = key
      return m
    })
  }
  const undo = () => { if (!past.current.length) return; future.current.push(d); setD(past.current.pop()); lastKey.current = null }
  const redo = () => { if (!future.current.length) return; past.current.push(d); setD(future.current.pop()); lastKey.current = null }
  const find = id => d.parts.find(p => p.id === id) || d.sources.find(s => s.id === id)
  const it = sel ? find(sel) : null
  const change = (id, fields, key) => edit(m => { const x = m.parts.find(p => p.id === id) || m.sources.find(s => s.id === id); if (x) Object.assign(x, fields) }, key)
  const remove = id => { edit(m => { m.parts = m.parts.filter(p => p.id !== id); m.sources = m.sources.filter(s => s.id !== id) }); setSel(null) }

  const el = useMemo(() => ({ ...d, type: 'raydiagram', id: 'editor' }), [d])
  const an = opticsAnalysis(el).a
  const steps = an.maxStep
  const svg = useMemo(() => safeSvg(opticsSvg(el, { editor: { sel, accent: ACCENT }, view: frozen })), [el, sel, frozen])
  const previewSvg = useMemo(() => (preview ? opticsSvg(el, { deck: true }) : ''), [preview != null, el]) // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (preview && previewRef.current) applyDiagramStep(previewRef.current, preview.step, preview.animate, d.dimPast)
  }, [preview, previewSvg, d.dimPast])
  const goStep = delta => setPreview(pv => {
    if (!pv) return pv
    const step = Math.min(steps, Math.max(0, pv.step + delta))
    return step === pv.step ? pv : { step, animate: delta > 0, n: pv.n + 1 }
  })
  const readout = useMemo(() => opticsReadout(el), [el])

  // ---------- Adding parts and light where they're likely wanted
  const addPart = k => {
    const axial = d.parts.filter(p => AXIAL[p.kind])
    const x = axial.length ? Math.max(...axial.map(p => p.x)) + 15 : 0
    const id = newId(d, k === 'dlens' ? 'L' : k.slice(0, 1).toUpperCase())
    edit(m => { m.parts.push({ id, ...PART_KINDS[k].make(['block', 'prism', 'semicircle', 'interface', 'flatmirror'].includes(k) && axial.length ? x - 7 : x) }) })
    setSel(id); setTab('light')
  }
  const addSource = k => {
    const xs = d.parts.map(p => p.x)
    const x = xs.length ? Math.min(...xs) - (k === 'object' ? 25 : 12) : -20
    const id = newId(d, k === 'object' ? 'O' : k.slice(0, 1).toUpperCase())
    edit(m => { m.sources.push({ id, ...SOURCE_KINDS[k].make(x) }) })
    setSel(id); setTab('light')
  }

  // ---------- The canvas: select, drag, aim
  const toWorld = ev => {
    const s = canvasRef.current?.querySelector('svg')
    if (!s) return null
    const pt = s.createSVGPoint()
    pt.x = ev.clientX; pt.y = ev.clientY
    const ctm = s.getScreenCTM()
    const q = pt.matrixTransform(ctm.inverse())
    return { p: [q.x, -q.y], scale: ctm.a }
  }
  const onPointerDown = e => {
    if (e.button !== 0 || preview) return
    const w = toWorld(e)
    if (!w) return
    const h = e.target.closest?.('[data-h]')
    if (h && sel) drag.current = { kind: h.getAttribute('data-h'), id: sel, start: w.p, before: d, moved: false }
    else {
      const hit = hitTest(d, w.p, 8 / w.scale)
      setSel(hit ? hit.id : null)
      if (hit) { setTab('light'); drag.current = { kind: 'move', id: hit.id, start: w.p, orig: { x: hit.x, y: hit.y || 0 }, before: d, moved: false } }
    }
    if (drag.current) {
      // The frame holds still while dragging, so what's dragged stays under the pointer
      setFrozen(opticsView(el))
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    e.preventDefault()
  }
  const onPointerMove = e => {
    const w = toWorld(e)
    if (!w) return
    const dr = drag.current
    if (!dr) {
      if (preview) return
      const h = e.target.closest?.('[data-h]')
      const hit = h ? null : hitTest(d, w.p, 8 / w.scale)
      const hk = h?.getAttribute('data-h')
      e.currentTarget.style.cursor = h ? (hk === 'rot' || hk === 'aim' ? 'grab' : hk === 'tip' ? 'ns-resize' : 'ew-resize') : hit ? 'move' : 'default'
      setHint(h ? HANDLE_HINT[hk] : hit ? `Drag to move the ${KIND_NAME[hit.kind].toLowerCase()}${AXIAL[hit.kind] ? ' along the axis (Shift: off it)' : ''}. Click to select it.` : null)
      return
    }
    if (!dr.moved && len(sub(w.p, dr.start)) * w.scale < 3) return
    dr.moved = true
    const free = e.altKey, p = w.p
    setD(prev => {
      const m = clone(prev), x = m.parts.find(q => q.id === dr.id) || m.sources.find(q => q.id === dr.id)
      if (!x) return prev
      if (dr.kind === 'move') {
        x.x = snapTo(dr.orig.x + p[0] - dr.start[0], 0.5, free)
        if (!(AXIAL[x.kind] || x.kind === 'object') || e.shiftKey) x.y = snapTo(dr.orig.y + p[1] - dr.start[1], 0.5, free)
      } else if (dr.kind === 'tip') {
        const v = snapTo(p[1] - (x.y || 0), 0.1, free)
        x.h = Math.abs(v) < 0.2 ? 0.2 * (Math.sign(v) || 1) : v
      } else if (dr.kind === 'F' || dr.kind === 'C') {
        const F = frame(x)
        let dd = -F.local([snapTo(p[0], 0.5, free), 0])[0]
        if (Math.abs(dd) < 0.5) dd = 0.5 * (Math.sign(dd) || 1)
        if (x.kind === 'lens') x.f = dd
        else x.R = dr.kind === 'C' ? dd : 2 * dd
      } else if (dr.kind === 'rot') {
        x.rot = snapTo(angOf(sub(p, [x.x, x.y || 0])) - 90, 5, e.shiftKey)
      } else if (dr.kind === 'aim') {
        x.angle = snapTo(angOf(sub(p, [x.x, x.y || 0])), 1, e.shiftKey)
      }
      return m
    })
  }
  const endDrag = () => {
    const dr = drag.current
    drag.current = null
    setFrozen(null)
    if (dr?.moved && JSON.stringify(dr.before) !== JSON.stringify(d)) { past.current.push(dr.before); future.current = []; lastKey.current = null; force(n => n + 1) }
  }

  const onKeyDown = ev => {
    const typing = ev.target.closest?.('input, textarea, select')
    const mod = ev.ctrlKey || ev.metaKey
    if (mod && !typing && ev.key.toLowerCase() === 'z') { ev.preventDefault(); ev.shiftKey ? redo() : undo(); return }
    if (typing || mod || ev.altKey) return
    if (preview) {
      if (ev.key === 'ArrowRight' || ev.key === ' ' || ev.key === 'PageDown') { ev.preventDefault(); goStep(1) }
      else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); goStep(-1) }
      else if (ev.key === 'Escape') setPreview(null)
      return
    }
    if ((ev.key === 'Delete' || ev.key === 'Backspace') && sel) { ev.preventDefault(); remove(sel) }
    else if (ev.key === 'Escape' && sel) setSel(null)
  }

  const save = () => onSave(opticsModel(d))
  const cancel = () => {
    if (JSON.stringify(d) !== startJson.current && !confirm('Discard your changes to this diagram?')) return
    onClose()
  }
  const loadTemplate = key => {
    if (JSON.stringify(d) !== startJson.current && !confirm('Replace this diagram with the template?')) return
    const t = opticsFromTemplate(key, { dark })
    edit(() => opticsModel({ ...t, stepStart: d.stepStart }))
    setSel(null); setPreview(null)
  }
  const copy = async (text, what) => {
    try { await navigator.clipboard.writeText(text); setCopied(what); setTimeout(() => setCopied(''), 1500) }
    catch (e) { alert('Couldn’t copy: ' + e.message) }
  }

  // ---------- The side panel
  const glassSelect = x => (
    <label style={{ display: 'grid', gap: 3, flex: '1 1 140px', minWidth: 0 }}>
      <span style={ui.smallLabel}>Material</span>
      <select value={typeof x.glass === 'number' ? 'custom' : x.glass} style={ui.input} aria-label="Material"
        onChange={e => change(x.id, { glass: e.target.value === 'custom' ? 1.5 : e.target.value })}>
        {Object.entries(O.GLASSES).map(([k, g]) => <option key={k} value={k}>{g.name} (n = {O.indexOf(k).toFixed(3)})</option>)}
        <option value="custom">Other index</option>
      </select>
    </label>
  )
  // Called as a function, not a component, so its fields keep focus while typing
  function partPanel(x) {
    const set = (fields, key) => change(x.id, fields, key ? x.id + key : null)
    const row = children => <div style={{ ...ui.row, alignItems: 'end' }}>{children}</div>
    if (x.kind === 'lens') return <>
      <Segmented label="Kind" value={x.f > 0 ? 'c' : 'd'} onChange={v => set({ f: Math.abs(x.f) * (v === 'c' ? 1 : -1) })} options={[['c', 'Converging'], ['d', 'Diverging']]} />
      {row(<><Num label="Focal length f" value={x.f} onChange={v => set({ f: Math.abs(v) < 0.2 ? 0.2 * (Math.sign(v) || 1) : v }, 'f')} /><Num label="Half-height" value={x.aperture} min={0.2} onChange={v => set({ aperture: Math.max(0.2, v) }, 'a')} /></>)}
      {row(<Text label="Label" value={x.label} onChange={v => set({ label: v }, 'label')} />)}
      <Segmented label="Look" value={x.look} onChange={v => set({ look: v })} options={[['symbol', 'Symbol'], ['shape', 'Lens shape']]} />
      <Check checked={x.marks !== false} onChange={v => set({ marks: v })}>Mark F, F′, 2F and 2F′</Check>
      <Note>Drag the F dot to change the focal length. Past the lens, it becomes diverging.</Note>
    </>
    if (x.kind === 'mirror') return <>
      <Segmented label="Kind" value={x.R > 0 ? 'cc' : 'cv'} onChange={v => set({ R: Math.abs(x.R) * (v === 'cc' ? 1 : -1) })} options={[['cc', 'Concave'], ['cv', 'Convex']]} />
      {row(<><Num label="Radius R" value={x.R} onChange={v => set({ R: Math.abs(v) < 0.5 ? 0.5 * (Math.sign(v) || 1) : v }, 'R')} /><div style={{ flex: '1 1 80px' }}><span style={ui.smallLabel}>f = R/2</span><div style={{ padding: '5px 0' }}>{sig3(x.R / 2)}</div></div></>)}
      {row(<><Num label="Half-height" value={x.aperture} min={0.2} onChange={v => set({ aperture: Math.max(0.2, v) }, 'a')} /><Num label="Central hole" value={x.hole || 0} min={0} onChange={v => set({ hole: Math.max(0, v) }, 'hole')} /></>)}
      {row(<Text label="Label" value={x.label} onChange={v => set({ label: v }, 'label')} />)}
      <Segmented label="Facing" value={Math.abs((((x.rot || 0) % 360) + 360) % 360 - 180) < 1 ? 'r' : 'l'} onChange={v => set({ rot: v === 'r' ? 180 : 0 })} options={[['l', 'Faces left'], ['r', 'Faces right']]} />
      <Check checked={x.exact} onChange={v => set({ exact: v })}>Exact sphere, to show spherical aberration</Check>
      <Check checked={x.marks !== false} onChange={v => set({ marks: v })}>Mark F and C</Check>
    </>
    if (x.kind === 'flatmirror') return row(<><Num label="Length" value={x.length} onChange={v => set({ length: Math.max(0.1, v) }, 'len')} /><Num label="Angle" value={x.rot} onChange={v => set({ rot: v }, 'rot')} /></>)
    if (O.REFRACTOR[x.kind]) {
      const n = O.indexOf(x.glass)
      return <>
        {x.kind === 'block' && row(<><Num label="Width" value={x.w} onChange={v => set({ w: Math.max(0.1, v) }, 'w')} /><Num label="Height" value={x.h} onChange={v => set({ h: Math.max(0.1, v) }, 'h')} /></>)}
        {x.kind === 'prism' && row(<><Num label="Base" value={x.size} onChange={v => set({ size: Math.max(0.1, v) }, 'size')} /><Num label="Apex angle" value={x.apex} min={1} max={179} onChange={v => set({ apex: Math.max(1, Math.min(179, v)) }, 'apex')} /></>)}
        {x.kind === 'semicircle' && row(<Num label="Radius" value={x.r} onChange={v => set({ r: Math.max(0.1, v) }, 'r')} />)}
        {x.kind === 'glasslens' && <>
          {row(<><Num label="R₁" value={x.R1} onChange={v => set({ R1: v }, 'R1')} /><Num label="R₂" value={x.R2} onChange={v => set({ R2: v }, 'R2')} /></>)}
          {row(<><Num label="Thickness" value={x.t} onChange={v => set({ t: Math.max(0, v) }, 't')} /><Num label="Diameter" value={x.d} onChange={v => set({ d: Math.max(0.1, v) }, 'd')} /></>)}
          <Note>Lensmaker’s equation: f = {sig3(1 / ((n - 1) * (1 / x.R1 - 1 / x.R2 + (n - 1) * x.t / (n * x.R1 * x.R2))))} {d.unit}.</Note>
        </>}
        {row(<>{glassSelect(x)}{typeof x.glass === 'number' && <Num label="n" value={x.glass} min={1} width={70} onChange={v => set({ glass: Math.max(1, v) }, 'n')} />}</>)}
        {row(<Num label={x.kind === 'interface' ? 'Angle of the boundary' : 'Angle'} value={x.rot} onChange={v => set({ rot: v }, 'rot')} />)}
        {x.kind === 'interface' && <Note>The material fills everything on the far side of the line.</Note>}
      </>
    }
    if (x.kind === 'stop') return row(<><Num label="Half-height" value={x.aperture} onChange={v => set({ aperture: Math.max(0.1, v) }, 'a')} /><Num label="Opening" value={x.opening} onChange={v => set({ opening: Math.max(0, v) }, 'o')} /></>)
    if (x.kind === 'screen') return row(<Num label="Half-height" value={x.aperture} onChange={v => set({ aperture: Math.max(0.1, v) }, 'a')} />)
    if (x.kind === 'object') {
      const target = d.parts.find(p => p.id === x.target) || O.firstIdeal(d, [x.x, x.h])
      const kinds = target ? O.PRINCIPAL[target.kind] : []
      const ideals = d.parts.filter(p => O.IDEAL[p.kind])
      return <>
        {row(<><Text label="Label" value={x.label} onChange={v => set({ label: v }, 'label')} /><Num label="Height" value={x.h} onChange={v => set({ h: Math.abs(v) < 0.05 ? 0.05 * (Math.sign(v) || 1) : v }, 'h')} /></>)}
        <div style={{ ...ui.sectionTitle, display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>Textbook rays{target && <span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>for {target.label || target.id}</span>}</div>
        {!target && <Note>Add a lens or mirror after it.</Note>}
        {kinds.map(pk => {
          const r = x.rays.find(q => q.kind === pk.kind) || { kind: pk.kind, on: false, step: 0 }
          const setRay = fields => edit(m => { const s = m.sources.find(q => q.id === x.id); const rr = s.rays.find(q => q.kind === pk.kind); Object.assign(rr, fields) }, fields.step != null ? x.id + pk.kind : null)
          return (
            <div key={pk.kind} style={{ display: 'grid', gridTemplateColumns: '10px minmax(0, 1fr) 56px', gap: 7, alignItems: 'center' }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: O.RAY_COLORS[pk.kind] }} />
              <Check checked={r.on} onChange={v => setRay({ on: v })}>{pk.name}</Check>
              <input type="number" min={0} max={60} value={r.step || 0} title="Step" aria-label={`Step for ${pk.name}`} style={{ ...ui.input, textAlign: 'center', padding: '3px 4px' }}
                onChange={e => setRay({ step: Math.max(0, Math.min(60, Math.round(+e.target.value || 0))) })} />
            </div>
          )
        })}
        {row(<><Num label="More rays from the tip" value={x.fan || 0} min={0} max={21} step={1} onChange={v => set({ fan: Math.max(0, Math.min(21, Math.round(v))) }, 'fan')} /><Num label="Their step" value={x.fanStep || 0} min={0} step={1} onChange={v => set({ fanStep: Math.max(0, Math.round(v)) }, 'fs')} /></>)}
        {ideals.length > 1 && (
          <label style={{ display: 'grid', gap: 3 }}><span style={ui.smallLabel}>Draw textbook rays for</span>
            <select value={x.target || ''} style={ui.input} onChange={e => edit(m => { const s = m.sources.find(q => q.id === x.id); if (e.target.value) s.target = e.target.value; else delete s.target })}>
              <option value="">The first lens or mirror</option>
              {ideals.map(p => <option key={p.id} value={p.id}>{p.label || p.id}</option>)}
            </select>
          </label>
        )}
        <Note>Drag the arrow along the axis, or its tip to change its height.</Note>
      </>
    }
    if (x.kind === 'point') return row(<Num label="Rays" value={x.fan} min={1} max={31} step={1} onChange={v => set({ fan: Math.max(1, Math.min(31, Math.round(v))) }, 'fan')} />)
    if (x.kind === 'beam' || x.kind === 'laser') {
      const lights = x.kind === 'beam' ? [['', 'One color'], ['white', 'White light']] : [['650', 'Red, 650 nm'], ['532', 'Green, 532 nm'], ['405', 'Violet, 405 nm']]
      return <>
        {row(<><Num label="Angle" value={x.angle} onChange={v => set({ angle: v }, 'ang')} />{x.kind === 'beam' && <Num label="Width" value={x.width} min={0} onChange={v => set({ width: Math.max(0, v) }, 'w')} />}</>)}
        {x.kind === 'beam' && row(<Num label="Rays" value={x.count} min={1} max={41} step={1} onChange={v => set({ count: Math.max(1, Math.min(41, Math.round(v))) }, 'n')} />)}
        <label style={{ display: 'grid', gap: 3 }}><span style={ui.smallLabel}>Light</span>
          <select value={String(x.light == null ? '' : x.light)} style={ui.input} onChange={e => set({ light: e.target.value === '' ? null : e.target.value === 'white' ? 'white' : +e.target.value })}>
            {lights.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        {row(<Num label="Appears at step" value={x.step || 0} min={0} step={1} onChange={v => set({ step: Math.max(0, Math.round(v)) }, 'st')} />)}
        <Note>Drag it to move it, and its dot to aim it.</Note>
      </>
    }
    return null
  }

  const readoutBox = (
    <div role="status" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {!readout.length && <Note>Add light from the left: an object, a beam or a laser.</Note>}
      {readout.map((r, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '8px minmax(0, 1fr)', gap: '4px 9px', padding: '8px 10px', borderRadius: 7, border: `1px solid ${r.tone === 'warn' ? 'rgba(245,165,36,0.55)' : 'var(--border, #333)'}`, background: 'var(--bg-hover, #252530)' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', marginTop: 5, background: r.tone === 'warn' ? ui.warn : r.tone === 'idle' ? 'var(--text-muted, #888)' : '#4ade80' }} />
          <div style={{ display: 'grid', gap: 3, minWidth: 0, color: 'var(--text-primary, #fff)' }}>
            <div style={{ fontWeight: 600 }}>{r.title}</div>
            {r.lines.map((l, j) => <div key={j} style={{ color: 'var(--text-secondary, #ccc)' }}>{l}</div>)}
            {r.eq && <div style={{ marginTop: 3, padding: '6px 8px', borderRadius: 5, background: 'var(--bg-card, #1e1e2e)', fontFamily: "'Latin Modern Roman', 'Times New Roman', serif", fontSize: 14, display: 'grid', gap: 1 }}>
              {r.eq.lines.map((l, j) => <div key={j} dangerouslySetInnerHTML={{ __html: texHtml(l) }} />)}
            </div>}
            {r.table && <table style={{ borderCollapse: 'collapse', fontVariantNumeric: 'tabular-nums', marginTop: 4, width: '100%' }}>
              <thead><tr>{['', 'd_o', 'd_i', 'm'].map((h, j) => <th key={j} style={{ textAlign: j ? 'right' : 'left', fontSize: 11, color: 'var(--text-muted, #888)', paddingRight: 6 }} dangerouslySetInnerHTML={{ __html: texHtml(h) }} />)}</tr></thead>
              <tbody>{r.table.map((row, j) => <tr key={j}><td>{row.name}</td><td style={{ textAlign: 'right' }}>{fmtD(row.dO)}</td><td style={{ textAlign: 'right' }}>{fmtD(row.dI)}</td><td style={{ textAlign: 'right' }}>{row.m == null ? '—' : sig3(row.m)}</td></tr>)}</tbody>
            </table>}
          </div>
        </div>
      ))}
    </div>
  )

  const statusHint = preview ? '→ or Space goes to the next step, ← goes back, Esc returns to editing.' : hint || DEFAULT_HINT
  const toolButton = (k, name, onClick) => (
    <button key={k} type="button" title={name} onClick={onClick}
      style={{ display: 'grid', justifyItems: 'center', gap: 2, padding: '5px 2px', borderRadius: 6, cursor: 'pointer', fontSize: 10.5, lineHeight: 1.15, color: 'var(--text-primary, #fff)', border: '1px solid transparent', background: 'none' }}>
      <span dangerouslySetInnerHTML={{ __html: ICONS[k] }} />{name}
    </button>
  )

  return (
    <DiagramEditorFrame
      title="Ray diagram" hint={statusHint} dialogRef={dialogRef} onKeyDown={onKeyDown} busy={!!preview} help="tutorials/ray-diagrams"
      templates={OPTICS_TEMPLATES} onTemplate={loadTemplate}
      actions={<>
        <button className="btn btn-secondary" style={ui.smallButton} disabled={!!preview || !past.current.length} onClick={undo} title="Undo (Ctrl+Z)">Undo</button>
        <button className="btn btn-secondary" style={ui.smallButton} disabled={!!preview || !future.current.length} onClick={redo} title="Redo (Ctrl+Shift+Z)">Redo</button>
        {preview
          ? <button className="btn btn-primary" style={ui.smallButton} onClick={() => setPreview(null)}>Back to editing</button>
          : <button className="btn btn-primary" style={ui.smallButton} onClick={() => { setSel(null); setPreview({ step: 0, animate: false, n: 0 }) }}>Preview build</button>}
      </>}
      leftWidth={160}
      left={<div role="toolbar" aria-label="Parts and light" style={{ padding: 8, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3 }}>
        <div style={{ ...ui.sectionTitle, fontSize: 10.5, margin: '0 2px 2px', gridColumn: '1 / -1' }}>Add a part</div>
        {Object.keys(PART_KINDS).map(k => toolButton(k, PART_KINDS[k].name, () => addPart(k)))}
        <div style={{ ...ui.sectionTitle, fontSize: 10.5, margin: '8px 2px 2px', gridColumn: '1 / -1' }}>Add light</div>
        {Object.keys(SOURCE_KINDS).map(k => toolButton(k, SOURCE_KINDS[k].name, () => addSource(k)))}
      </div>}
      rightWidth={320}
      right={<>
        <PanelTabs value={tab} onChange={setTab} tabs={[['light', it ? KIND_NAME[it.kind] : 'What it does'], ['diagram', 'Diagram'], ['steps', 'Steps'], ['tikz', 'TikZ']]} />
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '12px 14px 16px', display: 'flex', flexDirection: 'column', gap: 12, opacity: preview ? 0.5 : 1, pointerEvents: preview ? 'none' : undefined }}>
          {tab === 'light' && <>
            {readoutBox}
            {it && <section style={ui.section}>
              <div style={{ ...ui.sectionTitle, display: 'flex', justifyContent: 'space-between' }}>{KIND_NAME[it.kind]}<span style={{ fontFamily: ui.mono, textTransform: 'none', letterSpacing: 0 }}>{it.id}</span></div>
              {partPanel(it)}
              <div style={ui.row}>
                <button className="btn btn-secondary" style={{ ...ui.smallButton, color: '#f87171' }} onClick={() => remove(it.id)}>Delete</button>
                <button className="btn btn-secondary" style={ui.smallButton} onClick={() => setSel(null)}>Done</button>
              </div>
            </section>}
            {!it && <Note>Click a part or a light on the diagram to change it.</Note>}
          </>}
          {tab === 'diagram' && <>
            <section style={ui.section}>
              <div style={ui.sectionTitle}>Colors</div>
              <Segmented label="Colors" value={dark ? 'dark' : 'light'} onChange={v => edit(m => { m.color = v === 'dark' ? '#ffffff' : '#1a1a1a' })} options={[['dark', 'For a dark slide'], ['light', 'For a light slide']]} />
            </section>
            <section style={ui.section}>
              <div style={ui.sectionTitle}>Sign convention</div>
              <Segmented label="Sign convention" value={d.convention} onChange={v => edit(m => { m.convention = v })} options={[['real', 'Real is positive'], ['cartesian', 'Cartesian']]} />
            </section>
            <section style={ui.section}>
              <div style={ui.sectionTitle}>Surroundings</div>
              <select value={d.ambient === 1.333 ? '1.333' : '1'} style={ui.input} aria-label="Surroundings" onChange={e => edit(m => { m.ambient = +e.target.value })}>
                <option value="1">Air</option><option value="1.333">Water (n = 1.333)</option>
              </select>
            </section>
            <section style={ui.section}>
              <div style={ui.sectionTitle}>Rays</div>
              {[['arrows', 'Arrows on rays'], ['virtual', 'Dashed lines back to virtual images'], ['extendPlanes', 'Textbook rays reach a lens or mirror past its edge'], ['normals', 'Normals where light bends'], ['angles', 'Angles θ₁ and θ₂'], ['partial', 'Weak reflections at glass']].map(([k, l]) =>
                <Check key={k} checked={d.rays[k]} onChange={v => edit(m => { m.rays[k] = v })}>{l}</Check>)}
            </section>
            <section style={ui.section}>
              <div style={ui.sectionTitle}>Image</div>
              <Check checked={d.image.show} onChange={v => edit(m => { m.image.show = v })}>Draw it</Check>
              <div style={{ ...ui.row, alignItems: 'end' }}>
                <Text label="Label" value={d.image.label} onChange={v => edit(m => { m.image.label = v }, 'imglabel')} />
                <Num label="Step" value={d.image.step || 0} min={0} step={1} onChange={v => edit(m => { m.image.step = Math.max(0, Math.round(v)) }, 'imgstep')} />
              </div>
            </section>
          </>}
          {tab === 'steps' && <section style={ui.section}>
            <div style={{ ...ui.sectionTitle, display: 'flex', justifyContent: 'space-between' }}>Captions<span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>{steps} {steps === 1 ? 'step' : 'steps'}</span></div>
            {Array.from({ length: steps + 1 }, (_, k) => (
              <div key={k} style={{ display: 'grid', gridTemplateColumns: '22px minmax(0, 1fr)', gap: 6, alignItems: 'center' }}>
                <b style={{ textAlign: 'center', color: 'var(--text-muted, #888)' }}>{k}</b>
                <input value={d.captions[k] || ''} maxLength={300} aria-label={`Caption for step ${k}`} placeholder={k ? `Caption for step ${k}` : 'Before any step'} style={ui.input}
                  onChange={e => edit(m => { if (e.target.value) m.captions[k] = e.target.value; else delete m.captions[k] }, 'cap' + k)} />
              </div>
            ))}
            <Note>Give an object’s rays steps (select it), a beam or laser a step, and the image a step (Diagram), to build the diagram up a click at a time. Use $…$ for math in captions.</Note>
            <Check checked={d.dimPast} onChange={v => edit(m => { m.dimPast = v })}>Dim earlier steps</Check>
          </section>}
          {tab === 'tikz' && <section style={ui.section}>
            <div style={ui.row}>
              <button className="btn btn-secondary" style={ui.smallButton} onClick={() => copy(opticsTikz(el, { beamer }), 'tikz')}>{copied === 'tikz' ? 'Copied' : 'Copy TikZ'}</button>
              <button className="btn btn-secondary" style={ui.smallButton} onClick={() => copy(opticsSvg(el, { standalone: true }), 'svg')}>{copied === 'svg' ? 'Copied' : 'Copy SVG'}</button>
              <Check checked={beamer} onChange={setBeamer}>Beamer steps</Check>
            </div>
            <pre style={{ margin: 0, padding: 10, borderRadius: 6, background: 'var(--bg-hover, #252530)', fontFamily: ui.mono, fontSize: 11, lineHeight: 1.5, overflow: 'auto', maxHeight: 520, color: 'var(--text-primary, #fff)' }}>{opticsTikz(el, { beamer })}</pre>
            <Note>Plain TikZ in centimeters, with arrows.meta and decorations.markings.</Note>
          </section>}
        </div>
      </>}
      onCancel={cancel} onSave={save} saveLabel={isNew ? 'Insert' : 'Save'}
    >
      <style>{DIAGRAM_CSS}</style>
      <div style={{ flex: 1, minHeight: 0, position: 'relative', borderRadius: 6, overflow: 'hidden', background: slideBg, boxShadow: '0 0 0 1px var(--border, #333)' }}>
        {preview
          ? <div ref={previewRef} style={{ position: 'absolute', inset: '4%' }} dangerouslySetInnerHTML={{ __html: previewSvg }} />
          : <div ref={canvasRef} style={{ position: 'absolute', inset: '4%', touchAction: 'none', userSelect: 'none' }}
              onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag}
              dangerouslySetInnerHTML={{ __html: svg }} />}
      </div>
      <div style={{ ...ui.row, fontSize: 12.5, color: 'var(--text-secondary, #ccc)' }}>
        {preview ? <>
          <button className="btn btn-secondary" style={ui.smallButton} onClick={() => goStep(-1)} disabled={preview.step <= 0} aria-label="Previous step">◀</button>
          <span style={{ minWidth: 92, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>Step {preview.step} of {steps}</span>
          <button className="btn btn-secondary" style={ui.smallButton} onClick={() => goStep(1)} disabled={preview.step >= steps} aria-label="Next step">▶</button>
          {!steps && <span style={ui.smallLabel}>Everything appears at once. Give rays steps to build it up.</span>}
        </> : <span style={ui.smallLabel}>Snaps to 0.5 cm and 5°. Alt places freely, Shift turns freely or lifts a lens off the axis.</span>}
      </div>
    </DiagramEditorFrame>
  )
}
