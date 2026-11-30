// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The poll element: a question with options the audience picks from on their
// phones during Live Present (server/services/live-sessions.js). Presented
// live, a poll shows where to join and its votes as they come in; the
// presenter's next clicks close voting and, for a quiz (a poll with correct
// answers), reveal them. Presented any other way it's the question and its
// options, a quiz's answers shown at a click. The editor, thumbnails, decks
// and the PDF all draw it with pollMarkup; presented decks carry pollMarkup
// and pollRuntime as source text, so both use nothing from outside themselves.

export const POLL_FIELDS = ['question', 'options', 'multiple', 'correct', 'showResults', 'fontSize', 'textColor', 'stepStart']
export const MAX_OPTIONS = 10

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

// An element's poll, with every field there and in range
export function pollModel(el = {}) {
  const options = (Array.isArray(el.options) ? el.options : []).slice(0, MAX_OPTIONS).map(o => String(o ?? '').slice(0, 200))
  while (options.length < 2) options.push('')
  const correct = [...new Set(Array.isArray(el.correct) ? el.correct : [])]
    .filter(i => Number.isInteger(i) && i >= 0 && i < options.length).sort((a, b) => a - b)
  return {
    question: String(el.question ?? '').slice(0, 500),
    options,
    multiple: !!el.multiple,
    correct,
    showResults: el.showResults === 'closed' ? 'closed' : 'live',
    fontSize: clamp(Number(el.fontSize) || 24, 10, 80),
    textColor: typeof el.textColor === 'string' ? el.textColor.replace(/[<>"';{}\\]/g, '') : '',
    stepStart: clamp(Math.round(Number(el.stepStart)) || 1, 1, 1000),
  }
}

export const defaultPoll = () => ({
  question: 'What do you think?', options: ['Yes', 'No', 'Not sure'], multiple: false, correct: [], showResults: 'live', fontSize: 24,
})

// The room a poll's element gives it, for pollMarkup
export const pollBox = el => [Number(el?.width) || 800, Number(el?.height) || 340]

// A poll's name in a deck: its element's id, safe in attributes and selectors
export const pollId = el => String(el?.id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64)

// The slide's clicks at which a poll closes and reveals its answers.
// `live` is 'presenter' for the presenter's copy of a live session, 'viewer'
// for the audience's, which never shows answers, or nothing.
export function pollSteps(el, live) {
  const { correct, stepStart } = pollModel(el)
  if (live === 'viewer') return {}
  if (live) return { closeAt: stepStart, ...(correct.length && { revealAt: stepStart + 1 }) }
  return correct.length ? { revealAt: stepStart } : {}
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
// 'revealed', counts, voters, join: { url, shown, code, qr }, viewerUrl,
// box: [width, height] of its element, so its text is sized to fit }.
// What a poll says is written as text; join.qr is Parallax's own SVG.
export function pollMarkup(poll, view) {
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const v = view || {}
  const state = v.state || 'static'
  const counting = !!v.counts && (state === 'closed' || state === 'revealed' || (state === 'open' && poll.showResults !== 'closed'))
  const total = Math.max(1, v.voters || 0)
  const marked = poll.correct.length > 0 && (state === 'revealed' || state === 'editor')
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
  const answers = v.voters == null ? '' : v.voters + (v.voters === 1 ? ' answer' : ' answers')
  let status = ''
  if (state === 'open') status = ['Voting is open', poll.multiple ? 'pick all that apply' : '', answers]
  else if (state === 'closed') status = ['Voting closed', answers]
  else if (state === 'revealed') status = [answers]
  else if (state === 'editor') status = ['Votes show here in Live Present', poll.multiple ? 'several answers allowed' : '']
  status = status ? status.filter(Boolean).join(' · ') : ''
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
    + '<div style="display:grid;grid-template-columns:' + (poll.options.length > 5 ? '1fr 1fr' : '1fr') + ';gap:0.35em">' + rows + '</div>'
    + (status || link ? '<div class="pp-poll-status" style="font-size:0.62em;line-height:1.4;text-align:left;opacity:0.75">' + [status, link].filter(Boolean).join(' · ') + '</div>' : '')
    + '</div>' + join + '</div>'
}

// A poll's element in a presented deck, as its slide first shows it
export function pollDeckHtml(el, live) {
  const model = pollModel(el)
  const box = pollBox(el)
  if (live?.viewer) return pollMarkup({ ...model, correct: [] }, { state: 'static', viewerUrl: live.joinUrl, box })
  return pollMarkup(model, { ...(live?.join ? { state: 'open', join: live.join } : { state: 'static' }), box })
}

// In a presented deck: draws each poll as its slide's clicks have it, and in
// the presenter's copy of a live session tells the page around the deck which
// poll is showing and draws the votes that page sends back
export function pollRuntime(win, config, markup) {
  const doc = win.document
  const Reveal = win.Reveal
  const polls = new Map(config.polls.map(p => [p.id, p]))
  const results = new Map()
  let told = ''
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
    box.innerHTML = markup(poll.model, { state: stateOf(box, poll), counts: r.counts, voters: r.voters, join: config.join, box: poll.box })
  }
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
  win.addEventListener('message', e => {
    if (e.source !== win.parent || !e.data || e.data.type !== 'parallax-poll-results' || !polls.has(e.data.id)) return
    results.set(e.data.id, { counts: e.data.counts, voters: e.data.voters })
    doc.querySelectorAll('[data-poll="' + e.data.id + '"]').forEach(draw)
  })
  Reveal.on('slidechanged', update)
  Reveal.on('fragmentshown', update)
  Reveal.on('fragmenthidden', update)
  if (Reveal.isReady()) update()
  else Reveal.on('ready', update)
}

// What a presented deck runs for its polls, or '': code for the script that
// starts the deck
export function pollDeckScript(presentation, live) {
  if (live?.viewer) return ''
  const polls = (presentation?.slides || []).flatMap(slide => (slide.elements || []).filter(el => el.type === 'poll'))
    .map(el => ({ id: pollId(el), model: pollModel(el), box: pollBox(el), ...pollSteps(el, live?.join ? 'presenter' : null) }))
    .filter(p => live?.join || p.revealAt)
  if (!polls.length) return ''
  // In a <script>: no "</script>" or "<!--" can come from the polls
  const config = JSON.stringify({ join: live?.join || null, polls }).replace(/</g, '\\u003c')
  // Closed at both ends: the deck's other scripts run before and after it
  const code = `;(${pollRuntime.toString()})(window, ${config}, ${pollMarkup.toString()});`
  return `\n    ${code.replace(/<\/(script)/gi, '<\\/$1')}\n`
}
