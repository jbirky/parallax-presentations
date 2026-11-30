// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

const store = vi.hoisted(() => ({ emails: [], canSend: true }))
vi.mock('../utils/api', () => ({
  api: {
    getEmails: vi.fn(async () => ({ signInEmail: 'kim@gmail.com', emails: store.emails, canSend: store.canSend })),
    addEmail: vi.fn(async email => { store.emails = [...store.emails, { email, verified: false, pending: true }]; return { email, minutes: 15 } }),
    verifyEmail: vi.fn(async (email, code) => {
      if (code !== '123456') throw new Error('That code isn’t right. 4 tries left.')
      store.emails = store.emails.map(e => (e.email === email ? { ...e, verified: true, pending: false } : e))
      return { email, verified: true }
    }),
    removeEmail: vi.fn(async email => { store.emails = store.emails.filter(e => e.email !== email); return { removed: true } }),
  },
}))
import { api } from '../utils/api'
import AccountEmails from './AccountEmails'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

async function render() {
  const el = document.createElement('div')
  document.body.appendChild(el)
  await act(async () => createRoot(el).render(<AccountEmails />))
  return el
}
const type = async (input, value) => act(async () => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
})
const submit = async form => act(async () => { form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })) })
const rows = el => [...el.querySelectorAll('.account-providers li')].map(li => li.textContent)

describe('email addresses in Account', () => {
  beforeEach(() => { document.body.innerHTML = ''; store.emails = []; store.canSend = true; vi.clearAllMocks() })

  it('adds an address, then verifies it with the emailed code', async () => {
    const el = await render()
    expect(rows(el)).toEqual(['kim@gmail.comSign-in address'])

    await type(el.querySelector('input[type=email]'), ' kim@cs.uw.edu ')
    await submit(el.querySelector('input[type=email]').form)
    expect(api.addEmail).toHaveBeenCalledWith('kim@cs.uw.edu')
    expect(el.querySelector('[role=status]').textContent).toBe('A code is on its way to kim@cs.uw.edu. It works for 15 minutes.')

    const code = el.querySelector('input[autocomplete=one-time-code]')
    await type(code, '12a3456')
    expect(code.value).toBe('123456')
    await type(code, '654321')
    await submit(code.form)
    expect(el.querySelector('[role=alert]').textContent).toBe('That code isn’t right. 4 tries left.')
    await type(el.querySelector('input[autocomplete=one-time-code]'), '123456')
    await submit(el.querySelector('input[autocomplete=one-time-code]').form)
    expect(rows(el)[1]).toBe('kim@cs.uw.eduVerifiedRemove')
    expect(el.querySelector('input[autocomplete=one-time-code]')).toBeNull()
  })

  it('removes an address', async () => {
    store.emails = [{ email: 'old@school.edu', verified: true, pending: false }]
    const el = await render()
    await act(async () => el.querySelector('[aria-label="Remove old@school.edu"]').click())
    expect(api.removeEmail).toHaveBeenCalledWith('old@school.edu')
    expect(rows(el)).toEqual(['kim@gmail.comSign-in address'])
  })

  it('says so when the server can’t send email', async () => {
    store.canSend = false
    const el = await render()
    expect(el.querySelector('input[type=email]')).toBeNull()
    expect(el.textContent).toContain('can’t send email')
  })
})
