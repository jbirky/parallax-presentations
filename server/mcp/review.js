// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// check_deck: what an AI reviewing a presentation should look at, found
// without drawing it. Per slide: elements past its edges and text boxes that
// overlap (format.js's warnings, as get_slide gives them), no title, more
// words than people read while listening, text set very small, images with
// no alt text, citations the bibliography doesn't have. For the deck: content
// slides without speaker notes, and the slides' minutes against the talk's
// length. In a translation (lang), the same checks on the deck as it reads
// there, and text boxes, tables and shapes whose translated text likely no
// longer fits.
// render_deck shows what this can't: how the slides look.

const format = require('./format')
const shared = require('./shared')

// More words than this on one slide (titles included) are more than people
// read while listening
const MAX_WORDS = 75
// Text set smaller than this many pixels, on a 960×540 slide, is hard to
// read from the back of a room
const MIN_TEXT_PX = 14
// Slides that need no speaker notes: they say it themselves
const NO_NOTES_LAYOUTS = new Set(['title', 'section-header', 'big-number', 'blank'])

const words = s => (s.match(/\S+/g) || []).length
const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`
const list = numbers => {
  const out = []
  for (const n of numbers) {
    const last = out[out.length - 1]
    if (last && last[1] === n - 1) last[1] = n
    else out.push([n, n])
  }
  return out.map(([a, b]) => (a === b ? `${a}` : b === a + 1 ? `${a}, ${b}` : `${a}–${b}`)).join(', ')
}

// The keys a text box cites ([@key], <sup data-cite="key">)
function citedKeys(html) {
  const keys = []
  for (const [, value] of String(html || '').matchAll(/data-cite="([^"]*)"/g)) {
    for (const key of value.split(/[\s,;]+/)) if (key) keys.push(key)
  }
  return keys
}

// The smallest font size set inline in a text box, in pixels, or null
function smallestPx(html) {
  let least = null
  for (const [, px] of String(html || '').matchAll(/font-size:\s*([\d.]+)px/g)) {
    const n = Number(px)
    if (n > 0 && (least === null || n < least)) least = n
  }
  return least
}

// ── How tall a text box's text is, roughly ──
// For check_deck in a translation: a text box's text is laid out at its
// box's width, line by line, from each character's average width in em (CJK
// a whole em, Latin about half), at its blocks' sizes (headings from the
// deck's text styles, a font-size set inline), 1.25 lines a line and 0.4 em
// between blocks, inside the box's 8 × 12 px padding. Nothing is drawn, so
// it's an estimate; it is compared with the same estimate of the source's
// text, which fits as the author laid it out.

const WIDE = /[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\ufe30-\ufe4f\uff00-\uffef]/
const LINE = 1.25
const GAP = 0.4
const PAD_X = 24
const PAD_Y = 16
const TEXT_BLOCKS = new Set(['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote', 'pre', 'table', 'tbody', 'thead', 'tr', 'td', 'th'])

function emWidth(text) {
  let w = 0
  for (const ch of text) w += WIDE.test(ch) ? 1 : ch === ' ' ? 0.28 : /[A-Z0-9MWmw]/.test(ch) ? 0.62 : 0.5
  return w
}

const pxOf = node => {
  const m = /font-size:\s*([\d.]+)px/.exec(node.attrs?.style || '')
  return m && Number(m[1]) > 0 ? Number(m[1]) : null
}

// A text box's paragraphs: [{ text (lines split by \n), size, indent }]
function paragraphs(html, sizes, base) {
  const out = []
  const visit = (node, size, indent) => {
    let run = ''
    let runSize = size
    const flush = () => {
      if (run.trim()) out.push({ text: run, size: runSize, indent })
      run = ''
      runSize = size
    }
    const inline = (n, s) => {
      if (typeof n === 'string') { run += n.replace(/\s+/g, ' '); return }
      if (n.attrs['data-math-latex'] != null) { run += 'x'.repeat(Math.ceil(n.attrs['data-math-latex'].length * 0.6)); return }
      if (n.attrs['data-cite'] != null) { run += '[1]'; return }
      if (n.tag === 'br') { run += '\n'; return }
      const own = pxOf(n) || s
      if (own > runSize) runSize = own
      for (const c of n.children) inline(c, own)
    }
    for (const child of node.children) {
      if (typeof child !== 'string' && TEXT_BLOCKS.has(child.tag)) {
        flush()
        const h = /^h([1-3])$/.exec(child.tag)
        const bs = pxOf(child) || (h ? sizes[`h${h[1]}Size`] : size)
        visit(child, bs, indent + (child.tag === 'ul' || child.tag === 'ol' ? 1.5 * bs : 0))
      } else inline(child, size)
    }
    flush()
  }
  visit(format.parseHtml(html), base, 0)
  return out
}

// The estimated height of a text box's text, in px, at `width`
function textHeight(html, width, sizes, base) {
  let h = 0
  const paras = paragraphs(html, sizes, base)
  paras.forEach((p, i) => {
    const avail = Math.max(20, width - PAD_X - p.indent)
    const lines = p.text.split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(emWidth(line.trim()) * p.size / avail)), 0)
    h += lines * p.size * LINE + (i < paras.length - 1 ? p.size * GAP : 0)
  })
  return h + PAD_Y
}

// ── Tables and shapes ──
// A table fills its box (width 100%) with columns the browser sizes by their
// text: each at least its longest word, the room past that shared out by how
// much longer each column's longest cell is; each row as tall as its tallest
// cell, wrapped at its column's width, with the cell padding around it. A
// shape's label is one line of SVG text, centered and clipped at its sides.

const words_ = s => String(s).split(/\s+/).filter(Boolean)

// The estimated height of a table's rows, in px, at `width`
function tableHeight(el, width) {
  const rows = Array.isArray(el.data) ? el.data.filter(Array.isArray) : []
  if (!rows.length) return 0
  const fs = Number(el.fontSize) > 0 ? Number(el.fontSize) : 14
  // As the deck draws it (generateHTML.js)
  const pad = Number(el.cellPadding) || 8
  const border = Number(el.borderWidth ?? 1) || 0
  const cols = Math.max(...rows.map(r => r.length))
  const nat = Array(cols).fill(0)
  const min = Array(cols).fill(0)
  rows.forEach(row => row.forEach((cell, c) => {
    const text = String(cell ?? '')
    const lines = text.split('\n')
    nat[c] = Math.max(nat[c], ...lines.map(l => emWidth(l.trim()) * fs + 2 * pad + border))
    min[c] = Math.max(min[c], ...words_(text).map(w => emWidth(w) * fs + 2 * pad + border), 2 * pad + border)
  }))
  const total = Math.max(1, width)
  const sumNat = nat.reduce((a, b) => a + b, 0)
  const sumMin = min.reduce((a, b) => a + b, 0)
  let widths
  if (sumNat <= total) widths = nat.map(w => w * total / Math.max(1, sumNat))
  else if (sumMin >= total) widths = min
  else {
    const spare = total - sumMin
    const extra = nat.map((w, c) => w - min[c])
    const sumExtra = extra.reduce((a, b) => a + b, 0) || 1
    widths = min.map((w, c) => w + spare * extra[c] / sumExtra)
  }
  let h = border
  for (const row of rows) {
    let tallest = 0
    row.forEach((cell, c) => {
      const avail = Math.max(10, widths[c] - 2 * pad - border)
      const lines = String(cell ?? '').split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(emWidth(line.trim()) * fs / avail)), 0)
      tallest = Math.max(tallest, lines * fs * LINE)
    })
    h += tallest + 2 * pad + border
  }
  return h
}

// How wide a shape's label is, in px
const shapeTextWidth = el => emWidth(String(el.text || '').trim()) * (Number(el.fontSize) > 0 ? Number(el.fontSize) : 16)

const plainFix = lang => `Shorten the wording, or give it a bigger box in ${lang} (set_translations with box).`

// A table whose translated cells likely run past the bottom of its box, as
// the source's don't: a line, or null
function tableOverflow(src, el, lang) {
  if (!Array.isArray(el.data) || JSON.stringify(src.data) === JSON.stringify(el.data)) return null
  const capSrc = Math.max(1, Number(src.height) || 0)
  const capNow = Math.max(1, Number(el.height) || 0)
  const hSrc = tableHeight(src, Number(src.width) || 0)
  const hNow = tableHeight(el, Number(el.width) || 0)
  const room = Math.max(capNow, hSrc * (capNow / capSrc))
  const over = Math.round(hNow - room)
  if (over <= Math.max(8, capNow * 0.05)) return null
  const longer = Math.round((hNow / Math.max(1, hSrc) - 1) * 100)
  return `Table \`${el.id}\` in ${lang}: its rows are about ${longer}% taller than the source's as the cells wrap, and would run about ${over} px past the bottom of its box. ${plainFix(lang)}`
}

