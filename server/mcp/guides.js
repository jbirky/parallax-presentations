// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The elements an AI collaborator can add beyond text boxes and shapes:
// graphs, equations, tables, code, LaTeX, timelines, HTML embeds, and the diagrams
// (circuits, Feynman, logic, free-body, Venn, timing, Gantt, ray, geometry), bar, line, waterfall and pie charts, music notation, the
// periodic table and spherical harmonics. For each: a guide (get_element_
// guide) saying what it takes, with examples; make(spec, cx), which checks
// what the AI wrote, as the element's editor would, and returns the
// element's fields, or throws an EditError saying what to fix; its natural
// size; and read(el), what get_slide shows of it.
//
// The checking reuses the editor's own code (shared.js): Graph's parser, the
// diagrams' models, which clean every field as the editor does, and their
// readers for set expressions, WaveJSON and geometry scripts. A spec can
// also start from one of an element's templates, as its editor's can.
//
// cx: { dark, slideW, slideH, datasets }: whether the slide is dark (so ink
// reads on it), the slide's size, and the presentation's datasets
// ([{ name, columns }], or null when unknown).

const { randomUUID } = require('crypto')
const shared = require('./shared')
const { fail, num, int, str, color, oneOf, bool, list, object, only } = require('./checks')
const { versions: LIBRARY_VERSIONS } = require('../services/libraries')

const ink = dark => (dark ? '#ffffff' : '#1a1a1a')
const ID = /^[A-Za-z0-9_-]{1,40}$/
const json = v => JSON.stringify(v)
// A source update_element replaces whole (code, embeds, LaTeX, scripts),
// given whole, newlines kept, so it can be changed and sent back
const whole = s => json(String(s ?? ''))
const clip = (s, n = 120) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t }
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
// A field that must be plain JSON, and not too much of it
function plain(value, name, max = 4000) {
  if (value === undefined) return undefined
  let text
  try { text = JSON.stringify(value) } catch { fail(`${name} must be plain JSON.`) }
  if (text.length > max) fail(`${name} is too large.`)
  return JSON.parse(text)
}
const pick = (obj, keys) => Object.fromEntries(keys.filter(k => obj[k] !== undefined).map(k => [k, obj[k]]))
const without = (obj, keys) => Object.fromEntries(Object.entries(obj).filter(([k]) => !keys.includes(k)))

// ── Graph ──

const GRAPH_LINE_KEYS = ['id', 'text', 'color', 'hidden', 'step', 'style', 'width', 'fill', 'label', 'showCoords', 'min', 'max', 'uMin', 'uMax', 'vMin', 'vMax',
  'slider', 'field', 'traj', 'surface', 'volume', 'data']
const DATA_KEYS = ['dataset', 'x', 'y', 'mark', 'colorBy', 'sizeBy', 'label', 'x2', 'xErr', 'yErr', 'size', 'opacity']
const RESERVED_2D = 'x, y, t, θ (theta) and r'
const RESERVED_3D = 'x, y, z, t, u, v, w, θ and r'
const newLineId = () => Math.random().toString(36).slice(2, 10)

function graphLine(line, i, used) {
  const name = `expressions[${i}]`
  object(line, name)
  only(line, name, GRAPH_LINE_KEYS)
  const out = {}
  out.id = typeof line.id === 'string' && ID.test(line.id) && !used.has(line.id) ? line.id : newLineId()
  used.add(out.id)
  if (line.data !== undefined) {
    object(line.data, `${name}.data`)
    only(line.data, `${name}.data`, DATA_KEYS)
    const data = {}
    for (const key of ['dataset', 'x', 'y', 'colorBy', 'sizeBy', 'label', 'x2', 'xErr', 'yErr']) {
      const v = str(line.data[key], `${name}.data.${key}`, 200)
      if (v) data[key] = v
    }
    if (!data.dataset || !data.x || !data.y) fail(`${name}.data needs dataset, x and y: the dataset's name and the columns to plot.`)
    if (line.data.mark !== undefined) data.mark = oneOf(line.data.mark, `${name}.data.mark`, ['points', 'line', 'bars'])
    if (line.data.size !== undefined) data.size = num(line.data.size, `${name}.data.size`, 0.5, 30)
    if (line.data.opacity !== undefined) data.opacity = num(line.data.opacity, `${name}.data.opacity`, 0.05, 1)
    out.data = data
    out.text = ''
  } else {
    out.text = str(line.text ?? '', `${name}.text`, 500)
  }
  if (line.color !== undefined) out.color = color(line.color, `${name}.color`)
  if (line.hidden !== undefined) out.hidden = bool(line.hidden, `${name}.hidden`)
  if (line.step !== undefined) out.step = int(line.step, `${name}.step`, 1, 1000)
  if (line.style !== undefined) out.style = oneOf(line.style, `${name}.style`, ['solid', 'dashed', 'dotted'])
  if (line.width !== undefined) out.width = num(line.width, `${name}.width`, 0.5, 10)
  if (line.fill !== undefined && oneOf(line.fill, `${name}.fill`, ['solid', 'hatched']) === 'hatched') out.fill = 'hatched'
  if (line.label !== undefined) out.label = str(line.label, `${name}.label`, 100)
  if (line.showCoords !== undefined) out.showCoords = bool(line.showCoords, `${name}.showCoords`)
  for (const key of ['min', 'max', 'uMin', 'uMax', 'vMin', 'vMax']) if (line[key] !== undefined) out[key] = num(line[key], `${name}.${key}`, -1e6, 1e6)
  if (line.slider !== undefined) {
    object(line.slider, `${name}.slider`)
    only(line.slider, `${name}.slider`, ['min', 'max', 'step', 'play'])
    out.slider = { min: num(line.slider.min ?? -10, `${name}.slider.min`, -1e6, 1e6), max: num(line.slider.max ?? 10, `${name}.slider.max`, -1e6, 1e6), step: num(line.slider.step ?? 0.1, `${name}.slider.step`, 1e-6, 1e6) }
    if (out.slider.min >= out.slider.max) fail(`${name}.slider: min must be below max.`)
    if (line.slider.play !== undefined) out.slider.play = bool(line.slider.play, `${name}.slider.play`)
  }
  for (const key of ['field', 'traj', 'surface', 'volume']) if (line[key] !== undefined) out[key] = plain(object(line[key], `${name}.${key}`), `${name}.${key}`, 2000)
  return out
}

function makeGraph(spec, cx, template, size, kept = {}) {
  only(spec, 'spec', shared.GRAPH_FIELDS)
  const dims = spec.dims === undefined ? 2 : int(spec.dims, 'dims', 2, 3)
  const base = without(dims === 3 ? shared.defaultGraph3d(cx.dark) : shared.defaultGraph(cx.dark), ['expressions'])
  const lines = list(spec.expressions, 'expressions', 80)
  if (!lines || !lines.length) fail('A graph needs expressions: a list of lines such as { "text": "y = x^2" }.')
  const used = new Set()
  // Lines the element has already (update_element without expressions) keep
  // only the fields this knows; lines the AI gives must have only those
  const known = line => (line && typeof line === 'object' ? pick(line, GRAPH_LINE_KEYS) : line)
  const expressions = lines.map((line, i) => graphLine(kept.expressions ? known(line) : line, i, used))
  const { items } = shared.createMathParser().analyze(expressions, { dims })
  const reserved = dims === 3 ? RESERVED_3D : RESERVED_2D
  items.forEach((item, i) => {
    const what = `expressions[${i}] (${json(expressions[i].text)})`
    if (item.kind === 'error') fail(`${what}: ${item.error}.`)
    if (item.missing && item.missing.length) {
      fail(`${what} uses ${item.missing.join(', ')}, which no line defines. Add a slider line such as "${item.missing[0]} = 1", or use the variables (${reserved}).`)
    }
    if (item.colorError) fail(`${what}.surface.colorBy: ${item.colorError}.`)
    if (item.atError) fail(`${what}.volume.at: ${item.atError}.`)
  })
  // Each drawn line gets the next of the graph's colors, as the editor gives them
  const palette = shared.GRAPH_COLORS[cx.dark ? 'dark' : 'light']
  let next = 0
  items.forEach((item, i) => {
    if (!expressions[i].color && !['param', 'empty', 'value', 'function', 'partner'].includes(item.kind)) expressions[i].color = palette[next++ % palette.length]
    if (item.kind === 'function' && !expressions[i].color) expressions[i].color = palette[next++ % palette.length]
  })
  // Data lines name a dataset the presentation has, or a poll of its, and
  // that one's columns
  for (const line of expressions.filter(l => l.data)) {
    const poll = shared.isPollDataset(line.data.dataset)
    if (poll ? !cx.polls : !cx.datasets) continue
    const ds = (poll ? cx.polls : cx.datasets).find(d => d.name === line.data.dataset)
    if (!ds && poll) {
      fail(cx.polls.length
        ? `There's no poll data ${json(line.data.dataset)}. The presentation's polls: ${cx.polls.map(t => `${t.name} (${json(t.label.slice(0, 60))})`).join(', ')}.`
        : `There's no poll data ${json(line.data.dataset)}: the presentation has no poll yet. Add one first; its data is "poll:" followed by its element id.`)
    }
    if (!ds) {
      fail(cx.datasets.length
        ? `There's no dataset ${json(line.data.dataset)} linked to the presentation. It has: ${cx.datasets.map(d => d.name).join(', ')} (list_datasets shows their columns).`
        : `There's no dataset ${json(line.data.dataset)}: the presentation has none linked. The person can link one under Tools › Datasets….`)
    }
    const names = (ds.columns || []).map(c => c.name)
    for (const key of ['x', 'y', 'colorBy', 'sizeBy', 'label', 'x2', 'xErr', 'yErr']) {
      if (line.data[key] && !names.includes(line.data[key])) fail(`Dataset ${json(ds.name)} has no column ${json(line.data[key])} (for ${key}). Its columns: ${names.join(', ')}.`)
    }
  }
  const out = { ...base, expressions, ...(dims === 3 ? { dims: 3 } : {}) }
  if (spec.view !== undefined) {
    object(spec.view, 'view')
    const keys = dims === 3 ? ['xMin', 'xMax', 'yMin', 'yMax', 'zMin', 'zMax'] : ['xMin', 'xMax', 'yMin', 'yMax']
    only(spec.view, 'view', keys)
    const view = { ...base.view }
    for (const k of keys) if (spec.view[k] !== undefined) view[k] = num(spec.view[k], `view.${k}`, -1e9, 1e9)
    for (const axis of dims === 3 ? ['x', 'y', 'z'] : ['x', 'y']) if (view[`${axis}Min`] >= view[`${axis}Max`]) fail(`view: ${axis}Min must be below ${axis}Max.`)
    out.view = view
  }
  for (const key of ['equalScale', 'grid', 'axes', 'axisNumbers', 'showSliders', 'lockView', 'spin', 'colorBar']) if (spec[key] !== undefined) out[key] = bool(spec[key], key)
  // A count against an answer: each axis has its own scale
  if (spec.equalScale === undefined && expressions.some(l => l.data && shared.isPollDataset(l.data.dataset))) out.equalScale = false
  for (const key of ['xLabel', 'yLabel', 'zLabel']) if (spec[key] !== undefined) out[key] = str(spec[key], key, 100)
  for (const key of ['xScale', 'yScale']) if (spec[key] !== undefined) out[key] = oneOf(spec[key], key, ['linear', 'log'])
  if ((out.xScale === 'log' || out.yScale === 'log') && dims === 3) fail('Log axes are for 2D graphs.')
  if (spec.theme !== undefined) out.theme = oneOf(spec.theme, 'theme', ['light', 'dark'])
  if (spec.background !== undefined) out.background = spec.background === 'transparent' ? 'transparent' : color(spec.background, 'background')
  if (spec.camera !== undefined) {
    object(spec.camera, 'camera')
    only(spec.camera, 'camera', ['turn', 'tilt'])
    out.camera = { turn: num(spec.camera.turn ?? 35, 'camera.turn', -360, 360), tilt: num(spec.camera.tilt ?? 25, 'camera.tilt', -89, 89) }
  }
  return out
}

function readGraph(el) {
  const lines = (el.expressions || []).slice(0, 30).map(e => {
    const what = e.data ? `data: ${json(e.data)}` : json(e.text || '')
    const extra = [e.color && `color ${e.color}`, e.step && `step ${e.step}`, e.slider && `slider ${e.slider.min} to ${e.slider.max}`, e.fill === 'hatched' && 'hatched', e.hidden && 'hidden'].filter(Boolean)
    return `   - \`${e.id}\` ${what}${extra.length ? ` (${extra.join(', ')})` : ''}`
  })
  const v = el.view || {}
  const view = el.dims === 3 ? `x ${v.xMin} to ${v.xMax}, y ${v.yMin} to ${v.yMax}, z ${v.zMin} to ${v.zMax}` : `x ${v.xMin} to ${v.xMax}, y ${v.yMin} to ${v.yMax}`
  const scales = [el.xScale === 'log' && 'log x', el.yScale === 'log' && 'log y'].filter(Boolean)
  return [`   ${el.dims === 3 ? '3D graph' : 'Graph'}: ${view}${scales.length ? `, ${scales.join(', ')}` : ''}${el.xLabel || el.yLabel ? `, labels ${json(el.xLabel || '')} and ${json(el.yLabel || '')}` : ''}`, ...lines]
}

// ── Equation ──

