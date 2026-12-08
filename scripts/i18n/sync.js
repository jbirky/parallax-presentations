#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Drafts translations of what's new or changed in English, with the Claude
// API, into every language Parallax lists:
//   - the catalogs (client/src/i18n/locales, server/i18n/locales,
//     electron/locales): keys missing from a language, and keys whose
//     English changed since the last sync
//   - the docs pages docs/nav.json lists: a page added or changed since the
//     last sync goes to every language (docs/<code>/, stamped with the
//     English page's hash, as check.js expects). A language's first page
//     brings its labels.json and its index.md
//   - the site pages marked `translated` (server/services/legal-pages.js):
//     server/content/<name>.<code>.md, when missing or when English changed
// Drafts are machine translations, marked for review the way the catalogs
// already are (_review). scripts/i18n/sources.json holds the hash of each
// English text at the last sync; pages translated before it stay as they
// are until their English changes.
//
//   node scripts/i18n/sync.js             translate what's pending
//   node scripts/i18n/sync.js --dry-run   list what's pending
//   node scripts/i18n/sync.js --init      record today's English as synced
//   --only=de,fr                          some languages only (sources.json
//                                         isn't updated, so the rest stay pending)
//   --if-key                              without an API key, say so and exit 0
//   --all-docs                            also every docs page a language lacks,
//                                         or whose English changed since its translation
//   --parallel=N                          requests at once (6)
//   --pages=guide/billing.md,...          some docs pages only (with --only, for a trial)
//
// The key: ANTHROPIC_API_KEY in the environment, or that line of the repo's
// .env (nothing else in it is read).

const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const { setPath } = require('./json-edit')

const root = path.join(__dirname, '..', '..')
const rel = p => path.relative(root, p)
const SOURCES = path.join(__dirname, 'sources.json')
const MODEL = 'claude-opus-5-5'
const BATCH = 120

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const init = args.includes('--init')
const only = (args.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean)
const allDocs = args.includes('--all-docs')
const pagesOnly = (args.find(a => a.startsWith('--pages=')) || '').slice(8).split(',').filter(Boolean)
const PARALLEL = Number((args.find(a => a.startsWith('--parallel=')) || '').slice(11)) || 6

// The languages, as client/src/i18n/index.jsx lists them
const indexSrc = fs.readFileSync(path.join(root, 'client/src/i18n/index.jsx'), 'utf8')
const at = indexSrc.indexOf('export const LANGUAGES')
const ALL = [...indexSrc.slice(at, indexSrc.indexOf(']', at)).matchAll(/\{ code: '(\w+)'/g)].map(m => m[1]).filter(c => c !== 'en').sort()
const LANGS = only.length ? ALL.filter(c => only.includes(c)) : ALL

const NAMES = { ar: 'Arabic', de: 'German', es: 'Spanish', fr: 'French', ja: 'Japanese', ko: 'Korean', nl: 'Dutch', pt: 'Portuguese', ru: 'Russian', vi: 'Vietnamese', zh: 'Simplified Chinese' }
// Choices already made for a language (keep in step with the catalogs)
const STYLE = {
  es: 'Latin American Spanish (es-419): "agregar" (not "añadir"), "presionar" (not "pulsar"), "Configuración".',
  ja: 'A presentation is always プレゼンテーション, never デッキ.',
  de: 'Address the reader as "du". German nouns keep their capitals inside sentences.',
  zh: 'Simplified Chinese, as used in mainland China.',
  pt: 'Brazilian Portuguese.',
  vi: 'Vietnamese with full diacritics; address the reader politely and neutrally (bạn).',
  ar: 'Modern Standard Arabic. Keep Latin-script names, code and numbers as they are.',
}

const hash = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 12)
const read = f => fs.readFileSync(f, 'utf8')
const readJson = f => JSON.parse(read(f))
const marks = s => [...String(s).matchAll(/\{\w+\}|<\/?\w+>/g)].map(m => m[0]).sort().join(' ')
const markOf = v => (Array.isArray(v) ? v.map(marks).join('|') : marks(v))

