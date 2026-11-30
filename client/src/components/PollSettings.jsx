// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The inspector's settings for a poll: its question and answers, which are
// correct (a quiz), how votes show, and the slide's clicks.

import { MAX_OPTIONS, pollModel } from '../utils/pollElement'

const label = { fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }
const check = { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }

export default function PollSettings({ element, onUpdate }) {
  const poll = pollModel(element)
  const quiz = poll.correct.length > 0
  const letter = i => 'ABCDEFGHIJ'[i]

  const setOption = (i, text) => onUpdate({ options: poll.options.map((o, k) => (k === i ? text : o)) })
  const setCorrect = (i, on) => onUpdate({ correct: on ? [...poll.correct, i].sort((a, b) => a - b) : poll.correct.filter(c => c !== i) })
  // The correct answers move up with the ones after a removed one
  const remove = i => onUpdate({
    options: poll.options.filter((_, k) => k !== i),
    correct: poll.correct.filter(c => c !== i).map(c => (c > i ? c - 1 : c)),
  })

  return (
    <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div>
        <div style={label}>Question</div>
        <textarea className="prop-input" aria-label="Question" rows={2} maxLength={500} value={element.question || ''}
          onChange={e => onUpdate({ question: e.target.value })} style={{ width: '100%', resize: 'vertical', fontFamily: 'inherit' }} />
      </div>
      <div>
        <div style={{ ...label, display: 'flex', justifyContent: 'space-between' }}><span>Answers</span><span>Correct</span></div>
        {poll.options.map((option, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
            <span style={{ width: 12, fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>{letter(i)}</span>
            <input className="prop-input" type="text" aria-label={`Answer ${letter(i)}`} maxLength={200} value={option}
              onChange={e => setOption(i, e.target.value)} style={{ flex: 1, minWidth: 0 }} />
            <button type="button" aria-label={`Remove answer ${letter(i)}`} title="Remove" disabled={poll.options.length <= 2} onClick={() => remove(i)}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: poll.options.length > 2 ? 'pointer' : 'default', opacity: poll.options.length > 2 ? 1 : 0.35, fontSize: 14, padding: '0 2px' }}>×</button>
            <input type="checkbox" aria-label={`Answer ${letter(i)} is correct`} title="Correct answer" checked={poll.correct.includes(i)}
              onChange={e => setCorrect(i, e.target.checked)} />
          </div>
        ))}
        {poll.options.length < MAX_OPTIONS && (
          <button type="button" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 11, padding: '4px 8px' }}
            onClick={() => onUpdate({ options: [...poll.options, ''] })}>Add answer</button>
        )}
      </div>
      <label style={check}>
        <input type="checkbox" checked={poll.multiple} onChange={e => onUpdate({ multiple: e.target.checked })} />
        Let people pick several
      </label>
      <div>
        <div style={label}>Show votes</div>
        <select className="prop-input" aria-label="Show votes" value={poll.showResults} onChange={e => onUpdate({ showResults: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
          <option value="live">As they come in</option>
          <option value="closed">When voting closes</option>
        </select>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <label style={{ ...label, flex: 1 }}>Text size
          <input className="prop-input" type="number" min={10} max={80} value={poll.fontSize}
            onChange={e => { const n = Number(e.target.value); if (n >= 10 && n <= 80) onUpdate({ fontSize: n }) }} style={{ width: '100%' }} />
        </label>
        <label style={{ ...label, flex: 1 }}>{quiz ? 'First step' : 'Closes at step'}
          <input className="prop-input" type="number" min={1} max={1000} step={1} value={poll.stepStart}
            onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdate({ stepStart: n }) }} style={{ width: '100%' }} />
        </label>
      </div>
      <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
        In <strong>Live Present</strong> (cloud version), the audience answers on their phones. {quiz
          ? `Click ${poll.stepStart} closes voting and click ${poll.stepStart + 1} shows the answer. Presented any other way, click ${poll.stepStart} shows it.`
          : `Click ${poll.stepStart} closes voting. Presented any other way, the slide shows the question and answers.`} A slide asks its first poll only.
      </p>
    </div>
  )
}
