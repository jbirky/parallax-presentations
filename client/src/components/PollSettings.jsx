// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The inspector's settings for a poll: its question; what people answer with
// (its options, a number in a range, a point on a rating scale, or words); the
// correct answer (a quiz); how votes show, and the slide's clicks.

import { useState } from 'react'
import { MAX_OPTIONS, pollModel, isQuiz, defaultPoll } from '../utils/pollElement'
import { slideTitle } from '../utils/templateFacts'
import { useT, Trans } from '../i18n'

const P = 'elements.poll.'
const label = { fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }
const check = { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }

// A rating's scales, as [lowest, highest]
const SCALES = [[1, 3], [1, 5], [1, 7], [1, 10], [0, 10]]

// A number as it's typed, saved once it reads as one; an optional one can be
// left empty
function NumberInput({ name, value, optional, onCommit }) {
  const t = useT()
  const [draft, setDraft] = useState(null)
  return (
    <input className="prop-input" type="number" step="any" aria-label={name} value={draft ?? value ?? ''} placeholder={optional ? t('common.none') : undefined}
      onChange={e => {
        const text = e.target.value
        setDraft(text)
        if (text.trim() === '') { if (optional) onCommit(null) } else if (Number.isFinite(Number(text))) onCommit(Number(text))
      }}
      onBlur={() => setDraft(null)} style={{ width: '100%' }} />
  )
}

