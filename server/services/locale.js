// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The languages Parallax's own words come in, as the client's
// i18n/index.jsx LANGUAGES lists them (change the two together), and the
// account's choice (users.locale, migration 052).

const SUPPORTED = ['en', 'es', 'zh', 'de', 'fr', 'ja', 'pt', 'ar', 'nl', 'ko', 'ru', 'vi']

// The supported code closest to a tag ('es-MX' → 'es'), or null
function normalizeLocale(tag) {
  if (typeof tag !== 'string' || tag.length > 35) return null
  const lower = tag.toLowerCase()
  if (SUPPORTED.includes(lower)) return lower
  const base = lower.split(/[-_]/)[0]
  return SUPPORTED.includes(base) ? base : null
}

// null when never chosen, or before migration 052 is applied
async function getLocale(storage, userId) {
  try {
    const { rows } = await storage.query('SELECT locale FROM users WHERE id = $1', [userId])
    return normalizeLocale(rows[0]?.locale) || null
  } catch { return null }
}

async function setLocale(storage, userId, locale) {
  const code = normalizeLocale(locale)
  if (!code) return null
  await storage.query('UPDATE users SET locale = $2, updated_at = NOW() WHERE id = $1', [userId, code])
  return code
}

// The language of the account with this address, or null (no account, no
// choice, or before migration 052)
async function localeForEmail(storage, email) {
  try {
    const { rows } = await storage.query('SELECT locale FROM users WHERE lower(email) = lower($1) LIMIT 1', [String(email || '')])
    return normalizeLocale(rows[0]?.locale) || null
  } catch { return null }
}

// The language a request's browser reads in, for email sent before there's
// an account to ask (the sign-in code): the parallax_locale cookie the
// client sets (i18n/index.jsx), then Accept-Language, else null. headers: a
// Fetch Headers or a plain object of lowercase names.
function requestLocale(headers) {
  const get = name => (typeof headers?.get === 'function' ? headers.get(name) : headers?.[name]) || ''
  const cookie = /(?:^|;\s*)parallax_locale=([A-Za-z_-]{2,12})/.exec(get('cookie'))
  if (cookie && normalizeLocale(cookie[1])) return normalizeLocale(cookie[1])
  const tags = get('accept-language').split(',')
    .map(part => { const [tag, q] = part.trim().split(';q='); return { tag, q: q === undefined ? 1 : Number(q) || 0 } })
    .filter(x => x.tag && x.q > 0).sort((a, b) => b.q - a.q)
  for (const { tag } of tags) { const m = normalizeLocale(tag); if (m) return m }
  return null
}

module.exports = { SUPPORTED, normalizeLocale, getLocale, setLocale, localeForEmail, requestLocale }
