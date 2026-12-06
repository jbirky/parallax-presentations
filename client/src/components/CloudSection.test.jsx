// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

vi.mock('../utils/api', () => ({
  api: { getCloud: vi.fn(), signInCloud: vi.fn(), syncCloud: vi.fn(), signOutCloud: vi.fn() },
}))
import { api } from '../utils/api'
import CloudSection from './CloudSection'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const DECK = { id: '1f0c6f4e-5d34-4b8a-8c2b-9f0e6a7d3c21', title: 'Stellar spots', role: 'owner', updatedAt: '2026-12-05T10:00:00.000Z', slideCount: 12, filesMissing: 0 }
const SHARED = { id: '2a1d7e5f-6e45-4c9b-9d3c-0a1f7b8e4d32', title: 'Shared talk', role: 'editor', updatedAt: '2026-12-04T10:00:00.000Z', slideCount: 1, filesMissing: 2 }
const signedIn = { signedIn: true, controls: true, account: { email: 'ada@example.org' }, lastSync: '2026-12-05T10:42:00.000Z', syncing: false, offline: false, problem: null, decks: [DECK, SHARED] }

async function render() {
  const el = document.createElement('div')
  document.body.appendChild(el)
  const root = createRoot(el)
  await act(async () => root.render(<CloudSection />))
  const button = text => [...el.querySelectorAll('button')].find(b => b.textContent.trim() === text)
  return { el, root, button }
}
const click = async b => { await act(async () => { b.click() }) }

beforeEach(() => { vi.clearAllMocks(); document.body.innerHTML = '' })

describe('the offline copy on the desktop dashboard', () => {
  it('shows nothing where there is no copy (the web, self-hosted servers)', async () => {
    api.getCloud.mockResolvedValue(null)
    const { el } = await render()
    expect(el.innerHTML).toBe('')
  })

  it('offers to sign in, and says it is waiting on the browser', async () => {
    api.getCloud.mockResolvedValue({ signedIn: false, controls: true, decks: [] })
    api.signInCloud.mockResolvedValue({ signedIn: false, signingIn: true, controls: true, decks: [] })
    const { el, button } = await render()
    expect(el.querySelector('h2').textContent).toBe('From your Parallax account')
    expect(el.textContent).toContain('present them with no network')
    api.getCloud.mockResolvedValue({ signedIn: false, signingIn: true, controls: true, decks: [] })
    await click(button('Sign in to Parallax'))
    expect(api.signInCloud).toHaveBeenCalled()
    expect(button('Finish signing in in your browser…').disabled).toBe(true)
  })

  it('lists the copy’s presentations to present, and how the copy stands', async () => {
    api.getCloud.mockResolvedValue(signedIn)
    const { el, button } = await render()
    expect(el.querySelector('[role="status"]').textContent).toBe('Synced')
    expect(el.textContent).toContain('Signed in as ada@example.org')
    const items = [...el.querySelectorAll('li')]
    expect(items.map(li => li.querySelector('.cloud-deck-title').textContent)).toEqual(['Stellar spots', 'Shared talk'])
    expect(items[1].textContent).toContain('Shared')
    expect(items[1].textContent).toContain('Some files missing')
    const present = items[0].querySelector('a')
    expect(present.getAttribute('href')).toBe(`/api/cloud/decks/${DECK.id}/present`)
    expect(present.getAttribute('aria-label')).toBe('Present Stellar spots')
    const syncing = { ...signedIn, syncing: true, progress: { done: 1, total: 3 } }
    api.syncCloud.mockResolvedValue(syncing)
    api.getCloud.mockResolvedValue(syncing)
    await click(button('Sync now'))
    expect(el.textContent).toContain('Syncing 1 of 3…')
  })

  it('says when it is offline, and when the site signed the computer out', async () => {
    api.getCloud.mockResolvedValue({ ...signedIn, offline: true })
    let r = await render()
    expect(r.el.querySelector('[role="status"]').textContent).toBe('Offline')
    expect(r.el.textContent).toContain('Offline: the copy from')
    r.root.unmount()
    api.getCloud.mockResolvedValue({ ...signedIn, signedIn: false, signedOutBySite: true })
    r = await render()
    expect(r.el.textContent).toContain('signed out in your account settings')
    expect(r.button('Sign in to Parallax')).toBeTruthy()
    expect(r.el.querySelectorAll('li')).toHaveLength(2)
  })

  it('asks before signing out, which removes the copy', async () => {
    api.getCloud.mockResolvedValue(signedIn)
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
    api.signOutCloud.mockResolvedValue({ signedIn: false, controls: true, decks: [] })
    const { button } = await render()
    await click(button('Sign out'))
    expect(api.signOutCloud).not.toHaveBeenCalled()
    await click(button('Sign out'))
    expect(api.signOutCloud).toHaveBeenCalled()
    confirm.mockRestore()
  })
})
