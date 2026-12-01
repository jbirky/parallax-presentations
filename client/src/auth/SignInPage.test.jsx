// @vitest-environment happy-dom
// The sign-in page with Better Auth: the server says so in a meta tag
// (server/index.js), read when auth/ loads
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

vi.hoisted(() => {
  vi.stubEnv('VITE_PARALLAX_MODE', 'cloud')
  const meta = document.createElement('meta')
  meta.name = 'parallax-auth'
  meta.content = 'better-auth'
  meta.dataset.providers = 'google,github'
  meta.dataset.email = 'on'
  document.head.appendChild(meta)
})
vi.mock('@clerk/clerk-react', () => ({ SignIn: () => 'Clerk', ClerkProvider: ({ children }) => children, useAuth: () => ({}), useUser: () => ({}), useClerk: () => ({}) }))
import SignInPage from './SignInPage'
import { authProvider, signInProviders } from './index'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

async function render(props, search = '') {
  window.history.replaceState(null, '', `/invite/123${search}`)
  const el = document.createElement('div')
  document.body.appendChild(el)
  await act(async () => createRoot(el).render(<SignInPage message="Sign in to accept the invitation" {...props} />))
  return el
}

describe('signing in with Better Auth', () => {
  let fetch, assign
  beforeEach(() => {
    document.body.innerHTML = ''
    fetch = vi.fn(async () => new Response(JSON.stringify({ url: 'https://accounts.google.com/o/oauth2/auth', redirect: true }), { status: 200 }))
    vi.stubGlobal('fetch', fetch)
    assign = vi.fn()
    vi.spyOn(window.location, 'assign').mockImplementation(assign)
  })
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

  it('takes the provider from the page the server sent', () => {
    expect(authProvider()).toBe('better-auth')
    expect(signInProviders()).toEqual(['google', 'github'])
  })

  it('offers Google and GitHub, and goes to the one chosen, coming back to the page', async () => {
    const el = await render({ returnTo: '/invite/123' })
    expect(el.querySelector('.signin-message').textContent).toBe('Sign in to accept the invitation')
    const buttons = [...el.querySelectorAll('.signin-provider')].filter(b => b.textContent.startsWith('Continue'))
    expect(buttons.map(b => b.textContent)).toEqual(['Continue with Google', 'Continue with GitHub'])
    expect(el.textContent).not.toContain('Clerk')
    expect(el.querySelector('.signin-note').textContent).toMatch(/new sign-in.*same Google or GitHub account/)

    await act(async () => buttons[0].click())
    const [url, init] = fetch.mock.calls[0]
    expect(url).toBe('/api/auth/sign-in/social')
    expect(JSON.parse(init.body)).toEqual({ provider: 'google', callbackURL: '/invite/123', errorCallbackURL: '/invite/123' })
    expect(assign).toHaveBeenCalledWith('https://accounts.google.com/o/oauth2/auth')
  })

  it('says what went wrong when a sign-in comes back without one', async () => {
    let el = await render({}, '?error=access_denied')
    expect(el.querySelector('[role="alert"]').textContent).toMatch(/canceled/)
    document.body.innerHTML = ''
    el = await render({}, '?error=email_not_found')
    expect(el.querySelector('[role="alert"]').textContent).toMatch(/verified email/)
    document.body.innerHTML = ''
    el = await render({}, '?error=something_new')
    expect(el.querySelector('[role="alert"]').textContent).toBe('Something went wrong signing in. Try again.')
  })

  it('signs in, or up, with a code emailed to the address', async () => {
    const replies = [
      new Response(JSON.stringify({ success: true }), { status: 200 }),
      new Response(JSON.stringify({ code: 'INVALID_OTP', message: 'Invalid OTP' }), { status: 400 }),
      new Response(JSON.stringify({ token: 't', user: {} }), { status: 200 }),
    ]
    fetch.mockImplementation(async () => replies.shift())
    const el = await render({ returnTo: '/invite/123' })
    expect(el.querySelector('.signin-or').textContent).toBe('or')
    const type = async (input, value) => act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const submit = async form => act(async () => { form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })) })

    await type(el.querySelector('input[type=email]'), ' kim@example.org ')
    await submit(el.querySelector('.signin-email'))
    expect(fetch.mock.calls[0][0]).toBe('/api/auth/email-otp/send-verification-otp')
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ email: 'kim@example.org', type: 'sign-in' })
    expect(el.querySelector('[role=status]').textContent).toBe('We sent a 6-digit code to kim@example.org. It works for 10 minutes.')

    const code = el.querySelector('input[autocomplete=one-time-code]')
    await type(code, '12-34 56')
    expect(code.value).toBe('123456')
    await submit(code.form)
    expect(el.querySelector('[role=alert]').textContent).toBe('That code isn’t right. Check the latest email and try again.')
    await submit(code.form)
    expect(fetch.mock.calls[2][0]).toBe('/api/auth/sign-in/email-otp')
    expect(JSON.parse(fetch.mock.calls[2][1].body)).toEqual({ email: 'kim@example.org', otp: '123456' })
    expect(assign).toHaveBeenCalledWith('/invite/123')
  })

  it('shows a failure to reach the server, and lets you try again', async () => {
    fetch.mockResolvedValueOnce(new Response(JSON.stringify({ message: 'Too many requests' }), { status: 429 }))
    const el = await render({})
    const github = [...el.querySelectorAll('.signin-provider')].find(b => b.textContent === 'Continue with GitHub')
    await act(async () => github.click())
    expect(el.querySelector('[role="alert"]').textContent).toBe('Too many requests')
    expect(github.disabled).toBe(false)
  })
})