function makeEquation(spec, cx) {
  only(spec, 'spec', shared.EQUATION_FIELDS)
  const latex = str(spec.latex, 'latex', 20000, { min: 1 })
  if (!latex) fail('An equation needs latex: KaTeX math, with \\term{id}{…} around each part to label.')
  const bad = shared.badTermIds(latex)
  if (bad.length) fail(`\\term ids must start with a letter, then letters, digits, - or _: ${bad.map(b => json(b)).join(', ')}.`)
  const terms = (list(spec.terms, 'terms', shared.MAX_TERMS) || []).map((t, i) => {
    object(t, `terms[${i}]`)
    only(t, `terms[${i}]`, ['id', 'label', 'note', 'color'])
    const id = str(t.id, `terms[${i}].id`, 40, { min: 1 })
    if (!shared.TERM_ID.test(id)) fail(`terms[${i}].id must start with a letter, then letters, digits, - or _.`)
    return { id, label: str(t.label ?? '', `terms[${i}].label`, 80), note: str(t.note ?? '', `terms[${i}].note`, 300), ...(t.color !== undefined ? { color: color(t.color, `terms[${i}].color`) } : {}) }
  })
  const inLatex = new Set(shared.termIdsIn(latex))
  const unused = terms.filter(t => !inLatex.has(t.id)).map(t => t.id)
  if (unused.length) fail(`terms ${unused.join(', ')} aren't in latex: wrap each part as \\term{id}{…}.`)
  const base = shared.defaultEquation(cx.dark)
  const fields = { ...base, latex, terms, sentence: '' }
  if (spec.labelStyle !== undefined) fields.labelStyle = oneOf(spec.labelStyle, 'labelStyle', shared.LABEL_STYLES)
  if (spec.interaction !== undefined) fields.interaction = oneOf(spec.interaction, 'interaction', shared.INTERACTIONS)
  if (spec.sentence !== undefined) fields.sentence = str(spec.sentence, 'sentence', 2000)
  if (fields.labelStyle === 'sentence' && !fields.sentence) fail('labelStyle "sentence" needs a sentence, linking phrases to terms: "[what you believe after](t1) …".')
  for (const key of ['showAll', 'keepTinted']) if (spec[key] !== undefined) fields[key] = bool(spec[key], key)
  if (spec.stepStart !== undefined) fields.stepStart = int(spec.stepStart, 'stepStart', 1, 1000)
  if (spec.fontSize !== undefined) fields.fontSize = num(spec.fontSize, 'fontSize', 8, 200)
  if (spec.labelSize !== undefined) fields.labelSize = num(spec.labelSize, 'labelSize', 6, 120)
  if (spec.textColor !== undefined) fields.textColor = color(spec.textColor, 'textColor')
  return pick(shared.equationConfig(fields), shared.EQUATION_FIELDS)
}

const readEquation = el => [`   latex: ${whole(el.latex)}`, ...(el.terms || []).slice(0, 12).map(t => `   - term \`${t.id}\`: ${json(t.label || '')}${t.note ? ` (${clip(t.note, 80)})` : ''}`)]

// ── Table, code, LaTeX, timeline ──

function makeTable(spec, cx) {
  only(spec, 'spec', ['data', 'headerRow', 'fontSize', 'textColor', 'borderColor', 'borderWidth', 'headerBgColor', 'cellBgColor', 'cellPadding'])
  const rows = list(spec.data, 'data', 30)
  if (!rows || !rows.length) fail('A table needs data: rows of cells, such as [["Name", "Mass"], ["Earth", "1"]].')
  const width = Math.max(...rows.map((r, i) => (list(r, `data[${i}]`, 12) || []).length))
  if (!width) fail('The table\'s rows are empty.')
  const data = rows.map((r, i) => Array.from({ length: width }, (_, j) => {
    const v = r[j]
    if (v === undefined || v === null) return ''
    if (typeof v === 'number' || typeof v === 'boolean') return String(v)
    return str(v, `data[${i}][${j}]`, 300)
  }))
  return {
    data,
    headerRow: spec.headerRow === undefined ? true : bool(spec.headerRow, 'headerRow'),
    cellPadding: spec.cellPadding === undefined ? 8 : num(spec.cellPadding, 'cellPadding', 0, 40),
    borderColor: spec.borderColor === undefined ? (cx.dark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)') : color(spec.borderColor, 'borderColor'),
    borderWidth: spec.borderWidth === undefined ? 1 : num(spec.borderWidth, 'borderWidth', 0, 10),
    headerBgColor: spec.headerBgColor === undefined ? (cx.dark ? 'rgba(99,102,241,0.3)' : 'rgba(99,102,241,0.15)') : color(spec.headerBgColor, 'headerBgColor'),
    cellBgColor: spec.cellBgColor === undefined ? 'transparent' : (spec.cellBgColor === 'transparent' ? 'transparent' : color(spec.cellBgColor, 'cellBgColor')),
    textColor: spec.textColor === undefined ? ink(cx.dark) : color(spec.textColor, 'textColor'),
    fontSize: spec.fontSize === undefined ? 16 : num(spec.fontSize, 'fontSize', 8, 60),
  }
}
const tableSize = f => ({ w: Math.min(880, Math.max(240, 150 * f.data[0].length)), h: Math.round(f.data.length * (f.fontSize * 1.5 + 2 * f.cellPadding + 2)) })
const readTable = el => (el.data || []).slice(0, 8).map(r => `   | ${r.map(c => clip(c, 30).replace(/\|/g, '\\|')).join(' | ')} |`)

const CODE_LANGUAGES = ['plaintext', 'javascript', 'typescript', 'python', 'java', 'c', 'cpp', 'csharp', 'go', 'rust', 'php', 'ruby', 'swift', 'kotlin', 'r',
  'scala', 'html', 'css', 'json', 'yaml', 'bash', 'sql', 'markdown', 'latex']
function makeCode(spec) {
  only(spec, 'spec', ['content', 'language', 'fontSize', 'borderRadius'])
  if (typeof spec.content !== 'string' || !spec.content.trim()) fail('A code block needs content: the code, as text.')
  if (spec.content.length > 20000) fail('content can be up to 20000 characters.')
  return {
    content: spec.content.replace(/\r\n?/g, '\n'),
    language: spec.language === undefined ? 'plaintext' : oneOf(spec.language, 'language', CODE_LANGUAGES),
    fontSize: spec.fontSize === undefined ? 16 : num(spec.fontSize, 'fontSize', 8, 32),
    ...(spec.borderRadius !== undefined ? { borderRadius: num(spec.borderRadius, 'borderRadius', 0, 50) } : {}),
  }
}
const codeSize = f => ({ w: 640, h: Math.min(460, Math.round(f.content.split('\n').length * f.fontSize * 1.5 + 32)) })
const readCode = el => [`   ${el.language || 'plaintext'}, ${plural(String(el.content || '').split('\n').length, 'line')}: ${whole(el.content)}`]

function makeLatex(spec, cx) {
  only(spec, 'spec', ['content', 'textColor', 'fontSize'])
  if (typeof spec.content !== 'string' || !spec.content.trim()) fail('A LaTeX element needs content: a tikzpicture, a tabular, or display math.')
  if (spec.content.length > 20000) fail('content can be up to 20000 characters.')
  return {
    content: spec.content.replace(/\r\n?/g, '\n'),
    textColor: spec.textColor === undefined ? ink(cx.dark) : color(spec.textColor, 'textColor'),
    fontSize: spec.fontSize === undefined ? 20 : num(spec.fontSize, 'fontSize', 8, 80),
  }
}
const readLatex = el => [`   ${/\\begin\{tikzpicture\}|\\tikz[[{]/.test(el.content || '') ? 'TikZ' : /tabular|longtable/.test(el.content || '') ? 'table' : 'math'}: ${whole(el.content)}`]

// An HTML embed: a page of its own, the size of its box, that runs its
// scripts kept apart from the presentation (generateHTML's buildHtmlEmbed),
// as one a person pastes into the editor does
const MAX_HTML = 50000
// As utils/embedRuntime.js's MAX_EMBED_STEPS
const MAX_EMBED_STEPS = 50
// The libraries an HTML embed can link to at the versions Parallax has
const EMBED_LIBRARIES = [['jsxgraph', 'JSXGraph'], ['d3', 'D3'], ['three', 'three.js'], ['p5', 'p5.js'], ['animejs', 'anime.js'], ['katex', 'KaTeX']]
  .filter(([name]) => LIBRARY_VERSIONS[name])
  .map(([name, label]) => `${label} ${LIBRARY_VERSIONS[name]}${name === 'animejs' && LIBRARY_VERSIONS[name].startsWith('3.') ? ' (write its version 3 API: anime({ targets }), anime.timeline())' : ''}`)
  .join(', ')
function makeHtml(spec) {
  only(spec, 'spec', ['content', 'steps', 'stepStart'])
  if (typeof spec.content !== 'string' || !spec.content.trim()) fail('An HTML element needs content: its HTML, with the <script> and <style> it needs.')
  if (spec.content.length > MAX_HTML) fail(`content can be up to ${MAX_HTML} characters.`)
  const fields = { content: spec.content.replace(/\r\n?/g, '\n') }
  if (spec.steps !== undefined) fields.steps = int(spec.steps, 'steps', 0, MAX_EMBED_STEPS)
  if (spec.stepStart !== undefined) fields.stepStart = int(spec.stepStart, 'stepStart', 1, 1000)
  if (fields.steps && !/parallax\.(onStep|step)\b/.test(fields.content)) fail('steps are clicks the embed hears with parallax.onStep(fn), and its content never calls it. Leave steps out, or draw each step in parallax.onStep((step, from) => …).')
  return fields
}
const readHtml = el => {
  const steps = Number(el.steps) > 0 ? `, ${plural(Number(el.steps), 'step')} from the slide's click ${Number(el.stepStart) || 1}` : ''
  return [`   HTML, ${plural(String(el.content || '').split('\n').length, 'line')}${steps}: ${whole(el.content)}`]
}

