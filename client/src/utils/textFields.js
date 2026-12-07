// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Every piece of a deck's text that is written in a human language, element
// type by element type: what Find and Replace searches, and what translations
// (stored per field, el.i18n[lang][path]) overlay before a deck is drawn.
//
// A field is { path, kind, value }: path is the keys and indices from the
// element (or slide, or deck) to the string, such as ['items', 2, 'label'];
// kind says how its text may be changed:
//   'plain'  prose, a string as it shows
//   'html'   TipTap HTML (text boxes): only its text nodes are prose; math
//            (<span data-math-latex>) and citations (data-cite) are not
//   'label'  a short label that may hold $…$ math, or is drawn as TeX
//   'dsl'    a whole source in a little language (a chart's data, a score,
//            Markdown): its words are prose, its syntax must stay as it is
//
// Left out on purpose, as not prose: code (code, p5, html embeds), LaTeX and
// TikZ source, an equation's LaTeX, graphs' expressions, numbers and values,
// enums, colors and URLs. Plugin and unknown types have none.
//
// Pure JS with nothing from React or ../i18n: the server bundles it
// (scripts/build-mcp-shared.js).

// A list of strings: each item's own path
const each = (key, kind) => ({ each: key, kind })
// A field of each item of a list
const eachOf = (key, field, kind) => ({ each: key, field, kind })
// Each value of an object keyed by step number ({ 1: 'caption', … })
const byKey = (key, kind) => ({ byKey: key, kind })
// A 2-D list of strings (a table's rows of cells)
const grid = (key, kind) => ({ grid: key, kind })
// One string at a path
const at = (path, kind) => ({ path: Array.isArray(path) ? path : [path], kind })

// Each built-in element type, with its fields; [] for types with no prose
export const TEXT_FIELDS = {
  text: [at('content', 'html')],
  // A text path's and 3D text's words are a plain string
  textpath: [at('content', 'plain')],
  text3d: [at('content', 'plain')],
  // Markdown is prose in a syntax that must survive translation
  markdown: [at('content', 'dsl')],
  shape: [at('text', 'plain')],
  image: [at('alt', 'plain'), at('popupText', 'plain'), at('citationText', 'plain')],
  table: [grid('data', 'plain')],
  // The LaTeX is math, not prose; a term's label can be TeX, its note is plain
  // text; a sentence links phrases to terms with [phrase](id)
  equation: [eachOf('terms', 'label', 'label'), eachOf('terms', 'note', 'plain'), at('sentence', 'dsl')],
  timeline: [eachOf('items', 'label', 'plain'), eachOf('items', 'description', 'plain'), eachOf('items', 'detailedDescription', 'plain')],
  poll: [at('question', 'plain'), each('options', 'label'), at('lowLabel', 'label'), at('highLabel', 'label'), at('prefix', 'plain'), at('suffix', 'plain')],
  // Expressions are math; a point's label is drawn as written
  graph: [at('xLabel', 'label'), at('yLabel', 'label'), at('zLabel', 'label'), eachOf('expressions', 'label', 'label')],
  // Diagrams: labels are drawn as TeX; captions (one per step) are prose
  circuit: [eachOf('vertices', 'label', 'label'), eachOf('edges', 'label', 'label'), byKey('captions', 'plain')],
  feynman: [eachOf('vertices', 'label', 'label'), eachOf('edges', 'label', 'label'), byKey('captions', 'plain')],
  // Pin names come from each part's kind, not the author
  logic: [eachOf('parts', 'label', 'label'), byKey('captions', 'plain')],
  freebody: [at(['body', 'label'], 'label'), eachOf('forces', 'label', 'label'), at(['net', 'label'], 'label'), byKey('captions', 'plain')],
  // regions.label is an option (none, roman, name), not text; members are
  // lists the diagram parses, and facts are equations
  venn: [eachOf('sets', 'label', 'label'), at(['universe', 'label'], 'label'), byKey('captions', 'plain')],
  // A network's layer labels live in its spec; its title names it in the trail and card
  neuralnet: [at('title', 'plain')],
  raydiagram: [eachOf('parts', 'label', 'label'), eachOf('sources', 'label', 'label'), at(['image', 'label'], 'label'), byKey('captions', 'plain')],
  imageviewer: [at('alt', 'plain'), at('alt2', 'plain'), at('label', 'plain'), at('label2', 'plain'), eachOf('views', 'caption', 'plain')],
  // Their words live in their sources' syntax (series names, task names,
  // signal names, a score's title and lyrics)
  chart: [at('source', 'dsl')],
  gantt: [at('source', 'dsl')],
  timing: [at('source', 'dsl'), eachOf('steps', 'caption', 'plain')],
  music: [at('source', 'dsl')],
  geometry: [at('script', 'dsl'), eachOf('steps', 'caption', 'plain')],
  molecule: [at('citationText', 'plain')],
  // Code, LaTeX, TikZ and embeds are source, not prose
  code: [],
  latex: [],
  tikz: [],
  html: [],
  p5: [],
  // Nothing written: media, marks and pictures drawn from data
  video: [],
  audio: [],
  model: [],
  icon: [],
  callout: [],
  drawing: [],
  periodic: [],
  harmonics: [],
}

