// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Whether a translation can stand in for its source text, by the field's
// kind (utils/textFields.js): a text box's keeps its math and citations, a
// little language's source still reads, and reads as the same number of
// series, tasks, signals and so on, and none is empty. The editor's review
// table and pasted translations check with it, and so does the server's
// set_translations (server/mcp/translate.js, through shared.js), so an AI
// and a person are held to the same rules.
//
// Pure JS with nothing from React or ../i18n: the server bundles it
// (scripts/build-mcp-shared.js). Messages are English, as the MCP tools'
// are; the editor shows them as they are.

import { parseChart } from './chartData.js'
import { parseGantt } from './ganttChart.js'
import { parseTiming } from './timingDiagram.js'
import { parseMusic } from './musicNotation.js'
import { GEO } from './geometryEngine.js'
import { sentenceParts } from './equationTerms.js'

export class TranslationCheckError extends Error {
  constructor(message) {
    super(message)
    this.name = 'TranslationCheckError'
  }
}
const fail = msg => { throw new TranslationCheckError(msg) }
const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`

// How many math spans a text box's HTML has
export const mathCount = html => (String(html || '').match(/data-math-latex=/g) || []).length

// The keys a text box's HTML cites, sorted
export function citeKeys(html) {
  const keys = []
  for (const [, value] of String(html || '').matchAll(/data-cite="([^"]*)"/g)) for (const key of value.split(/[\s,;]+/)) if (key) keys.push(key)
  return keys.sort()
}

// `html` with the source's block styles (alignment, a heading's color) on
// its blocks, when the two have the same blocks in the same order: Markdown
// can't say them
const BLOCK_OPEN = /<(p|h[1-6]|li|ul|ol|blockquote|pre|table)(\s[^>]*)?>/g
export function carryBlockStyles(source, html) {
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
// with its source's: a string, null for a source not checked, or throws a
// TranslationCheckError when it doesn't read
export function dslShape(type, path, value) {
  const key = path[0]
  const bad = msg => fail(`it no longer reads: ${msg}. Keep the syntax as the source has it, and translate only the words.`)
  if (type === 'chart' && key === 'source') {
    const p = parseChart(value)
    if (p.error) bad(p.error)
    return `${plural(p.series.length, 'series', 'series')} and ${plural(p.categories.length, 'category', 'categories')}`
  }
  if (type === 'gantt' && key === 'source') {
    const p = parseGantt(value)
    if (p.error) bad(p.error)
    return `${plural(p.tasks.length, 'task')}, ${plural(p.sections.length, 'section')} and ${plural(p.markers.length, 'marker')}`
  }
  if (type === 'timing' && key === 'source') {
    const p = parseTiming(value)
    if (p.error) bad(p.error)
    return timingShape(p)
  }
  if (type === 'music' && key === 'source') {
    const p = parseMusic(value)
    if (p.error) bad(p.error)
    return `${plural(p.voices.length, 'voice')} and ${plural(p.voices.reduce((n, v) => n + v.lines.length, 0), 'line')} of music`
  }
  if (type === 'geometry' && key === 'script') {
    const p = GEO.parse(value)
    if (p.errors.length) bad(`line ${p.errors[0].line}: ${p.errors[0].msg}`)
    return `the objects ${p.objs.map(o => `${o.name} = ${o.cmd}`).join(', ')}`
  }
  if (type === 'equation' && key === 'sentence') {
    const ids = sentenceParts(value).filter(p => p.id).map(p => p.id).sort()
    return ids.length ? `phrases linked to ${ids.join(', ')}` : 'no linked phrases'
  }
  return null
}

// A text box's translation, as HTML, checked against its source's HTML:
// the HTML with the source's block styles, or throws
export function checkedHtml(sourceHtml, html) {
  if (!String(html || '').replace(/<[^>]*>/g, '').trim() && !mathCount(html)) fail('text is empty: give the translation, or remove: true to delete one.')
  const [was, now] = [mathCount(sourceHtml), mathCount(html)]
  if (was !== now) fail(`it has ${plural(now, 'math span')} ($…$) where the source has ${was}: keep each one as it is.`)
  const [keysWas, keysNow] = [citeKeys(sourceHtml), citeKeys(html)]
  if (keysWas.join(' ') !== keysNow.join(' ')) fail(`it cites ${keysNow.length ? keysNow.map(k => `[@${k}]`).join(', ') : 'nothing'} where the source cites ${keysWas.length ? keysWas.map(k => `[@${k}]`).join(', ') : 'nothing'}: keep the citations as they are.`)
  return carryBlockStyles(sourceHtml, html)
}

// A little language's translation checked against its source: the text,
// or throws
export function checkedDsl(type, path, source, text) {
  if (!String(text).trim()) fail('text is empty: give the whole source, translated, or remove: true to delete a translation.')
  const was = dslShape(type, path, source)
  const now = dslShape(type, path, text)
  if (was !== null && was !== now) fail(`it reads as ${now} where the source has ${was}: translate the words and keep the structure.`)
  return text
}

// A translation of `field` ({ path, kind, value }) of an element of `type`
// as it's kept: html as HTML, the rest as text. Throws a
// TranslationCheckError saying what's wrong.
export function checkedTranslation(field, text, type) {
  if (typeof text !== 'string') fail('text must be a string.')
  if (field.kind === 'html') return checkedHtml(field.value, text)
  if (field.kind === 'dsl') return checkedDsl(type, field.path, field.value, text)
  const t = text.trim()
  if (!t) fail('text is empty: give the translation, or remove: true to delete one.')
  return t
}