const DATE = /^\d{4}-\d{2}-\d{2}$/
const YEAR = /^-?\d{1,5}$/
function makeTimeline(spec, cx, template, size, kept = {}) {
  only(spec, 'spec', ['startDate', 'endDate', 'items', 'tickSpacing', 'lineColor', 'dotColor', 'textColor', 'fontSize'])
  const start = str(String(spec.startDate ?? ''), 'startDate', 12, { min: 1 })
  const end = str(String(spec.endDate ?? ''), 'endDate', 12, { min: 1 })
  const years = YEAR.test(start)
  const valid = d => (years ? YEAR.test(d) : DATE.test(d) && !Number.isNaN(Date.parse(d)))
  const kind = years ? 'years such as "1905"' : 'dates such as "2024-06-01"'
  if (!valid(start) || !valid(end)) fail(`startDate and endDate must both be ${years ? kind : 'dates such as "2024-06-01", or both years such as "1905"'}.`)
  const at = d => (years ? Number(d) : Date.parse(d))
  if (at(start) >= at(end)) fail('startDate must be before endDate.')
  const items = (list(spec.items, 'items', 40) || []).map((it, i) => {
    object(it, `items[${i}]`)
    if (kept.items) it = pick(it, ['date', 'label', 'description', 'detailedDescription', 'side'])
    only(it, `items[${i}]`, ['date', 'label', 'description', 'detailedDescription', 'side'])
    const date = str(String(it.date ?? ''), `items[${i}].date`, 12, { min: 1 })
    if (!valid(date)) fail(`items[${i}].date must be ${kind}, as startDate is.`)
    if (at(date) < at(start) || at(date) > at(end)) fail(`items[${i}].date (${date}) is outside ${start} to ${end}.`)
    return {
      id: randomUUID(), date, label: str(it.label ?? '', `items[${i}].label`, 120), description: str(it.description ?? '', `items[${i}].description`, 300), image: '',
      side: it.side === undefined ? (i % 2 ? 'bottom' : 'top') : oneOf(it.side, `items[${i}].side`, ['top', 'bottom']),
      ...(it.detailedDescription ? { detailedDescription: str(it.detailedDescription, `items[${i}].detailedDescription`, 2000) } : {}),
    }
  })
  if (!items.length) fail('A timeline needs items: events with a date and a label.')
  return {
    startDate: start, endDate: end, items,
    ...(spec.tickSpacing !== undefined ? { tickSpacing: oneOf(spec.tickSpacing, 'tickSpacing', ['auto', 'day', 'month', 'year', '10year', '100year', '1000year']) } : {}),
    lineColor: spec.lineColor === undefined ? '#6366f1' : color(spec.lineColor, 'lineColor'),
    dotColor: spec.dotColor === undefined ? '#6366f1' : color(spec.dotColor, 'dotColor'),
    textColor: spec.textColor === undefined ? ink(cx.dark) : color(spec.textColor, 'textColor'),
    fontSize: spec.fontSize === undefined ? 12 : num(spec.fontSize, 'fontSize', 8, 30),
  }
}
const LETTERS = 'ABCDEFGHIJ'
// A number's unit, as written, spaces and all ("$", " km")
function pollUnit(value, name, other) {
  if (value === undefined || value === null) return other
  if (typeof value !== 'string' || value.length > 12) fail(`${name} must be text of up to 12 characters.`)
  return value
}
const POLL_KEYS = ['question', 'kind', 'options', 'multiple', 'correct', 'goTo', 'min', 'max', 'answer', 'prefix', 'suffix', 'lowLabel', 'highLabel', 'maxAnswers', 'moderate', 'showResults', 'fontSize', 'textColor', 'stepStart']
function makePoll(spec, cx, template, size, kept = {}) {
  only(spec, 'spec', POLL_KEYS)
  const question = str(spec.question, 'question', 500, { min: 1 })
  const kind = spec.kind === undefined ? 'choice' : oneOf(spec.kind, 'kind', ['choice', 'number', 'rating', 'words', 'qa', 'market'])
  const common = {
    question, kind,
    showResults: spec.showResults === undefined ? 'live' : oneOf(spec.showResults, 'showResults', ['live', 'closed']),
    fontSize: spec.fontSize === undefined ? 24 : num(spec.fontSize, 'fontSize', 10, 80),
    ...(spec.textColor && { textColor: color(spec.textColor, 'textColor') }),
    ...(spec.stepStart !== undefined && { stepStart: int(spec.stepStart, 'stepStart', 1, 1000) }),
  }
  // What an element keeps (`kept`, in an update) from another kind goes
  // unused; what's given new for the wrong kind is a mistake
  if (kind !== 'choice' && !kept.goTo && spec.goTo !== undefined) fail('goTo belongs to a choice poll, whose options lead to slides.')
  if (kind === 'qa' || kind === 'market') {
    if (!question) fail('A poll needs a question.')
    if (!kept.options && spec.options !== undefined) fail(`A ${kind === 'qa' ? 'Q&A' : 'market'} takes no options.`)
    if (kind === 'qa') {
      const { showResults, stepStart, ...asked } = common
      return { ...asked, moderate: spec.moderate === undefined ? true : bool(spec.moderate, 'moderate') }
    }
    const min = spec.min === undefined ? 1 : num(spec.min, 'min', -1e12, 1e12)
    const max = spec.max === undefined ? 10 : num(spec.max, 'max', -1e12, 1e12)
    if (!(max > min)) fail('max must be above min.')
    return { ...common, showResults: 'closed', min, max, prefix: pollUnit(spec.prefix, 'prefix', '$'), suffix: pollUnit(spec.suffix, 'suffix', '') }
  }
  if (kind === 'rating' || kind === 'words') {
    if (!question) fail('A poll needs a question.')
    if (!kept.options && spec.options !== undefined) fail(`A ${kind === 'words' ? 'word cloud' : 'rating'} takes no options.`)
    if (kind === 'words') {
      return {
        ...common,
        maxAnswers: spec.maxAnswers === undefined ? 3 : int(spec.maxAnswers, 'maxAnswers', 1, 5),
        moderate: spec.moderate === undefined ? true : bool(spec.moderate, 'moderate'),
      }
    }
    // A range the element keeps that isn't a scale (a number poll's) goes
    const low = spec.min ?? 1, high = spec.max ?? 5
    const stale = (kept.min || kept.max) && !((low === 0 || low === 1) && Number.isInteger(high) && high > low && high <= 10)
    const scale = key => (stale && kept[key] ? undefined : spec[key])
    const min = scale('min') === undefined ? 1 : int(scale('min'), 'min', 0, 1)
    const max = scale('max') === undefined ? 5 : int(scale('max'), 'max', min + 1, 10)
    const end = key => (spec[key] === undefined ? '' : str(spec[key], key, 40) ?? '')
    return { ...common, min, max, lowLabel: end('lowLabel'), highLabel: end('highLabel') }
  }
  if (kind === 'number') {
    if (!question) fail('A poll needs a question.')
    if (!kept.options && spec.options !== undefined) fail('A number poll takes no options: give min and max.')
    if (!kept.correct && spec.correct !== undefined) fail('A number poll\'s right answer is answer, a number.')
    const min = spec.min === undefined ? 0 : num(spec.min, 'min', -1e12, 1e12)
    const max = spec.max === undefined ? 100 : num(spec.max, 'max', -1e12, 1e12)
    if (!(max > min)) fail('max must be above min.')
    const answer = spec.answer === undefined || spec.answer === null ? null : num(spec.answer, 'answer', min, max)
    return { ...common, min, max, answer, prefix: pollUnit(spec.prefix, 'prefix', ''), suffix: pollUnit(spec.suffix, 'suffix', '') }
  }
  const others = ['min', 'max', 'answer', 'lowLabel', 'highLabel', 'maxAnswers', 'moderate']
  if (others.some(key => spec[key] !== undefined && spec[key] !== null && !kept[key])) {
    fail(`${others.join(', ')} belong to other kinds of poll: give "kind": "number", "rating" or "words".`)
  }
  const options = list(spec.options, 'options', 10)?.map((o, i) => str(o, `options[${i}]`, 200, { min: 1 }))
  if (!question || !options || options.length < 2) fail('A poll needs a question and 2 to 10 options, such as ["Yes", "No"].')
  // The slide each option leads to, by number; what the element keeps is ids
  let goTo
  if (kept.goTo) goTo = options.map((_, i) => spec.goTo?.[i] ?? null)
  else if (spec.goTo !== undefined && spec.goTo !== null) {
    const count = cx.slides?.length || 0
    goTo = (list(spec.goTo, 'goTo', options.length) || []).map((n, i) => {
      if (n === null) return null
      if (!Number.isInteger(n) || n < 1 || n > count) fail(`goTo[${i}] must be a slide number from 1 to ${count}, or null.`)
      if (n === cx.here) fail(`goTo[${i}] is the poll's own slide: name another.`)
      return cx.slides[n - 1]
    })
    goTo = options.map((_, i) => goTo[i] ?? null)
  }
  if (goTo?.some(Boolean)) {
    if (!kept.correct && spec.correct?.length) fail('A poll whose options lead to slides has no right answer: leave out correct.')
    return { ...common, options, correct: [], multiple: false, goTo }
  }
  // Correct answers by letter; those the element keeps are already indices
  const correct = kept.correct
    ? (spec.correct || []).filter(i => i < options.length)
    : (list(spec.correct, 'correct', 10) || []).map((v, i) => {
      const at = typeof v === 'string' ? LETTERS.indexOf(v.trim().toUpperCase()) : -1
      if (at < 0 || at >= options.length || v.trim().length !== 1) fail(`correct[${i}] must be an option's letter, A to ${LETTERS[options.length - 1]}.`)
      return at
    })
  return {
    ...common, options, correct: [...new Set(correct)].sort((a, b) => a - b),
    multiple: spec.multiple === undefined ? false : bool(spec.multiple, 'multiple'),
    // A poll that led to slides leads nowhere now
    ...(goTo && { goTo: undefined }),
  }
}
const readPoll = (el, deck) => (el.kind === 'qa' ? [
  `   Q&A: ${json(el.question || '')}${el.moderate === false ? '' : ', each question approved by the presenter before it shows'}; phones ask and upvote all through Live Present`,
] : el.kind === 'market' ? [
  `   Market game: ${json(el.question || '')}, buyers' values and sellers' costs from ${el.min ?? 1} to ${el.max ?? 10}${el.prefix || el.suffix ? ` (written as ${json(`${el.prefix || ''}8${el.suffix || ''}`)})` : ''}`,
  `   Its orders as graph data: "poll:${el.id}"`,
] : el.kind === 'rating' ? [
  `   Rating: ${json(el.question || '')}, from ${el.min ?? 1} to ${el.max ?? 5}${el.lowLabel || el.highLabel ? ` (low: ${json(el.lowLabel || '')}, high: ${json(el.highLabel || '')})` : ''}${el.showResults === 'closed' ? ', answers shown after voting closes' : ''}`,
  `   Its answers as graph data: "poll:${el.id}"`,
] : el.kind === 'words' ? [
  `   Word cloud: ${json(el.question || '')}, up to ${el.maxAnswers ?? 3} words from each person${el.moderate === false ? '' : ', each approved by the presenter before it shows'}${el.showResults === 'closed' ? ', words shown after voting closes' : ''}`,
  `   Its words as graph data: "poll:${el.id}"`,
] : el.kind === 'number' ? [
  `   Number ${typeof el.answer === 'number' ? 'quiz' : 'poll'}: ${json(el.question || '')}, from ${el.min ?? 0} to ${el.max ?? 100}${el.prefix || el.suffix ? ` (written as ${json(`${el.prefix || ''}8${el.suffix || ''}`)})` : ''}${typeof el.answer === 'number' ? `, answer ${el.answer}` : ''}${el.showResults === 'closed' ? ', answers shown after voting closes' : ''}`,
  `   Its answers as graph data: "poll:${el.id}" (and "poll:${el.id}:bins")`,
] : [
  `   ${el.goTo?.some(Boolean) ? 'Choice of slide' : el.correct?.length ? 'Quiz' : 'Poll'}: ${json(el.question || '')}${el.multiple ? ', several answers allowed' : ''}${el.showResults === 'closed' ? ', votes shown after voting closes' : ''}`,
  ...(el.options || []).slice(0, 10).map((o, i) => {
    const to = el.goTo?.[i] && (deck?.slides || []).findIndex(s => s.id === el.goTo[i]) + 1
    return `   ${LETTERS[i]}. ${clip(o, 120)}${el.correct?.includes(i) ? ' (correct)' : ''}${el.goTo?.[i] ? ` → ${to ? `slide ${to}` : 'a deleted slide'}` : ''}`
  }),
])

const readTimeline = el => [`   ${el.startDate} to ${el.endDate}`, ...(el.items || []).slice(0, 15).map(it => `   - ${it.date}: ${json(it.label || '')}${it.description ? ` (${clip(it.description, 80)})` : ''}`)]

// ── Diagrams drawn from parts (circuit, Feynman, logic, free-body) ──

// A diagram from parts: its fields from the spec over its editor's defaults,
// through its model, which drops parts it can't use; the AI is told
const PART_DIAGRAMS = {
  circuit: {
    fields: shared.CIRCUIT_FIELDS, parts: ['vertices', 'edges'], templates: shared.CIRCUIT_TEMPLATES, model: shared.circuitModel, box: shared.circuitBox,
    base: dark => ({ captions: {}, color: ink(dark), symbols: 'us', flow: true, readings: true, stepStart: 1, dimPast: false }),
    lint(m) {
      const notes = []
      const loose = shared.looseEnds(m)
      if (loose.length) notes.push(`Vertices ${loose.join(', ')} connect to only one part, so the circuit isn't closed there.`)
      const status = shared.solveCircuit(m).status
      if (status === 'nosource') notes.push('It has no battery or source, so no current flows.')
      if (status === 'shorted') notes.push('A source is shorted by a wire.')
      if (status === 'conflict') notes.push('Two sources fight over the same voltage or current.')
      return notes
    },
    read: m => [`   ${plural((m.vertices || []).length, 'vertex')}: ${(m.vertices || []).slice(0, 20).map(v => `${v.id} (${v.x}, ${v.y})`).join(', ')}`,
      ...(m.edges || []).slice(0, 25).map(e => `   - \`${e.id}\` ${e.part} ${e.from}→${e.to}${e.value ? ` ${e.value}` : ''}${e.label ? ` ${json(e.label)}` : ''}${e.step ? ` step ${e.step}` : ''}`)],
  },
  feynman: {
    fields: shared.FEYNMAN_FIELDS, parts: ['vertices', 'edges'], templates: shared.FEYNMAN_TEMPLATES, model: shared.feynmanModel, box: shared.feynmanBox,
    base: dark => ({ captions: {}, color: ink(dark), stepStart: 1, dimPast: true }),
    lint: m => shared.flowWarnings(m).map(w => (typeof w === 'string' ? w : w.message || json(w))),
    read: m => [`   ${plural((m.vertices || []).length, 'vertex')}: ${(m.vertices || []).slice(0, 20).map(v => `${v.id} (${v.x}, ${v.y})${v.label ? ` ${json(v.label)}` : ''}`).join(', ')}`,
      ...(m.edges || []).slice(0, 25).map(e => `   - \`${e.id}\` ${e.particle} ${e.from}→${e.to}${e.label ? ` ${json(e.label)}` : ''}${e.bend ? ` bend ${e.bend}` : ''}${e.step ? ` step ${e.step}` : ''}`)],
  },
  logic: {
    fields: shared.LOGIC_FIELDS, parts: ['parts', 'nodes', 'wires'], templates: shared.LOGIC_TEMPLATES, model: shared.logicModel, box: shared.logicBox,
    base: dark => ({ nodes: [], captions: {}, color: ink(dark), symbols: 'us', values: true, table: false, stepStart: 1 }),
    lint(m) {
      const floating = shared.floatingPins(m)
      return floating.length ? [`Pins with no wire: ${floating.join(', ')}.`] : []
    },
    read: m => [...(m.parts || []).slice(0, 25).map(p => `   - \`${p.id}\` ${p.kind} at (${p.x}, ${p.y})${p.label ? ` ${json(p.label)}` : ''}`),
      `   wires: ${(m.wires || []).slice(0, 30).map(w => `${w.from}→${w.to}`).join(', ')}`],
  },
  freebody: {
    fields: shared.FREEBODY_FIELDS, parts: ['forces'], templates: shared.FREEBODY_TEMPLATES, model: shared.freebodyModel, box: shared.freebodyBox,
    base: dark => ({ captions: {}, color: ink(dark), stepStart: 1, dimPast: false }),
    lint: () => [],
    read: m => [`   body ${m.body?.shape} ${json(m.body?.label || '')}${m.body?.mass ? ` mass ${m.body.mass}` : ''}, surface ${m.surface?.kind}${m.surface?.angle ? ` at ${m.surface.angle}°` : ''}, motion ${m.motion}`,
      ...(m.forces || []).slice(0, 20).map(f => `   - \`${f.id}\` ${f.kind} ${json(f.label || '')} ${f.magMode}${f.mag ? ` ${f.mag}` : ''}, ${f.dir?.deg}° from ${f.dir?.from}`)],
  },
}

function templateOf(templates, key, type) {
  const t = templates.find(x => (x.key ?? x.id) === key)
  if (!t) fail(`${type} has no template ${json(key)}. Its templates: ${templates.map(x => x.key ?? x.id).join(', ')}.`)
  return t
}

function makeParts(type, spec, cx, template) {
  const d = PART_DIAGRAMS[type]
  only(spec, 'spec', d.fields)
  const start = template ? { ...d.base(cx.dark), ...templateOf(d.templates, template, type).build() } : d.base(cx.dark)
  if (!template) {
    const missing = d.parts.filter(p => p !== 'nodes' && !Array.isArray(spec[p]))
    if (missing.length) fail(`A ${type} diagram needs ${missing.join(' and ')}, or a template to start from (${d.templates.map(t => t.key).join(', ')}).`)
  }
  const given = plain(spec, 'spec', 60000)
  for (const key of d.parts) if (given[key] !== undefined) list(given[key], key, key === 'forces' ? 40 : 200)
  if (given.color !== undefined) color(given.color, 'color')
  const m = d.model({ ...start, ...given })
  const dropped = d.parts.map(key => [key, (given[key] || []).length - (m[key] || []).length]).filter(([, n]) => n > 0)
  if (dropped.length) {
    fail(`${dropped.map(([key, n]) => `${n} of the ${key}`).join(' and ')} couldn't be used: each needs an id (letters, digits, - or _, unique), a known kind, and ends that name parts that exist. Check them against get_element_guide.`)
  }
  return { fields: pick(m, d.fields), notes: d.lint(m) }
}

// ── Venn, timing, geometry, periodic table, spherical harmonics ──