// A shape whose translated label likely runs past its sides, as the
// source's doesn't: a line, or null
function shapeOverflow(src, el, lang) {
  if (!String(el.text || '').trim() || src.text === el.text) return null
  const width = Math.max(1, Number(el.width) || 0)
  const wSrc = shapeTextWidth(src)
  const wNow = shapeTextWidth(el)
  const over = Math.round(wNow - Math.max(width, wSrc * (width / Math.max(1, Number(src.width) || 0))))
  if (over <= Math.max(8, width * 0.04)) return null
  return `Shape \`${el.id}\` in ${lang}: its label is about ${Math.round(wNow)} px wide, in a shape ${Math.round(width)} px wide, so about ${over} px of it would be cut off at its sides (a shape's label stays on one line). ${plainFix(lang)}`
}

// Text boxes, tables and shapes whose text in a translation likely doesn't
// fit as the source's does: lines, per element id, for its slide's problems
function overflows(source, localized, lang) {
  const sizes = shared.textSizes(source.textStyles)
  const out = new Map()
  const bySlide = new Map((source.slides || []).filter(Boolean).map(s => [String(s.id), s]))
  for (const slide of localized.slides || []) {
    if (!slide) continue
    const was = bySlide.get(String(slide.id))
    if (!was) continue
    const before = new Map((was.elements || []).filter(Boolean).map(el => [String(el.id), el]))
    for (const el of slide.elements || []) {
      if (el && (el.type === 'table' || el.type === 'shape')) {
        const src = before.get(String(el.id))
        const line = src && (el.type === 'table' ? tableOverflow(src, el, lang) : shapeOverflow(src, el, lang))
        if (line) out.set(String(el.id), line)
        continue
      }
      if (!el || el.type !== 'text' || el.layoutPart) continue
      const src = before.get(String(el.id))
      if (!src || src.content === el.content || !format.hasText(el)) continue
      const base = Number(el.fontSize) > 0 ? Number(el.fontSize) : sizes.bodySize
      const capSrc = Math.max(1, Number(src.height) || 0)
      const capNow = Math.max(1, Number(el.height) || 0)
      const hSrc = textHeight(src.content, Number(src.width) || 0, sizes, base)
      const hNow = textHeight(el.content, Number(el.width) || 0, sizes, base)
      const longer = Math.round((hNow / Math.max(1, hSrc) - 1) * 100)
      const fix = `Shorten the wording, or give it a bigger box in ${lang} (set_translations with box).`
      if (el.sizeMode === 'shrink') {
        // Text that shrinks to fit: about as the square root of how much
        // taller it is than its box
        const scale = h => Math.min(1, Math.sqrt(capNow / h))
        const sNow = scale(hNow)
        const sSrc = Math.min(1, Math.sqrt(capSrc / hSrc))
        if (sNow < 0.95 && sNow < sSrc * 0.92) {
          out.set(String(el.id), `\`${el.id}\` in ${lang}: its text is about ${longer}% taller than the source's, so it would shrink to about ${Math.round(sNow * 100)}% of its size${sSrc < 1 ? ` (the source's to about ${Math.round(sSrc * 100)}%)` : ''} to fit${sNow < 0.6 ? ', too small to read well' : ''}. ${fix}`)
        }
      } else {
        // The source fits as laid out, even if the estimate says it's taller
        const room = Math.max(capNow, hSrc * (capNow / capSrc))
        const over = Math.round(hNow - room)
        if (over > Math.max(8, capNow * 0.05)) {
          out.set(String(el.id), `\`${el.id}\` in ${lang}: its text is about ${longer}% taller than the source's, and would run about ${over} px past the bottom of its box. ${fix}`)
        }
      }
    }
  }
  return out
}

// What's wrong with one slide, as lines
function slideProblems(deck, { slide }, known, over = null) {
  const w = Number(deck.slideWidth) || format.SLIDE_W
  const h = Number(deck.slideHeight) || format.SLIDE_H
  const out = [...format.warningsOf(slide, w, h)]
  const els = (slide.elements || []).filter(el => el && !el.layoutPart)
  if (!format.titleOf(slide) && slide.layout !== 'blank' && els.some(el => el.type === 'text' && format.hasText(el))) {
    out.push('It has no title: a title saying what the slide shows helps people follow.')
  }
  const texts = els.filter(el => el.type === 'text' && format.hasText(el))
  const count = texts.reduce((n, el) => n + words(format.textOf(el.content)), 0)
  if (count > MAX_WORDS) out.push(`${count} words: more than people read while listening. Cut it down, or move detail to the speaker notes.`)
  for (const el of texts) {
    const px = smallestPx(el.content)
    if (px !== null && px < MIN_TEXT_PX) out.push(`\`${el.id}\` has text set at ${px} px, too small to read from the back of a room.`)
  }
  for (const el of els) {
    if (el.type === 'imageviewer' && (!String(el.alt || '').trim() || (el.src2 && !String(el.alt2 || '').trim()))) out.push(`Image viewer \`${el.id}\` has a picture with no alt text.`)
    if (el.type === 'image' && !String(el.alt || '').trim()) out.push(`Image \`${el.id}\` has no alt text.`)
  }
  const unknown = [...new Set(texts.flatMap(el => citedKeys(el.content)).filter(key => !known.has(key)))]
  if (unknown.length) out.push(`It cites ${unknown.map(k => `[@${k}]`).join(', ')}, which the bibliography doesn't have: they show as bare keys.`)
  if (over) for (const el of els) if (over.has(String(el.id))) out.push(over.get(String(el.id)))
  return out
}

// The deck's review, as Markdown. With { source, lang }, deck is source as
// it reads in lang (localizeDeck), and text boxes whose translation likely
// doesn't fit are among the problems.
function checkDeck(deck, { source = null, lang = null } = {}) {
  const shown = format.shownSlides(deck)
  if (!shown.length) return 'The presentation has no slides yet.'
  const known = new Set((deck.bibliography || []).map(e => e && e.key).filter(Boolean))
  const over = source && lang ? overflows(source, deck, lang) : null
  const bySlide = shown.map(found => ({ found, problems: slideProblems(deck, found, known, over) })).filter(x => x.problems.length)

  const deckLines = []
  if (source && lang) {
    const c = shared.translationStatus(source, lang)
    const parts = [c.missing && `${c.missing} missing (shown in the source language)`, c.stale && `${c.stale} stale`, c.draft && `${c.draft} draft${c.draft === 1 ? '' : 's'} not yet reviewed`].filter(Boolean)
    if (parts.length) deckLines.push(`In ${lang}, of ${c.total} texts: ${parts.join(', ')}. get_translatable lists them.`)
  }
  const noNotes = shown.filter(({ slide, number }) => number > 1 && !NO_NOTES_LAYOUTS.has(slide.layout) && !format.notesText(slide.notes)).map(s => s.number)
  if (noNotes.length) deckLines.push(`No speaker notes on ${plural(noNotes.length, 'slide')}: ${list(noNotes)}.`)
  const talk = Number(deck.talkMinutes) || 0
  const planned = shown.filter(({ slide }) => Number(slide.minutes) > 0)
  const total = Math.round(planned.reduce((n, { slide }) => n + Number(slide.minutes), 0) * 100) / 100
  if (talk > 0 && !planned.length) {
    deckLines.push(`The talk is planned at ${talk} minutes, but no slide has minutes: set them with update_outline, so Practice Talk can time each slide.`)
  } else if (talk > 0 && Math.abs(total - talk) > Math.max(1, talk * 0.1)) {
    deckLines.push(`The slides' minutes add up to ${total}, against a ${talk}-minute talk: ${total > talk ? 'cut slides or minutes' : 'there is room to spare'}.`)
  }
  if (planned.length && planned.length < shown.length) {
    const without = shown.filter(({ slide }) => !(Number(slide.minutes) > 0)).map(s => s.number)
    deckLines.push(`No minutes on ${plural(without.length, 'slide')}: ${list(without)}.`)
  }

  const count = bySlide.reduce((n, x) => n + x.problems.length, 0) + deckLines.length
  const where = lang && source ? ` in ${lang}` : ''
  const after = lang && source
    ? ` These checks don't look at the slides, and whether translated text fits is an estimate: render_slide with lang shows how they look.`
    : " These checks don't look at the slides: render_deck shows how they look."
  if (!count) return `No problems found on ${plural(shown.length, 'slide')}${where}.${after}`
  const lines = [`${plural(count, 'problem')} found on ${plural(shown.length, 'slide')}${where}.${after}`]
  if (deckLines.length) lines.push('', '## The whole deck', ...deckLines.map(l => `- ${l}`))
  for (const { found, problems } of bySlide) {
    const title = format.titleOf(found.slide)
    lines.push('', `## Slide ${found.number}${title ? `: ${title}` : ''}`, ...problems.map(p => `- ${p}`))
  }
  return lines.join('\n')
}

module.exports = { checkDeck, citedKeys, textHeight, tableHeight, overflows, MAX_WORDS, MIN_TEXT_PX }
