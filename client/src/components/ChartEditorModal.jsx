// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The bar chart and pie chart editors (one dialog, set by the chart's kind).
// On the left, the data as a table, comma- or tab-separated so it pastes in
// from a spreadsheet, with what's wrong under it and a summary of the settings
// lines below that; in the middle, the chart on the slide's color; on the
// right, its look and the steps that reveal it. Preview build steps through
// the chart as the presented slide will.

import { useState, useRef, useMemo, useLayoutEffect, useEffect } from 'react'
import { X } from 'lucide-react'
import { CHART_TEMPLATES, chartSvg, chartModel, layoutChart, parseChart, chartCsv } from '../utils/chartData'
import { DIAGRAM_CSS, applyDiagramStep } from '../utils/diagramCore'
import { safeSvg } from '../utils/safeHtml'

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
const check = { display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }
const WARN = '#f5a524'

const SYNTAX = {
  bar: [
    ['Plan, Servers, Storage', 'The header: the categories’ name, then a name for each series'],
    ['Free, 0.07, 0.01', 'A category: its name, then its values'],
    ['…, Note', 'A column of words: a note under each total'],
    ['"Pro, yearly", …', 'Quotes around a name with a comma'],
    ['title Cost per user', 'A title on top'],
    ['format $0.00', 'How numbers show: 0%, 0.0 kg, $#,##0'],
    ['colors #2B5CFF, #EE2B2B', 'The series’ colors, in order'],
    ['max 1', 'Where the value axis ends, at least'],
  ],
  pie: [
    ['Category, Amount', 'The header: the slices’ name, then the values’ name'],
    ['Salaries, 412000', 'A slice: its name, then its value'],
    ['"Travel, conferences", …', 'Quotes around a name with a comma'],
    ['title Where the grant goes', 'A title on top'],
    ['format $#,##0', 'How numbers show: 0%, 0.0 kg, $0.00'],
    ['colors #2B5CFF, #EE2B2B', 'The slices’ colors, in order'],
  ],
}

function Segmented({ value, onChange, options, label }) {
  return (
    <div role="group" aria-label={label} style={{ display: 'inline-flex', flexWrap: 'wrap', padding: 2, gap: 2, borderRadius: 6, border: '1px solid var(--border, #333)', background: 'var(--bg-hover, #252530)' }}>
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}
          style={{ border: 'none', borderRadius: 4, padding: '3px 9px', fontSize: 12, cursor: 'pointer', color: value === v ? '#fff' : 'var(--text-secondary, #ccc)', background: value === v ? 'var(--accent, #6366f1)' : 'none' }}>
          {text}
        </button>
      ))}
    </div>
  )
}

