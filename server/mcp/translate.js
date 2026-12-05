// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Translating a presentation through MCP: list_languages, get_translatable
// and set_translations (index.js wires them). Translations themselves are
// client/src/utils/translations.js's, bundled in shared.js: each sits on the
// element, slide or deck whose text it translates, keyed by its textFields
// path, and set_translations writes them as one edit through the live
// document (edits.js runs it as the internal op set_translations).
//
// A text is named by a segment id the server can read back:
//   deck:title                       the deck's own text
//   s<slide>:notes                   a slide's own text
//   s<slide>.<element>:items.2.label an element's
// where <slide> and <element> are the shortest prefix (6 characters or more)
// of the slide's and element's ids that names one of their siblings, or ~n,
// the index, for an id that has no such prefix. An element's box in a
// language is named by s<slide>.<element> alone.
//
// Text boxes' HTML goes out and comes back as Markdown (format.js,
// markdown.js), with $…$ for math and [@key] for citations, and is refused
// when its math or citations don't match the source's. A little language's
// source (a chart's table, a score) comes back whole, and is refused when it
// no longer reads, or reads as a different number of series, tasks, signals
// and so on.

const format = require('./format')
const { toHtml, MarkdownError, MAX_MARKDOWN } = require('./markdown')
const shared = require('./shared')
const { EditError, fail, num } = require('./checks')

const DEFAULT_LIMIT = 150
const MAX_LIMIT = 400
const MAX_ITEMS = 300
const STATUSES = ['missing', 'stale', 'draft', 'current']
const DEFAULT_STATUSES = ['missing', 'stale']
const MIN_PREFIX = 6

const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v)

// ── Segment ids ──

// Which of `ids` a ref names: ~n by index, else the one id equal to it, else
// the one id starting with it; -1 for none or several
function resolveRef(ids, ref) {
  if (/^~\d+$/.test(ref)) {
    const i = Number(ref.slice(1))
    return i < ids.length ? i : -1
  }
  const exact = ids.reduce((acc, id, i) => (String(id ?? '') === ref ? [...acc, i] : acc), [])
  if (exact.length) return exact.length === 1 ? exact[0] : -1
  const starts = ids.reduce((acc, id, i) => (String(id ?? '').startsWith(ref) ? [...acc, i] : acc), [])
  return starts.length === 1 ? starts[0] : -1
}

// The shortest ref that names ids[i]
function shortRef(ids, i) {
  const id = String(ids[i] ?? '')
  for (let n = Math.min(MIN_PREFIX, id.length); n <= id.length && n > 0; n++) {
    const p = id.slice(0, n)
    if (!/^[A-Za-z0-9_-]+$/.test(p)) break
    if (resolveRef(ids, p) === i) return p
  }
  return `~${i}`
}

const slideIds = deck => (Array.isArray(deck.slides) ? deck.slides : []).map(s => (isObject(s) ? s.id : undefined))
const elementIds = slide => (Array.isArray(slide?.elements) ? slide.elements : []).map(e => (isObject(e) ? e.id : undefined))

// Each slide's and element's ref, for writing segment ids:
// { slide(slideId) → ref, element(slideId, elementId) → ref }
function refMaps(deck) {
  const slides = Array.isArray(deck.slides) ? deck.slides : []
  const sIds = slideIds(deck)
  const bySlide = new Map()
  const byElement = new Map()
  slides.forEach((slide, i) => {
    if (!isObject(slide)) return
    bySlide.set(String(slide.id), shortRef(sIds, i))
    const eIds = elementIds(slide)
    eIds.forEach((id, k) => byElement.set(`${slide.id}\u0000${id}`, shortRef(eIds, k)))
  })
  return {
    slide: id => bySlide.get(String(id)),
    element: (slideId, id) => byElement.get(`${slideId}\u0000${id}`),
  }
}

// A segment's id (seg from translationSegments)
function segmentId(seg, refs) {
  if (seg.scope === 'deck') return `deck:${seg.pathKey}`
  const s = `s${refs.slide(seg.slideId)}`
  if (seg.scope === 'slide') return `${s}:${seg.pathKey}`
  return `${s}.${refs.element(seg.slideId, seg.elementId)}:${seg.pathKey}`
}

