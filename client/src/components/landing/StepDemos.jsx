// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The landing page's "From outline to talk": the five steps of a talk as
// tabs, each showing its tool below on the same sample talk (PracticeDemo's
// useTalk()). Rehearse is Practice Talk (PracticeDemo). The others are drawn here
// as the editor has them:
// - Plan: the outline (components/OutlinePanel.jsx, docs/tutorials/outline.md)
// - Build: the canvas, LaTeX and the bibliography (docs/tutorials/citations.md)
// - Present: present mode's pen, the speaker view and Live Present, whose
//   audience joins on the presenter's slide and can page back, not ahead
//   (server/index.js /live/:id; docs/tutorials/drawing-on-slides.md)
// - Share: Share link, File › Export and Sync › GitHub (docs/tutorials/export-sharing.md)

import { Fragment, useEffect, useRef, useState } from 'react'
import katex from 'katex'
import PracticeDemo, { TALK, useTalk } from './PracticeDemo'
import { MiniSlide } from './TalkSlide'
import { clock } from '../../utils/practice'
import { track } from '../../utils/analytics'
import { useT, Trans } from '../../i18n'

// Each step's title, line and tool: landing.steps.<key>. The demos' heads are
// the catalog's too (landing.steps.<key>.head, .headTitle, .intro), and so is
// what's inside their windows: a label that names an editor control is the
// editor's own key (panels.outline.*, editor.*), so it reads as the editor
// does in every language; the rest, and the sample talk, are
// landing.demos.<step> and landing.demos.talk. Names, citations, LaTeX,
// file names and addresses stay as they are.
export const STEPS = ['plan', 'build', 'rehearse', 'present', 'share'].map(key => ({ key }))

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const fmtMin = m => (m % 1 ? m.toFixed(1) : String(m))
const num = s => Math.max(0, Number(s) || 0)

// A demo's head, from the catalog: landing.steps.<step>
function Head({ step }) {
  const t = useT()
  return (
    <header>
      <div className="lp-label">{t(`landing.steps.${step}.title`)}</div>
      <h3>{t(`landing.steps.${step}.headTitle`)}</h3>
      <p><Trans k={`landing.steps.${step}.intro`} components={{ kbd: <kbd /> }} /></p>
    </header>
  )
}

function Chrome({ title, note }) {
  return <div className="lp-pr-chrome"><i /><i /><i /><span>{title}</span>{note && <em>{note}</em>}</div>
}

// A slide drawn small, sized by its own width
function Thumb({ slide, className = '' }) {
  return <div className={`lp-sd-thumb ${className}`}><MiniSlide slide={slide} /></div>
}

// ── Plan: the outline ─────────────────────────────────────────────────────

const SECTIONS = ['opening', 'evidence', 'meaning']
const SECTION_OF = [0, 1, 1, 2, 2]
// Each slide's outline notes' levels; their words are landing.demos.talk.outline.<slide>
const NOTE_LEVELS = [[0], [0, 1, 1], [0, 0], [0], [0]]
const outlineNotes = (t, talk) => talk.map((s, i) => {
  const words = t(`landing.demos.talk.outline.${s.id}`)
  return NOTE_LEVELS[i].map((l, k) => ({ t: (Array.isArray(words) && words[k]) || '', l }))
})
// The talk's title, in each window's title bar
const useTitle = () => useT()('landing.demos.talk.title')

