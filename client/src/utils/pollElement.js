// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The poll element: a question the audience answers on their phones during
// Live Present (server/services/live-sessions.js), by picking from its
// options, typing a number, rating on a scale, or typing words (a word cloud,
// which the presenter can approve first). Options can each lead to a slide,
// the winner showing next. A market game has the audience buy and sell with
// private values and costs, and a Q&A takes their questions all session, the
// most upvoted showing. Presented live, a poll shows where to join and its
// votes as they come in; the presenter's next clicks close voting and, for a
// quiz (a poll with correct answers) or a market, reveal them. Presented any
// other way it's the question and what to answer with, a quiz's answers shown
// at a click, and options that lead to slides go there when clicked. Graphs
// can plot a poll's answers
// (pollData.js). The editor, thumbnails, decks and the PDF all draw it with
// pollMarkup; presented decks carry pollMarkup, pollStats, pollRows and
// pollRuntime as source text, so each uses nothing from outside itself.

export const POLL_FIELDS = ['question', 'kind', 'options', 'multiple', 'correct', 'goTo', 'min', 'max', 'answer', 'prefix', 'suffix', 'lowLabel', 'highLabel', 'maxAnswers', 'moderate', 'showResults', 'fontSize', 'textColor', 'stepStart']
export const MAX_OPTIONS = 10
// A rating's scale runs from 0 or 1 to at most this
export const MAX_RATING = 10
// The most words one person gives a word cloud, and each one's length
export const MAX_WORD_ANSWERS = 5
export const MAX_WORD = 40
// The widest a number poll's range reaches, either side of 0
export const NUMBER_LIMIT = 1e12

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

// A number as a poll keeps it, or `fallback` for what isn't one
function numberOr(value, fallback) {
  if (value === null || value === undefined || String(value).trim() === '') return fallback
  const n = Number(value)
  return Number.isFinite(n) ? clamp(n, -NUMBER_LIMIT, NUMBER_LIMIT) : fallback
}

