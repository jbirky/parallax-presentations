// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The words Parallax puts around a shared or presented deck (its controls, the
// print page, polls), in the viewer's language. generateHTML.js uses them, and
// is bundled for the server (scripts/build-deck-html.js), so this imports each
// language's file by name, not with import.meta.glob. A language is one import
// and one entry in FILES; a word it lacks is the English.
import en from './locales/en/viewer.json'
import es from './locales/es/viewer.json'
import zh from './locales/zh/viewer.json'
import de from './locales/de/viewer.json'
import fr from './locales/fr/viewer.json'
import ja from './locales/ja/viewer.json'
import pt from './locales/pt/viewer.json'
import ar from './locales/ar/viewer.json'
import nl from './locales/nl/viewer.json'
import ko from './locales/ko/viewer.json'
import ru from './locales/ru/viewer.json'
import vi from './locales/vi/viewer.json'

// Every language in index.jsx's LANGUAGES (scripts/i18n/check.js checks)
const FILES = { en, es, zh, de, fr, ja, pt, ar, nl, ko, ru, vi }

export const VIEWER_LANGUAGES = Object.keys(FILES)

// { a: { b: 'x' } } → { 'a.b': 'x' }, as index.jsx has it
function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj || {})) {
    if (k.startsWith('_')) continue
    const key = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, key, out)
    else if (typeof v === 'string') out[key] = v
  }
  return out
}

const EN = { ...flatten(en), _lang: 'en' }
const cache = { en: EN }

// The words for a locale ('es', 'es-MX'), English for any it lacks
export function viewerWords(locale) {
  const tag = typeof locale === 'string' ? locale.toLowerCase() : ''
  const code = FILES[tag] ? tag : FILES[tag.split(/[-_]/)[0]] ? tag.split(/[-_]/)[0] : 'en'
  // _lang: for choosing plural forms (Intl.PluralRules) in the page
  if (!cache[code]) cache[code] = { ...EN, ...flatten(FILES[code]), _lang: code }
  return { ...cache[code] }
}