export function PlanDemo() {
  const t = useT()
  const talk = useTalk()
  const title = useTitle()
  const [minutes, setMinutes] = useState(() => TALK.map(s => String(s.minutes)))
  const [target, setTarget] = useState('10')
  // The sample notes, in the page's language until one is changed
  const [edited, setEdited] = useState(null)
  const notes = edited || outlineNotes(t, talk)
  const setNotes = f => setEdited(ns => f(ns || notes))
  const [sel, setSel] = useState(2)
  const [focus, setFocus] = useState(null)
  const fields = useRef({})
  useEffect(() => {
    if (!focus) return
    fields.current[focus]?.focus()
    setFocus(null)
  }, [focus])

  const mins = minutes.map(num)
  const total = mins.reduce((a, b) => a + b, 0)
  const length = num(target)
  const span = Math.max(total, length) || 1
  const perSection = SECTIONS.map((_, k) => mins.reduce((a, m, i) => a + (SECTION_OF[i] === k ? m : 0), 0))
  const over = length > 0 && total > length
  const status = !length || !total ? '' : over ? t('panels.outline.over', { time: fmtMin(total - length) }) : t('panels.outline.toSpare', { time: fmtMin(length - total) })

  const setNote = (i, k, text) => setNotes(ns => ns.map((n, j) => (j === i ? n.map((x, m) => (m === k ? { ...x, t: text } : x)) : n)))
  const keyNote = (i, k, e) => {
    const note = notes[i][k]
    if (e.key === 'Enter') {
      e.preventDefault()
      setNotes(ns => ns.map((n, j) => (j === i ? [...n.slice(0, k + 1), { t: '', l: note.l }, ...n.slice(k + 1)] : n)))
      setFocus(`${i}-${k + 1}`)
    } else if (e.key === 'Backspace' && !note.t && notes[i].length > 1) {
      e.preventDefault()
      setNotes(ns => ns.map((n, j) => (j === i ? n.filter((_, m) => m !== k) : n)))
      setFocus(k > 0 ? `${i}-${k - 1}` : `${i}-0`)
    }
  }

  return (
    <div className="lp-stepdemo">
      <Head step="plan" />
      <div className="lp-sd-grid plan">
        <aside className="lp-sd-outline" aria-label={t('landing.demos.plan.outlineLabel')}>
          <div className="lp-sd-ol-head">
            <b>{t('panels.outline.outline')}</b>
            <span className="lp-sd-ol-plan">
              <strong>{fmtMin(total)}</strong> {t('panels.outline.plannedOf')}
              <input type="number" min="0" step="1" value={target} aria-label={t('panels.outline.talkLength')} onChange={e => setTarget(e.target.value)} />
              {t('panels.outline.min')} <em className={over ? 'over' : undefined}>{status}</em>
            </span>
          </div>
          <div className="lp-sd-bar" aria-hidden="true">
            {perSection.map((m, k) => m > 0 && <i key={k} className={`s${k}`} style={{ width: `${m / span * 100}%` }} />)}
            {over && <b className="over" style={{ left: `${length / span * 100}%` }} />}
            {length > 0 && <u style={{ left: `${length / span * 100}%` }} />}
          </div>
          <div className="lp-sd-ol-list">
            {talk.map((s, i) => (
              <Fragment key={s.id}>
                {(i === 0 || SECTION_OF[i] !== SECTION_OF[i - 1]) && (
                  <div className="sec"><span>§ {t(`landing.demos.talk.sections.${SECTIONS[SECTION_OF[i]]}`)}</span><span>{t('panels.outline.minutes', { minutes: fmtMin(perSection[SECTION_OF[i]]) })}</span></div>
                )}
                <div className={`slide${sel === i ? ' cur' : ''}`}>
                  <span className="n">{i + 1}</span>
                  <button type="button" className="t" onClick={() => setSel(i)}>{s.title}</button>
                  <input className="m" type="number" min="0" step="0.5" value={minutes[i]} aria-label={t('panels.outline.minutesFor', { n: i + 1 })}
                    onFocus={() => setSel(i)} onChange={e => setMinutes(ms => ms.map((m, j) => (j === i ? e.target.value : m)))} />
                </div>
                {notes[i].map((n, k) => (
                  <input key={k} ref={el => { fields.current[`${i}-${k}`] = el }} className={`note l${n.l}`} value={n.t} placeholder={t('panels.outline.addNote')}
                    aria-label={t('landing.demos.plan.noteOn', { n: i + 1 })} onFocus={() => setSel(i)} onChange={e => setNote(i, k, e.target.value)} onKeyDown={e => keyNote(i, k, e)} />
                ))}
              </Fragment>
            ))}
          </div>
          <div className="lp-sd-foot"><Trans k="landing.demos.plan.keys" components={{ kbd: <kbd />, kbd2: <kbd /> }} /></div>
        </aside>
        <div className="lp-pr-window">
          <Chrome title={`${t('landing.demos.plan.editor')} · ${title}`} note={t('editor.practice.window.slideN', { n: sel + 1 })} />
          <div className="lp-pr-stage"><div className="lp-pr-slide"><MiniSlide slide={talk[sel]} /></div></div>
          <div className="lp-pr-controls"><span>{t('landing.demos.plan.hint')}</span></div>
        </div>
      </div>
    </div>
  )
}