function makeVenn(spec, cx, template) {
  only(spec, 'spec', [...shared.VENN_FIELDS, 'buildUp'])
  const { buildUp, ...rest } = spec
  const start = template ? shared.vennModel(templateOf(shared.VENN_TEMPLATES, template, 'venn').build()) : {}
  if (!template && !Array.isArray(rest.sets)) fail('A Venn diagram needs sets (1 to 4, each { "id": "A", "label": "A" }) and expr, or a template to start from.')
  const m = shared.vennModel({ ...start, color: ink(cx.dark), stepStart: 1, ...plain(rest, 'spec', 20000) })
  const a = shared.analyzeVenn(m)
  if (a.err) fail(`expr ${json(m.expr)}: ${a.err.message}${Number.isInteger(a.err.at) ? ` (at character ${a.err.at + 1})` : ''}.`)
  ;(a.layers || []).forEach((layer, i) => { if (layer && layer.err) fail(`layers[${i}].expr: ${layer.err.message}.`) })
  if (buildUp !== undefined) {
    oneOf(buildUp, 'buildUp', ['every', 'sides'])
    if (shared.buildUp(m, buildUp) === false) fail(`expr ${json(m.expr)} couldn't be built up step by step.`)
  }
  return { fields: pick(m, shared.VENN_FIELDS), notes: [...(a.warnings || []), ...(a.notes || [])].map(n => (typeof n === 'string' ? n : n.message || json(n))) }
}
const readVenn = el => [`   sets: ${(el.sets || []).map(s => `${s.id} ${json(s.label || s.id)}`).join(', ')}; layout ${el.layout}; expr ${json(el.expr || '')}`,
  ...(el.facts || []).length ? [`   facts: ${el.facts.slice(0, 8).join('; ')}`] : []]

function makeTiming(spec, cx, template) {
  only(spec, 'spec', shared.TIMING_FIELDS)
  const source = spec.source !== undefined ? str(spec.source, 'source', 40000, { min: 1 }) : template ? templateOf(shared.TIMING_TEMPLATES, template, 'timing').source : undefined
  if (!source) fail('A timing diagram needs source: WaveJSON, such as { signal: [ { name: "clk", wave: "p...." } ] }, or a template.')
  const parsed = shared.parseTiming(source)
  if (parsed.error) fail(`source: ${parsed.error}`)
  const steps = (list(spec.steps, 'steps', 60) || []).map((s, i) => {
    object(s, `steps[${i}]`)
    only(s, `steps[${i}]`, ['to', 'caption'])
    return { to: num(s.to, `steps[${i}].to`, 0, 10000), caption: str(s.caption ?? '', `steps[${i}].caption`, 300) }
  })
  const fields = shared.timingModel({
    source, theme: spec.theme === undefined ? (cx.dark ? 'dark' : 'light') : oneOf(spec.theme, 'theme', ['dark', 'light']), steps,
    revealFrom: spec.revealFrom === undefined ? 0 : num(spec.revealFrom, 'revealFrom', 0, 10000),
    cursor: spec.cursor === undefined ? true : bool(spec.cursor, 'cursor'),
    stepStart: spec.stepStart === undefined ? 1 : int(spec.stepStart, 'stepStart', 1, 1000),
  })
  const drawn = shared.drawTiming({ ...fields, id: 'check' })
  if (drawn.error) fail(`source: ${drawn.error}`)
  return pick(fields, shared.TIMING_FIELDS)
}
const readTiming = el => [`   source: ${whole(el.source)}`]

function makeGantt(spec, cx, template) {
  only(spec, 'spec', shared.GANTT_FIELDS)
  const source = spec.source !== undefined ? str(spec.source, 'source', 20000, { min: 1 }) : template ? templateOf(shared.GANTT_TEMPLATES, template, 'gantt').source : undefined
  if (!source) fail('A Gantt chart needs source: Mermaid gantt syntax, such as "section Build\\nDesign :a1, 2027-01-04, 3w\\nTesting :after a1, 2w", or a template.')
  const parsed = shared.parseGantt(source)
  if (parsed.error) fail(`source: ${parsed.error}`)
  const fields = shared.ganttModel({
    source, theme: spec.theme === undefined ? (cx.dark ? 'dark' : 'light') : oneOf(spec.theme, 'theme', ['dark', 'light']),
    labels: spec.labels === undefined ? 'left' : oneOf(spec.labels, 'labels', ['left', 'bar']),
    arrows: spec.arrows === undefined ? true : bool(spec.arrows, 'arrows'),
    reveal: spec.reveal === undefined ? 'none' : oneOf(spec.reveal, 'reveal', ['none', 'task', 'section']),
    stepStart: spec.stepStart === undefined ? 1 : int(spec.stepStart, 'stepStart', 1, 1000),
    dimPast: spec.dimPast === undefined ? false : bool(spec.dimPast, 'dimPast'),
  })
  return pick(fields, shared.GANTT_FIELDS)
}
// A bar, line, waterfall or pie chart: kind picks which; the rest of the spec as the editor's
function makeChart(spec, cx, template) {
  only(spec, 'spec', shared.CHART_FIELDS)
  const t = template ? templateOf(shared.CHART_TEMPLATES, template, 'chart') : null
  const kind = spec.kind !== undefined ? oneOf(spec.kind, 'kind', ['bar', 'line', 'waterfall', 'pie']) : t ? t.kind : 'bar'
  const source = spec.source !== undefined ? str(spec.source, 'source', 20000, { min: 1 }) : t ? t.source : undefined
  if (!source) fail('A chart needs source: a table, its header naming the categories and then each series, such as "title Cost per user\\nformat $0.00\\nPlan, Servers, Storage\\nFree, 0.07, 0.01\\nPro, 0.08, 0.02", or a template.')
  const parsed = shared.parseChart(source)
  if (parsed.error) fail(`source: ${parsed.error}`)
  const base = { ...(t?.settings || {}) }
  const fields = shared.chartModel({
    ...base, kind, source,
    theme: spec.theme === undefined ? (cx.dark ? 'dark' : 'light') : oneOf(spec.theme, 'theme', ['dark', 'light']),
    ...(spec.orient !== undefined && { orient: oneOf(spec.orient, 'orient', ['horizontal', 'vertical']) }),
    ...(spec.mode !== undefined && { mode: oneOf(spec.mode, 'mode', ['stacked', 'grouped', 'percent']) }),
    ...(spec.totals !== undefined && { totals: bool(spec.totals, 'totals') }),
    ...(spec.legend !== undefined && { legend: bool(spec.legend, 'legend') }),
    ...(spec.labels !== undefined && { labels: oneOf(spec.labels, 'labels', kind === 'line' ? ['end', 'points', 'none'] : ['percent', 'value', 'none']) }),
    ...(spec.area !== undefined && { area: bool(spec.area, 'area') }),
    ...(spec.donut !== undefined && { donut: bool(spec.donut, 'donut') }),
    reveal: spec.reveal === undefined ? 'none' : oneOf(spec.reveal, 'reveal', kind === 'pie' || kind === 'waterfall' ? ['none', 'item'] : ['none', 'item', 'series']),
    stepStart: spec.stepStart === undefined ? 1 : int(spec.stepStart, 'stepStart', 1, 1000),
    dimPast: spec.dimPast === undefined ? false : bool(spec.dimPast, 'dimPast'),
  })
  const drawn = shared.layoutChart(fields)
  if (drawn.error) fail(`source: ${drawn.error}`)
  return pick(fields, shared.CHART_FIELDS)
}
const readChart = el => [`   ${el.kind === 'pie' || el.kind === 'line' ? el.kind : el.kind === 'waterfall' ? `waterfall, ${el.orient || 'vertical'}` : `bar, ${el.orient || 'horizontal'}, ${el.mode || 'stacked'}`}; source: ${whole(el.source)}`, `   reveal: ${el.reveal || 'none'}${el.reveal && el.reveal !== 'none' ? ` (${shared.chartStepCount(el)} steps)` : ''}`]

// An image viewer's pictures are the presentation's: sent with
// request_upload, or on a slide already
function makeViewer(spec, cx) {
  only(spec, 'spec', shared.VIEWER_FIELDS)
  const own = shared.VIEWER_FIELDS
  for (const key of ['src', 'src2']) {
    const src = spec[key]
    if (src === undefined || (key === 'src2' && src === '')) continue
    str(src, key, 4000, { min: 1 })
    const uploaded = cx.deckId && src.startsWith(`/uploads/${cx.deckId}/`) && /^[\w./-]+$/.test(src) && !src.includes('..')
    if (!uploaded && !cx.pictures?.has(src)) fail(`${key} must be a picture of this presentation: the upload path request_upload's answer gave, or the src of an image on a slide (add_image adds one).`)
  }
  if (!spec.src) fail('src is needed: the picture to zoom into.')
  if (!spec.alt) fail('Give alt: what the picture shows, for people who can\'t see it.')
  if (spec.mode !== undefined) oneOf(spec.mode, 'mode', shared.VIEWER_MODES.map(([id]) => id))
  if (spec.mode && spec.mode !== 'zoom' && !spec.src2) fail(`${spec.mode} compares two pictures: give src2.`)
  if (spec.src2 && !spec.alt2) fail('Give alt2: what the second picture shows.')
  if (spec.direction !== undefined) oneOf(spec.direction, 'direction', ['horizontal', 'vertical'])
  if (spec.stepStart !== undefined) int(spec.stepStart, 'stepStart', 1, 1000)
  if (spec.views !== undefined && (!Array.isArray(spec.views) || spec.views.length > shared.MAX_VIEWS)) fail(`views is a list of up to ${shared.MAX_VIEWS}.`)
  for (const [i, v] of [...(spec.start ? [spec.start] : []), ...(spec.views || [])].entries()) {
    object(v, `view ${i + 1}`)
    only(v, `view ${i + 1}`, ['x', 'y', 'zoom', 'split', 'caption'])
  }
  const fields = shared.viewerModel({ ...spec, mode: spec.mode || (spec.src2 ? 'slider' : 'zoom') })
  const notes = fields.naturalW && fields.naturalH ? [] : ['Without naturalW and naturalH (the picture\'s pixels), stills and the size it is added at may not match its shape.']
  return { fields: pick(fields, own), notes }
}
const readViewer = el => {
  const m = shared.viewerModel(el)
  return [`   ${m.mode}; src: ${json(m.src)}${m.src2 ? `; src2: ${json(m.src2)}` : ''}; alt: ${json(clip(m.alt, 200))}${m.label || m.label2 ? `; labels: ${json([m.label, m.label2])}` : ''}`,
    `   start: ${json(m.start)}; views: ${json(m.views)}`]
}

function makeMusic(spec, cx, template) {
  only(spec, 'spec', shared.MUSIC_FIELDS)
  const source = spec.source !== undefined ? str(spec.source, 'source', 20000, { min: 1 }) : template ? templateOf(shared.MUSIC_TEMPLATES, template, 'music').source : undefined
  if (!source) fail('A score needs source: ABC notation, such as "T:Scale\\nM:4/4\\nL:1/4\\nK:C\\nC D E F | G A B c |]", or a template.')
  const fields = shared.musicModel({
    source, theme: spec.theme === undefined ? (cx.dark ? 'dark' : 'light') : oneOf(spec.theme, 'theme', ['dark', 'light']),
    reveal: spec.reveal === undefined ? 'none' : oneOf(spec.reveal, 'reveal', ['none', 'measure', 'line']),
    stepStart: spec.stepStart === undefined ? 1 : int(spec.stepStart, 'stepStart', 1, 1000),
    dimPast: spec.dimPast === undefined ? false : bool(spec.dimPast, 'dimPast'),
    noteNames: spec.noteNames === undefined ? 'none' : oneOf(spec.noteNames, 'noteNames', ['none', 'letters', 'solfege']),
    player: spec.player === undefined ? true : bool(spec.player, 'player'),
  })
  const problem = shared.musicProblem(fields)
  if (problem) fail(`source: ${problem}`)
  return pick(fields, shared.MUSIC_FIELDS)
}
const readMusic = el => {
  const L = shared.layoutMusic(el)
  const measures = L.error ? 0 : L.systems.reduce((n, sys) => n + sys.measures.length, 0)
  return [`   source: ${whole(el.source)}`, `   ${measures} ${measures === 1 ? 'measure' : 'measures'}${L.error ? '' : ` in ${L.systems.length} ${L.systems.length === 1 ? 'line' : 'lines'}${L.voices.length > 1 ? ` on ${L.voices.length} staves` : ''}`}; reveal: ${el.reveal || 'none'}${el.reveal && el.reveal !== 'none' ? ` (${shared.musicStepCount(el)} steps)` : ''}`]
}

const readGantt = el => [`   source: ${whole(el.source)}`, `   reveal: ${el.reveal || 'none'}${el.reveal && el.reveal !== 'none' ? ` (${shared.ganttStepCount(el)} steps)` : ''}`]

const OPTICS_PART_KINDS = ['lens', 'mirror', 'flatmirror', 'block', 'prism', 'semicircle', 'glasslens', 'interface', 'stop', 'screen']
const OPTICS_SOURCE_KINDS = ['object', 'point', 'beam', 'laser']
function makeOptics(spec, cx, template) {
  only(spec, 'spec', shared.OPTICS_FIELDS)
  const start = template ? shared.opticsFromTemplate(templateOf(shared.OPTICS_TEMPLATES, template, 'raydiagram').key, { dark: cx.dark }) : {}
  const given = plain(spec, 'spec', 40000)
  if (!template && !Array.isArray(given.parts) && !Array.isArray(given.sources)) fail('A ray diagram needs parts (lenses, mirrors, glass) and sources (an object, a beam, a laser or a point source), or a template to start from.')
  ;(given.parts || []).forEach((p, i) => { object(p, `parts[${i}]`); oneOf(p.kind, `parts[${i}].kind`, OPTICS_PART_KINDS) })
  ;(given.sources || []).forEach((s, i) => { object(s, `sources[${i}]`); oneOf(s.kind, `sources[${i}].kind`, OPTICS_SOURCE_KINDS) })
  const m = shared.opticsModel({ color: ink(cx.dark), ...start, ...given })
  if (!m.parts.length && !m.sources.length) fail('The diagram has nothing in it: give it parts and sources.')
  const fields = pick(m, shared.OPTICS_FIELDS)
  const notes = shared.opticsReadout({ ...fields, type: 'raydiagram' }).map(r => `${r.title}: ${r.lines.join(' ')}`)
  return { fields, notes }
}
const readOptics = el => {
  const parts = (el.parts || []).map(p => `${p.id} ${p.kind}${p.kind === 'lens' ? ` f=${p.f}` : p.kind === 'mirror' ? ` R=${p.R}` : p.glass ? ` ${p.glass}` : ''} at x=${p.x}`)
  const sources = (el.sources || []).map(s => `${s.id} ${s.kind} at (${s.x}, ${s.y || 0})${s.kind === 'object' ? ` h=${s.h}` : ''}`)
  const what = shared.opticsReadout({ ...el, type: 'raydiagram' }).map(r => `${r.title}: ${r.lines.join(' ')}`)
  return [`   parts: ${parts.join('; ') || 'none'}`, `   light: ${sources.join('; ') || 'none'}`, ...what.slice(0, 3).map(l => `   ${clip(l, 200)}`)]
}

