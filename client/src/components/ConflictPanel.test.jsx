// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import * as Y from 'yjs'
import ConflictPanel from './ConflictPanel'
import { resolveConflict, preview } from '../utils/deckConflicts'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const DECK = {
  title: 'Talk',
  slides: [
    { id: 's1', elements: [{ id: 'a', type: 'text', content: '<p>Hello from the office</p>', x: 10 }] },
    { id: 's2', elements: [{ id: 'k', type: 'text', content: 'keep' }] },
  ],
}
const TEXT = {
  id: 'element:a', at: '2026-12-06T10:00:00.000Z', device: 'Laptop', slideId: 's1', elementId: 'a', elementType: 'text',
  fields: { content: { offline: '<p>Hello from the train</p>', online: '<p>Hello from the office</p>', kept: 'online' } },
}
const GONE = {
  id: 'element:b:deleted', at: '2026-12-06T10:00:01.000Z', device: 'Laptop', slideId: 's2', elementId: 'b', elementType: 'text',
  deleted: { by: 'online', item: { id: 'b', type: 'text', content: 'edited offline' }, index: 0 },
}

function docWith(...entries) {
  const doc = new Y.Doc()
  for (const e of entries) doc.getMap('conflicts').set(e.id, e)
  return doc
}

async function render(props) {
  const el = document.createElement('div')
  document.body.appendChild(el)
  const root = createRoot(el)
  await act(async () => root.render(<ConflictPanel deck={DECK} onChoose={() => {}} {...props} />))
  const button = text => [...el.querySelectorAll('button')].find(b => b.textContent.trim() === text)
  return { el, root, button }
}
const click = async b => { await act(async () => { b.click() }) }

beforeEach(() => { document.body.innerHTML = '' })

describe('the conflict panel', () => {
  it('shows nothing without conflicts', async () => {
    const { el } = await render({ doc: new Y.Doc() })
    expect(el.innerHTML).toBe('')
  })

  it('lists each conflict, both sides and which the merge kept, and offers a choice', async () => {
    const doc = docWith(TEXT, GONE)
    const onChoose = vi.fn()
    const onGoToSlide = vi.fn()
    const { el, button } = await render({ doc, onChoose, onGoToSlide })
    expect(el.textContent).toContain('2 conflicts with the site')
    await click(button('Show'))
    const [first, second] = el.querySelectorAll('li')
    expect(first.textContent).toContain('Slide 1 · text')
    expect(first.textContent).toContain('Offline on Laptop: Hello from the train')
    expect(first.textContent).toContain('On the site: Hello from the office · kept now')
    expect(second.textContent).toContain('Deleted on the site, but changed offline.')
    await click([...first.querySelectorAll('button')].find(b => b.textContent === 'Keep offline'))
    expect(onChoose).toHaveBeenCalledWith(TEXT, 'offline')
    await click([...second.querySelectorAll('button')].find(b => b.textContent === 'Put it back'))
    expect(onChoose).toHaveBeenCalledWith(GONE, 'offline')
    await click([...first.querySelectorAll('button')].find(b => b.textContent === 'Go to slide'))
    expect(onGoToSlide).toHaveBeenCalledWith(0)
  })

  it('follows the document: a choice made elsewhere removes the conflict', async () => {
    const doc = docWith(TEXT)
    const { el } = await render({ doc })
    expect(el.textContent).toContain('1 conflict with the site')
    await act(async () => { doc.getMap('conflicts').delete(TEXT.id) })
    expect(el.innerHTML).toBe('')
  })

  it('offers no choice to someone who can only view', async () => {
    const { el, button } = await render({ doc: docWith(TEXT), readOnly: true })
    await click(button('Show'))
    expect(button('Keep offline')).toBeUndefined()
  })
})

describe('choosing a side', () => {
  it('puts the chosen value in the field, or leaves the deck as the merge left it', () => {
    const mine = resolveConflict(DECK, TEXT, 'offline')
    expect(mine.slides[0].elements[0].content).toBe('<p>Hello from the train</p>')
    expect(mine.slides[0].elements[0].x).toBe(10)
    expect(mine.slides[1]).toBe(DECK.slides[1])
    expect(resolveConflict(DECK, TEXT, 'online').slides[0].elements[0].content).toBe('<p>Hello from the office</p>')
  })

  it('removes a field the chosen side had removed', () => {
    const entry = { ...TEXT, fields: { x: { online: 5, kept: 'online' } } }
    expect('x' in resolveConflict(DECK, entry, 'offline').slides[0].elements[0]).toBe(false)
  })

  it('changes deck and slide fields', () => {
    expect(resolveConflict(DECK, { id: 'deck', slideId: null, fields: { title: { offline: 'Mine', online: 'Talk' } } }, 'offline').title).toBe('Mine')
    const slide = resolveConflict(DECK, { id: 'slide:s2', slideId: 's2', fields: { notes: { offline: 'n', online: 'm' } } }, 'online')
    expect(slide.slides[1].notes).toBe('m')
    expect(slide.slides[1].elements).toBe(DECK.slides[1].elements)
  })

  it('puts a deleted element or slide back where it stood, once', () => {
    const back = resolveConflict(DECK, GONE, 'offline')
    expect(back.slides[1].elements.map(e => e.id)).toEqual(['b', 'k'])
    expect(resolveConflict(back, GONE, 'offline')).toEqual(back)
    expect(resolveConflict(DECK, GONE, 'online')).toBe(DECK)
    const slideGone = { id: 'slide:s9:deleted', slideId: 's9', elementId: null, deleted: { by: 'offline', item: { id: 's9', elements: [] }, index: 1 } }
    expect(resolveConflict(DECK, slideGone, 'online').slides.map(s => s.id)).toEqual(['s1', 's9', 's2'])
  })

  it('previews text without markup, and long values cut short', () => {
    expect(preview('<p>Hi &amp; <b>bye</b></p>')).toBe('Hi & bye')
    expect(preview('')).toBeNull()
    expect(preview('x'.repeat(200)).length).toBe(90)
    expect(preview({ a: 1 })).toBe('{"a":1}')
  })
})
