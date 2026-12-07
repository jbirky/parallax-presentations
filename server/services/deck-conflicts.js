// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Conflicts between edits made offline in the desktop app and edits made on
// the site meanwhile (level 2 of offline sync). Yjs merges the two as it
// merges two people editing at once: changes to different fields both stay,
// and a field both sides changed goes to one of them. Here the losing value
// is kept, so the person can choose (client/src/components/ConflictPanel.jsx).
//
// Compared, field by field, are four decks: base (as the site last confirmed
// it, before the offline edits), offline (base and the edits made here),
// online (base and what the site changed meanwhile) and merged (both, as
// the document now holds them). A field is whole: a text box's text is one
// field, as is its x.
//
// Conflicts live in the document itself, in doc.getMap('conflicts'), so
// whoever opens the presentation next, here or on the site, sees them, and
// choosing removes them for everyone. readDeck doesn't read that map, so
// conflicts never reach the deck's JSON, exports or versions.
//
//   id → { id, at, device, slideId, elementId, elementType,
//          fields: { key: { offline, online, kept: 'offline' | 'online' } } }
//      | { id, at, device, slideId, elementId, elementType,
//          deleted: { by: 'offline' | 'online', item, index } }
//
// A value missing from fields[key].offline/online means that side removed
// the field. deleted: one side deleted a slide or element the other changed;
// item is the changed one, as that side left it, and index where it stood.

const { META_KEYS, UNTRACKED_KEYS, deepEqual } = require('./deck-doc')

const DECK_SKIP = new Set([...META_KEYS, ...UNTRACKED_KEYS, 'slides'])
const deckField = key => !DECK_SKIP.has(key)
const slideField = key => key !== 'elements' && key !== 'id'
const elementField = key => key !== 'id'
const isObject = v => v !== null && typeof v === 'object'
const byId = list => new Map((Array.isArray(list) ? list : []).filter(isObject).map((x, i) => [String(x.id), { item: x, index: i }]))
const differs = (a, b) => !deepEqual(a, b)

// The fields of one object that both sides changed, to different values
function clashing(base, offline, online, merged, include) {
  const keys = new Set([base, offline, online].flatMap(o => Object.keys(o || {})))
  const fields = {}
  for (const key of keys) {
    if (!include(key)) continue
    const b = base?.[key]
    const off = offline?.[key]
    const on = online?.[key]
    if (differs(b, off) && differs(b, on) && differs(off, on)) {
      fields[key] = { offline: off, online: on, kept: deepEqual(merged?.[key], off) ? 'offline' : 'online' }
    }
  }
  return Object.keys(fields).length ? fields : null
}

// The conflicts between the offline and online edits of base, as entries
// for doc.getMap('conflicts'), keyed by id
function findConflicts({ base, offline, online, merged }, { device = null, at = new Date().toISOString() } = {}) {
  const found = {}
  const add = entry => { found[entry.id] = { at, device, ...entry } }

  const deckFields = clashing(base, offline, online, merged, deckField)
  if (deckFields) add({ id: 'deck', slideId: null, elementId: null, fields: deckFields })

  const baseSlides = byId(base?.slides)
  const offSlides = byId(offline?.slides)
  const onSlides = byId(online?.slides)
  const mergedSlides = byId(merged?.slides)
  for (const [slideId, { item: b }] of baseSlides) {
    const off = offSlides.get(slideId)
    const on = onSlides.get(slideId)
    // Deleted on one side, changed on the other, and gone from the merge
    if (!off || !on) {
      const kept = off || on
      if (kept && differs(b, kept.item) && !mergedSlides.has(slideId)) {
        add({ id: `slide:${slideId}:deleted`, slideId, elementId: null, deleted: { by: off ? 'online' : 'offline', item: kept.item, index: kept.index } })
      }
      continue
    }
    const fields = clashing(b, off.item, on.item, mergedSlides.get(slideId)?.item, slideField)
    if (fields) add({ id: `slide:${slideId}`, slideId, elementId: null, fields })

    const baseEls = byId(b.elements)
    const offEls = byId(off.item.elements)
    const onEls = byId(on.item.elements)
    const mergedEls = byId(mergedSlides.get(slideId)?.item?.elements)
    for (const [elementId, { item: be }] of baseEls) {
      const offEl = offEls.get(elementId)
      const onEl = onEls.get(elementId)
      if (!offEl || !onEl) {
        const kept = offEl || onEl
        if (kept && differs(be, kept.item) && !mergedEls.has(elementId)) {
          add({ id: `element:${elementId}:deleted`, slideId, elementId, elementType: kept.item.type || null, deleted: { by: offEl ? 'online' : 'offline', item: kept.item, index: kept.index } })
        }
        continue
      }
      const elFields = clashing(be, offEl.item, onEl.item, mergedEls.get(elementId)?.item, elementField)
      if (elFields) add({ id: `element:${elementId}`, slideId, elementId, elementType: be.type || null, fields: elFields })
    }
  }
  return found
}

module.exports = { findConflicts }
