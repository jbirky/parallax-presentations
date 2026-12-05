// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Poll answers as data graphs plot. A graph's data line names a poll's table
// as its dataset: "poll:<element id>" (a choice poll's options, a number
// poll's answers, one a row, a rating's points, a word cloud's words or a
// market's bids and asks; a Q&A has none) or
// "poll:<element id>:bins" (a number poll's histogram). The editor draws them from made-up answers; a live session's
// presenter window from the answers as they come in (pollElement.js
// pollRuntime). Shared by the editor, the decks it and the server build, and
// the MCP server.

import { pollId, pollModel, pollRows, pollStats } from './pollElement'
import { DATA_FIELDS, isPollDataset } from './deckData'
import { defaultGraph, newExpressionId, GRAPH_COLORS } from './graphPage'

// What a graph says in a presented deck that no answers reach
export const POLL_NOTE = 'The answers show here in Live Present'

const COLUMNS = {
  options: [['option', 'integer'], ['label', 'text'], ['votes', 'integer'], ['share', 'float']],
  answers: [['answer', 'float'], ['at_least', 'integer'], ['at_most', 'integer']],
  bins: [['from', 'float'], ['to', 'float'], ['count', 'integer']],
  ratings: [['value', 'integer'], ['count', 'integer'], ['share', 'float']],
  words: [['rank', 'integer'], ['word', 'text'], ['count', 'integer']],
  market: [['quantity', 'integer'], ['bid', 'float'], ['ask', 'float'], ['value', 'float'], ['cost', 'float']],
}
// A poll's tables, by its kind; the first is "poll:<id>"
const TABLES = { choice: ['options'], number: ['answers', 'bins'], rating: ['ratings'], words: ['words'], market: ['market'], qa: [] }

// The data line that plots each table, as it's first chosen
export const POLL_LINES = {
  options: { x: 'option', y: 'votes', mark: 'bars' },
  answers: { x: 'at_least', y: 'answer', mark: 'line' },
  bins: { x: 'from', y: 'count', x2: 'to', mark: 'bars' },
  ratings: { x: 'value', y: 'count', mark: 'bars' },
  words: { x: 'rank', y: 'count', label: 'word', mark: 'bars' },
  market: { x: 'quantity', y: 'bid', mark: 'line' },
}

export const pollDataName = (id, table) => `poll:${id}${table === 'bins' ? ':bins' : ''}`

const slideElements = (presentation, type) => (presentation?.slides || [])
  .flatMap(slide => (slide.elements || []).filter(el => el.type === type))

// Every table of every poll on the deck's slides, as a dataset a line names
export function pollTables(presentation) {
  const out = []
  const seen = new Set()
  for (const el of slideElements(presentation, 'poll')) {
    const id = pollId(el)
    if (!id || seen.has(id)) continue
    seen.add(id)
    const model = pollModel(el)
    const question = model.question.trim() || 'A poll'
    for (const table of TABLES[model.kind]) {
      const name = pollDataName(id, table)
      out.push({
        id: name, name, pollId: id, table, model, label: table === 'bins' ? `${question} (histogram)` : question,
        columns: COLUMNS[table].map(([column, type]) => ({ name: column, type })),
      })
    }
  }
  return out
}

const SAMPLE_WORDS = [['curious', 7], ['energy', 5], ['waves', 4], ['clear', 3], ['light', 3], ['surprising', 2], ['more', 2], ['orbit', 1], ['why', 1]]

const SAMPLE_QUESTIONS = [['How does this change for a binary system?', 7], ['Could you show that step again?', 4], ['Where can we read more about this?', 2]]

// A made-up market: eight buyers and eight sellers, bidding a little under
// their values and asking a little over their costs
function sampleMarket(model) {
  const at = f => Math.round((model.min + f * (model.max - model.min)) * 100) / 100
  const values = [0.95, 0.86, 0.74, 0.66, 0.55, 0.42, 0.31, 0.2]
  const costs = [0.08, 0.17, 0.3, 0.38, 0.49, 0.6, 0.72, 0.86]
  return {
    state: 'revealed', voters: 16, buyers: 8, sellers: 8,
    bids: values.map(v => at(v - 0.07)), asks: costs.map(c => at(c + 0.05)), buyerValues: values.map(at), sellerCosts: costs.map(at),
    price: at(0.5), trades: 4, eqPrice: at(0.52), eqTrades: 5, efficiency: 0.93,
  }
}

