// The deck render_slide and render_deck draw (mcp/index.js forDrawing): the
// slides drawn whole, the others with only their light elements. Needs no
// database.

const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const { forDrawing } = require('../mcp')

describe('the deck a slide is drawn from', () => {
  it('keeps the drawn slides whole, and only light elements on the others', () => {
    const deck = {
      title: 'Talk',
      slides: [
        { id: 's1', notes: 'n', elements: [{ id: 't', type: 'text' }, { id: 'h', type: 'html' }, { id: 'g', type: 'graph' }, { id: 'q', type: 'equation' }] },
        { id: 's2', elements: [{ id: 'h2', type: 'html' }, { id: 'i2', type: 'image' }] },
        { id: 's3', hidden: true, elements: [{ id: 't3', type: 'text' }, { id: 'm3', type: 'molecule' }, { id: 'tb3', type: 'table' }] },
      ],
    }
    const drawn = forDrawing(deck, ['s2'])
    assert.equal(drawn.title, 'Talk')
    assert.deepEqual(drawn.slides.map(s => s.id), ['s1', 's2', 's3'])
    assert.deepEqual(drawn.slides[0].elements.map(e => e.id), ['t', 'q'])
    assert.equal(drawn.slides[0].notes, 'n')
    assert.equal(drawn.slides[1], deck.slides[1])
    assert.deepEqual(drawn.slides[2].elements.map(e => e.id), ['t3', 'tb3'])
    assert.equal(drawn.slides[2].hidden, true)
    // The deck itself is left as it was
    assert.equal(deck.slides[0].elements.length, 4)
  })
})
