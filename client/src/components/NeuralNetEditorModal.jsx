// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The neural network editor. On the left, the spec, one layer a line, with
// its problems and its size; in the middle, the network on the slide's
// color, live: point at a layer for its card, click a layer to zoom in (its
// tensors, a channel, one unit), a block to open or close it, the trail or
// Esc to zoom out; under it, the view and how it's drawn. On the right, the
// card of what's pointed at or zoomed to, the steps, the settings and the
// network as PyTorch code.

import { useState, useRef, useMemo, useEffect, useLayoutEffect } from 'react'
import DiagramEditorFrame, { ui, Segmented, PanelTabs } from './DiagramEditorFrame'
import { NN_RT, NEURALNET_TEMPLATES, neuralNetModel, neuralNetFromTemplate, neuralNetPytorch, neuralNetStepCount } from '../utils/neuralNet'
import { useT } from '../i18n'

const Check = ({ checked, onChange, children, disabled }) => (
  <label style={{ ...ui.check, opacity: disabled ? 0.5 : 1 }}><input type="checkbox" checked={!!checked} disabled={disabled} onChange={e => onChange(e.target.checked)} style={{ accentColor: 'var(--accent)' }} /> {children}</label>
)
const Note = ({ children }) => <p style={{ ...ui.smallLabel, margin: 0, lineHeight: 1.45 }}>{children}</p>

// What the card in the panel looks like (the runtime writes its HTML)
const PANEL_CSS = `
.nn-panel-card .pxnn-card { color: var(--text-primary, #fff); font-size: 12px; line-height: 1.45 }
.nn-panel-card .fam { display: flex; align-items: center; gap: 6px; font-size: 10.5px; letter-spacing: .06em; text-transform: uppercase; color: var(--text-muted, #888) }
.nn-panel-card .fam i { display: inline-block; width: 10px; height: 10px; border-radius: 3px; border: 1px solid }
.nn-panel-card h3 { margin: 4px 0 6px; font-size: 15px; font-weight: 600 }
.nn-panel-card p { margin: 6px 0; color: var(--text-secondary, #ccc) }
.nn-panel-card dl { display: grid; grid-template-columns: auto 1fr; gap: 3px 12px; margin: 8px 0 }
.nn-panel-card dt { color: var(--text-muted, #888) }
.nn-panel-card dd { margin: 0; font-variant-numeric: tabular-nums }
.nn-panel-card .math { margin: 6px 0; padding: 7px 9px; border-radius: 6px; background: var(--bg-hover, #252530); font-family: 'Fira Code', 'JetBrains Mono', monospace; font-size: 11px; white-space: pre-wrap; overflow-wrap: anywhere }
.nn-panel-card .hint { color: var(--text-muted, #888); font-size: 11.5px }
.nn-panel-card .warn { color: #f5a524 }
.nn-panel-card .bar { height: 5px; border-radius: 3px; background: var(--bg-hover, #252530); overflow: hidden; margin-top: 6px }
.nn-panel-card .bar i { display: block; height: 100%; background: var(--accent, #6366f1) }
`

