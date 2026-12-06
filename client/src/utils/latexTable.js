// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// LaTeX tables (tabular and its kin) as HTML tables, with their math drawn by
// KaTeX. latex.js, which drew them before, has no tabular environment (0.12
// says "unknown environment: tabular"), so every table showed an error.
//
// Covers what tables in papers and talks use: column alignment (l c r, p m b
// X), vertical rules (|), \hline, \cline, booktabs' \toprule \midrule
// \bottomrule \cmidrule, \multicolumn, \multirow (its text, in the first
// row), \textbf and friends, escaped characters and inline math. A table or
// center around it is unwrapped, and its \caption shown above or below where
// it was written. Anything else a cell holds is shown as written.

import { libUrl } from './libraries'
import { latinModernFaces } from './latinModern'

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// The argument in braces starting at s[i] (which is '{'): [text, index after]
function braced(s, i) {
  if (s[i] !== '{') return ['', i]
  let depth = 0
  for (let j = i; j < s.length; j++) {
    if (s[j] === '\\') { j++; continue }
    if (s[j] === '{') depth++
    else if (s[j] === '}' && --depth === 0) return [s.slice(i + 1, j), j + 1]
  }
  return [s.slice(i + 1), s.length]
}

const skipSpace = (s, i) => { while (/\s/.test(s[i] || '')) i++; return i }

// Optional [..] or (..) at s[i]: index after it
function skipOptional(s, i, open = '[', close = ']') {
  i = skipSpace(s, i)
  if (s[i] !== open) return i
  const end = s.indexOf(close, i)
  return end < 0 ? i : end + 1
}

// Column spec → [{ align, left, right }] with the count of | before each
// column and after the last
export function parseColumns(spec) {
  const cols = []
  let bars = 0
  for (let i = 0; i < spec.length;) {
    const c = spec[i]
    if (c === '|') { bars++; i++; continue }
    if (c === '*') {
      const [n, a] = braced(spec, skipSpace(spec, i + 1))
      const [inner, b] = braced(spec, skipSpace(spec, a))
      spec = spec.slice(0, i) + inner.repeat(Math.max(0, Math.min(50, parseInt(n, 10) || 0))) + spec.slice(b)
      continue
    }
    if (c === '@' || c === '!' || c === '>' || c === '<') { i = braced(spec, skipSpace(spec, i + 1))[1]; continue }
    const align = { l: 'left', c: 'center', r: 'right', p: 'left', m: 'left', b: 'left', X: 'left', L: 'left', C: 'center', R: 'right', S: 'center' }[c]
    if (align) {
      cols.push({ align, left: bars })
      bars = 0
      i++
      if ('pmb'.includes(c)) i = braced(spec, skipSpace(spec, i))[1]
      continue
    }
    i++
  }
  if (cols.length) cols[cols.length - 1].right = bars
  return cols
}

// Split at a separator that isn't inside braces or math, and isn't escaped
function splitTop(s, isSep) {
  const parts = []
  let depth = 0, math = false, start = 0
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (c === '\\') {
      const n = isSep(s, i, depth, math)
      if (n) { parts.push(s.slice(start, i)); i += n - 1; start = i + 1; continue }
      i++
      continue
    }
    if (c === '{') depth++
    else if (c === '}') depth--
    else if (c === '$') math = !math
    else {
      const n = isSep(s, i, depth, math)
      if (n) { parts.push(s.slice(start, i)); i += n - 1; start = i + 1 }
    }
  }
  parts.push(s.slice(start))
  return parts
}

// Rows end at \\ (and \tabularnewline), with an optional [space] after
function splitRows(body) {
  return splitTop(body, (s, i, depth, math) => {
    if (depth || math) return 0
    if (s.startsWith('\\\\', i)) return skipOptional(s, i + 2) - i
    if (s.startsWith('\\tabularnewline', i)) return 15
    return 0
  })
}

const splitCells = row => splitTop(row, (s, i, depth, math) => !depth && !math && s[i] === '&' ? 1 : 0)

// Rules at the start of a row: { top: 'thin'|'thick'|null, partial: [[a,b,weight]], rest }
function takeRules(row) {
  const rules = []
  let i = 0
  for (;;) {
    i = skipSpace(row, i)
    const m = /^\\(hline|toprule|midrule|bottomrule|cline|cmidrule|specialrule|addlinespace|morecmidrules)\b/.exec(row.slice(i))
    if (!m) break
    i += m[0].length
    const name = m[1]
    if (name === 'addlinespace' || name === 'morecmidrules') { i = skipOptional(row, i); continue }
    if (name === 'cline' || name === 'cmidrule') {
      i = skipOptional(row, i)
      i = skipOptional(row, i, '(', ')')
      const [range, after] = braced(row, skipSpace(row, i))
      i = after
      const [a, b] = range.split('-').map(n => parseInt(n, 10))
      if (a) rules.push({ from: a, to: b || a, weight: name === 'cmidrule' ? 'mid' : 'thin' })
      continue
    }
    if (name === 'specialrule') { for (let k = 0; k < 3; k++) i = braced(row, skipSpace(row, i))[1]; rules.push({ weight: 'thick' }); continue }
    i = skipOptional(row, i)
    rules.push({ weight: { hline: 'thin', midrule: 'mid', toprule: 'thick', bottomrule: 'thick' }[name] })
  }
  return { rules, rest: row.slice(i) }
}

