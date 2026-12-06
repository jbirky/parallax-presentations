// The server's copy of the landing cards' translations is the client's
// (scripts/copy-gallery.js), and cards are translated only while they match
const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { text } = require('../../scripts/copy-gallery')
const { localizeCard, fieldName } = require('../i18n/gallery')

describe('gallery translations on the server', () => {
  it('is the same as the client’s catalogs (run node scripts/copy-gallery.js)', () => {
    assert.equal(fs.readFileSync(path.join(__dirname, '../i18n/gallery.json'), 'utf8'), text())
  })

  it('translates a card while its words match the English, and leaves the rest', () => {
    const g = require('../i18n/gallery.json')
    const card = { slug: 'venn', field: 'Mathematics', title: g.en.items.venn.title, desc: 'Changed.', tags: [...g.en.items.venn.tags] }
    const out = localizeCard(card, 'es')
    assert.equal(out.title, g.es.items.venn.title)
    assert.equal(out.desc, 'Changed.')
    assert.deepEqual(out.tags, g.es.items.venn.tags)
    assert.equal(out.field, 'Mathematics')
    assert.equal(out.fieldLabel, g.es.fields.Mathematics)
    assert.deepEqual(localizeCard(card, 'en'), { ...card, fieldLabel: 'Mathematics' })
    assert.equal(fieldName('Basket weaving', 'es'), 'Basket weaving')
    assert.equal(localizeCard({ slug: 'mine', title: 'Mine' }, 'es').title, 'Mine')
  })
})
