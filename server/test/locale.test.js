// The account's language (services/locale.js)
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { SUPPORTED, normalizeLocale, getLocale, setLocale } = require('../services/locale')

test('matches a tag to a supported language by its base', () => {
  assert.deepEqual(SUPPORTED, ['en', 'es', 'zh', 'de', 'fr', 'ja', 'pt', 'ar', 'nl', 'ko', 'ru', 'vi'])
  assert.equal(normalizeLocale('es'), 'es')
  assert.equal(normalizeLocale('es-MX'), 'es')
  assert.equal(normalizeLocale('zh_Hans_CN'), 'zh')
  assert.equal(normalizeLocale('EN'), 'en')
  assert.equal(normalizeLocale('fr-CA'), 'fr')
  assert.equal(normalizeLocale('sv'), null)
  assert.equal(normalizeLocale(''), null)
  assert.equal(normalizeLocale(42), null)
  assert.equal(normalizeLocale('x'.repeat(40)), null)
})

test('reads and writes users.locale, refusing what it does not support', async () => {
  const calls = []
  let stored = null
  const storage = {
    query: async (sql, params) => {
      calls.push([sql, params])
      if (sql.startsWith('UPDATE')) { stored = params[1]; return { rows: [] } }
      return { rows: [{ locale: stored }] }
    },
  }
  assert.equal(await getLocale(storage, 'u1'), null)
  assert.equal(await setLocale(storage, 'u1', 'es-ES'), 'es')
  assert.equal(await getLocale(storage, 'u1'), 'es')
  assert.equal(await setLocale(storage, 'u1', 'tlh'), null)
  assert.equal(calls.filter(([sql]) => sql.startsWith('UPDATE')).length, 1)
})

test('reads null before the migration adds the column', async () => {
  const storage = { query: async () => { throw new Error('column "locale" does not exist') } }
  assert.equal(await getLocale(storage, 'u1'), null)
})
