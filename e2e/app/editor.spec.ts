// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The editor, with the API faked (support/fake-api.ts): what each does to the
// slide, and to the deck it saves.

import path from 'node:path'
import { test, expect, canvas, drag, elements, middle, mod, openEditor, pickInsert } from '../support/app'
import type { FakeApi } from '../support/fake-api'

const shape = { id: 'box', type: 'shape', shape: 'rect', x: 200, y: 150, width: 200, height: 120, zIndex: 1, fill: '#4f46e5' }
const text = { id: 'words', type: 'text', x: 100, y: 100, width: 500, height: 80, zIndex: 1, content: '<p>Before</p>' }
const deckOf = (api: FakeApi, ...els: object[]) => api.add({ title: 'Editor test', slides: [{ id: 's1', notes: '', elements: els }] })
const saved = (api: FakeApi, id: string) => api.decks.get(id)!.slides[0].elements as any[]

test('a new presentation opens in the editor', async ({ page, api }) => {
  await page.goto('/dashboard')
  await page.getByRole('button', { name: 'New Presentation' }).last().click()
  await page.getByPlaceholder('My Presentation').fill('A talk from a test')
  await page.getByRole('button', { name: 'Create' }).click()
  await expect(page.getByRole('button', { name: 'Present', exact: true }).first()).toBeVisible()
  expect([...api.decks.values()].map(d => d.title)).toEqual(['A talk from a test'])
})

// Each insert tool, and the type of element it leaves in the saved deck. Those
// with a dialog are accepted as they open, with its example.
const SAVE = /^(Save|Insert|Insert Diagram|Insert diagram|Add|Done|Apply)$/
const INSERTS: [menu: 'Insert' | 'Charts' | 'Diagrams', item: string, type: string, how?: { sub?: string; dialog?: boolean }][] = [
  ['Insert', 'Text path', 'textpath'],
  ['Insert', '3D text', 'text3d'],
  ['Insert', 'Markdown', 'markdown'],
  ['Insert', 'LaTeX and TikZ', 'latex', { dialog: true }],
  ['Insert', 'Interactive equation', 'equation', { dialog: true }],
  ['Insert', 'Code', 'code', { dialog: true }],
  ['Insert', 'HTML', 'html', { dialog: true }],
  ['Insert', 'Flip card', 'shape'],
  ['Insert', 'Audience poll', 'poll', { sub: 'Quiz with a correct answer' }],
  ['Charts', '2D graph', 'graph', { dialog: true }],
  ['Charts', 'Bar chart', 'chart', { dialog: true }],
  ['Charts', 'Pie chart', 'chart', { dialog: true }],
  ['Charts', 'Gantt chart', 'gantt', { dialog: true }],
  ['Diagrams', 'Feynman diagram', 'feynman', { dialog: true }],
  ['Diagrams', 'Circuit', 'circuit', { dialog: true }],
  ['Diagrams', 'Logic gates', 'logic', { dialog: true }],
  ['Diagrams', 'Free-body diagram', 'freebody', { dialog: true }],
  ['Diagrams', 'Venn diagram', 'venn', { dialog: true }],
  ['Diagrams', 'Timing diagram', 'timing', { dialog: true }],
  ['Diagrams', 'Ray diagram', 'raydiagram', { dialog: true }],
  ['Diagrams', 'Geometry', 'geometry', { dialog: true }],
  ['Diagrams', 'Music notation', 'music', { dialog: true }],
  ['Diagrams', 'Timeline', 'timeline'],
  ['Diagrams', 'Periodic table', 'periodic'],
  ['Diagrams', 'Spherical harmonics', 'harmonics'],
]
for (const [menu, item, type, { sub, dialog } = {}] of INSERTS) {
  test(`${menu} › ${item} adds a ${type}`, async ({ page, api }) => {
    const deck = deckOf(api)
    await openEditor(page, deck)
    await pickInsert(page, menu, item, sub)
    if (dialog) await page.getByRole('button', { name: SAVE }).last().click()
    await expect(elements(page).first()).toBeVisible()
    await expect.poll(() => saved(api, deck.id).map(e => e.type)).toContain(type)
  })
}

test('the toolbar adds a text box, a shape and a table', async ({ page, api }) => {
  const deck = deckOf(api)
  await openEditor(page, deck)
  await page.getByRole('button', { name: 'Text box', exact: true }).click()
  // While a text box is selected, the toolbar is its own
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Shape', exact: true }).click()
  await page.locator('.shape-choice').first().click()
  await page.getByRole('button', { name: 'Table', exact: true }).click()
  await page.getByRole('button', { name: '2 × 3', exact: true }).click()
  await expect(elements(page)).toHaveCount(3)
  await expect.poll(() => saved(api, deck.id).map(e => e.type)).toEqual(['text', 'shape', 'table'])
})

