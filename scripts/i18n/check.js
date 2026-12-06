#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Checks the language catalogs (client/src/i18n/locales, and the server's
// emails in server/i18n/locales, the desktop menu's in electron/locales)
// against English,
// the source: no key English lacks, the same {placeholders} and <tags> in
// each string, a list where English has a list, the client's LANGUAGES and
// the server's SUPPORTED naming the same codes, and a language marked beta
// exactly when its _review list isn't empty. Prints how much of each
// language is translated; exits 1 on a problem. CI runs it (test.yml):
//   node scripts/i18n/check.js

const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..', '..')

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

// The codes, as the client and the server list them
const indexSrc = fs.readFileSync(path.join(root, 'client/src/i18n/index.jsx'), 'utf8')
const at = indexSrc.indexOf('export const LANGUAGES')
const languages = [...indexSrc.slice(at, indexSrc.indexOf(']', at)).matchAll(/\{ code: '(\w+)'[^}]*\}/g)]
  .map(m => ({ code: m[1], beta: /beta: true/.test(m[0]) }))
const { SUPPORTED } = require(path.join(root, 'server/services/locale.js'))
const codes = languages.map(l => l.code).sort()
if ([...SUPPORTED].sort().join() !== codes.join()) problems.push(`server SUPPORTED (${SUPPORTED}) and LANGUAGES (${codes}) differ`)

// One set of catalogs: the client's (every language needs one) or the
// server's (emails; a language without one sends English)
function checkCatalogs(name, dir, required) {
  // A language's catalog: <code>.json, or a folder <code>/ of one file per
  // namespace (client), merged; _review is set if any file's is
  const read = f => {
    const code = f.slice(0, -5)
    const folder = path.join(dir, code)
    if (!fs.existsSync(folder)) return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
    const out = {}
    for (const file of fs.readdirSync(folder).filter(x => x.endsWith('.json')).sort()) {
      const raw = JSON.parse(fs.readFileSync(path.join(folder, file), 'utf8'))
      if (Array.isArray(raw._review) && raw._review.length) out._review = [...(out._review || []), `${file}:${raw._review.join(',')}`]
      out[file.slice(0, -5)] = raw
    }
    if (code !== 'en') {
      const enDir = path.join(dir, 'en')
      if (fs.existsSync(enDir)) for (const file of fs.readdirSync(enDir)) if (!fs.existsSync(path.join(folder, file))) problems.push(`${name} ${code}: no ${code}/${file}`)
    }
    return out
  }
  const files = fs.readdirSync(dir).map(f => (f.endsWith('.json') ? f.slice(0, -5) : f)).filter(f => /^[a-z]{2}$/.test(f)).sort()
  for (const f of files) if (!codes.includes(f)) problems.push(`${name}: ${f}.json is not in LANGUAGES`)
  if (required) for (const c of codes) if (!files.includes(c)) problems.push(`${name}: no ${c}.json`)
  const en = flatten(read('en.json'))
  const enStrings = Object.entries(en).reduce((o, [k, v]) => strings(k, v, o), {})
  const words = Object.keys(enStrings).filter(k => enStrings[k] !== '')
  for (const { code, beta } of languages.filter(l => l.code !== 'en' && files.includes(l.code))) {
    const raw = read(`${code}.json`)
    const cat = flatten(raw)
    // Plural forms English lacks (Arabic's zero, two, few, many; one where
    // English has only other) stand beside the key's other form
    const extraForm = k => /\.(zero|one|two|few|many)$/.test(k) && `${k.replace(/\.\w+$/, '')}.other` in en
    for (const k of Object.keys(cat)) if (!(k in en) && !extraForm(k)) problems.push(`${name} ${code}: ${k} isn't in English`)
    for (const [k, v] of Object.entries(cat)) {
      if (!(k in en)) continue
      if (Array.isArray(en[k]) !== Array.isArray(v)) problems.push(`${name} ${code}: ${k} should ${Array.isArray(en[k]) ? '' : 'not '}be a list`)
      else if (Array.isArray(v) && v.length !== en[k].length) problems.push(`${name} ${code}: ${k} has ${v.length} items, English ${en[k].length}`)
    }
    const ss = Object.entries(cat).reduce((o, [k, v]) => strings(k, v, o), {})
    for (const [k, s] of Object.entries(ss)) {
      // A plural form may say its number in words ("one minute"), so {count}
      // (or the viewer's {n}) is optional in every form; other marks must match English's other form
      const plural = /\.(zero|one|two|few|many|other)$/.test(k) && `${k.replace(/\.\w+$/, '')}.other` in enStrings
      const ref = k in enStrings ? enStrings[k] : plural ? enStrings[`${k.replace(/\.\w+$/, '')}.other`] : null
      const bare = m => plural ? m.split(' ').filter(x => x && x !== '{count}' && x !== '{n}').join(' ') : m
      if (ref != null && bare(marks(s)) !== bare(marks(ref))) problems.push(`${name} ${code}: ${k} has ${marks(s) || 'no marks'}, English ${marks(ref) || 'none'}`)
    }
    const review = Array.isArray(raw._review) && raw._review.length > 0
    if (required && review !== beta) problems.push(`${name} ${code}: marked ${beta ? '' : 'not '}beta, but its _review list is ${review ? 'not ' : ''}empty`)
    const done = words.filter(k => k in ss && ss[k] !== '').length
    console.log(`${name} ${code}: ${Math.floor(done / words.length * 100)}% of ${words.length} strings${review ? ', awaiting review' : ''}`)
  }
}
// The deck pages' words are imported by name (client/src/i18n/viewer.js), for
// the server's bundle: every language must be there
const viewerSrc = fs.readFileSync(path.join(root, 'client/src/i18n/viewer.js'), 'utf8')
const viewerFiles = (/const FILES = \{([^}]*)\}/.exec(viewerSrc)?.[1] || '').split(',').map(x => x.trim()).filter(Boolean).sort()
if (viewerFiles.join() !== codes.join()) problems.push(`client/src/i18n/viewer.js FILES (${viewerFiles}) and LANGUAGES (${codes}) differ`)
checkCatalogs('client', path.join(root, 'client/src/i18n/locales'), true)
checkCatalogs('server', path.join(root, 'server/i18n/locales'), false)
// The desktop app's menu (electron/menu.js), in every language
checkCatalogs('electron', path.join(root, 'electron/locales'), true)

