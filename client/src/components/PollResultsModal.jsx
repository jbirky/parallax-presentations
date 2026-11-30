// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// A deck's live sessions of the last 30 days that asked polls: what each poll
// was answered, and a session's answers as a CSV file.

import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'
import { api } from '../utils/api'

const when = session => new Date(session.startedAt)
  .toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
const answers = n => `${n} ${n === 1 ? 'answer' : 'answers'}`
const round = n => Number(n.toFixed(2)).toLocaleString('en-US')
// A price, with both of its cents or neither, as the market's slide writes it
const cents = n => Number(n).toLocaleString('en-US', { minimumFractionDigits: Math.round(n * 100) % 100 ? 2 : 0, maximumFractionDigits: 2 })

function Bar({ label, count, most, right }) {
  return (
    <div className="plr-row">
      <span className="plr-label" title={label}>{label}{right && <b className="plr-right" title="Correct answer"> ✓</b>}</span>
      <span className="plr-bar"><i style={{ width: `${most ? (100 * count) / most : 0}%` }} /></span>
      <span className="plr-count">{count}</span>
    </div>
  )
}

function Results({ poll }) {
  if (poll.kind === 'qa') {
    return (
      <ul className="plr-questions">
        {poll.questions.map((q, i) => (
          <li key={i} className={q.status}>
            <b>▲ {q.votes}</b>
            <span>{q.text}{q.status !== 'approved' && <span className="plr-status">{q.status === 'pending' ? 'not reviewed' : q.status}</span>}</span>
          </li>
        ))}
      </ul>
    )
  }
  if (!poll.voters) return <p className="dim">No answers.</p>
  if (poll.kind === 'market') {
    const amount = n => `${poll.prefix || ''}${cents(n)}${poll.suffix || ''}`
    return (
      <>
        <p>{poll.buyers} buyers and {poll.sellers} sellers · {poll.trades} {poll.trades === 1 ? 'trade' : 'trades'}{poll.price !== null && <> at <b>{amount(poll.price)}</b></>}</p>
        {poll.eqPrice !== null && (
          <p>With their true values and costs: {poll.eqTrades} {poll.eqTrades === 1 ? 'trade' : 'trades'} at {amount(poll.eqPrice)}{poll.efficiency !== null && <> · the market made {Math.round(100 * poll.efficiency)}% of the possible gains</>}</p>
        )}
      </>
    )
  }
  if (poll.kind === 'number') {
    const amount = n => `${poll.prefix || ''}${round(n)}${poll.suffix || ''}`
    return (
      <p>
        Median <b>{amount(poll.median)}</b> · average {amount(poll.mean)} · from {amount(poll.lowest)} to {amount(poll.highest)}
        {poll.answer !== null && <> · correct answer {amount(poll.answer)}</>}
      </p>
    )
  }
  if (poll.kind === 'rating') {
    const most = Math.max(...poll.counts)
    return (
      <>
        <p>Average <b>{round(poll.mean)}</b> from {poll.min}{poll.lowLabel && ` (${poll.lowLabel})`} to {poll.max}{poll.highLabel && ` (${poll.highLabel})`}</p>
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
            {w.status !== 'approved' && <span className="plr-status">{w.status === 'hidden' ? 'hidden' : 'not reviewed'}</span>}
          </li>
        ))}
      </ul>
    )
  }
  const most = Math.max(...poll.options.map(o => o.votes))
  return poll.options.map((o, i) => <Bar key={i} label={o.text || `Answer ${'ABCDEFGHIJ'[i]}`} count={o.votes} most={most} right={o.correct} />)
}

export default function PollResultsModal({ presentationId, onClose }) {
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
      <div className="modal practice-modal poll-results-modal" onClick={e => e.stopPropagation()} role="dialog" aria-label="Poll results">
        <div className="pr-head">
          <h2>Poll results</h2>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 4 }} aria-label="Close"><X size={16} /></button>
        </div>
        <p className="pr-lead">What your audience answered in Live Present. Sessions and their answers are deleted 30 days after they start. Answers are anonymous.</p>
        {error && <p role="alert" style={{ color: 'var(--danger)', fontSize: 12 }}>{error}</p>}
        {!sessions ? (!error && <div className="pr-empty"><p>Reading the results…</p></div>) : !session ? (
          <div className="pr-empty"><p>No live session of this presentation has asked a poll in the last 30 days.</p></div>
        ) : (
          <div className="pr-body">
            <div className="pr-runs" role="listbox" aria-label="Sessions">
              {sessions.map(s => (
                <button key={s.code} role="option" aria-selected={s.code === session.code} className={'pr-run' + (s.code === session.code ? ' on' : '')} onClick={() => setChosen(s.code)}>
                  <span className="pr-when">{when(s)}{s.running ? ' · running' : ''}</span>
                  <span className="pr-total"><b>{s.polls.length}</b> {s.polls.length === 1 ? 'poll' : 'polls'} · {answers(s.polls.reduce((n, p) => n + p.voters, 0))}</span>
                </button>
              ))}
            </div>
            <div className="pr-detail">
              <div className="plr-polls">
                {session.polls.map(poll => (
                  <section key={poll.id}>
                    <h3>{poll.question}</h3>
                    <div className="plr-sum dim">{poll.kind === 'qa' ? `${poll.questions.length} ${poll.questions.length === 1 ? 'question' : 'questions'} from ${poll.voters} ${poll.voters === 1 ? 'person' : 'people'}` : poll.kind === 'market' ? `${poll.voters} ${poll.voters === 1 ? 'order' : 'orders'}` : answers(poll.voters)}</div>
                    <Results poll={poll} />
                  </section>
                ))}
              </div>
              <div className="pr-acts">
                <button className="btn btn-primary" onClick={download}><Download size={14} /> Download CSV</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
