// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// A deck's translations. The deck is written in one language (deck.lang);
// deck.languages lists the others it is translated into. Each translation
// sits on the element, slide or deck whose text it translates, so two people
// translating different elements at once don't overwrite each other (the
// deck's Yjs document merges whole field values per element and slide):
//
//   el.i18n = {
//     es: {
//       'items.2.label': { t: 'Translated text', s: '<textHash of the source it was made from>', d: true },
//       _box: { x, y, width, height },   // where the element sits in Spanish
//     },
//   }
//
// Keys are textFields paths joined with '.' (utils/textFields.js); slides
// hold slideTextFields' (notes, outline notes, section) and the deck
// deckTextFields' (title, sequence sections). d marks a machine draft nobody
// has reviewed. A translation whose s isn't the source's hash any more is
// stale: it still shows, until it's updated or confirmed. Deleting an element
// deletes its translations; changing source text writes nothing.
//
// Pure JS with nothing from React or ../i18n: the server bundles it
// (scripts/build-mcp-shared.js, and deck pages through server/index.js).

import { textFields, slideTextFields, deckTextFields, setAtPath } from './textFields.js'
import { cleanLang } from './deckLang.js'

// FNV-1a, 32 bits, as 8 hex digits: a source text's fingerprint
export function textHash(str) {
  const s = String(str ?? '')
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16).padStart(8, '0')
}

export const pathKey = path => path.join('.')

const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v)
const isEntry = e => isObject(e) && typeof e.t === 'string'
const BOX_KEYS = ['x', 'y', 'width', 'height']

// The target languages a deck has (deck.languages, cleaned, without its own)
export function deckLanguages(deck) {
  const source = cleanLang(deck?.lang)
  const out = []
  for (const tag of Array.isArray(deck?.languages) ? deck.languages : []) {
    const code = cleanLang(tag)
    if (code && code !== source && !out.includes(code)) out.push(code)
  }
  return out
}

// The deck's target language `lang` names (as the deck writes it), or null
function targetLang(deck, lang) {
  const code = cleanLang(lang)
  if (!code || code === cleanLang(deck?.lang)) return null
  return deckLanguages(deck).includes(code) ? code : null
}

// A field's translation in `store` (one object's i18n[lang]):
// { entry, key, current } or null. The entry at the field's own path is used
// when it was made from this source; else another entry of the same object
// that was (an item added or removed shifts the paths after it); else the
// stale entry at the path.
function resolve(store, field, hash = textHash(field.value)) {
  if (!isObject(store)) return null
  const key = pathKey(field.path)
  const own = isEntry(store[key]) ? store[key] : null
  if (own && own.s === hash) return { entry: own, key, current: true }
  for (const k of Object.keys(store)) {
    if (k === '_box' || k === key) continue
    const e = store[k]
    if (isEntry(e) && e.s === hash) return { entry: e, key: k, current: true }
  }
  return own ? { entry: own, key, current: false } : null
}

const statusOf = found => (!found ? 'missing' : !found.current ? 'stale' : found.entry.d ? 'draft' : 'current')

// `obj` with each of `fields` translated from `store`, and its box (when
// `box`); `obj` itself when nothing changed
function overlay(obj, fields, store, box) {
  if (!isObject(store)) return obj
  let out = obj
  for (const field of fields) {
    const found = resolve(store, field)
    if (found && found.entry.t !== field.value) out = setAtPath(out, field.path, found.entry.t)
  }
  if (box && isObject(store._box)) {
    for (const k of BOX_KEYS) {
      const v = store._box[k]
      if (Number.isFinite(v) && out[k] !== v) out = { ...out, [k]: v }
    }
  }
  return out
}

