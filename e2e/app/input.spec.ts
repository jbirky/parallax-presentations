// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Text that doesn't come from keys one at a time: composed with an input
// method, entered whole, and pasted from outside the editor.

import fs from 'node:fs'
import path from 'node:path'
import type { Page } from '@playwright/test'
import { test, expect, canvas, elements, mod, openEditor } from '../support/app'
import type { FakeApi } from '../support/fake-api'

const text = { id: 'words', type: 'text', x: 100, y: 100, width: 500, height: 80, zIndex: 1, content: '<p>Before</p>' }
const deckOf = (api: FakeApi, ...els: object[]) => api.add({ title: 'Input test', slides: [{ id: 's1', notes: '', elements: els }] })
const saved = (api: FakeApi, id: string) => api.decks.get(id)!.slides[0].elements as any[]

// The text box open for typing, with all of its text selected
async function typeIn(page: Page) {
  await elements(page).first().dblclick()
  await expect(page.locator('.ProseMirror').first()).toBeFocused()
  await page.keyboard.press(`${await mod(page)}+a`)
}
async function leave(page: Page) {
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
}

test('text composed with an input method is kept once, over an autosave', async ({ page, api, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium lets a test compose')
  const deck = deckOf(api, text)
  await openEditor(page, deck)
  await typeIn(page)
  const ime = await page.context().newCDPSession(page)
  const compose = (words: string) => ime.send('Input.imeSetComposition', { text: words, selectionStart: words.length, selectionEnd: words.length })
  await compose('n')
  await compose('に')
  // Still composing when the editor next saves
  await page.waitForTimeout(2000)
  await compose('にほん')
  await ime.send('Input.insertText', { text: '日本' })
  await leave(page)
  await expect.poll(() => saved(api, deck.id)[0].content).toMatch(/^<p[^>]*>日本<\/p>$/)
})

test('text entered without key presses, as emoji and dictation are, is kept', async ({ page, api }) => {
  const deck = deckOf(api, text)
  await openEditor(page, deck)
  await typeIn(page)
  await page.keyboard.insertText('Ünïcode 日本語 👩‍🔬')
  await leave(page)
  await expect.poll(() => saved(api, deck.id)[0].content).toMatch(/^<p[^>]*>Ünïcode 日本語 👩‍🔬<\/p>$/)
})

// ── From outside ─────────────────────────────────────────────────────────────

// Copies a page's content from another tab, by the browser's own clipboard
async function copyElsewhere(page: Page, html: string) {
  const other = await page.context().newPage()
  await other.setContent(html)
  const key = await mod(other)
  await other.keyboard.press(`${key}+a`)
  await other.keyboard.press(`${key}+c`)
  await other.close()
  await page.bringToFront()
}

// One clipboard may be the whole machine's, so these don't run side by side
test.describe('pasted from outside', () => {
  test.describe.configure({ mode: 'default' })

  test('words copied on another page become a text box, their bold kept', async ({ page, api }) => {
    const deck = deckOf(api)
    await openEditor(page, deck)
    await copyElsewhere(page, '<p>Copied <b>from</b> elsewhere</p>')
    await page.keyboard.press(`${await mod(page)}+v`)
    await expect.poll(() => saved(api, deck.id).map(e => e.type)).toEqual(['text'])
    expect(saved(api, deck.id)[0].content).toMatch(/Copied.*<(b|strong)[ >].*from.*elsewhere/)
    await expect(elements(page).first()).toHaveText('Copied from elsewhere')
  })

  test('words copied on another page go into the text box being typed in', async ({ page, api }) => {
    const deck = deckOf(api, text)
    await openEditor(page, deck)
    await copyElsewhere(page, '<p>Pasted <i>here</i></p>')
    await typeIn(page)
    await page.keyboard.press(`${await mod(page)}+v`)
    await leave(page)
    await expect.poll(() => saved(api, deck.id)[0].content).toMatch(/Pasted.*<(i|em)[ >].*here/)
    expect(saved(api, deck.id)).toHaveLength(1)
  })
})

// A screenshot on the clipboard. The event is made here: no engine lets a
// test put a picture on the clipboard in the same way.
test('a pasted picture is uploaded and put on the slide', async ({ page, api }) => {
  const deck = deckOf(api)
  await openEditor(page, deck)
  const bytes = [...fs.readFileSync(path.join(__dirname, '../../client/public/social/parallax.jpg'))]
  await page.evaluate(data => {
    const clipboard = new DataTransfer()
    clipboard.items.add(new File([new Uint8Array(data)], 'shot.jpg', { type: 'image/jpeg' }))
    const paste = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(paste, 'clipboardData', { value: clipboard })
    document.body.dispatchEvent(paste)
  }, bytes)
  await expect.poll(() => saved(api, deck.id).map(e => e.type)).toEqual(['image'])
  await expect(canvas(page).locator('img').first()).toBeVisible()
})
