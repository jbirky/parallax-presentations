// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The desktop app starts: one window on its own server, its data in the
// folder it's given, in Chromium's sandbox, and another port when
// 3002 is taken.

import net from 'node:net'
import path from 'node:path'
import { test, expect, launchApp, closeApp, newPresentation, filesContaining, pageSandboxed } from '../support/electron'

test('opens one window on the app', async ({ app, window }) => {
  expect(app.windows()).toHaveLength(1)
  expect(window.url()).toMatch(/^http:\/\/localhost:\d+\/$/)
  await expect(window).toHaveTitle(/Parallax/)
})

test('keeps its data in the folder it is given', async ({ window, dataDir }) => {
  await newPresentation(window, 'Kept in its folder')
  await expect.poll(() => filesContaining(path.join(dataDir, 'data'), 'Kept in its folder').length).toBeGreaterThan(0)
})

test('runs in Chromium’s sandbox, with no Node in its pages', async ({ app, window }) => {
  expect(await pageSandboxed(app, window)).toBe(true)
  expect(await window.evaluate(() => typeof (globalThis as { process?: unknown }).process)).toBe('undefined')
  expect(await app.evaluate(({ app }) => app.isPackaged)).toBe(!!process.env.PARALLAX_ELECTRON_EXE)
})

test('runs self-hosted on files, whatever the repo’s env file says', async ({ app }) => {
  // The server loads the repo's env file, which a cloud checkout fills with
  // live settings; dotenv never overrides what is already set
  const env = await app.evaluate(() => [process.env.PARALLAX_MODE, process.env.PARALLAX_DB, process.env.PARALLAX_STORAGE])
  expect(env).toEqual(['selfhosted', 'file', 'local'])
})

test('serves its docs pages, in English and translated, from what it was packaged with', async ({ window }) => {
  const read = (url: string) => window.evaluate(async u => {
    const r = await fetch(u)
    return { status: r.status, language: r.headers.get('content-language'), text: await r.text() }
  }, url)
  const sidebar = await window.evaluate(() => fetch('/api/docs/sidebar').then(r => r.json()))
  expect(sidebar.groups.length).toBeGreaterThan(0)
  const english = await read('/api/docs/guide/getting-started')
  expect(english.status).toBe(200)
  expect(english.text.length).toBeGreaterThan(100)
  const french = await read('/api/docs/guide/getting-started?lang=fr')
  expect(french.status).toBe(200)
  expect(french.language).toBe('fr')
})

test('starts on another port when 3002 is taken', async ({}, testInfo) => {
  const holder = net.createServer()
  await new Promise<void>((resolve, reject) => { holder.once('error', reject); holder.listen(3002, '127.0.0.1', resolve) })
  try {
    const { app, window } = await launchApp({ dataDir: testInfo.outputPath('user-data') })
    try {
      await expect(window.getByRole('button', { name: 'New Presentation' }).last()).toBeVisible({ timeout: 20_000 })
      expect(new URL(window.url()).port).not.toBe('3002')
    } finally { await closeApp(app) }
  } finally { holder.close() }
})

