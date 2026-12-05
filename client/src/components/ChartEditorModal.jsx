// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The bar, line, waterfall and pie chart editors (one dialog, set by the
// chart's kind).
// On the left, the data as a table, comma- or tab-separated so it pastes in
// from a spreadsheet, with what's wrong under it and a summary of the settings
// lines below that; in the middle, the chart on the slide's color; on the
// right, its look and the steps that reveal it. Preview build steps through
// the chart as the presented slide will.

import { useState, useRef, useMemo, useLayoutEffect, useEffect } from 'react'
import { X } from 'lucide-react'
import { CHART_TEMPLATES, CHART_NAMES, chartSvg, chartModel, layoutChart, parseChart, chartCsv } from '../utils/chartData'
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
const check = { display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }
const WARN = '#f5a524'

const SYNTAX = {
  bar: [
    'Plan, Servers, Storage',
    'Free, 0.07, 0.01',
    '…, Note',
    '"Pro, yearly", …',
    'title Cost per user',
    'format $0.00',
    'colors #2B5CFF, #EE2B2B',
    'max 1',
  ],
  line: [
    'Year, Transits, Imaging',
    '2023, 900, 90',
    '2024, , 95',
    '…, Note',
    'title Papers a year',
    'format 0.0 h',
    'colors #2B5CFF, #EE2B2B',
    'max 1000',
  ],
  waterfall: [
    'Item, Amount',
    'Award, 500000',
    'Salaries, -310000',
    'Left, =',
    '…, Note',
    'title A grant’s first year',
    'format $#,##0',
    'colors #3CCB8F, #EE2B2B, #2B5CFF',
  ],
  pie: [
    'Category, Amount',
    'Salaries, 412000',
    '"Travel, conferences", …',
    'title Where the grant goes',
    'format $#,##0',
    'colors #2B5CFF, #EE2B2B',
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
  const t = useT()
  const [d, setD] = useState(() => chartModel(initial))
  const [shown, setShown] = useState(d) // what's drawn: the source a moment after typing stops
  const [preview, setPreview] = useState(null) // { step, animate, n }
  const [copied, setCopied] = useState('')
  const startJson = useRef(JSON.stringify(d))
  const dialogRef = useRef(null), previewRef = useRef(null)
  const pie = d.kind === 'pie'
  const line = d.kind === 'line', waterfall = d.kind === 'waterfall', bars = d.kind === 'bar' || waterfall
  const name = CHART_NAMES[d.kind] ? t(`graphs.chart.names.${d.kind}`) : ''
  const templates = CHART_TEMPLATES.filter(tpl => tpl.kind === d.kind)

  useEffect(() => { dialogRef.current?.focus() }, [])
  useEffect(() => {
    if (d.source === shown.source) { setShown(d); return }
    const timer = setTimeout(() => setShown(d), 180)
    return () => clearTimeout(timer)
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
    if (JSON.stringify(d) !== startJson.current && !confirm(t('graphs.chart.discard'))) return
    onClose()
  }
  const loadTemplate = key => {
    const tpl = templates.find(x => x.key === key)
    if (!tpl) return
    if (d.source.trim() && d.source !== tpl.source && JSON.stringify(d) !== startJson.current && !confirm(t('graphs.chart.replaceTemplate'))) return
    const next = { ...d, ...tpl.settings, source: tpl.source }
    setD(next)
    setShown(next)
  }
  const copy = async (text, what) => {
    try { await navigator.clipboard.writeText(text); setCopied(what); setTimeout(() => setCopied(''), 1500) }
    catch (e) { alert(t('graphs.chart.copyFailed', { message: e.message })) }
  }

  const nCat = err ? 0 : parsed.categories.length
  const nSeries = err ? 0 : parsed.series.length
  const hint = preview
    ? t('graphs.chart.previewHint')
    : err ? '' : pie
      ? t(nSeries > 1 ? 'graphs.chart.pieHintFirst' : 'graphs.chart.pieHint', { count: nCat, name: parsed.series[0]?.name })
      : waterfall
        ? t(nSeries > 1 ? 'graphs.chart.waterfallHintFirst' : 'graphs.chart.waterfallHint', { count: nCat - 1, name: parsed.series[0]?.name })
        : t('graphs.chart.hint', { categories: t('graphs.chart.categoryCount', { count: nCat }), series: t(line ? 'graphs.chart.lineCount' : 'graphs.chart.seriesCount', { count: nSeries }) })
  const allAtOnce = ['none', t('graphs.chart.allAtOnce')]
  const revealOptions = pie ? [allAtOnce, ['item', t('graphs.chart.bySlice')]]
    : waterfall ? [allAtOnce, ['item', t('graphs.chart.byBar')]]
      : [allAtOnce, ['item', line ? t('graphs.chart.pointByPoint') : t('graphs.chart.byCategory')], ...(nSeries > 1 ? [['series', line ? t('graphs.chart.byLine') : t('graphs.chart.bySeries')]] : [])]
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
            <select aria-label={t('graphs.chart.templateLabel')} value="" disabled={!!preview} onChange={e => loadTemplate(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
              <option value="" disabled>{t('graphs.chart.startFrom')}</option>
              {templates.map(tpl => <option key={tpl.key} value={tpl.key}>{tpl.name}</option>)}
            </select>
            {preview
              ? <button className="btn btn-primary" style={smallButton} onClick={() => setPreview(null)}>{t('graphs.chart.backToEditing')}</button>
              : <button className="btn btn-primary" style={smallButton} onClick={() => setPreview({ step: 0, animate: false, n: 0 })} disabled={!!err}>{t('graphs.chart.previewBuild')}</button>}
          </div>
          <a href={`/#docs/tutorials/charts/${d.kind}-charts`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: 'var(--text-muted, #888)' }}>{t('graphs.chart.howTo')}</a>
          <button onClick={cancel} aria-label={t('common.close')} style={iconButton}><X size={18} /></button>
        </div>

        <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          {/* The data */}
          <div style={{ width: 'min(430px, 36%)', flex: 'none', borderRight: '1px solid var(--border, #333)', display: 'flex', flexDirection: 'column', minHeight: 0, opacity: preview ? 0.5 : 1 }}>
            <textarea value={d.source} disabled={!!preview} spellCheck={false} autoCapitalize="off" autoComplete="off" aria-label={t('graphs.chart.data')} aria-invalid={!!err}
              onChange={e => edit({ source: e.target.value })}
              style={{ flex: 1, minHeight: 0, resize: 'none', border: 'none', outline: 'none', padding: '12px 14px', background: 'var(--bg-card, #1e1e2e)', color: 'var(--text-primary, #fff)', fontFamily: mono, fontSize: 12.5, lineHeight: 1.55, whiteSpace: 'pre', overflow: 'auto', tabSize: 12 }} />
            {err && <div role="alert" style={{ padding: '8px 12px', borderTop: '1px solid rgba(245,165,36,0.5)', color: WARN, fontSize: 12, lineHeight: 1.45 }}>{err}</div>}
            <details style={{ borderTop: '1px solid var(--border, #333)', padding: '8px 12px', fontSize: 12, color: 'var(--text-secondary, #ccc)' }}>
              <summary style={{ cursor: 'pointer', ...sectionTitle }}>{t('graphs.chart.syntax')}</summary>
              <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 10px', marginTop: 8 }}>
                {SYNTAX[d.kind].map((k, i) => [<code key={k + 'k'} style={{ fontFamily: mono, color: 'var(--text-primary, #fff)', whiteSpace: 'nowrap' }}>{k}</code>, <span key={k + 't'}>{t(`graphs.chart.syntaxRows.${d.kind}.${i}`)}</span>])}
              </div>
              <p style={{ margin: '8px 0 0', lineHeight: 1.45 }}>{t('graphs.chart.syntaxNote')}</p>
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
                <button className="btn btn-secondary" style={smallButton} onClick={() => goStep(-1)} disabled={preview.step <= 0} aria-label={t('graphs.chart.previousStep')}>◀</button>
                <span style={{ minWidth: 92, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>{t('graphs.chart.stepOf', { step: preview.step, steps })}</span>
                <button className="btn btn-secondary" style={smallButton} onClick={() => goStep(1)} disabled={preview.step >= steps} aria-label={t('graphs.chart.nextStep')}>▶</button>
                {!steps && <span style={smallLabel}>{t('graphs.chart.allAtOnceHint')}</span>}
              </div>
            )}
          </div>

          {/* Settings */}
          <div style={{ width: 290, flex: 'none', borderLeft: '1px solid var(--border, #333)', overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 18, fontSize: 12, color: 'var(--text-secondary, #ccc)', opacity: preview ? 0.5 : 1, pointerEvents: preview ? 'none' : undefined }}>
            <section style={section}>
              <div style={sectionTitle}>{t('graphs.chart.colors')}</div>
              <Segmented label={t('graphs.chart.colors')} value={d.theme} onChange={v => edit({ theme: v })} options={[['dark', t('graphs.chart.forDark')], ['light', t('graphs.chart.forLight')]]} />
              <span style={smallLabel}><Trans k={`graphs.chart.colorsHint.${pie ? 'pie' : line ? 'line' : waterfall ? 'waterfall' : 'bar'}`} vars={{ keyword: 'colors' }} components={{ c: <code style={{ fontFamily: mono }} /> }} /></span>
            </section>

            {bars && (
              <section style={section}>
                <div style={sectionTitle}>{t('graphs.chart.bars')}</div>
                <Segmented label={t('graphs.chart.direction')} value={d.orient} onChange={v => edit({ orient: v })} options={[['horizontal', t('graphs.chart.across')], ['vertical', t('graphs.chart.up')]]} />
                {!waterfall && nSeries > 1 && <Segmented label={t('graphs.chart.series')} value={d.mode} onChange={v => edit({ mode: v })} options={[['stacked', t('graphs.chart.stacked')], ['grouped', t('graphs.chart.sideBySide')], ['percent', '100%']]} />}
                {!waterfall && nSeries > 1 && d.mode === 'percent' && <span style={smallLabel}>{t('graphs.chart.percentHint')}</span>}
                <label style={check}>
                  <input type="checkbox" checked={d.totals} onChange={e => edit({ totals: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                  {waterfall ? t('graphs.chart.totalsWaterfall') : nSeries > 1 && d.mode === 'grouped' ? t('graphs.chart.totalsGrouped') : t('graphs.chart.totals')}
                </label>
                {(waterfall || nSeries > 1) && (
                  <label style={check}>
                    <input type="checkbox" checked={d.legend} onChange={e => edit({ legend: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> {waterfall ? t('graphs.chart.keyColors') : t('graphs.chart.keySeries')}
                  </label>
                )}
              </section>
            )}

            {line && (
              <section style={section}>
                <div style={sectionTitle}>{t('graphs.chart.lines')}</div>
                <Segmented label={t('graphs.chart.values')} value={d.labels} onChange={v => edit({ labels: v })} options={[['end', t('graphs.chart.atEnds')], ['points', t('graphs.chart.atPoints')], ['none', t('common.none')]]} />
                <span style={smallLabel}>{d.labels === 'end' ? t('graphs.chart.atEndsHint') : d.labels === 'points' ? t('graphs.chart.atPointsHint') : t('graphs.chart.noValuesHint')}</span>
                <label style={check}>
                  <input type="checkbox" checked={d.area} onChange={e => edit({ area: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> {t('graphs.chart.area')}
                </label>
                {nSeries > 1 && (
                  <label style={check}>
                    <input type="checkbox" checked={d.legend} onChange={e => edit({ legend: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> {t('graphs.chart.keyLines')}
                  </label>
                )}
              </section>
            )}

            {pie && (
              <section style={section}>
                <div style={sectionTitle}>{t('graphs.chart.slices')}</div>
                <Segmented label={t('graphs.chart.labels')} value={d.labels} onChange={v => edit({ labels: v })} options={[['percent', t('graphs.chart.percent')], ['value', t('graphs.chart.value')], ['none', t('graphs.chart.noLabels')]]} />
                <span style={smallLabel}>{t('graphs.chart.labelsHint')}</span>
                <label style={check}>
                  <input type="checkbox" checked={d.donut} onChange={e => edit({ donut: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> {t('graphs.chart.donut')}
                </label>
                <label style={check}>
                  <input type="checkbox" checked={d.legend} onChange={e => edit({ legend: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> {t('graphs.chart.keySlices')}
                </label>
              </section>
            )}

            <section style={section}>
              <div style={sectionTitle}>{t('graphs.chart.steps')}</div>
              <Segmented label={t('graphs.chart.build')} value={reveal} onChange={v => edit({ reveal: v })} options={revealOptions} />
              <span style={smallLabel}>
                {reveal === 'none' ? t('graphs.chart.allAtOnceDesc')
                  : t(`graphs.chart.stepsDesc.${pie ? 'pie' : line ? (reveal === 'series' ? 'lineSeries' : 'linePoint') : waterfall ? 'waterfall' : reveal === 'series' ? 'barSeries' : 'barCategory'}`, { count: steps })}
              </span>
              {reveal !== 'none' && (
                <label style={check}>
                  <input type="checkbox" checked={d.dimPast} onChange={e => edit({ dimPast: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> {t('graphs.chart.fadePast')}
                </label>
              )}
            </section>

            <section style={section}>
              <div style={sectionTitle}>{t('common.copy')}</div>
              <div style={row}>
                <button className="btn btn-secondary" style={smallButton} onClick={() => copy(chartCsv(d.source), 'csv')}>{copied === 'csv' ? t('common.copied') : 'CSV'}</button>
                <button className="btn btn-secondary" style={smallButton} disabled={!!err} onClick={() => copy(chartSvg({ ...d, id: 'copy' }, { standalone: true }), 'svg')}>{copied === 'svg' ? t('common.copied') : 'SVG'}</button>
              </div>
              <span style={smallLabel}>{t('graphs.chart.copyHint')}</span>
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
