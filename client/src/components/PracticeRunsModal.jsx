// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// A deck's practice runs (utils/practice.js): each run's time on every slide
// against the minutes planned in the outline. A run's times can become the
// plan. The editor does the work; this only shows the runs.

import { useState } from 'react'
import { Timer, Trash2, X, Wand2 } from 'lucide-react'
import { clock, runRows } from '../utils/practice'
import { useI18n, tActive } from '../i18n'

const when = (run, locale) => new Date(run.startedAt || run.endedAt)
  .toLocaleString(locale, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

function verdict(run) {
  if (!run.target) return ''
  const d = run.total - run.target
  if (Math.abs(d) < 5) return tActive('dialogs.practiceRuns.rightOnTime')
  return d > 0 ? tActive('dialogs.practiceRuns.over', { time: clock(d) }) : tActive('dialogs.practiceRuns.toSpare', { time: clock(-d) })
}

export default function PracticeRunsModal({ runs, onPractice, onUsePlan, onDelete, onClose }) {
  const { t, locale } = useI18n()
  const newest = runs.slice().reverse()
  const [chosen, setChosen] = useState(newest[0]?.id || null)
  const run = newest.find(r => r.id === chosen) || newest[0] || null
  const rows = run ? runRows(run) : []
  const longest = Math.max(1, ...rows.map(r => Math.max(r.seconds, r.allotted || 0)))
  const planned = rows.some(r => r.allotted)

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal practice-modal" onClick={e => e.stopPropagation()} role="dialog" aria-label={t('dialogs.practiceRuns.title')}>
        <div className="pr-head">
          <h2>{t('dialogs.practiceRuns.title')}</h2>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 4 }} aria-label={t('common.close')}><X size={16} /></button>
        </div>
        <p className="pr-lead">{t('dialogs.practiceRuns.lead')}</p>
        {!run ? (
          <div className="pr-empty">
            <p>{t('dialogs.practiceRuns.empty')}</p>
            <button className="btn btn-primary" onClick={onPractice}><Timer size={14} /> {t('dialogs.practiceRuns.practice')}</button>
          </div>
        ) : (
          <div className="pr-body">
            <div className="pr-runs" role="listbox" aria-label={t('dialogs.practiceRuns.runs')}>
              {newest.map((r, i) => {
                const d = r.target ? r.total - r.target : 0
                return (
                  <button key={r.id} role="option" aria-selected={r.id === run.id} className={'pr-run' + (r.id === run.id ? ' on' : '')} onClick={() => setChosen(r.id)}>
                    <span className="pr-when">{i === 0 ? t('dialogs.practiceRuns.latest', { when: when(r, locale) }) : when(r, locale)}</span>
                    <span className="pr-total"><b>{clock(r.total)}</b>{r.target ? <span className={d > 5 ? 'over' : d < -5 ? 'under' : ''}> {verdict(r)}</span> : null}</span>
                  </button>
                )
              })}
            </div>
            <div className="pr-detail">
              <div className="pr-sum">
                <b>{clock(run.total)}</b>{run.target ? <> {t('dialogs.practiceRuns.of', { time: clock(run.target) })} · <span className={run.total - run.target > 5 ? 'over' : run.total - run.target < -5 ? 'under' : ''}>{verdict(run)}</span></> : null}
              </div>
              <div className="pr-table-wrap">
                <table className="pr-table">
                  <thead><tr><th className="num">#</th><th>{t('dialogs.practiceRuns.slide')}</th><th className="num">{t('dialogs.practiceRuns.planned')}</th><th className="num">{t('dialogs.practiceRuns.practiceCol')}</th><th className="num">±</th><th aria-label={t('dialogs.practiceRuns.time')} /></tr></thead>
                  <tbody>
                    {rows.map(r => (
                      <tr key={r.id + r.n}>
                        <td className="num dim">{r.n}</td>
                        <td className="title" title={r.title}>{r.title}</td>
                        <td className="num">{r.allotted ? clock(r.allotted) : <span className="dim">–</span>}</td>
                        <td className="num">{r.seconds ? clock(r.seconds) : <span className="dim">{t('dialogs.practiceRuns.skipped')}</span>}</td>
                        <td className={'num ' + (r.diff == null ? '' : r.diff > 5 ? 'over' : r.diff < -5 ? 'under' : '')}>{r.diff == null ? '' : clock(r.diff, true)}</td>
                        <td className="bar">
                          <div className="pr-bar">
                            <i className={r.allotted && r.seconds > r.allotted + 5 ? 'o' : ''} style={{ width: (r.seconds / longest * 100) + '%' }} />
                            {r.allotted ? <u style={{ left: (r.allotted / longest * 100) + '%' }} /> : null}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="pr-acts">
                <button className="btn btn-primary" onClick={onPractice}><Timer size={14} /> {t('dialogs.practiceRuns.again')}</button>
                <button className="btn btn-secondary" onClick={() => onUsePlan(run)} title={planned ? t('dialogs.practiceRuns.planTitleReplace') : t('dialogs.practiceRuns.planTitleNew')}>
                  <Wand2 size={14} /> {t('dialogs.practiceRuns.plan')}
                </button>
                <span className="grow" />
                <button className="btn btn-ghost" onClick={() => onDelete(run.id)} title={t('dialogs.practiceRuns.deleteTitle')}><Trash2 size={14} /> {t('common.delete')}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
