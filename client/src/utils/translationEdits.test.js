// Editing a deck in one of its translations: changes to the deck as it reads
// there become translations and boxes, and anything else is refused
import { describe, it, expect } from 'vitest'
import { translatedEdit } from './translationEdits'
import { localizeDeck, textHash, translationSegments } from './translations'

const deck = () => ({
  id: 'd', title: 'Stars', lang: 'en', languages: ['es'], theme: 'black',
  slides: [
    { id: 's1', notes: 'Say hello', elements: [
      { id: 'e1', type: 'text', x: 10, y: 20, width: 300, height: 80, content: '<p>Hello</p>', i18n: { es: { content: { t: '<p>Hola</p>', s: textHash('<p>Hello</p>'), d: true } } } },
      { id: 'e2', type: 'table', x: 0, y: 200, width: 400, height: 100, data: [['Name', 'Mass'], ['Sun', '1']] },
      { id: 'e3', type: 'poll', x: 500, y: 200, width: 300, height: 200, question: 'Which?', options: ['Red', 'Blue'] },
    ] },
    { id: 's2', elements: [] },
  ],
})

// The editor's change to the Spanish view, applied
function edit(source, fn) {
  const view = localizeDeck(source, 'es')
  return translatedEdit(source, 'es', view, fn(view))
}
const mapEl = (view, id, fn) => ({ ...view, slides: view.slides.map(s => ({ ...s, elements: s.elements.map(el => (el.id === id ? fn(el) : el)) })) })

describe('translatedEdit', () => {
  it('writes typing in a text box as its translation, reviewed', () => {
    const src = deck()
    const { deck: out, refused } = edit(src, v => mapEl(v, 'e1', el => ({ ...el, content: '<p>¡Hola!</p>' })))
    expect(refused).toBe(false)
    expect(out.slides[0].elements[0].content).toBe('<p>Hello</p>')
    expect(out.slides[0].elements[0].i18n.es.content).toEqual({ t: '<p>¡Hola!</p>', s: textHash('<p>Hello</p>') })
  })

  it('writes a table cell, a poll option, notes and the title', () => {
    let src = deck()
    src = edit(src, v => mapEl(v, 'e2', el => ({ ...el, data: [['Nombre', 'Mass'], ['Sun', '1']] }))).deck
    src = edit(src, v => mapEl(v, 'e3', el => ({ ...el, options: ['Rojo', 'Blue'] }))).deck
    src = edit(src, v => ({ ...v, slides: v.slides.map((s, i) => (i === 0 ? { ...s, notes: 'Di hola' } : s)) })).deck
    src = edit(src, v => ({ ...v, title: 'Estrellas' })).deck
    expect(src.slides[0].elements[1].data[0][0]).toBe('Name')
    const segs = translationSegments(src, 'es')
    const t = key => segs.find(s => s.pathKey === key)?.translation
    expect([t('data.0.0'), t('options.0'), t('notes'), t('title')]).toEqual(['Nombre', 'Rojo', 'Di hola', 'Estrellas'])
    expect(src.title).toBe('Stars')
  })

  it('writes a move or resize as the box in that language, and drops it back where the source has it', () => {
    const src = deck()
    const moved = edit(src, v => mapEl(v, 'e2', el => ({ ...el, x: 40, height: 140 })))
    expect(moved.refused).toBe(false)
    expect(moved.deck.slides[0].elements[1]).toMatchObject({ x: 0, height: 100 })
    expect(moved.deck.slides[0].elements[1].i18n.es._box).toEqual({ x: 40, y: 200, width: 400, height: 140 })
    const back = edit(moved.deck, v => mapEl(v, 'e2', el => ({ ...el, x: 0, height: 100 })))
    expect(back.deck.slides[0].elements[1].i18n).toBeUndefined()
  })

  it('refuses structure: elements and slides added, removed or moved, properties, settings', () => {
    const src = deck()
    const cases = [
      v => mapEl(v, 'e1', el => ({ ...el, color: 'red' })),
      v => mapEl(v, 'e2', el => ({ ...el, data: [...el.data, ['Moon', '0']] })),
      v => mapEl(v, 'e3', el => ({ ...el, options: ['Red'] })),
      v => ({ ...v, slides: v.slides.map((s, i) => (i === 0 ? { ...s, elements: s.elements.slice(1) } : s)) }),
      v => ({ ...v, slides: v.slides.map((s, i) => (i === 0 ? { ...s, elements: [...s.elements, { id: 'n', type: 'text', content: '<p>x</p>' }] } : s)) }),
      v => ({ ...v, slides: [...v.slides].reverse() }),
      v => ({ ...v, slides: [...v.slides, { id: 's3', elements: [] }] }),
      v => ({ ...v, slides: v.slides.map((s, i) => (i === 0 ? { ...s, layout: 'two-column' } : s)) }),
      v => ({ ...v, theme: 'white' }),
      v => mapEl({ ...v, theme: 'white' }, 'e1', el => ({ ...el, content: '<p>Hola</p>!' })),
    ]
    for (const fn of cases) {
      const r = edit(src, fn)
      expect(r.refused).toBe(true)
      expect(r.deck).toBe(src)
    }
  })

  it('takes no change as nothing to do', () => {
    const src = deck()
    expect(edit(src, v => v)).toEqual({ deck: src, refused: false })
  })
})