// ── Build: the canvas, LaTeX and citations ───────────────────────────────

const LIBRARY = [
  { key: 'rubin1970', short: 'Rubin & Ford, 1970', ref: 'Rubin, V. C. & Ford, W. K. 1970, ApJ, 159, 379' },
  { key: 'zwicky1933', short: 'Zwicky, 1933', ref: 'Zwicky, F. 1933, Helv. Phys. Acta, 6, 110' },
  { key: 'planck2018', short: 'Planck Collaboration, 2020', ref: 'Planck Collaboration 2020, A&A, 641, A6' },
]
const START_TEX = 'v(r) = \\sqrt{\\frac{G\\,M(r)}{r}}'
// The boxes' names, as the editor calls them
const BOXES = { text: 'toolbar.main.textBox', eq: 'elements.equation.equation' }

export function BuildDemo() {
  const t = useT()
  const title = useTitle()
  const [tex, setTex] = useState(START_TEX)
  const [marks, setMarks] = useState([])
  const [pos, setPos] = useState({ text: { x: 7, y: 30 }, eq: { x: 50, y: 58 } })
  const [selected, setSelected] = useState('eq')
  const stage = useRef(null)
  const drag = useRef(null)

  // Numbered in the order they're first cited, as the references slide lists them
  const order = [...new Set(marks)]
  const n = key => order.indexOf(key) + 1
  const math = katex.renderToString(tex, { throwOnError: false, displayMode: true, maxExpand: 100, maxSize: 20 })

  // Where a box can go: on the slide, under its title
  const place = (id, x, y, box) => {
    const r = stage.current.getBoundingClientRect()
    const w = box.width / (r.width || 1) * 100, h = box.height / (r.height || 1) * 100
    setPos(p => ({ ...p, [id]: { x: clamp(x, 0, Math.max(0, 100 - w)), y: clamp(y, 18, Math.max(18, 100 - h)) } }))
  }
  const down = (id, e) => {
    setSelected(id)
    const r = stage.current.getBoundingClientRect()
    drag.current = { id, sx: e.clientX, sy: e.clientY, x: pos[id].x, y: pos[id].y, w: r.width || 1, h: r.height || 1, el: e.currentTarget }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const move = e => {
    const d = drag.current
    if (!d) return
    place(d.id, d.x + (e.clientX - d.sx) / d.w * 100, d.y + (e.clientY - d.sy) / d.h * 100, d.el.getBoundingClientRect())
  }
  const up = () => {
    if (drag.current) track('workflow-demo', { step: 'build', did: 'drag' })
    drag.current = null
  }
  const nudge = (id, e) => {
    const step = e.shiftKey ? 6 : 2
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key]
    if (!d) return
    e.preventDefault()
    place(id, pos[id].x + d[0], pos[id].y + d[1], e.currentTarget.getBoundingClientRect())
  }
  const boxProps = id => ({
    role: 'button', tabIndex: 0, 'aria-label': t('landing.demos.build.move', { name: t(BOXES[id]) }),
    className: `lp-sd-box ${id}${selected === id ? ' on' : ''}`, style: { left: `${pos[id].x}%`, top: `${pos[id].y}%` },
    onPointerDown: e => down(id, e), onPointerMove: move, onPointerUp: up, onPointerCancel: up,
    onKeyDown: e => nudge(id, e), onFocus: () => setSelected(id),
  })
  const cite = key => {
    setMarks(m => (m.length >= 6 ? m : [...m, key]))
    track('workflow-demo', { step: 'build', did: 'cite' })
  }

  return (
    <div className="lp-stepdemo">
      <Head step="build" />
      <div className="lp-sd-grid build">
        <div className="lp-pr-window">
          <Chrome title={`${t('landing.demos.build.editor')} · ${title}`} note={t('editor.menu.newSlide')} />
          <div className="lp-pr-stage lp-sd-canvas" ref={stage}>
            <div className="lp-mini lp-sd-slide">
              <h4>{t('landing.demos.talk.slides.flat.title')}</h4>
              <div {...boxProps('text')}>
                {t('landing.demos.talk.slides.flat.text')}{marks.map((k, i) => <span key={i} className="lp-sd-cite">[{n(k)}]</span>)}
              </div>
              <div {...boxProps('eq')} dangerouslySetInnerHTML={{ __html: math }} />
            </div>
          </div>
          <div className="lp-sd-refs" aria-live="polite">
            <Thumb slide={{ kind: 'refs', title: t('editor.references.heading'), items: order.length ? order.map(k => `[${n(k)}] ${LIBRARY.find(e => e.key === k).ref}`) : [t('landing.demos.build.refsEmpty')] }} />
            <span><b>{t('editor.practice.window.slideN', { n: 6 })} · {t('editor.references.heading')}</b>{t('landing.demos.build.refsNote')}</span>
          </div>
        </div>
        <aside className="lp-sd-side">
          <section>
            <h4><label htmlFor="lp-sd-tex">{t('elements.equation.equation')} · LaTeX</label></h4>
            <textarea id="lp-sd-tex" rows={3} spellCheck={false} value={tex} onChange={e => setTex(e.target.value)} onFocus={() => setSelected('eq')} />
            <p><Trans k="landing.demos.build.texNote" components={{ code: <code /> }} /></p>
          </section>
          <section>
            <h4>{t('landing.demos.build.citations')}</h4>
            <ul className="lp-sd-lib">
              {LIBRARY.map(e => (
                <li key={e.key}>
                  <span><code>{e.key}</code>{e.short}</span>
                  <button type="button" className="lp-btn ghost" onClick={() => cite(e.key)} aria-label={t('landing.demos.build.cite', { name: e.short })}>{t('elements.bibliography.cite')}</button>
                </li>
              ))}
            </ul>
            {marks.length > 0 && <button type="button" className="lp-sd-link" onClick={() => setMarks(m => m.slice(0, -1))}>{t('landing.demos.build.undo')}</button>}
          </section>
        </aside>
      </div>
    </div>
  )
}

