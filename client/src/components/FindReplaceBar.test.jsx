// @vitest-environment happy-dom
// Find and Replace: every element's prose, through the text-field registry
import { describe, it, expect, vi, afterEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import FindReplaceBar, { findMatches, replaceMatch, replaceAll } from './FindReplaceBar'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const deck = () => ({
  slides: [
    { id: 's1', elements: [
      { id: 't', type: 'text', content: '<p>The <b>cat</b> sat. <span data-math-latex="cat">cat</span></p>' },
      { id: 'c', type: 'code', content: 'cat = 1' },
      { id: 'sh', type: 'shape', text: 'Cat box' },
    ] },
    { id: 's2', elements: [
      { id: 'tl', type: 'timeline', items: [{ id: 'a', label: 'A cat', description: 'cats' }] },
      { id: 'p', type: 'poll', question: 'Pick', options: ['dog', 'cat'] },
      { id: 'm', type: 'markdown', content: 'cat' },
      { id: 'h', type: 'html', content: 'cat' },
    ] },
  ],
})

describe('findMatches', () => {
  it('finds text boxes, code and shapes as before, and now timelines and polls', () => {
    const found = findMatches(deck(), 'cat', false).map(m => `${m.elementId}:${m.path.join('.')}`)
    expect(found).toEqual(['t:content', 't:content', 'c:content', 'sh:text', 'tl:items.0.label', 'tl:items.0.description', 'p:options.1'])
    expect(findMatches(deck(), 'Cat', true).map(m => m.elementId)).toEqual(['sh'])
  })
})

describe('replacing', () => {
  it('replaces one match where it is', () => {
    const d = deck()
    const [, second] = findMatches(d, 'cat', false).filter(m => m.elementId === 'tl' || m.elementId === 'p')
    const slides = replaceMatch(d, second, 'cat', 'bird', false)
    expect(slides[1].elements[0].items[0]).toMatchObject({ label: 'A cat', description: 'birds' })
    expect(d.slides[1].elements[0].items[0].description).toBe('cats')
    expect(slides[0]).toBe(d.slides[0])
  })

  it('replaces only the chosen occurrence in a text box', () => {
    const d = deck()
    const m = findMatches(d, 'cat', false).filter(x => x.elementId === 't')[1]
    const html = replaceMatch(d, m, 'cat', 'dog', false)[0].elements[0].content
    expect(html).toContain('<b>cat</b>')
    expect(html).toContain('>dog</span>')
  })

  it('replaces every match, leaving Markdown and embeds alone', () => {
    const slides = replaceAll(deck(), 'cat', 'dog', false)
    expect(slides[0].elements[0].content).toContain('<b>dog</b>')
    expect(slides[0].elements[1].content).toBe('dog = 1')
    expect(slides[0].elements[2].text).toBe('dog box')
    expect(slides[1].elements[0].items[0]).toMatchObject({ label: 'A dog', description: 'dogs' })
    expect(slides[1].elements[1].options).toEqual(['dog', 'dog'])
    expect(slides[1].elements[2].content).toBe('cat')
    expect(slides[1].elements[3].content).toBe('cat')
  })

  it('takes replacement text literally', () => {
    const slides = replaceAll(deck(), 'Pick', '$& $1', true)
    expect(slides[1].elements[1].question).toBe('$& $1')
  })
})

describe('the bar', () => {
  let root, el
  afterEach(() => { act(() => root.unmount()); el.remove() })

  it('counts matches in poll options', async () => {
    el = document.createElement('div')
    document.body.appendChild(el)
    root = createRoot(el)
    const onUpdate = vi.fn()
    await act(async () => root.render(<FindReplaceBar presentation={deck()} onUpdatePresentation={onUpdate} currentSlideIndex={0} onNavigateToSlide={() => {}} onClose={() => {}} />))
    const [find] = el.querySelectorAll('input')
    const setValue = (input, v) => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, v)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }
    await act(async () => setValue(find, 'dog'))
    expect(el.querySelector('.find-count').textContent).toBe('1/1')
  })
})
