// How many languages a presentation can be translated into, by its plan:
// one on Free, no limit on Pro and Team, none off the cloud, and languages a
// deck already has kept
const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const { translationLimit, translationLimitProblem, addedLanguages } = require('../services/translation-limit')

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
})