// The deck as it reads in `lang`: every translation into it overlaid (stale
// ones too), each element's _box applied, and lang set to `lang`, so the page
// gets its <html lang>, direction and fonts. The deck itself when `lang` is
// empty, the deck's own language, or not one it's translated into. Never
// changes `deck`; what no translation touches is shared.
export function localizeDeck(deck, lang) {
  const code = targetLang(deck, lang)
  if (!code) return deck
  let out = overlay(deck, deckTextFields(deck), deck.i18n?.[code], false)
  if (Array.isArray(deck.slides)) {
    let changed = false
    const slides = deck.slides.map(slide => {
      if (!isObject(slide)) return slide
      let next = overlay(slide, slideTextFields(slide), slide.i18n?.[code], false)
      if (Array.isArray(slide.elements)) {
        let elsChanged = false
        const elements = slide.elements.map(el => {
          const t = isObject(el) ? overlay(el, textFields(el), el.i18n?.[code], true) : el
          if (t !== el) elsChanged = true
          return t
        })
        if (elsChanged) next = { ...next, elements }
      }
      if (next !== slide) changed = true
      return next
    })
    if (changed) out = { ...out, slides }
  }
  return { ...out, lang: code }
}

// Every piece of text to translate into `lang`, deck first, then slide by
// slide (each slide's own text, then its elements'):
// [{ slideId?, elementId?, scope, path, pathKey, kind, source, translation?, status }]
// status: missing, current, stale (made from other source text), or draft
// (current, but a machine's and unreviewed). [] for a language the deck
// doesn't have.
export function translationSegments(deck, lang) {
  const code = targetLang(deck, lang)
  if (!code) return []
  const out = []
  const add = (fields, store, where) => {
    for (const field of fields) {
      const found = resolve(store, field)
      const seg = { ...where, path: field.path, pathKey: pathKey(field.path), kind: field.kind, source: field.value }
      if (found) seg.translation = found.entry.t
      seg.status = statusOf(found)
      out.push(seg)
    }
  }
  add(deckTextFields(deck), deck.i18n?.[code], { scope: 'deck' })
  for (const slide of Array.isArray(deck.slides) ? deck.slides : []) {
    if (!isObject(slide)) continue
    add(slideTextFields(slide), slide.i18n?.[code], { slideId: slide.id, scope: 'slide' })
    for (const el of Array.isArray(slide.elements) ? slide.elements : []) {
      if (isObject(el)) add(textFields(el), el.i18n?.[code], { slideId: slide.id, elementId: el.id, scope: 'element' })
    }
  }
  return out
}

// How much of the deck is translated into `lang`:
// { total, missing, current, stale, draft }
export function translationStatus(deck, lang) {
  const counts = { total: 0, missing: 0, current: 0, stale: 0, draft: 0 }
  for (const seg of translationSegments(deck, lang)) {
    counts.total++
    counts[seg.status]++
  }
  return counts
}

// ── Changing translations (immutable) ───────────────────────────────────────

// The object a ref names, and how to put a changed one back:
// ref = { scope?: 'deck'|'slide'|'element', slideId?, elementId?, path | pathKey }
// (an element ref may leave out slideId; scope defaults from the ids given)
function locate(deck, ref) {
  const scope = ref.scope || (ref.elementId !== undefined ? 'element' : ref.slideId !== undefined ? 'slide' : 'deck')
  if (scope === 'deck') return { obj: deck, fields: deckTextFields(deck), put: next => next }
  const slides = Array.isArray(deck.slides) ? deck.slides : []
  const same = (a, b) => a !== undefined && b !== undefined && String(a) === String(b)
  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i]
    if (!isObject(slide)) continue
    if (scope === 'slide') {
      if (!same(slide.id, ref.slideId)) continue
      return { obj: slide, fields: slideTextFields(slide), put: next => ({ ...deck, slides: slides.map((s, j) => (j === i ? next : s)) }) }
    }
    if (ref.slideId !== undefined && !same(slide.id, ref.slideId)) continue
    const els = Array.isArray(slide.elements) ? slide.elements : []
    const k = els.findIndex(el => isObject(el) && same(el.id, ref.elementId))
    if (k < 0) continue
    return {
      obj: els[k],
      fields: textFields(els[k]),
      put: next => ({ ...deck, slides: slides.map((s, j) => (j === i ? { ...s, elements: els.map((e, m) => (m === k ? next : e)) } : s)) }),
    }
  }
  throw new Error(scope === 'slide' ? `No slide ${ref.slideId}` : `No element ${ref.elementId}`)
}

