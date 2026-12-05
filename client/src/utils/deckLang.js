// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// A deck's language (deck.lang): the BCP 47 code of what its slides are
// written in, the language translations start from. Presented pages carry it
// as <html lang>, for screen readers, search, hyphenation and fonts; text in
// a right-to-left language runs right to left inside its text boxes (not the
// slide, so layouts and figures aren't mirrored); and scripts a theme's fonts
// may not cover get a Noto font after the theme's.
//
// Pure JS with nothing from React or ../i18n: deck-html and the MCP server
// bundle it.

// A BCP 47-ish code: a 2–3 letter language, then subtags ('pt-BR',
// 'zh-Hant', 'sr-Latn-RS'); written in its usual case, or null
export function cleanLang(tag) {
  if (typeof tag !== 'string') return null
  const t = tag.trim().replace(/_/g, '-')
  if (!t || t.length > 35 || !/^[A-Za-z]{2,3}(-[A-Za-z0-9]{1,8})*$/.test(t)) return null
  return t.split('-').map((part, i) => {
    if (i === 0) return part.toLowerCase()
    if (part.length === 4 && /^[A-Za-z]+$/.test(part)) return part[0].toUpperCase() + part.slice(1).toLowerCase()
    if (part.length === 2 && /^[A-Za-z]+$/.test(part)) return part.toUpperCase()
    return part.toLowerCase()
  }).join('-')
}

const base = lang => (cleanLang(lang) || '').split('-')[0]

// Languages written right to left
export const RTL_LANGS = ['ar', 'he', 'fa', 'ur']
export const isRtl = lang => RTL_LANGS.includes(base(lang))

// The Noto font (a Google Fonts family) a language's script needs, or null
export function langFont(lang) {
  const code = cleanLang(lang)
  if (!code) return null
  const b = base(code)
  if (b === 'zh') return /-(Hant|TW|HK|MO)\b/.test(code) ? 'Noto Sans TC' : 'Noto Sans SC'
  if (b === 'ja') return 'Noto Sans JP'
  if (b === 'ko') return 'Noto Sans KR'
  if (b === 'ar' || b === 'fa' || b === 'ur') return 'Noto Sans Arabic'
  if (b === 'he') return 'Noto Sans Hebrew'
  return null
}

// The Google Fonts stylesheet for that font, or ''
export function langFontHref(lang) {
  const font = langFont(lang)
  return font ? `https://fonts.googleapis.com/css2?family=${font.replace(/ /g, '+')}:wght@400;700&display=swap` : ''
}

// `stack` (a CSS font-family list, maybe empty) with the language's font
// after it, so the theme's fonts still lead
export function withLangFont(stack, lang) {
  const font = langFont(lang)
  if (!font) return stack || ''
  return stack ? `${stack}, '${font}'` : `'${font}', sans-serif`
}

// The languages the deck settings offer, as codes (named with
// Intl.DisplayNames in the interface language)
export const COMMON_LANGS = [
  'af', 'ar', 'bg', 'bn', 'ca', 'cs', 'cy', 'da', 'de', 'el', 'en', 'eo', 'es', 'et', 'eu', 'fa', 'fi', 'fr', 'ga', 'gl',
  'he', 'hi', 'hr', 'hu', 'id', 'is', 'it', 'ja', 'ko', 'la', 'lt', 'lv', 'ms', 'nb', 'nl', 'pl', 'pt', 'pt-BR', 'ro',
  'ru', 'sk', 'sl', 'sr', 'sv', 'sw', 'ta', 'th', 'tr', 'uk', 'ur', 'vi', 'zh', 'zh-Hant',
]
