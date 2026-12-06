// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// How many languages a presentation can be translated into (deck.languages,
// utils/translations.js), by its owner's plan, or its team's: a plan's
// maxTranslations (plans.js), with no limit when it has none or off the
// cloud. A save that adds a language past it is refused; languages a deck
// already has are kept, so one made before (or on a plan since left) can
// still be edited, and its languages removed.

const { planFor } = require('./plans')

const IS_CLOUD = process.env.PARALLAX_MODE === 'cloud'

const code = tag => (typeof tag === 'string' ? tag.trim().toLowerCase() : '')

// The languages a deck is translated into, without its own
function languagesOf(deck) {
  const own = code(deck?.lang)
  const out = []
  for (const tag of Array.isArray(deck?.languages) ? deck.languages : []) {
    const c = code(tag)
    if (c && c !== own && !out.includes(c)) out.push(c)
  }
  return out
}

// The plan's limit, or null for none
function translationLimit(planId, { cloud = IS_CLOUD } = {}) {
  if (!cloud) return null
  const n = planFor(planId).maxTranslations
  return Number.isInteger(n) ? n : null
}

// The languages `after` has that `before` didn't. A language made the
// source in place of another ("Make this the source language") isn't added.
function addedLanguages(before, after) {
  const had = languagesOf(before)
  return languagesOf(after).filter(c => !had.includes(c) && c !== code(before?.lang))
}

// The plan a presentation is on: its team's, or its owner's
async function deckPlan(storage, id) {
  if (!IS_CLOUD || !storage.query) return null
  const { rows } = await storage.query(
    `SELECT CASE WHEN p.team_id IS NULL THEN u.plan ELSE t.plan END AS plan
       FROM presentations p LEFT JOIN users u ON u.id = p.user_id LEFT JOIN teams t ON t.id = p.team_id
      WHERE p.id = $1`, [id])
  return rows[0]?.plan ?? null
}

// Why a deck going from `before` to `after` is refused, as { message, code,
// vars }, or null when it isn't
function translationLimitProblem(planId, before, after, opts) {
  const limit = translationLimit(planId, opts)
  if (limit === null) return null
  if (!addedLanguages(before, after).length || languagesOf(after).length <= limit) return null
  const plan = planFor(planId).name
  return {
    code: 'translation_limit',
    vars: { plan, count: limit },
    message: `This presentation is on the ${plan} plan, which translates a presentation into ${limit} language${limit === 1 ? '' : 's'}. Pro and Team translate into as many as you like. Remove a language to add another.`,
  }
}

module.exports = { languagesOf, addedLanguages, deckPlan, translationLimit, translationLimitProblem }
