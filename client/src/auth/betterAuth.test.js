// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import * as betterAuth from './betterAuth'

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

describe('Better Auth in the browser', () => {
  let fetch, assign
  beforeEach(() => {
    betterAuth._reset()
    fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    assign = vi.fn()
    vi.spyOn(window.location, 'assign').mockImplementation(assign)
  })
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

  it('asks the server who is signed in', async () => {
    fetch.mockResolvedValueOnce(json({ user: { id: 'u1', name: 'Ada', email: 'ada@test.local', image: 'https://x/a.png' }, session: {} }))
    const seen = vi.fn()
    betterAuth.subscribe(seen)
    await betterAuth.refreshSession()
    expect(fetch).toHaveBeenCalledWith('/api/auth/get-session', expect.objectContaining({ credentials: 'same-origin' }))
    expect(betterAuth.getState()).toEqual({ loaded: true, signedIn: true, user: { id: 'u1', name: 'Ada', email: 'ada@test.local', image: 'https://x/a.png' } })
    expect(seen).toHaveBeenCalled()

    fetch.mockResolvedValueOnce(json(null))
    await betterAuth.refreshSession()
    expect(betterAuth.getState()).toEqual({ loaded: true, signedIn: false, user: null })
  })

  it('gets one token for requests at once, and keeps it until a minute before it expires', async () => {
    fetch.mockResolvedValue(json({ token: 't1', expiresAt: Date.now() + 10 * 60_000 }))
    expect(await Promise.all([betterAuth.getToken(), betterAuth.getToken()])).toEqual(['t1', 't1'])
    expect(await betterAuth.getToken()).toBe('t1')
    expect(fetch).toHaveBeenCalledOnce()
    expect(fetch).toHaveBeenCalledWith('/api/session-token', expect.objectContaining({ credentials: 'same-origin' }))

    betterAuth._reset()
    fetch.mockReset()
    fetch.mockResolvedValueOnce(json({ token: 'old', expiresAt: Date.now() + 30_000 }))
    fetch.mockResolvedValueOnce(json({ token: 'new', expiresAt: Date.now() + 10 * 60_000 }))
    expect(await betterAuth.getToken()).toBe('old')
    expect(await betterAuth.getToken()).toBe('new')
  })

  it('counts as signed out when the session has ended', async () => {
    fetch.mockResolvedValueOnce(json({ user: { id: 'u1' }, session: {} }))
    await betterAuth.refreshSession()
    fetch.mockResolvedValueOnce(json({ error: 'Not signed in' }, 401))
    expect(await betterAuth.getToken()).toBeNull()
    expect(betterAuth.getState().signedIn).toBe(false)
  })

  it('signs in at the provider, coming back where it was asked to', async () => {
    fetch.mockResolvedValueOnce(json({ url: 'https://github.com/login/oauth/authorize?x=1', redirect: true }))
    await betterAuth.signIn('github', { returnTo: '/invite/abc', errorTo: '/invite/abc' })
    const [url, init] = fetch.mock.calls[0]
    expect(url).toBe('/api/auth/sign-in/social')
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body)).toEqual({ provider: 'github', callbackURL: '/invite/abc', errorCallbackURL: '/invite/abc' })
    expect(assign).toHaveBeenCalledWith('https://github.com/login/oauth/authorize?x=1')
  })

  it('carries an AI app’s signed query through sign-in, leaving this page’s own error out', async () => {
    window.history.replaceState(null, '', '/sign-in?response_type=code&client_id=abc&exp=1&sig=s1g&error=access_denied')
    expect(betterAuth.oauthQuery()).toBe('response_type=code&client_id=abc&exp=1&sig=s1g')
    fetch.mockResolvedValueOnce(json({ url: 'https://github.com/login/oauth/authorize', redirect: true }))
    await betterAuth.signIn('github')
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
      provider: 'github', callbackURL: '/dashboard',
      errorCallbackURL: '/sign-in?response_type=code&client_id=abc&exp=1&sig=s1g',
      oauth_query: 'response_type=code&client_id=abc&exp=1&sig=s1g',
    })
    window.history.replaceState(null, '', '/dashboard')
    expect(betterAuth.oauthQuery()).toBe('')
  })

  it('answers an AI app’s consent with the signed query, and follows where it says', async () => {
    window.history.replaceState(null, '', '/oauth/consent?client_id=abc&scope=openid&exp=1&sig=s1g')
    fetch.mockResolvedValueOnce(json({ redirect: true, url: 'https://claude.ai/api/mcp/auth_callback?code=c0de&state=s' }))
    await betterAuth.consent(true)
    expect(fetch.mock.calls[0][0]).toBe('/api/auth/oauth2/consent')
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ accept: true, oauth_query: 'client_id=abc&scope=openid&exp=1&sig=s1g' })
    expect(assign).toHaveBeenCalledWith('https://claude.ai/api/mcp/auth_callback?code=c0de&state=s')
    window.history.replaceState(null, '', '/dashboard')
  })

  it('says why a request failed', async () => {
    fetch.mockResolvedValueOnce(json({ code: 'PROVIDER_NOT_FOUND', message: 'Provider not found' }, 404))
    await expect(betterAuth.signIn('gitlab')).rejects.toMatchObject({ message: 'Provider not found', code: 'PROVIDER_NOT_FOUND' })
    expect(assign).not.toHaveBeenCalled()
  })

  it('lists, connects and disconnects sign-ins', async () => {
    fetch.mockResolvedValueOnce(json([{ providerId: 'google', accountId: '1' }, { providerId: 'credential', accountId: 'x' }]))
    expect(await betterAuth.listAccounts()).toEqual([{ providerId: 'google', accountId: '1' }])

    fetch.mockResolvedValueOnce(json({ url: 'https://github.com/login/oauth/authorize', redirect: true }))
    await betterAuth.linkAccount('github', { returnTo: '/dashboard?account=linked', errorTo: '/dashboard?account=link-failed' })
    expect(fetch.mock.calls[1][0]).toBe('/api/auth/link-social')
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({ provider: 'github', callbackURL: '/dashboard?account=linked', errorCallbackURL: '/dashboard?account=link-failed' })

    fetch.mockResolvedValueOnce(json({ status: true }))
    await betterAuth.unlinkAccount({ id: 'row1', providerId: 'google', accountId: '1' })
    expect(fetch.mock.calls[2][0]).toBe('/api/auth/unlink-account')
    expect(JSON.parse(fetch.mock.calls[2][1].body)).toEqual({ accountId: 'row1' })
  })

  it('signs out and goes home, even if the server is unreachable', async () => {
    fetch.mockRejectedValueOnce(new Error('offline'))
    await expect(betterAuth.signOut()).rejects.toThrow('offline')
    expect(betterAuth.getState().signedIn).toBe(false)
    expect(assign).toHaveBeenCalledWith('/')
  })
})
