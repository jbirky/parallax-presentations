// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Translating texts with a translation service, under the person's own key:
// DeepL or Google Cloud Translation. Used by the review panel's "Translate
// with DeepL" and "Translate with Google" (client/src/utils/serviceTranslate.js),
// which sends plain-text pieces (a text box's text nodes, never its math,
// citations or code) and writes what comes back as drafts. The server makes
// the calls: DeepL refuses calls from a browser, and a key in a page is
// anyone's.

const PROVIDERS = ['deepl', 'google']
// One request's most texts and characters: DeepL takes 50 texts a request,
// and both take far more characters than this
const MAX_TEXTS = 50
const MAX_CHARS = 30000
const TIMEOUT_MS = 30000

class TranslationServiceError extends Error {
  constructor(message, status = 502) {
    super(message)
    this.status = status
  }
}

const NAMES = { deepl: 'DeepL', google: 'Google Translate' }

// DeepL's codes: a source is its base language (EN, PT, ZH); a target names
// a variant for English, Portuguese and Chinese
function deeplSource(lang) {
  return String(lang || '').split('-')[0].toUpperCase()
}
function deeplTarget(lang) {
  const tag = String(lang || '')
  const base = tag.split('-')[0].toLowerCase()
  const rest = tag.split('-').slice(1).join('-').toUpperCase()
  if (base === 'en') return rest === 'GB' ? 'EN-GB' : 'EN-US'
  if (base === 'pt') return rest === 'BR' ? 'PT-BR' : 'PT-PT'
  if (base === 'zh') return /HANT|TW|HK|MO/.test(rest) ? 'ZH-HANT' : 'ZH-HANS'
  if (base === 'nb' || base === 'no') return 'NB'
  return base.toUpperCase()
}
// Google's: mostly as written; Chinese by script
function googleLang(lang) {
  const tag = String(lang || '')
  const [base, ...rest] = tag.split('-')
  const tail = rest.join('-').toUpperCase()
  if (base.toLowerCase() === 'zh') return /HANT|TW|HK|MO/.test(tail) ? 'zh-TW' : 'zh-CN'
  if (base.toLowerCase() === 'he') return 'he'
  return rest.length && /^[A-Z]{2}$/.test(tail) ? `${base.toLowerCase()}-${tail}` : base.toLowerCase()
}

// Free DeepL keys end in ":fx" and go to its free API
const deeplBase = key => (/:fx$/.test(key) ? 'https://api-free.deepl.com' : 'https://api.deepl.com')

async function request(url, init) {
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS)
  try {
    return await fetch(url, { ...init, signal: abort.signal, redirect: 'error' })
  } catch (err) {
    throw new TranslationServiceError(err?.name === 'AbortError' ? 'The translation service took too long to answer. Try again.' : 'The translation service couldn’t be reached. Try again.')
  } finally {
    clearTimeout(timer)
  }
}

// What a refusal means, said plainly
async function refusal(provider, res) {
  let detail = ''
  try {
    const body = await res.json()
    detail = body?.message || body?.error?.message || ''
  } catch { /* not JSON */ }
  const name = NAMES[provider]
  if (res.status === 456 || (provider === 'google' && /quota|limit/i.test(detail) && res.status !== 429)) return new TranslationServiceError(`Your ${name} quota is used up for now.`, 402)
  if (res.status === 401 || res.status === 403) return new TranslationServiceError(`${name} refused the key. Check it in Translation services, or add it again.`, 400)
  if (res.status === 400 && provider === 'google' && /API key/i.test(detail)) return new TranslationServiceError(`${name} refused the key. Check it in Translation services, or add it again.`, 400)
  if (res.status === 429) return new TranslationServiceError(`${name} is getting too many requests. Wait a moment and try again.`, 429)
  if (res.status === 400) return new TranslationServiceError(`${name} can’t translate this${detail ? `: ${detail}` : '.'}`, 400)
  return new TranslationServiceError(`${name} answered ${res.status}${detail ? `: ${detail}` : ''}.`)
}

async function deepl(key, texts, source, target) {
  const res = await request(`${deeplBase(key)}/v2/translate`, {
    method: 'POST',
    headers: { Authorization: `DeepL-Auth-Key ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: texts, source_lang: deeplSource(source), target_lang: deeplTarget(target) }),
  })
  if (!res.ok) throw await refusal('deepl', res)
  const body = await res.json()
  return (body?.translations || []).map(t => String(t?.text ?? ''))
}

async function google(key, texts, source, target) {
  const res = await request(`https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: texts, source: googleLang(source), target: googleLang(target), format: 'text' }),
  })
  if (!res.ok) throw await refusal('google', res)
  const body = await res.json()
  return (body?.data?.translations || []).map(t => String(t?.translatedText ?? ''))
}

// `texts` (plain text) from `source` into `target` with `provider` under
// `key`: the translations, in order. Empty texts stay empty and aren't sent.
async function translateTexts({ provider, key, texts, source, target }) {
  if (!PROVIDERS.includes(provider)) throw new TranslationServiceError('No such translation service', 400)
  if (!key) throw new TranslationServiceError(`Add a ${NAMES[provider]} key in Translation services first.`, 400)
  if (!Array.isArray(texts) || !texts.every(t => typeof t === 'string')) throw new TranslationServiceError('texts must be a list of strings', 400)
  if (texts.length > MAX_TEXTS) throw new TranslationServiceError(`At most ${MAX_TEXTS} texts at a time`, 400)
  if (texts.reduce((n, t) => n + t.length, 0) > MAX_CHARS) throw new TranslationServiceError(`At most ${MAX_CHARS} characters at a time`, 400)
  if (!source || !target || typeof source !== 'string' || typeof target !== 'string') throw new TranslationServiceError('source and target languages are needed', 400)
  const sent = texts.map((t, i) => [t, i]).filter(([t]) => t.trim())
  if (!sent.length) return texts.map(() => '')
  const got = await (provider === 'deepl' ? deepl : google)(key, sent.map(([t]) => t), source, target)
  if (got.length !== sent.length) throw new TranslationServiceError(`${NAMES[provider]} sent back ${got.length} translations for ${sent.length} texts.`)
  const out = texts.map(() => '')
  sent.forEach(([, i], n) => { out[i] = got[n] })
  return out
}

// Whether a key works, with a call that costs nothing (DeepL's usage) or
// one short word (Google): null, or why not
async function checkKey(provider, key) {
  try {
    if (provider === 'deepl') {
      const res = await request(`${deeplBase(key)}/v2/usage`, { headers: { Authorization: `DeepL-Auth-Key ${key}` } })
      if (!res.ok) throw await refusal('deepl', res)
    } else if (provider === 'google') {
      await google(key, ['Hello'], 'en', 'es')
    } else {
      return 'No such translation service'
    }
    return null
  } catch (err) {
    if (err instanceof TranslationServiceError && err.status === 402) return null
    return err.message
  }
}

module.exports = { PROVIDERS, MAX_TEXTS, MAX_CHARS, translateTexts, checkKey, deeplTarget, deeplSource, googleLang, TranslationServiceError }