// Answers made up for the editor, the same each time
export function sampleResults(model) {
  if (model.kind === 'qa') return { questions: SAMPLE_QUESTIONS.map(([text, votes]) => ({ text, votes })), voters: 9 }
  if (model.kind === 'market') return sampleMarket(model)
  if (model.kind === 'words') return { words: SAMPLE_WORDS.map(([word, count]) => ({ word, count })), voters: 14 }
  if (model.kind === 'rating') {
    // More toward the upper end of the scale
    const points = model.max - model.min + 1
    const values = Array.from({ length: 24 }, (_, i) => model.min + Math.min(points - 1, Math.floor(points * Math.sqrt((i + 0.5) / 24))))
    return { values, voters: values.length }
  }
  if (model.kind === 'number') {
    const n = 24
    const span = model.max - model.min
    const whole = Number.isInteger(model.min) && Number.isInteger(model.max) && span >= 10
    const values = Array.from({ length: n }, (_, i) => {
      // Most answers toward the middle of the range, none at its ends
      const t = 2 * ((i + 0.5) / n) - 1
      const v = model.min + span * (0.5 + 0.32 * Math.sign(t) * Math.abs(t) ** 1.6)
      return whole ? Math.round(v) : Math.round(v * 100) / 100
    })
    return { values, voters: n }
  }
  const counts = model.options.map((_, i) => [14, 9, 6, 11, 4, 7, 3, 5, 2, 8][i])
  return { counts, voters: counts.reduce((a, b) => a + b, 0) }
}

// A data line's rows from a poll's table, as its graph's page takes them:
// rowsOf(table) gives the table's { columns } and what else the rows carry
function pollLineRows(spec, tables, rowsOf) {
  const table = tables.find(t => t.name === spec.dataset)
  if (!table) return { error: 'The poll this line plots isn’t in the presentation' }
  const known = new Set(table.columns.map(c => c.name))
  const unknown = Object.keys(DATA_FIELDS).map(f => spec[f]).filter(c => c && !known.has(c))
  if (unknown.length) return { error: `A poll’s answers have no column “${unknown[0]}”` }
  const { columns, ...row } = rowsOf(table)
  for (const [field, key] of Object.entries(DATA_FIELDS)) if (spec[field]) row[key] = columns[spec[field]]
  row.total = row.x ? row.x.length : 0
  return row
}

// The editor's rows for a line that plots a poll
export function sampleLineRows(spec, tables) {
  return pollLineRows(spec, tables, table => {
    const columns = pollRows(table.model, table.table, sampleResults(table.model), pollStats)
    return { columns, sample: true, version: JSON.stringify(columns) }
  })
}

// A graph of a number poll's answers, sorted: each against how many answered
// at least that much, which draws a class's demand curve from the most each
// would pay
export function answersGraph(poll, { dark = false } = {}) {
  const model = pollModel(poll)
  const dataset = pollDataName(pollId(poll), 'answers')
  const color = GRAPH_COLORS[dark ? 'dark' : 'light'][1]
  const line = mark => ({ id: newExpressionId(), text: '', color, data: { dataset, ...POLL_LINES.answers, mark } })
  const unit = (model.prefix + model.suffix).trim()
  return {
    ...defaultGraph(dark), expressions: [line('line'), line('points')], equalScale: false, showSliders: false,
    view: { xMin: 0, xMax: 25, yMin: model.min, yMax: model.max },
    xLabel: 'How many answered this or higher', yLabel: unit ? `Answer (${unit})` : 'Answer',
  }
}

const pollLines = el => (el.expressions || []).filter(e => e?.data && isPollDataset(e.data.dataset))

// The rows a graph's lines that plot polls have as a presented deck first
// shows them (none, and why), or null for a graph with none. `live` is
// 'presenter' or 'viewer' in a live session's copies
export function presentedPollRows(el, tables, live) {
  const lines = pollLines(el)
  if (!lines.length) return null
  const note = live === 'presenter' ? 'Waiting for answers' : live === 'viewer' ? 'The answers show on the presenter’s screen' : POLL_NOTE
  return Object.fromEntries(lines.map(e => [e.id, pollLineRows(e.data, tables, table => (
    { columns: Object.fromEntries(table.columns.map(c => [c.name, []])), note, version: 'poll' }
  ))]))
}

// The graphs a live presenter's deck gives rows as answers come in:
// [{ id, lines: [{ id, poll, table, fields: {x: column, …} }] }]
export function pollGraphs(presentation) {
  const tables = pollTables(presentation)
  const out = []
  for (const el of slideElements(presentation, 'graph')) {
    const lines = []
    for (const e of pollLines(el)) {
      const table = tables.find(t => t.name === e.data.dataset)
      if (!table) continue
      const fields = {}
      for (const [field, key] of Object.entries(DATA_FIELDS)) {
        if (table.columns.some(c => c.name === e.data[field])) fields[key] = e.data[field]
      }
      if (fields.x && fields.y) lines.push({ id: e.id, poll: table.pollId, table: table.table, fields })
    }
    // The id the deck's graph frame carries (generateHTML.js)
    if (lines.length) out.push({ id: String(el.id || '').replace(/[^A-Za-z0-9_-]/g, ''), lines })
  }
  return out
}
