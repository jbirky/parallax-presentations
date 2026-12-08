// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The languages Parallax's own words come in (not decks': those are their
// authors'). English (locales/en/*.json) is the source and ships in the bundle;
// the others load when picked. A key missing from a language falls back to
// English, then to the key itself, so a half-translated screen still works.
//
//   const t = useT()
//   t('landing.nav.docs')                      → "Docs"
//   t('landing.compare.all', { count: 11 })    → "Compare all 11 features"
//   <Trans k="landing.footer.beta" components={{ link: <a href="/support" /> }} />
//
// Plurals are keys with Intl.PluralRules categories under them ({ "one": …,
// "other": … }), chosen by vars.count. A value may also be an array (a list
// of words), returned as it is.
//
// Which language: ?lang= in the address, then the signed-in account's
// (setLocale from the profile), then the last one picked (localStorage), then
// the browser's languages, then English (resolveLocale). Outside a provider,
// as in most tests, everything is English.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, cloneElement, isValidElement, Fragment } from 'react'

// Each language's catalog is a folder of files, one per screen or part of
// the site (locales/<lang>/<namespace>.json, holding that namespace's keys:
// landing.json holds landing.*), so screens can be translated, and drafted
// in parallel, apart. English is bundled; the others load when chosen.
const enFiles = import.meta.glob('./locales/en/*.json', { eager: true, import: 'default' })
const namespaceOf = path => path.slice(path.lastIndexOf('/') + 1, -'.json'.length)
const en = Object.fromEntries(Object.entries(enFiles).map(([path, v]) => [namespaceOf(path), v]))

// Each language in its own name. `beta`: drafted, not yet reviewed by a
// native speaker (its catalog's _review list isn't empty; npm run i18n:check
// keeps the two in step). `rtl` would go here when a language needs it.
// Listed in the order of the languages' English names
export const LANGUAGES = [
  // Written right to left: the page's dir follows (the slides keep their own)
  { code: 'ar', name: 'العربية', beta: true, dir: 'rtl' },
  { code: 'zh', name: '中文', beta: true },
  { code: 'nl', name: 'Nederlands', beta: true },
  { code: 'en', name: 'English' },
  { code: 'fr', name: 'Français', beta: true },
  { code: 'de', name: 'Deutsch', beta: true },
  { code: 'ja', name: '日本語', beta: true },
  { code: 'ko', name: '한국어', beta: true },
  { code: 'pt', name: 'Português', beta: true },
  { code: 'ru', name: 'Русский', beta: true },
  { code: 'es', name: 'Español', beta: true },
  { code: 'vi', name: 'Tiếng Việt', beta: true },
]
// A language's writing direction, for the page's dir
export const dirOf = code => LANGUAGES.find(l => l.code === code)?.dir || 'ltr'
export const DEFAULT_LOCALE = 'en'
export const STORAGE_KEY = 'parallax.locale'
const CODES = LANGUAGES.map(l => l.code)

// A pseudo-language for checking layouts, never listed in the picker: every
// English string accented and padded about 40%, in brackets, so text that
// would overflow or be cut off in a longer language shows, and so does any
// left in English. ?lang=en-xa turns it on (a browser never asks for it).
export const PSEUDO = 'en-xa'
const ACCENTS = { a: 'à', b: 'ƀ', c: 'ç', d: 'ð', e: 'é', f: 'ƒ', g: 'ĝ', h: 'ĥ', i: 'î', j: 'ĵ', k: 'ķ', l: 'ļ', m: 'ɱ', n: 'ñ', o: 'ö', p: 'þ', r: 'ŕ', s: 'š', t: 'ţ', u: 'û', w: 'ŵ', y: 'ý', z: 'ž', A: 'Å', C: 'Ç', E: 'É', I: 'Î', O: 'Ö', U: 'Û', S: 'Š', N: 'Ñ', D: 'Ð', T: 'Ţ', Y: 'Ý', Z: 'Ž' }
export function pseudo(v) {
  if (Array.isArray(v)) return v.map(pseudo)
  if (typeof v !== 'string' || !v) return v
  // Placeholders, tags and entities stay as they are
  const out = v.split(/(\{\w+\}|<\/?\w+>|&\w+;)/).map((part, i) => (i % 2 ? part : part.replace(/[a-zA-Z]/g, c => ACCENTS[c] || c))).join('')
  const letters = v.replace(/\{\w+\}|<\/?\w+>/g, '').length
  return `[${out}${letters > 3 ? ' ' + '·'.repeat(Math.ceil(letters * 0.4)) : ''}]`
}

// The other catalogs' files, each its own chunk
const loaders = import.meta.glob(['./locales/*/*.json', '!./locales/en/*.json'])