export default function NeuralNetEditorModal({ initial, slideBg, aspect, isNew, onSave, onClose }) {
  const t = useT()
  const R = NN_RT()
  const [d, setD] = useState(() => neuralNetModel(initial))
  const [spec, setSpec] = useState(d.spec)
  const [tab, setTab] = useState('card')
  const [preview, setPreview] = useState(null) // { step }
  const [place, setPlace] = useState({ path: '', depth: 0 })
  const [copied, setCopied] = useState('')
  const [, force] = useState(0)
  const past = useRef([]), future = useRef([]), lastKey = useRef(null)
  const startJson = useRef(JSON.stringify(d))
  const dialogRef = useRef(null), canvasRef = useRef(null), cardRef = useRef(null), specRef = useRef(null), api = useRef(null)

  useEffect(() => { dialogRef.current?.focus() }, [])

  // ---------- Changes and undo. A run of edits to one field is one undo step
  const edit = (fn, key = null) => {
    setD(prev => {
      const next = JSON.parse(JSON.stringify(prev))
      fn(next)
      const m = neuralNetModel(next)
      if (JSON.stringify(m) === JSON.stringify(prev)) return prev
      if (!key || key !== lastKey.current) { past.current.push(prev); future.current = [] }
      lastKey.current = key
      return m
    })
  }
  const undo = () => { if (!past.current.length) return; future.current.push(d); const m = past.current.pop(); setD(m); setSpec(m.spec); lastKey.current = null }
  const redo = () => { if (!future.current.length) return; past.current.push(d); const m = future.current.pop(); setD(m); setSpec(m.spec); lastKey.current = null }

  // The spec, parsed a moment after typing stops
  useEffect(() => {
    if (spec === d.spec) return
    const id = setTimeout(() => edit(m => { m.spec = spec }, 'spec'), 180)
    return () => clearTimeout(id)
  }, [spec]) // eslint-disable-line react-hooks/exhaustive-deps

  const ctx = useMemo(() => R.context(R.clean(d), d.open), [d]) // eslint-disable-line react-hooks/exhaustive-deps
  const M = ctx.M
  const total = neuralNetStepCount(d)

  // ---------- The live canvas: the runtime's viewer, given the network at
  // rest while editing, and with its steps while previewing them
  const restModel = useMemo(() => ({ ...d, steps: [] }), [d])
  const onChange = useRef(null)
  onChange.current = info => {
    setPlace({ path: info.path, depth: info.depth })
    // Blocks opened or closed by clicking stay that way on the slide
    if (!preview && JSON.stringify(info.open || {}) !== JSON.stringify(d.open)) edit(m => { m.open = info.open || {} })
  }
  useLayoutEffect(() => {
    if (!canvasRef.current) return
    api.current = R.attach(canvasRef.current, restModel, { editor: true, keys: true, aspect, card: cardRef.current, onChange: info => onChange.current?.(info) })
    return () => { api.current?.destroy(); api.current = null }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!api.current) return
    if (preview) { api.current.setModel(d, false); api.current.setStep(preview.step, preview.animate) }
    else api.current.setModel(restModel, true)
  }, [d, preview]) // eslint-disable-line react-hooks/exhaustive-deps

  const goStep = delta => setPreview(pv => {
    if (!pv) return pv
    const step = Math.min(total, Math.max(0, pv.step + delta))
    return step === pv.step ? pv : { step, animate: delta > 0 }
  })

  // ---------- Steps
  const groups = useMemo(() => [...new Set(M.groups.map(g => g.name))], [M])
  const stepWords = s => s.build ? t('diagrams.neuralnet.stepBuild') : s.pass === 'forward' ? t('diagrams.neuralnet.stepForward') : s.pass === 'backward' ? t('diagrams.neuralnet.stepBackward')
    : s.open != null ? t('diagrams.neuralnet.stepOpen', { name: s.open }) : s.close != null ? t('diagrams.neuralnet.stepClose', { name: s.close })
      : s.zoom ? t('diagrams.neuralnet.stepZoom', { path: s.zoom }) : t('diagrams.neuralnet.stepZoomOut')
  const broken = s => s.zoom ? !R.resolve(R.contextAll(R.clean(d)), s.zoom).ok : (s.open != null || s.close != null) ? !groups.includes(s.open ?? s.close) : false
  const addStep = s => edit(m => { m.steps.push(s) })
  const moveStep = (i, by) => edit(m => { const j = i + by; if (j < 0 || j >= m.steps.length) return; const [x] = m.steps.splice(i, 1); m.steps.splice(j, 0, x) })
  const removeStep = i => edit(m => { m.steps.splice(i, 1) })
  const nowWords = () => {
    if (!preview) return ''
    const st = R.stateAt(R.clean(d), preview.step)
    if (!preview.step) return t('diagrams.common.beforeAny')
    const entry = d.steps[st.entry]
    return entry ? stepWords(entry) + (st.k ? ` · ${st.k}` : '') : ''
  }

  // ---------- Keys
  const onKeyDown = ev => {
    const typing = ev.target.closest?.('input, textarea, select')
    const mod = ev.ctrlKey || ev.metaKey
    if (mod && !typing && ev.key.toLowerCase() === 'z') { ev.preventDefault(); ev.shiftKey ? redo() : undo(); return }
    if (typing || mod || ev.altKey) return
    if (preview) {
      if (ev.key === 'ArrowRight' || ev.key === ' ' || ev.key === 'PageDown') { ev.preventDefault(); goStep(1) }
      else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); goStep(-1) }
      else if (ev.key === 'Escape' && !place.depth) setPreview(null)
    }
  }
  const selectLine = n => {
    const ta = specRef.current
    if (!ta) return
    const lines = ta.value.split('\n')
    let start = 0
    for (let i = 0; i < n - 1 && i < lines.length; i++) start += lines[i].length + 1
    ta.focus(); ta.setSelectionRange(start, start + (lines[n - 1] || '').length)
    const lh = parseFloat(getComputedStyle(ta).lineHeight) || 18
    ta.scrollTop = Math.max(0, (n - 4) * lh)
  }

  const current = () => neuralNetModel({ ...d, spec })
  const save = () => onSave(current())
  const cancel = () => {
    if (JSON.stringify(current()) !== startJson.current && !confirm(t('diagrams.common.discardDiagram'))) return
    onClose()
  }
  const loadTemplate = key => {
    if (JSON.stringify(current()) !== startJson.current && !confirm(t('diagrams.common.replaceDiagram'))) return
    const tp = neuralNetFromTemplate(key, { dark: d.theme !== 'light' })
    api.current?.zoom('')
    setSpec(tp.spec)
    edit(m => { Object.assign(m, tp, { stepStart: d.stepStart, explore: d.explore }) })
    setPreview(null)
  }
  const copy = async (text, what) => {
    try { await navigator.clipboard.writeText(text); setCopied(what); setTimeout(() => setCopied(''), 1500) }
    catch (e) { alert(t('diagrams.common.copyFailed', { message: e.message })) }
  }

  const weighted = M.nodes.filter(n => n.params > 0).length
  const status = M.errors.length ? t('diagrams.neuralnet.problems', { count: M.errors.length }) : t('diagrams.neuralnet.stats', { params: M.total.toLocaleString('en-US'), layers: weighted })
  const hint = preview ? t('diagrams.common.previewHint') : place.depth ? t('diagrams.neuralnet.hintZoomed') : t('diagrams.neuralnet.hint')
  const views = ['blocks', 'tensors', 'neurons', 'table']

  return (
    <DiagramEditorFrame
      title={t('diagrams.neuralnet.title')} hint={hint} dialogRef={dialogRef} onKeyDown={onKeyDown} help="tutorials/neural-networks"
      templates={NEURALNET_TEMPLATES.map(tp => ({ ...tp, name: t(`diagrams.neuralnet.templates.${tp.key}`) }))} onTemplate={loadTemplate}
      actions={<>
        <button className="btn btn-secondary" style={ui.smallButton} disabled={!!preview || !past.current.length} onClick={undo} title={t('diagrams.common.undoKeys', { keys: 'Ctrl+Z' })}>{t('common.undo')}</button>
        <button className="btn btn-secondary" style={ui.smallButton} disabled={!!preview || !future.current.length} onClick={redo} title={t('diagrams.common.redoKeys', { keys: 'Ctrl+Shift+Z' })}>{t('common.redo')}</button>
        {preview
          ? <button className="btn btn-primary" style={ui.smallButton} onClick={() => setPreview(null)}>{t('diagrams.common.backToEditing')}</button>
          : <button className="btn btn-primary" style={ui.smallButton} disabled={!d.steps.length} onClick={() => setPreview({ step: 0, animate: false })}>{t('diagrams.common.previewBuild')}</button>}
      </>}
      leftWidth={300}
      left={<div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: 10, gap: 8, boxSizing: 'border-box' }}>
        <div style={ui.sectionTitle}>{t('diagrams.neuralnet.spec')}</div>
        <textarea ref={specRef} value={spec} spellCheck={false} aria-label={t('diagrams.neuralnet.specLabel')} disabled={!!preview}
          placeholder={'input 1x28x28\nconv 32 k3\nrelu\nmaxpool 2\nflatten\nlinear 10'}
          onChange={e => setSpec(e.target.value)}
          onKeyDown={e => { if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); e.target.setRangeText('  ', e.target.selectionStart, e.target.selectionEnd, 'end'); setSpec(e.target.value) } }}
          style={{ ...ui.input, flex: 1, minHeight: 160, resize: 'none', fontFamily: ui.mono, fontSize: 12, lineHeight: 1.5, whiteSpace: 'pre', overflow: 'auto', tabSize: 2 }} />
        <div role="status" style={{ ...ui.smallLabel, color: M.errors.length ? ui.warn : 'var(--text-muted, #888)' }}>{status}</div>
        {M.errors.length > 0 && <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 180, overflowY: 'auto' }}>
          {M.errors.map((e, i) => (
            <button key={i} type="button" onClick={() => selectLine(e.line)}
              style={{ textAlign: 'left', fontSize: 11.5, lineHeight: 1.4, padding: '5px 7px', borderRadius: 5, cursor: 'pointer', border: '1px solid rgba(245,165,36,0.45)', background: 'rgba(245,165,36,0.08)', color: 'var(--text-primary, #fff)' }}>
              <b>{t('diagrams.neuralnet.line', { n: e.line })}</b> · {e.msg}
            </button>
          ))}
        </div>}
      </div>}
      rightWidth={330}
      right={<>
        <style>{PANEL_CSS}</style>
        <PanelTabs value={tab} onChange={setTab} tabs={[['card', t('diagrams.neuralnet.tabs.card')], ['steps', t('diagrams.common.steps')], ['settings', t('diagrams.neuralnet.tabs.settings')], ['pytorch', 'PyTorch']]} />
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '12px 14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div ref={cardRef} className="nn-panel-card" style={{ display: tab === 'card' ? 'block' : 'none' }} />
          {tab === 'steps' && <section style={{ ...ui.section, opacity: preview ? 0.5 : 1, pointerEvents: preview ? 'none' : undefined }}>
            <div style={{ ...ui.sectionTitle, display: 'flex', justifyContent: 'space-between' }}>{t('diagrams.common.steps')}<span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>{t('diagrams.neuralnet.slideSteps', { count: total })}</span></div>
            {!d.steps.length && <Note>{t('diagrams.common.noStepsYet')}</Note>}
            {d.steps.map((s, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '18px minmax(0, 1fr) auto', gap: 6, alignItems: 'center', padding: '5px 7px', borderRadius: 6, border: `1px solid ${broken(s) ? 'rgba(245,165,36,0.55)' : 'var(--border, #333)'}`, background: 'var(--bg-hover, #252530)' }}>
                <b style={{ color: 'var(--text-muted, #888)', textAlign: 'center' }}>{i + 1}</b>
                <span style={{ overflowWrap: 'anywhere', color: broken(s) ? ui.warn : 'var(--text-primary, #fff)' }} title={broken(s) ? t('diagrams.neuralnet.brokenStep') : undefined}>{stepWords(s)}</span>
                <span style={{ display: 'flex', gap: 2 }}>
                  <button type="button" style={ui.iconButton} disabled={!i} onClick={() => moveStep(i, -1)} aria-label={t('diagrams.common.earlier')} title={t('diagrams.common.earlier')}>↑</button>
                  <button type="button" style={ui.iconButton} disabled={i === d.steps.length - 1} onClick={() => moveStep(i, 1)} aria-label={t('diagrams.common.later')} title={t('diagrams.common.later')}>↓</button>
                  <button type="button" style={ui.iconButton} onClick={() => removeStep(i)} aria-label={t('diagrams.common.removeStep', { n: i + 1 })} title={t('common.remove')}>✕</button>
                </span>
              </div>
            ))}
            <div style={{ ...ui.sectionTitle, marginTop: 6 }}>{t('diagrams.neuralnet.addStep')}</div>
            <div style={ui.row}>
              <button className="btn btn-secondary" style={ui.smallButton} disabled={d.view === 'table'} onClick={() => addStep({ build: true })}>{t('diagrams.neuralnet.stepBuild')}</button>
              <button className="btn btn-secondary" style={ui.smallButton} disabled={d.view === 'table'} onClick={() => addStep({ pass: 'forward' })}>{t('diagrams.neuralnet.stepForward')}</button>
              <button className="btn btn-secondary" style={ui.smallButton} disabled={d.view === 'table'} onClick={() => addStep({ pass: 'backward' })}>{t('diagrams.neuralnet.stepBackward')}</button>
            </div>
            <div style={ui.row}>
              <button className="btn btn-secondary" style={ui.smallButton} disabled={!place.depth} onClick={() => addStep({ zoom: place.path })}>{t('diagrams.neuralnet.zoomHereStep')}</button>
              <button className="btn btn-secondary" style={ui.smallButton} onClick={() => addStep({ zoom: '' })}>{t('diagrams.neuralnet.stepZoomOut')}</button>
            </div>
            {groups.length > 0 && <div style={ui.row}>
              <select value="" aria-label={t('diagrams.neuralnet.openBlock')} style={{ ...ui.input, width: 'auto', flex: 1 }} onChange={e => { const [kind, ...name] = e.target.value.split(':'); if (kind) addStep({ [kind]: name.join(':') }) }}>
                <option value="" disabled>{t('diagrams.neuralnet.openBlock')}</option>
                {groups.map(g => <option key={'o' + g} value={'open:' + g}>{t('diagrams.neuralnet.stepOpen', { name: g })}</option>)}
                {groups.map(g => <option key={'c' + g} value={'close:' + g}>{t('diagrams.neuralnet.stepClose', { name: g })}</option>)}
              </select>
            </div>}
            <Note>{t('diagrams.neuralnet.stepsNote')}</Note>
            {d.steps.length > 0 && <label style={{ ...ui.row, gap: 8 }}><span style={ui.smallLabel}>{t('diagrams.common.firstStepAt')}</span>
              <input type="number" min={1} max={1000} value={d.stepStart} style={{ ...ui.input, width: 64 }} onChange={e => { const n = Math.round(+e.target.value); if (n >= 1 && n <= 1000) edit(m => { m.stepStart = n }, 'start') }} /></label>}
          </section>}
          {tab === 'settings' && <>
            <section style={ui.section}>
              <div style={ui.sectionTitle}>{t('common.title')}</div>
              <input value={d.title} maxLength={80} aria-label={t('common.title')} style={ui.input} onChange={e => edit(m => { m.title = e.target.value }, 'title')} />
              <Note>{t('diagrams.neuralnet.titleNote')}</Note>
            </section>
            <section style={ui.section}>
              <div style={ui.sectionTitle}>{t('diagrams.common.colorsTitle')}</div>
              <Segmented label={t('diagrams.common.colorsTitle')} value={d.theme} onChange={v => edit(m => { m.theme = v })} options={[['dark', t('diagrams.common.forDark')], ['light', t('diagrams.common.forLight')]]} />
            </section>
            <section style={ui.section}>
              <div style={ui.sectionTitle}>{t('diagrams.neuralnet.onSlide')}</div>
              <Note>{d.zoom ? t('diagrams.neuralnet.restingAt', { path: d.zoom }) : t('diagrams.neuralnet.restingWhole')}</Note>
              <div style={ui.row}>
                <button className="btn btn-secondary" style={ui.smallButton} disabled={!place.depth || place.path === d.zoom} onClick={() => edit(m => { m.zoom = place.path })}>{t('diagrams.neuralnet.restHere')}</button>
                <button className="btn btn-secondary" style={ui.smallButton} disabled={!d.zoom} onClick={() => edit(m => { m.zoom = '' })}>{t('diagrams.neuralnet.restWhole')}</button>
              </div>
              <Note>{t('diagrams.neuralnet.blocksNote')}</Note>
            </section>
            <section style={ui.section}>
              <div style={ui.sectionTitle}>{t('diagrams.neuralnet.explore')}</div>
              <Segmented label={t('diagrams.neuralnet.explore')} value={d.explore} onChange={v => edit(m => { m.explore = v })} options={[['all', t('diagrams.neuralnet.exploreAll')], ['none', t('diagrams.neuralnet.exploreNone')]]} />
              <Note>{t('diagrams.neuralnet.exploreNote')}</Note>
            </section>
          </>}
          {tab === 'pytorch' && <section style={ui.section}>
            <div style={ui.row}>
              <button className="btn btn-secondary" style={ui.smallButton} disabled={!!M.errors.length} onClick={() => copy(neuralNetPytorch(d), 'py')}>{copied === 'py' ? t('common.copied') : t('diagrams.neuralnet.copyCode')}</button>
            </div>
            <pre style={{ margin: 0, padding: 10, borderRadius: 6, background: 'var(--bg-hover, #252530)', fontFamily: ui.mono, fontSize: 11, lineHeight: 1.5, overflow: 'auto', maxHeight: 560, color: 'var(--text-primary, #fff)' }}>{neuralNetPytorch(d)}</pre>
            <Note>{t('diagrams.neuralnet.pytorchNote')}</Note>
          </section>}
        </div>
      </>}
      onCancel={cancel} onSave={save} saveLabel={isNew ? t('common.insert') : t('common.save')}
    >
      <div style={{ flex: 1, minHeight: 0, position: 'relative', borderRadius: 6, overflow: 'hidden', background: slideBg, boxShadow: '0 0 0 1px var(--border, #333)' }}>
        <div ref={canvasRef} style={{ position: 'absolute', inset: '4%' }} />
      </div>
      <div style={{ ...ui.row, fontSize: 12.5, color: 'var(--text-secondary, #ccc)', gap: 12, opacity: place.depth && !preview ? 0.5 : 1 }}>
        {preview ? <>
          <button className="btn btn-secondary" style={ui.smallButton} onClick={() => goStep(-1)} disabled={preview.step <= 0} aria-label={t('diagrams.common.previousStep')}>◀</button>
          <span style={{ minWidth: 92, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>{t('diagrams.common.stepOf', { n: preview.step, total })}</span>
          <button className="btn btn-secondary" style={ui.smallButton} onClick={() => goStep(1)} disabled={preview.step >= total} aria-label={t('diagrams.common.nextStep')}>▶</button>
          <span style={ui.smallLabel}>{nowWords()}</span>
        </> : <>
          <Segmented label={t('diagrams.neuralnet.view')} value={d.view} onChange={v => { api.current?.zoom(''); edit(m => { m.view = v }) }} options={views.map(v => [v, t(`diagrams.neuralnet.views.${v}`)])} />
          <label style={{ ...ui.row, gap: 6, opacity: d.view === 'blocks' ? 1 : 0.5 }}><span style={ui.smallLabel}>{t('diagrams.neuralnet.flow')}</span>
            <select value={d.flow} disabled={d.view !== 'blocks'} style={{ ...ui.input, width: 'auto' }} onChange={e => edit(m => { m.flow = e.target.value })}>
              {['down', 'up', 'right'].map(f => <option key={f} value={f}>{t(`diagrams.neuralnet.flows.${f}`)}</option>)}
            </select>
          </label>
          <Check checked={d.fold} disabled={d.view !== 'blocks'} onChange={v => edit(m => { m.fold = v })}>{t('diagrams.neuralnet.fold')}</Check>
          <Check checked={d.shapes} disabled={d.view !== 'blocks'} onChange={v => edit(m => { m.shapes = v })}>{t('diagrams.neuralnet.shapes')}</Check>
        </>}
      </div>
    </DiagramEditorFrame>
  )
}
