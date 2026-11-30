// @vitest-environment happy-dom
import { describe, it, expect, vi } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

const sessions = [
  { code: 'abc234', startedAt: '2026-11-29T18:00:00Z', running: false, polls: [
    { id: 'c', kind: 'choice', question: 'Which?', voters: 3, options: [{ text: 'Apple', votes: 2, correct: true }, { text: 'Pear', votes: 1, correct: false }] },
    { id: 'n', kind: 'number', question: 'How much?', voters: 2, mean: 5, median: 5, lowest: 4, highest: 6, prefix: '$', suffix: '', answer: null, min: 0, max: 10 },
    { id: 'r', kind: 'rating', question: 'Clear?', voters: 2, mean: 4.5, min: 1, max: 5, lowLabel: 'No', highLabel: 'Yes', counts: [0, 0, 0, 1, 1] },
    { id: 'w', kind: 'words', question: 'Word?', voters: 2, words: [{ word: 'orbit', count: 2, status: 'approved' }, { word: 'rude', count: 1, status: 'hidden' }] },
    { id: 'e', kind: 'rating', question: 'Unanswered?', voters: 0, mean: null, min: 1, max: 5, counts: [0, 0, 0, 0, 0] },
    { id: 'm', kind: 'market', question: 'Berries', voters: 8, prefix: '$', suffix: '', buyers: 4, sellers: 4, trades: 3, price: 5.5, eqPrice: 5.25, eqTrades: 3, efficiency: 0.96 },
    { id: 'q', kind: 'qa', question: 'Ask me', voters: 1, questions: [{ text: 'Why?', votes: 4, status: 'answered' }] },
  ] },
  { code: 'empty2', startedAt: '2026-11-28T18:00:00Z', running: false, polls: [] },
]
vi.mock('../utils/api', () => ({ api: {
  getLiveResults: vi.fn(async () => ({ sessions })),
  getLiveResultsCsv: vi.fn(async () => new Blob(['a'])),
} }))
import PollResultsModal from './PollResultsModal'
import { api } from '../utils/api'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('poll results', () => {
  it('lists the sessions that asked polls, with what each was answered, and downloads one as CSV', async () => {
    const el = document.createElement('div')
    document.body.appendChild(el)
    await act(async () => createRoot(el).render(<PollResultsModal presentationId="deck" onClose={() => {}} />))
    expect(el.querySelectorAll('[role="option"]')).toHaveLength(1)
    const text = el.textContent
    for (const part of ['4 buyers and 4 sellers · 3 trades at $5.50', 'made 96% of the possible gains', '8 orders', '1 question from 1 person', '▲ 4', 'Why?', 'answered', '7 polls', '18 answers', 'Apple', 'Median $5', 'from $4 to $6', 'Average 4.5', 'from 1 (No) to 5 (Yes)', 'orbit ×2', 'hidden', 'No answers.']) expect(text).toContain(part)
    URL.createObjectURL = vi.fn(() => 'blob:x')
    URL.revokeObjectURL = vi.fn()
    await act(async () => { [...el.querySelectorAll('button')].find(b => b.textContent.trim() === 'Download CSV').click() })
    expect(api.getLiveResultsCsv).toHaveBeenCalledWith('deck', 'abc234')
  })
})
