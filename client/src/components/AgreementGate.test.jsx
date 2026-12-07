// @vitest-environment happy-dom
// Agreeing to the terms and privacy policy (AgreementGate): nothing under it
// is drawn until the account has agreed to what's pending, the box must be
// ticked, and a document that changed meanwhile is asked about again.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

const signOut = vi.fn()
vi.mock('../auth', () => ({ useAuthActions: () => ({ signOut }) }))
vi.mock('../utils/api', () => ({
  api: { getAgreements: vi.fn(), acceptAgreements: vi.fn(), startAccountExport: vi.fn() },
}))
import { api } from '../utils/api'
import AgreementGate from './AgreementGate'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const TERMS = { id: 'terms', title: 'Terms of Service', path: '/terms', version: '2026-12-01', updated: false }
const PRIVACY = { id: 'privacy', title: 'Privacy Policy', path: '/privacy', version: '2026-12-01', updated: false }

async function render() {
  const el = document.createElement('div')
  document.body.appendChild(el)
  await act(async () => createRoot(el).render(<AgreementGate><p className="app">the app</p></AgreementGate>))
  return el
}
const tick = async el => act(async () => { el.querySelector('.agreement-check input').click() })
const submit = el => el.querySelector('button[type="submit"]')

describe('AgreementGate', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
    vi.clearAllMocks()
  })

  it('draws the app at once when nothing is pending', async () => {
    api.getAgreements.mockResolvedValue({ pending: [] })
    const el = await render()
    expect(el.querySelector('.app')).toBeTruthy()
    expect(el.querySelector('.agreement-dialog')).toBeNull()
  })

  it('goes on to the app if the check fails, rather than lock anyone out', async () => {
    api.getAgreements.mockRejectedValue(new Error('offline'))
    const el = await render()
    expect(el.querySelector('.app')).toBeTruthy()
  })

  it('asks a new account, with links to each document, and lets them in once they tick the box', async () => {
    api.getAgreements.mockResolvedValue({ pending: [TERMS, PRIVACY] })
    api.acceptAgreements.mockResolvedValue({ pending: [] })
    const el = await render()
    expect(el.querySelector('.app')).toBeNull()
    expect(el.querySelector('#agreement-title').textContent).toBe('Before you start')
    expect([...el.querySelectorAll('.agreement-docs a')].map(a => [a.textContent, a.getAttribute('href')])).toEqual([['Terms of Service', '/terms'], ['Privacy Policy', '/privacy']])
    // No download offered to an account that has nothing yet
    expect(el.querySelector('.agreement-link')).toBeNull()

    expect(submit(el).disabled).toBe(true)
    await tick(el)
    expect(submit(el).disabled).toBe(false)
    await act(async () => { submit(el).click() })
    expect(api.acceptAgreements).toHaveBeenCalledWith({ terms: '2026-12-01', privacy: '2026-12-01' })
    expect(el.querySelector('.app')).toBeTruthy()
  })

  it('tells someone who agreed before what changed, and offers their data and a way out', async () => {
    api.getAgreements.mockResolvedValue({ pending: [{ ...TERMS, version: '2026-12-20', updated: true }] })
    api.startAccountExport.mockRejectedValue(new Error('no download in tests'))
    const el = await render()
    expect(el.querySelector('#agreement-title').textContent).toBe('We’ve updated our terms')
    expect(el.querySelector('.agreement-date').textContent).toMatch(/^Updated December 20, 2026$/)
    expect(el.querySelector('.agreement-link')).toBeTruthy()
    await act(async () => { el.querySelector('.agreement-actions .btn-secondary').click() })
    expect(signOut).toHaveBeenCalled()
  })

  it('asks again, box unticked, when a document changed while they read it', async () => {
    api.getAgreements
      .mockResolvedValueOnce({ pending: [TERMS] })
      .mockResolvedValueOnce({ pending: [{ ...TERMS, version: '2026-12-02' }] })
    api.acceptAgreements.mockRejectedValue(Object.assign(new Error('changed'), { code: 'agreement_changed' }))
    const el = await render()
    await tick(el)
    await act(async () => { submit(el).click() })
    expect(el.querySelector('.agreement-error').textContent).toMatch(/changed while you were reading/)
    expect(el.querySelector('.agreement-check input').checked).toBe(false)
    expect(el.querySelector('.app')).toBeNull()
    api.acceptAgreements.mockResolvedValue({ pending: [] })
    await tick(el)
    await act(async () => { submit(el).click() })
    expect(api.acceptAgreements).toHaveBeenLastCalledWith({ terms: '2026-12-02' })
    expect(el.querySelector('.app')).toBeTruthy()
  })
})
