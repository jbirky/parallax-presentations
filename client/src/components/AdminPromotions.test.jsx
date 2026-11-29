// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

const until = '2027-01-15T12:00:00.000Z'
const base = () => ({
  temporary: [{ userId: 'u-1', email: 'ada@uni.edu', name: 'Ada', plan: 'pro', until, note: 'Workshop', grantedBy: 'admin@x.org', rewards: 1 }],
  rewards: [{ inviter: 'ada@uni.edu', invitee: 'bob@uni.edu', deck: 'Thesis talk', days: 30, grantedUntil: until, createdAt: '2026-11-29T00:00:00.000Z' }],
  totals: { rewards: 1, applied: 1, inviters: 1 },
  rewardDays: 30, maxGrantDays: 730, plans: ['pro', 'team'], billing: true, codesError: null,
  email: { optedIn: 12, pending: 2, sync: false, segment: false, webhook: false },
  codes: [
    { id: 'promo_1', code: 'LAUNCH50', active: true, timesRedeemed: 2, maxRedemptions: 100, expiresAt: null, firstTimeOnly: true,
      coupon: { id: 'c1', percentOff: 50, amountOffCents: null, duration: 'repeating', durationMonths: 3 } },
  ],
})
vi.mock('../utils/api', () => ({
  api: {
    getPromotions: vi.fn(),
    grantPlan: vi.fn(async () => ({})),
    endGrant: vi.fn(async () => ({ success: true })),
    createPromotionCode: vi.fn(async () => ({})),
    setPromotionCodeActive: vi.fn(async () => ({})),
  },
}))
import { api } from '../utils/api'
import AdminPromotions, { discountText } from './AdminPromotions'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

async function render() {
  const el = document.createElement('div')
  document.body.appendChild(el)
  const root = createRoot(el)
  await act(async () => root.render(<AdminPromotions />))
  const button = text => [...el.querySelectorAll('button')].find(b => b.textContent.trim() === text)
  const form = label => el.querySelector(`form[aria-label="${label}"]`)
  return { el, root, button, form }
}
const setValue = async (input, value) => {
  const proto = Object.getPrototypeOf(input)
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(input, value)
  await act(async () => { input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true })) })
}
const submit = async f => act(async () => f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))

beforeEach(() => {
  vi.clearAllMocks()
  api.getPromotions.mockImplementation(async () => base())
  window.confirm = () => true
})

describe('promotions in /admin', () => {
  it('lists plans for a set time, invite rewards and promotion codes', async () => {
    const { el, root } = await render()
    expect(el.textContent).toContain('ada@uni.edu')
    expect(el.textContent).toContain('Workshop · by admin@x.org · 1 invite reward')
    expect(el.textContent).toContain('Thesis talk')
    expect(el.textContent).toContain('LAUNCH50')
    expect(el.textContent).toContain('50% off for 3 months · first payment only')
    expect(el.textContent).toContain('2 / 100')
    act(() => root.unmount())
  })

  it('gives a plan for a set time, and ends one', async () => {
    const { button, form, root } = await render()
    const f = form('Give a plan for a set time')
    await setValue(f.querySelector('[aria-label="Account email"]'), 'new@uni.edu')
    await setValue(f.querySelector('[aria-label="For how long"]'), '90')
    await setValue(f.querySelector('[aria-label="Note"]'), 'Beta tester')
    await submit(f)
    expect(api.grantPlan).toHaveBeenCalledWith({ email: 'new@uni.edu', plan: 'pro', days: 90, note: 'Beta tester' })
    await act(async () => button('End now').click())
    expect(api.endGrant).toHaveBeenCalledWith('u-1')
    act(() => root.unmount())
  })

  it('makes a promotion code and turns one off', async () => {
    const { button, form, root } = await render()
    const f = form('Make a promotion code')
    await setValue(f.querySelector('[aria-label="Code"]'), 'spring25')
    await setValue(f.querySelector('[aria-label="Amount off"]'), '5')
    await setValue(f.querySelector('[aria-label="Percent or dollars"]'), 'amount')
    await submit(f)
    expect(api.createPromotionCode).toHaveBeenCalledWith(expect.objectContaining({ code: 'spring25', amountOffCents: 500, duration: 'once', firstTimeOnly: false }))
    await act(async () => button('Turn off').click())
    expect(api.setPromotionCodeActive).toHaveBeenCalledWith('promo_1', false)
    act(() => root.unmount())
  })

  it('counts the yeses to news email, and says what copying to Resend needs', async () => {
    const { el, root } = await render()
    const line = el.querySelector('[data-testid="news-email"]').textContent
    expect(line).toContain('12 people have said yes')
    expect(line).toContain('Copying to Resend is off')
    expect(line).toContain('2 choices will go then')
    expect(line).toContain('Set RESEND_WEBHOOK_SECRET')
    act(() => root.unmount())
  })

  it('says codes wait for billing while it is off', async () => {
    api.getPromotions.mockImplementation(async () => ({ ...base(), billing: false, codes: null }))
    const { el, form, root } = await render()
    expect(form('Make a promotion code')).toBeNull()
    expect(el.textContent).toContain('Billing is switched off')
    act(() => root.unmount())
  })

  it('describes discounts', () => {
    expect(discountText({ amountOffCents: 500, duration: 'once' })).toBe('$5.00 off once')
    expect(discountText({ percentOff: 20, duration: 'forever' })).toBe('20% off, every payment')
  })
})
