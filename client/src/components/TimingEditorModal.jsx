// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The timing diagram editor. On the left, the WaveJSON, with what's wrong
// with it under it and the wave characters below that; in the middle, the
// diagram WaveDrom draws, on the slide's color; on the right, its colors and
// the steps that reveal its waveforms cycle by cycle. Preview build steps
// through the diagram as the presented slide will.

import { useState, useRef, useMemo, useLayoutEffect, useEffect } from 'react'
import { X } from 'lucide-react'
import { TIMING_TEMPLATES, timingSvg, drawTiming, timingModel, stepsByCycle } from '../utils/timingDiagram'
import { DIAGRAM_CSS, applyDiagramStep } from '../utils/diagramCore'
import { safeSvg } from '../utils/safeHtml'
import { useT, Trans } from '../i18n'

const inputStyle = {
  padding: '5px 7px', background: 'var(--bg-hover, #252530)', border: '1px solid var(--border, #333)', borderRadius: 4,
  color: 'var(--text-primary, #fff)', fontSize: 12, boxSizing: 'border-box', width: '100%', minWidth: 0,
}
const mono = "'Fira Code','JetBrains Mono',monospace"
const smallLabel = { fontSize: 11, color: 'var(--text-muted, #888)' }
const sectionTitle = { fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted, #888)' }
const iconButton = { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted, #888)', padding: 3, display: 'flex', alignItems: 'center' }
const smallButton = { fontSize: 12, padding: '4px 10px' }
const section = { display: 'flex', flexDirection: 'column', gap: 7 }
const row = { display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }
const numInput = { ...inputStyle, width: 58, textAlign: 'center', padding: '3px 4px' }
const WARN = '#f5a524'

// The wave characters, as WaveDrom reads them
const WAVE_KEYS = [
  ['p n', 'clock'],
  ['0 1', 'lowHigh'],
  ['l h', 'sharp'],
  ['x', 'unknown'],
  ['z', 'impedance'],
  ['= 2–9', 'bus'],
  ['.', 'same'],
  ['|', 'gap'],
  ['u d', 'pulled'],
]

function Segmented({ value, onChange, options, label }) {
  return (
    <div role="group" aria-label={label} style={{ display: 'inline-flex', padding: 2, gap: 2, borderRadius: 6, border: '1px solid var(--border, #333)', background: 'var(--bg-hover, #252530)' }}>
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}
          style={{ border: 'none', borderRadius: 4, padding: '3px 9px', fontSize: 12, cursor: 'pointer', color: value === v ? '#fff' : 'var(--text-secondary, #ccc)', background: value === v ? 'var(--accent, #6366f1)' : 'none' }}>
          {text}
        </button>
      ))}
    </div>
  )
}

