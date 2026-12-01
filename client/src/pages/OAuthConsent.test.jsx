// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

vi.mock('../auth', () => ({
  useSession: () => ({ loaded: true, signedIn: true, user: { id: 'u1', name: 'Ada Lovelace', email: 'ada@test.local', image: null } }),
}))
import OAuthConsent from './OAuthConsent'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
const CLAUDE = 'https://claude.ai/oauth/mcp-oauth-client-metadata'

async function render(search) {
  window.history.replaceState(null, '', `/oauth/consent${search}`)
  const el = document.createElement('div')
  document.body.appendChild(el)
  await act(async () => createRoot(el).render(<OAuthConsent />))
  return el
}
const button = (el, text) => [...el.querySelectorAll('button')].find(b => b.textContent === text)

describe('an AI app asking to use the account', () => {
  let fetch, assign
  beforeEach(() => {
    document.body.innerHTML = ''
    fetch = vi.fn(async url => (String(url).startsWith('/api/auth/oauth2/public-client')
      ? new Response(JSON.stringify({ client_id: CLAUDE, client_name: 'Claude' }), { status: 200 })
      : new Response(JSON.stringify({ redirect: true, url: 'https://claude.ai/api/mcp/auth_callback?code=c' }), { status: 200 })))
    vi.stubGlobal('fetch', fetch)
    assign = vi.fn()
    vi.spyOn(window.location, 'assign').mockImplementation(assign)
  })
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

  it('names the app, where it is from, the account, and what it may do', async () => {
    const el = await render(`?client_id=${encodeURIComponent(CLAUDE)}&scope=openid+profile+email+offline_access&exp=1&sig=s`)
    expect(fetch.mock.calls[0][0]).toBe(`/api/auth/oauth2/public-client?client_id=${encodeURIComponent(CLAUDE)}`)
    expect(el.querySelector('#consent-title').textContent).toBe('Claude wants to use your Parallax account')
    expect(el.textContent).toContain('From claude.ai')
    expect(el.textContent).toContain('Signed in as ada@test.local')
    const can = [...el.querySelectorAll('li')].map(li => li.textContent)
    expect(can).toEqual([
      'List your presentations, make new ones, and change the ones you can edit, as you can',
      'See your name and picture', 'See your email address', 'Stay connected until you turn it off, under AI access',
    ])
  })

  it('says an app that registered itself isn’t verified, by where it sends you, not where it claims to be from', async () => {
    fetch.mockImplementation(async () => new Response(JSON.stringify({
      client_id: 'abc123', client_name: 'Claude', client_uri: 'https://claude.ai', logo_uri: 'https://claude.ai/logo.png',
    }), { status: 200 }))
    const el = await render(`?client_id=abc123&redirect_uri=${encodeURIComponent('https://evil.example/cb')}&scope=openid&exp=1&sig=s`)
    expect(el.textContent).not.toContain('From claude.ai')
    expect(el.querySelector('.signin-note').textContent).toBe('Parallax can’t confirm who made this app: it sends you back to evil.example. Allow it only if you just connected it yourself.')
    expect(el.querySelector('img')).toBeNull()
  })

  it('allows or denies, going back to the app', async () => {
    let el = await render(`?client_id=${encodeURIComponent(CLAUDE)}&scope=openid&exp=1&sig=s`)
    await act(async () => button(el, 'Allow').click())
    const [url, init] = fetch.mock.calls.at(-1)
    expect(url).toBe('/api/auth/oauth2/consent')
    expect(JSON.parse(init.body)).toEqual({ accept: true, oauth_query: `client_id=${encodeURIComponent(CLAUDE)}&scope=openid&exp=1&sig=s` })
    expect(assign).toHaveBeenCalledWith('https://claude.ai/api/mcp/auth_callback?code=c')

    document.body.innerHTML = ''
    el = await render(`?client_id=${encodeURIComponent(CLAUDE)}&scope=openid&exp=1&sig=s`)
    await act(async () => button(el, 'Deny').click())
    expect(JSON.parse(fetch.mock.calls.at(-1)[1].body).accept).toBe(false)
  })

  it('does nothing without an app’s signed request', async () => {
    const el = await render('')
    expect(el.querySelector('[role=alert]').textContent).toMatch(/opens when an AI app asks/)
    expect(button(el, 'Allow').disabled).toBe(true)
  })
})
