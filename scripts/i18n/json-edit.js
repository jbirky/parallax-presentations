// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Sets values in a JSON file's text without reformatting the rest of it.
// The language catalogs mix layouts (one key per line, and short objects
// on one line), and JSON.stringify would rewrite every line of them.
// scripts/i18n/sync.js writes translations with it.

// The text's values, with where each starts and ends
function parse(text) {
  let i = 0
  const fail = () => { throw new Error(`json-edit: unexpected ${JSON.stringify(text[i])} at ${i}`) }
  const ws = () => { while (i < text.length && /\s/.test(text[i])) i++ }
  const str = () => {
    const s = i++
    while (text[i] !== '"') { if (i >= text.length) fail(); if (text[i] === '\\') i++; i++ }
    i++
    return JSON.parse(text.slice(s, i))
  }
  function value() {
    ws()
    const start = i
    if (text[i] === '{' || text[i] === '[') {
      const isObject = text[i] === '{'
      const close = isObject ? '}' : ']'
      i++
      const members = []
      ws()
      if (text[i] === close) { i++; return { type: isObject ? 'object' : 'array', start, end: i, members } }
      for (;;) {
        ws()
        if (isObject) {
          const keyStart = i
          if (text[i] !== '"') fail()
          const key = str()
          ws()
          if (text[i++] !== ':') fail()
          members.push({ key, keyStart, value: value() })
        } else {
          members.push({ value: value() })
        }
        ws()
        if (text[i] === ',') { i++; continue }
        if (text[i] === close) { i++; return { type: isObject ? 'object' : 'array', start, end: i, members } }
        fail()
      }
    }
    if (text[i] === '"') { str(); return { type: 'string', start, end: i } }
    while (i < text.length && !/[,\]}\s]/.test(text[i])) i++
    if (i === start) fail()
    return { type: 'literal', start, end: i }
  }
  return value()
}

const lineIndent = (text, pos) => {
  const lineStart = text.lastIndexOf('\n', pos - 1) + 1
  return /^[ \t]*/.exec(text.slice(lineStart))[0]
}

// value as JSON, its later lines indented to sit at `indent`
const serialize = (value, indent, multiline) =>
  multiline && value && typeof value === 'object' && !Array.isArray(value)
    ? JSON.stringify(value, null, 2).replace(/\n/g, `\n${indent}`)
    : JSON.stringify(value)

// text with keys (a path) set to value. A key that isn't there is added
// after the first of `after` (sibling keys, nearest first) that is, or at the
// end of its object; missing objects on the way are added too.
function setPath(text, keys, value, after = []) {
  let node = parse(text)
  for (let d = 0; d < keys.length; d++) {
    if (node.type !== 'object') throw new Error(`json-edit: ${keys.slice(0, d).join('.')} isn't an object`)
    const member = node.members.find(m => m.key === keys[d])
    if (member && d === keys.length - 1) {
      const multiline = text.slice(member.value.start, member.value.end).includes('\n')
      const out = serialize(value, lineIndent(text, member.keyStart), multiline)
      return text.slice(0, member.value.start) + out + text.slice(member.value.end)
    }
    if (member) { node = member.value; continue }
    // Add keys[d], holding the rest of the path
    let v = value
    for (let k = keys.length - 1; k > d; k--) v = { [keys[k]]: v }
    const multiline = text.slice(node.start, node.end).includes('\n')
    const entry = indent => `${JSON.stringify(keys[d])}: ${serialize(v, indent, multiline)}`
    if (!node.members.length) {
      const outer = lineIndent(text, node.start)
      const inner = multiline || (v && typeof v === 'object') ? `${outer}  ` : ''
      const body = inner ? `{\n${inner}${entry(inner)}\n${outer}}` : `{ ${entry('')} }`
      return text.slice(0, node.start) + body + text.slice(node.end)
    }
    const indent = lineIndent(text, node.members[0].keyStart)
    const prev = after.length && d === keys.length - 1
      ? after.map(k => node.members.find(m => m.key === k)).find(Boolean)
      : null
    const anchor = prev || node.members[node.members.length - 1]
    const sep = multiline ? `,\n${indent}` : ', '
    return text.slice(0, anchor.value.end) + sep + entry(indent) + text.slice(anchor.value.end)
  }
  return text
}

module.exports = { parse, setPath }
