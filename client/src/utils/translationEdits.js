// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Editing a deck in one of its translations. The editor then works on the
// deck as it reads there (localizeDeck), and every change it makes goes
// through translatedEdit, which turns it back into the deck's own terms:
//
//   - a changed text field (a text box's HTML, a table cell, a poll option,
//     a label, a slide's notes, the deck's title) becomes that field's
//     translation, written by a person (current, not a draft)
//   - an element moved or resized gets its box in that language (_box)
//   - anything else (slides or elements added, removed or reordered, a
//     layout, a theme, a color, a setting) is refused, and the deck stays
//     as it was
//
// A change is taken whole or refused whole, so a refused one leaves no part
// of itself behind. Pure JS: tested on its own (translationEdits.test.js).

import { textFields, slideTextFields, deckTextFields, getAtPath, setAtPath } from './textFields.js'
import { setTranslation, setTranslationBox } from './translations.js'

const BOX_KEYS = ['x', 'y', 'width', 'height']
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v)

// Deep equality, quick where the two share parts (an edit shares what it
// doesn't change)
export function sameValue(a, b) {
  if (a === b) return true
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') {
    return typeof a === 'number' && typeof b === 'number' && Number.isNaN(a) && Number.isNaN(b)
  }
  if (Array.isArray(a) !== Array.isArray(b)) return false
  if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => sameValue(x, b[i]))
  const ka = Object.keys(a).filter(k => a[k] !== undefined)
  const kb = Object.keys(b).filter(k => b[k] !== undefined)
  return ka.length === kb.length && ka.every(k => Object.prototype.hasOwnProperty.call(b, k) && sameValue(a[k], b[k]))
}

// `obj` with its text fields blanked and `drop` keys left out: what must not
// change while translating
const SKIP = Symbol('text')
function skeleton(obj, paths, drop) {
  if (!isObject(obj)) return obj
  let out = obj
  for (const path of paths) if (getAtPath(out, path) !== undefined) out = setAtPath(out, path, SKIP)
  if (drop.some(k => k in out)) {
    out = { ...out }
    for (const k of drop) delete out[k]
  }
  return out
}

class Refused extends Error {}
const refuse = why => { throw new Refused(why) }

// The text changes of one object: [{ path, text }] for each field whose
// value in `next` differs from `view`'s. Throws Refused when a field became
// something other than text.
function changedText(fields, view, next) {
  const out = []
  for (const f of fields) {
    const before = getAtPath(view, f.path)
    const after = getAtPath(next, f.path)
    if (after === before) continue
    if (after !== undefined && after !== null && typeof after !== 'string') refuse('text became something else')
    out.push({ path: f.path, text: after ?? '' })
  }
  return out
}

const ids = list => (Array.isArray(list) ? list.map(x => (isObject(x) ? x.id : x)) : [])

// The deck with `next`, a change the editor made to `view` (the deck as it
// reads in `lang`), applied as translations of `lang`:
// { deck, refused: false } or { deck: source, refused: true, why }.
// `source` is the deck itself; `view` must be localizeDeck(source, lang).
export function translatedEdit(source, lang, view, next) {
  if (next === view) return { deck: source, refused: false }
  try {
    if (!isObject(next)) refuse('no deck')
    let deck = source

    // The deck's own text, and nothing else of the deck's
    const deckFields = deckTextFields(source)
    for (const { path, text } of changedText(deckFields, view, next)) deck = setTranslation(deck, { scope: 'deck', path }, lang, text)
    const paths = deckFields.map(f => f.path)
    if (!sameValue(skeleton(view, paths, ['slides']), skeleton(next, paths, ['slides']))) refuse('the deck changed')

    const viewSlides = Array.isArray(view.slides) ? view.slides : []
    const nextSlides = Array.isArray(next.slides) ? next.slides : []
    if (nextSlides !== viewSlides) {
      if (!sameValue(ids(viewSlides), ids(nextSlides))) refuse('slides added, removed or moved')
      const srcSlides = new Map((source.slides || []).filter(isObject).map(s => [String(s.id), s]))
      nextSlides.forEach((slide, i) => {
        const was = viewSlides[i]
        if (slide === was) return
        if (!isObject(slide) || !isObject(was)) refuse('a slide changed')
        const src = srcSlides.get(String(was.id))
        if (!src) refuse('a slide changed')

        // A slide's own text (notes, outline notes, its section)
        const slideFields = slideTextFields(src)
        for (const { path, text } of changedText(slideFields, was, slide)) deck = setTranslation(deck, { scope: 'slide', slideId: src.id, path }, lang, text)
        const sPaths = slideFields.map(f => f.path)
        if (!sameValue(skeleton(was, sPaths, ['elements']), skeleton(slide, sPaths, ['elements']))) refuse('a slide changed')

        // Its elements: their text and their boxes
        const viewEls = Array.isArray(was.elements) ? was.elements : []
        const nextEls = Array.isArray(slide.elements) ? slide.elements : []
        if (nextEls === viewEls) return
        if (!sameValue(ids(viewEls), ids(nextEls))) refuse('elements added, removed or reordered')
        const srcEls = new Map((src.elements || []).filter(isObject).map(e => [String(e.id), e]))
        nextEls.forEach((el, k) => {
          const before = viewEls[k]
          if (el === before) return
          if (!isObject(el) || !isObject(before)) refuse('an element changed')
          const srcEl = srcEls.get(String(before.id))
          if (!srcEl) refuse('an element changed')
          const fields = textFields(srcEl)
          const ref = { scope: 'element', slideId: src.id, elementId: srcEl.id }
          for (const { path, text } of changedText(fields, before, el)) deck = setTranslation(deck, { ...ref, path }, lang, text)
          if (BOX_KEYS.some(key => el[key] !== before[key])) {
            const box = {}
            for (const key of BOX_KEYS) if (Number.isFinite(el[key])) box[key] = el[key]
            // Back where the source has it: no box of its own
            const same = BOX_KEYS.every(key => box[key] === srcEl[key])
            deck = setTranslationBox(deck, ref, lang, same ? null : box)
          }
          const ePaths = fields.map(f => f.path)
          if (!sameValue(skeleton(before, ePaths, BOX_KEYS), skeleton(el, ePaths, BOX_KEYS))) refuse('an element changed')
        })
      })
    }
    return { deck, refused: false }
  } catch (err) {
    if (err instanceof Refused) return { deck: source, refused: true, why: err.message }
    throw err
  }
}