// The translated docs
const crypto = require('node:crypto')
const docsDir = path.join(root, 'docs')
const hashOf = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 12)
const navTexts = new Set()
for (const g of JSON.parse(fs.readFileSync(path.join(docsDir, 'nav.json'), 'utf8')).groups || []) {
  navTexts.add(g.text)
  for (const i of g.items || []) navTexts.add(i.text)
}
const stamp = process.argv.includes('--stamp')
for (const { code } of languages.filter(l => l.code !== 'en')) {
  const dir = path.join(docsDir, code)
  if (!fs.existsSync(dir)) continue
  const labelsFile = path.join(dir, 'labels.json')
  if (fs.existsSync(labelsFile)) {
    for (const k of Object.keys(JSON.parse(fs.readFileSync(labelsFile, 'utf8')))) if (!navTexts.has(k)) problems.push(`docs ${code}: labels.json names "${k}", which docs/nav.json doesn't`)
  }
  const pages = fs.readdirSync(dir, { recursive: true }).filter(f => f.endsWith('.md') && f !== 'index.md')
  const stale = []
  for (const rel of pages) {
    const file = path.join(dir, rel)
    const english = path.join(docsDir, rel)
    if (!fs.existsSync(english)) { problems.push(`docs ${code}: ${rel} has no English page`); continue }
    let text = fs.readFileSync(file, 'utf8')
    const m = /^---\n[\s\S]*?^source: ([0-9a-f]{12})$[\s\S]*?^---\n/m.exec(text)
    if (!m || m.index !== 0) {
      if (stamp) { fs.writeFileSync(file, `---\nsource: ${hashOf(english)}\n---\n\n${text}`); continue }
      problems.push(`docs ${code}: ${rel} has no source hash (run with --stamp)`)
    } else if (m[1] !== hashOf(english)) stale.push(rel)
  }
  console.log(`docs ${code}: ${pages.length} pages translated${stale.length ? `; English changed since for ${stale.join(', ')}` : ''}`)
}

if (problems.length) {
  console.error(problems.map(p => `  ${p}`).join('\n'))
  process.exit(1)
}
console.log('i18n catalogs: ok')
