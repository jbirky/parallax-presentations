// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The poll element: a question the audience answers on their phones during
// Live Present (server/services/live-sessions.js), by picking from its
// options, typing a number, rating on a scale, or typing words (a word cloud,
// which the presenter can approve first). Presented live, a poll shows where
// to join and its votes as they come in; the presenter's next clicks close
// voting and, for a quiz (a poll with correct answers), reveal them. Presented
// any other way it's the question and what to answer with, a quiz's answers
// shown at a click. Graphs can plot a poll's answers
// (pollData.js). The editor, thumbnails, decks and the PDF all draw it with
// pollMarkup; presented decks carry pollMarkup, pollStats, pollRows and
// pollRuntime as source text, so each uses nothing from outside itself.

export const POLL_FIELDS = ['question', 'kind', 'options', 'multiple', 'correct', 'min', 'max', 'answer', 'prefix', 'suffix', 'lowLabel', 'highLabel', 'maxAnswers', 'moderate', 'showResults', 'fontSize', 'textColor', 'stepStart']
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
  const options = (Array.isArray(el.options) ? el.options : []).slice(0, MAX_OPTIONS).map(o => String(o ?? '').slice(0, 200))
  while (options.length < 2) options.push('')
  const correct = [...new Set(Array.isArray(el.correct) ? el.correct : [])]
    .filter(i => Number.isInteger(i) && i >= 0 && i < options.length).sort((a, b) => a - b)
  return { ...common, kind: 'choice', options, multiple: !!el.multiple, correct }
}

// Whether a poll has a right answer to reveal
export const isQuiz = model => (model.kind === 'number' ? model.answer !== null : model.correct.length > 0)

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

// The slide's clicks at which a poll closes and reveals its answers.
// `live` is 'presenter' for the presenter's copy of a live session, 'viewer'
// for the audience's, which never shows answers, or nothing.
export function pollSteps(el, live) {
  const model = pollModel(el)
  const quiz = isQuiz(model)
  const { stepStart } = model
  if (live === 'viewer') return {}
  if (live) return { closeAt: stepStart, ...(quiz && { revealAt: stepStart + 1 }) }
  return quiz ? { revealAt: stepStart } : {}
}
export const pollStepNumbers = (el, live) => Object.values(pollSteps(el, live))

// The hidden fragments that count a slide's poll clicks with its others
export function pollStepMarkers(slide, live) {
  let html = ''
  for (const el of slide?.elements || []) {
    if (el.type !== 'poll') continue
    const id = pollId(el)
    for (const n of pollStepNumbers(el, live)) html += `<span class="fragment" data-fragment-index="${n}" data-poll-step="${id}" data-poll-step-at="${n}" aria-hidden="true" style="position:absolute;"></span>`
  }
  return html
}

