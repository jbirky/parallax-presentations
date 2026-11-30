// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

vi.mock('../utils/api', () => ({
  api: {
    getAccountDeletion: vi.fn(),
    requestAccountDeletion: vi.fn(),
    cancelAccountDeletion: vi.fn(),
    startAccountExport: vi.fn(async () => ({ url: '/api/account-export/abc' })),
    getEmailPreferences: vi.fn(async () => ({ optedIn: false, at: null })),
    setEmailPreferences: vi.fn(async on => ({ optedIn: on })),
  },
}))
import { api } from '../utils/api'
import AccountDataModal from './AccountDataModal'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const base = { email: 'ada@uni.edu', scheduledAt: null, graceDays: 30, blockingTeams: [], presentations: 4, shared: 1, team_presentations: 2 }
const later = new Date(Date.UTC(2026, 11, 28, 12)).toISOString()

async function render(props = {}) {
  const el = document.createElement('div')
  document.body.appendChild(el)
  const root = createRoot(el)
  const onChanged = vi.fn()
  await act(async () => root.render(<AccountDataModal onClose={() => {}} onChanged={onChanged} {...props} />))
  const button = text => [...el.querySelectorAll('button')].find(b => b.textContent.trim().startsWith(text))
  return { el, onChanged, button }
}
const click = async b => { await act(async () => { b.click() }) }
const type = async (input, value) => {
  await act(async () => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

describe('AccountDataModal', () => {
  beforeEach(() => { vi.clearAllMocks(); document.body.innerHTML = '' })

  it('says yes or no to news email', async () => {
    api.getAccountDeletion.mockResolvedValue(base)
    const { el } = await render()
    const box = el.querySelector('input[aria-label="Email me news and offers"]')
    expect(box.checked).toBe(false)
    await act(async () => box.click())
    expect(api.setEmailPreferences).toHaveBeenCalledWith(true)
    expect(box.checked).toBe(true)
    await act(async () => box.click())
    expect(api.setEmailPreferences).toHaveBeenLastCalledWith(false)
    expect(box.checked).toBe(false)
  })

  it('keeps news email off while the account is due to be deleted', async () => {
    api.getAccountDeletion.mockResolvedValue({ ...base, scheduledAt: later })
    const { el } = await render()
    expect(el.querySelector('input[aria-label="Email me news and offers"]').disabled).toBe(true)
  })

  it('asks for the email address before scheduling the deletion', async () => {
    api.getAccountDeletion.mockResolvedValue(base)
    api.requestAccountDeletion.mockResolvedValue({ ...base, scheduledAt: later })
    const { el, onChanged, button } = await render()
    await click(button('Delete my account…'))
    expect(el.textContent).toContain('your 4 presentations')
    expect(el.textContent).toContain('1 shared with others')
    expect(el.textContent).toContain('2 presentations you made in teams stay')
    const go = button('Delete my account in 30 days')
    expect(go.disabled).toBe(true)
    await type(el.querySelector('input[aria-label="Your email address"]'), 'ADA@uni.edu ')
    expect(go.disabled).toBe(false)
    await click(go)
    expect(api.requestAccountDeletion).toHaveBeenCalledWith('ADA@uni.edu ')
    expect(onChanged).toHaveBeenCalledWith(later)
    expect(el.textContent).toContain('will be deleted on December 28, 2026')
  })

  it('keeps a scheduled account', async () => {
    api.getAccountDeletion.mockResolvedValue({ ...base, scheduledAt: later })
    api.cancelAccountDeletion.mockResolvedValue(base)
    const { el, onChanged, button } = await render()
    await click(button('Keep my account'))
    expect(api.cancelAccountDeletion).toHaveBeenCalled()
    expect(onChanged).toHaveBeenCalledWith(null)
    expect(button('Delete my account…')).toBeTruthy()
    expect(el.textContent).not.toContain('will be deleted on')
  })

  it('sends a team owner to hand their team over first', async () => {
    api.getAccountDeletion.mockResolvedValue({ ...base, blockingTeams: [{ id: 't1', name: 'Exoplanet lab' }] })
    const onManageTeams = vi.fn()
    const { el, button } = await render({ onManageTeams })
    expect(el.textContent).toContain('You own Exoplanet lab')
    expect(button('Delete my account…')).toBeUndefined()
    await click(button('Open Teams'))
    expect(onManageTeams).toHaveBeenCalledWith('t1')
  })

  it('downloads everything through a link the server makes', async () => {
    api.getAccountDeletion.mockResolvedValue(base)
    const clicked = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () { clicked.href = this.getAttribute('href') })
    const { button } = await render()
    await click(button('Download everything'))
    expect(api.startAccountExport).toHaveBeenCalled()
    expect(clicked.href).toBe('/api/account-export/abc')
    clicked.mockRestore()
  })
})