function prepare(deck, ref, lang) {
  const code = targetLang(deck, lang)
  if (!code) throw new Error(`${lang} is not one of the deck's added languages`)
  const at = locate(deck, ref)
  const key = ref.pathKey ?? (Array.isArray(ref.path) ? pathKey(ref.path) : null)
  const field = at.fields.find(f => pathKey(f.path) === key)
  if (!field) throw new Error(`No text at ${key}`)
  return { code, at, key, field }
}

// `obj` with i18n[code] changed by `fn` (store → store); empty maps removed
function withStore(obj, code, fn) {
  const i18n = isObject(obj.i18n) ? obj.i18n : {}
  const store = fn(isObject(i18n[code]) ? i18n[code] : {})
  const nextI18n = { ...i18n }
  if (Object.keys(store).length) nextI18n[code] = store
  else delete nextI18n[code]
  const next = { ...obj }
  if (Object.keys(nextI18n).length) next.i18n = nextI18n
  else delete next.i18n
  return next
}

// The deck with `text` as the translation into `lang` of the field `ref`
// names, made from its current source. { draft: true } marks it a machine
// draft. Empty or null text removes the translation. Throws when the deck
// isn't translated into `lang` or has no such text.
export function setTranslation(deck, ref, lang, text, { draft = false } = {}) {
  const { code, at, key, field } = prepare(deck, ref, lang)
  return at.put(withStore(at.obj, code, store => {
    const next = { ...store }
    if (text === null || text === undefined || text === '') delete next[key]
    else next[key] = draft ? { t: String(text), s: textHash(field.value), d: true } : { t: String(text), s: textHash(field.value) }
    return next
  }))
}

// The deck with the translation of `ref` into `lang` marked as made from the
// current source (and reviewed: no longer a draft), its text unchanged. A
// translation found at a shifted path moves to the field's own. Throws when
// there is no translation to confirm.
export function confirmTranslation(deck, ref, lang) {
  const { code, at, key, field } = prepare(deck, ref, lang)
  const found = resolve(at.obj.i18n?.[code], field)
  if (!found) throw new Error(`No translation at ${key} to confirm`)
  return at.put(withStore(at.obj, code, store => ({ ...store, [key]: { t: found.entry.t, s: textHash(field.value) } })))
}

// The deck with an element's box in `lang` (x, y, width, height; null
// removes it)
export function setTranslationBox(deck, ref, lang, box) {
  const code = targetLang(deck, lang)
  if (!code) throw new Error(`${lang} is not one of the deck's added languages`)
  const at = locate(deck, { ...ref, scope: 'element' })
  return at.put(withStore(at.obj, code, store => {
    const next = { ...store }
    const clean = {}
    for (const k of BOX_KEYS) if (Number.isFinite(box?.[k])) clean[k] = box[k]
    if (Object.keys(clean).length) next._box = clean
    else delete next._box
    return next
  }))
}

// The deck translated into one more language. The deck itself when `lang`
// isn't a language code, is the deck's own, or is there already.
export function addLanguage(deck, lang) {
  const code = cleanLang(lang)
  if (!code || code === cleanLang(deck?.lang) || deckLanguages(deck).includes(code)) return deck
  return { ...deck, languages: [...deckLanguages(deck), code] }
}

