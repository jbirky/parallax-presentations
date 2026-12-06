// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Practice Talk on the landing page: a sample ten-minute talk to rehearse at
// 20× speed, with the timer, the run's table and the outline as the editor
// has them (utils/practice.js): each slide's time against its planned
// minutes, the talk's time against its length, the pace from the slides
// before this one, and Plan from this run, to the half minute. It moves on
// at a sample run's pace; Next slide moves on sooner.

import { useEffect, useMemo, useRef, useState } from 'react'
import { clock } from '../../utils/practice'
import { track } from '../../utils/analytics'
import { MiniSlide } from './TalkSlide'
import { useT, translate } from '../../i18n'

export { MiniSlide }

export const SPEED = 20
export const TARGET = 600
// The sample talk's slides. Their words are the catalog's
// (landing.demos.talk.slides.<id>), so the talk is in the page's language;
// the number, its unit and the citation stay as they are.
const SLIDES = [
  { id: 'hero', minutes: 0.5, run: 28, kind: 'hero' },
  { id: 'missing', minutes: 2, run: 150, kind: 'list' },
  { id: 'number', minutes: 3, run: 222, kind: 'number', number: '84', unit: '%', source: 'Planck Collaboration 2020, A&A, 641, A6' },
  { id: 'halo', minutes: 2.5, run: 128, kind: 'list' },
  { id: 'next', minutes: 1, run: 52, kind: 'list' },
]
const TEXT = { hero: ['field', 'text'], list: ['items'], number: ['caption'] }
// The talk in t's language: each slide with its title and words
export const talkSlides = t => SLIDES.map(s => {
  const k = `landing.demos.talk.slides.${s.id}`
  return { ...s, title: t(`${k}.title`), ...Object.fromEntries(TEXT[s.kind].map(f => [f, t(`${k}.${f}`)])) }
})
// The talk in English, and in the language showing
export const TALK = talkSlides((k, v) => translate('en', k, v))
export function useTalk() {
  const t = useT()
  return useMemo(() => talkSlides(t), [t])
}

// As Plan from this run does (practice.js minutesFromRun): a slide's time to
// the half minute, at least half a minute; a skipped slide keeps its plan
export const planFrom = (minutes, seconds) => (seconds > 0 ? Math.max(0.5, Math.round(seconds / 30) / 2) : minutes)

const fmtMinutes = m => (m % 1 ? m.toFixed(1) : String(m))