export default function ChartEditorModal({ initial, slideBg, isNew, onSave, onClose }) {
  const [d, setD] = useState(() => chartModel(initial))
  const [shown, setShown] = useState(d) // what's drawn: the source a moment after typing stops
  const [preview, setPreview] = useState(null) // { step, animate, n }
  const [copied, setCopied] = useState('')
  const startJson = useRef(JSON.stringify(d))
  const dialogRef = useRef(null), previewRef = useRef(null)
  const pie = d.kind === 'pie'
  const name = pie ? 'Pie chart' : 'Bar chart'
  const templates = CHART_TEMPLATES.filter(t => t.kind === d.kind)

  useEffect(() => { dialogRef.current?.focus() }, [])
  useEffect(() => {
    if (d.source === shown.source) { setShown(d); return }
    const t = setTimeout(() => setShown(d), 180)
    return () => clearTimeout(t)
  }, [d]) // eslint-disable-line react-hooks/exhaustive-deps

  const edit = changes => setD(prev => ({ ...prev, ...changes }))
  const layout = useMemo(() => layoutChart(shown), [shown])
  const parsed = useMemo(() => parseChart(shown.source), [shown.source])
  const err = layout.error || null
  const svg = useMemo(() => safeSvg(chartSvg({ ...shown, id: 'editor' })), [shown])

  // ---------- Preview build
  const steps = err ? 0 : layout.steps
  const previewSvg = useMemo(() => (preview ? chartSvg({ ...shown, id: 'editor' }, { deck: 'editor' }) : ''), [preview != null, shown]) // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (preview && previewRef.current) applyDiagramStep(previewRef.current, preview.step, preview.animate, shown.dimPast)
  }, [preview, previewSvg, shown.dimPast])
  const goStep = delta => setPreview(pv => {
    if (!pv) return pv
    const step = Math.min(steps, Math.max(0, pv.step + delta))
    return step === pv.step ? pv : { step, animate: delta > 0, n: pv.n + 1 }
  })

  const onKeyDown = ev => {
    ev.stopPropagation()
    if (ev.target.closest?.('input, textarea, select') || ev.metaKey || ev.ctrlKey || ev.altKey) return
    if (preview) {
      if (ev.key === 'ArrowRight' || ev.key === ' ' || ev.key === 'PageDown') { ev.preventDefault(); goStep(1) }
      else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); goStep(-1) }
      else if (ev.key === 'Escape') setPreview(null)
    }
  }

  const save = () => { if (!layoutChart(d).error) onSave(chartModel(d)) }
  const cancel = () => {
    if (JSON.stringify(d) !== startJson.current && !confirm(`Discard your changes to this chart?`)) return
    onClose()
  }
  const loadTemplate = key => {
    const t = templates.find(x => x.key === key)
    if (!t) return
    if (d.source.trim() && d.source !== t.source && JSON.stringify(d) !== startJson.current && !confirm('Replace this chart with the template?')) return
    const next = { ...d, ...t.settings, source: t.source }
    setD(next)
    setShown(next)
  }
  const copy = async (text, what) => {
    try { await navigator.clipboard.writeText(text); setCopied(what); setTimeout(() => setCopied(''), 1500) }
    catch (e) { alert('Couldn’t copy: ' + e.message) }
  }

  const nCat = err ? 0 : parsed.categories.length
  const nSeries = err ? 0 : parsed.series.length
  const hint = preview
    ? '→ or Space goes to the next step, ← goes back, Esc returns to editing.'
    : err ? '' : pie
      ? `${nCat} ${nCat === 1 ? 'slice' : 'slices'}${nSeries > 1 ? `, from the first column of numbers (${parsed.series[0].name})` : ''}. Paste cells from a spreadsheet, or type them with commas.`
      : `${nCat} ${nCat === 1 ? 'category' : 'categories'}, ${nSeries} ${nSeries === 1 ? 'series' : 'series'}. Paste cells from a spreadsheet, or type them with commas.`
  const revealOptions = pie ? [['none', 'All at once'], ['item', 'By slice']] : [['none', 'All at once'], ['item', 'By category'], ...(nSeries > 1 ? [['series', 'By series']] : [])]
  const reveal = d.reveal === 'series' && nSeries < 2 ? 'none' : d.reveal

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <style>{DIAGRAM_CSS}</style>
      <div ref={dialogRef} role="dialog" aria-label={name} tabIndex={-1} onKeyDown={onKeyDown}
        style={{ background: 'var(--bg-card, #1e1e2e)', borderRadius: 12, width: 'min(1360px, 96vw)', height: 'min(860px, 94vh)', display: 'flex', flexDirection: 'column', border: '1px solid var(--border, #333)', overflow: 'hidden', outline: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 16px', borderBottom: '1px solid var(--border, #333)', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary, #fff)' }}>{name}</span>
          <span role="status" style={{ ...smallLabel, fontSize: 12, flex: '1 1 260px', minWidth: 0 }}>{hint}</span>
          <div style={row}>
            <select aria-label="Start from a template" value="" disabled={!!preview} onChange={e => loadTemplate(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
              <option value="" disabled>Start from…</option>
              {templates.map(t => <option key={t.key} value={t.key}>{t.name}</option>)}
            </select>
            {preview
              ? <button className="btn btn-primary" style={smallButton} onClick={() => setPreview(null)}>Back to editing</button>
              : <button className="btn btn-primary" style={smallButton} onClick={() => setPreview({ step: 0, animate: false, n: 0 })} disabled={!!err}>Preview build</button>}
          </div>
          <a href={`/#docs/tutorials/charts#${pie ? 'pie-charts' : 'bar-charts'}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: 'var(--text-muted, #888)' }}>How to use</a>
          <button onClick={cancel} aria-label="Close" style={iconButton}><X size={18} /></button>
        </div>

        <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          {/* The data */}
          <div style={{ width: 'min(430px, 36%)', flex: 'none', borderRight: '1px solid var(--border, #333)', display: 'flex', flexDirection: 'column', minHeight: 0, opacity: preview ? 0.5 : 1 }}>
            <textarea value={d.source} disabled={!!preview} spellCheck={false} autoCapitalize="off" autoComplete="off" aria-label="Data" aria-invalid={!!err}
              onChange={e => edit({ source: e.target.value })}
              style={{ flex: 1, minHeight: 0, resize: 'none', border: 'none', outline: 'none', padding: '12px 14px', background: 'var(--bg-card, #1e1e2e)', color: 'var(--text-primary, #fff)', fontFamily: mono, fontSize: 12.5, lineHeight: 1.55, whiteSpace: 'pre', overflow: 'auto', tabSize: 12 }} />
            {err && <div role="alert" style={{ padding: '8px 12px', borderTop: '1px solid rgba(245,165,36,0.5)', color: WARN, fontSize: 12, lineHeight: 1.45 }}>{err}</div>}
            <details style={{ borderTop: '1px solid var(--border, #333)', padding: '8px 12px', fontSize: 12, color: 'var(--text-secondary, #ccc)' }}>
              <summary style={{ cursor: 'pointer', ...sectionTitle }}>Syntax</summary>
              <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 10px', marginTop: 8 }}>
                {SYNTAX[d.kind].map(([k, t]) => [<code key={k + 'k'} style={{ fontFamily: mono, color: 'var(--text-primary, #fff)', whiteSpace: 'nowrap' }}>{k}</code>, <span key={k + 't'}>{t}</span>])}
              </div>
              <p style={{ margin: '8px 0 0', lineHeight: 1.45 }}>Settings lines go above the header. Cells pasted from a spreadsheet are separated by tabs, which works as well as commas.</p>
            </details>
          </div>

          {/* The chart */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', padding: 14, gap: 8 }}>
            <div style={{ flex: 1, minHeight: 0, position: 'relative', borderRadius: 6, overflow: 'hidden', background: slideBg, boxShadow: '0 0 0 1px var(--border, #333)' }}>
              {preview
                ? <div ref={previewRef} style={{ position: 'absolute', inset: '4%' }} dangerouslySetInnerHTML={{ __html: previewSvg }} />
                : <div style={{ position: 'absolute', inset: '4%', opacity: err ? 0.35 : 1 }} dangerouslySetInnerHTML={{ __html: svg }} />}
            </div>
            {preview && (
              <div style={{ ...row, fontSize: 12.5, color: 'var(--text-secondary, #ccc)' }}>
                <button className="btn btn-secondary" style={smallButton} onClick={() => goStep(-1)} disabled={preview.step <= 0} aria-label="Previous step">◀</button>
                <span style={{ minWidth: 92, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>Step {preview.step} of {steps}</span>
                <button className="btn btn-secondary" style={smallButton} onClick={() => goStep(1)} disabled={preview.step >= steps} aria-label="Next step">▶</button>
                {!steps && <span style={smallLabel}>Everything appears at once. Choose how it builds on the right.</span>}
              </div>
            )}
          </div>

          {/* Settings */}
          <div style={{ width: 290, flex: 'none', borderLeft: '1px solid var(--border, #333)', overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 18, fontSize: 12, color: 'var(--text-secondary, #ccc)', opacity: preview ? 0.5 : 1, pointerEvents: preview ? 'none' : undefined }}>
            <section style={section}>
              <div style={sectionTitle}>Colors</div>
              <Segmented label="Colors" value={d.theme} onChange={v => edit({ theme: v })} options={[['dark', 'For a dark slide'], ['light', 'For a light slide']]} />
              <span style={smallLabel}>A <code style={{ fontFamily: mono }}>colors</code> line in the data sets {pie ? 'the slices’' : 'the series’'} own.</span>
            </section>

            {!pie && (
              <section style={section}>
                <div style={sectionTitle}>Bars</div>
                <Segmented label="Direction" value={d.orient} onChange={v => edit({ orient: v })} options={[['horizontal', 'Across'], ['vertical', 'Up (columns)']]} />
                {nSeries > 1 && <Segmented label="Series" value={d.mode} onChange={v => edit({ mode: v })} options={[['stacked', 'Stacked'], ['grouped', 'Side by side']]} />}
                <label style={check}>
                  <input type="checkbox" checked={d.totals} onChange={e => edit({ totals: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                  {nSeries > 1 && d.mode === 'grouped' ? 'Each bar’s value, and the notes' : 'Totals at the ends, with the notes'}
                </label>
                {nSeries > 1 && (
                  <label style={check}>
                    <input type="checkbox" checked={d.legend} onChange={e => edit({ legend: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> A key to the series
                  </label>
                )}
              </section>
            )}

            {pie && (
              <section style={section}>
                <div style={sectionTitle}>Slices</div>
                <Segmented label="Labels" value={d.labels} onChange={v => edit({ labels: v })} options={[['percent', 'Percent'], ['value', 'Value'], ['none', 'No labels']]} />
                <span style={smallLabel}>Shown inside each slice wide enough for it.</span>
                <label style={check}>
                  <input type="checkbox" checked={d.donut} onChange={e => edit({ donut: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> A donut, with the total in the middle
                </label>
                <label style={check}>
                  <input type="checkbox" checked={d.legend} onChange={e => edit({ legend: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> A key, with each slice’s value and share
                </label>
              </section>
            )}

            <section style={section}>
              <div style={sectionTitle}>Steps</div>
              <Segmented label="Build" value={reveal} onChange={v => edit({ reveal: v })} options={revealOptions} />
              <span style={smallLabel}>
                {reveal === 'none' ? 'The whole chart shows when the slide opens.'
                  : `${steps} ${steps === 1 ? 'step' : 'steps'}: ${pie ? 'each slice opens out' : reveal === 'series' ? 'each series’ bars grow in' : 'each category’s bars grow in'} at a click, in the order they’re written.`}
              </span>
              {reveal !== 'none' && (
                <label style={check}>
                  <input type="checkbox" checked={d.dimPast} onChange={e => edit({ dimPast: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> Fade the earlier steps
                </label>
              )}
            </section>

            <section style={section}>
              <div style={sectionTitle}>Copy</div>
              <div style={row}>
                <button className="btn btn-secondary" style={smallButton} onClick={() => copy(chartCsv(d.source), 'csv')}>{copied === 'csv' ? 'Copied' : 'CSV'}</button>
                <button className="btn btn-secondary" style={smallButton} disabled={!!err} onClick={() => copy(chartSvg({ ...d, id: 'copy' }, { standalone: true }), 'svg')}>{copied === 'svg' ? 'Copied' : 'SVG'}</button>
              </div>
              <span style={smallLabel}>The table as CSV, for a spreadsheet, or the chart as an SVG picture.</span>
            </section>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '10px 16px', borderTop: '1px solid var(--border, #333)' }}>
          <button className="btn btn-secondary" onClick={cancel}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={!!err}>{isNew ? 'Insert' : 'Save'}</button>
        </div>
      </div>
    </div>
  )
}
