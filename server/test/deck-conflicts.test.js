// Conflicts between offline and online edits of a deck (services/deck-conflicts.js)

const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const { findConflicts } = require('../services/deck-conflicts')

const deck = (title, els, extra = {}) => ({ id: 'd', version: 3, title, ...extra, slides: [{ id: 's1', notes: 'n', elements: els }, { id: 's2', elements: [] }] })
const text = (id, content, x = 0) => ({ id, type: 'text', content, x })

describe('conflicts between offline and online edits', () => {
  it('finds a field both sides changed, saying which value the merge kept', () => {
    const base = deck('Talk', [text('a', 'Hi')])
    const found = findConflicts({
      base,
      offline: deck('Talk', [text('a', 'Hello from the train')]),
      online: deck('Talk', [text('a', 'Hello from the office')]),
      merged: deck('Talk', [text('a', 'Hello from the office')]),
    }, { device: 'Laptop', at: 'T' })
    assert.deepEqual(found, {
      'element:a': { at: 'T', device: 'Laptop', id: 'element:a', slideId: 's1', elementId: 'a', elementType: 'text',
        fields: { content: { offline: 'Hello from the train', online: 'Hello from the office', kept: 'online' } } },
    })
  })

  it('leaves out changes to different fields, the same change on both sides, and the server’s fields', () => {
    const base = deck('Talk', [text('a', 'Hi')])
    const found = findConflicts({
      base,
      offline: { ...deck('Offline', [text('a', 'Hi', 50)], { footer: 'f' }), version: 4 },
      online: { ...deck('Talk', [text('a', 'Changed')], { footer: 'f' }), version: 9 },
      merged: deck('Offline', [text('a', 'Changed', 50)], { footer: 'f' }),
    })
    assert.deepEqual(found, {})
  })

  it('finds deck and slide fields, and a field one side removed', () => {
    const base = deck('Talk', [])
    const off = deck('Offline', [])
    off.slides[0].notes = 'offline notes'
    const on = deck('Online', [])
    delete on.slides[0].notes
    const found = findConflicts({ base, offline: off, online: on, merged: off })
    assert.deepEqual(found.deck.fields, { title: { offline: 'Offline', online: 'Online', kept: 'offline' } })
    assert.equal(found['slide:s1'].fields.notes.offline, 'offline notes')
    assert.ok(!('online' in found['slide:s1'].fields.notes) || found['slide:s1'].fields.notes.online === undefined)
  })

  it('finds an element or slide deleted on one side and changed on the other', () => {
    const base = deck('Talk', [text('a', 'Hi'), text('b', 'Bye')])
    const offline = deck('Talk', [text('a', 'Hi'), text('b', 'Bye, edited')])
    offline.slides[1].elements = [text('c', 'new')]
    const online = { ...deck('Talk', [text('a', 'Hi')]) }
    online.slides = [online.slides[0]]
    const merged = deck('Talk', [text('a', 'Hi')])
    merged.slides = [merged.slides[0]]
    const found = findConflicts({ base, offline, online, merged })
    assert.deepEqual(found['element:b:deleted'].deleted, { by: 'online', item: text('b', 'Bye, edited'), index: 1 })
    assert.equal(found['slide:s2:deleted'].deleted.by, 'online')
    assert.equal(found['slide:s2:deleted'].deleted.index, 1)
    // Deleted on one side, unchanged on the other: nothing to choose
    const quiet = findConflicts({ base, offline: base, online, merged })
    assert.deepEqual(Object.keys(quiet), [])
  })
})