// The deck without `lang`, and without every translation into it
export function removeLanguage(deck, lang) {
  const code = cleanLang(lang)
  if (!code) return deck
  const strip = obj => {
    if (!isObject(obj?.i18n)) return obj
    const hit = Object.keys(obj.i18n).find(k => cleanLang(k) === code)
    return hit === undefined ? obj : withStore(obj, hit, () => ({}))
  }
  let out = strip(deck)
  const langs = Array.isArray(deck.languages) ? deck.languages : null
  if (langs && langs.some(l => cleanLang(l) === code)) out = { ...out, languages: langs.filter(l => cleanLang(l) !== code) }
  // Links pinned to it open in the viewer's language again (deck.shareLang)
  if (cleanLang(deck.shareLang) === code) { out = { ...out }; delete out.shareLang }
  if (Array.isArray(deck.slides)) {
    let changed = false
    const slides = deck.slides.map(slide => {
      if (!isObject(slide)) return slide
      let next = strip(slide)
      if (Array.isArray(slide.elements)) {
        let elsChanged = false
        const elements = slide.elements.map(el => { const s = strip(el); if (s !== el) elsChanged = true; return s })
        if (elsChanged) next = { ...next, elements }
      }
      if (next !== slide) changed = true
      return next
    })
    if (changed) out = { ...out, slides }
  }
  return out
}

// The deck written in `lang`, one of its translations, with its old source
// language kept as a translation. For every field translated into `lang`
// (current, stale or draft), the translation becomes the field's text and
// the text it had becomes the translation into the old source language,
// stamped current; a field with no translation keeps its text, and is
// missing in the old source language. An element's box in `lang` becomes
// its box, and its old box the old source language's. deck.lang becomes
// `lang`, and `lang` takes the old source's place in deck.languages.
// Translations into other languages stay as they are (stale where the text
// changed). Swapping back restores the deck, drafts' marks aside. The deck
// itself when `lang` isn't one of its translations; throws when the deck
// has no source language to keep the old text in.
export function swapSourceLanguage(deck, lang) {
  const code = targetLang(deck, lang)
  if (!code) return deck
  const old = cleanLang(deck.lang)
  if (!old) throw new Error('The deck has no language set to keep its current text in')
  const swap = (obj, fields, box) => {
    const i18n = isObject(obj.i18n) ? obj.i18n : null
    const hit = i18n && Object.keys(i18n).find(k => cleanLang(k) === code)
    const store = hit !== undefined && hit !== null ? i18n[hit] : null
    if (!isObject(store)) return obj
    let next = obj
    const kept = {}
    for (const field of fields) {
      const found = resolve(store, field)
      if (!found) continue
      next = setAtPath(next, field.path, found.entry.t)
      kept[pathKey(field.path)] = { t: field.value, s: textHash(found.entry.t) }
    }
    if (box && isObject(store._box)) {
      const was = {}
      for (const k of BOX_KEYS) {
        const v = store._box[k]
        if (!Number.isFinite(v)) continue
        if (Number.isFinite(obj[k])) was[k] = obj[k]
        next = { ...next, [k]: v }
      }
      if (Object.keys(was).length) kept._box = was
    }
    const nextI18n = { ...i18n }
    delete nextI18n[hit]
    if (Object.keys(kept).length) nextI18n[old] = kept
    else delete nextI18n[old]
    next = { ...next }
    if (Object.keys(nextI18n).length) next.i18n = nextI18n
    else delete next.i18n
    return next
  }
  let out = swap(deck, deckTextFields(deck), false)
  if (Array.isArray(deck.slides)) {
    out = {
      ...out,
      slides: deck.slides.map(slide => {
        if (!isObject(slide)) return slide
        const next = swap(slide, slideTextFields(slide), false)
        if (!Array.isArray(slide.elements)) return next
        return { ...next, elements: slide.elements.map(el => (isObject(el) ? swap(el, textFields(el), true) : el)) }
      }),
    }
  }
  const langs = Array.isArray(deck.languages) ? deck.languages : []
  return { ...out, lang: code, languages: langs.map(l => (cleanLang(l) === code ? old : l)) }
}

// A segment's ref, as setTranslation and confirmTranslation take it
export function segmentRef(seg) {
  return { scope: seg.scope, slideId: seg.slideId, elementId: seg.elementId, pathKey: seg.pathKey }
}

