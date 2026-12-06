// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The desktop app's own round trip: a presentation made, kept and found
// again after a relaunch; presented in a window of its own; and downloaded
// as one offline HTML file.

import fs from 'node:fs'
import { test, expect, launchApp, closeApp, newPresentation, saveDownloadsTo, filesContaining } from '../support/electron'
import { canvas } from '../support/app'
import type { Page } from '@playwright/test'

const TITLE = 'Desktop check'
const TEXT = 'Hello from Electron'

// TEXT as the first slide's title
async function addText(window: Page) {
  await canvas(window).getByText('Click to add title').click()
  const editor = window.locator('.ProseMirror').first()
  await expect(editor).toBeFocused()
  // In one go: keys typed while the title's editor starts can be lost
  await editor.fill(TEXT)
  await window.keyboard.press('Escape')
  await window.keyboard.press('Escape')
  await expect(canvas(window)).toContainText(TEXT)
}

test('makes a deck, and finds it again after a relaunch', async ({ app, window, dataDir }) => {
  await newPresentation(window, TITLE)
  await addText(window)
  // Saved to disk before the app goes
  await expect.poll(() => filesContaining(dataDir, TEXT).length, { timeout: 20_000 }).toBeGreaterThan(0)
  await closeApp(app)

  const again = await launchApp({ dataDir })
  try {
    await again.window.getByText(TITLE).first().click()
    await expect(canvas(again.window)).toContainText(TEXT, { timeout: 20_000 })
  } finally { await closeApp(again.app) }
})

test('presents in a window of its own, and keys change slides', async ({ app, window }) => {
  await newPresentation(window, TITLE)
  for (let i = 0; i < 2; i++) await window.getByRole('button', { name: 'New slide', exact: true }).first().click()
  const opened = app.waitForEvent('window')
  await window.getByRole('button', { name: 'Present', exact: true }).first().click()
  const shown = await opened
  const deck = shown.frameLocator('iframe').first()
  await expect(deck.locator('.reveal .slides section[data-slide-id]')).toHaveCount(3, { timeout: 20_000 })
  const past = () => deck.locator('.reveal .slides > section.past').count()
  // A key at a time, each once the slide has moved: on Windows a second key
  // sent straight after the first was lost while the deck took the first
  await deck.locator('body').press('ArrowRight')
  await expect.poll(past).toBe(1)
  await deck.locator('body').press('ArrowRight')
  await expect.poll(past).toBe(2)
})

test('downloads the deck as one offline HTML file', async ({ app, window }, testInfo) => {
  const dir = testInfo.outputPath('downloads')
  await saveDownloadsTo(app, dir)
  await newPresentation(window, TITLE)
  await addText(window)
  await window.getByRole('menuitem', { name: 'File' }).click()
  await window.getByRole('menuitem', { name: 'Export' }).click()
  await window.getByRole('menuitem', { name: 'Offline HTML' }).click()
  const file = `${dir}/Desktop_check_offline.html`
  await expect.poll(() => fs.existsSync(file), { timeout: 30_000 }).toBe(true)
  await expect.poll(() => fs.readFileSync(file, 'utf8').includes(TEXT)).toBe(true)
  expect(fs.readFileSync(file, 'utf8')).not.toContain('http://localhost')
})