test('an element is dragged, resized, and put back by undo', async ({ page, api }) => {
  const deck = deckOf(api, shape)
  await openEditor(page, deck)
  const box = elements(page).first()
  // Slide pixels to a screen pixel
  const scale = (await canvas(page).boundingBox())!.width / 960
  await drag(page, await middle(box), 100 * scale, 60 * scale)
  await expect.poll(() => saved(api, deck.id)[0].x).not.toBe(shape.x)
  const moved = { ...saved(api, deck.id)[0] }
  // Within the 10 px or so it snaps by
  expect(Math.abs(moved.x - 300)).toBeLessThanOrEqual(12)
  expect(Math.abs(moved.y - 210)).toBeLessThanOrEqual(12)
  expect([moved.width, moved.height]).toEqual([shape.width, shape.height])

  const corner = (await box.boundingBox())!
  await drag(page, { x: corner.x + corner.width, y: corner.y + corner.height }, 80 * scale, 50 * scale)
  await expect.poll(() => saved(api, deck.id)[0].width).toBeGreaterThan(shape.width + 50)
  expect([saved(api, deck.id)[0].x, saved(api, deck.id)[0].y]).toEqual([moved.x, moved.y])

  // A drag that takes the machine over half a second between two moves is more
  // than one step to undo (deckDoc.js captureTimeout), as on a busy macOS
  // runner, so each goes on until the box is where it should be
  const at = () => box.evaluate((e: HTMLElement) => [e.style.left, e.style.top, e.style.width, e.style.height].map(parseFloat))
  const until = async (keys: string, [x, y, width, height]: number[]) => {
    const want = JSON.stringify([x, y, width, height].map(n => Math.round(n)))
    const now = async () => JSON.stringify((await at()).map(n => Math.round(n)))
    for (let i = 0; i < 10 && (await now()) !== want; i++) {
      const was = await now()
      await page.keyboard.press(keys)
      await expect.poll(now).not.toBe(was)
    }
    expect(await now()).toBe(want)
  }
  const key = await mod(page)
  const placed = [moved.x, moved.y, shape.width, shape.height]
  await until(`${key}+z`, placed)
  await until(`${key}+z`, [shape.x, shape.y, shape.width, shape.height])
  await until(`${key}+y`, placed)
  await expect.poll(() => saved(api, deck.id)[0].x).toBe(moved.x)
})

test('a selected element is duplicated, copied, pasted and deleted from the keyboard', async ({ page, api }) => {
  const deck = deckOf(api, shape)
  await openEditor(page, deck)
  const key = await mod(page)
  await elements(page).first().click()
  await page.keyboard.press(`${key}+d`)
  await expect(elements(page)).toHaveCount(2)
  await page.keyboard.press(`${key}+c`)
  await page.keyboard.press(`${key}+v`)
  await expect(elements(page)).toHaveCount(3)
  await page.keyboard.press('Delete')
  await expect(elements(page)).toHaveCount(2)
  await expect.poll(() => saved(api, deck.id).length).toBe(2)
})

test('text is typed, made bold, saved, and there after a reload', async ({ page, api }) => {
  const deck = deckOf(api, text)
  await openEditor(page, deck)
  const key = await mod(page)
  await elements(page).first().dblclick()
  await expect(page.locator('.ProseMirror').first()).toBeFocused()
  await page.keyboard.press(`${key}+a`)
  await page.keyboard.type('After é ')
  await page.keyboard.press(`${key}+b`)
  await page.keyboard.type('bold')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await expect.poll(() => saved(api, deck.id)[0].content).toMatch(/After é .*<strong>bold<\/strong>/)
  await openEditor(page, deck)
  await expect(elements(page).first()).toHaveText('After é bold')
})

test('an uploaded picture goes on the slide', async ({ page, api }) => {
  const deck = deckOf(api)
  await openEditor(page, deck)
  const picture = path.join(__dirname, '../../client/public/social/parallax.jpg')
  await page.getByRole('button', { name: 'Image', exact: true }).first().click()
  const chooser = page.waitForEvent('filechooser')
  await page.getByText('Upload image…').click()
  await (await chooser).setFiles(picture)
  await expect.poll(() => saved(api, deck.id).map(e => e.type)).toEqual(['image'])
  await expect.poll(() => canvas(page).locator('img').first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0)
})

test('slides are added, and Present shows the deck in its own window', async ({ page, api }) => {
  const deck = deckOf(api, text)
  await openEditor(page, deck)
  await page.getByRole('button', { name: 'New slide', exact: true }).first().click()
  await expect.poll(() => api.decks.get(deck.id)!.slides.length).toBe(2)
  const popup = page.waitForEvent('popup')
  await page.getByRole('button', { name: 'Present', exact: true }).first().click()
  const win = await popup
  // The deck is in a sandboxed frame of the window's page
  const slides = win.frameLocator('iframe').first().locator('.reveal .slides section[data-slide-id]')
  await expect(slides).toHaveCount(2)
  await expect(slides.first()).toContainText('Before')
})
