// @vitest-environment happy-dom
// Deck settings' Translations: adding, removing and swapping languages, and
// the guard on making a translation the language of the content
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import DeckLanguages, { contentLanguageChange } from './DeckLanguages'
import { textHash } from '../utils/translations'
import { tActive } from '../i18n'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const deck = () => ({
  title: 'Stars', lang: 'en', languages: ['es'],
  i18n: { es: { title: { t: 'Estrellas', s: textHash('Stars') } } },
  slides: [{ id: 's1', elements: [
    { id: 'e1', type: 'text', content: '<p>Hello</p>', i18n: { es: { content: { t: '<p>Hola</p>', s: textHash('<p>Hello</p>'), d: true } } } },
    { id: 'e2', type: 'shape', text: 'Box' },
  ] }],
})

let root, el, current, onReview, onSwapped, plan
function Harness({ initial }) {
  const [d, setD] = useState(initial)
  current = d
  return <DeckLanguages deck={d} onChange={u => setD(prev => u(prev))} onReview={onReview} onSwapped={onSwapped} {...plan} />
}
async function open(initial = deck()) {
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
  await act(async () => root.render(<Harness initial={initial} />))
}
const button = label => [...el.querySelectorAll('button')].find(b => b.textContent === label)

beforeEach(() => { onReview = vi.fn(); onSwapped = vi.fn(); plan = {} })
afterEach(() => { act(() => root.unmount()); el.remove(); vi.unstubAllGlobals() })

describe('Translations in deck settings', () => {
  it('lists each translation with its counts, and adds a language', async () => {
    await open()
    expect(el.querySelector('li[data-lang=es]').textContent).toContain('Spanish')
    expect(el.querySelector('.translation-counts').textContent).toBe('1 current · 1 drafts · 0 out of date · 1 missing')
    const add = el.querySelector('#deck-add-lang')
    expect([...add.options].some(o => o.value === 'es' || o.value === 'en')).toBe(false)
    await act(async () => { add.value = 'fr'; add.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(current.languages).toEqual(['es', 'fr'])
    expect(el.querySelector('li[data-lang=fr]')).toBeTruthy()
  })

  it('removes a language and its translations after a confirm that says so', async () => {
    const ask = vi.fn(() => false)
    vi.stubGlobal('confirm', ask)
    await open()
    await act(async () => button('Remove').click())
    expect(ask.mock.calls[0][0]).toBe('Remove Spanish? Its translations (2) and its box sizes are deleted.')
    expect(current.languages).toEqual(['es'])
    ask.mockReturnValue(true)
    await act(async () => button('Remove').click())
    expect(current.languages).toEqual([])
    expect(current.i18n).toBeUndefined()
    expect(current.slides[0].elements[0].i18n).toBeUndefined()
  })

  it('makes a translation the source language, keeping the old text as a translation', async () => {
    vi.stubGlobal('confirm', vi.fn(() => true))
    await open()
    await act(async () => button('Make this the source language').click())
    expect(current.lang).toBe('es')
    expect(current.languages).toEqual(['en'])
    expect(current.title).toBe('Estrellas')
    expect(current.slides[0].elements[0].content).toBe('<p>Hola</p>')
    expect(current.slides[0].elements[0].i18n.en.content.t).toBe('<p>Hello</p>')
    expect(onSwapped).toHaveBeenCalledWith('es')
    expect(el.querySelector('li[data-lang=en]').textContent).toContain('English')
  })

  it('opens the review table', async () => {
    await open()
    await act(async () => button('Review').click())
    expect(onReview).toHaveBeenCalledWith('es')
  })

  it('adds no language past its plan’s limit, and says so, but keeps the ones it has', async () => {
    plan = { limit: 1, planName: 'Free' }
    await open()
    expect(el.querySelector('#deck-add-lang').disabled).toBe(true)
    expect(el.querySelector('.translation-limit').textContent).toBe('This presentation is on the Free plan, which translates a presentation into 1 language. Pro and Team translate into as many as you like.')
    expect(button('Review')).toBeTruthy()
    plan = { limit: 2, planName: 'Free' }
    act(() => root.unmount()); el.remove()
    await open()
    expect(el.querySelector('#deck-add-lang').disabled).toBe(false)
    expect(el.querySelector('.translation-limit')).toBe(null)
  })

  it('needs a language of the content first', async () => {
    await open({ title: 'x', slides: [] })
    expect(el.textContent).toContain('Set the language of the content first')
    expect(el.querySelector('#deck-add-lang').disabled).toBe(true)
  })
})

describe('changing the language of the content', () => {
  const t = (k, v) => tActive(k, v)
  it('refuses a language the deck is translated into, pointing to the swap', () => {
    const r = contentLanguageChange(deck(), 'es', t, 'en')
    expect(r.update).toBeUndefined()
    expect(r.refused).toMatch(/already translated into Spanish.*Make this the source language/)
  })
  it('relabels to any other language, or clears it', () => {
    expect(contentLanguageChange(deck(), 'en-GB', t, 'en').update(deck()).lang).toBe('en-GB')
    expect('lang' in contentLanguageChange(deck(), null, t, 'en').update(deck())).toBe(false)
  })
})
