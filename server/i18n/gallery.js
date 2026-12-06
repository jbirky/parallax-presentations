// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The landing cards' words in a reader's language, for the example and
// template pages (services/site-pages.js), as client/src/utils/galleryText.js
// has them for the landing page: by slug, from the gallery catalogs (copied
// here by scripts/copy-gallery.js), each of a card's title, description and
// tags only while it still says what the catalog's English says.

const catalogs = require('./gallery.json')

const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k)
const sameList = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i])

// A subject's name in `lang`, or as it is
function fieldName(field, lang) {
  const en = catalogs.en
  if (!field || !own(en.fields, field)) return field
  const cat = catalogs[lang]
  return (cat && own(cat.fields, field) && cat.fields[field]) || field
}

// A card ({ slug, field, title, desc, tags, … }) with its words in `lang`
// where the catalog has them; `field` stays English, `fieldLabel` is shown
function localizeCard(card, lang) {
  const out = { ...card, fieldLabel: fieldName(card.field, lang) }
  const src = own(catalogs.en.items, card.slug) ? catalogs.en.items[card.slug] : null
  const cat = lang && lang !== 'en' && own(catalogs, lang) ? catalogs[lang] : null
  const item = cat && own(cat.items, card.slug) ? cat.items[card.slug] : null
  if (!src || !item) return out
  if (src.title === card.title && item.title) out.title = item.title
  if (src.desc === card.desc && item.desc) out.desc = item.desc
  if (sameList(src.tags, card.tags) && Array.isArray(item.tags) && item.tags.length === card.tags.length) out.tags = item.tags
  return out
}

module.exports = { localizeCard, fieldName }
