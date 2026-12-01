// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

vi.mock('../auth', () => ({
  useSession: () => ({ loaded: true, signedIn: true, user: { id: 'u1', name: 'Ada Lovelace', email: 'ada@test.local', image: null } }),
  signInProviders: () => ['google', 'github'],
  emailSignIn: () => ({ enabled: true, turnstileSiteKey: null }),
}))
const ba = vi.hoisted(() => ({ listAccounts: null, linkAccount: null, unlinkAccount: null }))
vi.mock('../auth/betterAuth', () => ({
  listAccounts: (...a) => ba.listAccounts(...a),
  linkAccount: (...a) => ba.linkAccount(...a),
  unlinkAccount: (...a) => ba.unlinkAccount(...a),
}))
vi.mock('./AccountEmails', () => ({ default: () => null }))
import AccountModal, { linkNoticeFromUrl } from './AccountModal'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

async function render(props = {}) {
  const el = document.createElement('div')
  document.body.appendChild(el)
  await act(async () => createRoot(el).render(<AccountModal onClose={() => {}} {...props} />))
  return el
}
const rows = el => [...el.querySelectorAll('.account-providers li')].map(li => [li.querySelector('span').textContent, li.querySelector('button').textContent, li.querySelector('button').disabled])
const button = (el, provider) => [...el.querySelectorAll('.account-providers li')].find(li => li.textContent.startsWith(provider)).querySelector('button')

describe('Account, with Better Auth', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
    ba.listAccounts = vi.fn(async () => [{ providerId: 'google', accountId: '1' }])
    ba.linkAccount = vi.fn(async () => {})
    ba.unlinkAccount = vi.fn(async () => {})
  })

  it('shows who is signed in and each sign-in, the only one not disconnectable', async () => {
    const el = await render()
    expect(el.textContent).toContain('Ada Lovelace')
    expect(el.textContent).toContain('ada@test.local')
    expect(rows(el)).toEqual([['Google', 'Disconnect', true], ['GitHub', 'Connect', false]])
  })

  it('connects another, coming back to the dashboard', async () => {
    const el = await render()
    await act(async () => button(el, 'GitHub').click())
    expect(ba.linkAccount).toHaveBeenCalledWith('github', { returnTo: '/dashboard?account=linked', errorTo: '/dashboard?account=link-failed' })
  })

  it('disconnects one of two', async () => {
    ba.listAccounts.mockResolvedValueOnce([{ id: 'row1', providerId: 'google', accountId: '1' }, { id: 'row2', providerId: 'github', accountId: '2' }])
    const el = await render()
    expect(rows(el)).toEqual([['Google', 'Disconnect', false], ['GitHub', 'Disconnect', false]])
    await act(async () => button(el, 'GitHub').click())
    expect(ba.unlinkAccount).toHaveBeenCalledWith({ id: 'row2', providerId: 'github', accountId: '2' })
    expect(rows(el)).toEqual([['Google', 'Disconnect', true], ['GitHub', 'Connect', false]])
    expect(el.querySelector('[role="status"]').textContent).toBe('GitHub is disconnected.')
  })

  it('says what happened to a connect that came back', async () => {
    expect(linkNoticeFromUrl('?account=linked')).toMatchObject({ ok: true })
    expect(linkNoticeFromUrl('?account=link-failed&error=account_already_linked_to_different_user'))
      .toEqual({ ok: false, message: 'That account is already connected to a different Parallax account.' })
    expect(linkNoticeFromUrl('?tab=teams')).toBeNull()
    const el = await render({ notice: linkNoticeFromUrl('?account=link-failed&error=email_does_not_match') })
    expect(el.querySelector('[role="alert"]').textContent).toBe('That account’s email doesn’t match yours.')
  })
})