// A catalog's leaves (strings and lists), by path; _keys are notes
function leaves(obj, prefix = [], out = []) {
  for (const [k, v] of Object.entries(obj || {})) {
    if (k.startsWith('_')) continue
    if (v && typeof v === 'object' && !Array.isArray(v)) leaves(v, [...prefix, k], out)
    else out.push({ keys: [...prefix, k], value: v })
  }
  return out
}
const getPath = (obj, keys) => keys.reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), obj)

// ---- What there is to translate ----

// Each catalog file in English, with its file in a language
function catalogSets() {
  const sets = []
  const client = path.join(root, 'client/src/i18n/locales')
  for (const f of fs.readdirSync(path.join(client, 'en')).filter(f => f.endsWith('.json')).sort()) {
    sets.push({ id: `client/${f.slice(0, -5)}`, en: path.join(client, 'en', f), file: c => path.join(client, c, f) })
  }
  for (const [id, dir] of [['server', 'server/i18n/locales'], ['electron', 'electron/locales']]) {
    sets.push({ id, en: path.join(root, dir, 'en.json'), file: c => path.join(root, dir, `${c}.json`) })
  }
  return sets
}

const DOCS = path.join(root, 'docs')
const navJson = () => readJson(path.join(DOCS, 'nav.json'))
const docPages = () => navJson().groups.flatMap(g => g.items.map(i => `${i.link}.md`)).filter(p => fs.existsSync(path.join(DOCS, p)) && (!pagesOnly.length || pagesOnly.includes(p)))
const navTexts = () => [...new Set(navJson().groups.flatMap(g => [g.text, ...g.items.map(i => i.text)]))]

const CONTENT = path.join(root, 'server/content')
const contentFiles = () => require(path.join(root, 'server/services/legal-pages')).TRANSLATED_FILES

// Today's English, as sources.json records it
function currentSources() {
  const out = { catalogs: {}, docs: {}, content: {} }
  for (const s of catalogSets()) {
    out.catalogs[s.id] = Object.fromEntries(leaves(readJson(s.en)).map(l => [l.keys.join('.'), hash(JSON.stringify(l.value))]))
  }
  for (const p of docPages()) out.docs[p] = hash(fs.readFileSync(path.join(DOCS, p)))
  for (const f of contentFiles()) out.content[f] = hash(fs.readFileSync(path.join(CONTENT, f)))
  return out
}

function pending(synced) {
  const work = { catalogs: [], docs: [], content: [] }
  for (const s of catalogSets()) {
    const en = readJson(s.en)
    const known = synced.catalogs[s.id] || {}
    const list = leaves(en)
    for (const code of LANGS) {
      const file = s.file(code)
      if (!fs.existsSync(file)) continue // a language without one falls back to English
      const own = readJson(file)
      const todo = list.filter(l => {
        const k = l.keys.join('.')
        if (getPath(own, l.keys) === undefined) return true
        return k in known && known[k] !== hash(JSON.stringify(l.value))
      })
      if (todo.length) work.catalogs.push({ set: s, code, file, todo, en })
    }
  }
  for (const p of docPages()) {
    const h = hash(fs.readFileSync(path.join(DOCS, p)))
    if (synced.docs[p] !== h) { for (const code of LANGS) work.docs.push({ page: p, code, hash: h }); continue }
    if (!allDocs) continue
    // The backlog: a language without the page, or with one made from older English
    for (const code of LANGS) {
      const own = path.join(DOCS, code, p)
      const stamp = fs.existsSync(own) && /^---\nsource: ([0-9a-f]{12})\n/.exec(read(own))?.[1]
      if (stamp !== h) work.docs.push({ page: p, code, hash: h })
    }
  }
  for (const f of contentFiles()) {
    const h = hash(fs.readFileSync(path.join(CONTENT, f)))
    for (const code of LANGS) {
      const own = path.join(CONTENT, f.replace(/\.md$/, `.${code}.md`))
      if (!fs.existsSync(own) || synced.content[f] !== h) work.content.push({ file: f, code, own })
    }
  }
  return work
}