export default function TimingEditorModal({ initial, slideBg, isNew, onSave, onClose }) {
  const t = useT()
  const [d, setD] = useState(() => timingModel(initial))
  const [shown, setShown] = useState(d) // what's drawn: the source a moment after typing stops
  const [preview, setPreview] = useState(null) // { step, animate, n }
  const [every, setEvery] = useState(1)
  const [copied, setCopied] = useState('')
  const startJson = useRef(JSON.stringify(d))
  const dialogRef = useRef(null), previewRef = useRef(null), textRef = useRef(null)

  useEffect(() => { dialogRef.current?.focus() }, [])
  // Drawing waits for a pause in typing; settings change it at once
  useEffect(() => {
    if (d.source === shown.source) { setShown(d); return }
    const timer = setTimeout(() => setShown(d), 180)
    return () => clearTimeout(timer)
  }, [d]) // eslint-disable-line react-hooks/exhaustive-deps

  const edit = changes => setD(prev => ({ ...prev, ...changes }))
  const draw = useMemo(() => drawTiming({ ...shown, id: 'editor' }), [shown])
  const err = draw.error || null
  const cycles = draw.lanes ? draw.lanes.cycles : 0
  const svg = useMemo(() => safeSvg(timingSvg({ ...shown, id: 'editor' })), [shown])

  // ---------- Preview build
  const steps = shown.steps.length
  const previewSvg = useMemo(() => (preview ? timingSvg({ ...shown, id: 'editor' }, { deck: 'editor' }) : ''), [preview != null, shown]) // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (preview && previewRef.current) applyDiagramStep(previewRef.current, preview.step, preview.animate, false)
  }, [preview, previewSvg])
  const goStep = delta => setPreview(pv => {
    if (!pv) return pv
    const step = Math.min(steps, Math.max(0, pv.step + delta))
    return step === pv.step ? pv : { step, animate: delta > 0, n: pv.n + 1 }
  })

  const onKeyDown = ev => {
    // Nothing here reaches the editor's own shortcuts (Delete, Ctrl+Z, …)
    ev.stopPropagation()
    if (ev.target.closest?.('input, textarea, select') || ev.metaKey || ev.ctrlKey || ev.altKey) return
    if (preview) {
      if (ev.key === 'ArrowRight' || ev.key === ' ' || ev.key === 'PageDown') { ev.preventDefault(); goStep(1) }
      else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); goStep(-1) }
      else if (ev.key === 'Escape') setPreview(null)
    }
  }

  const save = () => { if (!drawTiming({ ...d, id: 'editor' }).error) onSave(timingModel(d)) }
  const cancel = () => {
    if (JSON.stringify(d) !== startJson.current && !confirm(t('graphs.timing.discard'))) return
    onClose()
  }
  const loadTemplate = key => {
    const tpl = TIMING_TEMPLATES.find(x => x.key === key)
    if (!tpl) return
    if (d.source.trim() && d.source !== tpl.source && JSON.stringify(d) !== startJson.current && !confirm(t('graphs.timing.replaceTemplate'))) return
    setD(prev => ({ ...prev, source: tpl.source, steps: [], revealFrom: 0 }))
    setShown(prev => ({ ...prev, source: tpl.source, steps: [], revealFrom: 0 }))
  }
  const copy = async (text, what) => {
    try { await navigator.clipboard.writeText(text); setCopied(what); setTimeout(() => setCopied(''), 1500) }
    catch (e) { alert(t('graphs.timing.copyFailed', { message: e.message })) }
  }
  const setStep = (i, changes) => edit({ steps: d.steps.map((s, j) => (j === i ? { ...s, ...changes } : s)) })
  const nextTo = () => Math.min(cycles || 1, Math.max(d.revealFrom, ...d.steps.map(s => s.to)) + 1)

  // Where the slide will put a step's cursor, for the steps' list
  const hint = preview
    ? t('graphs.timing.previewHint')
    : err ? '' : draw.kind === 'reg' ? t('graphs.timing.regHint')
      : draw.kind === 'assign' ? t('graphs.timing.assignHint') : t('graphs.timing.cyclesHint', { count: cycles })

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <style>{DIAGRAM_CSS}</style>
      <div ref={dialogRef} role="dialog" aria-label={t('graphs.timing.title')} tabIndex={-1} onKeyDown={onKeyDown}
        style={{ background: 'var(--bg-card, #1e1e2e)', borderRadius: 12, width: 'min(1360px, 96vw)', height: 'min(860px, 94vh)', display: 'flex', flexDirection: 'column', border: '1px solid var(--border, #333)', overflow: 'hidden', outline: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 16px', borderBottom: '1px solid var(--border, #333)', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary, #fff)' }}>{t('graphs.timing.title')}</span>
          <span role="status" style={{ ...smallLabel, fontSize: 12, flex: '1 1 260px', minWidth: 0 }}>{hint}</span>
          <div style={row}>
            <select aria-label={t('graphs.timing.templateLabel')} value="" disabled={!!preview} onChange={e => loadTemplate(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
              <option value="" disabled>{t('graphs.timing.startFrom')}</option>
              {TIMING_TEMPLATES.map(tpl => <option key={tpl.key} value={tpl.key}>{tpl.name}</option>)}
            </select>
            {preview
              ? <button className="btn btn-primary" style={smallButton} onClick={() => setPreview(null)}>{t('graphs.timing.backToEditing')}</button>
              : <button className="btn btn-primary" style={smallButton} onClick={() => setPreview({ step: 0, animate: false, n: 0 })} disabled={!!err}>{t('graphs.timing.previewBuild')}</button>}
          </div>
          <a href="/#docs/tutorials/timing-diagrams" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: 'var(--text-muted, #888)' }}>{t('graphs.timing.howTo')}</a>
          <button onClick={cancel} aria-label={t('common.close')} style={iconButton}><X size={18} /></button>
        </div>

        <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          {/* The WaveJSON */}
          <div style={{ width: 'min(430px, 36%)', flex: 'none', borderRight: '1px solid var(--border, #333)', display: 'flex', flexDirection: 'column', minHeight: 0, opacity: preview ? 0.5 : 1 }}>
            <textarea ref={textRef} value={d.source} disabled={!!preview} spellCheck={false} autoCapitalize="off" autoComplete="off" aria-label="WaveJSON" aria-invalid={!!err}
              onChange={e => edit({ source: e.target.value })}
              onKeyDown={e => {
                if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const el = e.target, a = el.selectionStart; el.setRangeText('  ', a, el.selectionEnd, 'end'); edit({ source: el.value }) }
              }}
              style={{ flex: 1, minHeight: 0, resize: 'none', border: 'none', outline: 'none', padding: '12px 14px', background: 'var(--bg-card, #1e1e2e)', color: 'var(--text-primary, #fff)', fontFamily: mono, fontSize: 12.5, lineHeight: 1.55, whiteSpace: 'pre', overflow: 'auto', tabSize: 2 }} />
            {err && <div role="alert" style={{ padding: '8px 12px', borderTop: '1px solid rgba(245,165,36,0.5)', color: WARN, fontSize: 12, lineHeight: 1.45 }}>{err}</div>}
            <details style={{ borderTop: '1px solid var(--border, #333)', padding: '8px 12px', fontSize: 12, color: 'var(--text-secondary, #ccc)' }}>
              <summary style={{ cursor: 'pointer', ...sectionTitle }}>{t('graphs.timing.waveChars')}</summary>
              <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 10px', marginTop: 8 }}>
                {WAVE_KEYS.map(([k, id]) => [<code key={k + 'k'} style={{ fontFamily: mono, color: 'var(--text-primary, #fff)' }}>{k}</code>, <span key={k + 't'}>{t(`graphs.timing.waveRows.${id}`)}</span>])}
              </div>
              <p style={{ margin: '8px 0 0', lineHeight: 1.45 }}><Trans k="graphs.timing.waveNote" vars={{ signal: "{ name: 'clk', wave: 'p...' }", space: '{}', group: "['Name', …]" }} components={{ a: <code style={{ fontFamily: mono }} />, b: <code style={{ fontFamily: mono }} />, c: <code style={{ fontFamily: mono }} /> }} /></p>
            </details>
          </div>

          {/* The diagram */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', padding: 14, gap: 8 }}>
            <div style={{ flex: 1, minHeight: 0, position: 'relative', borderRadius: 6, overflow: 'hidden', background: slideBg, boxShadow: '0 0 0 1px var(--border, #333)' }}>
              {preview
                ? <div ref={previewRef} style={{ position: 'absolute', inset: '5%' }} dangerouslySetInnerHTML={{ __html: previewSvg }} />
                : <div style={{ position: 'absolute', inset: '5%', opacity: err ? 0.35 : 1 }} dangerouslySetInnerHTML={{ __html: svg }} />}
            </div>
            {preview && (
              <div style={{ ...row, fontSize: 12.5, color: 'var(--text-secondary, #ccc)' }}>
                <button className="btn btn-secondary" style={smallButton} onClick={() => goStep(-1)} disabled={preview.step <= 0} aria-label={t('graphs.timing.previousStep')}>◀</button>
                <span style={{ minWidth: 92, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>{t('graphs.timing.stepOf', { step: preview.step, steps })}</span>
                <button className="btn btn-secondary" style={smallButton} onClick={() => goStep(1)} disabled={preview.step >= steps} aria-label={t('graphs.timing.nextStep')}>▶</button>
                {!steps && <span style={smallLabel}>{t('graphs.timing.allAtOnceHint')}</span>}
              </div>
            )}
          </div>

          {/* Colors and steps */}
          <div style={{ width: 300, flex: 'none', borderLeft: '1px solid var(--border, #333)', overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 18, fontSize: 12, color: 'var(--text-secondary, #ccc)', opacity: preview ? 0.5 : 1, pointerEvents: preview ? 'none' : undefined }}>
            <section style={section}>
              <div style={sectionTitle}>{t('graphs.timing.colors')}</div>
              <Segmented label={t('graphs.timing.colors')} value={d.theme} onChange={v => edit({ theme: v })} options={[['dark', t('graphs.timing.forDark')], ['light', t('graphs.timing.forLight')]]} />
              <span style={smallLabel}>{t('graphs.timing.colorsHint')}</span>
            </section>

            <section style={section}>
              <div style={sectionTitle}>{t('graphs.timing.steps')}</div>
              {draw.kind && draw.kind !== 'signal'
                ? <span style={smallLabel}>{t('graphs.timing.onlyWaveforms')}</span>
                : <>
                  <div style={row}>
                    <span>{t('graphs.timing.beforeFirst')}</span>
                    <input type="number" min={0} max={cycles} step={0.5} value={d.revealFrom} aria-label={t('graphs.timing.beforeFirstLabel')}
                      onChange={e => edit({ revealFrom: Math.max(0, Number(e.target.value) || 0) })} style={numInput} />
                    <span>{t('graphs.timing.cyclesUnit')}</span>
                  </div>
                  {d.steps.map((s, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: 'auto 58px minmax(0, 1fr) auto', gap: 6, alignItems: 'center' }}>
                      <span style={{ ...smallLabel, minWidth: 34 }}>{t('graphs.timing.stepTo', { n: i + 1 })}</span>
                      <input type="number" min={0} max={cycles} step={0.5} value={s.to} aria-label={t('graphs.timing.stepToLabel', { n: i + 1 })}
                        onChange={e => setStep(i, { to: Math.max(0, Number(e.target.value) || 0) })} style={numInput} />
                      <input value={s.caption} placeholder={t('graphs.timing.caption')} aria-label={t('graphs.timing.captionLabel', { n: i + 1 })} maxLength={300}
                        onChange={e => setStep(i, { caption: e.target.value })} style={inputStyle} />
                      <button type="button" aria-label={t('graphs.timing.removeStep', { n: i + 1 })} title={t('common.remove')} onClick={() => edit({ steps: d.steps.filter((_, j) => j !== i) })} style={iconButton}><X size={14} /></button>
                    </div>
                  ))}
                  <div style={row}>
                    <button className="btn btn-secondary" style={smallButton} disabled={!!err || d.steps.length >= 200} onClick={() => edit({ steps: [...d.steps, { to: nextTo(), caption: '' }] })}>{t('graphs.timing.addStep')}</button>
                    {d.steps.length > 0 && <button className="btn btn-secondary" style={smallButton} onClick={() => edit({ steps: [] })}>{t('graphs.timing.clear')}</button>}
                  </div>
                  <div style={row}>
                    <button className="btn btn-secondary" style={smallButton} disabled={!!err || !cycles}
                      onClick={() => edit({ steps: stepsByCycle({ ...d }, every).map(s => ({ ...s, caption: d.steps.find(x => x.to === s.to)?.caption || '' })) })}>
                      {t('graphs.timing.stepEvery')}
                    </button>
                    <input type="number" min={0.5} max={Math.max(1, cycles)} step={0.5} value={every} aria-label={t('graphs.timing.cyclesAStep')} onChange={e => setEvery(Math.max(0.5, Number(e.target.value) || 1))} style={numInput} />
                    <span>{t('graphs.timing.cycleUnit', { count: every })}</span>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <input type="checkbox" checked={d.cursor} onChange={e => edit({ cursor: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> {t('graphs.timing.cursor')}
                  </label>
                  {d.steps.some(s => s.to > cycles) && cycles > 0 && <span style={{ ...smallLabel, color: WARN }}>{t('graphs.timing.endAt', { cycles })}</span>}
                </>}
            </section>

            <section style={section}>
              <div style={sectionTitle}>{t('common.copy')}</div>
              <div style={row}>
                <button className="btn btn-secondary" style={smallButton} onClick={() => copy(d.source, 'json')}>{copied === 'json' ? t('common.copied') : 'WaveJSON'}</button>
                <button className="btn btn-secondary" style={smallButton} disabled={!!err} onClick={() => copy(timingSvg({ ...d, id: 'copy', steps: [] }, { standalone: true }), 'svg')}>{copied === 'svg' ? t('common.copied') : 'SVG'}</button>
              </div>
              <span style={smallLabel}>{t('graphs.timing.copyHint')}</span>
            </section>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '10px 16px', borderTop: '1px solid var(--border, #333)' }}>
          <button className="btn btn-secondary" onClick={cancel}>{t('common.cancel')}</button>
          <button className="btn btn-primary" onClick={save} disabled={!!err}>{isNew ? t('common.insert') : t('common.save')}</button>
        </div>
      </div>
    </div>
  )
}
