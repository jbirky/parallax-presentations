// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// A deck runs its author's code, so the app keeps it to its own pages
// (electron/main.js): an outside link goes to the browser, a file:// page is
// refused, and so are the camera and the rest it doesn't use.

import { test, expect, recordExternalOpens } from '../support/electron'

test('sends an outside link to the browser', async ({ app, window }) => {
  const opened = await recordExternalOpens(app)
  expect(await window.evaluate(() => window.open('https://example.com/') === null)).toBe(true)
  await expect.poll(opened).toEqual(['https://example.com/'])
  expect(app.windows()).toHaveLength(1)
})

test('sends a page that leaves for an outside site to the browser', async ({ app, window }) => {
  const opened = await recordExternalOpens(app)
  const before = window.url()
  await window.evaluate(() => { location.href = 'https://example.com/' })
  await expect.poll(opened).toEqual(['https://example.com/'])
  expect(window.url()).toBe(before)
  expect(app.windows()).toHaveLength(1)
})

test('keeps a page from leaving for another local origin', async ({ app, window }) => {
  // 127.0.0.1 is not the app's own origin (localhost), so it's refused here
  // and handed to the browser like any other site
  const opened = await recordExternalOpens(app)
  const before = window.url()
  const other = before.replace('localhost', '127.0.0.1')
  await window.evaluate(url => { location.href = url }, other)
  await expect.poll(opened).toEqual([other])
  expect(window.url()).toBe(before)
  expect(app.windows()).toHaveLength(1)
})

test('refuses a file:// window and navigation', async ({ app, window, expected }) => {
  // Chromium's own word for the refusal
  expected.push(/Not allowed to load local resource: file:\/\/\/etc\/hosts/)
  const opened = await recordExternalOpens(app)
  const before = window.url()
  expect(await window.evaluate(() => window.open('file:///etc/hosts') === null)).toBe(true)
  await window.evaluate(() => { location.href = 'file:///etc/hosts' })
  await window.waitForTimeout(500)
  expect(window.url()).toBe(before)
  expect(app.windows()).toHaveLength(1)
  expect(await opened()).toEqual([])
})

test('refuses the camera, the microphone and location', async ({ window }) => {
  const states = await window.evaluate(async () => Promise.all(['camera', 'microphone', 'geolocation']
    .map(name => navigator.permissions.query({ name: name as PermissionName }).then(s => s.state))))
  expect(states).toEqual(['denied', 'denied', 'denied'])
})