export default function PracticeDemo() {
  const t = useT()
  const talk = useTalk()
  const [plan, setPlan] = useState(() => TALK.map(s => s.minutes))
  const [changed, setChanged] = useState([])
  const [state, setState] = useState('ready') // ready, running, done
  const [at, setAt] = useState(0)
  const [paused, setPaused] = useState(false)
  const [times, setTimes] = useState(() => TALK.map(() => 0))
  const [lastRun, setLastRun] = useState(null)
  const live = useRef({ at: 0, times: [], paused: false, last: 0 })

  const finish = () => {
    const run = live.current.times.map(t => Math.round(t))
    setTimes(run)
    setLastRun(run)
    setState('done')
    track('practice-demo', { did: 'finish' })
  }
  const next = () => {
    const l = live.current
    if (l.at >= TALK.length - 1) return finish()
    l.at += 1
    setAt(l.at)
  }
  const start = () => {
    live.current = { at: 0, times: TALK.map(() => 0), paused: false, last: performance.now() }
    setTimes(live.current.times.slice())
    setAt(0)
    setPaused(false)
    setChanged([])
    setState('running')
    track('practice-demo', { did: 'start' })
  }

  // Time runs while a slide shows, 20 seconds of talk a second
  useEffect(() => {
    if (state !== 'running') return
    const timer = setInterval(() => {
      const l = live.current, now = performance.now()
      const dt = (now - l.last) / 1000 * SPEED
      l.last = now
      if (l.paused) return
      l.times[l.at] += dt
      if (l.times[l.at] >= TALK[l.at].run) next()
      setTimes(l.times.slice())
    }, 100)
    return () => clearInterval(timer)
  }, [state]) // eslint-disable-line react-hooks/exhaustive-deps

  const togglePause = () => {
    const l = live.current
    l.paused = !l.paused
    l.last = performance.now()
    setPaused(l.paused)
  }
  const planFromRun = () => {
    if (!lastRun) return
    const next = plan.map((m, i) => planFrom(m, lastRun[i]))
    setChanged(next.map((m, i) => m !== plan[i]))
    setPlan(next)
    track('practice-demo', { did: 'plan' })
  }

  const here = times[at] || 0
  const allotted = plan[at] * 60
  const total = times.reduce((a, b) => a + b, 0)
  // The pace: time on the slides before this one, against what was planned for them
  let pace = null
  if (at > 0) { pace = 0; for (let k = 0; k < at; k++) pace += times[k] - plan[k] * 60 }
  const paceClass = pace == null || Math.abs(pace) < 5 ? '' : pace > 0 ? ' behind' : ' ahead'
  const paceText = pace == null ? '' : Math.abs(pace) < 5 ? t('editor.practice.window.onPace')
    : pace > 0 ? t('editor.practice.window.behind', { time: clock(pace) }) : t('editor.practice.window.ahead', { time: clock(-pace) })
  const planned = plan.reduce((a, m) => a + m * 60, 0)
  const runTotal = lastRun ? lastRun.reduce((a, b) => a + b, 0) : 0
  const longest = lastRun ? Math.max(1, ...TALK.map((_, i) => Math.max(lastRun[i], plan[i] * 60))) : 1

  return (
    <div className="lp-practice" id="practice">
      <header>
        <div className="lp-label">{t('landing.steps.rehearse.title')}</div>
        <h3>{t('landing.steps.rehearse.headTitle')}</h3>
        <p>{t('landing.steps.rehearse.intro')}</p>
      </header>
      <div className="lp-pr-grid">
        <div className="lp-pr-window">
          <div className="lp-pr-chrome"><i /><i /><i /><span>{t('editor.present.practiceTalk')} · {t('landing.demos.talk.title')}</span><em>{t('landing.demos.rehearse.speed', { speed: SPEED })}</em></div>
          <div className={`lp-pr-stage${state === 'done' ? ' done' : ''}`}>
            {state !== 'done' && <div className="lp-pr-slide"><MiniSlide slide={talk[at]} /></div>}
            {state === 'running' && (
              <div className="lp-pr-hud" role="group" aria-label={t('landing.demos.rehearse.timer')}>
                <div className={`lp-pr-col${here > allotted ? ' over' : ''}`}>
                  <div className="lp-pr-line"><span>{t('editor.practice.window.slideN', { n: at + 1 })}</span><b>{clock(here)}</b><span>{t('editor.practice.window.ofTime', { time: clock(allotted) })}</span></div>
                  <div className="lp-pr-bar"><i style={{ width: `${Math.min(100, here / allotted * 100)}%` }} /></div>
                </div>
                <div className="lp-pr-col">
                  <div className="lp-pr-line"><span>{t('editor.practice.window.talk')}</span><b>{clock(total)}</b><span>{t('editor.practice.window.ofTime', { time: clock(TARGET) })}</span></div>
                  <div className={`lp-pr-pace${paceClass}`}>{paceText}</div>
                </div>
                <button type="button" onClick={togglePause}>{paused ? t('editor.practice.window.resume') : t('editor.practice.window.pause')}</button>
                <button type="button" onClick={finish}>{t('editor.practice.window.finish')}</button>
              </div>
            )}
            {state === 'ready' && <div className="lp-pr-start"><button type="button" className="lp-btn primary" onClick={start}>▶ {t('landing.demos.rehearse.start')}</button></div>}
            {state === 'done' && (
              <div className="lp-pr-sum">
                <h4>{t('editor.practice.window.heading')}</h4>
                <p className="lp-pr-lead"><b>{clock(runTotal)}</b> {t('editor.practice.window.ofTime', { time: clock(TARGET) })} · {Math.abs(runTotal - TARGET) < 5 ? t('editor.practice.window.onTime')
                  : runTotal > TARGET ? <span className="over">{t('editor.practice.window.over', { time: clock(runTotal - TARGET) })}</span>
                    : <span className="under">{t('editor.practice.window.toSpare', { time: clock(TARGET - runTotal) })}</span>}</p>
                <div className="lp-pr-table">
                  <table>
                    <thead><tr><th className="num">#</th><th>{t('editor.practice.window.colSlide')}</th><th className="num">{t('editor.practice.window.colPlanned')}</th><th className="num">{t('editor.practice.window.colPractice')}</th>
                      <th className="num">{t('editor.practice.window.colDifference')}</th><th>{t('editor.practice.window.colTime')}</th></tr></thead>
                    <tbody>{talk.map((s, i) => {
                      const p = plan[i] * 60, sec = lastRun[i], diff = sec - p
                      return (
                        <tr key={s.id}>
                          <td className="num">{i + 1}</td><td className="t">{s.title}</td>
                          <td className="num">{clock(p)}</td><td className="num">{sec ? clock(sec) : t('editor.practice.window.skipped')}</td>
                          <td className={`num${diff > 5 ? ' over' : diff < -5 ? ' under' : ''}`}>{clock(diff, true)}</td>
                          <td><div className="lp-pr-b"><i className={sec > p + 5 ? 'o' : undefined} style={{ width: `${sec / longest * 100}%` }} /><u style={{ left: `${p / longest * 100}%` }} /></div></td>
                        </tr>
                      )
                    })}</tbody>
                  </table>
                </div>
                <div className="lp-pr-acts"><button type="button" className="lp-btn primary" onClick={start}>{t('editor.practice.window.again')}</button>
                  <span>{t('landing.demos.rehearse.kept', { path: `${t('editor.present.present')} ▾ › ${t('dialogs.practiceRuns.title')}` })}</span></div>
              </div>
            )}
          </div>
          <div className="lp-pr-controls">
            <button type="button" className="lp-btn ghost" disabled={state !== 'running'} onClick={next}>{t('landing.demos.rehearse.nextSlide')}</button>
            <span>{state === 'done' ? t('landing.demos.rehearse.againHint') : t('landing.demos.rehearse.autoHint')}</span>
          </div>
        </div>
        <aside className="lp-pr-outline" aria-label={t('landing.demos.rehearse.outlineLabel')}>
          <div className="lp-pr-outline-head"><b>{t('panels.outline.outline')}</b><span>{t('landing.demos.rehearse.totals', { planned: clock(planned), length: clock(TARGET) })}</span></div>
          <ol>{talk.map((s, i) => {
            const practiced = lastRun ? lastRun[i] : 0
            return (
              <li key={s.id} className={state === 'running' && i === at ? 'cur' : undefined}>
                <span className="n">{i + 1}</span><span className="t">{s.title}</span>
                <span className={`m${changed[i] ? ' changed' : ''}`}>{t('panels.outline.minutes', { minutes: fmtMinutes(plan[i]) })}</span>
                <span className={`pt${practiced > plan[i] * 60 + 5 ? ' over' : ''}`} title={practiced ? t('panels.outline.practicedHint') : undefined}>{practiced ? clock(practiced) : ''}</span>
              </li>
            )
          })}</ol>
          <div className="lp-pr-outline-foot">
            {lastRun ? (<>
              <span>{t('panels.outline.lastPractice')} <b>{clock(runTotal)}</b>. {changed.length ? t('landing.demos.rehearse.followed') : t('landing.demos.rehearse.planHint')}</span>
              {!changed.length && <button type="button" className="lp-btn ghost" onClick={planFromRun}>{t('dialogs.practiceRuns.plan')}</button>}
            </>) : <span>{t('landing.demos.rehearse.before')}</span>}
          </div>
        </aside>
      </div>
    </div>
  )
}