const NN_VIEWS = ['blocks', 'tensors', 'neurons', 'table'], NN_FLOWS = ['down', 'up', 'right']
const nnShape = s => (!s ? '?' : s.t === 'ids' ? `${s.d[0]} tokens` : s.d.join('×'))
function makeNeuralNet(spec, cx, template) {
  only(spec, 'spec', shared.NEURALNET_FIELDS)
  const start = template ? shared.neuralNetFromTemplate(templateOf(shared.NEURALNET_TEMPLATES, template, 'neuralnet').key, { dark: cx.dark }) : {}
  const given = plain(spec, 'spec', 40000)
  if (!template && typeof given.spec !== 'string') fail('A neural network needs spec.spec: its layers as text, one a line ("input 1x28x28\\nconv 32 k3\\nrelu\\n…"), or a template to start from.')
  if (given.view !== undefined) oneOf(given.view, 'view', NN_VIEWS)
  if (given.flow !== undefined) oneOf(given.flow, 'flow', NN_FLOWS)
  if (given.steps !== undefined && !Array.isArray(given.steps)) fail('steps must be a list, such as [{ "build": true }, { "zoom": "Conv 5×5, 6" }].')
  const m = shared.neuralNetModel({ theme: cx.dark ? 'dark' : 'light', ...start, ...given })
  const { M } = shared.neuralNetAnalysis(m)
  if (!M.nodes.length) fail('The spec has no layers. Start it with an input: input 3x224x224, input 784 or input 128 tokens.')
  if (M.errors.length) fail(`The spec has ${plural(M.errors.length, 'problem')}: ${M.errors.slice(0, 6).map(e => `line ${e.line}: ${e.msg}`).join('; ')}.`)
  for (const p of [m.zoom, ...m.steps.filter(s => s.zoom).map(s => s.zoom)]) {
    if (p && !shared.neuralNetPathOk(m, p)) fail(`The path ${json(p)} doesn't lead anywhere in this network. A path is names joined by " › ": a layer's label (or @name, with #2 for the second of a label), then a tensor (Input, Output, Filters, Bias, …), then "channel N", then a unit's index, as "(3, 14, 9)".`)
  }
  const n = shared.neuralNetStepCount(m)
  return { fields: pick(m, shared.NEURALNET_FIELDS), notes: [`${M.total.toLocaleString('en-US')} parameters in ${plural(M.nodes.length, 'layer')}; ${M.nodes.filter(x => x.type === 'input').map(x => nnShape(x.out)).join(', ')} in, ${nnShape(M.output)} out${n ? `; ${plural(n, 'slide step')}` : ''}.`] }
}
const readNeuralNet = el => {
  const { M } = shared.neuralNetAnalysis(el)
  return [`   spec: ${json(clip(el.spec, 400))}`, `   view: ${el.view || 'blocks'}; ${M.errors.length ? plural(M.errors.length, 'problem') : `${M.total.toLocaleString('en-US')} parameters`}${el.zoom ? `; zoomed to ${json(el.zoom)}` : ''}${(el.steps || []).length ? `; ${plural(shared.neuralNetStepCount(el), 'slide step')}` : ''}`]
}

function makeGeometry(spec, cx, template, size) {
  only(spec, 'spec', shared.GEOMETRY_FIELDS)
  const W = size.w, H = size.h
  const start = template ? shared.geometryFromTemplate(templateOf(shared.GEOMETRY_TEMPLATES, template, 'geometry').key, { dark: cx.dark, W, H }) : null
  const script = spec.script !== undefined ? str(spec.script, 'script', 20000, { min: 1 }) : start?.script
  if (!script) fail('A geometry construction needs script: one object a line, such as "A = Point(0, 0)", or a template.')
  const parsed = shared.GEO.parse(script)
  if (parsed.errors.length) fail(`script: ${parsed.errors.slice(0, 5).map(e => `line ${e.line}: ${e.msg}`).join('; ')}.`)
  if (!parsed.objs.length) fail('script has no objects.')
  if (parsed.objs.length > 400) fail('script can have up to 400 objects.')
  const vals = shared.GEO.compute(parsed.objs)
  const fields = {
    script: shared.GEO.serialize(parsed.objs),
    view: spec.script !== undefined || !start ? shared.fitView(parsed.objs, vals, W, H) : start.view,
    theme: cx.dark ? 'dark' : 'light', axes: false, grid: false, steps: shared.stepsPerLine(parsed.objs, null), start: null, tidy: false, captions: true, stepStart: 1,
  }
  if (spec.view !== undefined) {
    object(spec.view, 'view')
    only(spec.view, 'view', ['x', 'y', 'w'])
    fields.view = { x: num(spec.view.x ?? 0, 'view.x', -1e6, 1e6), y: num(spec.view.y ?? 0, 'view.y', -1e6, 1e6), w: num(spec.view.w ?? 12, 'view.w', 1e-3, 1e6) }
  }
  if (spec.theme !== undefined) fields.theme = oneOf(spec.theme, 'theme', ['dark', 'light'])
  for (const key of ['axes', 'grid', 'tidy', 'captions']) if (spec[key] !== undefined) fields[key] = bool(spec[key], key)
  if (spec.start !== undefined) fields.start = spec.start === null ? null : int(spec.start, 'start', 0, 400)
  if (spec.stepStart !== undefined) fields.stepStart = int(spec.stepStart, 'stepStart', 1, 1000)
  if (spec.steps !== undefined) {
    fields.steps = list(spec.steps, 'steps', 400).map((s, i) => {
      object(s, `steps[${i}]`)
      only(s, `steps[${i}]`, ['to', 'caption'])
      return { to: int(s.to, `steps[${i}].to`, 1, parsed.objs.length), caption: str(s.caption ?? '', `steps[${i}].caption`, 300) }
    })
  } else if (spec.start !== undefined) fields.steps = shared.stepsPerLine(parsed.objs, fields.start)
  const missing = parsed.objs.filter(o => vals[o.name] == null && !o.opts?.hidden).map(o => o.name)
  return { fields, notes: missing.length ? [`These don't exist for the points as placed (such as circles that don't meet): ${missing.join(', ')}.`] : [] }
}
const readGeometry = el => [`   script: ${whole(el.script)}`, `   view: centered on (${el.view?.x}, ${el.view?.y}), ${el.view?.w} wide`]

function makePeriodic(spec, cx) {
  only(spec, 'spec', shared.PERIODIC_FIELDS)
  return pick(shared.PT.normalize({ ...shared.defaultPeriodic(cx.dark), ...plain(spec, 'spec', 20000) }), shared.PERIODIC_FIELDS)
}
const readPeriodic = el => [`   color by ${el.colorBy}, showing ${el.show}${el.highlight ? `, highlight ${json(el.highlight)}` : ''}${el.restingElement ? `, card for ${el.restingElement}` : ''}${(el.steps || []).length ? `, ${plural(el.steps.length, 'step')}` : ''}`]

function makeHarmonics(spec, cx, template) {
  only(spec, 'spec', shared.HARMONICS_FIELDS)
  let start = shared.defaultHarmonics(cx.dark)
  if (template) start = shared.applyHarmonicsTemplate(start, templateOf(shared.HARMONICS_TEMPLATES, template, 'harmonics'))
  const fields = pick(shared.HV.normalize({ ...start, ...plain(spec, 'spec', 20000) }), shared.HARMONICS_FIELDS)
  if (fields.source === 'sum') {
    const parsed = shared.SH.parseExpr(fields.expr || '', fields.form)
    if (parsed.error) fail(`expr ${json(fields.expr || '')}: ${parsed.error}${Number.isInteger(parsed.pos) ? ` (at character ${parsed.pos + 1})` : ''}.`)
  }
  return fields
}
const readHarmonics = el => [`   ${el.source === 'sum' ? `sum ${json(el.expr || '')}` : el.source === 'single' ? `Y(l=${el.l}, m=${el.m}), ${el.form}` : el.source}, view ${el.view}${(el.steps || []).length ? `, ${plural(el.steps.length, 'step')}` : ''}`]

// ── The guides ──

const PART_RULES = {
  circuit: `Vertices are points in centimeters, y up: { "id": "a", "x": 0, "y": 0 }, with optional kind (auto, none, dot, terminal), ground (down, left, up, right), label (TeX) and step. Edges are parts between two vertices: { "id": "e1", "from": "a", "to": "b", "part": "resistor", "value": "4.7k", "label": "R_1" }. part is one of: ${Object.keys(shared.CIRCUIT_PARTS).join(', ')}. value is a number with an SI prefix ("100", "4.7k", "10u"); batteries and sources run from − (from) to + (to), diodes from anode to cathode. A switch takes closed (true or false) and flipAt (a step); current and voltage put TeX annotations on a part. Keep parts on a grid of whole centimeters, wires along x or y. Settings: symbols (us or iec), flow (current arrows), readings (meter values).`,
  feynman: `Vertices are points in centimeters, y up: { "id": "v1", "x": 0, "y": 0, "label": "e^-" }, with optional kind (auto, none, dot, blob, crossed, empty, square) and step. External particles end at vertices of their own, labeled. Edges join two vertices: { "id": "e1", "from": "v1", "to": "v2", "particle": "fermion" }; particle is one of: ${Object.keys(shared.FEYNMAN_TYPES).join(', ')}. bend (−1.6 to 1.6; 1 is a semicircle) curves a line; label and momentum annotate it (TeX); from = to makes a loop. Time runs left to right. dimPast dims earlier steps.`,
  logic: `Parts: { "id": "g1", "kind": "and", "x": 3, "y": 0 }, in centimeters, y up; kind is one of: ${Object.keys(shared.LOGIC_PARTS).join(', ')}. Gates (and, or, nand, nor, xor, xnor) take inputs (2 to 4); input parts take value (0 or 1) and flips (the steps they toggle at); outputs take a label. Wires join pins: { "id": "w1", "from": "A.out", "to": "g1.in1" }. Gates have pins in1…inN on their left and out on their right; inputs and clocks have out; outputs have in; dff has d, clk, q, qn. nodes are junctions ({ "id": "n1", "x": 2, "y": 0 }) a wire can end at. table: true shows the truth table beside it; values shows signals.`,
  freebody: `body: { "shape": "box" (or ball, dot), "w": 1.6, "h": 1, "label": "m", "mass": "5" }. surface: { "kind": "floor" (none, floor, incline, wall, ceiling), "angle": 0 (−60 to 60, for an incline) }. motion: rest, slide or free. forces (up to 40): { "id": "f1", "kind": "weight", "label": "mg", "magMode": "mass", "dir": { "from": "level", "deg": -90 } }; kind is one of: ${Object.keys(shared.FORCE_KINDS).join(', ')}. magMode: given (with mag, in newtons), solve (worked out so the forces balance, or give the motion), mass (weight only, from body.mass) or mu (friction only, with mu). dir.from is level (degrees from horizontal) or surface (degrees from the surface). forceScale is newtons per centimeter; values shows magnitudes; net: { "show": true } draws the net force.`,
}