// ── Present: the pen, the speaker view and Live Present ──────────────────

// Each slide's speaker notes: landing.demos.talk.notes.<slide>
const PENS = ['pen', 'highlighter', 'laser']
const INKS = [['#ee2b2b', 'red'], ['#1e60ff', 'blue'], ['#ffd23f', 'yellow']]
const points = pts => (pts.length === 1 ? [pts[0], pts[0]] : pts).map(p => p.join(',')).join(' ')

export function PresentDemo() {
  const t = useT()
  const talk = useTalk()
  const title = useTitle()
  const [at, setAt] = useState(0)
  const [shown, setShown] = useState(0)
  const [phone, setPhone] = useState(0)
  const [pen, setPen] = useState('pen')
  const [ink, setInk] = useState(INKS[0][0])
  const [strokes, setStrokes] = useState(() => TALK.map(() => []))
  const [live, setLive] = useState(null)
  const [trails, setTrails] = useState([])
  const [secs, setSecs] = useState(0)
  const timers = useRef([])
  const ids = useRef(0)
  useEffect(() => {
    const t = setInterval(() => setSecs(s => s + 1), 1000)
    return () => { clearInterval(t); timers.current.forEach(clearTimeout) }
  }, [])

  const go = d => {
    const to = clamp(at + d, 0, TALK.length - 1)
    setAt(to)
    setShown(s => Math.max(s, to))
    track('workflow-demo', { step: 'present', did: 'slide' })
  }
  const at160 = e => {
    const r = e.currentTarget.getBoundingClientRect()
    return [(e.clientX - r.left) / (r.width || 1) * 160, (e.clientY - r.top) / (r.height || 1) * 90].map(v => Math.round(v * 10) / 10)
  }
  const down = e => {
    e.currentTarget.setPointerCapture?.(e.pointerId)
    ids.current += 1
    setLive({ id: ids.current, pen, ink: pen === 'laser' ? '#ff3b30' : ink, pts: [at160(e)] })
  }
  const move = e => { if (live) { const p = at160(e); setLive(s => s && { ...s, pts: [...s.pts, p] }) } }
  const up = () => {
    if (!live) return
    const s = live
    setLive(null)
    if (s.pen === 'laser') {
      setTrails(t => [...t, s])
      timers.current.push(setTimeout(() => setTrails(t => t.filter(x => x.id !== s.id)), 700))
    } else {
      setStrokes(all => all.map((list, i) => (i === at ? [...list, s] : list)))
      track('workflow-demo', { step: 'present', did: 'draw' })
    }
  }
  const line = (s, extra = '') => <polyline key={s.id} className={`${s.pen}${extra}`} points={points(s.pts)} stroke={s.ink} />
  const next = talk[at + 1]

  return (
    <div className="lp-stepdemo">
      <Head step="present" />
      <div className="lp-sd-grid present">
        <div className="lp-pr-window">
          <Chrome title={`${t('editor.present.present')} · ${title}`} note={t('landing.demos.present.slideOf', { n: at + 1, total: talk.length })} />
          <div className="lp-pr-stage">
            <div className="lp-pr-slide"><MiniSlide slide={talk[at]} /></div>
            <svg className={`lp-sd-ink ${pen}`} viewBox="0 0 160 90" preserveAspectRatio="none" role="img" aria-label={t('landing.demos.present.draw')}
              onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
              {strokes[at].map(s => line(s))}
              {trails.map(s => line(s, ' fade'))}
              {live && line(live)}
            </svg>
          </div>
          <div className="lp-sd-pen" role="toolbar" aria-label={t('landing.demos.present.pens.pen')}>
            {PENS.map(key => <button key={key} type="button" aria-pressed={pen === key} onClick={() => setPen(key)}>{t(`landing.demos.present.pens.${key}`)}</button>)}
            <span className="sw">
              {INKS.map(([c, name]) => <button key={c} type="button" aria-label={t(`diagrams.common.colors.${name}`)} aria-pressed={ink === c} style={{ background: c }} onClick={() => { setInk(c); if (pen === 'laser') setPen('pen') }} />)}
            </span>
            <button type="button" onClick={() => setStrokes(all => all.map((list, i) => (i === at ? [] : list)))} disabled={!strokes[at].length}>{t('landing.demos.present.clear')}</button>
          </div>
          <div className="lp-pr-controls">
            <button type="button" className="lp-btn ghost" onClick={() => go(-1)} disabled={at === 0}>{t('landing.demos.present.previous')}</button>
            <button type="button" className="lp-btn ghost" onClick={() => go(1)} disabled={at === TALK.length - 1}>{t('landing.demos.present.nextSlide')}</button>
            <span>{t('landing.demos.present.inkHint')}</span>
          </div>
        </div>
        <div className="lp-sd-stack">
          <section className="lp-sd-card" aria-label={t('landing.demos.present.speakerView')}>
            <div className="lp-sd-card-head"><b>{t('landing.demos.present.speakerView')}</b><span className="lp-sd-clock">{clock(secs)}</span></div>
            <p className="lp-sd-notes">{t(`landing.demos.talk.notes.${talk[at].id}`)}</p>
            <div className="lp-sd-next">
              <span>{t('common.next')}</span>
              {next ? <Thumb slide={next} /> : <div className="lp-sd-end">{t('landing.demos.present.end')}</div>}
            </div>
          </section>
          <section className="lp-sd-card" aria-label={t('landing.demos.present.phone')}>
            <div className="lp-sd-card-head"><b>{t('editor.live.livePresent')}</b><span className="lp-sd-live">{t('landing.demos.present.live')}</span></div>
            <code className="lp-sd-url">parallax-presentations.com/live/3f9c…</code>
            <div className="lp-sd-phone">
              <Thumb slide={talk[phone]} />
              <div className="lp-sd-phone-nav">
                <button type="button" aria-label={t('landing.demos.present.theirPrevious')} disabled={phone === 0} onClick={() => setPhone(p => p - 1)}>‹</button>
                <span>{t('landing.demos.present.shown', { n: phone + 1, shown: shown + 1 })}</span>
                <button type="button" aria-label={t('landing.demos.present.theirNext')} disabled={phone >= shown} onClick={() => setPhone(p => p + 1)}>›</button>
              </div>
            </div>
            <p className="lp-sd-small">{t(`landing.demos.present.${phone < at ? 'behind' : phone > at ? 'ahead' : 'same'}`)}</p>
          </section>
        </div>
      </div>
    </div>
  )
}

