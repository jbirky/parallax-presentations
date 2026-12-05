// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The music notation editor. On the left, the score in ABC notation, with
// what's wrong under it and a summary of the syntax below that; in the
// middle, the score on the slide's color, with Play; on the right, its
// colors, note names, the steps that reveal it and its play button. Preview
// build steps through the score as the presented slide will.

import { useState, useRef, useMemo, useLayoutEffect, useEffect } from 'react'
import { X, Play, Square } from 'lucide-react'
import { MUSIC_TEMPLATES, MUSIC_CSS, musicSvg, musicModel, layoutMusic, musicProblem, musicSchedule, musicRuntime } from '../utils/musicNotation'
import { DIAGRAM_CSS, applyDiagramStep } from '../utils/diagramCore'
import { safeSvg } from '../utils/safeHtml'
import { useT } from '../i18n'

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
const WARN = '#f5a524'
const U = 'elements.music.'

// The syntax, briefly
// The syntax, briefly: each line's words are elements.music.syntax.<i>
const SYNTAX = [
  'T:Title  C:Composer',
  'M:3/4  M:6/8  M:C',
  'L:1/8',
  'Q:1/4=120',
  'K:G  K:Bb  K:F#m  K:D dor',
  'C D E F G A B c d',
  '^F _B =E',
  'A2 A/ A3/2 A>B',
  'z z2 Z',
  '[CEG]  "Am"A',
  'A-A  (ABc)  (3ABc',
  '| || |] |: :| [1 [2',
  '.A !accent!A !fermata!A',
  '!p! !mf! !<(! … !<)!',
  'w: Twin-kle twin-kle',
  'V:RH clef=treble',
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

export default function MusicEditorModal({ initial, slideBg, isNew, onSave, onClose }) {
  const tr = useT()
  const [d, setD] = useState(() => musicModel(initial))
  const [shown, setShown] = useState(d) // what's drawn: the source a moment after typing stops
  const [preview, setPreview] = useState(null) // { step, animate, n }
  const [copied, setCopied] = useState('')
  const startJson = useRef(JSON.stringify(d))
  const dialogRef = useRef(null), previewRef = useRef(null), scoreRef = useRef(null)
  const player = useMemo(() => musicRuntime(), [])
  const [playing, setPlaying] = useState(false)

  useEffect(() => { dialogRef.current?.focus() }, [])
  useEffect(() => () => player.stop(), [player])
  useEffect(() => {
    if (d.source === shown.source) { setShown(d); return }
    const t = setTimeout(() => setShown(d), 180)
    return () => clearTimeout(t)
  }, [d]) // eslint-disable-line react-hooks/exhaustive-deps

  const edit = changes => setD(prev => ({ ...prev, ...changes }))
  const layout = useMemo(() => layoutMusic(shown), [shown])
  const err = useMemo(() => musicProblem(shown), [shown])
  const svg = useMemo(() => safeSvg(musicSvg({ ...shown, id: 'editor' })), [shown])
  // A change stops what's playing: its notes may have moved
  useEffect(() => { player.stop() }, [svg, player])
  const play = () => {
    if (playing) { player.stop(); return }
    if (!scoreRef.current || err) return
    setPlaying(true)
    player.play(scoreRef.current, musicSchedule(shown), () => setPlaying(false))
  }

  // ---------- Preview build
  const steps = err ? 0 : layout.steps
  const previewSvg = useMemo(() => (preview ? musicSvg({ ...shown, id: 'editor' }, { deck: 'editor' }) : ''), [preview != null, shown]) // eslint-disable-line react-hooks/exhaustive-deps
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

  const save = () => { if (!musicProblem(d)) { player.stop(); onSave(musicModel(d)) } }
  const cancel = () => {
    if (JSON.stringify(d) !== startJson.current && !confirm(tr(U + 'discard'))) return
    player.stop()
    onClose()
  }
  const loadTemplate = key => {
    const t = MUSIC_TEMPLATES.find(x => x.key === key)
    if (!t) return
    if (d.source.trim() && d.source !== t.source && JSON.stringify(d) !== startJson.current && !confirm(tr(U + 'replaceTemplate'))) return
    setD(prev => ({ ...prev, source: t.source }))
    setShown(prev => ({ ...prev, source: t.source }))
  }
  const copy = async (text, what) => {
    try { await navigator.clipboard.writeText(text); setCopied(what); setTimeout(() => setCopied(''), 1500) }
    catch (e) { alert(tr(U + 'copyFailed', { message: e.message })) }
  }

  const measures = err ? 0 : layout.systems.reduce((n, sys) => n + sys.measures.length, 0)
  const staves = err ? 0 : layout.voices.length
  const hint = preview
    ? tr(U + 'previewHint', { next: '→', space: 'Space', back: '←', esc: 'Esc' })
    : err ? '' : tr(U + 'hint', { measures: staves > 1 ? tr(U + 'onStaves', { measures: tr(U + 'measures', { count: measures }), staves }) : tr(U + 'measures', { count: measures }) })

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <style>{DIAGRAM_CSS}</style>
      <style>{MUSIC_CSS}</style>
      <div ref={dialogRef} role="dialog" aria-label={tr(U + 'title')} tabIndex={-1} onKeyDown={onKeyDown}
        style={{ background: 'var(--bg-card, #1e1e2e)', borderRadius: 12, width: 'min(1360px, 96vw)', height: 'min(860px, 94vh)', display: 'flex', flexDirection: 'column', border: '1px solid var(--border, #333)', overflow: 'hidden', outline: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 16px', borderBottom: '1px solid var(--border, #333)', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary, #fff)' }}>{tr(U + 'title')}</span>
          <span role="status" style={{ ...smallLabel, fontSize: 12, flex: '1 1 260px', minWidth: 0 }}>{hint}</span>
          <div style={row}>
            <select aria-label={tr(U + 'templateLabel')} value="" disabled={!!preview} onChange={e => loadTemplate(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
              <option value="" disabled>{tr(U + 'startFrom')}</option>
              {MUSIC_TEMPLATES.map(t => <option key={t.key} value={t.key}>{t.name}</option>)}
            </select>
            {!preview && (
              <button className="btn btn-secondary" style={{ ...smallButton, display: 'inline-flex', alignItems: 'center', gap: 5 }} onClick={play} disabled={!!err} aria-pressed={playing}>
                {playing ? <Square size={12} /> : <Play size={12} />} {playing ? tr(U + 'stop') : tr(U + 'play')}
              </button>
            )}
            {preview
              ? <button className="btn btn-primary" style={smallButton} onClick={() => setPreview(null)}>{tr(U + 'backToEditing')}</button>
              : <button className="btn btn-primary" style={smallButton} onClick={() => setPreview({ step: 0, animate: false, n: 0 })} disabled={!!err}>{tr(U + 'previewBuild')}</button>}
          </div>
          <a href="/#docs/tutorials/music-notation" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: 'var(--text-muted, #888)' }}>{tr(U + 'howTo')}</a>
          <button onClick={cancel} aria-label={tr('common.close')} style={iconButton}><X size={18} /></button>
        </div>

        <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          {/* The source */}
          <div style={{ width: 'min(430px, 36%)', flex: 'none', borderRight: '1px solid var(--border, #333)', display: 'flex', flexDirection: 'column', minHeight: 0, opacity: preview ? 0.5 : 1 }}>
            <textarea value={d.source} disabled={!!preview} spellCheck={false} autoCapitalize="off" autoComplete="off" aria-label={tr(U + 'abc')} aria-invalid={!!err}
              onChange={e => edit({ source: e.target.value })}
              onKeyDown={e => {
                if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const t = e.target, a = t.selectionStart; t.setRangeText('  ', a, t.selectionEnd, 'end'); edit({ source: t.value }) }
              }}
              style={{ flex: 1, minHeight: 0, resize: 'none', border: 'none', outline: 'none', padding: '12px 14px', background: 'var(--bg-card, #1e1e2e)', color: 'var(--text-primary, #fff)', fontFamily: mono, fontSize: 12.5, lineHeight: 1.55, whiteSpace: 'pre', overflow: 'auto', tabSize: 2 }} />
            {err && <div role="alert" style={{ padding: '8px 12px', borderTop: '1px solid rgba(245,165,36,0.5)', color: WARN, fontSize: 12, lineHeight: 1.45 }}>{err}</div>}
            <details style={{ borderTop: '1px solid var(--border, #333)', padding: '8px 12px', fontSize: 12, color: 'var(--text-secondary, #ccc)' }}>
              <summary style={{ cursor: 'pointer', ...sectionTitle }}>{tr(U + 'syntaxTitle')}</summary>
              <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 10px', marginTop: 8 }}>
                {SYNTAX.map((k, i) => [<code key={k + 'k'} style={{ fontFamily: mono, color: 'var(--text-primary, #fff)', whiteSpace: 'nowrap' }}>{k}</code>, <span key={k + 't'}>{tr(`${U}syntax.${i}`)}</span>])}
              </div>
              <p style={{ margin: '8px 0 0', lineHeight: 1.45 }}>{tr(U + 'syntaxNote')}</p>
            </details>
          </div>

          {/* The chart */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', padding: 14, gap: 8 }}>
            <div style={{ flex: 1, minHeight: 0, position: 'relative', borderRadius: 6, overflow: 'hidden', background: slideBg, boxShadow: '0 0 0 1px var(--border, #333)' }}>
              {preview
                ? <div ref={previewRef} style={{ position: 'absolute', inset: '4%' }} dangerouslySetInnerHTML={{ __html: previewSvg }} />
                : <div ref={scoreRef} style={{ position: 'absolute', inset: '4%', opacity: err ? 0.35 : 1 }} dangerouslySetInnerHTML={{ __html: svg }} />}
            </div>
            {preview && (
              <div style={{ ...row, fontSize: 12.5, color: 'var(--text-secondary, #ccc)' }}>
                <button className="btn btn-secondary" style={smallButton} onClick={() => goStep(-1)} disabled={preview.step <= 0} aria-label={tr(U + 'prevStep')}>◀</button>
                <span style={{ minWidth: 92, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>{tr(U + 'stepOf', { n: preview.step, total: steps })}</span>
                <button className="btn btn-secondary" style={smallButton} onClick={() => goStep(1)} disabled={preview.step >= steps} aria-label={tr(U + 'nextStep')}>▶</button>
                {!steps && <span style={smallLabel}>{tr(U + 'atOnce')}</span>}
              </div>
            )}
          </div>

          {/* Settings */}
          <div style={{ width: 290, flex: 'none', borderLeft: '1px solid var(--border, #333)', overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 18, fontSize: 12, color: 'var(--text-secondary, #ccc)', opacity: preview ? 0.5 : 1, pointerEvents: preview ? 'none' : undefined }}>
            <section style={section}>
              <div style={sectionTitle}>{tr(U + 'colors')}</div>
              <Segmented label={tr(U + 'colors')} value={d.theme} onChange={v => edit({ theme: v })} options={[['dark', tr(U + 'dark')], ['light', tr(U + 'light')]]} />
              <span style={smallLabel}>{tr(U + 'played')}</span>
            </section>

            <section style={section}>
              <div style={sectionTitle}>{tr(U + 'noteNames')}</div>
              <Segmented label={tr(U + 'noteNames')} value={d.noteNames} onChange={v => edit({ noteNames: v })} options={[['none', tr('common.none')], ['letters', 'C D E'], ['solfege', 'do re mi']]} />
              <span style={smallLabel}>{d.noteNames === 'none' ? tr(U + 'justNotes') : tr(U + 'namesHint')}</span>
            </section>

            <section style={section}>
              <div style={sectionTitle}>{tr(U + 'steps')}</div>
              <Segmented label={tr(U + 'build')} value={d.reveal} onChange={v => edit({ reveal: v })} options={[['none', tr(U + 'allAtOnce')], ['measure', tr(U + 'byMeasure')], ['line', tr(U + 'byLine')]]} />
              <span style={smallLabel}>
                {d.reveal === 'none' ? tr(U + 'wholeScore')
                  : tr(d.reveal === 'measure' ? U + 'stepsMeasure' : U + 'stepsLine', { count: steps })}
              </span>
              {d.reveal !== 'none' && (
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <input type="checkbox" checked={d.dimPast} onChange={e => edit({ dimPast: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> {tr(U + 'dimPast')}
                </label>
              )}
            </section>

            <section style={section}>
              <div style={sectionTitle}>{tr(U + 'presenting')}</div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <input type="checkbox" checked={d.player} onChange={e => edit({ player: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> {tr(U + 'player')}
              </label>
              <span style={smallLabel}>{tr(U + 'playerHint')}</span>
            </section>

            <section style={section}>
              <div style={sectionTitle}>{tr(U + 'copy')}</div>
              <div style={row}>
                <button className="btn btn-secondary" style={smallButton} onClick={() => copy(d.source, 'abc')}>{copied === 'abc' ? tr('common.copied') : 'ABC'}</button>
                <button className="btn btn-secondary" style={smallButton} disabled={!!err} onClick={() => copy(musicSvg({ ...d, id: 'copy' }, { standalone: true }), 'svg')}>{copied === 'svg' ? tr('common.copied') : 'SVG'}</button>
              </div>
              <span style={smallLabel}>{tr(U + 'copyHint')}</span>
            </section>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '10px 16px', borderTop: '1px solid var(--border, #333)' }}>
          <button className="btn btn-secondary" onClick={cancel}>{tr('common.cancel')}</button>
          <button className="btn btn-primary" onClick={save} disabled={!!err}>{isNew ? tr('common.insert') : tr('common.save')}</button>
        </div>
      </div>
    </div>
  )
}