// A poll as HTML. view: { state: 'static' | 'editor' | 'open' | 'closed' |
// 'revealed', counts, voters, stats (a number poll's pollStats), values (a
// rating's answers), words (a word cloud's, [{ word, count }]), pending (words
// waiting for approval), sample (the answers are made up, for the editor),
// join: { url, shown, code, qr }, viewerUrl, box: [width, height] of its
// element, so its text is sized to fit }. What a poll says, and what people
// typed, is written as text; join.qr is Parallax's own SVG.
export function pollMarkup(poll, view) {
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const v = view || {}
  const state = v.state || 'static'
  const numeric = poll.kind === 'number'
  const rated = poll.kind === 'rating'
  const worded = poll.kind === 'words'
  // The question with a chart or cloud below it, rather than options
  const drawing = numeric || rated || worded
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
  const rows = poll.options.map((text, i) => {
    const right = marked && poll.correct.indexOf(i) >= 0
    const share = counting ? Math.round(100 * (v.counts[i] || 0) / total) : 0
    const dim = state === 'revealed' && marked && !right ? 'opacity:0.5;' : ''
    return '<div class="pp-poll-option"' + (right ? ' data-correct' : '') + ' style="position:relative;display:flex;align-items:center;gap:0.6em;padding:0.3em 0.55em;border:2px solid ' + (right ? good : line) + ';border-radius:0.45em;overflow:hidden;' + dim + '">'
      + (counting ? '<i style="position:absolute;left:0;top:0;bottom:0;width:' + share + '%;background:color-mix(in srgb, ' + (right ? good : accent) + ' 30%, transparent)"></i>' : '')
      + '<b style="position:relative;flex:none;box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:1.9em;height:1.9em;border-radius:50%;border:2px solid ' + (right ? good : accent) + ';font-size:0.68em;line-height:1">' + (right ? '✓' : 'ABCDEFGHIJ'.charAt(i)) + '</b>'
      + '<span style="position:relative;flex:1;min-width:0;text-align:left;overflow-wrap:anywhere;line-height:1.25">' + esc(text) + '</span>'
      + (counting ? '<span class="pp-poll-share" style="position:relative;flex:none;font-weight:700;font-variant-numeric:tabular-nums">' + share + '%</span>' : '')
      + '</div>'
  }).join('')
  // A number poll's answers, as bars across its range, with the right answer
  // marked; or, with none to show, what to answer with
  const chart = () => {
    const stats = v.stats
    const drawn = !!stats && (shown || state === 'editor')
    if (!drawn && !running && state !== 'editor') {
      const text = marked ? 'Answer: ' + amount(poll.answer) : 'Answer with a number from ' + amount(poll.min) + ' to ' + amount(poll.max)
      return '<div class="pp-poll-range" style="padding:0.6em 0.7em;border:2px solid ' + (marked ? good : line) + ';border-radius:0.45em;text-align:left">' + esc(text) + '</div>'
    }
    const bins = drawn ? stats.bins : []
    const lo = bins.length ? bins[0].from : poll.min
    const hi = bins.length ? bins[bins.length - 1].to : poll.max
    const at = n => Math.max(0, Math.min(100, (100 * (n - lo)) / (hi - lo || 1)))
    const tallest = Math.max(1, ...bins.map(b => b.count))
    const bars = bins.map(b => '<i class="pp-poll-bin" data-count="' + b.count + '" style="position:absolute;bottom:0;left:calc(' + at(b.from) + '% + 1px);width:calc(' + (at(b.to) - at(b.from)) + '% - 2px);height:' + Math.round((84 * b.count) / tallest) + '%;background:color-mix(in srgb, ' + accent + ' 60%, transparent);border-radius:0.2em 0.2em 0 0' + (v.sample ? ';opacity:0.45' : '') + '"></i>').join('')
    const middle = !drawn ? '<span style="position:absolute;left:0;right:0;top:35%;text-align:center;font-size:0.8em;opacity:0.6">' + (poll.showResults === 'closed' && state === 'open' ? 'Answers show when voting closes' : '') + '</span>' : ''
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
    return '<div class="pp-poll-chart" style="position:relative;flex:1;min-height:3.5em;display:flex;gap:0.35em">' + columns + (held ? note('Answers show when voting closes') : '') + '</div>' + ends
  }
  // A word cloud: the commoner a word, the bigger, sized so they all fit
  const cloud = () => {
    const list = v.words && (shown || state === 'editor') ? v.words.slice(0, 60) : []
    if (!list.length && !running && state !== 'editor') return instead('Answer with a word or short phrase')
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
    const empty = !list.length ? note(held ? 'Words show when voting closes' : 'Waiting for words') : ''
    return '<div class="pp-poll-cloud" style="position:relative;flex:1;min-height:3.5em;overflow:hidden;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;align-items:baseline;column-gap:0.7em;row-gap:0.1em;text-align:center">' + spans + empty + '</div>'
  }
  const answers = v.voters == null ? '' : v.voters + (v.voters === 1 ? ' answer' : ' answers')
  const average = rated && shown && v.values && v.values.length ? 'average ' + (v.values.reduce((a, b) => a + b, 0) / v.values.length).toFixed(1) : ''
  const waiting = worded && v.pending ? v.pending + ' waiting for approval' : ''
  const median = numeric && v.stats && v.stats.median !== null && shown ? 'median ' + amount(v.stats.median) : ''
  // Whether voting is on, in its color: green while open, red once closed
  const word = (name, color) => '<span class="pp-poll-' + name + '" style="color:' + color + '">' + name + '</span>'
  let lead = ''
  let parts = []
  if (state === 'open') {
    lead = 'Voting is ' + word('open', good)
    parts = [poll.multiple ? 'pick all that apply' : '', answers, median, average, waiting]
  } else if (state === 'closed') {
    lead = 'Voting ' + word('closed', '#e5484d')
    parts = [answers, median, average, waiting]
  } else if (state === 'revealed') parts = [numeric && v.join && marked ? 'Answer: ' + amount(poll.answer) : '', answers, median, average, waiting]
  else if (state === 'editor' && worded) parts = ['Words show here in Live Present', poll.moderate ? 'once you approve them' : '']
  else if (state === 'editor' && rated) parts = ['Ratings show here in Live Present']
  else if (state === 'editor') parts = ['Votes show here in Live Present', poll.multiple ? 'several answers allowed' : '', numeric ? 'from ' + amount(poll.min) + ' to ' + amount(poll.max) : '']
  // The rest as text: a number's units are the author's own
  const status = [lead].concat(parts.map(esc)).filter(Boolean).join(' · ')
  const link = v.viewerUrl ? 'Answer on your phone: <a href="' + esc(v.viewerUrl) + '" target="_blank" rel="noopener" style="color:inherit">' + esc(v.viewerUrl.replace(/^https?:\/\//, '')) + '</a>' : ''
  const join = v.join
    ? '<div class="pp-poll-join" style="flex:none;width:30%;max-width:9.5em;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.3em;text-align:center">'
      + (v.join.qr ? '<div style="width:100%;aspect-ratio:1;background:#fff;border-radius:0.35em;overflow:hidden">' + v.join.qr + '</div>' : '')
      + '<div style="font-size:0.55em;line-height:1.3;opacity:0.75;overflow-wrap:anywhere">Scan, or go to<br>' + esc(v.join.shown) + '</div>'
      + '<div style="font:700 1.15em/1 ui-monospace,Menlo,monospace;letter-spacing:0.12em;text-transform:uppercase">' + esc(v.join.code) + '</div>'
      + '</div>'
    : ''
  return '<div class="pp-poll" data-state="' + state + '" style="box-sizing:border-box;width:100%;height:100%;display:flex;gap:1.1em;font-size:' + size + 'px;color:' + (poll.textColor || 'var(--px-text, inherit)') + '">'
    + '<div style="flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;gap:0.45em">'
    + '<div class="pp-poll-question" style="font-weight:800;font-size:1.28em;line-height:1.2;text-align:left;overflow-wrap:anywhere">' + esc(poll.question) + '</div>'
    + (numeric ? chart() : rated ? ratings() : worded ? cloud() : '<div style="display:grid;grid-template-columns:' + (poll.options.length > 5 ? '1fr 1fr' : '1fr') + ';gap:0.35em">' + rows + '</div>')
    + (status || link ? '<div class="pp-poll-status" style="font-size:0.62em;line-height:1.4;text-align:left;color:color-mix(in srgb, currentColor 75%, transparent)">' + [status, link].filter(Boolean).join(' · ') + '</div>' : '')
    + '</div>' + join + '</div>'
}

// A poll's element in a presented deck, as its slide first shows it
export function pollDeckHtml(el, live) {
  const model = pollModel(el)
  const box = pollBox(el)
  // The audience's copy never has the right answer
  if (live?.viewer) return pollMarkup({ ...model, correct: [], answer: null }, { state: 'static', viewerUrl: live.joinUrl, box })
  return pollMarkup(model, { ...(live?.join ? { state: 'open', join: live.join } : { state: 'static' }), box })
}

// In a presented deck: draws each poll as its slide's clicks have it, and in
// the presenter's copy of a live session tells the page around the deck which
// poll is showing, draws the votes that page sends back, and gives the graphs
// that plot them their rows. `stats` and `rows` are pollStats and pollRows
export function pollRuntime(win, config, markup, stats, rows) {
  const doc = win.document
  const Reveal = win.Reveal
  const polls = new Map(config.polls.map(p => [p.id, p]))
  const graphs = config.graphs || []
  const results = new Map()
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
    const numbers = poll.model.kind === 'number' && r.values ? stats(r.values, poll.model.min, poll.model.max) : null
    box.innerHTML = markup(poll.model, { state: stateOf(box, poll), counts: r.counts, voters: r.voters, stats: numbers, values: r.values, words: r.words, pending: r.pending, join: config.join, box: poll.box })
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
      if (!r || !r.voters) row.note = 'Waiting for answers'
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
    // One poll a slide is asked: its first
    const slide = Reveal.getCurrentSlide()
    const box = slide && slide.querySelector('[data-poll]')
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
    if (e.source !== win.parent || !e.data || e.data.type !== 'parallax-poll-results' || !polls.has(e.data.id)) return
    const r = { counts: e.data.counts, values: e.data.values, words: e.data.words, pending: e.data.pending, voters: e.data.voters, state: e.data.state }
    const said = JSON.stringify(r)
    if (heard.get(e.data.id) === said) return
    heard.set(e.data.id, said)
    results.set(e.data.id, r)
    doc.querySelectorAll('[data-poll="' + e.data.id + '"]').forEach(draw)
    graphs.filter(graph => graph.lines.some(line => line.poll === e.data.id)).forEach(graph => framesOf(graph).forEach(frame => feed(graph, frame)))
  })
  Reveal.on('slidechanged', update)
  Reveal.on('fragmentshown', update)
  Reveal.on('fragmenthidden', update)
  if (Reveal.isReady()) update()
  else Reveal.on('ready', update)
}

// What a presented deck runs for its polls, or '': code for the script that
// starts the deck. `graphs`, for the presenter's copy of a live session, are
// those that plot polls' answers (pollData.js pollGraphs)
export function pollDeckScript(presentation, live, graphs = []) {
  if (live?.viewer) return ''
  const polls = (presentation?.slides || []).flatMap(slide => (slide.elements || []).filter(el => el.type === 'poll'))
    .map(el => ({ id: pollId(el), model: pollModel(el), box: pollBox(el), ...pollSteps(el, live?.join ? 'presenter' : null) }))
    .filter(p => live?.join || p.revealAt)
  if (!polls.length) return ''
  // In a <script>: no "</script>" or "<!--" can come from the polls
  const config = JSON.stringify({ join: live?.join || null, polls, ...(live?.join && graphs.length && { graphs }) }).replace(/</g, '\\u003c')
  // Closed at both ends: the deck's other scripts run before and after it
  const code = `;(${pollRuntime.toString()})(window, ${config}, ${pollMarkup.toString()}, ${pollStats.toString()}, ${pollRows.toString()});`
  return `\n    ${code.replace(/<\/(script)/gi, '<\\/$1')}\n`
}
