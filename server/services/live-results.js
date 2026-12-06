// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// A live session's answers as a CSV file, for its presenter: a row an answer,
// with its question, sorted within each question so none says who gave it or
// when. A market's orders come with each trader's private value or cost, and
// questions with their upvotes. Polls come as live-sessions.js reads them.

const { wordList, wordKey, marketOf } = require('./live-sessions')

const TYPES = { choice: 'options', number: 'number', rating: 'rating', words: 'words' }

// A CSV field. Text a spreadsheet would run as a formula starts with ' instead
function field(value) {
  if (typeof value === 'number') return String(value)
  let text = String(value ?? '')
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

// A poll's answers, each { answer, type, review, votes, value }
function answers(poll) {
  if (poll.kind === 'qa') return poll.questions.map(q => ({ type: 'question', answer: q.text, review: q.status, votes: q.votes.size }))
  if (poll.kind === 'market') {
    const { buyers, sellers } = marketOf(poll)
    return [...buyers.map(o => ({ type: 'market buyer', answer: o.price, value: o.value })), ...sellers.map(o => ({ type: 'market seller', answer: o.price, value: o.value }))]
  }
  const type = TYPES[poll.kind || 'choice']
  return plain(poll).map(([answer, review]) => ({ type, answer, review }))
}

// A plain poll's answers, each [answer, what the presenter said of a word]
function plain(poll) {
  const given = [...poll.votes.values()]
  if (poll.kind === 'words') {
    const said = new Map(wordList(poll).map(w => [w.key, w.status]))
    return given.flat().sort((a, b) => wordKey(a).localeCompare(wordKey(b)) || a.localeCompare(b)).map(word => [word, said.get(wordKey(word))])
  }
  if (poll.kind === 'number' || poll.kind === 'rating') return given.sort((a, b) => a - b).map(value => [value, ''])
  return given.flat().sort((a, b) => a - b).map(i => [poll.options[i] ?? '', ''])
}

function resultsCsv(polls) {
  const rows = [['question_number', 'question', 'type', 'answer', 'review', 'upvotes', 'private_value']]
  polls.forEach((poll, i) => {
    for (const a of answers(poll)) rows.push([i + 1, poll.question, a.type, a.answer, a.review ?? '', a.votes ?? '', a.value ?? ''])
  })
  // A byte order mark, so spreadsheets read it as UTF-8
  return String.fromCharCode(0xfeff) + rows.map(row => row.map(field).join(',')).join('\r\n') + '\r\n'
}

module.exports = { resultsCsv }