export default function PollSettings({ element, onUpdate, onGraphAnswers, slides = [] }) {
  const t = useT()
  const poll = pollModel(element)
  const quiz = isQuiz(poll)
  const numeric = poll.kind === 'number'
  const choice = poll.kind === 'choice'
  const asking = poll.kind === 'qa'
  const market = poll.kind === 'market'
  // Whether its answers choose the next slide, even with none chosen yet
  const branching = choice && Array.isArray(element.goTo)
  const here = slides.findIndex(s => (s.elements || []).some(el => el.id === element.id))
  const others = slides.map((slide, i) => ({ slide, i })).filter(({ i }) => i !== here)
  // Each answer to a slide after this one, in order, to begin with
  const toggleBranching = on => {
    if (!on) return onUpdate({ goTo: undefined })
    const after = slides.slice(here + 1)
    onUpdate({ goTo: poll.options.map((_, i) => (after[Math.min(i, after.length - 1)] || others.at(-1)?.slide)?.id ?? null), correct: [], multiple: false })
  }
  const setTarget = (i, id) => onUpdate({ goTo: poll.options.map((_, k) => (k === i ? id || null : element.goTo?.[k] ?? null)) })
  const setKind = kind => {
    if (kind === 'number') return onUpdate({ kind, min: element.min ?? 0, max: element.max ?? 100 })
    if (kind === 'rating') return onUpdate({ kind, min: 1, max: 5 })
    if (kind === 'words' || kind === 'qa') return onUpdate({ kind })
    if (kind === 'market') return onUpdate({ kind, min: 1, max: 10, prefix: element.prefix ?? '$' })
    onUpdate({ kind, ...(!element.options?.length && { options: defaultPoll().options, correct: [] }) })
  }
  const scale = `${poll.min}-${poll.max}`
  const letter = i => 'ABCDEFGHIJ'[i]

  const setOption = (i, text) => onUpdate({ options: poll.options.map((o, k) => (k === i ? text : o)) })
  const setCorrect = (i, on) => onUpdate({ correct: on ? [...poll.correct, i].sort((a, b) => a - b) : poll.correct.filter(c => c !== i) })
  // The correct answers move up with the ones after a removed one, as the
  // slides its answers lead to do
  const remove = i => onUpdate({
    options: poll.options.filter((_, k) => k !== i),
    correct: poll.correct.filter(c => c !== i).map(c => (c > i ? c - 1 : c)),
    ...(branching && { goTo: element.goTo.filter((_, k) => k !== i) }),
  })

  return (
    <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div>
        <div style={label}>{asking ? t(P + 'title') : market ? t(P + 'market') : t(P + 'question')}</div>
        <textarea className="prop-input" aria-label={t(P + 'question')} rows={2} maxLength={500} value={element.question || ''}
          onChange={e => onUpdate({ question: e.target.value })} style={{ width: '100%', resize: 'vertical', fontFamily: 'inherit' }} />
      </div>
      <div>
        <div style={label}>{t(P + 'answerWith')}</div>
        <select className="prop-input" aria-label={t(P + 'answerWith')} value={poll.kind} onChange={e => setKind(e.target.value)} style={{ padding: '4px 6px', width: '100%' }}>
          <option value="choice">{t(P + 'kind.choice')}</option>
          <option value="number">{t(P + 'kind.number')}</option>
          <option value="rating">{t(P + 'kind.rating')}</option>
          <option value="words">{t(P + 'kind.words')}</option>
          <option value="qa">{t(P + 'kind.qa')}</option>
          <option value="market">{t(P + 'kind.market')}</option>
        </select>
      </div>
      {poll.kind === 'rating' && (
        <>
          <div>
            <div style={label}>{t(P + 'scale')}</div>
            <select className="prop-input" aria-label={t(P + 'scale')} value={scale} onChange={e => { const [min, max] = e.target.value.split('-').map(Number); onUpdate({ min, max }) }} style={{ padding: '4px 6px', width: '100%' }}>
              {!SCALES.some(([a, b]) => `${a}-${b}` === scale) && <option value={scale}>{t(P + 'range', { min: poll.min, max: poll.max })}</option>}
              {SCALES.map(([min, max]) => <option key={`${min}-${max}`} value={`${min}-${max}`}>{t(P + 'range', { min, max })}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <label style={{ ...label, flex: 1 }}>{t(P + 'lowEnd')}
              <input className="prop-input" type="text" aria-label={t(P + 'lowEnd')} maxLength={40} placeholder={t(P + 'lowPlaceholder')} value={element.lowLabel || ''} onChange={e => onUpdate({ lowLabel: e.target.value })} style={{ width: '100%' }} />
            </label>
            <label style={{ ...label, flex: 1 }}>{t(P + 'highEnd')}
              <input className="prop-input" type="text" aria-label={t(P + 'highEnd')} maxLength={40} placeholder={t(P + 'highPlaceholder')} value={element.highLabel || ''} onChange={e => onUpdate({ highLabel: e.target.value })} style={{ width: '100%' }} />
            </label>
          </div>
        </>
      )}
      {poll.kind === 'words' && (
        <>
          <label style={label}>{t(P + 'wordsEach')}
            <select className="prop-input" aria-label={t(P + 'wordsEach')} value={poll.maxAnswers} onChange={e => onUpdate({ maxAnswers: Number(e.target.value) })} style={{ padding: '4px 6px', width: '100%' }}>
              {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <label style={check}>
            <input type="checkbox" checked={poll.moderate} onChange={e => onUpdate({ moderate: e.target.checked })} />
            {t(P + 'approveWords')}
          </label>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
            <Trans k={P + 'reviewNote'} components={{ b: <strong /> }} />
          </p>
        </>
      )}
      {asking && (
        <>
          <label style={check}>
            <input type="checkbox" checked={poll.moderate} onChange={e => onUpdate({ moderate: e.target.checked })} />
            {t(P + 'approveQuestions')}
          </label>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
            <Trans k={P + 'qaNote'} components={{ b: <strong /> }} />
          </p>
        </>
      )}
      {market && (
        <>
          <div style={{ display: 'flex', gap: 10 }}>
            <label style={{ ...label, flex: 1 }}>{t(P + 'lowestValue')}<NumberInput key={`${element.id}-min`} name={t(P + 'lowestValue')} value={poll.min} onCommit={min => onUpdate({ min })} /></label>
            <label style={{ ...label, flex: 1 }}>{t(P + 'highestValue')}<NumberInput key={`${element.id}-max`} name={t(P + 'highestValue')} value={poll.max} onCommit={max => onUpdate({ max })} /></label>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <label style={{ ...label, flex: 1 }}>{t(P + 'before')}
              <input className="prop-input" type="text" aria-label={t(P + 'beforeNumber')} maxLength={12} placeholder="$" value={element.prefix || ''} onChange={e => onUpdate({ prefix: e.target.value })} style={{ width: '100%' }} />
            </label>
            <label style={{ ...label, flex: 1 }}>{t(P + 'after')}
              <input className="prop-input" type="text" aria-label={t(P + 'afterNumber')} maxLength={12} value={element.suffix || ''} onChange={e => onUpdate({ suffix: e.target.value })} style={{ width: '100%' }} />
            </label>
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
            {t(P + 'marketNote')}
          </p>
        </>
      )}
      {numeric && (
        <>
          <div style={{ display: 'flex', gap: 10 }}>
            <label style={{ ...label, flex: 1 }}>{t(P + 'lowest')}<NumberInput key={`${element.id}-min`} name={t(P + 'lowest')} value={poll.min} onCommit={min => onUpdate({ min })} /></label>
            <label style={{ ...label, flex: 1 }}>{t(P + 'highest')}<NumberInput key={`${element.id}-max`} name={t(P + 'highest')} value={poll.max} onCommit={max => onUpdate({ max })} /></label>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <label style={{ ...label, flex: 1 }}>{t(P + 'before')}
              <input className="prop-input" type="text" aria-label={t(P + 'beforeNumber')} maxLength={12} placeholder="$" value={element.prefix || ''} onChange={e => onUpdate({ prefix: e.target.value })} style={{ width: '100%' }} />
            </label>
            <label style={{ ...label, flex: 1 }}>{t(P + 'after')}
              <input className="prop-input" type="text" aria-label={t(P + 'afterNumber')} maxLength={12} placeholder=" km" value={element.suffix || ''} onChange={e => onUpdate({ suffix: e.target.value })} style={{ width: '100%' }} />
            </label>
          </div>
          <label style={label}>{t(P + 'correctQuiz')}<NumberInput key={`${element.id}-answer`} name={t(P + 'correctAnswer')} value={element.answer} optional onCommit={answer => onUpdate({ answer })} /></label>
          {element.answer !== null && element.answer !== undefined && poll.answer === null && (
            <p style={{ fontSize: 11, color: '#e5484d', margin: 0 }}>{t(P + 'outside')}</p>
          )}
          {onGraphAnswers && (
            <button type="button" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 11, padding: '4px 8px' }}
              title={t(P + 'graphTitle')} onClick={() => onGraphAnswers(element)}>{t(P + 'graph')}</button>
          )}
        </>
      )}
      {choice && (
      <div>
        <div style={{ ...label, display: 'flex', justifyContent: 'space-between' }}><span>{t(P + 'answers')}</span>{!branching && <span>{t(P + 'correct')}</span>}</div>
        {poll.options.map((option, i) => (
          <div key={i} style={{ marginBottom: branching ? 8 : 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 12, fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>{letter(i)}</span>
            <input className="prop-input" type="text" aria-label={t(P + 'answer', { letter: letter(i) })} maxLength={200} value={option}
              onChange={e => setOption(i, e.target.value)} style={{ flex: 1, minWidth: 0 }} />
            <button type="button" aria-label={t(P + 'removeAnswer', { letter: letter(i) })} title={t('common.remove')} disabled={poll.options.length <= 2} onClick={() => remove(i)}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: poll.options.length > 2 ? 'pointer' : 'default', opacity: poll.options.length > 2 ? 1 : 0.35, fontSize: 14, padding: '0 2px' }}>×</button>
            {!branching && (
              <input type="checkbox" aria-label={t(P + 'isCorrect', { letter: letter(i) })} title={t(P + 'correctAnswer')} checked={poll.correct.includes(i)}
                onChange={e => setCorrect(i, e.target.checked)} />
            )}
          </div>
          {branching && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, margin: '3px 0 0 17px' }}>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }} aria-hidden="true">→</span>
              <select className="prop-input" aria-label={t(P + 'goesTo', { letter: letter(i) })} value={element.goTo[i] || ''} onChange={e => setTarget(i, e.target.value)} style={{ flex: 1, minWidth: 0, padding: '3px 4px' }}>
                <option value="">{t(P + 'nowhere')}</option>
                {element.goTo[i] && !others.some(({ slide }) => slide.id === element.goTo[i]) && <option value={element.goTo[i]}>{t(P + 'deletedSlide')}</option>}
                {others.map(({ slide, i: n }) => <option key={slide.id} value={slide.id}>{n + 1}. {slideTitle(slide, n)}</option>)}
              </select>
            </div>
          )}
          </div>
        ))}
        {poll.options.length < MAX_OPTIONS && (
          <button type="button" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 11, padding: '4px 8px' }}
            onClick={() => onUpdate({ options: [...poll.options, ''], ...(branching && { goTo: [...element.goTo, null] }) })}>{t(P + 'addAnswer')}</button>
        )}
      </div>
      )}
      {choice && others.length > 0 && (
        <label style={check}>
          <input type="checkbox" checked={branching} onChange={e => toggleBranching(e.target.checked)} />
          {t(P + 'branching')}
        </label>
      )}
      {choice && !branching && (
        <label style={check}>
          <input type="checkbox" checked={poll.multiple} onChange={e => onUpdate({ multiple: e.target.checked })} />
          {t(P + 'multiple')}
        </label>
      )}
      {!asking && !market && (
        <div>
          <div style={label}>{t(P + 'showVotes')}</div>
          <select className="prop-input" aria-label={t(P + 'showVotes')} value={poll.showResults} onChange={e => onUpdate({ showResults: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
            <option value="live">{t(P + 'live')}</option>
            <option value="closed">{t(P + 'closed')}</option>
          </select>
        </div>
      )}
      <div style={{ display: 'flex', gap: 10 }}>
        <label style={{ ...label, flex: 1 }}>{t(P + 'textSize')}
          <input className="prop-input" type="number" min={10} max={80} value={poll.fontSize}
            onChange={e => { const n = Number(e.target.value); if (n >= 10 && n <= 80) onUpdate({ fontSize: n }) }} style={{ width: '100%' }} />
        </label>
        {!asking && (
          <label style={{ ...label, flex: 1 }}>{quiz || poll.goTo ? t(P + 'firstStep') : t(P + 'closesAt')}
            <input className="prop-input" type="number" min={1} max={1000} step={1} value={poll.stepStart}
              onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdate({ stepStart: n }) }} style={{ width: '100%' }} />
          </label>
        )}
      </div>
      {!asking && (
        <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
          <Trans k={P + (market ? 'liveMarket' : poll.goTo ? 'liveGoTo' : quiz ? 'liveQuiz' : 'livePlain')} vars={{ step: poll.stepStart, next: poll.stepStart + 1 }} components={{ b: <strong /> }} />
        </p>
      )}
    </div>
  )
}