// An element's poll, with every field there and in range
export function pollModel(el = {}) {
  const common = {
    question: String(el.question ?? '').slice(0, 500),
    showResults: el.showResults === 'closed' ? 'closed' : 'live',
    fontSize: clamp(Number(el.fontSize) || 24, 10, 80),
    textColor: typeof el.textColor === 'string' ? el.textColor.replace(/[<>"';{}\\]/g, '') : '',
    stepStart: clamp(Math.round(Number(el.stepStart)) || 1, 1, 1000),
  }
  if (el.kind === 'number') {
    const min = numberOr(el.min, 0)
    let max = numberOr(el.max, 100)
    if (!(max > min)) max = min + 100
    // A correct answer outside the range is none: nobody could give it
    const answer = numberOr(el.answer, null)
    return {
      ...common, kind: 'number', options: [], multiple: false, correct: [], min, max,
      answer: answer !== null && answer >= min && answer <= max ? answer : null,
      prefix: String(el.prefix ?? '').slice(0, 12), suffix: String(el.suffix ?? '').slice(0, 12),
    }
  }
  if (el.kind === 'rating') {
    const min = Number(el.min) === 0 && el.min !== '' && el.min !== null ? 0 : 1
    const top = Number(el.max)
    return {
      ...common, kind: 'rating', options: [], multiple: false, correct: [], min,
      max: Number.isInteger(top) && top > min && top <= MAX_RATING ? top : 5,
      lowLabel: String(el.lowLabel ?? '').slice(0, 40), highLabel: String(el.highLabel ?? '').slice(0, 40),
    }
  }
  if (el.kind === 'words') {
    const each = Math.round(Number(el.maxAnswers))
    return {
      ...common, kind: 'words', options: [], multiple: false, correct: [],
      maxAnswers: each >= 1 && each <= MAX_WORD_ANSWERS ? each : 3, moderate: el.moderate !== false,
    }
  }
  if (el.kind === 'qa') return { ...common, kind: 'qa', options: [], multiple: false, correct: [], moderate: el.moderate !== false }
  if (el.kind === 'market') {
    const min = numberOr(el.min, 1)
    let max = numberOr(el.max, 10)
    if (!(max > min)) max = min + 10
    // Orders stay sealed until the market closes
    return {
      ...common, kind: 'market', options: [], multiple: false, correct: [], min, max, showResults: 'closed',
      prefix: String(el.prefix ?? '').slice(0, 12), suffix: String(el.suffix ?? '').slice(0, 12),
    }
  }
  const options = (Array.isArray(el.options) ? el.options : []).slice(0, MAX_OPTIONS).map(o => String(o ?? '').slice(0, 200))
  while (options.length < 2) options.push('')
  // The slide each option leads to, by its id; a poll with any is a choice
  // between slides, with one answer a phone and none right
  const goTo = options.map((_, i) => (typeof el.goTo?.[i] === 'string' && el.goTo[i] ? el.goTo[i].slice(0, 64) : null))
  if (goTo.some(Boolean)) return { ...common, kind: 'choice', options, multiple: false, correct: [], goTo }
  const correct = [...new Set(Array.isArray(el.correct) ? el.correct : [])]
    .filter(i => Number.isInteger(i) && i >= 0 && i < options.length).sort((a, b) => a - b)
  return { ...common, kind: 'choice', options, multiple: !!el.multiple, correct }
}

// Whether a poll has a right answer to reveal
export const isQuiz = model => (model.kind === 'market' || (model.kind === 'number' ? model.answer !== null : model.correct.length > 0))

export const defaultPoll = () => ({
  question: 'What do you think?', options: ['Yes', 'No', 'Not sure'], multiple: false, correct: [], showResults: 'live', fontSize: 24,
})

export const defaultNumberPoll = () => ({
  question: 'What’s your guess?', kind: 'number', min: 0, max: 100, answer: null, prefix: '', suffix: '', showResults: 'live', fontSize: 24,
})

export const defaultRatingPoll = () => ({
  question: 'How clear was that?', kind: 'rating', min: 1, max: 5, lowLabel: 'Not at all', highLabel: 'Very', showResults: 'live', fontSize: 24,
})

export const defaultWordsPoll = () => ({
  question: 'What word comes to mind?', kind: 'words', maxAnswers: 3, moderate: true, showResults: 'live', fontSize: 24,
})

export const defaultQaPoll = () => ({ question: 'Questions?', kind: 'qa', moderate: true, fontSize: 24 })

export const defaultMarketPoll = () => ({
  question: 'Strawberry market: buy or sell one basket', kind: 'market', min: 1, max: 10, prefix: '$', suffix: '', fontSize: 24,
})

// What a number poll's answers come to: how many, their median and mean, and
// how many fall in each bin across the range. A range of 4 to 24 whole numbers
// (a rating) has a bin each; otherwise there are about a dozen, of a round
// width
export function pollStats(values, min, max) {
  const sorted = (values || []).filter(v => typeof v === 'number' && isFinite(v)).sort((a, b) => a - b)
  const round = v => Math.round(v * 1e9) / 1e9
  const span = max - min
  // Under 4 apart, answers between the whole numbers are likely (0 to 1)
  const whole = Number.isInteger(min) && Number.isInteger(max) && span >= 4
  const single = whole && span <= 24
  let step = 1
  if (!single) {
    const raw = span / 12
    const power = Math.pow(10, Math.floor(Math.log10(raw)))
    step = [1, 2, 2.5, 5, 10].map(m => m * power).find(w => w >= raw * 0.999)
    if (whole) step = Math.ceil(step)
  }
  const first = single ? min - 0.5 : min
  const count = single ? span + 1 : Math.max(1, Math.ceil(span / step - 1e-9))
  const bins = []
  for (let i = 0; i < count; i++) {
    const to = first + (i + 1) * step
    bins.push({ from: round(first + i * step), to: round(single ? to : Math.min(max, to)), count: 0 })
  }
  for (const v of sorted) bins[Math.min(count - 1, Math.max(0, Math.floor((v - first) / step + 1e-9)))].count++
  const n = sorted.length
  return {
    count: n,
    median: n ? (n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2) : null,
    mean: n ? sorted.reduce((a, b) => a + b, 0) / n : null,
    bins,
  }
}

// The columns a graph plots from a poll's `results` ({ counts, voters },
// { values } or { words }): for a choice poll, a row an option; for a number
// poll, a row an answer (table 'answers': at_least and at_most count the
// answers at or above it, and at or below), or a row a bin (table 'bins'); for
// a rating, a row a point of its scale; for words, a row a word, the commonest
// first. `stats` is pollStats
export function pollRows(poll, table, results, stats) {
  const r = results || {}
  if (poll.kind === 'market') {
    // A row a unit traded: bids from the highest, asks from the lowest, and,
    // once revealed, the true values and costs the same way
    const sorted = (list, down) => (list || []).slice().sort((a, b) => (down ? b - a : a - b))
    const shown = r.state === 'revealed'
    const series = [sorted(r.bids, true), sorted(r.asks), shown ? sorted(r.buyerValues, true) : [], shown ? sorted(r.sellerCosts) : []]
    const n = Math.max(0, ...series.map(s => s.length))
    const pad = s => Array.from({ length: n }, (_, i) => (i < s.length ? s[i] : null))
    return { quantity: Array.from({ length: n }, (_, i) => i + 1), bid: pad(series[0]), ask: pad(series[1]), value: pad(series[2]), cost: pad(series[3]) }
  }
  if (poll.kind === 'rating') {
    const given = r.values || []
    const value = []
    for (let n = poll.min; n <= poll.max; n++) value.push(n)
    const count = value.map(n => given.filter(x => x === n).length)
    return { value: value, count: count, share: count.map(n => (given.length ? Math.round((1000 * n) / given.length) / 10 : 0)) }
  }
  if (poll.kind === 'words') {
    const list = (r.words || []).slice().sort((a, b) => b.count - a.count)
    return { rank: list.map((_, i) => i + 1), word: list.map(w => w.word), count: list.map(w => w.count) }
  }
  if (poll.kind !== 'number') {
    const counts = r.counts || []
    const votes = poll.options.map((_, i) => counts[i] || 0)
    return {
      option: poll.options.map((_, i) => i + 1),
      label: poll.options.slice(),
      votes,
      share: votes.map(n => (r.voters ? Math.round((1000 * n) / r.voters) / 10 : 0)),
    }
  }
  const values = (r.values || []).filter(v => typeof v === 'number' && isFinite(v)).sort((a, b) => a - b)
  if (table === 'bins') {
    const bins = values.length ? stats(values, poll.min, poll.max).bins : []
    return { from: bins.map(b => b.from), to: bins.map(b => b.to), count: bins.map(b => b.count) }
  }
  return { answer: values, at_least: values.map((_, i) => values.length - i), at_most: values.map((_, i) => i + 1) }
}

// The room a poll's element gives it, for pollMarkup
export const pollBox = el => [Number(el?.width) || 800, Number(el?.height) || 340]

// A poll's name in a deck: its element's id, safe in attributes and selectors
export const pollId = el => String(el?.id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64)

// The slide's clicks at which a poll closes, reveals its answers and goes to
// the winning option's slide. `live` is 'presenter' for the presenter's copy
// of a live session, 'viewer' for the audience's, which never shows answers,
// or nothing. A Q&A takes no clicks.
export function pollSteps(el, live) {
  const model = pollModel(el)
  if (model.kind === 'qa' || live === 'viewer') return {}
  const { stepStart } = model
  if (model.goTo) return live ? { closeAt: stepStart, goAt: stepStart + 1 } : {}
  const quiz = isQuiz(model)
  if (live) return { closeAt: stepStart, ...(quiz && { revealAt: stepStart + 1 }) }
  // A market's values come only from a live session
  return quiz && model.kind !== 'market' ? { revealAt: stepStart } : {}
}
export const pollStepNumbers = (el, live) => Object.values(pollSteps(el, live))

// The hidden fragments that count a slide's poll clicks with its others
export function pollStepMarkers(slide, live) {
  let html = ''
  for (const el of slide?.elements || []) {
    if (el.type !== 'poll') continue
    const id = pollId(el)
    for (const [step, n] of Object.entries(pollSteps(el, live))) html += `<span class="fragment" data-fragment-index="${n}" data-poll-step="${id}" data-poll-step-at="${n}"${step === 'goAt' ? ' data-poll-go' : ''} aria-hidden="true" style="position:absolute;"></span>`
  }
  return html
}

// A poll as HTML. view: { state: 'static' | 'editor' | 'open' | 'closed' |
// 'revealed', counts, voters, stats (a number poll's pollStats), values (a
// rating's answers), words (a word cloud's, [{ word, count }]), questions (a
// Q&A's, [{ text, votes }], most upvoted first), pending (words or questions
// waiting for approval), market (a market's { bids, asks, buyers, sellers,
// price, trades }, and, revealed, buyerValues, sellerCosts, eqPrice, eqTrades
// and efficiency), sample (the answers are made up, for the editor), join:
// { url, shown, code, qr }, viewerUrl, box: [width, height] of its element, so
// its text is sized to fit, wording: the words Parallax says around it, flat
// ('poll.answersWhenClosed': …, i18n/viewer.js), English for any missing }.
// What a poll says, and what people typed, is written as text; join.qr is
// Parallax's own SVG.
export function pollMarkup(poll, view) {
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const v = view || {}
  // Parallax's words: each with its English, which i18n/locales/en/viewer.json
  // repeats (viewer.test.js checks), and {name}s filled in
  const w = (k, en) => (v.wording && v.wording[k]) || en
  // A count's words in the plural form its language uses for n (Arabic has
  // six), else English's one or other
  const pl = (k, n, one, other) => {
    let form = n === 1 ? 'one' : 'other'
    try { form = new Intl.PluralRules((v.wording && v.wording._lang) || 'en').select(n) } catch (e) { /* old browser */ }
    return (v.wording && (v.wording[k + '.' + form] || v.wording[k + '.other'])) || (n === 1 ? one : other)
  }
  const fill = (text, parts) => text.replace(/\{(\w+)\}/g, (all, name) => (name in parts ? parts[name] : all))
  const state = v.state || 'static'
  const numeric = poll.kind === 'number'
  const rated = poll.kind === 'rating'
  const worded = poll.kind === 'words'
  const asking = poll.kind === 'qa'
  const traded = poll.kind === 'market'
  // The question with a chart, cloud or list below it, rather than options
  const drawing = numeric || rated || worded || asking || traded
  const shown = state === 'closed' || state === 'revealed' || (state === 'open' && poll.showResults !== 'closed')
  const counting = !drawing && !!v.counts && shown
  // Live: a chart or cloud is drawn, empty until the answers come
  const running = state === 'open' || state === 'closed' || (state === 'revealed' && !!v.join)
  const total = Math.max(1, v.voters || 0)
  const marked = (numeric ? poll.answer !== null : poll.correct.length > 0) && (state === 'revealed' || state === 'editor')
  const amount = n => (poll.prefix || '') + Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 }) + (poll.suffix || '')
  const line = 'color-mix(in srgb, currentColor 24%, transparent)'
  const accent = 'var(--px-accent, #6366f1)'
  const good = '#1f9d63'
  // The largest text, up to the poll's own size, that its box holds, by an
  // estimate of each line's width; the same in every state, so nothing jumps
  const fit = () => {
    if (!v.box) return poll.fontSize
    const [width, height] = v.box
    const lines = (text, charWidth, room) => String(text).split('\n').reduce((n, part) => n + Math.max(1, Math.ceil(part.length * charWidth / Math.max(1, room))), 0)
    const columns = poll.options.length > 5 ? 2 : 1
    for (let size = poll.fontSize; size > 10; size--) {
      const room = width - (v.join ? Math.min(width * 0.3, 9.5 * size) + 1.1 * size : 0)
      // A chart or cloud takes what the question and status leave
      if (drawing) {
        if (lines(poll.question, 0.71 * size, room) * 1.54 * size + 7.2 * size <= height) return size
        continue
      }
      const optionRoom = (room - (columns - 1) * 0.35 * size) / columns - 5.4 * size
      let total = lines(poll.question, 0.71 * size, room) * 1.54 * size + 1.8 * size
      for (let i = 0; i < poll.options.length; i += columns) {
        total += Math.max(...poll.options.slice(i, i + columns).map(o => Math.max(1.3, 1.25 * lines(o, 0.53 * size, optionRoom)) * size + 0.6 * size + 4)) + (i ? 0.35 * size : 0)
      }
      if (total <= height) return size
    }
    return 10
  }
  const size = fit()
  // The winning option of a choice between slides, once voting is over
  let winner = -1
  if (poll.goTo && state === 'closed' && v.counts) v.counts.forEach((n, i) => { if (n > 0 && (winner < 0 || n > v.counts[winner])) winner = i })
  const rows = poll.options.map((text, i) => {
    const right = marked && poll.correct.indexOf(i) >= 0
    const share = counting ? Math.round(100 * (v.counts[i] || 0) / total) : 0
    const dim = (state === 'revealed' && marked && !right) || (winner >= 0 && winner !== i) ? 'opacity:0.5;' : ''
    const to = poll.goTo && poll.goTo[i] ? ' data-go="' + esc(poll.goTo[i]) + '"' : ''
    return '<div class="pp-poll-option"' + (right ? ' data-correct' : '') + (winner === i ? ' data-winner' : '') + to + ' style="position:relative;display:flex;align-items:center;gap:0.6em;padding:0.3em 0.55em;border:2px solid ' + (right ? good : winner === i ? accent : line) + ';border-radius:0.45em;overflow:hidden;' + (to ? 'cursor:pointer;' : '') + dim + '">'
      + (counting ? '<i style="position:absolute;left:0;top:0;bottom:0;width:' + share + '%;background:color-mix(in srgb, ' + (right ? good : accent) + ' 30%, transparent)"></i>' : '')
      + '<b style="position:relative;flex:none;box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:1.9em;height:1.9em;border-radius:50%;border:2px solid ' + (right ? good : accent) + ';font-size:0.68em;line-height:1">' + (right ? '✓' : 'ABCDEFGHIJ'.charAt(i)) + '</b>'
      + '<span style="position:relative;flex:1;min-width:0;text-align:left;overflow-wrap:anywhere;line-height:1.25">' + esc(text) + '</span>'
      + (counting ? '<span class="pp-poll-share" style="position:relative;flex:none;font-weight:700;font-variant-numeric:tabular-nums">' + share + '%</span>' : '')
      + (to ? '<span class="pp-poll-arrow" aria-hidden="true" style="position:relative;flex:none;font-weight:700;color:' + accent + '">' + (winner === i ? w('poll.next', 'Next →') : '→') + '</span>' : '')
      + '</div>'
  }).join('')
  // A number poll's answers, as bars across its range, with the right answer
  // marked; or, with none to show, what to answer with
  const chart = () => {
    const stats = v.stats
    const drawn = !!stats && (shown || state === 'editor')
    if (!drawn && !running && state !== 'editor') {
      const text = marked ? fill(w('poll.answer', 'Answer: {answer}'), { answer: amount(poll.answer) }) : fill(w('poll.answerRange', 'Answer with a number from {min} to {max}'), { min: amount(poll.min), max: amount(poll.max) })
      return '<div class="pp-poll-range" style="padding:0.6em 0.7em;border:2px solid ' + (marked ? good : line) + ';border-radius:0.45em;text-align:left">' + esc(text) + '</div>'
    }
    const bins = drawn ? stats.bins : []
    const lo = bins.length ? bins[0].from : poll.min
    const hi = bins.length ? bins[bins.length - 1].to : poll.max
    const at = n => Math.max(0, Math.min(100, (100 * (n - lo)) / (hi - lo || 1)))
    const tallest = Math.max(1, ...bins.map(b => b.count))
    const bars = bins.map(b => '<i class="pp-poll-bin" data-count="' + b.count + '" style="position:absolute;bottom:0;left:calc(' + at(b.from) + '% + 1px);width:calc(' + (at(b.to) - at(b.from)) + '% - 2px);height:' + Math.round((84 * b.count) / tallest) + '%;background:color-mix(in srgb, ' + accent + ' 60%, transparent);border-radius:0.2em 0.2em 0 0' + (v.sample ? ';opacity:0.45' : '') + '"></i>').join('')
    const middle = !drawn ? '<span style="position:absolute;left:0;right:0;top:35%;text-align:center;font-size:0.8em;opacity:0.6">' + (poll.showResults === 'closed' && state === 'open' ? esc(w('poll.answersWhenClosed', 'Answers show when voting closes')) : '') + '</span>' : ''
    const right = marked ? at(poll.answer) : 0
    const mark = marked
      ? '<span data-correct style="position:absolute;top:0;bottom:0;left:' + right + '%;border-left:3px solid ' + good + '"><b style="position:absolute;top:0;' + (right > 70 ? 'right:0.45em' : 'left:0.3em') + ';white-space:nowrap;color:' + good + ';font-size:0.75em;line-height:1.2">✓ ' + esc(amount(poll.answer)) + '</b></span>'
      : ''
    return '<div class="pp-poll-chart" style="position:relative;flex:1;min-height:3em;border-bottom:2px solid ' + line + '">' + bars + middle + mark + '</div>'
      + '<div class="pp-poll-axis" style="display:flex;justify-content:space-between;font-size:0.6em;line-height:1.2;opacity:0.7"><span>' + esc(amount(poll.min)) + '</span><span>' + esc(amount(poll.max)) + '</span></div>'
  }
  // A line of text where a chart or cloud would be, and what's in its way
  const instead = text => '<div class="pp-poll-range" style="padding:0.6em 0.7em;border:2px solid ' + line + ';border-radius:0.45em;text-align:left">' + esc(text) + '</div>'
  const note = text => '<span class="pp-poll-note" style="position:absolute;left:0;right:0;top:35%;text-align:center;font-size:0.8em;opacity:0.6">' + esc(text) + '</span>'
  const held = state === 'open' && poll.showResults === 'closed'
  // A rating: a bar for each point of the scale, with what its ends mean
  const ratings = () => {
    const points = []
    for (let n = poll.min; n <= poll.max; n++) points.push(n)
    const given = v.values && (shown || state === 'editor') ? v.values : null
    const ends = poll.lowLabel || poll.highLabel
      ? '<div class="pp-poll-ends" style="display:flex;justify-content:space-between;gap:1em;font-size:0.62em;line-height:1.25;opacity:0.75;text-align:left"><span>' + esc(poll.lowLabel) + '</span><span style="text-align:right">' + esc(poll.highLabel) + '</span></div>'
      : ''
    if (!given && !running && state !== 'editor') {
      return '<div class="pp-poll-scale" style="display:flex;gap:0.45em">' + points.map(n => '<b style="display:flex;flex:1;align-items:center;justify-content:center;max-width:2.6em;height:2.6em;border:2px solid ' + accent + ';border-radius:0.5em">' + n + '</b>').join('') + '</div>' + ends
    }
    const counts = points.map(n => (given ? given.filter(x => x === n).length : 0))
    const tallest = Math.max(1, ...counts)
    const columns = points.map((n, i) => '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:0.2em">'
      + '<div style="position:relative;flex:1;border-bottom:2px solid ' + line + '"><i class="pp-poll-bin" data-count="' + counts[i] + '" style="position:absolute;bottom:0;left:6%;width:88%;height:' + Math.round((92 * counts[i]) / tallest) + '%;background:color-mix(in srgb, ' + accent + ' 60%, transparent);border-radius:0.2em 0.2em 0 0' + (v.sample ? ';opacity:0.45' : '') + '"></i></div>'
      + '<b style="font-size:0.7em;line-height:1.2;text-align:center">' + n + '</b></div>').join('')
    return '<div class="pp-poll-chart" style="position:relative;flex:1;min-height:3.5em;display:flex;gap:0.35em">' + columns + (held ? note(w('poll.answersWhenClosed', 'Answers show when voting closes')) : '') + '</div>' + ends
  }
  // A word cloud: the commoner a word, the bigger, sized so they all fit
  const cloud = () => {
    const list = v.words && (shown || state === 'editor') ? v.words.slice(0, 60) : []
    if (!list.length && !running && state !== 'editor') return instead(w('poll.answerWords', 'Answer with a word or short phrase'))
    const top = Math.max(1, ...list.map(w => w.count))
    const sizes = list.map(w => (top === 1 ? 1.4 : 0.9 + (1.7 * (Math.sqrt(w.count) - 1)) / (Math.sqrt(top) - 1)))
    // How much of the room the words would take, by an estimate of their widths
    const box = v.box || [800, 340]
    const width = box[0] - (v.join ? Math.min(box[0] * 0.3, 9.5 * size) + 1.1 * size : 0)
    const height = Math.max(3 * size, box[1] - 5 * size)
    const area = list.reduce((sum, w, i) => sum + (w.word.length * 0.58 + 0.7) * sizes[i] * size * (1.25 * sizes[i] * size), 0)
    const scale = Math.min(1, Math.sqrt((0.75 * width * height) / Math.max(1, area)))
    const colors = [accent, 'inherit', good, 'color-mix(in srgb, ' + accent + ' 55%, currentColor)']
    // Mixed up by a hash of each word, the same however the counts change
    const mix = text => { let h = 0; for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 100003; return h }
    const spans = list.map((w, i) => ({ w: w, em: Math.min(sizes[i] * scale, width / Math.max(1, w.word.length * 0.62 * size)), key: mix(w.word) }))
      .sort((a, b) => a.key - b.key)
      .map(x => '<span class="pp-poll-word" data-count="' + x.w.count + '" style="font-size:' + Math.round(x.em * 100) / 100 + 'em;font-weight:700;line-height:1.2;max-width:100%;overflow-wrap:anywhere;color:' + colors[x.key % colors.length] + (v.sample ? ';opacity:0.45' : '') + '">' + esc(x.w.word) + '</span>')
      .join('')
    const empty = !list.length ? note(held ? w('poll.wordsWhenClosed', 'Words show when voting closes') : w('poll.waitingForWords', 'Waiting for words')) : ''
    return '<div class="pp-poll-cloud" style="position:relative;flex:1;min-height:3.5em;overflow:hidden;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;align-items:baseline;column-gap:0.7em;row-gap:0.1em;text-align:center">' + spans + empty + '</div>'
  }
  // A Q&A: the questions, the most upvoted first, as many as fit
  const asks = () => {
    const list = v.questions || []
    if (!list.length && !running && state !== 'editor') return instead(w('poll.askFromPhone', 'Ask questions from your phone during Live Present'))
    const box = v.box || [800, 340]
    const fits = Math.max(1, Math.floor((box[1] - 4.4 * size) / (2 * size)))
    const items = list.slice(0, fits).map(q => '<li class="pp-qa-item" style="display:flex;align-items:baseline;gap:0.6em;margin:0;padding:0.2em 0.55em;border:2px solid ' + line + ';border-radius:0.45em;text-align:left' + (v.sample ? ';opacity:0.45' : '') + '">'
      + '<b style="flex:none;min-width:2.4em;font-size:0.75em;color:' + accent + ';font-variant-numeric:tabular-nums">▲ ' + (q.votes || 0) + '</b>'
      + '<span style="flex:1;min-width:0;font-size:0.82em;line-height:1.3;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere">' + esc(q.text) + '</span></li>').join('')
    const more = list.length > fits ? '<div class="pp-qa-more" style="font-size:0.65em;opacity:0.7;text-align:left">' + esc(fill(w('poll.more', '+ {n} more'), { n: list.length - fits })) + '</div>' : ''
    return '<div class="pp-qa" style="position:relative;flex:1;min-height:3em;overflow:hidden;display:flex;flex-direction:column;gap:0.3em"><ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:0.3em">' + items + '</ul>' + more + (list.length ? '' : note(w('poll.questionsComing', 'Questions show here as they come in'))) + '</div>'
  }
  // A market: the orders as they come in, sealed; once closed, supply and
  // demand and the price they clear at; once revealed, the true values and
  // costs, with their equilibrium
  // Money as it's read: cents in full ($7.30), whole amounts without ($7)
  const cash = n => (poll.prefix || '') + Number(n).toLocaleString('en-US', { minimumFractionDigits: Math.round(n * 100) % 100 ? 2 : 0, maximumFractionDigits: 2 }) + (poll.suffix || '')
  const market = () => {
    const m = v.market || {}
    if (!v.market && !running && state !== 'editor') return instead(w('poll.marketGame', 'A market game: the audience buys and sells on their phones in Live Present'))
    if (state === 'open') {
      const orders = v.voters || 0
      return '<div class="pp-market-open" style="flex:1;display:flex;flex-direction:column;justify-content:center;text-align:left;gap:0.3em">'
        + '<div style="font-size:2.2em;font-weight:800;line-height:1.1">' + esc(fill(pl('poll.orders', orders, '{n} order in', '{n} orders in'), { n: orders })) + '</div>'
        + '<div style="font-size:0.8em;opacity:0.75">' + esc(fill(w('poll.buyersSellers', '{buyers} buyers · {sellers} sellers'), { buyers: m.buyers || 0, sellers: m.sellers || 0 })) + '</div>'
        + '<div style="font-size:0.8em">' + esc(w('poll.marketHow', 'Buyers offer a price; sellers ask one.')) + '</div></div>'
    }
    const down = list => (list || []).slice().sort((a, b) => b - a)
    const up = list => (list || []).slice().sort((a, b) => a - b)
    const bids = down(m.bids), asks = up(m.asks)
    const revealed = state === 'revealed' || state === 'editor'
    const values = revealed ? down(m.buyerValues) : [], costs = revealed ? up(m.sellerCosts) : []
    const n = Math.max(1, bids.length, asks.length, values.length, costs.length)
    const W = 600, H = 300, left = 46, right = 10, top = 10, bottom = 26
    const x = q => left + (q / n) * (W - left - right)
    const y = p => top + (1 - (p - poll.min) / (poll.max - poll.min)) * (H - top - bottom)
    const step = (list, color, dashed) => (list.length ? '<path d="' + list.map((p, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(p) + 'L' + x(i + 1) + ' ' + y(p)).join('') + '" fill="none" stroke="' + color + '" stroke-width="' + (dashed ? 2 : 3.5) + '"' + (dashed ? ' stroke-dasharray="6 5"' : '') + ' stroke-linejoin="round"/>' : '')
    const level = (p, color, text, above) => (typeof p === 'number' ? '<line x1="' + left + '" x2="' + (W - right) + '" y1="' + y(p) + '" y2="' + y(p) + '" stroke="' + color + '" stroke-width="1.5" stroke-dasharray="2 4"/><text x="' + (W - right - 4) + '" y="' + (y(p) + (above ? -5 : 15)) + '" text-anchor="end" font-size="14" font-weight="700" fill="' + color + '">' + esc(text) + '</text>' : '')
    // Demand blue and supply orange, as the phones have buyers and sellers: a
    // theme's accent can be the orange itself
    const demand = '#1c7ed6'
    const supply = '#e8590c'
    const price = typeof m.price === 'number' ? m.price : null
    const eq = revealed && typeof m.eqPrice === 'number' ? m.eqPrice : null
    const axis = '<g stroke="currentColor" stroke-opacity="0.3" stroke-width="1.5" fill="none"><path d="M' + left + ' ' + top + 'V' + (H - bottom) + 'H' + (W - right) + '"/></g>'
      + '<g fill="currentColor" fill-opacity="0.7" font-size="13">'
      + '<text x="' + (left - 6) + '" y="' + (y(poll.max) + 10) + '" text-anchor="end">' + esc(amount(poll.max)) + '</text><text x="' + (left - 6) + '" y="' + y(poll.min) + '" text-anchor="end">' + esc(amount(poll.min)) + '</text>'
      + '<text x="' + x(n) + '" y="' + (H - 8) + '" text-anchor="end">' + esc(fill(w('poll.units', '{n} units'), { n: n })) + '</text></g>'
    const key = '<div class="pp-market-key" style="display:flex;flex-wrap:wrap;gap:1em;font-size:0.6em;line-height:1.3;text-align:left"><span style="color:' + demand + ';font-weight:700">' + esc(w('poll.demand', 'Demand (bids)')) + '</span><span style="color:' + supply + ';font-weight:700">' + esc(w('poll.supply', 'Supply (asks)')) + '</span>' + (revealed ? '<span style="opacity:0.75">' + esc(w('poll.dashed', 'Dashed: true values and costs')) + '</span>' : '') + '</div>'
    return '<div class="pp-market" style="flex:1;min-height:5em;display:flex;flex-direction:column;gap:0.2em' + (v.sample ? ';opacity:0.55' : '') + '">'
      + '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" style="flex:1;min-height:0;width:100%" role="img" aria-label="' + esc(w('poll.supplyDemand', 'Supply and demand')) + '">' + axis
      + step(values, demand, true) + step(costs, supply, true) + step(bids, demand) + step(asks, supply)
      // The higher of the two lines is named above it and the other below
      + level(price, 'currentColor', fill(w('poll.priceLine', 'Price {price}'), { price: cash(price || 0) }), !(eq > price))
      + level(eq, '#1f9d63', fill(w('poll.equilibrium', 'Equilibrium {price}'), { price: cash(eq || 0) }), price !== null && eq > price)
      + '</svg>' + key + '</div>'
  }
  const answers = v.voters == null ? '' : fill(pl('poll.answers', v.voters, '{n} answer', '{n} answers'), { n: v.voters })
  const average = rated && shown && v.values && v.values.length ? fill(w('poll.average', 'average {average}'), { average: (v.values.reduce((a, b) => a + b, 0) / v.values.length).toFixed(1) }) : ''
  const waiting = (worded || asking) && v.pending ? fill(w('poll.waiting', '{n} waiting for approval'), { n: v.pending }) : ''
  // What a closed or revealed market came to
  const trades = () => {
    const m = v.market || {}
    const count = n => fill(pl('poll.trades', n, '{n} trade', '{n} trades'), { n: n })
    if (state === 'revealed' && typeof m.eqTrades === 'number') {
      return [fill(pl('poll.tradesOf', m.trades || 0, '{n} trade of {possible} possible', '{n} trades of {possible} possible'), { n: m.trades || 0, possible: m.eqTrades }), typeof m.efficiency === 'number' ? fill(w('poll.gains', '{percent}% of the possible gains'), { percent: Math.round(100 * m.efficiency) }) : '']
    }
    return [typeof m.price === 'number' ? fill(w('poll.price', 'price {price}'), { price: cash(m.price) }) : w('poll.noPrice', 'no price: no bid met an ask'), count(m.trades || 0)]
  }
  const median = numeric && v.stats && v.stats.median !== null && shown ? fill(w('poll.median', 'median {median}'), { median: amount(v.stats.median) }) : ''
  // Whether voting is on, in its color: green while open, red once closed, in
  // a whole sentence, as languages order their words differently
  const word = (name, color, label) => '<span class="pp-poll-' + name + '" style="color:' + color + '">' + esc(label) + '</span>'
  // Each sentence has its own word for open or closed, as it may agree with
  // its noun ("la votación está abierta", "el mercado está abierto")
  const opened = (sentence, label) => fill(esc(sentence), { state: word('open', good, label) })
  const closed = (sentence, label) => fill(esc(sentence), { state: word('closed', '#e5484d', label) })
  let lead = ''
  let parts = []
  if (asking) {
    parts = state === 'editor' ? [w('poll.questionsLive', 'Questions show here in Live Present'), poll.moderate ? w('poll.onceApproved', 'once you approve them') : ''] : [waiting]
  } else if (traded && state !== 'static') {
    if (state === 'open') lead = opened(w('poll.marketOpen', 'Market {state}'), w('poll.marketOpenWord', 'open'))
    else if (state === 'closed') { lead = closed(w('poll.marketClosed', 'Market {state}'), w('poll.marketClosedWord', 'closed')); parts = trades() }
    else if (state === 'revealed') parts = trades()
    else parts = [w('poll.ordersLive', 'Orders show here in Live Present')]
  } else if (state === 'open') {
    lead = opened(w('poll.votingOpen', 'Voting is {state}'), w('poll.votingOpenWord', 'open'))
    parts = [poll.goTo ? w('poll.winnerNext', 'the winner shows next') : '', poll.multiple ? w('poll.pickAll', 'pick all that apply') : '', answers, median, average, waiting]
  } else if (state === 'closed') {
    lead = closed(w('poll.votingClosed', 'Voting {state}'), w('poll.votingClosedWord', 'closed'))
    parts = [answers, median, average, waiting]
  } else if (state === 'revealed') parts = [numeric && v.join && marked ? fill(w('poll.answer', 'Answer: {answer}'), { answer: amount(poll.answer) }) : '', answers, median, average, waiting]
  else if (state === 'editor' && worded) parts = [w('poll.wordsLive', 'Words show here in Live Present'), poll.moderate ? w('poll.onceApproved', 'once you approve them') : '']
  else if (state === 'editor' && rated) parts = [w('poll.ratingsLive', 'Ratings show here in Live Present')]
  else if (state === 'editor') parts = [poll.goTo ? w('poll.winnerSlideNext', 'The winning answer’s slide shows next') : w('poll.votesLive', 'Votes show here in Live Present'), poll.multiple ? w('poll.severalAllowed', 'several answers allowed') : '', numeric ? fill(w('poll.fromTo', 'from {min} to {max}'), { min: amount(poll.min), max: amount(poll.max) }) : '']
  else if (poll.goTo && state === 'static' && !v.viewerUrl) parts = [w('poll.clickToGo', 'Click an answer to go to its slide')]
  // The rest as text: a number's units are the author's own
  const status = [lead].concat(parts.map(esc)).filter(Boolean).join(' · ')
  const link = v.viewerUrl ? fill(esc(w('poll.answerOnPhone', 'Answer on your phone: {link}')), { link: '<a href="' + esc(v.viewerUrl) + '" target="_blank" rel="noopener" style="color:inherit">' + esc(v.viewerUrl.replace(/^https?:\/\//, '')) + '</a>' }) : ''
  const join = v.join
    ? '<div class="pp-poll-join" style="flex:none;width:30%;max-width:9.5em;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.3em;text-align:center">'
      + (v.join.qr ? '<div style="width:100%;aspect-ratio:1;background:#fff;border-radius:0.35em;overflow:hidden">' + v.join.qr + '</div>' : '')
      + '<div style="font-size:0.55em;line-height:1.3;opacity:0.75;overflow-wrap:anywhere">' + esc(w('poll.scanOrGo', 'Scan, or go to')) + '<br>' + esc(v.join.shown) + '</div>'
      + '<div style="font:700 1.15em/1 ui-monospace,Menlo,monospace;letter-spacing:0.12em;text-transform:uppercase">' + esc(v.join.code) + '</div>'
      + '</div>'
    : ''
  return '<div class="pp-poll" data-state="' + state + '" style="box-sizing:border-box;width:100%;height:100%;display:flex;gap:1.1em;font-size:' + size + 'px;color:' + (poll.textColor || 'var(--px-text, inherit)') + '">'
    + '<div style="flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;gap:0.45em">'
    + '<div class="pp-poll-question" style="font-weight:800;font-size:1.28em;line-height:1.2;text-align:left;overflow-wrap:anywhere">' + esc(poll.question) + '</div>'
    + (numeric ? chart() : rated ? ratings() : worded ? cloud() : asking ? asks() : traded ? market() : '<div style="display:grid;grid-template-columns:' + (poll.options.length > 5 ? '1fr 1fr' : '1fr') + ';gap:0.35em">' + rows + '</div>')
    + (status || link ? '<div class="pp-poll-status" style="font-size:0.62em;line-height:1.4;text-align:left;color:color-mix(in srgb, currentColor 75%, transparent)">' + [status, link].filter(Boolean).join(' · ') + '</div>' : '')
    + '</div>' + join + '</div>'
}

// A poll's element in a presented deck, as its slide first shows it
export function pollDeckHtml(el, live, wording) {
  const model = pollModel(el)
  const box = pollBox(el)
  // The audience's copy never has the right answer, nor goes to slides ahead
  if (live?.viewer) return pollMarkup({ ...model, correct: [], answer: null, goTo: undefined }, { state: 'static', viewerUrl: live.joinUrl, box, ...(wording && { wording }) })
  return pollMarkup(model, { ...(live?.join ? { state: 'open', join: live.join } : { state: 'static' }), box, ...(wording && { wording }) })
}

// In a presented deck: draws each poll as its slide's clicks have it, goes to
// the slide an option leads to (the winner's at its click, or one clicked), and
// in the presenter's copy of a live session tells the page around the deck
// which poll is showing, draws the votes and questions that page sends back,
// and gives the graphs that plot polls their rows. `stats` and `rows` are
// pollStats and pollRows
export function pollRuntime(win, config, markup, stats, rows) {
  const doc = win.document
  const Reveal = win.Reveal
  const polls = new Map(config.polls.map(p => [p.id, p]))
  const graphs = config.graphs || []
  const results = new Map()
  let asked = {}
  let told = ''
  let version = 0
  const stateOf = (box, poll) => {
    const slide = box.closest('section')
    let n = 0
    if (slide) {
      slide.querySelectorAll('.fragment.visible[data-poll-step="' + poll.id + '"]').forEach(m => { n = Math.max(n, +m.getAttribute('data-poll-step-at') || 0) })
    }
    if (poll.revealAt && n >= poll.revealAt) return 'revealed'
    if (poll.closeAt && n >= poll.closeAt) return 'closed'
    return config.join ? 'open' : 'static'
  }
  const draw = box => {
    const poll = polls.get(box.getAttribute('data-poll'))
    if (!poll) return
    const r = results.get(poll.id) || {}
    const kind = poll.model.kind
    const numbers = kind === 'number' && r.values ? stats(r.values, poll.model.min, poll.model.max) : null
    box.innerHTML = markup(poll.model, {
      state: stateOf(box, poll), counts: r.counts, voters: r.voters, stats: numbers, values: r.values, words: r.words,
      questions: kind === 'qa' ? asked.questions : null, pending: kind === 'qa' ? asked.pending : r.pending,
      market: kind === 'market' && results.has(poll.id) ? r : null, join: config.join, box: poll.box, wording: config.words,
    })
  }
  const jump = id => {
    const slide = id && Array.prototype.find.call(doc.querySelectorAll('section[data-slide-id]'), s => s.getAttribute('data-slide-id') === id)
    if (!slide) return
    win.setTimeout(() => { const at = Reveal.getIndices(slide); Reveal.slide(at.h, at.v) }, 0)
  }
  doc.addEventListener('click', e => {
    const option = e.target && e.target.closest && e.target.closest('[data-poll] [data-go]')
    if (option) jump(option.getAttribute('data-go'))
  })
  // The click after voting closes on a choice between slides: the winner's
  const follow = e => {
    const marks = (e && (e.fragments || (e.fragment && [e.fragment]))) || []
    Array.prototype.forEach.call(marks, mark => {
      if (!mark || !mark.hasAttribute('data-poll-go')) return
      const poll = polls.get(mark.getAttribute('data-poll-step'))
      const counts = poll && (results.get(poll.id) || {}).counts
      if (!counts) return
      let best = -1
      counts.forEach((n, i) => { if (n > 0 && (best < 0 || n > counts[best])) best = i })
      if (best >= 0) jump(poll.model.goTo[best])
    })
  }
  // A graph's rows for its lines that plot polls: none yet for a poll that
  // hides its votes until voting closes
  const graphData = graph => {
    const data = {}
    version++
    for (const line of graph.lines) {
      const poll = polls.get(line.poll)
      let r = results.get(line.poll)
      if (!poll) continue
      if (r && poll.model.showResults === 'closed' && r.state === 'open') r = null
      const columns = rows(poll.model, line.table, r, stats)
      const row = { version: 'live-' + version }
      for (const key in line.fields) row[key] = columns[line.fields[key]]
      row.total = row.x.length
      if (!r || !r.voters) row.note = (config.words && config.words['poll.waitingForAnswers']) || 'Waiting for answers'
      data[line.id] = row
    }
    return data
  }
  const framesOf = graph => doc.querySelectorAll('iframe[data-graph-id="' + graph.id + '"]')
  const feed = (graph, frame) => {
    if (!graph.lines.some(line => results.has(line.poll))) return
    try { frame.contentWindow.postMessage({ source: 'parallax-deck', type: 'graph-data', data: graphData(graph) }, '*') } catch (e) { /* not there yet */ }
  }
  graphs.forEach(graph => framesOf(graph).forEach(frame => frame.addEventListener('load', () => feed(graph, frame))))
  const update = () => {
    doc.querySelectorAll('[data-poll]').forEach(draw)
    if (!config.join) return
    // One poll a slide is asked: its first (a Q&A takes questions all along)
    const slide = Reveal.getCurrentSlide()
    const box = slide && Array.prototype.find.call(slide.querySelectorAll('[data-poll]'), b => polls.get(b.getAttribute('data-poll'))?.model.kind !== 'qa')
    const poll = box && polls.get(box.getAttribute('data-poll'))
    const message = poll
      ? { type: 'parallax-poll', poll: Object.assign({}, poll.model, { id: poll.id }), state: stateOf(box, poll) }
      : { type: 'parallax-poll', poll: null }
    const said = JSON.stringify(message)
    if (said === told) return
    told = said
    win.parent.postMessage(message, '*')
  }
  // What was last heard of each poll, so graphs redraw only for news
  const heard = new Map()
  win.addEventListener('message', e => {
    if (e.source !== win.parent || !e.data) return
    if (e.data.type === 'parallax-qa') {
      asked = { questions: e.data.questions, pending: e.data.pending }
      doc.querySelectorAll('[data-poll]').forEach(box => { if (polls.get(box.getAttribute('data-poll'))?.model.kind === 'qa') draw(box) })
      return
    }
    if (e.data.type !== 'parallax-poll-results' || !polls.has(e.data.id)) return
    const r = Object.assign({}, e.data)
    delete r.type
    delete r.id
    const said = JSON.stringify(r)
    if (heard.get(e.data.id) === said) return
    heard.set(e.data.id, said)
    results.set(e.data.id, r)
    doc.querySelectorAll('[data-poll="' + e.data.id + '"]').forEach(draw)
    graphs.filter(graph => graph.lines.some(line => line.poll === e.data.id)).forEach(graph => framesOf(graph).forEach(frame => feed(graph, frame)))
  })
  Reveal.on('slidechanged', update)
  Reveal.on('fragmentshown', e => { update(); follow(e) })
  Reveal.on('fragmenthidden', update)
  if (Reveal.isReady()) update()
  else Reveal.on('ready', update)
}

// What a presented deck runs for its polls, or '': code for the script that
// starts the deck. `graphs`, for the presenter's copy of a live session, are
// those that plot polls' answers (pollData.js pollGraphs). `words` are the
// viewer's (i18n/viewer.js viewerWords); the deck carries only the polls' own
export function pollDeckScript(presentation, live, graphs = [], words) {
  if (live?.viewer) return ''
  const polls = (presentation?.slides || []).flatMap(slide => (slide.elements || []).filter(el => el.type === 'poll'))
    .map(el => ({ id: pollId(el), model: pollModel(el), box: pollBox(el), ...pollSteps(el, live?.join ? 'presenter' : null) }))
    .filter(p => live?.join || p.revealAt || p.model.goTo)
  if (!polls.length) return ''
  // In a <script>: no "</script>" or "<!--" can come from the polls
  const pollWords = words && Object.fromEntries(Object.entries(words).filter(([k]) => k.startsWith('poll.') || k === '_lang'))
  const config = JSON.stringify({ join: live?.join || null, polls, ...(live?.join && graphs.length && { graphs }), ...(pollWords && { words: pollWords }) }).replace(/</g, '\\u003c')
  // Closed at both ends: the deck's other scripts run before and after it
  const code = `;(${pollRuntime.toString()})(window, ${config}, ${pollMarkup.toString()}, ${pollStats.toString()}, ${pollRows.toString()});`
  return `\n    ${code.replace(/<\/(script)/gi, '<\\/$1')}\n`
}