// ── Share: a link, a file, or a site ─────────────────────────────────────

// Each way's name (landing.demos.share.<key>) and where it is in the editor,
// in the editor's words. The Sync menu's GitHub… and the export formats'
// names are English in the editor too.
const WAYS = [
  { key: 'link', how: t => `${t('editor.header.share')} › ${t('editor.share.shareLink')}` },
  { key: 'export', how: t => `${t('editor.menu.file')} › ${t('editor.menu.export')}` },
  { key: 'github', how: t => `${t('editor.header.sync')} › GitHub…` },
]
// Each format's line: landing.demos.share.formats.<key>
const FORMATS = [
  { key: 'pdf', name: () => 'PDF', ext: 'pdf' },
  { key: 'pptx', name: () => 'PowerPoint (.pptx)', ext: 'pptx' },
  { key: 'html', name: () => 'HTML', ext: 'html' },
  { key: 'offline', name: t => t('editor.menu.offlineHtml'), ext: 'html' },
]
// The talk's folder in the repository, as Parallax names it from the title:
// kept in English, as a file name
const FOLDER = 'dark_matter_in_ten_minutes'

export function ShareDemo() {
  const t = useT()
  const talk = useTalk()
  const title = useTitle()
  const [way, setWay] = useState('link')
  const [shared, setShared] = useState(false)
  const [format, setFormat] = useState('pdf')
  // The sample message, in the page's language until it's changed
  const [typed, setMessage] = useState(null)
  const message = typed ?? t('landing.demos.share.commit')
  const [pushes, setPushes] = useState([])
  const f = FORMATS.find(x => x.key === format)
  const push = () => {
    setPushes(p => [{ id: p.length + 1, message: message.trim() || t('landing.demos.share.commitFallback') }, ...p].slice(0, 3))
    track('workflow-demo', { step: 'share', did: 'push' })
  }

  return (
    <div className="lp-stepdemo">
      <Head step="share" />
      <div className="lp-sd-grid share">
        <div className="lp-sd-ways" role="group" aria-label={t('landing.demos.share.ways')}>
          {WAYS.map(w => (
            <button key={w.key} type="button" aria-pressed={way === w.key} onClick={() => { setWay(w.key); track('workflow-demo', { step: 'share', did: w.key }) }}>
              <b>{t(`landing.demos.share.${w.key}`)}</b><small>{w.how(t)}</small>
            </button>
          ))}
        </div>
        <div className="lp-pr-window lp-sd-share">
          {way === 'link' && (<>
            <Chrome title={`${t('editor.header.share')} · ${title}`} />
            <div className="lp-sd-pane">
              {shared ? (<>
                <p>{t('landing.demos.share.linkOn')}</p>
                <code className="lp-sd-url">parallax-presentations.com/share/7c1e2b40-…</code>
                <div className="lp-sd-browser">
                  <div className="lp-sd-browser-bar"><i /><span>parallax-presentations.com/share/7c1e2b40-…</span></div>
                  <Thumb slide={talk[0]} />
                </div>
                <button type="button" className="lp-btn ghost" onClick={() => setShared(false)}>{t('editor.share.disableSharing')}</button>
              </>) : (<>
                <p>{t('landing.demos.share.linkOff')}</p>
                <button type="button" className="lp-btn primary" onClick={() => { setShared(true); track('workflow-demo', { step: 'share', did: 'enable' }) }}>{t('editor.share.enableSharing')}</button>
              </>)}
            </div>
          </>)}
          {way === 'export' && (<>
            <Chrome title={`${t('editor.menu.file')} › ${t('editor.menu.export')}`} />
            <div className="lp-sd-pane lp-sd-export">
              <div className="lp-sd-formats" role="group" aria-label={t('landing.demos.share.exportAs')}>
                {FORMATS.map(x => <button key={x.key} type="button" aria-pressed={format === x.key} onClick={() => setFormat(x.key)}>{x.name(t)}</button>)}
              </div>
              <div className="lp-sd-file">
                <div className="lp-sd-doc" aria-hidden="true"><span>.{f.ext}</span></div>
                <div><b>{title} · {f.name(t)}</b><p>{t(`landing.demos.share.formats.${f.key}`)}</p></div>
              </div>
            </div>
          </>)}
          {way === 'github' && (<>
            <Chrome title={`${t('editor.header.sync')} › GitHub · you/talks`} />
            <div className="lp-sd-pane">
              <div className="lp-sd-push">
                <input value={message} onChange={e => setMessage(e.target.value)} aria-label={t('landing.demos.share.commitLabel')} />
                <button type="button" className="lp-btn primary" onClick={push}>{t('editor.github.push')}</button>
              </div>
              <ul className="lp-sd-repo" aria-label={t('landing.demos.share.repo')}>
                <li>README.md<span>{t('landing.demos.share.readme')}</span></li>
                <li>{FOLDER}/<span>{pushes[0] ? pushes[0].message : t('landing.demos.share.notPushed')}</span></li>
                <li className="in">presentation.html<span>{t('landing.demos.share.html')}</span></li>
                <li className="in">presentation.json<span>{t('landing.demos.share.json')}</span></li>
                <li className="in">assets/<span>{t('landing.demos.share.assets')}</span></li>
              </ul>
              {pushes.length > 0 ? (
                <div className="lp-sd-commits" aria-live="polite">
                  {pushes.map((p, i) => <div key={p.id}><b>{i === 0 ? t('landing.demos.share.justNow') : t('landing.demos.share.pushN', { n: p.id })}</b>{p.message}</div>)}
                  <code className="lp-sd-url">you.github.io/talks/{FOLDER}/presentation.html</code>
                  <p className="lp-sd-small">{t('landing.demos.share.pages')}</p>
                </div>
              ) : <p className="lp-sd-small">{t('landing.demos.share.pushHint')}</p>}
            </div>
          </>)}
        </div>
      </div>
    </div>
  )
}