const TEXT_MACROS = {
  textbf: t => `<b>${t}</b>`, bfseries: null, textit: t => `<i>${t}</i>`, emph: t => `<em>${t}</em>`,
  textsl: t => `<i>${t}</i>`, texttt: t => `<code>${t}</code>`, underline: t => `<u>${t}</u>`,
  textsc: t => `<span style="font-variant:small-caps">${t}</span>`, textrm: t => t, textsf: t => `<span style="font-family:sans-serif">${t}</span>`,
  mbox: t => t, makecell: t => t, text: t => t, textnormal: t => t,
}
const SYMBOLS = { '%': '%', '&': '&amp;', '$': '$', '_': '_', '#': '#', '{': '{', '}': '}', ' ': ' ', ',': '&thinsp;', ';': '&ensp;', textbackslash: '\\', ldots: '…', dots: '…', textdegree: '°', pm: '±', times: '×', checkmark: '✓', dag: '†', ddag: '‡', S: '§', P: '¶', copyright: '©', LaTeX: 'LaTeX', TeX: 'TeX', newline: '<br>', linebreak: '<br>', centering: '', raggedright: '', raggedleft: '', small: '', footnotesize: '', scriptsize: '', large: '', Large: '', normalsize: '', quad: '&emsp;', qquad: '&emsp;&emsp;', hfill: '', noindent: '' }

// A cell's text → HTML; math is left for KaTeX, in a span
export function cellHtml(s) {
  let out = ''
  for (let i = 0; i < s.length;) {
    const c = s[i]
    if (c === '$' || s.startsWith('\\(', i)) {
      const display = s.startsWith('$$', i)
      const open = c === '$' ? (display ? 2 : 1) : 2
      const close = c === '$' ? (display ? '$$' : '$') : '\\)'
      let j = i + open
      while (j < s.length && !s.startsWith(close, j)) j += s[j] === '\\' ? 2 : 1
      out += `<span class="tex" data-tex="${esc(s.slice(i + open, j))}"></span>`
      i = j + close.length
      continue
    }
    if (c === '\\') {
      const m = /^\\(?:([A-Za-z]+)\s*|(.))/.exec(s.slice(i))
      if (!m) { out += '\\'; i++; continue }
      const name = m[1] || m[2]
      i += m[0].length
      if (name in TEXT_MACROS) {
        if (s[i] !== '{') continue
        const [arg, after] = braced(s, i)
        out += TEXT_MACROS[name] ? TEXT_MACROS[name](cellHtml(arg)) : cellHtml(arg)
        i = after
        continue
      }
      if (name === 'textcolor' || name === 'color') {
        const [color, a] = braced(s, i)
        if (name === 'color') { i = a; continue }
        const [arg, b] = braced(s, skipSpace(s, a))
        out += `<span style="color:${esc(color.replace(/[^#A-Za-z0-9]/g, ''))}">${cellHtml(arg)}</span>`
        i = b
        continue
      }
      if (name in SYMBOLS) { out += SYMBOLS[name]; continue }
      out += esc(m[0])
      continue
    }
    if (c === '{' || c === '}') { i++; continue }
    if (c === '~') { out += '&nbsp;'; i++; continue }
    if (s.startsWith('---', i)) { out += '—'; i += 3; continue }
    if (s.startsWith('--', i)) { out += '–'; i += 2; continue }
    if (s.startsWith('``', i)) { out += '“'; i += 2; continue }
    if (s.startsWith("''", i)) { out += '”'; i += 2; continue }
    out += esc(c)
    i++
  }
  return out
}

const BORDER = { thin: '1px solid', mid: '1px solid', thick: '1.6px solid' }

