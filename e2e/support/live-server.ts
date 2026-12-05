// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// `test` for the specs against the real server: one server a worker, people
// signed in to it with Better Auth (a session cookie from live-server.cjs),
// and the audience, who aren't. Skipped without TEST_DATABASE_URL. Every page fails
// the test on an error, as in the other specs.

import { spawn } from 'node:child_process'
import net from 'node:net'
import path from 'node:path'
import { test as base, expect, type BrowserContext, type BrowserContextOptions, type Page } from '@playwright/test'
import { watch } from './app'
import { offline } from './offline'

type Person = { id: string; page: Page; call: (method: string, url: string, body?: unknown) => Promise<any> }
export type Live = {
  origin: string
  person: (name: string) => Promise<Person>
  audience: (options?: BrowserContextOptions) => Promise<Page>
  // Someone in the audience whose connection can be cut, as a phone's is while
  // it sleeps, and mended
  flaky: (options?: BrowserContextOptions) => Promise<{ page: Page; cut: () => void; mend: () => void }>
}

// A way to the server that can be cut: every connection through it dropped, and
// new ones refused, until it's mended
type Relay = { origin: string; cut: () => void; mend: () => void; close: () => void }
async function relayTo(origin: string): Promise<Relay> {
  const { hostname, port } = new URL(origin)
  const sockets = new Set<net.Socket>()
  let up = true
  const relay = net.createServer(from => {
    if (!up) return from.destroy()
    const to = net.connect(Number(port), hostname)
    for (const socket of [from, to]) {
      sockets.add(socket)
      socket.on('error', () => {})
      socket.on('close', () => { sockets.delete(socket); from.destroy(); to.destroy() })
    }
    from.pipe(to).pipe(from)
  })
  await new Promise<void>(resolve => relay.listen(0, '127.0.0.1', resolve))
  const drop = () => sockets.forEach(s => s.destroy())
  return {
    origin: `http://127.0.0.1:${(relay.address() as net.AddressInfo).port}`,
    cut: () => { up = false; drop() },
    mend: () => { up = true },
    close: () => { drop(); relay.close() },
  }
}

export const test = base.extend<{ live: Live; expected: RegExp[] }, { server: string }>({
  // Errors one spec expects, as in app.ts: it pushes patterns here
  expected: async ({}, use) => { await use([]) },
  server: [async ({}, use) => {
    if (!process.env.TEST_DATABASE_URL) return use('')
    const child = spawn(process.execPath, [path.join(__dirname, 'live-server.cjs')], { stdio: ['pipe', 'pipe', 'inherit'] })
    const origin = await new Promise<string>((resolve, reject) => {
      child.stdout.on('data', d => { const m = /e2e-server (\S+)/.exec(String(d)); if (m) resolve(m[1]) })
      child.on('exit', code => reject(new Error(`The server stopped (${code})`)))
    })
    await use(origin)
    child.stdin.end()
  }, { scope: 'worker' }],

  live: async ({ browser, server, expected }, use, testInfo) => {
    testInfo.skip(!server, 'TEST_DATABASE_URL is not set')
    const problems: string[] = []
    const contexts: BrowserContext[] = []
    const relays: Relay[] = []
    const run = `${testInfo.testId.slice(-6)}-${Date.now().toString(36)}`
    const open = async (options: BrowserContextOptions, origin = server) => {
      const context = await browser.newContext({ baseURL: origin, reducedMotion: 'reduce', ...options })
      contexts.push(context)
      watch(context, problems, origin)
      await offline(context, origin)
      return context
    }
    await use({
      origin: server,
      person: async name => {
        const id = `${name}-${run}`
        const context = await open({ viewport: { width: 1440, height: 900 } })
        const signIn = await context.request.post(`/e2e/sign-in?name=${encodeURIComponent(id)}`)
        expect(signIn.ok(), `signing in ${id}: ${signIn.status()}`).toBe(true)
        const { cookies } = await signIn.json()
        await context.addCookies(cookies.map((c: any) => ({ name: c.name, value: c.value, url: server })))
        // The API takes the bearer token the page would get for its session
        const token = async () => {
          const res = await context.request.get('/api/session-token')
          expect(res.ok(), `the session token for ${id}: ${res.status()}`).toBe(true)
          return (await res.json()).token
        }
        const call = async (method: string, url: string, data?: unknown) => {
          const res = await context.request.fetch(url, { method, data, headers: { Authorization: `Bearer ${await token()}` } })
          expect(res.ok(), `${method} ${url}: ${res.status()}`).toBe(true)
          return res.json()
        }
        await call('GET', '/api/me')
        return { id, page: await context.newPage(), call }
      },
      audience: async options => (await open(options || {})).newPage(),
      flaky: async options => {
        const relay = await relayTo(server)
        relays.push(relay)
        return { page: await (await open(options || {}, relay.origin)).newPage(), cut: relay.cut, mend: relay.mend }
      },
    })
    await Promise.all(contexts.map(c => c.close()))
    relays.forEach(r => r.close())
    expect(problems.filter(p => !expected.some(re => re.test(p))), 'errors in the pages').toEqual([])
  },
})
export { expect }
