// @vitest-environment happy-dom
// Deck settings' "Language of the content"
import { describe, it, expect, vi, afterEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import DeckLanguageSelect, { languageOptions } from './DeckLanguageSelect'
import { COMMON_LANGS } from '../utils/deckLang'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('languageOptions', () => {
  it('names the common languages in the interface language, with the deck’s own added', () => {
    const en = languageOptions('en', 'gsw')
    expect(en).toHaveLength(COMMON_LANGS.length + 1)
    expect(en.find(o => o.code === 'de').name).toBe('German')
    expect(en.some(o => o.code === 'gsw')).toBe(true)
    expect(languageOptions('es', 'es').find(o => o.code === 'de').name).toBe('alemán')
    expect(languageOptions('en', 'de')).toHaveLength(COMMON_LANGS.length)
  })
})

describe('the select', () => {
  let root, el
  afterEach(() => { act(() => root.unmount()); el.remove() })
  it('shows the deck’s language, “Not set” without one, and sets or clears it', async () => {
    el = document.createElement('div')
    document.body.appendChild(el)
    root = createRoot(el)
    const onChange = vi.fn()
    await act(async () => root.render(<DeckLanguageSelect value={undefined} onChange={onChange} />))
    const select = el.querySelector('select')
    expect(select.value).toBe('')
    expect(select.options[0].textContent).toBe('Not set')
    await act(async () => root.render(<DeckLanguageSelect value="ja" onChange={onChange} />))
    expect(el.querySelector('select').value).toBe('ja')
    const choose = async v => act(async () => {
      el.querySelector('select').value = v
      el.querySelector('select').dispatchEvent(new Event('change', { bubbles: true }))
    })
    await choose('fr')
    await choose('')
    expect(onChange.mock.calls.map(c => c[0])).toEqual(['fr', null])
  })
})
