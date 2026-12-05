// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The languages Parallax's own words come in, as the client's
// i18n/index.jsx LANGUAGES lists them (change the two together), and the
// account's choice (users.locale, migration 052).

const SUPPORTED = ['en', 'es', 'zh']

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

module.exports = { SUPPORTED, normalizeLocale, getLocale, setLocale }
