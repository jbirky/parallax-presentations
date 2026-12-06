// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The graph editor: expressions on the left, typed as in Desmos, and the
// graph on the right as the slide will show it. The preview is the slide's
// own page (graphPage.js), sent each change; panning it or moving a slider
// there changes the graph that's saved.

import { useState, useMemo, useRef, useEffect, useCallback, useSyncExternalStore } from 'react'
import { Eye, EyeOff, X, Plus, SlidersHorizontal, Play, Database } from 'lucide-react'
import { createMathParser } from '../utils/graphParser'
import { graphPageHtml, graphConfig, GRAPH_COLORS, DEFAULT_VIEW, DEFAULT_VIEW_3D, DEFAULT_CAMERA, defaultGraph, defaultGraph3d, newExpressionId } from '../utils/graphPage'
import { subscribeGraphData, graphDataVersion, linkedDatasets, pollDatasets, listGraphDatasets, datasetNamed, loadGraphData, graphDataFor, dataExtent, paddedView } from '../utils/graphData'
import { POLL_LINES } from '../utils/pollData'
import { useT, useI18n } from '../i18n'

// Their names: graphs.graph.examples.<id> (examples3 for 3D)
const EXAMPLES = [
  ['function', 'y = x^2 - 2'],
  ['slider', 'y = a sin(bx)'],
  ['circle', 'x^2 + y^2 = 9'],
  ['region', 'y < 0.5x + 1'],
  ['parametric', '(3cos t, 2sin t)'],
  ['polar', 'r = 2 + 2cos θ'],
  ['point', '(2, 3)'],
  ['draggable', '(p, q)'],
  ['piecewise', 'y = {x < 0: -x, x^2}'],
  ['restricted', 'y = √x {0 < x < 4}'],
  ['define', 'f(x) = e^(-x^2)'],
  ['vectorField', 'F(x, y) = (-y, x)'],
  ['system', "(x', y') = (y, -sin x - 0.3y)"],
  ['slopeField', 'dy/dx = x - y'],
  ['path', '(x, y)(0) = (1, 0)'],
  ['solution', 'y(0) = 1'],
]

// A 3D graph's examples; some set their parameters' ranges
const EXAMPLES_3D = [
  ['surface', 'z = sin x cos y'],
  ['saddle', 'z = (x^2 - y^2)/10'],
  ['cylindrical', 'z = 8 - r^2/4 {r < 6}'],
  ['sphere', 'x^2 + y^2 + z^2 = 36'],
  ['cylinder', 'r = 4'],
  ['torus', '((6 + 2cos v)cos u, (6 + 2cos v)sin u, 2sin v)', { uMin: 0, uMax: 2 * Math.PI, vMin: 0, vMax: 2 * Math.PI }],
  ['helix', '(5cos t, 5sin t, t/2 - 8)', { min: 0, max: 32 }],
  ['point', '(2, 3, 4)'],
  ['define', 'f(x, y) = e^(-(x^2 + y^2)/20) 8'],
  ['sliced', 'w = sin x + sin y + sin z'],
  ['levels', 'f(x, y, z) = x^2 + y^2 - z^2', { volume: { draw: 'levels' } }],
  ['volumePoints', 'w = e^(-(x^2 + y^2 + z^2)/30)', { volume: { draw: 'points' } }],
  ['colored', 'x^2 + y^2 + z^2 = 64', { surface: { color: 'function', colorBy: 'x y z' } }],
]
const SURFACE_KINDS = ['surface', 'psurface', 'implicit3']
// A value in space's options and their defaults (graphRuntime's VOLUME)
const VOLUME_DEFAULTS = { draw: 'slices', slices: { x: true, y: true, z: true }, at: {}, levels: 5, opacity: 0.5, density: 'normal', sizeBy: true, contours: false, cmap: 'auto', detail: 'normal' }
const isVolumeItem = it => it.kind === 'field3' || (it.kind === 'function' && it.graph === 'w')
const MATH_FONT = "'Cambria Math','STIX Two Math','Times New Roman',serif"

// What a field line's options offer, and their defaults by kind (graphRuntime's)
const FIELD_DEFAULTS = {
  vector: { draw: 'arrows', density: 'normal', length: 'scaled', colorBy: 'magnitude', shade: 'none', equilibria: false, separatrices: false, nullclines: false, traceDet: false, clicks: true },
  system: { draw: 'streamlines', density: 'normal', length: 'scaled', colorBy: 'line', shade: 'none', equilibria: true, separatrices: true, nullclines: false, traceDet: false, clicks: true },
  slope: { draw: 'slopes', density: 'normal', length: 'equal', colorBy: 'line', shade: 'none', equilibria: false, separatrices: false, nullclines: false, traceDet: false, clicks: true },
}
const FIELD_KINDS = ['vector', 'system', 'slope']
const OVERLAYS = ['equilibria', 'separatrices', 'nullclines', 'traceDet']

// What a field line was read as, under it
function fieldNote(it, lineOf, t) {
  const say = (key, vars) => t(`graphs.graph.fieldNote.${key}`, vars)
  switch (it.kind) {
    case 'vector': return it.gradOf ? say('gradient', { f: it.gradOf }) : say('vector')
    case 'system': return say(it.polar ? 'polarSystem' : 'system', { line: lineOf(it.partner) })
    case 'partner': return say('partner', { line: lineOf(it.partnerOf) })
    case 'slope': return say('slope')
    case 'solution': return say('solution', { line: lineOf(it.owner) })
    case 'trajectory': return say(it.dragX || it.dragY ? 'pathDrag' : 'path', { line: lineOf(it.owner) })
    default: return ''
  }
}

const SLIDER_DEFAULTS = { min: -10, max: 10, step: 0.1 }

const inputStyle = {
  padding: '4px 6px', background: 'var(--bg-hover, #252530)', border: '1px solid var(--border, #333)', borderRadius: 4,
  color: 'var(--text-primary, #fff)', fontSize: 12, boxSizing: 'border-box',
}
const smallLabel = { fontSize: 11, color: 'var(--text-muted, #888)' }
const iconButton = {
  background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted, #888)', padding: 3, display: 'flex', alignItems: 'center',
}

function fmtNumber(v) {
  if (!isFinite(v)) return ''
  return String(parseFloat(Number(v).toPrecision(6)))
}

// A number typed as an expression: 2π, -1/2, sqrt(2)
function useConstant(P) {
  return useCallback(text => {
    try {
      const st = P.parseStatement(String(text), new Set())
      if (st.ops.length) return NaN
      return P.compile(st.parts[0], null, {})({}, [])
    } catch {
      return NaN
    }
  }, [P])
}

function NumberField({ value, onCommit, width = 60, title, constant, placeholder }) {
  const [text, setText] = useState(value === undefined || value === null || value === '' ? '' : fmtNumber(value))
  useEffect(() => { setText(value === undefined || value === null || value === '' ? '' : fmtNumber(value)) }, [value])
  const commit = () => {
    if (text.trim() === '') { onCommit(undefined); return }
    const v = constant(text)
    if (isFinite(v)) onCommit(v)
    else setText(value === undefined ? '' : fmtNumber(value))
  }
  return (
    <input value={text} title={title} placeholder={placeholder} onChange={e => setText(e.target.value)} onBlur={commit}
      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); commit() } }}
      style={{ ...inputStyle, width }} />
  )
}

// How a value shown as color is colored: its map and range
function ColorScaleRow({ opts, set, constant }) {
  const t = useT()
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
      <span style={{ ...smallLabel, width: 44 }}>{t('graphs.graph.map')}</span>
      <select value={opts.cmap || 'auto'} onChange={e => set({ cmap: e.target.value })} style={{ ...inputStyle, flex: 1, minWidth: 0 }}
        title={t('graphs.graph.mapTitle')}>
        <option value="auto">{t('common.auto')}</option>
        <option value="viridis">Viridis</option>
        <option value="diverging">{t('graphs.graph.blueOrange')}</option>
      </select>
      <NumberField value={opts.wMin} constant={constant} width={50} placeholder={t('graphs.graph.autoLower')} title={t('graphs.graph.rangeBottom')} onCommit={v => set({ wMin: v })} />
      <span style={smallLabel}>{t('graphs.graph.to')}</span>
      <NumberField value={opts.wMax} constant={constant} width={50} placeholder={t('graphs.graph.autoLower')} title={t('graphs.graph.rangeTop')} onCommit={v => set({ wMax: v })} />
    </div>
  )
}

