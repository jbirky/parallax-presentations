// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Translating with the browser's own, on-device translator (Chrome's
// Translator API: https://developer.chrome.com/docs/ai/translator-api), for
// the review table's "Translate with your browser". Plain text and labels
// are translated as they are; a text box's HTML text node by text node, its
// tags, math (data-math-latex) and citations (data-cite) left as they are;
// a little language's source (dsl) is skipped, as its syntax wouldn't
// survive. What it writes are drafts.

// Whether this browser has the Translator API
export const hasBrowserTranslator = () => typeof globalThis !== 'undefined' && 'Translator' in globalThis

// 'available', 'downloadable', 'downloading' or 'unavailable' for a pair
export async function translatorAvailability(sourceLanguage, targetLanguage) {
  if (!hasBrowserTranslator() || !sourceLanguage || !targetLanguage) return 'unavailable'
  try {
    return await globalThis.Translator.availability({ sourceLanguage, targetLanguage })
  } catch {
    return 'unavailable'
  }
}

// A translator for the pair; onProgress(0…1) while its model downloads
export async function createTranslator(sourceLanguage, targetLanguage, onProgress) {
  return globalThis.Translator.create({
    sourceLanguage,
    targetLanguage,
    monitor(m) {
      m.addEventListener('downloadprogress', e => onProgress?.(typeof e.loaded === 'number' ? e.loaded : 0))
    },
  })
}

// Not translated inside a text box: math, citations and code
const KEEP = '[data-math-latex], [data-cite], code, pre'

// A text box's HTML as the pieces to translate: its text nodes, without the
// spaces around them, never math, citations or code. rebuild(translated)
// puts translations of `pieces`, in order, back into the HTML.
export function htmlPieces(html) {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html')
  const walker = doc.createTreeWalker(doc.body, 4 /* NodeFilter.SHOW_TEXT */)
  const nodes = []
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.nodeValue.trim() || n.parentElement?.closest(KEEP)) continue
    const [, lead, core, trail] = /^(\s*)([\s\S]*?)(\s*)$/.exec(n.nodeValue)
    nodes.push({ n, lead, core, trail })
  }
  return {
    pieces: nodes.map(x => x.core),
    rebuild(translated) {
      nodes.forEach((x, i) => { x.n.nodeValue = x.lead + (translated[i] ?? x.core) + x.trail })
      return doc.body.innerHTML
    },
  }
}

// A text box's HTML translated by `translate` (text → Promise<text>), text
// node by text node, each keeping the spaces around it
export async function translateHtml(html, translate) {
  const { pieces, rebuild } = htmlPieces(html)
  const out = []
  for (const piece of pieces) out.push(await translate(piece))
  return rebuild(out)
}

// `segs` translated by `translator` (a Translator): { results: [{ seg,
// text }], skipped, failed: [{ seg, reason }] }. skipped counts little
// languages' sources, left out. onEach(done, total) after each; stops early
// when shouldStop() says so. Nothing is written: applyDrafts
// (translationPack.js) checks and writes the results.
export async function translateSegments(segs, translator, { onEach, shouldStop } = {}) {
  const todo = segs.filter(seg => seg.kind !== 'dsl')
  const results = []
  const failed = []
  const translate = text => translator.translate(text)
  for (let i = 0; i < todo.length; i++) {
    if (shouldStop?.()) break
    const seg = todo[i]
    try {
      results.push({ seg, text: seg.kind === 'html' ? await translateHtml(seg.source, translate) : await translate(seg.source) })
    } catch (err) {
      failed.push({ seg, reason: err?.message || String(err) })
    }
    onEach?.(i + 1, todo.length)
  }
  return { results, skipped: segs.length - todo.length, failed }
}
