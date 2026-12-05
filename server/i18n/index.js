// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The server's own words in each language (emails, for now): catalogs in
// i18n/locales, English the source, a missing key falling back to English
// (client/src/i18n is the client's; scripts/i18n/check.js checks both).
//   serverT('es', 'email.signIn.subject', { code: '123456' })
//   formatDay('es', '2026-12-20T00:00:00Z') → "20 de diciembre de 2026"

const fs = require('node:fs')
const path = require('node:path')
const { normalizeLocale } = require('../services/locale')

const dir = path.join(__dirname, 'locales')
const catalogs = {}

function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj || {})) {
    if (k.startsWith('_')) continue
    const key = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, key, out)
    else out[key] = v
  }
  return out
}

function catalog(code) {
  if (!(code in catalogs)) {
    const file = path.join(dir, `${code}.json`)
    catalogs[code] = fs.existsSync(file) ? flatten(JSON.parse(fs.readFileSync(file, 'utf8'))) : null
  }
  return catalogs[code]
}

const localeOf = locale => normalizeLocale(locale) || 'en'

function serverT(locale, key, vars) {
  const v = catalog(localeOf(locale))?.[key] ?? catalog('en')[key]
  if (typeof v !== 'string') return key
  return vars ? v.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m)) : v
}

// A date as people write it in that language, in UTC
function formatDay(locale, iso) {
  const code = localeOf(locale)
  const tag = code === 'en' ? 'en-US' : code
  return new Date(iso).toLocaleDateString(tag, { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

// Every word of a group ('join'), in that language, English for any it lacks:
// { key: text } with the group's prefix taken off
function serverWords(locale, group) {
  const prefix = `${group}.`
  const out = {}
  for (const key of Object.keys(catalog('en'))) {
    if (key.startsWith(prefix)) out[key.slice(prefix.length)] = serverT(locale, key)
  }
  return out
}

module.exports = { serverT, formatDay, serverWords }
