// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Searching the docs, for the Docs tab's search box: the pages docs/nav.json
// lists, cut into sections at their headings, matched by every word typed.
// A word in a page's title counts most, then in a heading, then in the text.

const fs = require('fs')
const path = require('path')

// Markdown as plain text, for matching and for the snippet
function plain(md) {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^:::.*$/gm, ' ')
    .replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// A page as its sections: { heading (null for the part before the first),
// text }, at ## and ### headings
function sections(md) {
  const out = []
  let current = { heading: null, lines: [] }
  let fence = false
  for (const line of md.split('\n')) {
    if (line.startsWith('```')) fence = !fence
    const m = !fence && line.match(/^#{2,3} (.+)$/)
    if (m) {
      out.push(current)
      current = { heading: m[1].trim(), lines: [] }
    } else if (!/^# /.test(line)) current.lines.push(line)
  }
  out.push(current)
  return out.map(s => ({ heading: s.heading && plain(s.heading), text: plain(s.lines.join('\n')) }))
    .filter(s => s.heading || s.text)
}

// Every listed page's sections, once, as the docs don't change while the
// server runs
function buildIndex(docsDir) {
  const nav = JSON.parse(fs.readFileSync(path.join(docsDir, 'nav.json'), 'utf8'))
  const index = []
  for (const group of nav.groups) {
    for (const { text: title, link } of group.items) {
      const file = path.join(docsDir, `${link}.md`)
      if (!fs.existsSync(file)) continue
      for (const s of sections(fs.readFileSync(file, 'utf8'))) {
        index.push({ link, title, group: group.text, heading: s.heading, text: s.text })
      }
    }
  }
  return index
}

// How often `word` is in `haystack`: at the start of a word in full, inside
// one ("tikz" in "circuitikz") a third as much
const count = (haystack, word) => {
  let n = 0
  for (let i = haystack.indexOf(word); i !== -1; i = haystack.indexOf(word, i + word.length)) {
    n += i === 0 || !/[a-z0-9]/.test(haystack[i - 1]) ? 1 : 1 / 3
  }
  return n
}

// About `size` characters of `text` around the first of `words` in it
function snippet(text, words, size = 160) {
  const lower = text.toLowerCase()
  const at = Math.min(...words.map(w => lower.indexOf(w)).filter(i => i >= 0))
  if (!Number.isFinite(at)) return text.slice(0, size)
  const start = Math.max(0, at - 50)
  const cut = text.slice(start, start + size)
  return `${start > 0 ? '…' : ''}${cut.slice(start > 0 ? cut.indexOf(' ') + 1 : 0)}${start + size < text.length ? '…' : ''}`
}

// The best sections for `query`, at most `limit`: { link, title, group,
// heading, snippet }, with no more than two from one page
function searchDocs(index, query, limit = 20) {
  const words = String(query || '').toLowerCase().split(/\s+/).filter(w => w.length > 0).slice(0, 8)
  if (!words.length) return []
  const scored = []
  for (const s of index) {
    const title = s.title.toLowerCase()
    const heading = (s.heading || '').toLowerCase()
    const text = s.text.toLowerCase()
    let score = 0
    let all = true
    for (const w of words) {
      const t = count(title, w), h = count(heading, w), x = count(text, w)
      if (!t && !h && !x) { all = false; break }
      score += 10 * Math.min(t, 1) + 5 * Math.min(h, 1) + Math.min(x, 5)
    }
    if (!all) continue
    // The whole query as typed, in a title or heading
    const phrase = words.join(' ')
    if (words.length > 1 && (title.includes(phrase) || heading.includes(phrase))) score += 10
    // A title match is the page itself, not a section of it
    if (!s.heading && words.every(w => title.includes(w))) score += 5
    scored.push({ s, score })
  }
  scored.sort((a, b) => b.score - a.score)
  const perPage = {}
  const out = []
  for (const { s } of scored) {
    if ((perPage[s.link] = (perPage[s.link] || 0) + 1) > 2) continue
    out.push({ link: s.link, title: s.title, group: s.group, heading: s.heading, snippet: snippet(s.text, words) })
    if (out.length >= limit) break
  }
  return out
}

module.exports = { buildIndex, searchDocs, sections, plain }