// ── The steps, as tabs ────────────────────────────────────────────────────

const PANELS = { plan: PlanDemo, build: BuildDemo, rehearse: PracticeDemo, present: PresentDemo, share: ShareDemo }

export default function WorkflowSteps({ step, onStep }) {
  const t = useT()
  const pick = key => { track('workflow-step', { step: key }); onStep(key) }
  const keyNav = (e, i) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    let to = d ? (i + d + STEPS.length) % STEPS.length : e.key === 'Home' ? 0 : e.key === 'End' ? STEPS.length - 1 : null
    if (to === null) return
    e.preventDefault()
    onStep(STEPS[to].key)
    e.currentTarget.parentElement.children[to]?.focus()
  }
  const current = STEPS.find(s => s.key === step) || STEPS[0]
  const Panel = PANELS[current.key]
  return (<>
    <div className="lp-steps" role="tablist" aria-label={t('landing.steps.label')}>
      {STEPS.map((s, i) => (
        <button key={s.key} type="button" role="tab" id={`lp-step-${s.key}`} aria-controls="lp-step-panel" aria-selected={s.key === current.key}
          tabIndex={s.key === current.key ? 0 : -1} className={s.key === current.key ? 'on' : undefined}
          onClick={() => pick(s.key)} onKeyDown={e => keyNav(e, i)}>
          <span className="n">{String(i + 1).padStart(2, '0')}</span>
          <b>{t(`landing.steps.${s.key}.title`)}</b>
          <span className="d">{t(`landing.steps.${s.key}.text`)}</span>
          <span className="tool">{t(`landing.steps.${s.key}.tool`)}</span>
        </button>
      ))}
    </div>
    <div role="tabpanel" id="lp-step-panel" aria-labelledby={`lp-step-${current.key}`} key={current.key}>
      <Panel />
    </div>
  </>)
}
