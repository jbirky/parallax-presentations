// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The landing page's example and template cards in the reader's language.
// Their words come from the server (landing_examples, arranged in /admin), in
// English; the gallery catalog (locales/<lang>/gallery.json) holds their
// translations by slug. A card's title, description and tags are each
// translated only while they still say what the catalog's English says, so
// a card edited in /admin shows as written until the catalog catches up,
// never under an old translation.

import en from '../i18n/locales/en/gallery.json'

const sameList = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i])

// A subject's name, for filter buttons and card labels (filters keep the
// English name as their key)
export const fieldName = (field, t) => (field && Object.hasOwn(en.fields, field) ? t(`gallery.fields.${field}`) : field)

// A card with its words translated where the catalog has them; `field` stays
// English, for filtering, and `fieldLabel` is its name to show
export function localizeCard(card, t) {
  const src = Object.hasOwn(en.items, card.slug) ? en.items[card.slug] : null
  const out = { ...card, fieldLabel: fieldName(card.field, t) }
  if (!src) return out
  const key = `gallery.items.${card.slug}`
  if (src.title === card.title) out.title = t(`${key}.title`)
  if (src.desc === card.desc) out.desc = t(`${key}.desc`)
  if (sameList(src.tags, card.tags)) {
    const tags = t(`${key}.tags`)
    if (Array.isArray(tags) && tags.length === card.tags.length) out.tags = tags
  }
  return out
}