// { "a": { "b": "x" } } → { "a.b": "x" }; an array is kept whole and each
// item by its place too ("a.list" and "a.list.0"). Keys starting with _ are
// the catalog's notes (_review), not words.
export function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj || {})) {
    if (k.startsWith('_')) continue
    const key = prefix ? `${prefix}.${k}` : k
    if (Array.isArray(v)) { out[key] = v; v.forEach((item, i) => { if (typeof item === 'string') out[`${key}.${i}`] = item }) }
    else if (v && typeof v === 'object') flatten(v, key, out)
    else out[key] = v
  }
  return out
}

const EN = flatten(en)
const catalogs = { en: EN }
// Whether a catalog still waits for a native speaker's review
const unreviewed = { en: false }

// The supported language closest to a tag: 'es-MX' → 'es', 'zh-Hans-CN' → 'zh'
export function matchLocale(tag) {
  if (!tag || typeof tag !== 'string') return null
  const lower = tag.toLowerCase()
  if (lower === PSEUDO) return PSEUDO
  if (CODES.includes(lower)) return lower
  const base = lower.split(/[-_]/)[0]
  return CODES.includes(base) ? base : null
}

// The landing page in a language other than English lives at /<code>/ (/es/,
// /zh/), for search engines and links; English at /. Server side, the same
// paths get the page's head in that language (server/services/site-pages.js)
export function landingPathLocale(path) {
  const m = /^\/([a-z]{2})\/?$/.exec(path || '')
  return m && m[1] !== DEFAULT_LOCALE && CODES.includes(m[1]) ? m[1] : null
}
export const isLandingPath = path => path === '/' || path === '' || !!landingPathLocale(path)
export const landingPath = code => (code === DEFAULT_LOCALE || !CODES.includes(code) ? '/' : `/${code}/`)

const readStored = () => { try { return localStorage.getItem(STORAGE_KEY) } catch { return null } }
const writeStored = code => { try { localStorage.setItem(STORAGE_KEY, code) } catch { /* private mode */ } }

// The language to start in, and whether it came from the address (which
// counts as a choice, and is kept)
export function resolveLocale({ path = globalThis.location?.pathname || '', search = globalThis.location?.search || '', stored = readStored(), languages = globalThis.navigator?.languages || [globalThis.navigator?.language] } = {}) {
  const fromUrl = landingPathLocale(path) || matchLocale(new URLSearchParams(search).get('lang'))
  if (fromUrl) return { locale: fromUrl, fromUrl: true }
  const saved = matchLocale(stored)
  if (saved) return { locale: saved, fromUrl: false }
  for (const tag of languages || []) {
    const m = matchLocale(tag)
    if (m) return { locale: m, fromUrl: false }
  }
  return { locale: DEFAULT_LOCALE, fromUrl: false }
}

export async function loadCatalog(code) {
  if (catalogs[code]) return catalogs[code]
  if (code === PSEUDO) return (catalogs[code] = Object.fromEntries(Object.entries(EN).map(([k, v]) => [k, pseudo(v)])))
  const paths = Object.keys(loaders).filter(p => p.startsWith(`./locales/${code}/`))
  if (!paths.length) return EN
  const files = await Promise.all(paths.map(p => loaders[p]().then(mod => [namespaceOf(p), mod.default || mod])))
  catalogs[code] = flatten(Object.fromEntries(files))
  unreviewed[code] = files.some(([, raw]) => Array.isArray(raw._review) && raw._review.length > 0)
  return catalogs[code]
}

export const isUnreviewed = code => !!unreviewed[code]

const missing = new Set()
const interpolate = (s, vars) => vars ? s.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m)) : s

// The words for a key in a language: its plural form when vars.count is given
export function translate(locale, key, vars) {
  const cat = catalogs[locale] || EN
  const pick = c => {
    if (vars && typeof vars.count === 'number') {
      let rule = 'other'
      try { rule = new Intl.PluralRules(locale).select(vars.count) } catch { /* unknown locale */ }
      return c[`${key}.${rule}`] ?? c[`${key}.other`] ?? c[key]
    }
    return c[key]
  }
  let v = pick(cat)
  if (v == null && cat !== EN) v = pick(EN)
  if (v == null) {
    if (import.meta.env?.DEV && !missing.has(key)) { missing.add(key); console.warn(`[i18n] missing key: ${key}`) }
    return key
  }
  return typeof v === 'string' ? interpolate(v, vars) : v
}

const englishT = (key, vars) => translate('en', key, vars)

// The language showing, for words said outside React (apiErrorText)
let active = DEFAULT_LOCALE

// A name set inside a sentence ("Drag to move the {name}"): lowercased, as
// English, Spanish, French and Portuguese write it, but as is in German,
// which capitalizes nouns (CJK has no case)
export const lowerName = s => (active === 'de' ? String(s) : String(s).toLowerCase())

// Words outside React (utils/plans.js): the language showing, and t() in it
export const activeLocale = () => active
export const tActive = (key, vars) => translate(active, key, vars)
// The Intl tag for the language showing ('en' is written as in the US)
export const intlLocale = () => (active === 'en' ? 'en-US' : active)

