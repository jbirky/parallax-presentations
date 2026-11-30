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
    const buttons = [...el.querySelectorAll('.signin-provider')]
    expect(buttons.map(b => b.textContent)).toEqual(['Continue with Google', 'Continue with GitHub'])
    expect(el.textContent).not.toContain('Clerk')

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

  it('shows a failure to reach the server, and lets you try again', async () => {
    fetch.mockResolvedValueOnce(new Response(JSON.stringify({ message: 'Too many requests' }), { status: 429 }))
    const el = await render({})
    const github = el.querySelectorAll('.signin-provider')[1]
    await act(async () => github.click())
    expect(el.querySelector('[role="alert"]').textContent).toBe('Too many requests')
    expect(github.disabled).toBe(false)
  })
})
