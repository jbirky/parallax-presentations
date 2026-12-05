// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Getting translations without an AI app connected: the review table copies
// a prompt and the texts to translate, as JSON lines, for any AI chat, and
// reads the chat's reply back. Each text is named by a segment id written as
// server/mcp/translate.js writes them (deck:title, s<slide>:notes,
// s<slide>.<element>:content), so a reply works in either place. Text boxes
// go out and come back as their HTML, which the editor reads as it is.
// What comes back is checked as set_translations checks it
// (translationChecks.js) and written as drafts.

import { translationSegments, setTranslation, segmentRef, pathKey } from './translations.js'
import { textFields, slideTextFields, deckTextFields } from './textFields.js'
import { checkedTranslation } from './translationChecks.js'

const MIN_PREFIX = 6
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v)

// Which of `ids` a ref names: the one equal to it, else the one starting
// with it; -1 for none or several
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

// Each segment's id: a function seg → id
export function segmentIdOf(deck) {
  const slides = Array.isArray(deck?.slides) ? deck.slides : []
  const sIds = slides.map(s => (isObject(s) ? s.id : undefined))
  const bySlide = new Map()
  const byElement = new Map()
  slides.forEach((slide, i) => {
    if (!isObject(slide)) return
    bySlide.set(String(slide.id), shortRef(sIds, i))
    const eIds = (Array.isArray(slide.elements) ? slide.elements : []).map(e => (isObject(e) ? e.id : undefined))
    eIds.forEach((id, k) => byElement.set(`${slide.id}\u0000${id}`, shortRef(eIds, k)))
  })
  return seg => {
    if (seg.scope === 'deck') return `deck:${seg.pathKey}`
    const s = `s${bySlide.get(String(seg.slideId))}`
    if (seg.scope === 'slide') return `${s}:${seg.pathKey}`
    return `${s}.${byElement.get(`${seg.slideId}\u0000${seg.elementId}`)}:${seg.pathKey}`
  }
}

// The element a segment belongs to, or null
export function segmentElement(deck, seg) {
  if (seg.scope !== 'element') return null
  const slide = (deck.slides || []).find(s => isObject(s) && String(s.id) === String(seg.slideId))
  return (slide?.elements || []).find(e => isObject(e) && String(e.id) === String(seg.elementId)) || null
}

// The prompt and texts to paste into an AI chat: `segs` (from
// translationSegments) from `source` ({ code, name }) into `target`
export function translationPack(deck, segs, source, target) {
  const idOf = segmentIdOf(deck)
  const from = source.code ? `${source.name} (${source.code})` : 'the language it is written in'
  const lines = [
    `Translate the text of a presentation, "${deck.title || 'Untitled'}", from ${from} into ${target.name} (${target.code}).`,
    '',
    'Below, each line is one text as JSON: its id, kind, the element it is in (type) and its source. Reply with one JSON object per line, {"id": "...", "text": "..."}, one for each line below, with the same ids, and nothing else.',
    'Rules: translate faithfully for the subject and the audience, and keep terms consistent across slides. Keep numbers, units, names, `code` and placeholders as they are.',
    '- kind html is a text box\'s HTML: translate only the text between the tags, and keep every tag and attribute as it is. Keep each <span data-math-latex="..."> (math) and each element with data-cite (a citation) exactly as it is.',
    '- kind label is a short label that may hold $...$ math: keep the math, and translate concisely, as it sits in a small space.',
    '- kind plain is prose.',
    '- kind dsl is a whole source in a little language (a chart\'s data table, a Gantt chart, WaveJSON, ABC music notation, a geometry script, Markdown, or a sentence linking [phrases](ids)): send it back whole, translating only its words, with its syntax, keywords, ids, numbers and structure unchanged.',
    '',
  ]
  for (const seg of segs) {
    const row = { id: idOf(seg), kind: seg.kind }
    const el = segmentElement(deck, seg)
    if (el) row.type = el.type
    else row.of = seg.scope === 'deck' ? 'presentation' : 'slide'
    row.source = seg.source
    lines.push(JSON.stringify(row))
  }
  return lines.join('\n')
}

