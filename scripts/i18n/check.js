#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// Checks the language catalogs (client/src/i18n/locales) against English,
// the source: no key English lacks, the same {placeholders} and <tags> in
// each string, a list where English has a list, the client's LANGUAGES and
// the server's SUPPORTED naming the same codes, and a language marked beta
// exactly when its _review list isn't empty. Prints how much of each
// language is translated; exits 1 on a problem. CI runs it (test.yml):
//   node scripts/i18n/check.js

const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..', '..')
const dir = path.join(root, 'client/src/i18n/locales')
const read = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))

function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj || {})) {
    if (k.startsWith('_')) continue
    const key = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, key, out)
    else out[key] = v
  }
  return out
}
// Every string in a value, a list's items by place
const strings = (key, v, out = {}) => {
  if (typeof v === 'string') out[key] = v
  else if (Array.isArray(v)) v.forEach((x, i) => strings(`${key}.${i}`, x, out))
  return out
}
const marks = s => [...s.matchAll(/\{\w+\}|<\/?\w+>/g)].map(m => m[0]).sort().join(' ')

const problems = []
const en = flatten(read('en.json'))
const enStrings = Object.entries(en).reduce((o, [k, v]) => strings(k, v, o), {})

// The codes, as the client and the server list them
const indexSrc = fs.readFileSync(path.join(root, 'client/src/i18n/index.jsx'), 'utf8')
const languages = [...indexSrc.slice(indexSrc.indexOf('export const LANGUAGES'), indexSrc.indexOf(']', indexSrc.indexOf('export const LANGUAGES'))).matchAll(/\{ code: '(\w+)'[^}]*\}/g)]
  .map(m => ({ code: m[1], beta: /beta: true/.test(m[0]) }))
const { SUPPORTED } = require(path.join(root, 'server/services/locale.js'))
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort()
const codes = languages.map(l => l.code).sort()
if (codes.join() !== files.join()) problems.push(`LANGUAGES (${codes}) and the catalogs (${files}) differ`)
if ([...SUPPORTED].sort().join() !== codes.join()) problems.push(`server SUPPORTED (${SUPPORTED}) and LANGUAGES (${codes}) differ`)

for (const { code, beta } of languages.filter(l => l.code !== 'en')) {
  if (!files.includes(code)) continue
  const raw = read(`${code}.json`)
  const cat = flatten(raw)
  for (const k of Object.keys(cat)) if (!(k in en)) problems.push(`${code}: ${k} isn't in English`)
  for (const [k, v] of Object.entries(cat)) {
    if (!(k in en)) continue
    if (Array.isArray(en[k]) !== Array.isArray(v)) problems.push(`${code}: ${k} should ${Array.isArray(en[k]) ? '' : 'not '}be a list`)
    else if (Array.isArray(v) && v.length !== en[k].length) problems.push(`${code}: ${k} has ${v.length} items, English ${en[k].length}`)
  }
  const ss = Object.entries(cat).reduce((o, [k, v]) => strings(k, v, o), {})
  for (const [k, s] of Object.entries(ss)) {
    if (k in enStrings && marks(s) !== marks(enStrings[k])) problems.push(`${code}: ${k} has ${marks(s) || 'no marks'}, English ${marks(enStrings[k]) || 'none'}`)
  }
  const review = Array.isArray(raw._review) && raw._review.length > 0
  if (review !== beta) problems.push(`${code}: marked ${beta ? '' : 'not '}beta, but its _review list is ${review ? 'not ' : ''}empty`)
  // Out of English's strings that have words (an empty one needs none)
  const words = Object.keys(enStrings).filter(k => enStrings[k] !== '')
  const done = words.filter(k => k in ss && ss[k] !== '').length
  const pct = Math.floor(done / words.length * 100)
  console.log(`${code}: ${pct}% of ${words.length} strings${review ? ', awaiting review' : ''}`)
}

if (problems.length) {
  console.error(problems.map(p => `  ${p}`).join('\n'))
  process.exit(1)
}
console.log('i18n catalogs: ok')