// One tabular's spec and body → <table>
function tableHtml(spec, body) {
  const cols = parseColumns(spec)
  const rows = splitRows(body)
  const out = []
  let pending = [] // rules waiting for the row below them
  const lines = []
  for (const raw of rows) {
    const { rules, rest } = takeRules(raw)
    pending.push(...rules)
    if (!rest.trim()) continue
    lines.push({ above: pending, cells: splitCells(rest) })
    pending = []
  }
  const below = pending
  lines.forEach((line, r) => {
    const tds = []
    let col = 1
    for (const raw of line.cells) {
      let text = raw.trim(), span = 1, align = cols[col - 1]?.align || 'left'
      let left = col === 1 ? cols[0]?.left : 0, right = null
      const mc = /^\\multicolumn\s*/.exec(text)
      if (mc) {
        const [n, a] = braced(text, mc[0].length)
        const [cspec, b] = braced(text, skipSpace(text, a))
        const [inner] = braced(text, skipSpace(text, b))
        span = Math.max(1, parseInt(n, 10) || 1)
        const c = parseColumns(cspec)[0]
        if (c) { align = c.align; left = c.left; right = c.right }
        text = inner.trim()
      }
      const mr = /^\\multirow\s*/.exec(text)
      if (mr) {
        let i = skipOptional(text, mr[0].length)
        i = braced(text, skipSpace(text, i))[1]
        i = braced(text, skipSpace(text, i))[1]
        text = braced(text, skipSpace(text, i))[0].trim()
      }
      const last = col + span - 1
      if (right == null) right = cols[last - 1]?.right ?? (cols[last] ? cols[last].left : 0)
      const css = [`text-align:${align}`]
      if (left) css.push(`border-left:${left > 1 ? '3px double' : '1px solid'}`)
      if (right) css.push(`border-right:${right > 1 ? '3px double' : '1px solid'}`)
      for (const rule of line.above) {
        if (!rule.from || (rule.from <= last && rule.to >= col)) css.push(`border-top:${BORDER[rule.weight]}`)
      }
      if (r === lines.length - 1) {
        for (const rule of below) if (!rule.from || (rule.from <= last && rule.to >= col)) css.push(`border-bottom:${BORDER[rule.weight]}`)
      }
      tds.push(`<td${span > 1 ? ` colspan="${span}"` : ''} style="${css.join(';')}">${cellHtml(text)}</td>`)
      col += span
    }
    out.push(`<tr>${tds.join('')}</tr>`)
  })
  return `<table>${out.join('')}</table>`
}

const ENV = /\\begin\{(tabular\*?|tabularx|tabulary|longtable)\}/g

// All of a LaTeX element's content → HTML: its tables, captions and the
// text around them
export function latexTableHtml(content) {
  let s = String(content || '')
  const doc = /\\begin\{document\}([\s\S]*?)(\\end\{document\}|$)/.exec(s)
  if (doc) s = doc[1]
  s = s.replace(/(^|[^\\])%[^\n]*/gm, '$1')
  s = s.replace(/\\(begin|end)\{(table\*?|center|threeparttable)\}(\[[^\]]*\])?/g, '')
  s = s.replace(/\\(label|vspace|hspace)\*?\{[^}]*\}/g, '')
  const parts = []
  let last = 0
  for (let m; (m = ENV.exec(s));) {
    const name = m[1]
    let i = m.index + m[0].length
    if (name === 'tabular*' || name === 'tabularx' || name === 'tabulary') i = braced(s, skipSpace(s, i))[1]
    i = skipOptional(s, i)
    const [spec, afterSpec] = braced(s, skipSpace(s, i))
    const end = s.indexOf(`\\end{${name}}`, afterSpec)
    const stop = end < 0 ? s.length : end
    parts.push(textHtml(s.slice(last, m.index)), tableHtml(spec, s.slice(afterSpec, stop)))
    last = end < 0 ? s.length : end + `\\end{${name}}`.length
    ENV.lastIndex = last
  }
  parts.push(textHtml(s.slice(last)))
  return parts.join('')
}

// Text between tables: captions, and anything else, as paragraphs
function textHtml(s) {
  let out = ''
  const re = /\\caption\*?\s*/g
  let last = 0
  for (let m; (m = re.exec(s));) {
    out += plain(s.slice(last, m.index))
    const i = skipOptional(s, m.index + m[0].length)
    const [cap, after] = braced(s, skipSpace(s, i))
    out += `<div class="caption">${cellHtml(cap.trim())}</div>`
    last = after
    re.lastIndex = after
  }
  return out + plain(s.slice(last))
}

const plain = s => s.trim() ? `<p>${cellHtml(s.trim())}</p>` : ''

// The page a LaTeX table is drawn in, in its element's frame
export function latexTablePage(content, color, scale) {
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="${libUrl('katex', 'dist/katex.min.css')}">
<script src="${libUrl('katex', 'dist/katex.min.js')}"><\/script>
<style>
${latinModernFaces()}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 8px; background: transparent; color: ${color}; width: 100%; height: 100%; overflow: auto; font-family: 'Latin Modern Roman', 'Computer Modern', Georgia, serif; transform: scale(${scale}); transform-origin: top left; }
#out { display: flex; flex-direction: column; align-items: center; gap: 6px; }
table { border-collapse: collapse; color: inherit; border-color: currentColor; }
td { padding: 3px 10px; border-color: currentColor !important; }
.caption, p { margin: 0; text-align: center; }
.katex { font-size: 1.05em; }
</style>
</head><body><div id="out">${latexTableHtml(content)}</div>
<script>document.querySelectorAll('.tex').forEach(function (el) {
  try { katex.render(el.getAttribute('data-tex'), el, { throwOnError: false }) } catch (e) { el.textContent = el.getAttribute('data-tex') }
})<\/script>
</body></html>`
}