const isText = v => typeof v === 'string' && v.trim() !== ''

// The value at `path` in `obj`, or undefined
export function getAtPath(obj, path) {
  let v = obj
  for (const k of path) {
    if (v === null || typeof v !== 'object') return undefined
    v = v[k]
  }
  return v
}

// `obj` with `value` at `path`, sharing everything it doesn't change; arrays
// stay arrays, and missing steps on the way become objects (or arrays, for
// a numeric key)
export function setAtPath(obj, path, value) {
  if (!path.length) return value
  const [k, ...rest] = path
  const base = obj !== null && typeof obj === 'object' ? obj : (typeof k === 'number' ? [] : {})
  const next = setAtPath(base[k], rest, value)
  if (base[k] === next && k in base) return base
  const copy = Array.isArray(base) ? base.slice() : { ...base }
  copy[k] = next
  return copy
}

// The fields one registry entry finds in `obj`
function expand(spec, obj, out) {
  const push = (path, value) => { if (isText(value)) out.push({ path, kind: spec.kind, value }) }
  if (spec.path) return push(spec.path, getAtPath(obj, spec.path))
  if (spec.each) {
    const list = obj[spec.each]
    if (!Array.isArray(list)) return
    list.forEach((item, i) => {
      if (spec.field) push([spec.each, i, spec.field], item && typeof item === 'object' ? item[spec.field] : undefined)
      else push([spec.each, i], item)
    })
    return
  }
  if (spec.byKey) {
    const o = obj[spec.byKey]
    if (!o || typeof o !== 'object' || Array.isArray(o)) return
    Object.keys(o).sort((a, b) => Number(a) - Number(b) || (a < b ? -1 : a > b ? 1 : 0)).forEach(k => push([spec.byKey, k], o[k]))
    return
  }
  if (spec.grid) {
    const rows = obj[spec.grid]
    if (!Array.isArray(rows)) return
    rows.forEach((row, r) => { if (Array.isArray(row)) row.forEach((cell, c) => push([spec.grid, r, c], cell)) })
  }
}

// An element's text: [{ path, kind, value }] for its present, non-empty
// fields, in the order the registry lists them
export function textFields(el) {
  if (!el || typeof el !== 'object') return []
  const specs = Object.prototype.hasOwnProperty.call(TEXT_FIELDS, el.type) ? TEXT_FIELDS[el.type] : null
  if (!specs) return []
  const out = []
  for (const spec of specs) expand(spec, el, out)
  return out
}

// `el` with the text at `path` replaced (a new element; untouched parts shared)
export function setTextField(el, path, value) {
  return setAtPath(el, path, value)
}

// A slide's own text: its speaker notes, outline notes and section name
const SLIDE_FIELDS = [at('notes', 'plain'), eachOf('outlineNotes', 'text', 'plain'), at('section', 'plain')]

export function slideTextFields(slide) {
  if (!slide || typeof slide !== 'object') return []
  const out = []
  for (const spec of SLIDE_FIELDS) expand(spec, slide, out)
  return out
}

// The deck's own text: its title and the footer's sequence of sections
// (strings, or { label })
export function deckTextFields(deck) {
  if (!deck || typeof deck !== 'object') return []
  const out = []
  if (isText(deck.title)) out.push({ path: ['title'], kind: 'plain', value: deck.title })
  if (Array.isArray(deck.sequenceSections)) {
    deck.sequenceSections.forEach((s, i) => {
      if (isText(s)) out.push({ path: ['sequenceSections', i], kind: 'plain', value: s })
      else if (s && typeof s === 'object' && isText(s.label)) out.push({ path: ['sequenceSections', i, 'label'], kind: 'plain', value: s.label })
    })
  }
  return out
}