// ── Which language a viewer sees ────────────────────────────────────────────

// The language a deck is shown in, first that the deck has of: `explicit`
// (?lang= in the address), `remembered` (the viewer's last pick on this
// deck's page), the language its author pinned its links to (deck.shareLang,
// "Opens in"), then the first of `preferred` (the viewer's languages, best
// first), matched exactly, then by primary subtag (a viewer's 'pt' finds the
// deck's 'pt-BR', and 'pt-BR' finds 'pt'); else the deck's own language. null
// for a deck with neither a language nor translations.
export function pickDeckLang(deck, { explicit, remembered, preferred = [] } = {}) {
  const source = cleanLang(deck?.lang)
  const all = [...(source ? [source] : []), ...deckLanguages(deck)]
  for (const tag of [explicit, remembered, deck?.shareLang]) {
    const code = cleanLang(tag)
    if (code && all.includes(code)) return code
  }
  const base = t => t.split('-')[0]
  for (const tag of preferred) {
    const code = cleanLang(tag)
    if (!code) continue
    if (all.includes(code)) return code
    const hit = all.find(l => l === base(code)) || all.find(l => base(l) === base(code))
    if (hit) return hit
  }
  return source
}

// The language a deck's links open in when its author pinned one
// (deck.shareLang): its own language or one it's translated into; else null,
// for the viewer's language
export function pinnedLang(deck) {
  const code = cleanLang(deck?.shareLang)
  if (!code) return null
  return code === cleanLang(deck?.lang) || deckLanguages(deck).includes(code) ? code : null
}

// A language's name in itself ('es' → "Español", 'ja' → "日本語"), or the code
export function nativeLanguageName(code) {
  const tag = cleanLang(code)
  if (!tag) return String(code || '')
  let name = tag
  try { name = new Intl.DisplayNames([tag], { type: 'language' }).of(tag) || tag } catch { /* no Intl.DisplayNames */ }
  return name.charAt(0).toLocaleUpperCase(tag) + name.slice(1)
}

// Whether every translation into `lang` is a machine draft nobody has
// reviewed: what a viewer is told is machine translated
export function machineOnly(deck, lang) {
  const counts = translationStatus(deck, lang)
  return counts.draft > 0 && counts.current === 0
}

// The languages a viewer can read a translated deck in, its own first:
// [{ code, name (in itself), machine, href }], href from `hrefFor(code)` when
// given. [] for a deck with no translations.
export function deckLanguageMenu(deck, hrefFor = null) {
  const langs = deckLanguages(deck)
  const source = cleanLang(deck?.lang)
  if (!langs.length || !source) return []
  return [source, ...langs].map(code => ({
    code,
    name: nativeLanguageName(code),
    machine: code !== source && machineOnly(deck, code),
    ...(hrefFor ? { href: hrefFor(code) } : {}),
  }))
}

// The languages a request's viewer reads, best first: ?lang=, the
// parallax_locale cookie, then Accept-Language by weight. headers: a plain
// object of lowercase names, or Fetch Headers.
export function requestLanguages(query, headers) {
  const get = name => (typeof headers?.get === 'function' ? headers.get(name) : headers?.[name]) || ''
  const out = []
  const push = t => { const c = cleanLang(t); if (c && !out.includes(c)) out.push(c) }
  if (typeof query?.lang === 'string') push(query.lang)
  const cookie = /(?:^|;\s*)parallax_locale=([A-Za-z0-9_-]{2,35})/.exec(String(get('cookie')))
  if (cookie) push(cookie[1])
  String(get('accept-language')).split(',')
    .map((part, i) => { const [tag, q] = part.trim().split(/;\s*q=/); return { tag, q: q === undefined ? 1 : Number(q) || 0, i } })
    .filter(x => x.tag && x.tag !== '*' && x.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i)
    .forEach(x => push(x.tag))
  return out
}