const GUIDES = {
  graph: {
    label: 'Graph', about: '2D and 3D graphs of functions, curves, regions, points, sliders, vector fields, ODEs and data, like Desmos. Lines can appear at steps.',
    make: makeGraph, size: () => ({ w: 560, h: 400 }), fit: { cap: 1, fw: 0.92, fh: 0.85 }, read: readGraph,
    text: `spec: { "expressions": [lines], and optional view, xLabel, yLabel, xScale, yScale, dims, grid, axes, axisNumbers, equalScale, showSliders, theme, background, camera, spin }.

Each line is { "text": "…" } with optional color, step (the slide step it appears at), style (solid, dashed, dotted), width, fill ("hatched" for a region: diagonal lines that read in grayscale), label, hidden. Line kinds, by example:
- explicit: "y = x^2 - 2", "x = sin y"; function: "f(x) = e^(-x^2)"
- implicit: "x^2 + y^2 = 9"; region: "y < 0.5x + 1", "1 < x^2 + y^2 < 4"
- polar: "r = 2 + 2cos θ"; parametric: "(3cos t, 2sin t)" with min and max for t
- point: "(2, 3)" (label, showCoords); "(p, q)" with sliders p and q is draggable
- slider: "a = 2" with { "slider": { "min": -5, "max": 5, "step": 0.1 } }; derived value: "c = 2a"
- piecewise: "y = {x < 0: -x, x^2}"; restricted: "y = √x {0 < x < 4}"
- vector field: "F(x, y) = (-y, x)"; system: "(x', y') = (y, -sin x - 0.3y)"; slope field: "dy/dx = x - y" with a solution "y(0) = 1"; trajectory: "(x, y)(0) = (1, 0)"
- data: { "data": { "dataset": "planets", "x": "period", "y": "mass", "mark": "points" } }, with optional colorBy, sizeBy, label, xErr, yErr (columns), from list_datasets
- a poll's answers, drawn as they come in during Live Present (made-up ones in the editor; presented otherwise, the graph says where they show): the dataset is "poll:" and the poll element's id. A number poll: "poll:ID" has a row an answer, with columns answer, at_least and at_most (how many answered that or higher, or lower), so { "dataset": "poll:ID", "x": "at_least", "y": "answer", "mark": "line" } sorts them into a demand curve; "poll:ID:bins" is its histogram: { "dataset": "poll:ID:bins", "x": "from", "x2": "to", "y": "count", "mark": "bars" }. A choice poll: "poll:ID" has option (1, 2, …), label, votes and share (percent). A rating: "poll:ID" has value, count and share. A word cloud: "poll:ID" has rank (1 for the commonest), word and count: { "x": "rank", "y": "count", "label": "word", "mark": "bars" }. A market: "poll:ID" has quantity, bid (highest first), ask (lowest first), and once revealed value and cost
Variables are ${RESERVED_2D}; any other name needs a slider or value line. Implicit multiplication (2x), sin^2 x, |x|, a_1, π and √ work.
Functions: sin cos tan sec csc cot arcsin arccos arctan sinh cosh tanh sqrt cbrt exp ln log abs floor ceil round sign min max mod, and for probability erf, erfc, normcdf(x) or normcdf(x, μ, σ), normpdf (the same), gamma, lgamma (log Γ), beta(a, b) and nCr(n, k) (through Γ between whole numbers). Written out with parentheses, beta(…) and gamma(…) are B and Γ; β and γ are sliders. A Beta density: "y = x^(a-1)(1-x)^(b-1)/beta(a, b)"; a normal tail: "0 <= y <= normpdf(x) {x >= z}" with fill "hatched".

3D ("dims": 3, variables ${RESERVED_3D}): surface "z = sin x cos y", implicit "x^2 + y^2 + z^2 = 36", parametric surface "((6+2cos v)cos u, (6+2cos v)sin u, 2sin v)", curve "(5cos t, 5sin t, t/2)", point "(2, 3, 4)", volume "w = sin x + sin y + sin z". camera: { "turn": 35, "tilt": 25 }.

view: { "xMin": -10, "xMax": 10, "yMin": -7, "yMax": 7 } (and zMin, zMax in 3D). xScale/yScale: "log" for log axes (2D). equalScale (default true) keeps circles round; set it false to fit any ranges.

Example: { "op": "add_element", "slide": 3, "type": "graph", "x": 200, "y": 120, "spec": { "expressions": [ { "text": "y = A e^(-kx)" }, { "text": "A = 5", "slider": { "min": 1, "max": 10, "step": 0.5 } }, { "text": "k = 0.5", "slider": { "min": 0.1, "max": 2, "step": 0.1 } } ], "view": { "xMin": 0, "xMax": 10, "yMin": 0, "yMax": 10 }, "equalScale": false, "xLabel": "t (s)", "yLabel": "N" } }`,
  },
  equation: {
    label: 'Equation', about: 'An equation whose parts are labeled and explained, one at a time at steps or on hover, with callouts, braces or a linked sentence.',
    make: makeEquation, size: () => ({ w: shared.EQUATION_SIZE.w, h: shared.EQUATION_SIZE.h }), fit: { cap: 1, fw: 0.95, fh: 0.8 }, read: readEquation,
    text: `spec: { "latex": "…", "terms": [{ "id", "label", "note", "color" }], and optional labelStyle (callout, brace, sentence), sentence, interaction (steps, hover, both), stepStart, showAll, keepTinted, fontSize (default 44), labelSize, textColor }.

latex is KaTeX math; wrap each part to explain as \\term{id}{…}, and give each a term with a short label and a one-line note. Colors come from a palette unless given. With labelStyle "sentence", sentence links phrases to terms: "[what you believe after the data](t1) is …". For a plain equation, a text box with $$…$$ is simpler.

Example: { "op": "add_element", "slide": 2, "type": "equation", "spec": { "latex": "\\\\term{F}{F} = \\\\term{m}{m}\\\\,\\\\term{a}{a}", "terms": [ { "id": "F", "label": "Net force", "note": "In newtons" }, { "id": "m", "label": "Mass", "note": "In kilograms" }, { "id": "a", "label": "Acceleration", "note": "In m/s²" } ] } }`,
  },
  table: {
    label: 'Table', about: 'A table of plain-text cells, with a header row.',
    make: makeTable, size: tableSize, fit: { cap: 1, fw: 0.92, fh: 0.8 }, read: readTable,
    text: `spec: { "data": [["Header 1", "Header 2"], ["a", "b"]], and optional headerRow (default true), fontSize (default 16), textColor, borderColor, borderWidth, headerBgColor, cellBgColor, cellPadding }. Up to 30 rows and 12 columns; cells are plain text (no Markdown or math). Colors default to ones that read on the slide.

Example: { "op": "add_element", "slide": 4, "type": "table", "x": 80, "y": 140, "width": 800, "spec": { "data": [["Planet", "Mass (Earths)"], ["Mars", "0.107"], ["Jupiter", "317.8"]] } }`,
  },
  code: {
    label: 'Code', about: 'A block of code, highlighted for its language.',
    make: makeCode, size: codeSize, fit: { cap: 1, fw: 0.92, fh: 0.85 }, read: readCode,
    text: `spec: { "content": "the code", "language": one of ${CODE_LANGUAGES.join(', ')}, and optional fontSize (8 to 32, default 16), borderRadius }. The highlighting theme is the presentation's own.

Example: { "op": "add_element", "slide": 5, "type": "code", "x": 80, "y": 130, "spec": { "language": "python", "content": "def rc(t, tau):\\n    return 1 - math.exp(-t / tau)" } }`,
  },
  latex: {
    label: 'LaTeX', about: 'A TikZ picture, a LaTeX tabular, or display math, drawn from LaTeX source.',
    make: makeLatex, size: () => ({ w: 500, h: 380 }), fit: { cap: 1, fw: 0.9, fh: 0.85 }, read: readLatex,
    text: `spec: { "content": "LaTeX", and optional textColor (defaults to ink that reads on the slide), fontSize (20 is normal size) }.

What content holds decides how it's drawn: \\begin{tikzpicture}…\\end{tikzpicture} by TikZJax (core TikZ; not pgfplots — use a graph for plots); a tabular by latex.js (booktabs works); anything else as display math by KaTeX. For math in text, a text box with $…$ is simpler. Lines and text with no color of their own are drawn in textColor; on a dark slide, pick light colors (cyan, orange) for the ones you color. fontSize scales the picture (20 is its natural size, 40 twice that). Check a TikZ picture with render_slide.

Example: { "op": "add_element", "slide": 6, "type": "latex", "x": 280, "y": 120, "width": 400, "height": 300, "spec": { "content": "\\\\begin{tikzpicture}\\n\\\\draw[->] (0,0) -- (3,0) node[right] {$x$};\\n\\\\draw[->] (0,0) -- (0,2) node[above] {$y$};\\n\\\\end{tikzpicture}" } }`,
  },
  poll: {
    label: 'Audience poll', about: 'A question the audience answers on their phones during Live Present: picking options (or the next slide), a number, a rating or words (a word cloud); a Q&A of their own questions; or a market game. With correct answers, a quiz.',
    make: makePoll, size: (f, cx) => ({ w: cx.slideW - 160, h: 340 }), fit: { cap: 1, fw: 0.9, fh: 0.7 }, read: readPoll,
    text: `Six kinds. Options to pick from: spec: { "question", "options": [2 to 10 answers], and optional correct (the correct answers' letters, such as ["B"], which makes it a quiz), multiple (voters pick several), showResults ("live", the default, draws votes as they come in; "closed" waits until voting closes), fontSize (default 24), textColor, stepStart (the slide click that closes voting, default 1; a quiz shows its answer at the next click) }.

A number from each person (a guess, an estimate, the most they would pay): spec: { "question", "kind": "number", "min", "max", and optional answer (the right number, which makes it a quiz), prefix and suffix (units, such as "$" or " km"), showResults, fontSize, textColor, stepStart }. The slide draws how the answers spread across min to max, so choose a range that holds the likely ones. A graph can plot a poll's answers (get_element_guide with type graph).

A rating on a scale: spec: { "question", "kind": "rating", and optional min (0 or 1, default 1), max (up to 10, default 5), lowLabel and highLabel (what the ends mean, such as "Not at all" and "Very"), showResults, fontSize, textColor, stepStart }.

A word cloud: spec: { "question", "kind": "words", and optional maxAnswers (words each person can send, 1 to 5, default 3), moderate (default true: the presenter approves each word on a private page before it shows; false shows words as they arrive), showResults, fontSize, textColor, stepStart }.

Choosing the next slide: a choice poll with goTo, a slide number (or null) for each option, such as "goTo": [4, 6]. In Live Present the click after voting closes goes to the winning option's slide; presented otherwise, clicking an option goes to its slide. Add the slides before the poll names them.

A Q&A: spec: { "question" (its title, such as "Questions?"), "kind": "qa", and optional moderate (default true), fontSize, textColor }. With one on any slide, phones can ask and upvote questions all through Live Present, and its slide shows the most upvoted. A presentation uses its first.

A market game (a classroom double auction): spec: { "question" (the market, such as "A basket of strawberries"), "kind": "market", "min" and "max" (the range of values and costs, default 1 to 10), and optional prefix (default "$"), suffix, fontSize, textColor, stepStart }. Each phone is a buyer with a private value or a seller with a private cost and sends a price; the click after closing shows the price the market cleared at over supply and demand, and the next one the true values, costs and equilibrium. For another round, add another.

In Live Present the slide shows a QR code and code for phones, and votes appear on it; leave room for them (about 800×340 under a title). Presented any other way it shows the question and options. Votes are anonymous. One poll a slide takes votes.

Example: { "op": "add_element", "slide": 4, "type": "poll", "x": 80, "y": 140, "width": 800, "height": 340, "spec": { "question": "A frost destroys part of the crop. What happens to the price?", "options": ["It rises", "It falls", "It stays the same"], "correct": ["A"] } }`,
  },
  timeline: {
    label: 'Timeline', about: 'Events along a line of dates or years, alternating above and below it.',
    make: makeTimeline, size: (f, cx) => ({ w: cx.slideW - 80, h: 260 }), fit: { cap: 1, fw: 0.96, fh: 0.6 }, read: readTimeline,
    text: `spec: { "startDate", "endDate", "items": [{ "date", "label", "description", "side" }], and optional tickSpacing (auto, day, month, year, 10year, 100year, 1000year), lineColor, dotColor, textColor, fontSize }. Dates are all ISO dates ("2024-06-01") or all years ("1905", "-300"). Items alternate top and bottom unless side says.

Example: { "op": "add_element", "slide": 2, "type": "timeline", "x": 40, "y": 160, "spec": { "startDate": "1900", "endDate": "1930", "items": [ { "date": "1905", "label": "Special relativity" }, { "date": "1915", "label": "General relativity" }, { "date": "1927", "label": "Copenhagen" } ] } }`,
  },
  html: {
    label: 'HTML embed', about: 'Your own HTML and JavaScript on a slide: an interactive plot or simulation with a library such as JSXGraph, D3, three.js or p5.js.',
    make: makeHtml, size: () => ({ w: 840, h: 400 }), fit: { cap: 1, fw: 0.9, fh: 0.8 }, read: readHtml,
    text: `spec: { "content": "HTML" }, and optional steps and stepStart (below).

The element is a page of its own, the size of its box, that runs its scripts in the editor and when presenting, kept apart from the rest of the presentation: it can't reach the deck or the person's account. Give its root element width: 100%; height: 100%. Its background is transparent, so the slide shows through: pick colors that read on the slide. Load libraries from cdn.jsdelivr.net, cdnjs.cloudflare.com or unpkg.com. Parallax bundles some (${EMBED_LIBRARIES}): linked from jsDelivr at a version it has, they load from Parallax's own copy, so the slide also works offline and in exports. It can read the presentation's datasets with parallax.datasets.query("name", { columns, limit }), which returns a promise (list_datasets says what there is). A script that fails leaves the element blank or half drawn: render_slide shows it and lists what it reported (errors with their line in content, files that didn't load, console.error). For plots of functions, a graph element is simpler and follows the theme.

Steps and showing: the page has parallax.steps, parallax.step and parallax.shown. To build the figure as the presenter clicks, give spec steps (how many of the slide's clicks it takes, up to ${MAX_EMBED_STEPS}) and optionally stepStart (the slide's click its step 1 comes at; 1 if left out), and draw in parallax.onStep((step, from) => …), called at once and whenever the step changes, from 0 (before the first click) to steps. Stepping back to a slide jumps straight to the last step, so draw the state of a step and animate only a change of one. Every slide's embeds load when the deck opens, so start an animation in parallax.onShow(fn), not on load, and pause it in parallax.onHide(fn). In the editor and in render_slide pictures the embed is at its last step, so that state should show the whole figure.

Put the words and numbers a person may want to change (labels, table rows, list items, settings) in a content block instead of the script: <script type="application/json" data-parallax-content>{ "caption": "Parts list", "parts": [{ "item": 1, "description": "Fairing" }] }</script>, read with JSON.parse(document.querySelector('[data-parallax-content]').textContent), and set as textContent. The editor shows that block as a form (lists of records become tables), so the text changes without the code. Optional "$labels": { "key": "Label" } names fields and "$choices": { "key": ["A", "B"] } makes menus. To change an embed that has one, change its JSON and keep the rest of the content as it is.

Example, an interactive JSXGraph plot with two sliders: { "op": "add_element", "slide": 5, "type": "html", "x": 60, "y": 110, "width": 840, "height": 400, "spec": { "content": "<div id=\\"board\\" style=\\"width:100%;height:100%\\"></div>\\n<link rel=\\"stylesheet\\" href=\\"https://cdn.jsdelivr.net/npm/jsxgraph@1.11.1/distrib/jsxgraph.css\\">\\n<script src=\\"https://cdn.jsdelivr.net/npm/jsxgraph@1.11.1/distrib/jsxgraphcore.js\\"></script>\\n<script>\\nconst board = JXG.JSXGraph.initBoard('board', { boundingbox: [-7, 4, 7, -4], axis: true, showCopyright: false, showNavigation: false })\\nconst a = board.create('slider', [[-6, 3.2], [-2, 3.2], [0, 2, 3]], { name: 'a' })\\nconst b = board.create('slider', [[-6, 2.5], [-2, 2.5], [0.2, 1, 3]], { name: 'b' })\\nboard.create('functiongraph', [x => a.Value() * Math.sin(b.Value() * x)], { strokeColor: '#f97316', strokeWidth: 3 })\\n</script>" } }`,
  },
  circuit: {
    label: 'Circuit diagram', about: 'An electric circuit with US or IEC symbols, its currents and meter readings worked out, switches that flip at steps.',
    parts: true, fit: { cap: 1, fw: 0.6, fh: 0.7 }, text: PART_RULES.circuit,
  },
  feynman: {
    label: 'Feynman diagram', about: 'A Feynman diagram, its lines drawn in at steps.',
    parts: true, fit: { cap: 1, fw: 0.6, fh: 0.7 }, text: PART_RULES.feynman,
  },
  logic: {
    label: 'Logic diagram', about: 'Logic gates and flip-flops with their signals worked out, inputs that flip at steps, and a truth table.',
    parts: true, fit: { cap: 1, fw: 0.7, fh: 0.7 }, text: PART_RULES.logic,
  },
  freebody: {
    label: 'Free-body diagram', about: 'A body on a surface with its forces drawn to scale, unknown forces solved, components and angles.',
    parts: true, fit: { cap: 1, fw: 0.6, fh: 0.75 }, text: PART_RULES.freebody,
  },
  venn: {
    label: 'Venn diagram', about: 'Up to four sets with a set expression shaded, built up at steps; region counts, probabilities and members.',
    keepsShape: true, make: makeVenn, templates: shared.VENN_TEMPLATES, size: shared.vennBox, fit: { cap: 1, fw: 0.6, fh: 0.75 }, read: readVenn, fromTemplate: true,
    text: `spec: { "sets": [{ "id": "A", "label": "A", "color" }] (1 to 4; ids are single letters), "expr": "…", and optional layout, universe ({ "show", "label" }), notation ({ "complement": "prime" | "c" | "bar" }), facts, members, regions, buildUp }.

expr shades the regions it names: ∪ (or |, or, \\cup), ∩ (or &, and, \\cap, AB), ∖ (or -, \\setminus), Δ (xor), complement A' (or ¬A, A^c, \\overline{A}), brackets, U for the universe, ∅. One relation draws both sides and says whether it holds: = , ≠, ⊆ (\\subseteq), ⊊. layout: for 2 sets overlap, inside or apart; for 3 classic, row or nested; 4 sets use ellipses. facts give numbers to solve for: "|A ∩ B| = 7", "n(A) = 22", "P(A) = 0.3", "P(A | B) = 1/4"; with regions: { "values": "counts" } (or probability) they show in the regions. members: { "U": "1..12", "A": "2, 4, 6" } places elements. buildUp: "every" builds the shading up a step at a time (or "sides", each side of a relation).

Example: { "op": "add_element", "slide": 3, "type": "venn", "spec": { "sets": [ { "id": "A", "label": "Cats" }, { "id": "B", "label": "Dogs" } ], "expr": "A ∩ B'", "buildUp": "every" } }`,
  },
  timing: {
    label: 'Timing diagram', about: 'Digital waveforms from WaveJSON (WaveDrom), revealed cycle by cycle at steps; also register and bit-field drawings.',
    keepsShape: true, make: makeTiming, templates: shared.TIMING_TEMPLATES, size: shared.timingBox, fit: { cap: 1.6, fw: 0.9, fh: 0.8 }, read: readTiming, fromTemplate: true,
    text: `spec: { "source": "WaveJSON", and optional steps ([{ "to": cycle, "caption" }], revealing up to a cycle each), revealFrom (cycles shown before the first step), cursor, theme }.

source is WaveDrom's WaveJSON (JSON5): { signal: [ { name: "clk", wave: "p......" }, { name: "data", wave: "x.=.=.x", data: ["A", "B"] }, {}, { name: "ready", wave: "0..1..0" } ] }. Wave characters: p/n clock, 0 1 levels, x unknown, z high impedance, = 2-9 data (named in data), . repeat, | gap. Groups: ["name", {…}, {…}]. Also { reg: [ { bits: 8, name: "opcode" } ] } for a register.

Example: { "op": "add_element", "slide": 4, "type": "timing", "spec": { "source": "{ signal: [ { name: 'clk', wave: 'p.....' }, { name: 'req', wave: '01..0.' }, { name: 'ack', wave: '0.1..0' } ] }", "steps": [ { "to": 2, "caption": "Request" }, { "to": 3, "caption": "Acknowledge" } ] } }`,
  },
  gantt: {
    label: 'Gantt chart', about: 'Tasks on a time axis in sections, with milestones, dependency arrows, progress and a today marker, from Mermaid gantt syntax; revealed a task or a section a step.',
    keepsShape: true, make: makeGantt, templates: shared.GANTT_TEMPLATES, size: shared.ganttBox, fit: { cap: 1, fw: 0.9, fh: 0.82 }, read: readGantt, fromTemplate: true,
    text: `spec: { "source": "Mermaid gantt syntax", and optional labels ("left": a column of names, or "bar": names on the bars), arrows (dependency arrows, default true), reveal ("none", "task" or "section": a step each), dimPast, theme }.

source, one item a line: title Text; dateFormat YYYY-MM-DD (the default; also DD/MM/YYYY and the like, or number for plain units); section Name; and tasks, Name : [tags,] [id,] [start,] end. Tags: done, active, crit, milestone. start: a date, "after id [id…]" (an arrow joins them), or left out to follow the task above. end: a date (exclusive, unless inclusiveEndDates), a duration (3d, 2w, 4mo, 1y), or "until id". A trailing 40% shows progress. today 2027-03-15 (or marker 2027-06-01 Label) draws a dashed marker. With dateFormat number, starts and durations are plain numbers counted from 0; units Month labels them and group 12 Year bands them into Year 1, Year 2. A Mermaid block pastes in as it is (its gantt line is skipped).

Example: { "op": "add_element", "slide": 4, "type": "gantt", "spec": { "source": "title Survey plan\\ndateFormat YYYY-MM-DD\\nsection Observing\\nCommissioning :done, comm, 2027-01-04, 6w\\nSurvey :crit, survey, after comm, 20w\\nsection Analysis\\nPipeline :pipe, 2027-02-01, 12w\\nFirst results :milestone, after survey pipe, 0d\\ntoday 2027-03-01", "reveal": "section" } }`,
  },
  chart: {
    label: 'Chart (bar, line, waterfall or pie)', about: 'Categories and their values from a typed table: bars across or up, stacked, side by side or 100%, with totals and a note line each; lines over categories; a waterfall of changes from a start to totals; or a pie or donut of shares. Built up a category, point, slice or series a step.',
    keepsShape: true, make: makeChart, templates: shared.CHART_TEMPLATES, size: shared.chartBox, fit: { cap: 1, fw: 0.9, fh: 0.82 }, read: readChart, fromTemplate: true,
    text: `spec: { "kind": "bar", "line", "waterfall" or "pie", "source": "a table", and optional orient (bar, waterfall: "horizontal" bars across or "vertical" columns), mode (bar, several series: "stacked", "grouped" side by side, or "percent": each bar a whole, its parts as shares), totals (bar: each stack's total at its end, with its note; grouped: each bar's value; waterfall: each change or total; default true), legend (default true, except line), labels (pie: "percent", "value" or "none" inside the slices; line: "end" the last value at each line's end, "points" every value, or "none"), donut (pie: a ring with the total in the middle), area (line: shaded under), reveal ("none", "item": a category, point, bar or slice a step, or "series": a bar chart's series or a line a step), dimPast, theme }.

source: optional settings lines, then a table, comma- or tab-separated, "quoted" where a name has a comma. Settings: title Text; format $0.00 (a prefix, the decimals and a suffix: 0%, 0.0 kg, $#,##0); colors #2B5CFF, #EE2B2B (the series' or slices' colors in order); max 1 (where the value axis ends, at least). The header names the categories' column, then each series. A column called Note, or any column of words, is a line under each category's total. A pie or waterfall chart plots the first column of numbers. In a waterfall the first row is where it starts, each row after it a change (negative: down), and a row whose value is = a total so far. A line chart leaves a gap at an empty cell. Use a graph instead for numeric x data (a dataset's rows, functions).

Example: { "op": "add_element", "slide": 4, "type": "chart", "spec": { "kind": "bar", "source": "title Cost per user, per month\\nformat $0.00\\nPlan, Servers, Storage, Card fees, Note\\nFree, 0.075, 0.005, 0, no revenue\\n\\"Pro, monthly\\", 0.08, 0.02, 0.65, of $10 · 92% margin", "reveal": "item" } }`,
  },
  raydiagram: {
    label: 'Ray diagram', about: 'Geometric optics traced exactly: lenses, mirrors, prisms and glass with an object, a beam, a laser or a point source; the image found and the lens equation worked; rays drawn in at steps.',
    keepsShape: true, make: makeOptics, templates: shared.OPTICS_TEMPLATES, size: shared.opticsBox, fit: { cap: 1, fw: 0.9, fh: 0.8 }, read: readOptics, fromTemplate: true,
    text: `spec: { "parts": [...], "sources": [...], and optional rays, image ({ "show", "label", "step" }), captions ({ "1": "text with $math$" }), convention ("real" or "cartesian"), ambient (1 for air, 1.333 for water), dimPast }. Lengths are cm, y up, the optical axis along y = 0. Most diagrams start best from a template, with spec changing a number or two.

Parts (each { "id", "kind", "x", "y", "rot" (degrees) } and): lens { f (negative: diverging), aperture (half-height), label, look: "symbol" | "shape", marks }; mirror { R (positive: concave; f = R/2), aperture, hole, exact (true: a real sphere, showing aberration), label; rot 0 faces left, 180 faces right }; flatmirror { length }; block { w, h, glass }; prism { size, apex, glass }; semicircle { r, glass }; glasslens { R1, R2, t, d, glass }; interface { glass } (the material fills the side the normal points to); stop { aperture, opening }; screen { aperture }. glass: water, acrylic, crown, flint, diamond, or an index.

Sources: object { x, y, h, label, rays: [{ "kind": "parallel" | "center" | "focal" | "C" | "vertex", "on": true, "step": 1 }], fan, target (the part its textbook rays are drawn for) }; point { x, y, fan }; beam { x, y, angle, width, count, light: null | "white" (splits into colors in glass), step }; laser { x, y, angle, light (nm: 650, 532, 405), step }.

The result says where the image is and works the lens or mirror equation, so check it says what the slide should.

Example: { "op": "add_element", "slide": 3, "type": "raydiagram", "spec": { "parts": [ { "id": "L1", "kind": "lens", "x": 0, "f": 10, "aperture": 4, "label": "L" } ], "sources": [ { "id": "O1", "kind": "object", "x": -25, "h": 3, "rays": [ { "kind": "parallel", "on": true, "step": 1 }, { "kind": "center", "on": true, "step": 2 }, { "kind": "focal", "on": true, "step": 3 } ] } ], "image": { "show": true, "label": "I", "step": 4 } } }`,
  },
  neuralnet: {
    label: 'Neural network', about: 'A deep learning architecture written as text, one layer a line, drawn as blocks, 3D tensors, neurons or a table, with every shape and parameter worked out; clicks zoom into a layer, its tensors and one unit; built up or passed through at steps.',
    keepsShape: false, make: makeNeuralNet, templates: shared.NEURALNET_TEMPLATES, size: shared.neuralNetBox, fit: { cap: 1, fw: 0.9, fh: 0.82 }, read: readNeuralNet, fromTemplate: true,
    text: `spec: { "spec": "the layers, one a line", and optional title (the network's name), view ("blocks", "tensors", "neurons" (fully connected only) or "table"), flow ("down", "up" or "right"; blocks), fold (norms and activations drawn on the layer before; default true), shapes (on the arrows; default true), open ({ "Block name": true }: blocks open at rest), zoom (a path to rest at, below), explore ("all": clicks zoom in while presenting, or "none"), theme ("dark" or "light"), steps, stepStart }.

The spec: shapes leave out the batch and are channels first. A line is a layer, or several between commas; # starts a comment; "Label" names a layer's box. input 3x224x224 | input 784 | input 128 tokens | input 50x300 (a sequence); 784 -> 128 relu -> 10 softmax (a fully connected network on one line); conv 64 k3 s2 p1 (also same, d2, g32, nobias); convT 64 k2 s2; maxpool 2 | avgpool 2 | gap | upsample 2 | flatten; linear 10; bn | ln | gn 32 | dropout 0.1; relu | gelu | silu | sigmoid | tanh | leakyrelu | softmax; @x after a layer names its tensor (a line of only @x names the tensor so far); add @x | concat @x | addnorm @x (Add & Norm); from @x starts a branch beside the main path; block "Name" x6 collapsed … end (repeated blocks must give back the shape they take); column "Decoder" starts a second stack with its own input, and crossattn 8 @enc reads the first; turn sends it back the way it came (a U-Net). Transformers: embed 32000 512 | pos (sinusoidal) or pos learned | attn 8 (masked: add masked) | crossattn 8 @x | ffn 2048 (add gelu for GELU) | patch 16 768 | cls | takecls | meanpool; recurrent: lstm 256 (add bi and last) | gru 128.

steps, in order: { "build": true } (a slide step a layer), { "pass": "forward" } or { "pass": "backward" } (a step a layer), { "open": "Block name" }, { "close": "Block name" }, { "zoom": "path" } ("" zooms back out). A path is names joined by " › ": a layer's label (or @name; "ReLU #2" for the second ReLU), then one of its tensors (Input, Output, Filters, Bias, W_Q, Attention weights, …), then "channel 3", then a unit's index, as "(3, 14, 9)". The values shown zoomed in are illustrative (seeded weights), and labeled so.

The result gives the parameter count and the shapes in and out, so check them against the paper.

Example: { "op": "add_element", "slide": 3, "type": "neuralnet", "spec": { "title": "LeNet-5", "view": "tensors", "flow": "right", "spec": "input 1x32x32 \"Digit\"\nconv 6 k5\nrelu\nmaxpool 2\nconv 16 k5\nrelu\nmaxpool 2\nflatten\nlinear 120\nrelu\nlinear 84\nrelu\nlinear 10 \"Classes\"", "steps": [ { "build": true }, { "zoom": "Conv 5×5, 6 › Output › channel 3" }, { "zoom": "" } ] } }`,
  },
  music: {
    label: 'Music notation', about: 'A melody, scale, chord progression or piano score engraved on staves from ABC notation, with lyrics, chord symbols and dynamics; revealed a measure or a line a step, and played from a button while presenting.',
    keepsShape: true, make: makeMusic, templates: shared.MUSIC_TEMPLATES, size: shared.musicBox, fit: { cap: 1, fw: 0.9, fh: 0.82 }, read: readMusic, fromTemplate: true,
    text: `spec: { "source": "ABC notation", and optional reveal ("none", "measure" or "line": a step each), dimPast, noteNames ("none", "letters" or "solfege": a name under each note), player (a play button while presenting, default true), theme }.

source is ABC notation (2.1). Header, one field a line, K: last: T:Title, C:Composer, M:4/4 (or 3/4, 6/8, C, C|), L:1/8 (a plain note's length), Q:1/4=120 (tempo), K:G (key: G, Bb, F#m, D dor; add bass, alto, tenor or treble-8 for a clef). Then music, each line of music a line of the score: notes C D E F G A B from middle C, c d e an octave up, c' higher, C, lower; ^ sharp, _ flat, = natural; lengths A2 A/ A3/2 A/4, and A>B (dotted, then short); rests z z2, Z a whole measure; chords [CEG]2; ties A-A; slurs (ABc); triplets (3ABc; notes written together without a space are beamed. Bars | || |] |: :| ::, endings [1 … :|[2. "Am7" before a note is a chord symbol; "^text" an annotation. Decorations before a note: .A staccato, !accent! !tenuto! !fermata! !trill! !p! !mf! !f! … , !<(! … !<)! crescendo and !>(! … !>)! diminuendo. w: under a line of music gives its lyrics, a syllable a note (Twin-kle, _ holds, * skips). Voices: V:RH clef=treble then [V:RH] at the start of each of its lines; a treble voice over a bass voice is braced as a grand staff. Grace notes and voice overlays (&) aren't drawn.

Example: { "op": "add_element", "slide": 4, "type": "music", "spec": { "source": "T:C major scale\\nM:4/4\\nL:1/4\\nQ:1/4=96\\nK:C\\nC D E F | G A B c |]", "reveal": "measure", "noteNames": "letters" } }`,
  },
  imageviewer: {
    label: 'Image viewer', about: 'A picture to zoom deep into while presenting, or two to compare under a slider, by fading or side by side, with views flown to at steps.',
    make: makeViewer, size: f => shared.viewerBox(f), fit: { cap: 1, fw: 0.9, fh: 0.78 }, read: readViewer,
    text: `spec: { "src", "alt", "naturalW", "naturalH" (the picture's size in pixels), and to compare, "src2", "alt2", "naturalW2", "naturalH2" }, and optional mode, direction, label, label2, start, views, stepStart, align, maxZoom, controls, minimap, background.

src and src2 are pictures of this presentation: the upload path from request_upload, or the src of an image already on a slide. Send the largest copy there is, so it stays sharp zoomed in.
mode: zoom (one picture), slider (a divider dragged between two in the same place, the default with src2), fade (the second fades in over the first), side (next to each other, zoomed together). direction: horizontal (default) or vertical, for slider and side. label and label2 are short tags on the pictures, such as "Before" and "After".
A view is { "x", "y", "zoom", "split" }: the point of the picture at the middle, as fractions of its width and height from the top left, how far in (1 shows it whole), and where the divider is, or how far the fade has gone (0 shows only the first in a fade; in a slider, 1 does). start is the view it opens at; views, each with an optional caption, are flown to at the slide's clicks from stepStart (default 1).
align: { "x", "y", "scale" } moves the second over the first (fractions of the first, and 1). maxZoom caps the zoom. background fills around the picture (a hex color; transparent by default).

Example: { "op": "add_element", "slide": 3, "type": "imageviewer", "spec": { "src": "/uploads/…/painting.jpg", "alt": "The Arnolfini Portrait", "naturalW": 6000, "naturalH": 8200, "views": [ { "x": 0.5, "y": 0.36, "zoom": 8, "caption": "The mirror shows two more people" }, { "x": 0.5, "y": 0.27, "zoom": 7, "caption": "The signature: Jan van Eyck was here, 1434" } ] } }`,
  },
  geometry: {
    label: 'Geometry construction', about: 'A compass-and-straightedge construction from a script, drawn in at steps; its points can be dragged when presenting.',
    make: makeGeometry, templates: shared.GEOMETRY_TEMPLATES, size: (f, cx) => { const w = Math.min(shared.GEOMETRY_SIZE.w, cx.slideW * 0.9); return { w, h: Math.round(w * shared.GEOMETRY_SIZE.h / shared.GEOMETRY_SIZE.w) } },
    fit: { cap: 1, fw: 0.9, fh: 0.85 }, read: readGeometry, fromTemplate: true, sized: true,
    text: `spec: { "script": "one object a line", and optional view ({ "x", "y", "w" }: the point at the center and the width shown; fitted to the figure if left out), axes, grid, steps, start, tidy, captions, theme }.

Each line is name = Command(args) {options}; args are earlier names or numbers; # starts a comment. Commands: A = Point(1, 2); C = PointOn(c, 0.5); P = Intersect(c, d, 0) (0 or 1); M = Midpoint(A, B); s = Segment(A, B); l = Line(A, B); r = Ray(A, B); c = Circle(A, B) (center, through); k = Circle(A, B, C) (through three); p = Perpendicular(P, l) or Perpendicular(P, A, B); q = Parallel(P, l); m = PerpendicularBisector(A, B); b = AngleBisector(A, B, C); t = Polygon(A, B, C); α = Angle(A, B, C) (vertex B); d = Distance(A, B). Options: construction, hidden, dashed, color=red|blue|green|yellow|purple (named only), label, label=none, label=text. By default each object after the first points is drawn in at a step of its own; tidy hides construction lines at the end.

Example: { "op": "add_element", "slide": 5, "type": "geometry", "spec": { "script": "A = Point(-3, -1)\\nB = Point(3, -1)\\nc1 = Circle(A, B) {construction}\\nc2 = Circle(B, A) {construction}\\nC = Intersect(c1, c2, 0)\\nt = Polygon(A, B, C)", "tidy": true } }`,
  },
  periodic: {
    label: 'Periodic table', about: 'The periodic table, colored by category or a property, with highlights, trend arrows and element cards at steps.',
    make: makePeriodic, size: f => shared.periodicBox(f), fit: { cap: 99, fw: 0.94, fh: 0.92 }, read: readPeriodic,
    text: `spec (all optional): colorBy (category, block, state, en, ie, ea, radius, mp, bp, density, mass, year), show (all, periods-1-4, main-group, periods-1-3, element), highlight ("group:1,2;period:3;block:p;category:Halogen;state:Gas;z:6,O"), arrow (en, ie, ea, radius, metallic: a trend arrow), restingElement (an element's symbol or Z for its card, or null), card (gap, side, none), orbitalView (boxes, shells, clouds, none), tileLabel, labels, legend, steps ([{ "highlight", "pin", "arrow", "colorBy" }], one a step).

Example: { "op": "add_element", "slide": 6, "type": "periodic", "spec": { "colorBy": "en", "arrow": "en", "highlight": "group:17", "restingElement": "F" } }`,
  },
  harmonics: {
    label: 'Spherical harmonics', about: 'Spherical harmonics and orbitals in 3D: lobes, spheres, maps or a table, with sums such as hybrid orbitals.',
    make: makeHarmonics, templates: shared.HARMONICS_TEMPLATES, size: (f, cx) => ({ w: Math.round(cx.slideW * 0.6), h: Math.round(cx.slideH * 0.72) }), fit: { cap: 1, fw: 0.6, fh: 0.72 }, read: readHarmonics, fromTemplate: true,
    text: `spec (all optional): source (single, sum, cap, sky), l (0 to 60) and m (−l to l) for single, form (complex, real), expr for a sum ("(s + p_x + p_y + p_z)/2", "Y(2,1) + Y(2,-1)", orbital names, Y_l^m), part (auto, re, im, abs, abs2), view (lobes, sphere, shape, map, table), motion (none, spin, wave), nodes, axes, label (none, name, formula), steps ([picture fields + caption], each step changing what it names).

Example: { "op": "add_element", "slide": 7, "type": "harmonics", "spec": { "source": "single", "l": 3, "m": 2, "form": "real", "view": "lobes", "nodes": true } }`,
  },
}

