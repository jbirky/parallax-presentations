// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The image viewer's editor. On the left, its pictures, uploaded or from an
// address (a IIIF one comes in tiles); in the middle, the viewer as it will
// be presented, to drag and zoom; on the right, how two are compared, the
// view it starts at, and the views the slide's steps fly to.

import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { X, ArrowUp, ArrowDown, Trash2, Crosshair, Upload } from 'lucide-react'
import { viewerModel, viewerMarkup, viewerConfig, viewerMode, viewerBox, iiifBase, loadIiif, IV, VIEWER_MODES, MAX_VIEWS } from '../utils/imageViewer'
import { pickFile } from '../utils/pickFile'
import { safeHtml } from '../utils/safeHtml'

const inputStyle = {
  padding: '5px 7px', background: 'var(--bg-hover, #252530)', border: '1px solid var(--border, #333)', borderRadius: 4,
  color: 'var(--text-primary, #fff)', fontSize: 12, boxSizing: 'border-box', width: '100%', minWidth: 0,
}
const smallLabel = { fontSize: 11, color: 'var(--text-muted, #888)' }
const sectionTitle = { fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted, #888)' }
const iconButton = { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted, #888)', padding: 3, display: 'flex', alignItems: 'center' }
const smallButton = { fontSize: 12, padding: '4px 10px' }
const section = { display: 'flex', flexDirection: 'column', gap: 7 }
const row = { display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }
const side = { flex: 'none', overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 18, fontSize: 12, color: 'var(--text-secondary, #ccc)' }
const WARN = '#f5a524'

const MODE_NOTES = {
  zoom: 'One picture, to zoom into and move around.',
  slider: 'Both in the same place, with a divider to drag between them.',
  fade: 'The second fades in over the first.',
  side: 'Next to each other, zoomed and moved together.',
}

function Segmented({ value, onChange, options, label }) {
  return (
    <div role="group" aria-label={label} style={{ display: 'inline-flex', flexWrap: 'wrap', padding: 2, gap: 2, borderRadius: 6, border: '1px solid var(--border, #333)', background: 'var(--bg-hover, #252530)', alignSelf: 'flex-start' }}>
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}
          style={{ border: 'none', borderRadius: 4, padding: '3px 9px', fontSize: 12, cursor: 'pointer', color: value === v ? '#fff' : 'var(--text-secondary, #ccc)', background: value === v ? 'var(--accent, #6366f1)' : 'none' }}>
          {text}
        </button>
      ))}
    </div>
  )
}

function Check({ checked, onChange, children }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} style={{ accentColor: 'var(--accent)' }} /> {children}
    </label>
  )
}

// A picture's size in pixels, once it has loaded
const measure = src => new Promise((resolve, reject) => {
  const img = new Image()
  img.onload = () => resolve({ w: img.naturalWidth || null, h: img.naturalHeight || null })
  img.onerror = () => reject(new Error('That picture couldn’t be loaded.'))
  img.src = src
})

const zoomText = v => `${v.zoom >= 10 ? Math.round(v.zoom) : +v.zoom.toFixed(1)}×`

