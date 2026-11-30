// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// A live session's answers as a CSV file, for its presenter: a row an answer,
// with its question, sorted within each question so none says who gave it or
// when. Polls come as live-sessions.js reads them.

const { wordList, wordKey } = require('./live-sessions')

const TYPES = { choice: 'options', number: 'number', rating: 'rating', words: 'words' }

// A CSV field. Text a spreadsheet would run as a formula starts with ' instead
function field(value) {
  if (typeof value === 'number') return String(value)
  let text = String(value ?? '')
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

// A poll's answers, each [answer, what the presenter said of a word]
function answers(poll) {
  const given = [...poll.votes.values()]
  if (poll.kind === 'words') {
    const said = new Map(wordList(poll).map(w => [w.key, w.status]))
    return given.flat().sort((a, b) => wordKey(a).localeCompare(wordKey(b)) || a.localeCompare(b)).map(word => [word, said.get(wordKey(word))])
  }
  if (poll.kind === 'number' || poll.kind === 'rating') return given.sort((a, b) => a - b).map(value => [value, ''])
  return given.flat().sort((a, b) => a - b).map(i => [poll.options[i] ?? '', ''])
}

function resultsCsv(polls) {
  const rows = [['question_number', 'question', 'type', 'answer', 'review']]
  polls.forEach((poll, i) => {
    for (const [answer, review] of answers(poll)) rows.push([i + 1, poll.question, TYPES[poll.kind || 'choice'], answer, review])
  })
  // A byte order mark, so spreadsheets read it as UTF-8
  return String.fromCharCode(0xfeff) + rows.map(row => row.map(field).join(',')).join('\r\n') + '\r\n'
}

module.exports = { resultsCsv }
