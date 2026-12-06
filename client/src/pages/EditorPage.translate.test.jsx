// @vitest-environment happy-dom
// Editing a deck in one of its translations: the slides show it, words and
// boxes write translations, and changes to the slides themselves are refused
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { textHash } from '../utils/translations'

vi.hoisted(() => vi.stubEnv('VITE_PARALLAX_MODE', 'cloud'))

const saved = { id: 'p1', title: 'Stars', theme: 'black', version: 1, lang: 'en', languages: ['es'],
  i18n: { es: { title: { t: 'Estrellas', s: textHash('Stars') } } },
  slides: [
    { id: 's1', notes: 'Say hello', background: { type: 'color', color: '#1e1e2e' }, elements: [
      { id: 't', type: 'text', x: 60, y: 150, width: 840, height: 120, zIndex: 1, content: '<p>Hello</p>',
        i18n: { es: { content: { t: '<p>Hola</p>', s: textHash('<p>Hello</p>'), d: true } } } },
      { id: 'b', type: 'shape', shape: 'rect', x: 100, y: 320, width: 200, height: 80, zIndex: 2, text: 'Box' },
    ] },
    { id: 's2', background: { type: 'color', color: '#ff0000' }, elements: [] },
  ] }

vi.mock('../utils/api', () => ({
  api: new Proxy({}, { get: (api, name) => api[name] ?? (api[name] = vi.fn(async () => null)) }),
  getAuthToken: async () => 'token',
}))
vi.mock('../utils/liveDeck', () => ({
  connectLive: vi.fn(({ onRefused }) => { queueMicrotask(onRefused); return { disconnect: () => {} } }),
}))
import { api } from '../utils/api'
import EditorPage from './EditorPage'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let root, el
async function open() {
  api.getPresentation.mockImplementation(async () => structuredClone(saved))
  api.getCollaborators.mockResolvedValue({ role: 'owner', you: 'u-me', inviteToken: null, people: [] })
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
  await act(async () => root.render(<EditorPage presentationId="p1" onGoHome={() => {}} />))
  await act(async () => { await vi.runOnlyPendingTimersAsync() })
}
const press = async (key, extra = {}) => act(async () => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra })))
const onCanvas = () => [...el.querySelectorAll('.slide-canvas [data-element-id]')]
const thumbs = () => el.querySelectorAll('.slide-item').length
const switcher = () => el.querySelector('select[aria-label="Editing language"]')
const choose = async (select, value) => act(async () => { select.value = value; select.dispatchEvent(new Event('change', { bubbles: true })) })
const setValue = async (input, value) => act(async () => {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value').set.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
})
// The deck as last saved
async function lastSaved() {
  await act(async () => { await vi.advanceTimersByTimeAsync(2000) })
  const calls = api.updatePresentation.mock.calls
  return calls[calls.length - 1][1]
}

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers()
  vi.clearAllMocks()
  vi.stubGlobal('fetch', vi.fn(async () => new Response('[]')))
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  act(() => root.unmount())
  el.remove()
  vi.useRealTimers()
})

describe('editing a translation', () => {
  it('shows the slides in the language chosen, with a banner saying what can change there', async () => {
    await open()
    expect([...switcher().options].map(o => o.textContent)).toEqual(['English (source)', 'Spanish'])
    expect(el.querySelector('.translation-banner')).toBeNull()
    await choose(switcher(), 'es')
    expect(onCanvas()[0].textContent).toBe('Hola')
    expect(el.querySelector('.title-input').value).toBe('Estrellas')
    expect(el.querySelector('.translation-banner').textContent).toContain('Editing Spanish: words and box sizes only. Switch to English to change the slides.')
    // The texts to check in Spanish, on the switch
    expect(el.querySelector('.translation-attention').textContent).toBe('1 to check')
    await act(async () => [...el.querySelectorAll('.translation-banner button')].find(b => b.textContent === 'Switch to English').click())
    expect(onCanvas()[0].textContent).toBe('Hello')
  })

  it('writes words as translations and moves as boxes in that language, leaving the source as it was', async () => {
    await open()
    await choose(switcher(), 'es')
    await setValue(el.querySelector('.title-input'), 'Las estrellas')
    await press('a', { ctrlKey: true })
    await press('ArrowRight')
    const deck = await lastSaved()
    expect(deck.title).toBe('Stars')
    expect(deck.i18n.es.title).toEqual({ t: 'Las estrellas', s: textHash('Stars') })
    const [t, b] = deck.slides[0].elements
    expect([t.x, b.x]).toEqual([60, 100])
    expect(t.i18n.es._box.x).toBeGreaterThan(60)
    expect(b.i18n.es._box.x).toBeGreaterThan(100)
    expect(onCanvas()[1].style.left).toBe(`${b.i18n.es._box.x}px`)
    // Still the source's in English
    await choose(switcher(), '')
    expect(onCanvas()[1].style.left).toBe('100px')
  })

  it('shows the selected element’s draft, and confirms it', async () => {
    await open()
    await choose(switcher(), 'es')
    await act(async () => onCanvas()[0].dispatchEvent(new MouseEvent('mousedown', { bubbles: true, clientX: 100, clientY: 200 })))
    await act(async () => document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })))
    expect(el.querySelector('.translation-badge[data-status=draft]').textContent).toBe('Draft — machine translated')
    await act(async () => [...el.querySelectorAll('.translation-badges button')].find(b => b.textContent.trim() === 'Confirm').click())
    expect(el.querySelector('.translation-badge')).toBeNull()
    const deck = await lastSaved()
    expect(deck.slides[0].elements[0].i18n.es.content).toEqual({ t: '<p>Hola</p>', s: textHash('<p>Hello</p>') })
  })

  it('refuses changes to the slides themselves, saying where to make them', async () => {
    await open()
    await choose(switcher(), 'es')
    await press('m', { ctrlKey: true })
    expect(thumbs()).toBe(2)
    expect(el.textContent).toContain('That changes the slides, not just words or box sizes. Switch to English to do it.')
    await press('a', { ctrlKey: true })
    await press('Delete')
    expect(onCanvas()).toHaveLength(2)
    await press('d', { ctrlKey: true })
    expect(onCanvas()).toHaveLength(2)
    // In English, the same keys work
    await choose(switcher(), '')
    await press('m', { ctrlKey: true })
    expect(thumbs()).toBe(3)
  })

  it('opens the review table from the switch, and a row shows its slide in that language', async () => {
    await open()
    await choose(switcher(), 'es')
    await act(async () => el.querySelectorAll('.slide-item')[1].click())
    expect(onCanvas()).toHaveLength(0)
    await act(async () => el.querySelector('.translation-attention').click())
    expect(document.querySelector('.translation-review h2').textContent).toBe('Review the Spanish translation')
    const row = [...document.querySelectorAll('.translation-review tbody tr')].find(r => r.dataset.segment.endsWith(':text'))
    await act(async () => row.querySelector('button').click())
    await act(async () => { await vi.runOnlyPendingTimersAsync() })
    expect(el.querySelectorAll('.slide-item')[0].classList.contains('active')).toBe(true)
    // Its element selected, with what its translation lacks
    expect(el.querySelector('.translation-badge[data-status=missing]').textContent).toBe('Not translated yet — showing the English text')
  })
})