// The part diagrams' make, size and read, from PART_DIAGRAMS
for (const [type, d] of Object.entries(PART_DIAGRAMS)) {
  Object.assign(GUIDES[type], {
    templates: d.templates, fromTemplate: true, keepsShape: true,
    make: (spec, cx, template) => makeParts(type, spec, cx, template),
    size: d.box, read: el => d.read(el),
  })
}

// The fields each type keeps on its element, which update_element's spec
// changes
const FIELDS = {
  graph: shared.GRAPH_FIELDS, equation: shared.EQUATION_FIELDS,
  table: ['data', 'headerRow', 'fontSize', 'textColor', 'borderColor', 'borderWidth', 'headerBgColor', 'cellBgColor', 'cellPadding'],
  code: ['content', 'language', 'fontSize', 'borderRadius'], latex: ['content', 'textColor', 'fontSize'], html: ['content', 'steps', 'stepStart'],
  timeline: ['startDate', 'endDate', 'items', 'tickSpacing', 'lineColor', 'dotColor', 'textColor', 'fontSize'],
  poll: POLL_KEYS,
  ...Object.fromEntries(Object.entries(PART_DIAGRAMS).map(([type, d]) => [type, d.fields])),
  venn: shared.VENN_FIELDS, timing: shared.TIMING_FIELDS, gantt: shared.GANTT_FIELDS, chart: shared.CHART_FIELDS, music: shared.MUSIC_FIELDS, imageviewer: shared.VIEWER_FIELDS, raydiagram: shared.OPTICS_FIELDS, neuralnet: shared.NEURALNET_FIELDS, geometry: shared.GEOMETRY_FIELDS, periodic: shared.PERIODIC_FIELDS, harmonics: shared.HARMONICS_FIELDS,
}

