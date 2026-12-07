// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Choosing between the two sides of a conflict between edits made offline in
// the desktop app and edits made on the site meanwhile. The conflicts are in
// the presentation's document, in doc.getMap('conflicts'); the desktop app
// finds them as it syncs (server/services/deck-conflicts.js says what an
// entry holds).

const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key)

// The conflicts in a document, oldest first
export function conflictsIn(doc) {
  if (!doc) return []
  const map = doc.getMap('conflicts')
  return [...map.values()].filter(e => e && typeof e === 'object' && e.id).sort((a, b) => String(a.at).localeCompare(String(b.at)))
}

function withFields(obj, fields, choice) {
  const next = { ...obj }
  for (const [key, sides] of Object.entries(fields || {})) {
    if (key === 'id' || key === 'elements' || key === 'slides') continue
    if (has(sides, choice) && sides[choice] !== undefined) next[key] = sides[choice]
    else delete next[key]
  }
  return next
}

// The deck with `choice` ('offline' or 'online') of conflict `entry` in it.
// The side the merge kept is already there; choosing a deleted slide or
// element's other side puts it back where it stood.
export function resolveConflict(deck, entry, choice) {
  if (!deck || !entry) return deck
  const slides = deck.slides || []
  if (entry.deleted) {
    if (choice === entry.deleted.by) return deck
    const { item, index } = entry.deleted
    if (!item || typeof item !== 'object') return deck
    if (!entry.elementId) {
      if (slides.some(s => s.id === item.id)) return deck
      const next = [...slides]
      next.splice(Math.min(Math.max(0, index | 0), next.length), 0, item)
      return { ...deck, slides: next }
    }
    return {
      ...deck,
      slides: slides.map(s => {
        if (s.id !== entry.slideId || (s.elements || []).some(el => el.id === item.id)) return s
        const elements = [...(s.elements || [])]
        elements.splice(Math.min(Math.max(0, index | 0), elements.length), 0, item)
        return { ...s, elements }
      }),
    }
  }
  if (!entry.slideId) return withFields(deck, entry.fields, choice)
  return {
    ...deck,
    slides: slides.map(s => {
      if (s.id !== entry.slideId) return s
      if (!entry.elementId) return { ...withFields(s, entry.fields, choice), elements: s.elements }
      return { ...s, elements: (s.elements || []).map(el => (el.id === entry.elementId ? withFields(el, entry.fields, choice) : el)) }
    }),
  }
}

// A short look at a field's value, for the panel
export function preview(value, max = 90) {
  if (value === undefined || value === null || value === '') return null
  let text = typeof value === 'string'
    ? value.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim()
    : JSON.stringify(value)
  if (text.length > max) text = `${text.slice(0, max - 1)}…`
  return text
}
