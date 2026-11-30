// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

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

// The syntax, briefly
const SYNTAX = [
  ['T:Title  C:Composer', 'A title, and who wrote it'],
  ['M:3/4  M:6/8  M:C', 'The meter (C is common time, C| cut time)'],
  ['L:1/8', 'The length of a plain note: here an eighth'],
  ['Q:1/4=120', 'The tempo, for playing (also Q:"Allegro" 1/4=120)'],
  ['K:G  K:Bb  K:F#m  K:D dor', 'The key, last in the header; add bass, alto or tenor for a clef'],
  ['C D E F G A B c d', 'Notes from middle C up; C, is lower and c\' higher'],
  ['^F _B =E', 'Sharp, flat, natural'],
  ['A2 A/ A3/2 A>B', 'Twice, half, one and a half; A dotted, then B short'],
  ['z z2 Z', 'Rests; Z rests the whole measure'],
  ['[CEG]  "Am"A', 'A chord of notes; a chord symbol above'],
  ['A-A  (ABc)  (3ABc', 'A tie, a slur, a triplet'],
  ['| || |] |: :| [1 [2', 'Bars, repeats and endings'],
  ['.A !accent!A !fermata!A', 'Staccato, accent, fermata (also tenuto, trill)'],
  ['!p! !mf! !<(! … !<)!', 'Dynamics, and crescendo hairpins (!>(! for diminuendo)'],
  ['w: Twin-kle twin-kle', 'Lyrics, a syllable a note, under the line above'],
  ['V:RH clef=treble', 'A staff of its own; [V:RH] at a line’s start writes in it'],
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
    if (JSON.stringify(d) !== startJson.current && !confirm('Discard your changes to this score?')) return
    player.stop()
    onClose()
  }
  const loadTemplate = key => {
    const t = MUSIC_TEMPLATES.find(x => x.key === key)
    if (!t) return
    if (d.source.trim() && d.source !== t.source && JSON.stringify(d) !== startJson.current && !confirm('Replace this score with the template?')) return
    setD(prev => ({ ...prev, source: t.source }))
    setShown(prev => ({ ...prev, source: t.source }))
  }
  const copy = async (text, what) => {
    try { await navigator.clipboard.writeText(text); setCopied(what); setTimeout(() => setCopied(''), 1500) }
    catch (e) { alert('Couldn’t copy: ' + e.message) }
  }

  const measures = err ? 0 : layout.systems.reduce((n, sys) => n + sys.measures.length, 0)
  const staves = err ? 0 : layout.voices.length
  const hint = preview
    ? '→ or Space goes to the next step, ← goes back, Esc returns to editing.'
    : err ? '' : `${measures} ${measures === 1 ? 'measure' : 'measures'}${staves > 1 ? ` on ${staves} staves` : ''}. ABC notation: a tune from an ABC collection pastes in as it is.`

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <style>{DIAGRAM_CSS}</style>
      <style>{MUSIC_CSS}</style>
      <div ref={dialogRef} role="dialog" aria-label="Music notation" tabIndex={-1} onKeyDown={onKeyDown}
        style={{ background: 'var(--bg-card, #1e1e2e)', borderRadius: 12, width: 'min(1360px, 96vw)', height: 'min(860px, 94vh)', display: 'flex', flexDirection: 'column', border: '1px solid var(--border, #333)', overflow: 'hidden', outline: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 16px', borderBottom: '1px solid var(--border, #333)', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary, #fff)' }}>Music notation</span>
          <span role="status" style={{ ...smallLabel, fontSize: 12, flex: '1 1 260px', minWidth: 0 }}>{hint}</span>
          <div style={row}>
            <select aria-label="Start from a template" value="" disabled={!!preview} onChange={e => loadTemplate(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
              <option value="" disabled>Start from…</option>
              {MUSIC_TEMPLATES.map(t => <option key={t.key} value={t.key}>{t.name}</option>)}
            </select>
            {!preview && (
              <button className="btn btn-secondary" style={{ ...smallButton, display: 'inline-flex', alignItems: 'center', gap: 5 }} onClick={play} disabled={!!err} aria-pressed={playing}>
                {playing ? <Square size={12} /> : <Play size={12} />} {playing ? 'Stop' : 'Play'}
              </button>
            )}
            {preview
              ? <button className="btn btn-primary" style={smallButton} onClick={() => setPreview(null)}>Back to editing</button>
              : <button className="btn btn-primary" style={smallButton} onClick={() => setPreview({ step: 0, animate: false, n: 0 })} disabled={!!err}>Preview build</button>}
          </div>
          <a href="/#docs/tutorials/music-notation" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: 'var(--text-muted, #888)' }}>How to use</a>
          <button onClick={cancel} aria-label="Close" style={iconButton}><X size={18} /></button>
        </div>

        <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          {/* The source */}
          <div style={{ width: 'min(430px, 36%)', flex: 'none', borderRight: '1px solid var(--border, #333)', display: 'flex', flexDirection: 'column', minHeight: 0, opacity: preview ? 0.5 : 1 }}>
            <textarea value={d.source} disabled={!!preview} spellCheck={false} autoCapitalize="off" autoComplete="off" aria-label="ABC notation" aria-invalid={!!err}
              onChange={e => edit({ source: e.target.value })}
              onKeyDown={e => {
                if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const t = e.target, a = t.selectionStart; t.setRangeText('  ', a, t.selectionEnd, 'end'); edit({ source: t.value }) }
              }}
              style={{ flex: 1, minHeight: 0, resize: 'none', border: 'none', outline: 'none', padding: '12px 14px', background: 'var(--bg-card, #1e1e2e)', color: 'var(--text-primary, #fff)', fontFamily: mono, fontSize: 12.5, lineHeight: 1.55, whiteSpace: 'pre', overflow: 'auto', tabSize: 2 }} />
            {err && <div role="alert" style={{ padding: '8px 12px', borderTop: '1px solid rgba(245,165,36,0.5)', color: WARN, fontSize: 12, lineHeight: 1.45 }}>{err}</div>}
            <details style={{ borderTop: '1px solid var(--border, #333)', padding: '8px 12px', fontSize: 12, color: 'var(--text-secondary, #ccc)' }}>
              <summary style={{ cursor: 'pointer', ...sectionTitle }}>Syntax</summary>
              <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 10px', marginTop: 8 }}>
                {SYNTAX.map(([k, t]) => [<code key={k + 'k'} style={{ fontFamily: mono, color: 'var(--text-primary, #fff)', whiteSpace: 'nowrap' }}>{k}</code>, <span key={k + 't'}>{t}</span>])}
              </div>
              <p style={{ margin: '8px 0 0', lineHeight: 1.45 }}>Notes written together without a space are beamed. Each line of music is a line of the score. Grace notes are read and left out.</p>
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
              <span style={smallLabel}>Played notes light up in orange.</span>
            </section>

            <section style={section}>
              <div style={sectionTitle}>Note names</div>
              <Segmented label="Note names" value={d.noteNames} onChange={v => edit({ noteNames: v })} options={[['none', 'None'], ['letters', 'C D E'], ['solfege', 'do re mi']]} />
              <span style={smallLabel}>{d.noteNames === 'none' ? 'Just the notes.' : 'Under each note, with its sharp or flat, for teaching to read music.'}</span>
            </section>

            <section style={section}>
              <div style={sectionTitle}>Steps</div>
              <Segmented label="Build" value={d.reveal} onChange={v => edit({ reveal: v })} options={[['none', 'All at once'], ['measure', 'By measure'], ['line', 'By line']]} />
              <span style={smallLabel}>
                {d.reveal === 'none' ? 'The whole score shows when the slide opens.'
                  : `${steps} ${steps === 1 ? 'step' : 'steps'}: each ${d.reveal === 'measure' ? 'measure' : 'line'} appears at a click, on every staff at once.`}
              </span>
              {d.reveal !== 'none' && (
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <input type="checkbox" checked={d.dimPast} onChange={e => edit({ dimPast: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> Fade the earlier steps
                </label>
              )}
            </section>

            <section style={section}>
              <div style={sectionTitle}>Presenting</div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <input type="checkbox" checked={d.player} onChange={e => edit({ player: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> A play button on the score
              </label>
              <span style={smallLabel}>Click it while presenting to hear the score at its tempo (Q:), each note lighting as it plays. Repeats and endings are played as written.</span>
            </section>

            <section style={section}>
              <div style={sectionTitle}>Copy</div>
              <div style={row}>
                <button className="btn btn-secondary" style={smallButton} onClick={() => copy(d.source, 'abc')}>{copied === 'abc' ? 'Copied' : 'ABC'}</button>
                <button className="btn btn-secondary" style={smallButton} disabled={!!err} onClick={() => copy(musicSvg({ ...d, id: 'copy' }, { standalone: true }), 'svg')}>{copied === 'svg' ? 'Copied' : 'SVG'}</button>
              </div>
              <span style={smallLabel}>ABC opens in MuseScore (with its ABC import), EasyABC and abcjs.</span>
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