// What a segment id names in `deck`: { scope, slide?, element?, pathKey?,
// ref } (ref as translations.js takes it), or throws an EditError
function parseSegmentId(deck, id) {
  if (typeof id !== 'string' || !id.trim()) fail('id must be a segment id from get_translatable.')
  const m = /^(?:deck|s([^.:\s]+)(?:\.([^.:\s]+))?)(?::(.+))?$/.exec(id.trim())
  if (!m) fail(`${JSON.stringify(id)} isn't a segment id: they look like deck:title, s<slide>:notes or s<slide>.<element>:content.`)
  const [, sRef, eRef, pathKey] = m
  if (sRef === undefined) {
    if (pathKey === undefined) fail('deck needs the text after it, such as deck:title.')
    return { scope: 'deck', pathKey, ref: { scope: 'deck', pathKey } }
  }
  const slides = Array.isArray(deck.slides) ? deck.slides : []
  const si = resolveRef(slideIds(deck), sRef)
  const slide = si >= 0 ? slides[si] : null
  if (!isObject(slide)) fail(`No slide matches ${JSON.stringify(`s${sRef}`)} any more: call get_translatable again for current ids.`)
  if (eRef === undefined) {
    if (pathKey === undefined) fail('A slide\'s segment id needs the text after it, such as :notes.')
    return { scope: 'slide', slide, pathKey, ref: { scope: 'slide', slideId: slide.id, pathKey } }
  }
  const ei = resolveRef(elementIds(slide), eRef)
  const element = ei >= 0 ? slide.elements[ei] : null
  if (!isObject(element)) fail(`No element matches ${JSON.stringify(eRef)} on that slide any more: call get_translatable again for current ids.`)
  return { scope: 'element', slide, element, pathKey, ref: { scope: 'element', slideId: slide.id, elementId: element.id, pathKey } }
}

// The field a parsed id names, or null
function fieldOf(deck, at) {
  const fields = at.scope === 'deck' ? shared.deckTextFields(deck) : at.scope === 'slide' ? shared.slideTextFields(at.slide) : shared.textFields(at.element)
  return fields.find(f => shared.pathKey(f.path) === at.pathKey) || null
}

// ── Reading ──

