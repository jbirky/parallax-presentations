// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// A deck's live sessions of the last 30 days that asked polls: what each poll
// was answered, and a session's answers as a CSV file.

import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'
import { api } from '../utils/api'
import { useI18n, useT, Trans, tActive, intlLocale } from '../i18n'

const R = 'elements.poll.results.'
const when = (session, locale) => new Date(session.startedAt)
  .toLocaleString(locale, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
const answers = n => tActive(R + 'answers', { count: n })
const round = n => Number(n.toFixed(2)).toLocaleString(intlLocale())
// A price, with both of its cents or neither, as the market's slide writes it
const cents = n => Number(n).toLocaleString(intlLocale(), { minimumFractionDigits: Math.round(n * 100) % 100 ? 2 : 0, maximumFractionDigits: 2 })

function Bar({ label, count, most, right }) {
  const t = useT()
  return (
    <div className="plr-row">
      <span className="plr-label" title={label}>{label}{right && <b className="plr-right" title={t(R + 'correctAnswer')}> ✓</b>}</span>
      <span className="plr-bar"><i style={{ width: `${most ? (100 * count) / most : 0}%` }} /></span>
      <span className="plr-count">{count}</span>
    </div>
  )
}

function Results({ poll }) {
  const t = useT()
  if (poll.kind === 'qa') {
    return (
      <ul className="plr-questions">
        {poll.questions.map((q, i) => (
          <li key={i} className={q.status}>
            <b>▲ {q.votes}</b>
            <span>{q.text}{q.status !== 'approved' && <span className="plr-status">{q.status === 'pending' ? t(R + 'notReviewed') : t(R + 'status.' + q.status)}</span>}</span>
          </li>
        ))}
      </ul>
    )
  }
  if (!poll.voters) return <p className="dim">{t(R + 'noAnswers')}</p>
  if (poll.kind === 'market') {
    const amount = n => `${poll.prefix || ''}${cents(n)}${poll.suffix || ''}`
    return (
      <>
        <p><Trans k={R + (poll.price !== null ? 'marketAt' : 'market')} vars={{ buyers: poll.buyers, sellers: poll.sellers, trades: t(R + 'trades', { count: poll.trades }), price: poll.price !== null ? amount(poll.price) : '' }} components={{ b: <b /> }} /></p>
        {poll.eqPrice !== null && (
          <p>{t(R + 'equilibrium', { trades: t(R + 'trades', { count: poll.eqTrades }), price: amount(poll.eqPrice) })}{poll.efficiency !== null && t(R + 'efficiency', { percent: Math.round(100 * poll.efficiency) })}</p>
        )}
      </>
    )
  }
  if (poll.kind === 'number') {
    const amount = n => `${poll.prefix || ''}${round(n)}${poll.suffix || ''}`
    return (
      <p>
        <Trans k={R + 'number'} vars={{ median: amount(poll.median), mean: amount(poll.mean), lowest: amount(poll.lowest), highest: amount(poll.highest) }} components={{ b: <b /> }} />
        {poll.answer !== null && t(R + 'numberAnswer', { answer: amount(poll.answer) })}
      </p>
    )
  }
  if (poll.kind === 'rating') {
    const most = Math.max(...poll.counts)
    return (
      <>
        <p><Trans k={R + 'rating'} vars={{ mean: round(poll.mean), low: poll.lowLabel ? t(R + 'withLabel', { value: poll.min, label: poll.lowLabel }) : poll.min, high: poll.highLabel ? t(R + 'withLabel', { value: poll.max, label: poll.highLabel }) : poll.max }} components={{ b: <b /> }} /></p>
        {poll.counts.map((count, i) => <Bar key={i} label={String(poll.min + i)} count={count} most={most} />)}
      </>
    )
  }
  if (poll.kind === 'words') {
    return (
      <ul className="plr-words">
        {poll.words.map(w => (
          <li key={w.word} className={w.status}>
            {w.word}{w.count > 1 && <span className="dim"> ×{w.count}</span>}
            {w.status !== 'approved' && <span className="plr-status">{w.status === 'hidden' ? t(R + 'status.hidden') : t(R + 'notReviewed')}</span>}
          </li>
        ))}
      </ul>
    )
  }
  const most = Math.max(...poll.options.map(o => o.votes))
  return poll.options.map((o, i) => <Bar key={i} label={o.text || t(R + 'answer', { letter: 'ABCDEFGHIJ'[i] })} count={o.votes} most={most} right={o.correct} />)
}

export default function PollResultsModal({ presentationId, onClose }) {
  const { t, locale } = useI18n()
  const [sessions, setSessions] = useState(null)
  const [chosen, setChosen] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let open = true
    api.getLiveResults(presentationId).then(result => {
      if (!open) return
      const list = result.sessions.filter(s => s.polls.length)
      setSessions(list)
      setChosen(list[0]?.code || null)
    }).catch(err => open && setError(err.message))
    return () => { open = false }
  }, [presentationId])

  const session = sessions?.find(s => s.code === chosen) || null
  const download = async () => {
    setError('')
    try {
      const url = URL.createObjectURL(await api.getLiveResultsCsv(presentationId, session.code))
      const link = document.createElement('a')
      link.href = url
      link.download = `poll-results-${session.code}.csv`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 10000)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal practice-modal poll-results-modal" onClick={e => e.stopPropagation()} role="dialog" aria-label={t(R + 'title')}>
        <div className="pr-head">
          <h2>{t(R + 'title')}</h2>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 4 }} aria-label={t('common.close')}><X size={16} /></button>
        </div>
        <p className="pr-lead">{t(R + 'lead')}</p>
        {error && <p role="alert" style={{ color: 'var(--danger)', fontSize: 12 }}>{error}</p>}
        {!sessions ? (!error && <div className="pr-empty"><p>{t(R + 'reading')}</p></div>) : !session ? (
          <div className="pr-empty"><p>{t(R + 'none')}</p></div>
        ) : (
          <div className="pr-body">
            <div className="pr-runs" role="listbox" aria-label={t(R + 'sessions')}>
              {sessions.map(s => (
                <button key={s.code} role="option" aria-selected={s.code === session.code} className={'pr-run' + (s.code === session.code ? ' on' : '')} onClick={() => setChosen(s.code)}>
                  <span className="pr-when">{s.running ? t(R + 'running', { when: when(s, locale) }) : when(s, locale)}</span>
                  <span className="pr-total"><Trans k={R + 'polls'} vars={{ count: s.polls.length, answers: answers(s.polls.reduce((n, p) => n + p.voters, 0)) }} components={{ b: <b /> }} /></span>
                </button>
              ))}
            </div>
            <div className="pr-detail">
              <div className="plr-polls">
                {session.polls.map(poll => (
                  <section key={poll.id}>
                    <h3>{poll.question}</h3>
                    <div className="plr-sum dim">{poll.kind === 'qa' ? t(R + 'questions', { count: poll.questions.length, people: t(R + 'people', { count: poll.voters }) }) : poll.kind === 'market' ? t(R + 'orders', { count: poll.voters }) : answers(poll.voters)}</div>
                    <Results poll={poll} />
                  </section>
                ))}
              </div>
              <div className="pr-acts">
                <button className="btn btn-primary" onClick={download}><Download size={14} /> {t(R + 'downloadCsv')}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
