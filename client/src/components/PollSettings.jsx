// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The inspector's settings for a poll: its question; what people answer with
// (its options, a number in a range, a point on a rating scale, or words); the
// correct answer (a quiz); how votes show, and the slide's clicks.

import { useState } from 'react'
import { MAX_OPTIONS, pollModel, isQuiz, defaultPoll } from '../utils/pollElement'
import { slideTitle } from '../utils/templateFacts'

const label = { fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }
const check = { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }

// A rating's scales, as [lowest, highest]
const SCALES = [[1, 3], [1, 5], [1, 7], [1, 10], [0, 10]]

// A number as it's typed, saved once it reads as one; an optional one can be
// left empty
function NumberInput({ name, value, optional, onCommit }) {
  const [draft, setDraft] = useState(null)
  return (
    <input className="prop-input" type="number" step="any" aria-label={name} value={draft ?? value ?? ''} placeholder={optional ? 'None' : undefined}
      onChange={e => {
        const text = e.target.value
        setDraft(text)
        if (text.trim() === '') { if (optional) onCommit(null) } else if (Number.isFinite(Number(text))) onCommit(Number(text))
      }}
      onBlur={() => setDraft(null)} style={{ width: '100%' }} />
  )
}

export default function PollSettings({ element, onUpdate, onGraphAnswers, slides = [] }) {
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
        <div style={label}>{asking ? 'Title' : market ? 'Market' : 'Question'}</div>
        <textarea className="prop-input" aria-label="Question" rows={2} maxLength={500} value={element.question || ''}
          onChange={e => onUpdate({ question: e.target.value })} style={{ width: '100%', resize: 'vertical', fontFamily: 'inherit' }} />
      </div>
      <div>
        <div style={label}>Answer with</div>
        <select className="prop-input" aria-label="Answer with" value={poll.kind} onChange={e => setKind(e.target.value)} style={{ padding: '4px 6px', width: '100%' }}>
          <option value="choice">Options to pick from</option>
          <option value="number">A number</option>
          <option value="rating">A rating</option>
          <option value="words">Words (a word cloud)</option>
          <option value="qa">Questions (a Q&A)</option>
          <option value="market">A market game</option>
        </select>
      </div>
      {poll.kind === 'rating' && (
        <>
          <div>
            <div style={label}>Scale</div>
            <select className="prop-input" aria-label="Scale" value={scale} onChange={e => { const [min, max] = e.target.value.split('-').map(Number); onUpdate({ min, max }) }} style={{ padding: '4px 6px', width: '100%' }}>
              {!SCALES.some(([a, b]) => `${a}-${b}` === scale) && <option value={scale}>{poll.min} to {poll.max}</option>}
              {SCALES.map(([min, max]) => <option key={`${min}-${max}`} value={`${min}-${max}`}>{min} to {max}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <label style={{ ...label, flex: 1 }}>Low end
              <input className="prop-input" type="text" aria-label="Low end" maxLength={40} placeholder="Not at all" value={element.lowLabel || ''} onChange={e => onUpdate({ lowLabel: e.target.value })} style={{ width: '100%' }} />
            </label>
            <label style={{ ...label, flex: 1 }}>High end
              <input className="prop-input" type="text" aria-label="High end" maxLength={40} placeholder="Very" value={element.highLabel || ''} onChange={e => onUpdate({ highLabel: e.target.value })} style={{ width: '100%' }} />
            </label>
          </div>
        </>
      )}
      {poll.kind === 'words' && (
        <>
          <label style={label}>Words each person can send
            <select className="prop-input" aria-label="Words each person can send" value={poll.maxAnswers} onChange={e => onUpdate({ maxAnswers: Number(e.target.value) })} style={{ padding: '4px 6px', width: '100%' }}>
              {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <label style={check}>
            <input type="checkbox" checked={poll.moderate} onChange={e => onUpdate({ moderate: e.target.checked })} />
            Approve words before they show
          </label>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
            In Live Present, <strong>Review</strong> in the red LIVE bar opens a page only you see, on this computer or your phone.
          </p>
        </>
      )}
      {asking && (
        <>
          <label style={check}>
            <input type="checkbox" checked={poll.moderate} onChange={e => onUpdate({ moderate: e.target.checked })} />
            Approve questions before they show
          </label>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
            With a Q&A on any slide, phones can ask and upvote questions all through Live Present; this slide shows the most upvoted. Approve them with <strong>Review</strong> in the red LIVE bar. One Q&A is used: the deck’s first.
          </p>
        </>
      )}
      {market && (
        <>
          <div style={{ display: 'flex', gap: 10 }}>
            <label style={{ ...label, flex: 1 }}>Lowest value<NumberInput key={`${element.id}-min`} name="Lowest value" value={poll.min} onCommit={min => onUpdate({ min })} /></label>
            <label style={{ ...label, flex: 1 }}>Highest value<NumberInput key={`${element.id}-max`} name="Highest value" value={poll.max} onCommit={max => onUpdate({ max })} /></label>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <label style={{ ...label, flex: 1 }}>Before
              <input className="prop-input" type="text" aria-label="Before the number" maxLength={12} placeholder="$" value={element.prefix || ''} onChange={e => onUpdate({ prefix: e.target.value })} style={{ width: '100%' }} />
            </label>
            <label style={{ ...label, flex: 1 }}>After
              <input className="prop-input" type="text" aria-label="After the number" maxLength={12} value={element.suffix || ''} onChange={e => onUpdate({ suffix: e.target.value })} style={{ width: '100%' }} />
            </label>
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
            Each phone becomes a buyer or a seller with a private value or cost in this range, and sends the price it will trade at. For another round, duplicate the slide.
          </p>
        </>
      )}
      {numeric && (
        <>
          <div style={{ display: 'flex', gap: 10 }}>
            <label style={{ ...label, flex: 1 }}>Lowest<NumberInput key={`${element.id}-min`} name="Lowest" value={poll.min} onCommit={min => onUpdate({ min })} /></label>
            <label style={{ ...label, flex: 1 }}>Highest<NumberInput key={`${element.id}-max`} name="Highest" value={poll.max} onCommit={max => onUpdate({ max })} /></label>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <label style={{ ...label, flex: 1 }}>Before
              <input className="prop-input" type="text" aria-label="Before the number" maxLength={12} placeholder="$" value={element.prefix || ''} onChange={e => onUpdate({ prefix: e.target.value })} style={{ width: '100%' }} />
            </label>
            <label style={{ ...label, flex: 1 }}>After
              <input className="prop-input" type="text" aria-label="After the number" maxLength={12} placeholder=" km" value={element.suffix || ''} onChange={e => onUpdate({ suffix: e.target.value })} style={{ width: '100%' }} />
            </label>
          </div>
          <label style={label}>Correct answer (makes it a quiz)<NumberInput key={`${element.id}-answer`} name="Correct answer" value={element.answer} optional onCommit={answer => onUpdate({ answer })} /></label>
          {element.answer !== null && element.answer !== undefined && poll.answer === null && (
            <p style={{ fontSize: 11, color: '#e5484d', margin: 0 }}>The correct answer is outside the range, so it isn’t used.</p>
          )}
          {onGraphAnswers && (
            <button type="button" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 11, padding: '4px 8px' }}
              title="A new slide after this one, with the answers sorted on a graph" onClick={() => onGraphAnswers(element)}>Add a graph of the answers</button>
          )}
        </>
      )}
      {choice && (
      <div>
        <div style={{ ...label, display: 'flex', justifyContent: 'space-between' }}><span>Answers</span>{!branching && <span>Correct</span>}</div>
        {poll.options.map((option, i) => (
          <div key={i} style={{ marginBottom: branching ? 8 : 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 12, fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>{letter(i)}</span>
            <input className="prop-input" type="text" aria-label={`Answer ${letter(i)}`} maxLength={200} value={option}
              onChange={e => setOption(i, e.target.value)} style={{ flex: 1, minWidth: 0 }} />
            <button type="button" aria-label={`Remove answer ${letter(i)}`} title="Remove" disabled={poll.options.length <= 2} onClick={() => remove(i)}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: poll.options.length > 2 ? 'pointer' : 'default', opacity: poll.options.length > 2 ? 1 : 0.35, fontSize: 14, padding: '0 2px' }}>×</button>
            {!branching && (
              <input type="checkbox" aria-label={`Answer ${letter(i)} is correct`} title="Correct answer" checked={poll.correct.includes(i)}
                onChange={e => setCorrect(i, e.target.checked)} />
            )}
          </div>
          {branching && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, margin: '3px 0 0 17px' }}>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }} aria-hidden="true">→</span>
              <select className="prop-input" aria-label={`Answer ${letter(i)} goes to`} value={element.goTo[i] || ''} onChange={e => setTarget(i, e.target.value)} style={{ flex: 1, minWidth: 0, padding: '3px 4px' }}>
                <option value="">Nowhere</option>
                {element.goTo[i] && !others.some(({ slide }) => slide.id === element.goTo[i]) && <option value={element.goTo[i]}>A deleted slide</option>}
                {others.map(({ slide, i: n }) => <option key={slide.id} value={slide.id}>{n + 1}. {slideTitle(slide, n)}</option>)}
              </select>
            </div>
          )}
          </div>
        ))}
        {poll.options.length < MAX_OPTIONS && (
          <button type="button" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 11, padding: '4px 8px' }}
            onClick={() => onUpdate({ options: [...poll.options, ''], ...(branching && { goTo: [...element.goTo, null] }) })}>Add answer</button>
        )}
      </div>
      )}
      {choice && others.length > 0 && (
        <label style={check}>
          <input type="checkbox" checked={branching} onChange={e => toggleBranching(e.target.checked)} />
          Answers choose the next slide
        </label>
      )}
      {choice && !branching && (
        <label style={check}>
          <input type="checkbox" checked={poll.multiple} onChange={e => onUpdate({ multiple: e.target.checked })} />
          Let people pick several
        </label>
      )}
      {!asking && !market && (
        <div>
          <div style={label}>Show votes</div>
          <select className="prop-input" aria-label="Show votes" value={poll.showResults} onChange={e => onUpdate({ showResults: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
            <option value="live">As they come in</option>
            <option value="closed">When voting closes</option>
          </select>
        </div>
      )}
      <div style={{ display: 'flex', gap: 10 }}>
        <label style={{ ...label, flex: 1 }}>Text size
          <input className="prop-input" type="number" min={10} max={80} value={poll.fontSize}
            onChange={e => { const n = Number(e.target.value); if (n >= 10 && n <= 80) onUpdate({ fontSize: n }) }} style={{ width: '100%' }} />
        </label>
        {!asking && (
          <label style={{ ...label, flex: 1 }}>{quiz || poll.goTo ? 'First step' : 'Closes at step'}
            <input className="prop-input" type="number" min={1} max={1000} step={1} value={poll.stepStart}
              onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdate({ stepStart: n }) }} style={{ width: '100%' }} />
          </label>
        )}
      </div>
      {!asking && (
        <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
          In <strong>Live Present</strong> (cloud version), the audience answers on their phones. {market
            ? `Click ${poll.stepStart} closes the market and shows the price; click ${poll.stepStart + 1} shows the true values and costs.`
            : poll.goTo
              ? `Click ${poll.stepStart} closes voting and click ${poll.stepStart + 1} goes to the winning answer’s slide. Presented any other way, clicking an answer goes to its slide.`
              : quiz
                ? `Click ${poll.stepStart} closes voting and click ${poll.stepStart + 1} shows the answer. Presented any other way, click ${poll.stepStart} shows it.`
                : `Click ${poll.stepStart} closes voting. Presented any other way, the slide shows the question and how to answer.`} A slide asks its first poll only.
        </p>
      )}
    </div>
  )
}