const TYPES = Object.keys(GUIDES)

// An element's fields from spec, or a template and spec: { fields, notes }.
// With `element`, the spec changes that element: the fields it gives replace
// the element's, and the rest stay as they are.
function makeSpec(type, spec = {}, cx, { template, size, element = null } = {}) {
  const guide = GUIDES[type]
  object(spec, 'spec')
  if (template !== undefined && !guide.fromTemplate) fail(`${type} has no templates; give its spec.`)
  if (template !== undefined) str(template, 'template', 40, { min: 1 })
  let input = spec
  const kept = {}
  if (element && template === undefined) {
    const own = pick(element, FIELDS[type])
    for (const key of Object.keys(own)) if (spec[key] === undefined) kept[key] = true
    input = { ...own, ...spec }
    // A new script is framed and stepped afresh, unless the spec says how
    if (type === 'geometry' && spec.script !== undefined) {
      if (spec.view === undefined) delete input.view
      if (spec.steps === undefined) delete input.steps
    }
  }
  const out = guide.make(input, cx, template, size, kept)
  return out && out.fields ? { fields: out.fields, notes: out.notes || [] } : { fields: out, notes: [] }
}

// The size an element is drawn at by default: its natural size, scaled to
// fit the slide as its editor does
function defaultSize(type, fields, cx) {
  const guide = GUIDES[type]
  const box = guide.size(fields, cx) || {}
  const w = Number(box.w) > 0 ? box.w : 480, h = Number(box.h) > 0 ? box.h : 320
  const { cap, fw, fh } = guide.fit
  const scale = Math.min(cap, (cx.slideW * fw) / w, (cx.slideH * fh) / h)
  return { w: Math.max(20, Math.round(w * scale)), h: Math.max(20, Math.round(h * scale)), ratio: h / w }
}

// get_element_guide: one type's guide, or what every type is
function guideText(type) {
  if (!type) {
    return ['Elements add_element takes besides text and shape, by type. Read one\'s guide before adding it: get_element_guide with its type.', '',
      ...TYPES.map(t => `- **${t}** (${GUIDES[t].label}): ${GUIDES[t].about}${GUIDES[t].templates ? ` Templates: ${GUIDES[t].templates.map(x => x.key ?? x.id).join(', ')}.` : ''}`),
      '', 'Images, video, molecules and plugins can\'t be added through a link yet: describe them to the person.'].join('\n')
  }
  const guide = GUIDES[type]
  const lines = [`# ${guide.label} (type "${type}")`, '', guide.about, '', 'add_element takes it with type, slide, a position and size (x, y, width, height; it is centered at a size that fits if left out), and spec. update_element changes it with spec: the fields given replace the ones there.', '']
  if (guide.parts) lines.push(`spec: the diagram's fields (${PART_DIAGRAMS[type].fields.join(', ')}). Most diagrams start best from a template ("template": "${guide.templates[0].key}"), with spec changing labels and values; or give the whole diagram.`, '')
  lines.push(guide.text)
  if (guide.templates) lines.push('', `Templates ("template": key, with spec to change it): ${guide.templates.map(t => `${t.key ?? t.id} (${t.name})`).join('; ')}.`)
  if (guide.parts) {
    const t = guide.templates.find(x => x.key !== 'blank') || guide.templates[0]
    lines.push('', `The "${t.key}" template's spec, as an example of the whole form:`, '', '```json', JSON.stringify(pick(t.build(), PART_DIAGRAMS[type].parts)), '```')
  }
  lines.push('', 'Steps: a diagram\'s step n is the slide\'s click n (with stepStart 1), counted with the slide\'s other steps. Check how it came out with render_slide.')
  return lines.join('\n')
}

// get_slide's lines for an element of one of these types, or null
// `deck`, when given, names the slides an element points at by number
function readElement(el, deck) {
  const guide = GUIDES[el.type]
  if (!guide || !guide.read) return null
  try { return guide.read(el, deck) } catch { return null }
}

module.exports = { GUIDES, TYPES, FIELDS, makeSpec, defaultSize, guideText, readElement, CODE_LANGUAGES }