export default function ImageViewerEditorModal({ initial, box, slideBg, isNew, onUpload, onSave, onClose }) {
  const [d, setD] = useState(() => viewerModel(initial))
  const [view, setView] = useState(d.start)
  const [busy, setBusy] = useState(0) // the picture being fetched, 1 or 2
  const [problem, setProblem] = useState('')
  const [addresses, setAddresses] = useState({ 1: '', 2: '' })
  const [preview, setPreview] = useState(null) // the step shown, or null when editing
  const startJson = useRef(JSON.stringify(d))
  const dialogRef = useRef(null), stageRef = useRef(null), holderRef = useRef(null)
  const apiRef = useRef(null), viewRef = useRef(d.start)
  const [room, setRoom] = useState({ w: 600, h: 400 })
  useEffect(() => { dialogRef.current?.focus() }, [])

  const edit = changes => setD(prev => viewerModel({ ...prev, ...changes }))
  const mode = viewerMode(d)
  const two = mode !== 'zoom'

  // ---------- The stage: at the element's size, scaled to the room there is
  const size = useMemo(() => {
    if (box) return box
    const b = viewerBox(d), k = Math.min(864 / b.w, 443 / b.h)
    return { w: Math.round(b.w * k), h: Math.round(b.h * k) }
  }, [box, d])
  useEffect(() => {
    const holder = stageRef.current
    if (!holder || !window.ResizeObserver) return
    const seen = new ResizeObserver(() => setRoom({ w: holder.clientWidth, h: holder.clientHeight }))
    seen.observe(holder)
    return () => seen.disconnect()
  }, [])
  const scale = Math.max(0.05, Math.min((room.w - 32) / size.w, (room.h - 32) / size.h))

  // Remade when anything but the views changes, staying where it was looking
  const { views, start, stepStart, ...drawn } = d
  const drawnKey = JSON.stringify([drawn, size])
  useEffect(() => {
    const holder = holderRef.current
    if (!holder || !d.src) return
    // A caption's bar is there to preview with
    const now = viewRef.current
    holder.innerHTML = safeHtml(viewerMarkup({ ...d, views: [{ caption: '-' }], width: size.w, height: size.h }, { view: now }))
    const api = IV.attach(holder.firstElementChild, { ...viewerConfig(d), start: now }, { onChange: v => { viewRef.current = v; setView(v) } })
    apiRef.current = api
    return () => { api.destroy(); apiRef.current = null; holder.innerHTML = '' }
  }, [drawnKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const show = useCallback((step, animate) => {
    const v = step ? views[step - 1] : start
    if (!v || !apiRef.current) return
    apiRef.current.caption(v.caption)
    apiRef.current.go(v, animate)
  }, [views, start])
  const goStep = delta => {
    const step = Math.min(views.length, Math.max(0, preview + delta))
    if (step !== preview) { setPreview(step); show(step, true) }
  }
  const startPreview = () => { setPreview(0); show(0, false) }
  const endPreview = () => { setPreview(null); apiRef.current?.caption('') }

  // ---------- Pictures
  const setPicture = (n, p) => {
    const k = n === 1 ? '' : '2'
    setD(prev => {
      const next = { ...prev, [`src${k}`]: p.src, [`naturalW${k}`]: p.naturalW, [`naturalH${k}`]: p.naturalH, [`tiles${k}`]: p.tiles || null }
      // A second picture is there to compare
      if (n === 2 && p.src && prev.mode === 'zoom') Object.assign(next, { mode: 'slider', start: { ...prev.start, split: 0.5 }, views: prev.views.map(v => ({ ...v, split: 0.5 })) })
      return viewerModel(next)
    })
    // Where it was looking means nothing in another picture
    if (n === 1) viewRef.current = { x: 0.5, y: 0.5, zoom: 1, split: viewRef.current.split }
    if (n === 2 && d.mode === 'zoom') viewRef.current = { ...viewRef.current, split: 0.5 }
  }
  const fetchPicture = async (n, get) => {
    setBusy(n); setProblem('')
    try { setPicture(n, await get()) } catch (err) { setProblem(err.message) }
    setBusy(0)
  }
  const upload = n => pickFile('image/*', file => fetchPicture(n, async () => {
    let src
    try { src = await onUpload(file) } catch (err) { throw new Error(`The image couldn’t be uploaded: ${err.message}`, { cause: err }) }
    const { w, h } = await measure(src)
    return { src, naturalW: w, naturalH: h }
  }))
  const fromAddress = n => {
    const url = addresses[n].trim()
    if (!url) return
    if (!/^https?:\/\//i.test(url)) { setProblem('An address starts with https://.'); return }
    fetchPicture(n, async () => {
      const base = iiifBase(url)
      const p = base ? await loadIiif(base) : null
      if (p) return p
      const { w, h } = await measure(url)
      return { src: url, naturalW: w, naturalH: h }
    }).then(() => setAddresses(prev => ({ ...prev, [n]: '' })))
  }
  const setMode = m => {
    const split = m === 'fade' ? 0 : 0.5
    // The divider's place and the fade's amount aren't the same thing
    const reset = (m === 'fade') !== (d.mode === 'fade')
    if (reset) viewRef.current = { ...viewRef.current, split }
    edit({ mode: m, ...(reset && { start: { ...d.start, split }, views: d.views.map(v => ({ ...v, split: m === 'fade' ? 1 : 0.5 })) }) })
  }

  // ---------- Views
  const setViews = next => edit({ views: next })
  const here = () => ({ ...viewRef.current })
  const move = (i, by) => {
    const next = [...views], [v] = next.splice(i, 1)
    next.splice(i + by, 0, v)
    setViews(next)
  }

  const onKeyDown = ev => {
    ev.stopPropagation()
    if (ev.target.closest?.('input, textarea, select') || ev.metaKey || ev.ctrlKey || ev.altKey) return
    if (preview !== null) {
      if (ev.key === 'ArrowRight' || ev.key === ' ' || ev.key === 'PageDown') { ev.preventDefault(); goStep(1) }
      else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); goStep(-1) }
      else if (ev.key === 'Escape') endPreview()
    }
  }
  const cancel = () => {
    if (JSON.stringify(d) !== startJson.current && !confirm('Discard your changes to this image viewer?')) return
    onClose()
  }

  const picture = n => {
    const k = n === 1 ? '' : '2', src = d[`src${k}`], w = d[`naturalW${k}`], h = d[`naturalH${k}`]
    const name = n === 1 ? 'First picture' : 'Second picture'
    return (
      <section style={section} aria-label={name}>
        <div style={sectionTitle}>{name}</div>
        {src && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <img src={src} alt="" style={{ width: 72, height: 54, objectFit: 'contain', background: 'var(--bg-hover, #252530)', borderRadius: 4, flex: 'none' }} />
            <span style={{ ...smallLabel, flex: 1 }}>{w && h ? `${w.toLocaleString('en-US')} × ${h.toLocaleString('en-US')} px` : 'Size unknown'}{d[`tiles${k}`] ? ', IIIF, in tiles' : ''}</span>
            {n === 2 && (
              <button type="button" style={iconButton} aria-label="Remove the second picture" title="Remove"
                onClick={() => { edit({ src2: '', alt2: '', label2: '', naturalW2: null, naturalH2: null, tiles2: null, mode: 'zoom', align: null }) }}><Trash2 size={14} /></button>
            )}
          </div>
        )}
        <button className="btn btn-secondary" style={{ ...smallButton, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }} disabled={!!busy} onClick={() => upload(n)}>
          <Upload size={13} /> {busy === n ? 'Loading…' : src ? 'Replace…' : 'Upload…'}
        </button>
        <form style={{ display: 'flex', gap: 6 }} onSubmit={e => { e.preventDefault(); fromAddress(n) }}>
          <input aria-label={`${name}’s address`} placeholder="or an image or IIIF address" value={addresses[n]} onChange={e => setAddresses(prev => ({ ...prev, [n]: e.target.value }))} style={inputStyle} />
          <button className="btn btn-secondary" style={smallButton} disabled={!!busy || !addresses[n].trim()}>Use</button>
        </form>
        {src && <>
          <input aria-label={`${name}’s label`} placeholder={n === 1 ? 'Label on it, such as Before' : 'Label on it, such as After'} maxLength={120} value={d[`label${k}`]} onChange={e => edit({ [`label${k}`]: e.target.value })} style={inputStyle} />
          <textarea aria-label={`${name}’s alt text`} placeholder="Alt text: what it shows" rows={2} maxLength={1000} value={d[`alt${k}`]} onChange={e => edit({ [`alt${k}`]: e.target.value })} style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }} />
        </>}
      </section>
    )
  }
  const off = preview !== null ? { opacity: 0.5, pointerEvents: 'none' } : null

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div ref={dialogRef} role="dialog" aria-label="Image viewer" tabIndex={-1} onKeyDown={onKeyDown}
        style={{ background: 'var(--bg-card, #1e1e2e)', borderRadius: 12, width: 'min(1360px, 96vw)', height: 'min(860px, 94vh)', display: 'flex', flexDirection: 'column', border: '1px solid var(--border, #333)', overflow: 'hidden', outline: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 16px', borderBottom: '1px solid var(--border, #333)', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary, #fff)' }}>Image viewer</span>
          <span role="status" style={{ ...smallLabel, fontSize: 12, flex: '1 1 260px', minWidth: 0, ...(problem && { color: WARN }) }}>
            {problem || (preview !== null ? '→ or Space goes to the next step, ← goes back, Esc returns to editing.' : d.src ? 'Scroll to zoom, drag to move, double-click to zoom in.' : 'Start with a picture: upload one, or paste its address.')}
          </span>
          {preview !== null
            ? <button className="btn btn-primary" style={smallButton} onClick={endPreview}>Back to editing</button>
            : <button className="btn btn-primary" style={smallButton} onClick={startPreview} disabled={!d.src}>Preview steps</button>}
          <a href="/#docs/tutorials/image-viewer" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: 'var(--text-muted, #888)' }}>How to use</a>
          <button onClick={cancel} aria-label="Close" style={iconButton}><X size={18} /></button>
        </div>

        <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          <div style={{ ...side, width: 250, borderRight: '1px solid var(--border, #333)', ...off }}>
            {picture(1)}
            {d.src && picture(2)}
          </div>

          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', padding: 14, gap: 8 }}>
            <div ref={stageRef} style={{ flex: 1, minHeight: 0, position: 'relative', borderRadius: 6, overflow: 'hidden', background: slideBg, boxShadow: '0 0 0 1px var(--border, #333)' }}>
              <div ref={holderRef} data-testid="viewer-stage" style={{ position: 'absolute', left: '50%', top: '50%', width: size.w, height: size.h, transform: `translate(-50%, -50%) scale(${scale})`, outline: `${1 / scale}px dashed rgba(128,128,128,0.6)` }} />
            </div>
            {preview !== null && (
              <div style={{ ...row, fontSize: 12.5, color: 'var(--text-secondary, #ccc)' }}>
                <button className="btn btn-secondary" style={smallButton} onClick={() => goStep(-1)} disabled={preview <= 0} aria-label="Previous step">◀</button>
                <span style={{ minWidth: 92, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>Step {preview} of {views.length}</span>
                <button className="btn btn-secondary" style={smallButton} onClick={() => goStep(1)} disabled={preview >= views.length} aria-label="Next step">▶</button>
                {!views.length && <span style={smallLabel}>No steps yet. Add views on the right.</span>}
              </div>
            )}
          </div>

          <div style={{ ...side, width: 290, borderLeft: '1px solid var(--border, #333)', ...off }}>
            {d.src2 && (
              <section style={section}>
                <div style={sectionTitle}>Compare</div>
                <Segmented label="Compare" value={d.mode} onChange={setMode} options={VIEWER_MODES} />
                <span style={smallLabel}>{MODE_NOTES[d.mode]}</span>
                {(mode === 'slider' || mode === 'side') && (
                  <Segmented label="Direction" value={d.direction} onChange={v => edit({ direction: v })} options={[['horizontal', 'Left and right'], ['vertical', 'Top and bottom']]} />
                )}
                {two && (
                  <details>
                    <summary style={{ cursor: 'pointer' }}>Line the second up with the first</summary>
                    <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '6px 8px', alignItems: 'center', marginTop: 8 }}>
                      {[['x', 'Right, %', 100, -100, 100, 0.1], ['y', 'Down, %', 100, -100, 100, 0.1], ['scale', 'Size, %', 100, 10, 1000, 0.1]].map(([k, text, f, min, max, step]) => [
                        <label key={k} htmlFor={`iv-align-${k}`}>{text}</label>,
                        <input key={`${k}i`} id={`iv-align-${k}`} type="number" min={min} max={max} step={step} value={+(d.align[k] * f).toFixed(2)}
                          onChange={e => { if (e.target.value !== '') edit({ align: { ...d.align, [k]: Number(e.target.value) / f } }) }} style={inputStyle} />,
                      ])}
                    </div>
                  </details>
                )}
              </section>
            )}

            <section style={section}>
              <div style={sectionTitle}>Starts at</div>
              <div style={row}>
                <button className="btn btn-secondary" style={smallButton} disabled={!d.src} onClick={() => edit({ start: here() })}>Use this view</button>
                <button className="btn btn-secondary" style={smallButton} disabled={!d.src} onClick={() => show(0, true)}>Go there ({zoomText(start)})</button>
              </div>
            </section>

            <section style={section}>
              <div style={sectionTitle}>Views at steps</div>
              <span style={smallLabel}>Each click of the slide flies to the next view. Move the picture where you want it ({zoomText(view)} now), then add it.</span>
              {views.map((v, i) => (
                <div key={i} style={{ border: '1px solid var(--border, #333)', borderRadius: 6, padding: 7, display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <button type="button" onClick={() => show(i + 1, true)} title="Go there" style={{ all: 'unset', cursor: 'pointer', flex: 1, fontWeight: 600, color: 'var(--text-primary, #fff)' }}>{i + 1}. {zoomText(v)}</button>
                    <button type="button" style={iconButton} title="Set to the view now" aria-label={`Set view ${i + 1} to the view now`} onClick={() => setViews(views.map((x, j) => (j === i ? { ...here(), caption: x.caption } : x)))}><Crosshair size={14} /></button>
                    <button type="button" style={iconButton} disabled={!i} aria-label={`Move view ${i + 1} up`} onClick={() => move(i, -1)}><ArrowUp size={14} /></button>
                    <button type="button" style={iconButton} disabled={i === views.length - 1} aria-label={`Move view ${i + 1} down`} onClick={() => move(i, 1)}><ArrowDown size={14} /></button>
                    <button type="button" style={iconButton} aria-label={`Delete view ${i + 1}`} onClick={() => setViews(views.filter((_, j) => j !== i))}><Trash2 size={14} /></button>
                  </div>
                  <input aria-label={`View ${i + 1}’s caption`} placeholder="Caption (optional)" maxLength={400} value={v.caption} onChange={e => setViews(views.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))} style={inputStyle} />
                </div>
              ))}
              <button className="btn btn-secondary" style={smallButton} disabled={!d.src || views.length >= MAX_VIEWS} onClick={() => setViews([...views, { ...here(), caption: '' }])}>Add this view</button>
              {views.length > 0 && (
                <label style={{ ...row, ...smallLabel }}>First at slide step
                  <input type="number" min={1} max={1000} value={stepStart} onChange={e => { if (e.target.value !== '') edit({ stepStart: e.target.value }) }} style={{ ...inputStyle, width: 60 }} />
                </label>
              )}
            </section>

            <section style={section}>
              <div style={sectionTitle}>Presenting</div>
              <Check checked={d.controls} onChange={v => edit({ controls: v })}>Zoom buttons</Check>
              <Check checked={d.minimap} onChange={v => edit({ minimap: v })}>A small map while zoomed in</Check>
              <label style={{ ...row }}>Zooms in to
                <select value={d.maxZoom ?? ''} onChange={e => edit({ maxZoom: e.target.value || null })} style={{ ...inputStyle, width: 'auto' }}>
                  <option value="">As far as it’s sharp (8× at least)</option>
                  {[...new Set([2, 4, 8, 16, 32, 64, d.maxZoom].filter(Boolean))].sort((a, b) => a - b).map(z => <option key={z} value={z}>{z}×</option>)}
                </select>
              </label>
              <div style={row}>
                <Check checked={d.background !== 'transparent'} onChange={v => edit({ background: v ? '#000000' : 'transparent' })}>Background</Check>
                {d.background !== 'transparent' && <input type="color" aria-label="Background color" value={/^#[0-9a-f]{6}$/i.test(d.background) ? d.background : '#000000'} onChange={e => edit({ background: e.target.value })} />}
              </div>
            </section>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '10px 16px', borderTop: '1px solid var(--border, #333)' }}>
          <button className="btn btn-secondary" onClick={cancel}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(viewerModel(d))} disabled={!d.src || !!busy}>{isNew ? 'Insert' : 'Save'}</button>
        </div>
      </div>
    </div>
  )
}