// ---- Claude ----

let client
function apiKey() {
  if (process.env.ANTHROPIC_API_KEY) return process.env.ANTHROPIC_API_KEY
  // This checkout's .env, or, in a git worktree, the main checkout's
  const roots = [root]
  try {
    const common = require('node:child_process').execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: root, encoding: 'utf8' }).trim()
    roots.push(path.dirname(common))
  } catch {}
  for (const dir of roots) {
    const env = path.join(dir, '.env')
    if (!fs.existsSync(env)) continue
    const m = /^ANTHROPIC_API_KEY=["']?([^"'\s]+)["']?\s*$/m.exec(read(env))
    if (m) return m[1]
  }
  return null
}

const RULES = `You translate the user interface and documentation of Parallax, a presentation editor for science and teaching, from English.
- Write as the product itself would in that language: natural, plain, concise, and consistent with the existing translations you are shown.
- Keep exactly as they are: {placeholders}, HTML tags and their attributes, Markdown syntax, URLs and link targets, code, inline code, file names, keyboard keys, LaTeX ($...$) and product names (Parallax, reveal.js, LaTeX, Beamer, Claude, ChatGPT, GitHub, Zotero, Zenodo, DeepL, Google, Stripe, Docker, TikZ, matplotlib).
- Plan names Free, Pro and Team stay in English unless the existing translations translate them.
- Never add explanations, notes or alternatives.`

const styleOf = code => `Translate into ${NAMES[code] || code} (${code}).${STYLE[code] ? ` ${STYLE[code]}` : ''}`

async function ask({ system, user, schema, label }) {
  const params = {
    model: MODEL,
    max_tokens: 128000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium', ...(schema ? { format: { type: 'json_schema', schema } } : {}) },
    system,
    messages: [{ role: 'user', content: user }],
  }
  const msg = await client.beta.messages.stream(params).finalMessage()
  if (msg.stop_reason === 'refusal') throw new Error(`${label}: declined (${msg.stop_details?.category || 'no category'})`)
  if (msg.stop_reason === 'max_tokens') throw new Error(`${label}: cut off at max_tokens`)
  const text = msg.content.filter(b => b.type === 'text').map(b => b.text).join('')
  return schema ? JSON.parse(text) : text
}

const TRANSLATIONS_SCHEMA = {
  type: 'object',
  properties: {
    translations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          key: { type: 'string' },
          value: { anyOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }] },
        },
        required: ['key', 'value'],
        additionalProperties: false,
      },
    },
  },
  required: ['translations'],
  additionalProperties: false,
}

// English strings → the language, by key; keys whose marks don't survive are left out
async function translateStrings({ code, items, examples, context, label }) {
  const user = [
    styleOf(code),
    context || '',
    examples.length ? `Existing translations, for terminology and tone:\n${JSON.stringify(Object.fromEntries(examples), null, 1)}` : '',
    `Translate each value. Return every key once, with a list where English has a list (the same number of items).\n${JSON.stringify(Object.fromEntries(items), null, 1)}`,
  ].filter(Boolean).join('\n\n')
  const { translations } = await ask({ system: RULES, user, schema: TRANSLATIONS_SCHEMA, label })
  const english = new Map(items)
  const out = new Map()
  const bad = []
  for (const { key, value } of translations) {
    if (!english.has(key)) continue
    const en = english.get(key)
    const shapeOk = Array.isArray(en) ? Array.isArray(value) && value.length === en.length : typeof value === 'string'
    if (shapeOk && markOf(value) === markOf(en)) out.set(key, value)
    else bad.push(key)
  }
  return { out, missing: [...english.keys()].filter(k => !out.has(k)), bad }
}