// The deck's target language `lang` names, or throws an EditError saying
// which it has
function targetOf(deck, lang) {
  const code = shared.cleanLang(lang)
  const langs = shared.deckLanguages(deck)
  if (code && langs.includes(code)) return code
  const own = shared.cleanLang(deck.lang)
  if (code && code === own) fail(`${code} is the language the presentation is written in, not a translation.`)
  fail(`The presentation isn't translated into ${JSON.stringify(lang)}. ${own ? `It's written in ${own}` : "Its language isn't set"}${langs.length ? `, with translations into ${langs.join(', ')}` : ', with no translations yet: set_translations adds a language with its first translations'}.`)
}

function listLanguages(deck) {
  const own = shared.cleanLang(deck.lang)
  const langs = shared.deckLanguages(deck)
  const lines = [own
    ? `"${deck.title || 'Untitled'}" is written in ${own}.`
    : `"${deck.title || 'Untitled'}" has no language set: set it with update_deck lang before translating, so translations have a language to start from.`]
  if (!langs.length) {
    lines.push('', 'It has no translations yet. set_translations adds a language along with its first translations; update_deck languages adds languages without any.')
    return lines.join('\n')
  }
  lines.push('', `Translated into ${plural(langs.length, 'language')}:`)
  for (const lang of langs) {
    const c = shared.translationStatus(deck, lang)
    const parts = [
      `${c.current} current`,
      c.draft && `${c.draft} draft${c.draft === 1 ? '' : 's'} (machine translations not yet reviewed)`,
      c.stale && `${c.stale} stale (the source changed since)`,
      c.missing && `${c.missing} missing`,
    ].filter(Boolean)
    lines.push(`- ${lang}: ${plural(c.total, 'text')}: ${parts.join(', ')}`)
  }
  lines.push('', 'A viewer sees a translation by adding ?lang=<code> to the share link (or through their browser\'s language). get_translatable lists texts to translate, set_translations writes them, render_slide and check_deck take lang, and update_deck languages adds or removes languages.')
  return lines.join('\n')
}

// A slides filter: "3", "2-5", "1,4,7-9", a number, or a list of numbers
// and ids; a Set of slide ids, or null for every slide
function slideFilter(deck, value) {
  if (value === undefined || value === null || value === '') return null
  const shown = format.shownSlides(deck)
  const out = new Set()
  const add = part => {
    if (typeof part === 'number' || /^\s*\d+\s*$/.test(String(part))) {
      const found = shown[Number(part) - 1]
      if (!found) fail(`There's no slide ${part}: the presentation has ${shown.length}.`)
      out.add(String(found.slide.id))
      return
    }
    const range = /^\s*(\d+)\s*[-–]\s*(\d+)\s*$/.exec(String(part))
    if (range) {
      const [a, b] = [Number(range[1]), Number(range[2])].sort((x, y) => x - y)
      if (a < 1 || a > shown.length) fail(`There's no slide ${a}: the presentation has ${shown.length}.`)
      for (let n = a; n <= Math.min(b, shown.length); n++) out.add(String(shown[n - 1].slide.id))
      return
    }
    const found = shown.find(s => String(s.slide.id) === String(part).trim())
    if (!found) fail(`There's no slide ${JSON.stringify(part)}: give numbers from 1 to ${shown.length}, ranges like 2-5, or ids from get_deck.`)
    out.add(String(found.slide.id))
  }
  if (Array.isArray(value)) value.forEach(add)
  else if (typeof value === 'string' && value.includes(',')) value.split(',').forEach(add)
  else add(value)
  return out
}

// What to say about a little language's source, by element type
const DSL_NOTES = {
  chart: "a chart's data table: translate the title, the header's names and the category names; keep its rows, columns, separators, numbers, colors and settings words (title, format, colors, max) as they are",
  gantt: "a Gantt chart in Mermaid's syntax: translate the title, section and task names; keep keywords (dateFormat, section, after, done, active, crit, milestone), task ids, dates and durations",
  timing: "WaveJSON: translate only signal names, data labels and text strings; keep keys, wave strings and the structure",
  music: 'ABC notation: translate the title (T:), subtitle, composer and lyrics (w:) only; keep every note, bar and header letter',
  geometry: "a construction script: translate only label=\"…\" options; keep object names, commands and arguments",
  markdown: 'Markdown: translate the prose; keep its syntax, links, code and $…$ math',
  equation: "a sentence linking phrases to terms as [phrase](id): translate the words and phrases; keep each (id) as it is",
}
const dslNote = type => DSL_NOTES[type] || 'a source in a little language: translate its words, and keep its syntax'

// The segments of `deck` in `lang`, in slide order, each with its id and
// context: [{ id, seg, number?, title?, type? }]
function annotated(deck, code) {
  const refs = refMaps(deck)
  const shown = format.shownSlides(deck)
  const numberOf = new Map(shown.map(({ slide, number }) => [String(slide.id), number]))
  const slideOf = new Map(shown.map(({ slide }) => [String(slide.id), slide]))
  const out = shared.translationSegments(deck, code).map((seg, i) => {
    const item = { id: segmentId(seg, refs), seg, i }
    if (seg.scope !== 'deck') {
      item.number = numberOf.get(String(seg.slideId))
      const slide = slideOf.get(String(seg.slideId))
      item.title = slide ? format.titleOf(slide) : ''
    }
    if (seg.scope === 'element') {
      const el = (slideOf.get(String(seg.slideId))?.elements || []).find(e => e && String(e.id) === String(seg.elementId))
      item.type = el?.type
    }
    return item
  })
  // Deck first, then by slide number as shown
  return out.sort((a, b) => (a.number ?? 0) - (b.number ?? 0) || a.i - b.i)
}

// How a text reads to the model: Markdown for text boxes, the rest as kept
const shownText = (kind, value) => (kind === 'html' ? format.htmlToMarkdown(value) : value)

function getTranslatable(deck, input = {}) {
  const code = targetOf(deck, input.lang)
  let statuses = DEFAULT_STATUSES
  if (input.status !== undefined) {
    const list = Array.isArray(input.status) ? input.status : [input.status]
    const bad = list.filter(s => !STATUSES.includes(s))
    if (bad.length || !list.length) fail(`status takes a list of: ${STATUSES.join(', ')}.`)
    statuses = list
  }
  const limit = input.limit === undefined ? DEFAULT_LIMIT : num(input.limit, 'limit', 1, MAX_LIMIT)
  const only = slideFilter(deck, input.slides)
  const all = annotated(deck, code)
  let start = 0
  if (input.cursor !== undefined && input.cursor !== null && input.cursor !== '') {
    const at = all.findIndex(item => item.id === input.cursor)
    if (at < 0) fail('That cursor no longer names a text in the presentation (it changed): call get_translatable again without a cursor.')
    start = at + 1
  }
  const wanted = item => statuses.includes(item.seg.status) && (!only || (item.seg.scope !== 'deck' && only.has(String(item.seg.slideId))))
  const matching = all.filter(wanted)
  const rest = all.slice(start).filter(wanted)
  const page = rest.slice(0, Math.floor(limit))
  const more = rest.length > page.length

  const own = shared.cleanLang(deck.lang)
  const lines = [`Translating "${deck.title || 'Untitled'}"${own ? ` from ${own}` : ''} into ${code}: ${page.length} of ${plural(matching.length, 'text')} ${statuses.join(' or ')}${only ? ' on the slides asked for' : ''}${start ? ', after the cursor' : ''}.`]
  if (!page.length) {
    const c = shared.translationStatus(deck, code)
    lines.push('', `Nothing to translate there. In ${code}: ${c.current} current, ${c.draft} drafts, ${c.stale} stale, ${c.missing} missing.`)
    return lines.join('\n')
  }
  lines.push(
    '',
    'Each line below is one text, as JSON: id, kind, status, its source, and its translation when it has one (for a stale one, the translation of what the source said before). Send translations back with set_translations, as { id, text }, up to 300 at a time.',
    'Rules: translate faithfully for the subject and the audience, and keep terms consistent across slides. Keep $…$ math, [@key] citations, `code`, numbers, units, names and placeholders exactly as they are, and Markdown\'s formatting (**bold**, lists, headings) where it is. Translate labels concisely: they sit in small spaces. kind html is a text box, written in Markdown; label is a short label that may hold $…$ math; plain is prose; dsl is a whole source in a little language, sent back whole with its syntax kept.',
  )
  const dslTypes = [...new Set(page.filter(item => item.seg.kind === 'dsl').map(item => item.type))]
  if (dslTypes.length) lines.push('dsl texts here: ' + dslTypes.map(type => `${type || 'source'}, ${dslNote(type)}`).join('; ') + '.')
  let heading = null
  for (const item of page) {
    const head = item.seg.scope === 'deck' ? '## The presentation' : `## Slide ${item.number ?? '?'}${item.title ? `: ${item.title}` : ''}`
    if (head !== heading) { lines.push('', head); heading = head }
    const row = { id: item.id, kind: item.seg.kind }
    if (item.type) row.type = item.type
    else if (item.seg.scope !== 'element') row.of = item.seg.scope === 'deck' ? 'presentation' : 'slide'
    row.status = item.seg.status
    row.source = shownText(item.seg.kind, item.seg.source)
    if (item.seg.translation !== undefined) row.translation = shownText(item.seg.kind, item.seg.translation)
    lines.push(JSON.stringify(row))
  }
  if (more) lines.push('', `More: ${rest.length - page.length} left. Call get_translatable again with cursor ${JSON.stringify(page[page.length - 1].id)} for the next page (or without one once these are written, as written texts are no longer missing).`)
  return lines.join('\n')
}

// ── Writing ──

const mathCount = html => (String(html || '').match(/data-math-latex=/g) || []).length
function citeKeys(html) {
  const keys = []
  for (const [, value] of String(html || '').matchAll(/data-cite="([^"]*)"/g)) for (const key of value.split(/[\s,;]+/)) if (key) keys.push(key)
  return keys.sort()
}

// `html` with the source's block styles (alignment, a heading's color) on
// its blocks, when the two have the same blocks in the same order: Markdown
// can't say them
const BLOCK_OPEN = /<(p|h[1-6]|li|ul|ol|blockquote|pre|table)(\s[^>]*)?>/g
function carryBlockStyles(source, html) {
  const src = [...String(source).matchAll(BLOCK_OPEN)].map(m => ({ tag: m[1], style: /\sstyle="([^"]*)"/.exec(m[2] || '')?.[1] }))
  if (!src.some(s => s.style)) return html
  const out = [...html.matchAll(BLOCK_OPEN)]
  if (src.length !== out.length || src.some((s, i) => s.tag !== out[i][1])) return html
  let i = 0
  return html.replace(BLOCK_OPEN, (m, tag, attrs = '') => {
    const s = src[i++]
    return s.style ? `<${tag}${attrs.replace(/\sstyle="[^"]*"/, '')} style="${s.style}">` : m
  })
}

// The signals, register fields or assignments WaveJSON has
function timingShape(parsed) {
  if (parsed.kind === 'signal') {
    let n = 0
    const walk = list => list.forEach(s => { if (Array.isArray(s)) walk(s.slice(1)); else if (s && typeof s === 'object') n++ })
    walk(parsed.json.signal)
    return `signal ${plural(n, 'signal')}`
  }
  return `${parsed.kind} ${parsed.json[parsed.kind].length}`
}

// What a little language's source reads as, for comparing a translation's
// with its source's: a string, or throws an EditError when it doesn't read
function dslShape(type, path, value) {
  const key = path[0]
  const bad = msg => fail(`it no longer reads: ${msg}. Keep the syntax as the source has it, and translate only the words.`)
  if (type === 'chart' && key === 'source') {
    const p = shared.parseChart(value)
    if (p.error) bad(p.error)
    return `${plural(p.series.length, 'series', 'series')} and ${plural(p.categories.length, 'category', 'categories')}`
  }
  if (type === 'gantt' && key === 'source') {
    const p = shared.parseGantt(value)
    if (p.error) bad(p.error)
    return `${plural(p.tasks.length, 'task')}, ${plural(p.sections.length, 'section')} and ${plural(p.markers.length, 'marker')}`
  }
  if (type === 'timing' && key === 'source') {
    const p = shared.parseTiming(value)
    if (p.error) bad(p.error)
    return timingShape(p)
  }
  if (type === 'music' && key === 'source') {
    const p = shared.parseMusic(value)
    if (p.error) bad(p.error)
    return `${plural(p.voices.length, 'voice')} and ${plural(p.voices.reduce((n, v) => n + v.lines.length, 0), 'line')} of music`
  }
  if (type === 'geometry' && key === 'script') {
    const p = shared.GEO.parse(value)
    if (p.errors.length) bad(`line ${p.errors[0].line}: ${p.errors[0].msg}`)
    return `the objects ${p.objs.map(o => `${o.name} = ${o.cmd}`).join(', ')}`
  }
  if (type === 'equation' && key === 'sentence') {
    const ids = shared.sentenceParts(value).filter(p => p.id).map(p => p.id).sort()
    return ids.length ? `phrases linked to ${ids.join(', ')}` : 'no linked phrases'
  }
  return null
}

// A translation as it's kept, checked against its field: the value, or
// throws an EditError saying what's wrong
function checkedText(field, text, el) {
  if (typeof text !== 'string') fail('text must be a string.')
  if (text.length > MAX_MARKDOWN) fail(`text is ${text.length} characters; up to ${MAX_MARKDOWN}.`)
  if (field.kind === 'html') {
    let html
    try { html = toHtml(text) } catch (err) { if (err instanceof MarkdownError) fail(err.message); throw err }
    if (!html) fail('text is empty: give the translation, or remove: true to delete one.')
    const [was, now] = [mathCount(field.value), mathCount(html)]
    if (was !== now) fail(`it has ${plural(now, 'math span')} ($…$) where the source has ${was}: keep each one as it is.`)
    const [keysWas, keysNow] = [citeKeys(field.value), citeKeys(html)]
    if (keysWas.join(' ') !== keysNow.join(' ')) fail(`it cites ${keysNow.length ? keysNow.map(k => `[@${k}]`).join(', ') : 'nothing'} where the source cites ${keysWas.length ? keysWas.map(k => `[@${k}]`).join(', ') : 'nothing'}: keep the citations as they are.`)
    return carryBlockStyles(field.value, html)
  }
  if (field.kind === 'dsl') {
    if (!text.trim()) fail('text is empty: give the whole source, translated, or remove: true to delete a translation.')
    const type = el?.type
    const was = dslShape(type, field.path, field.value)
    const now = dslShape(type, field.path, text)
    if (was !== null && was !== now) fail(`it reads as ${now} where the source has ${was}: translate the words and keep the structure.`)
    return text
  }
  const t = text.trim()
  if (!t) fail('text is empty: give the translation, or remove: true to delete one.')
  return t
}

const BOX_KEYS = ['x', 'y', 'width', 'height']
function checkedBox(box) {
  if (box === null) return null
  if (!isObject(box)) fail('box must be an object with x, y, width and height in pixels, or null to remove it.')
  const unknown = Object.keys(box).filter(k => !BOX_KEYS.includes(k))
  if (unknown.length) fail(`box takes only ${BOX_KEYS.join(', ')}.`)
  const out = {}
  if (box.x !== undefined) out.x = num(box.x, 'box.x', -960, 1920)
  if (box.y !== undefined) out.y = num(box.y, 'box.y', -540, 1080)
  if (box.width !== undefined) out.width = num(box.width, 'box.width', 1, 4000)
  if (box.height !== undefined) out.height = num(box.height, 'box.height', 1, 4000)
  if (!Object.keys(out).length) fail('box needs at least one of x, y, width and height, or null to remove it.')
  return out
}

// `deck` made into `next`, in place (edits change the deck they're given)
function becomes(deck, next) {
  for (const k of Object.keys(deck)) if (!(k in next)) delete deck[k]
  Object.assign(deck, next)
}

const ITEM_KEYS = ['id', 'text', 'confirm', 'remove', 'box']

// The set_translations op (edits.js): { lang, items, draft }. Items that
// can't be written are reported; the op fails only when none can.
function setTranslationsOp(deck, input, ctx) {
  if (typeof input.lang !== 'string') fail('lang must be the language code to translate into, such as "es" or "pt-BR".')
  const code = shared.cleanLang(input.lang)
  if (!code) fail(`${JSON.stringify(input.lang)} isn't a BCP 47 language code: give one such as "es", "pt-BR" or "zh-Hant".`)
  const own = shared.cleanLang(deck.lang)
  if (code === own) fail(`${code} is the language the presentation is written in: translations go into other languages.`)
  const items = input.items
  if (!Array.isArray(items) || !items.length) fail('items must be a list of { id, text }.')
  if (items.length > MAX_ITEMS) fail(`Give up to ${MAX_ITEMS} items at once.`)
  const draft = input.draft !== false
  const added = !shared.deckLanguages(deck).includes(code)
  let next = added ? shared.addLanguage(deck, code) : deck
  const counts = { written: 0, confirmed: 0, removed: 0, boxes: 0 }
  const rejected = []
  let lastSlide = null
  const touchedEls = []
  items.forEach((item, i) => {
    const name = isObject(item) && typeof item.id === 'string' ? item.id : `item ${i + 1}`
    try {
      if (!isObject(item)) fail('each item must be an object with id and text.')
      const unknown = Object.keys(item).filter(k => !ITEM_KEYS.includes(k))
      if (unknown.length) fail(`it has ${unknown.map(k => JSON.stringify(k)).join(', ')}; items take ${ITEM_KEYS.join(', ')}.`)
      const actions = ['text', 'confirm', 'remove'].filter(k => item[k] !== undefined && item[k] !== false)
      if (actions.length > 1) fail(`give one of text, confirm and remove, not ${actions.join(' and ')}.`)
      if (!actions.length && item.box === undefined) fail('give text (the translation), confirm: true, remove: true or box.')
      const at = parseSegmentId(next, item.id)
      if (at.element && ctx.held?.has(String(at.element.id))) fail('someone is editing this element right now: try it again in a minute.')
      if (item.box !== undefined) {
        if (at.scope !== 'element') fail('only an element has a box: name it as s<slide>.<element>.')
        next = shared.setTranslationBox(next, at.ref, code, checkedBox(item.box))
        counts.boxes++
      }
      if (actions.length) {
        if (at.pathKey === undefined) fail('name the text, such as s<slide>.<element>:content.')
        const field = fieldOf(next, at)
        if (!field) fail('there is no text there any more: call get_translatable again for current ids.')
        if (actions[0] === 'remove') {
          next = shared.setTranslation(next, at.ref, code, null)
          counts.removed++
        } else if (actions[0] === 'confirm') {
          if (item.confirm !== true) fail('confirm must be true.')
          try { next = shared.confirmTranslation(next, at.ref, code) } catch { fail('it has no translation to confirm.') }
          counts.confirmed++
        } else {
          next = shared.setTranslation(next, at.ref, code, checkedText(field, item.text, at.element), { draft })
          counts.written++
        }
      }
      if (at.slide) {
        if (lastSlide !== at.slide.id) touchedEls.length = 0
        lastSlide = at.slide.id
        if (at.element && !touchedEls.includes(at.element.id)) touchedEls.push(at.element.id)
      }
    } catch (err) {
      if (!(err instanceof EditError)) throw err
      rejected.push({ id: name, reason: err.message })
    }
  })
  const done = counts.written + counts.confirmed + counts.removed + counts.boxes
  const rejections = rejected.slice(0, 40).map(r => `- \`${r.id}\`: ${r.reason}`)
  if (rejected.length > 40) rejections.push(`- and ${rejected.length - 40} more`)
  if (!done) fail([`Nothing was written: ${plural(rejected.length, 'item was', 'items were')} refused.`, ...rejections].join('\n'))
  becomes(deck, next)
  if (lastSlide !== null) {
    const slide = (deck.slides || []).find(s => s && s.id === lastSlide)
    if (slide) ctx.touch(slide, (slide.elements || []).filter(e => e && touchedEls.includes(e.id)))
  }
  const what = [
    counts.written && `wrote ${plural(counts.written, 'translation')} into ${code}${draft ? ' as drafts, marked for the author to review' : ''}`,
    counts.confirmed && `confirmed ${counts.confirmed}`,
    counts.removed && `removed ${counts.removed}`,
    counts.boxes && `set ${plural(counts.boxes, 'box', 'boxes')} in ${code}`,
  ].filter(Boolean).join(', ')
  const lines = [what[0].toUpperCase() + what.slice(1) + '.']
  if (added) lines.push(`Added ${code} to the presentation's languages.`)
  if (rejected.length) lines.push('', `Refused ${plural(rejected.length, 'item')}, which nothing was written for:`, ...rejections)
  const c = shared.translationStatus(deck, code)
  lines.push('', `Left in ${code}: ${c.missing} missing, ${c.stale} stale, ${c.draft} draft${c.draft === 1 ? '' : 's'} to review, ${c.current} current, of ${c.total}.`)
  return lines.join('\n')
}

module.exports = {
  listLanguages, getTranslatable, setTranslationsOp, parseSegmentId, segmentId, refMaps, targetOf,
  carryBlockStyles, STATUSES, DEFAULT_LIMIT, MAX_LIMIT, MAX_ITEMS,
}