// An API error in the language showing: the server sends a stable code (and
// vars) beside its English message, { error, code, vars }; errors.<code> in
// the catalog says it. Null when there's no code or no words for it, so the
// English message is shown (utils/api.js checked()).
export function apiErrorText(body) {
  const code = body?.code
  if (typeof code !== 'string' || !/^[a-z_]+$/.test(code)) return null
  const key = `errors.${code}`
  const cat = catalogs[active] || EN
  const known = k => k in cat || k in EN
  const vars = body.vars && typeof body.vars === 'object' ? body.vars : undefined
  if (!known(key) && !known(`${key}.other`)) return null
  return translate(active, key, vars)
}
const I18nContext = createContext({ locale: DEFAULT_LOCALE, t: englishT, setLocale: () => {} })

export function I18nProvider({ children, initial }) {
  const [start] = useState(() => initial ? { locale: initial, fromUrl: false } : resolveLocale())
  const [locale, setLocaleState] = useState(start.locale)
  // Bumped when a catalog arrives, so the words follow
  const [loaded, setLoaded] = useState(locale === 'en' ? 'en' : null)

  useEffect(() => { if (start.fromUrl) writeStored(start.locale) }, [start])

  useEffect(() => {
    let live = true
    loadCatalog(locale).then(() => { if (live) setLoaded(locale) }).catch(() => {})
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale
      document.documentElement.dir = dirOf(locale)
      // For the server, which sends the sign-in code in this language
      // (server/services/locale.js requestLocale)
      document.cookie = `parallax_locale=${locale}; path=/; max-age=31536000; SameSite=Lax`
    }
    return () => { live = false }
  }, [locale])

  // remember: false for a language that comes from the account, not a pick here
  const setLocale = useCallback((code, { remember = true } = {}) => {
    const m = matchLocale(code)
    if (!m) return
    if (remember) writeStored(m)
    // A pick on the landing page moves to that language's address, so the
    // address shared or bookmarked says it; ?lang= gives way to it
    const loc = globalThis.location
    if (remember && loc && isLandingPath(loc.pathname) && m !== PSEUDO) {
      const q = new URLSearchParams(loc.search); q.delete('lang')
      const search = q.toString()
      try { globalThis.history.replaceState(globalThis.history.state, '', `${landingPath(m)}${search ? `?${search}` : ''}${loc.hash}`) } catch { /* not a browser */ }
    }
    setLocaleState(m)
  }, [])

  const value = useMemo(() => {
    const ready = loaded === locale
    active = ready ? locale : 'en'
    const t = (key, vars) => translate(active, key, vars)
    return { locale, t, setLocale, ready }
  }, [locale, loaded, setLocale])

  // Capture builds only (scripts/tutorials/vite.capture.mjs defines
  // VITE_CAPTURE; other builds drop this): the tutorials' screenshots switch
  // the language in place, with no reload, by window.__parallaxLocale(code),
  // and wait for <html data-i18n-ready="<code>">, set once its words show
  useEffect(() => {
    if (!import.meta.env.VITE_CAPTURE) return
    window.__parallaxLocale = code => setLocale(code, { remember: false })
    if (loaded === locale) document.documentElement.dataset.i18nReady = locale
  }, [setLocale, loaded, locale])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export const useI18n = () => useContext(I18nContext)

// Keeps the language and the signed-in account (GET /api/me's locale) in
// step: an account's saved language is used unless the address names one;
// an account that never chose one takes the one showing. save(code) writes it
// (api.setAccountLocale); call this once me has loaded.
export function useAccountLocale(me, save) {
  const { locale, setLocale } = useI18n()
  const done = useRef(false)
  useEffect(() => {
    if (!me || done.current || !('locale' in me) || !me.id) return
    done.current = true
    const fromUrl = matchLocale(new URLSearchParams(globalThis.location?.search || '').get('lang'))
    const saved = matchLocale(me.locale)
    if (saved && !fromUrl) { if (saved !== locale) setLocale(saved, { remember: false }) }
    else if ((!saved || (fromUrl && fromUrl !== saved)) && (fromUrl || locale) !== PSEUDO) save?.(fromUrl || locale)?.catch?.(() => {})
  }, [me, locale, setLocale, save])
}
export const useT = () => useContext(I18nContext).t

// A sentence with markup in it: "Read the <link>guide</link>." with
// components={{ link: <a href="…" /> }}. Tags don't nest.
export function Trans({ k, vars, components = {} }) {
  const t = useT()
  const text = t(k, vars)
  if (typeof text !== 'string') return null
  const parts = []
  const re = /<(\w+)>(.*?)<\/\1>/g
  let last = 0, m, i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index))
    const el = components[m[1]]
    parts.push(isValidElement(el) ? cloneElement(el, { key: i++ }, m[2]) : <Fragment key={i++}>{m[2]}</Fragment>)
    last = re.lastIndex
  }
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts}</>
}