// A Markdown page → the language
async function translatePage({ code, markdown, glossary, kind, label }) {
  const user = [
    styleOf(code),
    glossary ? `Names the app shows in this language (English → ${NAMES[code]}); use them when the page names a button, menu or panel:\n${glossary}` : '',
    `Translate this ${kind} into ${NAMES[code]}. Translate front matter values meant for readers (titles, text, taglines, details), not its keys or links. Return only the translated page, with nothing before or after it.\n\n${markdown}`,
  ].filter(Boolean).join('\n\n')
  let text = await ask({ system: RULES, user, label })
  text = text.replace(/^```(?:markdown|md)?\n([\s\S]*)\n```\s*$/, '$1')
  const fences = s => (s.match(/^```/gm) || []).length
  if (fences(text) !== fences(markdown)) throw new Error(`${label}: code blocks don't match English (${fences(text)} vs ${fences(markdown)})`)
  return text.trimEnd() + '\n'
}

// The app's names in a language, for docs pages that mention them
function glossaryFor(code) {
  const out = []
  for (const ns of ['toolbar', 'common']) {
    const en = path.join(root, 'client/src/i18n/locales/en', `${ns}.json`)
    const own = path.join(root, 'client/src/i18n/locales', code, `${ns}.json`)
    if (!fs.existsSync(en) || !fs.existsSync(own)) continue
    const theirs = readJson(own)
    for (const l of leaves(readJson(en))) {
      const t = getPath(theirs, l.keys)
      if (typeof l.value === 'string' && typeof t === 'string' && l.value.length < 40 && !/[{<]/.test(l.value)) out.push(`${l.value} → ${t}`)
    }
  }
  return [...new Set(out)].join('\n')
}

// ---- Doing it ----

async function pool(tasks, n) {
  const results = []
  let next = 0
  await Promise.all(Array.from({ length: Math.min(n, tasks.length) }, async () => {
    while (next < tasks.length) {
      const i = next++
      try { results[i] = { ok: true, value: await tasks[i]() } } catch (e) { results[i] = { ok: false, error: e } }
    }
  }))
  return results
}

// A catalog's leaves in a language, nearest first, before `keys` in English's order
function siblingsBefore(en, keys) {
  const parent = keys.length > 1 ? getPath(en, keys.slice(0, -1)) : en
  const names = Object.keys(parent || {})
  return names.slice(0, names.indexOf(keys[keys.length - 1])).reverse()
}

async function syncCatalog({ set, code, file, todo, en }) {
  const label = `${set.id} ${code}`
  let text = read(file)
  const own = JSON.parse(text)
  const blank = todo.filter(l => l.value === '')
  const words = todo.filter(l => l.value !== '')
  // Examples: this file's translated keys, those near the new ones first
  const near = new Set(words.map(l => l.keys.slice(0, -1).join('.')))
  const todoKeys = new Set(todo.map(l => l.keys.join('.')))
  const examples = leaves(en)
    .filter(l => typeof l.value === 'string' && !todoKeys.has(l.keys.join('.')) && typeof getPath(own, l.keys) === 'string')
    .sort((a, b) => near.has(b.keys.slice(0, -1).join('.')) - near.has(a.keys.slice(0, -1).join('.')))
    .slice(0, 60)
    .map(l => [l.value, getPath(own, l.keys)])
  const done = new Map(blank.map(l => [l.keys.join('.'), '']))
  const failed = []
  for (let i = 0; i < words.length; i += BATCH) {
    const items = words.slice(i, i + BATCH).map(l => [l.keys.join('.'), l.value])
    let { out, missing } = await translateStrings({ code, items, examples, label })
    if (missing.length) {
      const retry = await translateStrings({ code, items: items.filter(([k]) => missing.includes(k)), examples, label: `${label} (retry)` })
      for (const [k, v] of retry.out) out.set(k, v)
      missing = retry.missing
    }
    for (const [k, v] of out) done.set(k, v)
    failed.push(...missing)
  }
  for (const l of todo) {
    const k = l.keys.join('.')
    if (done.has(k)) text = setPath(text, l.keys, done.get(k), siblingsBefore(en, l.keys))
  }
  // Mark the drafts for review, unless the whole language already is
  const review = JSON.parse(text)._review
  if (Array.isArray(review) && !review.includes('*')) {
    const keys = [...new Set([...review, ...done.keys()])]
    text = setPath(text, ['_review'], keys)
  }
  fs.writeFileSync(file, text)
  return { label, written: done.size, failed }
}

async function ensureDocsLanguage(code) {
  const dir = path.join(DOCS, code)
  const labelsFile = path.join(dir, 'labels.json')
  if (!fs.existsSync(labelsFile)) {
    const texts = navTexts()
    const { out, missing } = await translateStrings({
      code, items: texts.map(t => [t, t]), examples: [],
      context: 'These are the names of the documentation sidebar\'s groups and pages.',
      label: `docs ${code} labels`,
    })
    if (missing.length) throw new Error(`docs ${code} labels: ${missing.length} names missing`)
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(labelsFile, JSON.stringify(Object.fromEntries(texts.map(t => [t, out.get(t)])), null, 2) + '\n')
  }
  const index = path.join(dir, 'index.md')
  if (!fs.existsSync(index)) {
    const markdown = read(path.join(DOCS, 'index.md'))
    const text = await translatePage({ code, markdown, kind: 'VitePress home page', label: `docs ${code} index.md` })
    // Its links go to the pages in its own language, as es/ and zh/ do
    fs.writeFileSync(index, text.replace(/^(\s*-?\s*link: )\/(?!\/)/gm, `$1/${code}/`))
  }
}

async function syncDoc({ page, code, hash: h }, glossaries) {
  const markdown = read(path.join(DOCS, page))
  const text = await translatePage({ code, markdown, glossary: glossaries[code], kind: 'documentation page', label: `docs ${code} ${page}` })
  const file = path.join(DOCS, code, page)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, `---\nsource: ${h}\n---\n\n${text}`)
  return { label: `docs ${code} ${page}` }
}

async function syncContent({ file, code, own }) {
  const markdown = read(path.join(CONTENT, file))
  fs.writeFileSync(own, await translatePage({ code, markdown, kind: 'help page of the website', label: `${file} ${code}` }))
  return { label: rel(own) }
}

async function main() {
  const synced = fs.existsSync(SOURCES) ? readJson(SOURCES) : null
  if (init || !synced) {
    if (!init) { console.error('No scripts/i18n/sources.json yet: run with --init to record today\'s English as synced.'); process.exit(1) }
    fs.writeFileSync(SOURCES, JSON.stringify(currentSources(), null, 1) + '\n')
    console.log(`Recorded today's English in ${rel(SOURCES)}.`)
    return
  }
  const work = pending(synced)
  const keyCount = work.catalogs.reduce((n, w) => n + w.todo.length, 0)
  const docsPages = [...new Set(work.docs.map(w => w.page))]
  const summary = [
    `${keyCount} catalog strings in ${work.catalogs.length} files`,
    `${docsPages.length} docs pages${docsPages.length ? ` (${docsPages.join(', ')})` : ''} × ${LANGS.length} languages`,
    `${work.content.length} site pages`,
  ].join('; ')
  if (dryRun) {
    console.log(`Pending: ${summary}`)
    for (const w of work.catalogs) console.log(`  ${w.set.id} ${w.code}: ${w.todo.map(l => l.keys.join('.')).join(', ')}`)
    for (const w of work.content) console.log(`  ${rel(w.own)}`)
    return
  }
  if (!keyCount && !work.docs.length && !work.content.length) {
    if (!only.length && !pagesOnly.length) fs.writeFileSync(SOURCES, JSON.stringify(currentSources(), null, 1) + '\n')
    console.log('Translations are up to date.')
    return
  }
  const key = apiKey()
  if (!key) {
    const message = `Translations pending (${summary}), but there's no ANTHROPIC_API_KEY in the environment or .env.`
    if (args.includes('--if-key')) { console.log(`${message} Skipped.`); return }
    console.error(message)
    process.exit(1)
  }
  const Anthropic = require('@anthropic-ai/sdk').default
  client = new Anthropic({ apiKey: key })
  console.log(`Translating: ${summary}`)

  // A docs language's labels and home page come before its first page
  const newDocsLangs = [...new Set(work.docs.map(w => w.code))].filter(c => !fs.existsSync(path.join(DOCS, c, 'labels.json')))
  const setup = await pool(newDocsLangs.map(c => () => ensureDocsLanguage(c)), PARALLEL)
  const brokenLangs = new Set(newDocsLangs.filter((c, i) => !setup[i].ok))
  setup.filter(r => !r.ok).forEach(r => console.error(`  failed: ${r.error.message}`))
  const glossaries = Object.fromEntries(LANGS.map(c => [c, glossaryFor(c)]))

  const tasks = [
    ...work.catalogs.map(w => ({ kind: 'catalog', w, run: () => syncCatalog(w) })),
    ...work.docs.filter(w => !brokenLangs.has(w.code)).map(w => ({ kind: 'docs', w, run: () => syncDoc(w, glossaries) })),
    ...work.content.map(w => ({ kind: 'content', w, run: () => syncContent(w) })),
  ]
  const results = await pool(tasks.map(t => t.run), PARALLEL)
  let problems = setup.filter(r => !r.ok).length
  results.forEach((r, i) => {
    if (!r.ok) { problems++; console.error(`  failed: ${r.error.message}`); return }
    const { label, written, failed } = r.value
    if (failed?.length) { problems++; console.error(`  ${label}: no usable translation for ${failed.join(', ')}`) }
    else console.log(`  ${label}${written != null ? `: ${written} strings` : ''}`)
  })

  // Record what's synced: everything that went through, nothing that didn't
  if (!only.length && !pagesOnly.length) {
    const now = currentSources()
    const next = JSON.parse(JSON.stringify(synced))
    // A key that failed in any language keeps its old hash, so it stays pending
    const failedKeys = {}
    tasks.forEach((t, i) => {
      if (t.kind !== 'catalog') return
      const keys = results[i].ok ? results[i].value.failed : t.w.todo.map(l => l.keys.join('.'))
      for (const k of keys) (failedKeys[t.w.set.id] ||= new Set()).add(k)
    })
    for (const [id, keys] of Object.entries(now.catalogs)) {
      const old = synced.catalogs[id] || {}
      const failed = failedKeys[id] || new Set()
      next.catalogs[id] = Object.fromEntries(Object.entries(keys)
        .map(([k, h]) => [k, failed.has(k) ? old[k] : h])
        .filter(([, h]) => h !== undefined))
    }
    for (const [p, h] of Object.entries(now.docs)) {
      const all = tasks.map((t, i) => [t, results[i]]).filter(([t]) => t.kind === 'docs' && t.w.page === p)
      const skipped = work.docs.some(w => w.page === p && brokenLangs.has(w.code))
      if (!skipped && all.every(([, r]) => r.ok)) next.docs[p] = h
    }
    for (const [f, h] of Object.entries(now.content)) {
      const all = tasks.map((t, i) => [t, results[i]]).filter(([t]) => t.kind === 'content' && t.w.file === f)
      if (all.every(([, r]) => r.ok)) next.content[f] = h
    }
    fs.writeFileSync(SOURCES, JSON.stringify(next, null, 1) + '\n')
  }

  // The landing cards' translations are copied for the server
  if (work.catalogs.some(w => w.set.id === 'client/gallery')) require('node:child_process').execFileSync('node', [path.join(root, 'scripts/copy-gallery.js')], { stdio: 'inherit' })
  console.log(problems ? `Done, with ${problems} problems: run again to retry them.` : 'Done. Drafts are marked for review; check them with node scripts/i18n/check.js.')
  if (problems) process.exitCode = 1
}

main().catch(e => { console.error(e.message || e); process.exit(1) })
