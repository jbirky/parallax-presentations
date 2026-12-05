// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

const auth = vi.hoisted(() => ({
  user: { id: 'u1', name: 'Ada Lovelace', email: 'ada@test.local', image: null },
  signOut: null,
  openAccount: null,
}))
vi.mock('../auth', () => ({
  useSession: () => ({ loaded: true, signedIn: true, user: auth.user }),
  useAuthActions: () => ({ signOut: auth.signOut, openAccount: auth.openAccount }),
}))
import AccountMenu, { initialsOf } from './AccountMenu'
import { I18nProvider, LANGUAGES } from '../i18n'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

async function render(props) {
  const el = document.createElement('div')
  document.body.appendChild(el)
  const root = createRoot(el)
  await act(async () => root.render(<AccountMenu {...props} />))
  return el
}
const avatar = el => el.querySelector('.account-avatar')
const items = el => [...el.querySelectorAll('[role="menuitem"]')]
const key = async (target, k) => act(async () => { target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })) })

describe('the account menu', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
    auth.signOut = vi.fn()
    auth.openAccount = null
  })

  it('shows the initials, and opens on the avatar with who is signed in, the items, Account and Sign out', async () => {
    const about = vi.fn()
    const el = await render({ items: [{ label: 'About you', onClick: about }, { label: 'Your data', onClick: () => {} }] })
    expect(avatar(el).textContent).toBe('AL')
    expect(avatar(el).getAttribute('aria-expanded')).toBe('false')
    expect(el.querySelector('[role="menu"]')).toBeNull()

    await act(async () => avatar(el).click())
    expect(avatar(el).getAttribute('aria-expanded')).toBe('true')
    expect(el.querySelector('.account-menu-who').textContent).toBe('Ada Lovelaceada@test.local')
    expect(items(el).map(b => b.textContent)).toEqual(['About you', 'Your data', 'LanguageEnglish', 'Account', 'Sign out'])
    expect(document.activeElement).toBe(items(el)[0])

    await act(async () => items(el)[0].click())
    expect(about).toHaveBeenCalledOnce()
    expect(el.querySelector('[role="menu"]')).toBeNull()
  })

  it('moves with the arrow keys, Home and End, and Escape closes it back to the avatar', async () => {
    const el = await render({ items: [{ label: 'One' }, { label: 'Two' }] })
    await key(avatar(el), 'ArrowDown')
    const menu = el.querySelector('[role="menu"]')
    expect(document.activeElement.textContent).toBe('One')
    await key(menu, 'ArrowDown')
    expect(document.activeElement.textContent).toBe('Two')
    await key(menu, 'ArrowUp')
    await key(menu, 'ArrowUp')
    expect(document.activeElement.textContent).toBe('Sign out')
    await key(menu, 'Home')
    expect(document.activeElement.textContent).toBe('One')
    await key(menu, 'End')
    expect(document.activeElement.textContent).toBe('Sign out')
    await key(menu, 'Escape')
    expect(el.querySelector('[role="menu"]')).toBeNull()
    expect(document.activeElement).toBe(avatar(el))
  })

  it('lists the languages under Language, switches on a choice and saves it to the account', async () => {
    const onLanguage = vi.fn(() => Promise.resolve())
    const el = document.createElement('div')
    document.body.appendChild(el)
    await act(async () => createRoot(el).render(<I18nProvider initial="en"><AccountMenu onLanguage={onLanguage} /></I18nProvider>))
    await act(async () => avatar(el).click())
    const language = items(el).find(b => b.textContent.startsWith('Language'))
    expect(language.getAttribute('aria-expanded')).toBe('false')
    await act(async () => language.click())
    const radios = [...el.querySelectorAll('[role="menuitemradio"]')]
    expect(radios.length).toBe(LANGUAGES.length)
    expect(radios.find(r => r.getAttribute('aria-checked') === 'true').textContent).toBe('English')
    await act(async () => radios.find(r => r.lang === 'es').click())
    expect(onLanguage).toHaveBeenCalledWith('es')
    expect(el.querySelector('[role="menu"]')).toBeNull()
    await vi.waitFor(() => expect(document.documentElement.lang).toBe('es'))
  })

  it('opens the provider’s own account dialog, or Parallax’s, and signs out', async () => {
    const onOpenAccount = vi.fn()
    let el = await render({ onOpenAccount })
    await act(async () => avatar(el).click())
    await act(async () => items(el).find(b => b.textContent === 'Account').click())
    expect(onOpenAccount).toHaveBeenCalledOnce()
    await act(async () => avatar(el).click())
    await act(async () => items(el).find(b => b.textContent === 'Sign out').click())
    expect(auth.signOut).toHaveBeenCalledOnce()

    document.body.innerHTML = ''
    auth.openAccount = vi.fn()
    el = await render({ onOpenAccount })
    await act(async () => avatar(el).click())
    await act(async () => items(el).find(b => b.textContent === 'Account').click())
    expect(auth.openAccount).toHaveBeenCalledOnce()
    expect(onOpenAccount).toHaveBeenCalledOnce()
  })

  it('closes on a click elsewhere', async () => {
    const el = await render({})
    await act(async () => avatar(el).click())
    await act(async () => { document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })) })
    expect(el.querySelector('[role="menu"]')).toBeNull()
  })

  it('shows the picture when there is one', async () => {
    auth.user = { ...auth.user, image: 'https://avatars.example/ada.png' }
    const el = await render({})
    expect(avatar(el).querySelector('img').getAttribute('src')).toBe('https://avatars.example/ada.png')
    auth.user = { ...auth.user, image: null }
  })

  it('makes initials from a name, or an email', () => {
    expect(initialsOf({ name: 'grace hopper' })).toBe('GH')
    expect(initialsOf({ name: 'Linus' })).toBe('L')
    expect(initialsOf({ name: '', email: 'ada.lovelace@test.local' })).toBe('AL')
    expect(initialsOf(null)).toBe('?')
  })
})