// The { id, text } items in a pasted reply: JSON lines, or a JSON list,
// inside code fences or not. { items, bad } where bad lists the lines that
// didn't read, by number.
export function readPastedTranslations(reply) {
  const text = String(reply || '').replace(/```[a-zA-Z]*\s*\n?/g, '\n')
  const items = []
  const bad = []
  const take = (obj, line) => {
    if (isObject(obj) && typeof obj.id === 'string') items.push({ id: obj.id, text: obj.text, line })
    else bad.push(line)
  }
  const trimmed = text.trim()
  if (trimmed.startsWith('[')) {
    try {
      const list = JSON.parse(trimmed)
      if (Array.isArray(list)) {
        list.forEach((obj, i) => take(obj, i + 1))
        return { items, bad }
      }
    } catch { /* read it line by line */ }
  }
  text.split('\n').forEach((raw, i) => {
    const line = raw.trim().replace(/,$/, '')
    if (!line || !line.startsWith('{')) return
    try { take(JSON.parse(line), i + 1) } catch { bad.push(i + 1) }
  })
  return { items, bad }
}

// Tags and attributes pasted HTML may not bring in
const DROP = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'IFRAME', 'OBJECT', 'EMBED', 'NOSCRIPT', 'LINK', 'META', 'BASE', 'FORM', 'INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'])
export function cleanPastedHtml(html) {
  if (typeof DOMParser === 'undefined') return String(html)
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html')
  const walk = node => {
    for (const child of [...node.children]) {
      if (DROP.has(child.tagName)) { child.remove(); continue }
      for (const { name, value } of [...child.attributes]) {
        if (/^on/i.test(name) || (/^(href|src|xlink:href|action|formaction)$/i.test(name) && /^\s*(javascript|data|vbscript):/i.test(value))) child.removeAttribute(name)
      }
      walk(child)
    }
  }
  walk(doc.body)
  return doc.body.innerHTML
}

// The field a segment names, as the deck has it now
function fieldOf(deck, seg) {
  if (seg.scope === 'deck') return deckTextFields(deck).find(f => pathKey(f.path) === seg.pathKey)
  const slide = (deck.slides || []).find(s => isObject(s) && String(s.id) === String(seg.slideId))
  if (seg.scope === 'slide') return slideTextFields(slide).find(f => pathKey(f.path) === seg.pathKey)
  return textFields(segmentElement(deck, seg)).find(f => pathKey(f.path) === seg.pathKey)
}

// A translation checked against its field (translationChecks.js), as it's
// kept: { value } or { error }
export function checkTranslation(deck, seg, text) {
  const field = fieldOf(deck, seg)
  if (!field) return { error: 'there is no text there any more.' }
  try {
    const value = checkedTranslation(field, field.kind === 'html' && typeof text === 'string' ? cleanPastedHtml(text) : text, segmentElement(deck, seg)?.type)
    return { value }
  } catch (err) {
    if (err?.name === 'TranslationCheckError') return { error: err.message }
    throw err
  }
}

// The deck with `results` ([{ seg, text, id? }]) written into `lang` as
// drafts, each checked first against the deck as it is now:
// { deck, written, refused: [{ seg, id, reason }] }
export function applyDrafts(deck, lang, results) {
  let next = deck
  let written = 0
  const refused = []
  for (const { seg, text, id } of results) {
    const { value, error } = checkTranslation(next, seg, text)
    if (error) { refused.push({ seg, id, reason: error }); continue }
    try {
      next = setTranslation(next, segmentRef(seg), lang, value, { draft: true })
      written++
    } catch (err) {
      refused.push({ seg, id, reason: err.message })
    }
  }
  return { deck: next, written, refused }
}

// A pasted reply's items matched with `deck`'s segments into `lang`:
// { results: [{ seg, text, id }], refused: [{ id, reason }] }
export function matchPastedTranslations(deck, lang, reply) {
  const { items, bad } = readPastedTranslations(reply)
  const idOf = segmentIdOf(deck)
  const byId = new Map(translationSegments(deck, lang).map(seg => [idOf(seg), seg]))
  const refused = bad.map(line => ({ id: `line ${line}`, reason: "it isn't a JSON object with an id and a text." }))
  const results = []
  const seen = new Set()
  for (const item of items) {
    const id = item.id.trim()
    const seg = byId.get(id)
    if (!seg) { refused.push({ id, reason: 'no text in the presentation has this id.' }); continue }
    if (seen.has(id)) { refused.push({ id, reason: 'it came more than once; the first was used.' }); continue }
    seen.add(id)
    if (typeof item.text !== 'string') { refused.push({ id, reason: 'text must be a string.' }); continue }
    results.push({ seg, text: item.text, id })
  }
  return { results, refused }
}

// The deck with a pasted reply's translations into `lang` written as drafts:
// { deck, written, refused: [{ id, reason }] }
export function applyPastedTranslations(deck, lang, reply) {
  const matched = matchPastedTranslations(deck, lang, reply)
  const applied = applyDrafts(deck, lang, matched.results)
  return { deck: applied.deck, written: applied.written, refused: [...matched.refused, ...applied.refused.map(r => ({ id: r.id, reason: r.reason }))] }
}