const NUMERIC = new Set(['integer', 'float'])
const MARKS = ['points', 'line', 'bars']

// A select of a dataset's columns; numeric ones only for a position
function ColumnSelect({ ds, value, onChange, numeric, none, title, width }) {
  const t = useT()
  const columns = (ds?.columns || []).filter(c => !numeric || NUMERIC.has(c.type))
  const known = columns.some(c => c.name === value)
  return (
    <select value={value || ''} onChange={e => onChange(e.target.value || undefined)} title={title}
      style={{ ...inputStyle, width: width || undefined, flex: width ? undefined : 1, minWidth: 0 }}>
      <option value="">{none || t('graphs.graph.choose')}</option>
      {value && !known && <option value={value}>{value}</option>}
      {columns.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
    </select>
  )
}

// The step a line leaves at, after the one it appears at: for a layer that
// goes, such as raw data making way for its fit
function LeaveSelect({ ex, onChange }) {
  const t = useT()
  const from = ex.step || 0
  return (
    <select value={ex.until || 0} onChange={e => onChange(+e.target.value || undefined)} aria-label={t('graphs.graph.leaves')} style={{ ...inputStyle, flex: 1 }}>
      <option value={0}>{t('graphs.graph.stays')}</option>
      {Array.from({ length: 12 }, (_, i) => i + 1).filter(n => n > from).map(n => <option key={n} value={n}>{t('graphs.graph.atStep', { n })}</option>)}
    </select>
  )
}

// A new step for a line, and its leaving step cleared when it no longer comes after
const stepPatch = (ex, step) => ({ step, ...(ex.until && step && ex.until <= step ? { until: undefined } : {}) })

// A data line: the dataset whose rows it plots, and how. Under it, how many
// rows it has, or why it has none
function DataLine({ ex, index, datasets, polls, rows, palette, open, onUpdate, onToggleOptions, onRemove }) {
  const { t, locale } = useI18n()
  const spec = ex.data || {}
  const ds = datasetNamed(spec.dataset)
  const set = patch => onUpdate({ data: { ...spec, ...patch } })
  // A poll's table comes with the columns that draw it; other datasets keep
  // the line's own choices
  const choose = name => {
    const poll = polls.find(p => p.name === name)
    if (poll) onUpdate({ data: { dataset: name, ...POLL_LINES[poll.table] } })
    else set({ dataset: name })
  }
  const color = ex.color || palette[0]
  const row = (label, control) => (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
      <span style={{ ...smallLabel, width: 64 }}>{label}</span>
      {control}
    </div>
  )
  const num = n => n.toLocaleString(locale)
  const status = !rows ? '' : rows.error ? rows.error : rows.loading ? t('graphs.graph.loadingRows')
    : rows.sample ? t('graphs.graph.sampleAnswers')
    : Array.isArray(rows.x) ? (rows.total > rows.x.length ? t('graphs.graph.rowsOf', { n: num(rows.x.length), total: num(rows.total) }) : t('graphs.graph.rows', { n: num(rows.x.length) })) : ''
  return (
    <div style={{ borderBottom: '1px solid var(--border, #333)', padding: '8px 10px 8px 0', display: 'flex', gap: 6 }}>
      <div style={{ width: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, paddingTop: 2, color: 'var(--text-muted)', fontSize: 10 }}>
        <span>{index + 1}</span>
        {spec.colorBy
          ? <span title={t('graphs.graph.coloredBy', { column: spec.colorBy })} style={{ width: 18, height: 18, borderRadius: '50%', background: 'conic-gradient(#2a78d6, #eb6834, #1baf7a, #eda100, #2a78d6)', opacity: ex.hidden ? 0.3 : 1 }} />
          : (
            <label title={t('common.color')} style={{ width: 18, height: 18, borderRadius: '50%', background: ex.hidden ? 'transparent' : color, border: `2px solid ${color}`, cursor: 'pointer', position: 'relative' }}>
              <input type="color" value={color} onChange={e => onUpdate({ color: e.target.value })}
                style={{ position: 'absolute', inset: 0, opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }} />
            </label>
          )}
      </div>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <Database size={13} style={{ color: 'var(--text-muted)', flex: 'none' }} />
          <select value={spec.dataset || ''} onChange={e => choose(e.target.value)} aria-label={t('graphs.graph.dataset')} style={{ ...inputStyle, flex: 1, minWidth: 0 }}>
            {!spec.dataset && <option value="">{t('graphs.graph.chooseDataset')}</option>}
            {spec.dataset && !ds && <option value={spec.dataset}>{spec.dataset}</option>}
            {(datasets || []).map(d => <option key={d.id} value={d.alias || d.name}>{d.alias || d.name}</option>)}
            {polls.length > 0 && (
              <optgroup label={t('graphs.graph.pollAnswers')}>
                {polls.map(p => <option key={p.name} value={p.name}>{p.label}</option>)}
              </optgroup>
            )}
          </select>
          <select value={spec.mark || 'points'} onChange={e => set({ mark: e.target.value })} aria-label={t('graphs.graph.drawnAs')} style={{ ...inputStyle, width: 74 }}>
            {MARKS.map(v => <option key={v} value={v}>{t(`graphs.graph.marks.${v}`)}</option>)}
          </select>
          <button title={ex.hidden ? t('common.show') : t('common.hide')} onClick={() => onUpdate({ hidden: !ex.hidden })} style={iconButton}>{ex.hidden ? <EyeOff size={14} /> : <Eye size={14} />}</button>
          <button title={t('graphs.graph.options')} onClick={onToggleOptions} style={{ ...iconButton, color: open ? 'var(--accent)' : iconButton.color }}><SlidersHorizontal size={14} /></button>
          <button title={t('common.delete')} onClick={onRemove} style={iconButton}><X size={14} /></button>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', ...smallLabel }}>
          <i style={{ fontFamily: 'serif', fontSize: 13 }}>x</i>
          <ColumnSelect ds={ds} value={spec.x} numeric onChange={v => set({ x: v })} title={t('graphs.graph.across')} />
          <i style={{ fontFamily: 'serif', fontSize: 13 }}>y</i>
          <ColumnSelect ds={ds} value={spec.y} numeric onChange={v => set({ y: v })} title={t('graphs.graph.up')} />
        </div>
        {status && <div style={{ fontSize: 11, color: rows?.error ? '#e5484d' : 'var(--text-muted, #888)' }}>{status}</div>}
        {open && (
          <div style={{ padding: 8, borderRadius: 6, background: 'var(--bg-hover, #252530)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {row(t('graphs.graph.colorBy'), <ColumnSelect ds={ds} value={spec.colorBy} none={t('graphs.graph.oneColor')} onChange={v => set({ colorBy: v })} title={t('graphs.graph.colorByTitle')} />)}
            {(spec.mark || 'points') === 'points' && row(t('graphs.graph.sizeBy'), <ColumnSelect ds={ds} value={spec.sizeBy} numeric none={t('graphs.graph.oneSize')} onChange={v => set({ sizeBy: v })} title={t('graphs.graph.sizeByTitle')} />)}
            {row(t('graphs.graph.label'), <ColumnSelect ds={ds} value={spec.label} none={t('common.none')} onChange={v => set({ label: v })} title={t('graphs.graph.labelTitle')} />)}
            {spec.mark === 'bars' && row(t('graphs.graph.barsEnd'), <ColumnSelect ds={ds} value={spec.x2} numeric none={t('graphs.graph.halfway')} onChange={v => set({ x2: v })} title={t('graphs.graph.barsEndTitle', { column: '_to' })} />)}
            {row(t('graphs.graph.xErrors'), <ColumnSelect ds={ds} value={spec.xErr} numeric none={t('common.none')} onChange={v => set({ xErr: v })} title={t('graphs.graph.xErrTitle')} />)}
            {row(t('graphs.graph.yErrors'), <ColumnSelect ds={ds} value={spec.yErr} numeric none={t('common.none')} onChange={v => set({ yErr: v })} title={t('graphs.graph.yErrTitle')} />)}
            {(spec.mark || 'points') === 'points' && row(t('graphs.graph.pointSize'), (
              <select value={spec.size || 3} onChange={e => set({ size: +e.target.value })} style={{ ...inputStyle, flex: 1 }}>
                {[[1.5, 'tiny'], [2, 'small'], [3, 'normal'], [4.5, 'large'], [6, 'huge']].map(([v, id]) => <option key={v} value={v}>{t(`graphs.graph.sizes.${id}`)}</option>)}
              </select>
            ))}
            {spec.mark === 'line' && row(t('graphs.graph.line'), (
              <select value={ex.style || 'solid'} onChange={e => onUpdate({ style: e.target.value })} style={{ ...inputStyle, flex: 1 }}>
                <option value="solid">{t('graphs.graph.solid')}</option><option value="dashed">{t('graphs.graph.dashed')}</option><option value="dotted">{t('graphs.graph.dotted')}</option>
              </select>
            ))}
            {row(t('common.opacity'), (
              <select value={spec.opacity || 0.85} onChange={e => set({ opacity: +e.target.value })} style={{ ...inputStyle, flex: 1 }}>
                {[[1, 'solid'], [0.85, 'normal'], [0.6, 'seeThrough'], [0.35, 'faint']].map(([v, id]) => <option key={v} value={v}>{t(`graphs.graph.opacities.${id}`)}</option>)}
              </select>
            ))}
            {row(t('graphs.graph.appears'), (
              <select value={ex.step || 0} onChange={e => onUpdate(stepPatch(ex, +e.target.value || undefined))} style={{ ...inputStyle, flex: 1 }}>
                <option value={0}>{t('graphs.graph.withSlide')}</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map(n => <option key={n} value={n}>{t('graphs.graph.atStep', { n })}</option>)}
              </select>
            ))}
            {row(t('graphs.graph.leaves'), <LeaveSelect ex={ex} onChange={until => onUpdate({ until })} />)}
          </div>
        )}
      </div>
    </div>
  )
}

export default function GraphEditorModal({ initial, size, slideBg, stability = null, isNew, onSave, onClose }) {
  const t = useT()
  const P = useMemo(() => createMathParser(), [])
  const constant = useConstant(P)
  const [graph, setGraph] = useState(() => ({ ...initial, view: { ...DEFAULT_VIEW, ...(initial.view || {}) } }))
  const [openOptions, setOpenOptions] = useState(null)
  const [focusId, setFocusId] = useState(null)
  const inputs = useRef({})
  const frameRef = useRef(null)
  const previewBox = useRef(null)
  const [box, setBox] = useState({ w: 640, h: 420 })

  const expressions = graph.expressions || []
  const dims3 = graph.dims === 3
  const analysis = useMemo(() => P.analyze(expressions, { dims: graph.dims }), [P, expressions, graph.dims])
  const byId = useMemo(() => Object.fromEntries(analysis.items.map(it => [it.id, it])), [analysis])
  // Whether any line shows a value as color, which a color bar keys
  const colorDims = graph.dims === 3 && analysis.items.some(it => isVolumeItem(it) || !!it.colorF)
  const palette = GRAPH_COLORS[graph.theme === 'dark' ? 'dark' : 'light']

  // Data lines' rows come from the editor's store (graphData.js)
  const dataVersion = useSyncExternalStore(subscribeGraphData, graphDataVersion)
  const datasets = linkedDatasets()
  const polls = pollDatasets()
  const dataRows = useMemo(() => graphDataFor(graph) || {}, [graph, dataVersion]) // eslint-disable-line react-hooks/exhaustive-deps
  const hasData = expressions.some(e => e.data)
  // The deck's datasets, for + Data
  useEffect(() => { listGraphDatasets() }, [])
  useEffect(() => { if (hasData) loadGraphData([graph]) }, [graph, hasData]) // eslint-disable-line react-hooks/exhaustive-deps
  // A new data line, or new columns for one, fits the view once its rows are here
  const [fitPending, setFitPending] = useState(false)
  useEffect(() => {
    if (!fitPending) return
    const ext = dataExtent(graph)
    const waiting = expressions.some(e => e.data && dataRows[e.id]?.loading)
    if (ext && !waiting) { setFitPending(false); setGraph(g => ({ ...g, view: paddedView(ext, { xLog: g.xScale === 'log', yLog: g.yScale === 'log' }) })) }
    else if (!waiting && !ext) setFitPending(false)
  }, [fitPending, dataRows]) // eslint-disable-line react-hooks/exhaustive-deps

  const update = patch => setGraph(g => ({ ...g, ...patch }))
  // 2D ↔ 3D: the default graph trades for the other's default; anything
  // typed stays, and is read the other way
  const switchDims = d => setGraph(g => {
    if ((g.dims === 3 ? 3 : 2) === d) return g
    const dark = g.theme === 'dark'
    const texts = list => (list || []).map(e => e.text).join('\n')
    const untouched = d === 3 ? texts(g.expressions) === texts(defaultGraph(dark).expressions) : texts(g.expressions) === texts(defaultGraph3d(dark).expressions)
    const next = d === 3
      ? { ...g, dims: 3, view: { ...DEFAULT_VIEW_3D }, camera: { ...DEFAULT_CAMERA } }
      : { ...g, dims: undefined, camera: undefined, view: { ...DEFAULT_VIEW } }
    if (untouched) next.expressions = (d === 3 ? defaultGraph3d(dark) : defaultGraph(dark)).expressions
    return next
  })
  const setExpressions = fn => setGraph(g => ({ ...g, expressions: fn(g.expressions || []) }))
  const updateExpr = (id, patch) => setExpressions(list => list.map(e => (e.id === id ? { ...e, ...patch } : e)))

  const nextColor = list => palette[list.filter(e => e.color).length % palette.length]
  const addExpression = (afterId, text = '', extra = {}) => {
    const id = newExpressionId()
    setExpressions(list => {
      const e = { id, text, color: nextColor(list), ...extra }
      const i = afterId ? list.findIndex(x => x.id === afterId) : -1
      return i < 0 ? [...list, e] : [...list.slice(0, i + 1), e, ...list.slice(i + 1)]
    })
    setFocusId(id)
    return id
  }
  const removeExpression = id => {
    const i = expressions.findIndex(e => e.id === id)
    setExpressions(list => list.filter(e => e.id !== id))
    const prev = expressions[i - 1] || expressions[i + 1]
    if (prev) setFocusId(prev.id)
  }
  // A data line for the first linked dataset, plotting its first two
  // numeric columns; or, with none linked, the first poll's answers
  const addDataLine = () => {
    const ds = (datasets || [])[0]
    const nums = (ds?.columns || []).filter(c => NUMERIC.has(c.type)).map(c => c.name)
    const data = !ds && polls.length
      ? { dataset: polls[0].name, ...POLL_LINES[polls[0].table] }
      : { dataset: ds ? ds.alias || ds.name : '', x: nums[0], y: nums[1] || nums[0], mark: 'points' }
    // A new graph's example (y = a sin(bx) and its sliders) makes way for the data
    const texts = list => (list || []).map(e => e.text).join('\n')
    const untouched = texts(expressions) === texts(defaultGraph(graph.theme === 'dark').expressions)
    let id
    if (untouched) {
      id = newExpressionId()
      setExpressions(() => [{ id, text: '', color: palette[0], data }])
    } else {
      id = addExpression(expressions[expressions.length - 1]?.id, '', { data })
    }
    setOpenOptions(id)
    setGraph(g => ({ ...g, equalScale: false }))
    setFitPending(true)
  }
  const fitToData = () => {
    const ext = dataExtent(graph)
    if (ext) update({ view: paddedView(ext, { xLog: graph.xScale === 'log', yLog: graph.yScale === 'log' }) })
  }
  // A log axis needs a positive range: the data's, or the top's thousandth
  const setScale = (axis, value) => setGraph(g => {
    const next = { ...g, [axis + 'Scale']: value === 'log' ? 'log' : undefined }
    if (value === 'log') next.equalScale = false
    const ext = dataExtent(next)
    if (ext) next.view = paddedView(ext, { xLog: next.xScale === 'log', yLog: next.yScale === 'log' })
    else if (value === 'log') {
      const lo = axis + 'Min', hi = axis + 'Max'
      const v = { ...g.view }
      if (!(v[lo] > 0 && v[hi] > v[lo])) { v[hi] = v[hi] > 0 ? v[hi] : 100; v[lo] = v[hi] / 1000 }
      next.view = v
    }
    return next
  })

  const addSliders = (afterId, names) => {
    let after = afterId
    setExpressions(list => {
      const out = [...list]
      for (const name of names) {
        if (out.some(e => byId[e.id]?.kind === 'param' && byId[e.id]?.name === name)) continue
        const e = { id: newExpressionId(), text: `${name} = 1`, slider: { ...SLIDER_DEFAULTS } }
        const i = out.findIndex(x => x.id === after)
        out.splice(i < 0 ? out.length : i + 1, 0, e)
        after = e.id
      }
      return out
    })
  }

  useEffect(() => {
    if (!focusId) return
    const el = inputs.current[focusId]
    if (el) { el.focus(); setFocusId(null) }
  }, [focusId, expressions])

  // The preview: the slide's page, loaded once, then sent each change
  const previewHtml = useMemo(() => graphPageHtml(initial, { editor: true, stability }), []) // eslint-disable-line react-hooks/exhaustive-deps
  const sendConfig = useCallback(() => {
    const win = frameRef.current?.contentWindow
    if (win) win.postMessage({ source: 'parallax-graph-editor', type: 'config', config: graphConfig(graph, { editor: true, stability }) }, '*')
  }, [graph, dataVersion]) // eslint-disable-line react-hooks/exhaustive-deps
  const onPreviewLoad = () => {
    sendConfig()
    frameRef.current?.contentWindow?.postMessage({ source: 'parallax-graph-editor', type: 'scale', scale: fitScale }, '*')
  }
  useEffect(() => { sendConfig() }, [sendConfig])

  useEffect(() => {
    const onMessage = e => {
      if (e.source !== frameRef.current?.contentWindow) return
      const d = e.data
      if (!d || d.source !== 'parallax-graph') return
      if (d.type === 'view' && d.view) update(d.camera ? { view: d.view, camera: d.camera } : { view: d.view })
      if (d.type === 'param' && typeof d.value === 'number') {
        setExpressions(list => list.map(ex => {
          const it = byId[ex.id]
          if (!it || it.kind !== 'param' || it.name !== d.name) return ex
          return { ...ex, text: `${ex.text.split('=')[0].trim()} = ${fmtNumber(d.value)}` }
        }))
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [byId])

  // The preview keeps the element's shape, as large as its box allows
  useEffect(() => {
    const el = previewBox.current
    if (!el) return
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // Drawn at the element's own size and scaled to fit, so it lays out as the
  // slide does; told the scale so it stays sharp
  const elW = size?.w || 560, elH = size?.h || 400
  const aspect = elW / elH
  const fitScale = Math.max(0.1, Math.min((box.w - 24) / elW, (box.h - 24) / elH))
  useEffect(() => {
    frameRef.current?.contentWindow?.postMessage({ source: 'parallax-graph-editor', type: 'scale', scale: fitScale }, '*')
  }, [fitScale])

  const view = graph.view
  const logAxes = graph.xScale === 'log' || graph.yScale === 'log'
  const equal = graph.equalScale !== false && !logAxes
  const shownY = equal
    ? (() => { const half = (view.xMax - view.xMin) / aspect / 2, mid = (view.yMin + view.yMax) / 2; return { yMin: mid - half, yMax: mid + half } })()
    : { yMin: view.yMin, yMax: view.yMax }
  const setView = patch => {
    const next = { ...view, ...patch }
    if (next.xMax > next.xMin && next.yMax > next.yMin
      && !(graph.xScale === 'log' && next.xMin <= 0) && !(graph.yScale === 'log' && next.yMin <= 0)) update({ view: next })
  }
  const setView3 = patch => {
    const next = { ...DEFAULT_VIEW_3D, ...view, ...patch }
    if (next.xMax > next.xMin && next.yMax > next.yMin && next.zMax > next.zMin) update({ view: next })
  }

  const onKeyDown = (e, ex, index) => {
    if (e.key === 'Enter') { e.preventDefault(); addExpression(ex.id) }
    else if (e.key === 'Backspace' && !ex.text && expressions.length > 1) { e.preventDefault(); removeExpression(ex.id) }
    else if (e.key === 'ArrowUp' && index > 0) { e.preventDefault(); setFocusId(expressions[index - 1].id) }
    else if (e.key === 'ArrowDown' && index < expressions.length - 1) { e.preventDefault(); setFocusId(expressions[index + 1].id) }
  }

  const check = (key, label, dflt = true) => (
    <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary, #ccc)' }}>
      <input type="checkbox" checked={graph[key] === undefined ? dflt : !!graph[key]} onChange={e => update({ [key]: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
      {label}
    </label>
  )

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onKeyDown={e => { if (e.key === 'Escape') onClose() }}>
      <div role="dialog" aria-label={t('graphs.graph.editor')} style={{ background: 'var(--bg-card, #1e1e2e)', borderRadius: 12, width: 'min(1240px, 96vw)', height: 'min(800px, 94vh)', display: 'flex', flexDirection: 'column', border: '1px solid var(--border, #333)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 18px', borderBottom: '1px solid var(--border, #333)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary, #fff)' }}>{t('graphs.graph.title')}</span>
            <div role="group" aria-label={t('graphs.graph.dims')} style={{ display: 'inline-flex', border: '1px solid var(--border, #333)', borderRadius: 6, overflow: 'hidden' }}>
              {[[2, '2D'], [3, '3D']].map(([d, label]) => (
                <button key={d} type="button" aria-pressed={(graph.dims === 3 ? 3 : 2) === d} onClick={() => switchDims(d)}
                  style={{ border: 'none', padding: '3px 12px', fontSize: 12, cursor: 'pointer', background: (graph.dims === 3 ? 3 : 2) === d ? 'var(--accent)' : 'transparent', color: (graph.dims === 3 ? 3 : 2) === d ? '#fff' : 'var(--text-secondary, #ccc)' }}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <a href="/#docs/tutorials/graphs" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: 'var(--text-muted, #888)' }}>{t('graphs.graph.howTo')}</a>
            <button onClick={onClose} aria-label={t('common.close')} style={{ ...iconButton, fontSize: 18 }}><X size={18} /></button>
          </div>
        </div>

        <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          {/* Expressions */}
          <div style={{ width: 380, borderRight: '1px solid var(--border, #333)', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {expressions.map((ex, index) => {
                if (ex.data) {
                  return (
                    <DataLine key={ex.id} ex={ex} index={index} datasets={datasets} polls={polls} rows={dataRows[ex.id]} palette={palette}
                      open={openOptions === ex.id}
                      onUpdate={patch => {
                        if (patch.data && (patch.data.x !== ex.data.x || patch.data.y !== ex.data.y || patch.data.dataset !== ex.data.dataset)) setFitPending(true)
                        updateExpr(ex.id, patch)
                      }}
                      onToggleOptions={() => setOpenOptions(o => (o === ex.id ? null : ex.id))}
                      onRemove={() => removeExpression(ex.id)} />
                  )
                }
                const it = byId[ex.id] || {}
                const isSlider = it.kind === 'param' && it.slider
                const isField = FIELD_KINDS.includes(it.kind)
                const isPath = it.kind === 'trajectory' || it.kind === 'solution'
                const isSurface = SURFACE_KINDS.includes(it.kind) || (it.kind === 'function' && it.graph === 'z')
                const isVolume = isVolumeItem(it)
                const drawn = ['explicit', 'implicit', 'region', 'polar', 'parametric', 'point', 'curve3', 'point3'].includes(it.kind) || (it.kind === 'function' && it.graph) || isField || isPath || isSurface || isVolume
                const curve = drawn && !['point', 'point3'].includes(it.kind) && !isField && !isSurface && !isVolume
                const surf = { color: 'line', mesh: true, contours: false, detail: 'normal', ...(ex.surface || {}) }
                const setSurface = patch => updateExpr(ex.id, { surface: { ...(ex.surface || {}), ...patch } })
                // Coloring by a function starts from one of three variables, if there is one
                const pickColor = value => {
                  if (value !== 'function' || surf.colorBy) { setSurface({ color: value }); return }
                  const f3 = analysis.items.find(isVolumeItem)
                  setSurface({ color: value, colorBy: f3 && f3.kind === 'function' ? `${f3.name}(x, y, z)` : it.kind === 'curve3' ? 't' : 'x y z' })
                }
                const vol = isVolume ? { ...VOLUME_DEFAULTS, ...(ex.volume || {}), slices: { ...VOLUME_DEFAULTS.slices, ...(ex.volume?.slices || {}) }, at: { ...(ex.volume?.at || {}) } } : null
                const setVolume = patch => updateExpr(ex.id, { volume: { ...(ex.volume || {}), ...patch } })
                const fieldOpts = isField ? { ...FIELD_DEFAULTS[it.kind], ...(ex.field || {}) } : null
                const setField = patch => updateExpr(ex.id, { field: { ...(ex.field || {}), ...patch } })
                const lineOf = id => expressions.findIndex(e => e.id === id) + 1
                const note = fieldNote(it, lineOf, t)
                const slider = { ...SLIDER_DEFAULTS, ...(ex.slider || {}) }
                const missing = (it.missing || []).filter(n => analysis.missing.includes(n))
                return (
                  <div key={ex.id} style={{ borderBottom: '1px solid var(--border, #333)', padding: '8px 10px 8px 0', display: 'flex', gap: 6 }}>
                    <div style={{ width: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, paddingTop: 2, color: 'var(--text-muted)', fontSize: 10 }}>
                      <span>{index + 1}</span>
                      {isVolume && (
                        <span title={t('graphs.graph.coloredByValue')} style={{ width: 18, height: 18, borderRadius: '50%', background: 'linear-gradient(135deg, #440154, #3b528b, #21918c, #5ec962, #fde725)', opacity: ex.hidden ? 0.3 : 1 }} />
                      )}
                      {drawn && !isVolume && (
                        <label title={t('common.color')} style={{ width: 18, height: 18, borderRadius: '50%', background: ex.hidden ? 'transparent' : (ex.color || palette[0]), border: `2px solid ${ex.color || palette[0]}`, cursor: 'pointer', position: 'relative' }}>
                          <input type="color" value={ex.color || palette[0]} onChange={e => updateExpr(ex.id, { color: e.target.value })}
                            style={{ position: 'absolute', inset: 0, opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }} />
                        </label>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                        <input
                          ref={el => { inputs.current[ex.id] = el }}
                          value={ex.text}
                          spellCheck={false}
                          placeholder={index === expressions.length - 1 ? t('graphs.graph.typeExpression', { example: 'y = x^2' }) : ''}
                          onChange={e => updateExpr(ex.id, { text: e.target.value })}
                          onKeyDown={e => onKeyDown(e, ex, index)}
                          style={{ ...inputStyle, flex: 1, minWidth: 0, fontSize: 14, padding: '6px 8px', fontFamily: "'Cambria Math','STIX Two Math','Times New Roman',serif", borderColor: it.kind === 'error' ? '#e5484d' : 'var(--border, #333)' }}
                        />
                        {(drawn || isSlider) && (
                          <button title={ex.hidden ? t('common.show') : t('common.hide')} onClick={() => updateExpr(ex.id, { hidden: !ex.hidden })} style={iconButton}>
                            {ex.hidden ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                        )}
                        {(drawn || isSlider) && (
                          <button title={t('graphs.graph.options')} onClick={() => setOpenOptions(o => (o === ex.id ? null : ex.id))} style={{ ...iconButton, color: openOptions === ex.id ? 'var(--accent)' : iconButton.color }}>
                            <SlidersHorizontal size={14} />
                          </button>
                        )}
                        <button title={t('common.delete')} onClick={() => removeExpression(ex.id)} style={iconButton}><X size={14} /></button>
                      </div>

                      {it.kind === 'error' && <div style={{ fontSize: 11, color: '#e5484d', marginTop: 4 }}>{it.error}</div>}
                      {it.kind !== 'error' && (it.colorError || it.atError) && <div style={{ fontSize: 11, color: '#e5484d', marginTop: 4 }}>{it.colorError || it.atError}</div>}
                      {note && <div style={{ ...smallLabel, marginTop: 4 }}>{note}</div>}
                      {it.kind === 'value' && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>= {fmtNumber(it.f(P.paramValues(analysis)))}</div>}
                      {missing.length > 0 && it.kind !== 'error' && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 5, alignItems: 'center' }}>
                          <span style={smallLabel}>{t('graphs.graph.addSlider')}</span>
                          {missing.map(n => (
                            <button key={n} onClick={() => addSliders(ex.id, [n])} style={{ ...inputStyle, padding: '1px 8px', cursor: 'pointer', fontStyle: 'italic' }}>{n}</button>
                          ))}
                          {missing.length > 1 && <button onClick={() => addSliders(ex.id, missing)} style={{ ...inputStyle, padding: '1px 8px', cursor: 'pointer' }}>{t('graphs.graph.allSliders')}</button>}
                        </div>
                      )}

                      {isSlider && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 6 }}>
                          <NumberField value={slider.min} constant={constant} width={48} title={t('graphs.graph.leastValue')} onCommit={v => updateExpr(ex.id, { slider: { ...slider, min: v ?? SLIDER_DEFAULTS.min } })} />
                          <input type="range" min={Math.min(slider.min, slider.max)} max={Math.max(slider.min, slider.max)} step={slider.step || 'any'}
                            value={isFinite(it.literal) ? it.literal : 0}
                            onChange={e => updateExpr(ex.id, { text: `${ex.text.split('=')[0].trim()} = ${fmtNumber(+e.target.value)}` })}
                            style={{ flex: 1, minWidth: 0, accentColor: 'var(--accent)' }} />
                          <NumberField value={slider.max} constant={constant} width={48} title={t('graphs.graph.greatestValue')} onCommit={v => updateExpr(ex.id, { slider: { ...slider, max: v ?? SLIDER_DEFAULTS.max } })} />
                        </div>
                      )}
                      {it.kind === 'psurface' && (
                        <div style={{ display: 'grid', gap: 4, marginTop: 6, ...smallLabel }}>
                          {[['u', 'uMin', 'uMax', 2 * Math.PI], ['v', 'vMin', 'vMax', Math.PI]].map(([name, lo, hi, dflt]) => (
                            <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                              <NumberField value={ex[lo] ?? 0} constant={constant} width={62} onCommit={v => updateExpr(ex.id, { [lo]: v })} />
                              <span>≤ <i style={{ fontFamily: 'serif', fontSize: 13 }}>{name}</i> ≤</span>
                              <NumberField value={ex[hi] ?? dflt} constant={constant} width={62} onCommit={v => updateExpr(ex.id, { [hi]: v })} />
                            </div>
                          ))}
                        </div>
                      )}
                      {(it.kind === 'parametric' || it.kind === 'polar' || it.kind === 'curve3') && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 6, ...smallLabel }}>
                          <NumberField value={ex.min ?? 0} constant={constant} width={62} onCommit={v => updateExpr(ex.id, { min: v })} />
                          <span>≤ <i style={{ fontFamily: 'serif', fontSize: 13 }}>{it.kind === 'polar' ? 'θ' : 't'}</i> ≤</span>
                          <NumberField value={ex.max ?? 2 * Math.PI} constant={constant} width={62} onCommit={v => updateExpr(ex.id, { max: v })} />
                        </div>
                      )}

                      {openOptions === ex.id && (
                        <div style={{ marginTop: 8, padding: 8, borderRadius: 6, background: 'var(--bg-hover, #252530)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                          {curve && (
                            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                              <span style={{ ...smallLabel, width: 44 }}>{t('graphs.graph.line')}</span>
                              <select value={ex.style || 'solid'} onChange={e => updateExpr(ex.id, { style: e.target.value })} style={{ ...inputStyle, flex: 1 }}>
                                <option value="solid">{t('graphs.graph.solid')}</option>
                                <option value="dashed">{t('graphs.graph.dashed')}</option>
                                <option value="dotted">{t('graphs.graph.dotted')}</option>
                              </select>
                              <select value={ex.width || 2.5} onChange={e => updateExpr(ex.id, { width: +e.target.value })} style={{ ...inputStyle, width: 70 }} title={t('graphs.graph.thickness')}>
                                {[1.5, 2.5, 3.5, 5].map(w => <option key={w} value={w}>{t(`graphs.graph.widths.${w === 2.5 ? 'normal' : w < 2.5 ? 'thin' : w === 3.5 ? 'thick' : 'heavy'}`)}</option>)}
                              </select>
                            </div>
                          )}
                          {it.kind === 'region' && (
                            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                              <span style={{ ...smallLabel, width: 44 }}>{t('graphs.graph.fill')}</span>
                              <select value={ex.fill === 'hatched' ? 'hatched' : 'solid'} onChange={e => updateExpr(ex.id, { fill: e.target.value === 'hatched' ? 'hatched' : undefined })} style={{ ...inputStyle, flex: 1 }}
                                title={t('graphs.graph.hatchedTitle')}>
                                <option value="solid">{t('graphs.graph.solid')}</option>
                                <option value="hatched">{t('graphs.graph.hatched')}</option>
                              </select>
                            </div>
                          )}
                          {it.kind === 'curve3' && (
                            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                              <span style={{ ...smallLabel, width: 44 }}>{t('common.color')}</span>
                              <select value={surf.color === 'function' ? 'function' : 'line'} onChange={e => pickColor(e.target.value)} style={{ ...inputStyle, flex: 1 }}>
                                <option value="line">{t('graphs.graph.lineColor')}</option>
                                <option value="function">{t('graphs.graph.byFunction')}</option>
                              </select>
                            </div>
                          )}
                          {it.kind === 'point' && (
                            <>
                              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                <span style={{ ...smallLabel, width: 44 }}>{t('graphs.graph.label')}</span>
                                <input value={ex.label || ''} onChange={e => updateExpr(ex.id, { label: e.target.value })} placeholder={t('common.none')} style={{ ...inputStyle, flex: 1 }} />
                              </div>
                              <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                <input type="checkbox" checked={!!ex.showCoords} onChange={e => updateExpr(ex.id, { showCoords: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                                {t('graphs.graph.showCoords')}
                              </label>
                              {(it.dragX || it.dragY) && <div style={smallLabel}>{t('graphs.graph.dragSliders')}</div>}
                            </>
                          )}
                          {isSlider && (
                            <>
                              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                <span style={{ ...smallLabel, width: 44 }}>{t('graphs.graph.step')}</span>
                                <NumberField value={slider.step} constant={constant} width={70} placeholder={t('graphs.graph.any')} onCommit={v => updateExpr(ex.id, { slider: { ...slider, step: v > 0 ? v : undefined } })} />
                                <span style={{ ...smallLabel, marginLeft: 6 }}>{t('graphs.graph.speed')}</span>
                                <select value={slider.speed || 1} onChange={e => updateExpr(ex.id, { slider: { ...slider, speed: +e.target.value } })} style={{ ...inputStyle, width: 70 }}>
                                  {[0.25, 0.5, 1, 2, 4].map(s => <option key={s} value={s}>{s}×</option>)}
                                </select>
                              </div>
                              <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                <input type="checkbox" checked={!!slider.play} onChange={e => updateExpr(ex.id, { slider: { ...slider, play: e.target.checked } })} style={{ accentColor: 'var(--accent)' }} />
                                <Play size={11} /> {t('graphs.graph.play')}
                              </label>
                              <div style={smallLabel}>{t('graphs.graph.hideSlider')}</div>
                            </>
                          )}
                          {isField && (
                            <>
                              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                <span style={{ ...smallLabel, width: 44 }}>{t('graphs.graph.drawAs')}</span>
                                <select value={fieldOpts.draw} onChange={e => setField({ draw: e.target.value })} style={{ ...inputStyle, flex: 1 }}>
                                  {(it.kind === 'slope' ? ['slopes', 'streamlines'] : ['streamlines', 'arrows', 'particles', 'none'])
                                    .map(v => <option key={v} value={v}>{t(`graphs.graph.fieldDraw.${v}`)}</option>)}
                                </select>
                                <select value={fieldOpts.density} onChange={e => setField({ density: e.target.value })} style={{ ...inputStyle, width: 82 }} title={t('graphs.graph.density')}>
                                  <option value="sparse">{t('graphs.graph.sparse')}</option>
                                  <option value="normal">{t('graphs.graph.normal')}</option>
                                  <option value="dense">{t('graphs.graph.dense')}</option>
                                </select>
                              </div>
                              {it.kind !== 'slope' && (fieldOpts.draw === 'arrows' || fieldOpts.draw === 'streamlines') && (
                                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                  <span style={{ ...smallLabel, width: 44 }}>{t('common.color')}</span>
                                  <select value={fieldOpts.colorBy} onChange={e => setField({ colorBy: e.target.value })} style={{ ...inputStyle, flex: 1 }}>
                                    <option value="line">{t('graphs.graph.lineColor')}</option>
                                    <option value="magnitude">{t('graphs.graph.fainter')}</option>
                                  </select>
                                  {fieldOpts.draw === 'arrows' && (
                                    <select value={fieldOpts.length} onChange={e => setField({ length: e.target.value })} style={{ ...inputStyle, width: 104 }} title={t('graphs.graph.arrowLength')}>
                                      <option value="scaled">{t('graphs.graph.lengthByStrength')}</option>
                                      <option value="equal">{t('graphs.graph.oneLength')}</option>
                                    </select>
                                  )}
                                </div>
                              )}
                              {it.kind === 'vector' && (
                                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                  <span style={{ ...smallLabel, width: 44 }}>{t('graphs.graph.shade')}</span>
                                  <select value={fieldOpts.shade} onChange={e => setField({ shade: e.target.value })} style={{ ...inputStyle, flex: 1 }}>
                                    <option value="none">{t('graphs.graph.shadeNone')}</option>
                                    <option value="magnitude">{t('graphs.graph.shadeStrength')}</option>
                                    <option value="divergence">{t('graphs.graph.shadeDivergence')}</option>
                                    <option value="curl">{t('graphs.graph.shadeCurl')}</option>
                                  </select>
                                </div>
                              )}
                              {it.kind !== 'slope' && OVERLAYS.map(key => (
                                <div key={key} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                  <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer', flex: 1 }}>
                                    <input type="checkbox" checked={!!fieldOpts[key]} onChange={e => setField({ [key]: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                                    {key === 'equilibria' && it.kind === 'vector' ? t('graphs.graph.zeros') : t(`graphs.graph.overlays.${key}`)}
                                  </label>
                                  {fieldOpts[key] && (
                                    <select value={(ex.field?.steps || {})[key] || 0} title={t('graphs.graph.whenAppears')}
                                      onChange={e => setField({ steps: { ...(ex.field?.steps || {}), [key]: +e.target.value || undefined } })} style={{ ...inputStyle, width: 104 }}>
                                      <option value={0}>{t('graphs.graph.withLine')}</option>
                                      {Array.from({ length: 12 }, (_, i) => i + 1).map(n => <option key={n} value={n}>{t('graphs.graph.atStep', { n })}</option>)}
                                    </select>
                                  )}
                                </div>
                              ))}
                              <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                <input type="checkbox" checked={!!fieldOpts.clicks} onChange={e => setField({ clicks: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                                {it.kind === 'slope' ? t('graphs.graph.clickSolution') : t('graphs.graph.clickPath')}
                              </label>
                            </>
                          )}
                          {isSurface && (
                            <>
                              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                <span style={{ ...smallLabel, width: 44 }}>{t('common.color')}</span>
                                <select value={surf.color} onChange={e => pickColor(e.target.value)} style={{ ...inputStyle, flex: 1 }}>
                                  <option value="line">{t('graphs.graph.lineColor')}</option>
                                  <option value="height">{t('graphs.graph.byHeight')}</option>
                                  <option value="function">{t('graphs.graph.byFunction')}</option>
                                </select>
                                <select value={surf.detail} onChange={e => setSurface({ detail: e.target.value })} style={{ ...inputStyle, width: 84 }} title={t('graphs.graph.detail')}>
                                  <option value="normal">{t('graphs.graph.normal')}</option>
                                  <option value="fine">{t('graphs.graph.fine')}</option>
                                </select>
                              </div>
                              {it.kind !== 'implicit3' && (
                                <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                  <input type="checkbox" checked={surf.mesh !== false} onChange={e => setSurface({ mesh: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                                  {t('graphs.graph.mesh')}
                                </label>
                              )}
                              <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                <input type="checkbox" checked={!!surf.contours} onChange={e => setSurface({ contours: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                                {t('graphs.graph.contoursZ')}
                              </label>
                            </>
                          )}
                          {(isSurface || it.kind === 'curve3') && surf.color === 'function' && (
                            <>
                              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                <span style={{ ...smallLabel, width: 44 }}>{t('graphs.graph.by')}</span>
                                <input value={surf.colorBy || ''} spellCheck={false} aria-label={t('graphs.graph.colorBy')} placeholder={it.kind === 'curve3' ? 't' : 'x y z'} onChange={e => setSurface({ colorBy: e.target.value })}
                                  title={it.kind === 'curve3' ? t('graphs.graph.fnOfT') : it.kind === 'psurface' ? t('graphs.graph.fnOfUV') : t('graphs.graph.fnOfXYZ')}
                                  style={{ ...inputStyle, flex: 1, minWidth: 0, fontSize: 13, fontFamily: MATH_FONT }} />
                              </div>
                              <ColorScaleRow opts={surf} set={setSurface} constant={constant} />
                            </>
                          )}
                          {isVolume && (
                            <>
                              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                <span style={{ ...smallLabel, width: 44 }}>{t('graphs.graph.drawAs')}</span>
                                <select value={vol.draw} onChange={e => setVolume({ draw: e.target.value })} style={{ ...inputStyle, flex: 1 }}>
                                  <option value="slices">{t('graphs.graph.slices')}</option>
                                  <option value="levels">{t('graphs.graph.levelSurfaces')}</option>
                                  <option value="points">{t('graphs.graph.marks.points')}</option>
                                </select>
                                {vol.draw === 'points' ? (
                                  <select value={vol.density} onChange={e => setVolume({ density: e.target.value })} style={{ ...inputStyle, width: 84 }} title={t('graphs.graph.density')}>
                                    <option value="sparse">{t('graphs.graph.sparse')}</option>
                                    <option value="normal">{t('graphs.graph.normal')}</option>
                                    <option value="dense">{t('graphs.graph.dense')}</option>
                                  </select>
                                ) : (
                                  <select value={vol.detail} onChange={e => setVolume({ detail: e.target.value })} style={{ ...inputStyle, width: 84 }} title={t('graphs.graph.detail')}>
                                    <option value="normal">{t('graphs.graph.normal')}</option>
                                    <option value="fine">{t('graphs.graph.fine')}</option>
                                  </select>
                                )}
                              </div>
                              {vol.draw === 'slices' && ['x', 'y', 'z'].map(k => (
                                <div key={k} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                  <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer', width: 96 }}>
                                    <input type="checkbox" checked={vol.slices[k] !== false} onChange={e => setVolume({ slices: { ...vol.slices, [k]: e.target.checked } })} style={{ accentColor: 'var(--accent)' }} />
                                    {t('graphs.graph.sliceAt')} <i style={{ fontFamily: 'serif', fontSize: 13 }}>{k}</i> =
                                  </label>
                                  <input value={vol.at[k] ?? ''} spellCheck={false} placeholder={t('graphs.graph.middle')} disabled={vol.slices[k] === false}
                                    title={t('graphs.graph.sliceTitle')} onChange={e => setVolume({ at: { ...vol.at, [k]: e.target.value } })}
                                    style={{ ...inputStyle, flex: 1, minWidth: 0, fontSize: 13, fontFamily: MATH_FONT, opacity: vol.slices[k] === false ? 0.5 : 1 }} />
                                </div>
                              ))}
                              {vol.draw === 'slices' && (
                                <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                  <input type="checkbox" checked={!!vol.contours} onChange={e => setVolume({ contours: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                                  {t('graphs.graph.contoursValue')}
                                </label>
                              )}
                              {vol.draw === 'levels' && (
                                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                  <span style={{ ...smallLabel, width: 44 }}>{t('graphs.graph.levels')}</span>
                                  <select value={vol.levels} onChange={e => setVolume({ levels: +e.target.value })} style={{ ...inputStyle, width: 60 }} title={t('graphs.graph.levelsTitle')}>
                                    {[1, 2, 3, 4, 5, 7, 9].map(n => <option key={n} value={n}>{n}</option>)}
                                  </select>
                                  <span style={{ ...smallLabel, marginLeft: 6 }}>{t('common.opacity')}</span>
                                  <select value={vol.opacity} onChange={e => setVolume({ opacity: +e.target.value })} style={{ ...inputStyle, flex: 1 }}>
                                    {[[0.3, 'faint'], [0.5, 'half'], [0.75, 'mostly'], [1, 'solid']].map(([v, id]) => <option key={v} value={v}>{t(`graphs.graph.opacities.${id}`)}</option>)}
                                  </select>
                                </div>
                              )}
                              {vol.draw === 'points' && (
                                <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }} title={t('graphs.graph.sizeByValueTitle')}>
                                  <input type="checkbox" checked={vol.sizeBy !== false} onChange={e => setVolume({ sizeBy: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                                  {t('graphs.graph.sizeByValue')}
                                </label>
                              )}
                              <ColorScaleRow opts={vol} set={setVolume} constant={constant} />
                            </>
                          )}
                          {it.kind === 'point3' && (
                            <>
                              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                <span style={{ ...smallLabel, width: 44 }}>{t('graphs.graph.label')}</span>
                                <input value={ex.label || ''} onChange={e => updateExpr(ex.id, { label: e.target.value })} placeholder={t('common.none')} style={{ ...inputStyle, flex: 1 }} />
                              </div>
                              <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                <input type="checkbox" checked={!!ex.showCoords} onChange={e => updateExpr(ex.id, { showCoords: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                                {t('graphs.graph.showCoords')}
                              </label>
                            </>
                          )}
                          {it.kind === 'trajectory' && (
                            <>
                              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                <span style={{ ...smallLabel, width: 44 }}>{t('graphs.graph.runs')}</span>
                                <select value={ex.traj?.dir || 'forward'} onChange={e => updateExpr(ex.id, { traj: { ...(ex.traj || {}), dir: e.target.value } })} style={{ ...inputStyle, flex: 1 }}>
                                  <option value="forward">{t('graphs.graph.forward')}</option>
                                  <option value="backward">{t('graphs.graph.backward')}</option>
                                  <option value="both">{t('graphs.graph.both')}</option>
                                </select>
                              </div>
                              <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                <input type="checkbox" checked={!!ex.traj?.moving} onChange={e => updateExpr(ex.id, { traj: { ...(ex.traj || {}), moving: e.target.checked } })} style={{ accentColor: 'var(--accent)' }} />
                                {t('graphs.graph.dotRides')}
                              </label>
                            </>
                          )}
                          {drawn && (<>
                            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                              <span style={{ ...smallLabel, width: 44 }}>{t('graphs.graph.appears')}</span>
                              <select value={ex.step || 0} onChange={e => updateExpr(ex.id, stepPatch(ex, +e.target.value || undefined))} style={{ ...inputStyle, flex: 1 }}>
                                <option value={0}>{t('graphs.graph.withSlide')}</option>
                                {Array.from({ length: 12 }, (_, i) => i + 1).map(n => <option key={n} value={n}>{t('graphs.graph.atStep', { n })}</option>)}
                              </select>
                            </div>
                            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                              <span style={{ ...smallLabel, width: 44 }}>{t('graphs.graph.leaves')}</span>
                              <LeaveSelect ex={ex} onChange={until => updateExpr(ex.id, { until })} />
                            </div>
                          </>)}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
            <div style={{ padding: 10, borderTop: '1px solid var(--border, #333)', display: 'flex', gap: 6 }}>
              <button className="btn btn-secondary" onClick={() => addExpression(expressions[expressions.length - 1]?.id)} style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Plus size={13} /> {t('graphs.graph.expression')}
              </button>
              {!dims3 && (
                <button className="btn btn-secondary" onClick={addDataLine} disabled={!datasets?.length && !polls.length}
                  title={datasets?.length || polls.length ? t('graphs.graph.dataTitle') : t('graphs.graph.dataOffTitle')}
                  style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, opacity: datasets?.length || polls.length ? 1 : 0.5 }}>
                  <Plus size={13} /> {t('graphs.graph.data')}
                </button>
              )}
              <select value="" onChange={e => {
                const ex = (dims3 ? EXAMPLES_3D : EXAMPLES).find(([id]) => id === e.target.value)
                if (ex) addExpression(expressions[expressions.length - 1]?.id, ex[1], ex[2] || {})
                e.target.value = ''
              }}
                style={{ ...inputStyle, flex: 1, cursor: 'pointer' }} aria-label={t('graphs.graph.addExample')}>
                <option value="">{t('graphs.graph.addExampleMenu')}</option>
                {(dims3 ? EXAMPLES_3D : EXAMPLES).map(([id, text]) => <option key={id} value={id}>{t(`graphs.graph.${dims3 ? 'examples3' : 'examples'}.${id}`)}: {text}</option>)}
              </select>
            </div>
          </div>

          {/* Preview and the graph's settings */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <div ref={previewBox} style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary, #111)' }}>
              <div style={{ width: Math.round(elW * fitScale), height: Math.round(elH * fitScale), position: 'relative', outline: '1px solid var(--border, #333)', background: slideBg || (graph.theme === 'dark' ? '#1e1e2e' : '#ffffff') }}>
                <iframe
                  ref={frameRef}
                  title={t('graphs.graph.preview')}
                  sandbox="allow-scripts"
                  srcDoc={previewHtml}
                  onLoad={onPreviewLoad}
                  style={{ position: 'absolute', left: 0, top: 0, width: elW, height: elH, border: 'none', transform: `scale(${fitScale})`, transformOrigin: 'top left', background: 'transparent', display: 'block' }}
                />
              </div>
            </div>
            <div style={{ borderTop: '1px solid var(--border, #333)', padding: '10px 16px', display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 14, rowGap: 8, alignItems: 'center' }}>
              <span style={smallLabel}>{t('graphs.graph.view')}</span>
              {dims3 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)' }}>
                  {['x', 'y', 'z'].map(k => (
                    <span key={k} style={{ display: 'inline-flex', gap: 4, alignItems: 'center', marginRight: 6 }}>
                      <NumberField value={view[k + 'Min'] ?? DEFAULT_VIEW_3D[k + 'Min']} constant={constant} width={50} title={t('graphs.graph.least', { axis: k })} onCommit={v => v !== undefined && setView3({ [k + 'Min']: v })} />
                      <span>≤ <i style={{ fontFamily: 'serif' }}>{k}</i> ≤</span>
                      <NumberField value={view[k + 'Max'] ?? DEFAULT_VIEW_3D[k + 'Max']} constant={constant} width={50} title={t('graphs.graph.greatest', { axis: k })} onCommit={v => v !== undefined && setView3({ [k + 'Max']: v })} />
                    </span>
                  ))}
                  <button className="btn btn-secondary" style={{ fontSize: 11, padding: '3px 8px' }} onClick={() => update({ view: { ...DEFAULT_VIEW_3D }, camera: { ...DEFAULT_CAMERA } })}>{t('common.reset')}</button>
                  <span style={{ ...smallLabel, marginLeft: 4 }}>{t('graphs.graph.dragTurn')}</span>
                </div>
              ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)' }}>
                <NumberField value={view.xMin} constant={constant} width={58} title={t('graphs.graph.leftEdge')} onCommit={v => v !== undefined && setView({ xMin: v })} />
                <span>≤ <i style={{ fontFamily: 'serif' }}>x</i> ≤</span>
                <NumberField value={view.xMax} constant={constant} width={58} title={t('graphs.graph.rightEdge')} onCommit={v => v !== undefined && setView({ xMax: v })} />
                <span style={{ width: 8 }} />
                {equal ? (
                  <span title={t('graphs.graph.equalTitle')} style={smallLabel}>
                    {fmtNumber(shownY.yMin)} ≤ <i style={{ fontFamily: 'serif' }}>y</i> ≤ {fmtNumber(shownY.yMax)}
                  </span>
                ) : (
                  <>
                    <NumberField value={view.yMin} constant={constant} width={58} title={t('graphs.graph.bottomEdge')} onCommit={v => v !== undefined && setView({ yMin: v })} />
                    <span>≤ <i style={{ fontFamily: 'serif' }}>y</i> ≤</span>
                    <NumberField value={view.yMax} constant={constant} width={58} title={t('graphs.graph.topEdge')} onCommit={v => v !== undefined && setView({ yMax: v })} />
                  </>
                )}
                <button className="btn btn-secondary" style={{ fontSize: 11, padding: '3px 8px', marginLeft: 6 }}
                  onClick={() => update({ view: logAxes ? paddedView({ xMin: 1, xMax: 1000, yMin: 1, yMax: 1000 }, { xLog: graph.xScale === 'log', yLog: graph.yScale === 'log' }) : { ...DEFAULT_VIEW } })}>{t('common.reset')}</button>
                {hasData && <button className="btn btn-secondary" style={{ fontSize: 11, padding: '3px 8px' }} onClick={fitToData} title={t('graphs.graph.fitTitle')}>{t('graphs.graph.fit')}</button>}
                <span style={{ ...smallLabel, marginLeft: 4 }}>{t('graphs.graph.dragMove')}</span>
              </div>
              )}
              {!dims3 && <span style={smallLabel}>{t('graphs.graph.scales')}</span>}
              {!dims3 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)' }}>
                  {['x', 'y'].map(axis => (
                    <label key={axis} style={{ display: 'inline-flex', gap: 5, alignItems: 'center', marginRight: 8 }}>
                      <i style={{ fontFamily: 'serif' }}>{axis}</i>
                      <select value={graph[axis + 'Scale'] === 'log' ? 'log' : 'linear'} onChange={e => setScale(axis, e.target.value)} style={inputStyle} aria-label={t('graphs.graph.axisScale', { axis })}>
                        <option value="linear">{t('graphs.graph.linear')}</option>
                        <option value="log">{t('graphs.graph.log')}</option>
                      </select>
                    </label>
                  ))}
                  {logAxes && <span style={smallLabel}>{t('graphs.graph.logHint')}</span>}
                </div>
              )}
              <span style={smallLabel}>{t('common.show')}</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                {check('grid', t('graphs.graph.grid'))}
                {check('axes', t('graphs.graph.axes'))}
                {check('axisNumbers', t('graphs.graph.numbers'))}
                {!dims3 && !logAxes && check('equalScale', t('graphs.graph.equalScales'))}
                {check('showSliders', t('graphs.graph.showSliders'))}
                {check('lockView', dims3 ? t('graphs.graph.lockTurn') : t('graphs.graph.lockPan'), false)}
                {dims3 && check('spin', t('graphs.graph.spin'), false)}
                {colorDims && check('colorBar', t('graphs.graph.colorBars'))}
              </div>
              <span style={smallLabel}>{t('graphs.graph.axes')}</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                <input value={graph.xLabel || ''} onChange={e => update({ xLabel: e.target.value })} placeholder={t('graphs.graph.xLabel')} style={{ ...inputStyle, width: 130 }} />
                <input value={graph.yLabel || ''} onChange={e => update({ yLabel: e.target.value })} placeholder={t('graphs.graph.yLabel')} style={{ ...inputStyle, width: 130 }} />
                {dims3 && <input value={graph.zLabel || ''} onChange={e => update({ zLabel: e.target.value })} placeholder={t('graphs.graph.zLabel')} style={{ ...inputStyle, width: 130 }} />}
                <span style={{ ...smallLabel, marginLeft: 10 }}>{t('graphs.graph.colors')}</span>
                <select value={graph.theme || 'light'} onChange={e => update({ theme: e.target.value })} style={inputStyle}>
                  <option value="light">{t('graphs.graph.forLight')}</option>
                  <option value="dark">{t('graphs.graph.forDark')}</option>
                </select>
                <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={!graph.background || graph.background === 'transparent'}
                    onChange={e => update({ background: e.target.checked ? 'transparent' : (graph.theme === 'dark' ? '#1e1e2e' : '#ffffff') })} style={{ accentColor: 'var(--accent)' }} />
                  {t('graphs.graph.seeThrough')}
                </label>
                {graph.background && graph.background !== 'transparent' && (
                  <input type="color" value={graph.background} onChange={e => update({ background: e.target.value })}
                    style={{ width: 34, height: 24, border: '1px solid var(--border)', borderRadius: 4, padding: 1, background: 'none', cursor: 'pointer' }} />
                )}
              </div>
            </div>
            <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border, #333)', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button className="btn btn-secondary" onClick={onClose} style={{ fontSize: 12 }}>{t('common.cancel')}</button>
              <button className="btn btn-primary" onClick={() => onSave(graph)} style={{ fontSize: 12 }}>{isNew ? t('common.insert') : t('common.save')}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
