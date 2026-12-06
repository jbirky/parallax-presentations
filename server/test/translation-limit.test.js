// How many languages a presentation can be translated into, by its plan:
// one on Free, no limit on Pro and Team, none off the cloud, and languages a
// deck already has kept
const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const { translationLimit, translationLimitProblem, addedLanguages } = require('../services/translation-limit')
const plans = require('../services/plans')

const cloud = { cloud: true }
const deck = (lang, languages) => ({ lang, languages })

describe('translation limit', () => {
  it('is one language on Free and for guests, none on Pro and Team, and none self-hosted', () => {
    assert.equal(translationLimit('free', cloud), 1)
    assert.equal(translationLimit(null, cloud), 1)
    assert.equal(translationLimit('guest', cloud), 1)
    assert.equal(translationLimit('pro', cloud), null)
    assert.equal(translationLimit('team', cloud), null)
    assert.equal(translationLimit('free', { cloud: false }), null)
  })

  it('refuses a second language on Free, with its code and plan', () => {
    assert.equal(translationLimitProblem('free', deck('en', []), deck('en', ['es']), cloud), null)
    const problem = translationLimitProblem('free', deck('en', ['es']), deck('en', ['es', 'fr']), cloud)
    assert.equal(problem.code, 'translation_limit')
    assert.deepEqual(problem.vars, { plan: 'Free', count: 1 })
    assert.match(problem.message, /1 language\b/)
    assert.equal(translationLimitProblem('pro', deck('en', ['es']), deck('en', ['es', 'fr', 'de']), cloud), null)
  })

  it('keeps languages a deck already has, and counts neither the same language twice nor a swapped source', () => {
    assert.equal(translationLimitProblem('free', deck('en', ['es', 'fr']), deck('en', ['es', 'fr']), cloud), null)
    assert.equal(translationLimitProblem('free', deck('en', ['es', 'fr']), deck('en', ['es']), cloud), null)
    assert.equal(translationLimitProblem('free', deck('en', ['es']), deck('en', ['es', 'ES', 'en']), cloud), null)
    assert.deepEqual(addedLanguages(deck('en', ['es']), deck('es', ['en'])), [])
    assert.ok(translationLimitProblem('free', deck('en', ['es', 'fr']), deck('en', ['es', 'de']), cloud))
  })

  it('takes the plans table’s limit, which admins edit, and the built-in one before migration 054', async () => {
    const row = (id, extra) => ({ id, name: id, storage_bytes: 1e8, max_presentations: null, max_file_bytes: null, stripe_price_id: null, price_label: null, public: true, sort_order: 0, ...extra })
    const storage = rows => ({ query: async sql => {
      if (/to_regclass\('plans'\)/.test(sql)) return { rows: [{ ok: true }] }
      if (/to_regclass\('plan_prices'\)/.test(sql)) return { rows: [{ priced: false }] }
      return { rows }
    } })
    try {
      await plans.loadPlans(storage([row('free', { max_translations: 3 }), row('pro', { max_translations: null })]))
      assert.equal(translationLimit('free', cloud), 3)
      assert.equal(translationLimit('pro', cloud), null)
      await plans.loadPlans(storage([row('free'), row('pro')]))
      assert.equal(translationLimit('free', cloud), 1)
      assert.equal(translationLimit('pro', cloud), null)
    } finally {
      await plans.loadPlans(storage([row('free', { max_translations: 1 }), row('pro', { max_translations: null }), row('team', { max_translations: null }), row('guest', { max_translations: 1 })]))
    }
  })
})
