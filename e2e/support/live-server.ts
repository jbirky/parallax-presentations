// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// `test` for the specs against the real server: one server a worker, people
// signed in to it by name (as the server tests do, with X-Test-User), and the
// audience, who aren't. Skipped without TEST_DATABASE_URL. Every page fails
// the test on an error, as in the other specs.

import { spawn } from 'node:child_process'
import path from 'node:path'
import { test as base, expect, type BrowserContext, type BrowserContextOptions, type Page } from '@playwright/test'
import { watch } from './app'
import { offline } from './offline'

type Person = { id: string; page: Page; call: (method: string, url: string, body?: unknown) => Promise<any> }
type Live = {
  origin: string
  person: (name: string) => Promise<Person>
  audience: (options?: BrowserContextOptions) => Promise<Page>
}

export const test = base.extend<{ live: Live }, { server: string }>({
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

  live: async ({ browser, server }, use, testInfo) => {
    testInfo.skip(!server, 'TEST_DATABASE_URL is not set')
    const problems: string[] = []
    const contexts: BrowserContext[] = []
    const run = `${testInfo.testId.slice(-6)}-${Date.now().toString(36)}`
    const open = async (options: BrowserContextOptions) => {
      const context = await browser.newContext({ baseURL: server, reducedMotion: 'reduce', ...options })
      contexts.push(context)
      watch(context, problems, server)
      await offline(context, server)
      return context
    }
    await use({
      origin: server,
      person: async name => {
        const id = `${name}-${run}`
        const context = await open({ viewport: { width: 1440, height: 900 }, extraHTTPHeaders: { 'X-Test-User': id } })
        await context.addInitScript(user => { try { localStorage.setItem('e2e-user', user) } catch { /* a sandboxed deck */ } }, id)
        const call = async (method: string, url: string, data?: unknown) => {
          const res = await context.request.fetch(url, { method, data })
          expect(res.ok(), `${method} ${url}: ${res.status()}`).toBe(true)
          return res.json()
        }
        await call('GET', '/api/me')
        return { id, page: await context.newPage(), call }
      },
      audience: async options => (await open(options || {})).newPage(),
    })
    await Promise.all(contexts.map(c => c.close()))
    expect(problems, 'errors in the pages').toEqual([])
  },
})
export { expect }
