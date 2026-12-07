// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Every entry of the editor's Insert, Charts and Diagrams menus: what picking
// it leaves in the saved deck. The last spec reads the menus, so an entry
// added without a test fails it.

import fs from 'node:fs'
import path from 'node:path'
import type { Page } from '@playwright/test'
import { test, expect, canvas, drag, elements, openEditor, pickInsert } from '../support/app'
import type { FakeApi } from '../support/fake-api'

type Menu = 'Insert' | 'Charts' | 'Diagrams'

const covered: string[] = []
// A spec for one menu entry, "Menu › item" or "Menu › item › sub-item"
function entry(name: string, run: Parameters<typeof test>[2]) {
  covered.push(name)
  test(name, run!)
}

const blank = (api: FakeApi) => api.add({ title: 'Insert test', slides: [{ id: 's1', notes: '', elements: [] }] })
const saved = (api: FakeApi, id: string) => api.decks.get(id)!.slides[0].elements as any[]

async function start(page: Page, api: FakeApi) {
  const deck = blank(api)
  await openEditor(page, deck)
  return deck
}
async function pick(page: Page, name: string) {
  const [menu, item, sub] = name.split(' › ')
  await pickInsert(page, menu as Menu, item, sub)
}
// The saved deck gets an element with at least these, and the canvas draws it
async function adds(page: Page, api: FakeApi, id: string, expected: Record<string, unknown>) {
  await expect.poll(() => saved(api, id)).toContainEqual(expect.objectContaining(expected))
  await expect(elements(page).first()).toBeVisible()
}
// Picks something that opens the file chooser, and gives it a file
async function choose(page: Page, open: () => Promise<unknown>, file: string | { name: string; mimeType: string; buffer: Buffer }) {
  const chooser = page.waitForEvent('filechooser')
  await open()
  await (await chooser).setFiles(file)
}

// Where a browser has no WebGL (the Linux container's Firefox), what draws in
// 3D logs it: the libraries, and the model viewer, which rethrows to stop. The
// element is still added and checked there.
const NEEDS_WEBGL = ['Insert › three.js', 'Insert › 3D model…', 'Diagrams › Molecule']
async function withoutWebGL(page: Page, name: string, expected: RegExp[]) {
  if (!NEEDS_WEBGL.includes(name)) return
  if (await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))) return
  expected.push(/^(console\.error|pageerror): (THREE\.WebGLRenderer: |Error creating WebGL context)/)
}

// Entries that add one element, some after a dialog accepted as it opens, with
// its example. What's expected tells each from its neighbors in the menu.
const ACCEPT = /^(Save|Insert|Insert Diagram|Insert diagram|Add|Done|Apply)$/
const words = (re: RegExp) => ({ content: expect.stringMatching(re) })
const SIMPLE: [name: string, expected: Record<string, unknown>, dialog?: 'dialog'][] = [
  ['Insert › Text path', { type: 'textpath' }],
  ['Insert › 3D text', { type: 'text3d' }],
  ['Insert › Kinetic text', { type: 'html', ...words(/@keyframes|animat/i) }, 'dialog'],
  ['Insert › LaTeX and TikZ', { type: 'latex' }, 'dialog'],
  ['Insert › Interactive equation', { type: 'equation' }, 'dialog'],
  ['Insert › Markdown', { type: 'markdown' }],
  ['Insert › Code', { type: 'code' }, 'dialog'],
  ['Insert › Math grid', { type: 'html', ...words(/<\/style>\s*<svg viewBox/) }, 'dialog'],
  ['Insert › Callout', { type: 'callout' }],
  ['Insert › HTML', { type: 'html', ...words(/HTML Embed/) }, 'dialog'],
  ['Insert › D3', { type: 'html', ...words(/d3\./) }, 'dialog'],
  ['Insert › p5.js', { type: 'p5', ...words(/createCanvas/) }, 'dialog'],
  ['Insert › anime.js', { type: 'html', ...words(/anime/i) }, 'dialog'],
  ['Insert › three.js', { type: 'html', ...words(/THREE\./) }, 'dialog'],
  ['Insert › Audience poll › Poll', { type: 'poll', correct: [] }],
  ['Insert › Audience poll › Quiz with a correct answer', { type: 'poll', correct: [0] }],
  ['Insert › Audience poll › Number guess', { type: 'poll', kind: 'number' }],
  ['Insert › Audience poll › Rating scale', { type: 'poll', kind: 'rating' }],
  ['Insert › Audience poll › Word cloud', { type: 'poll', kind: 'words' }],
  ['Insert › Audience poll › Q&A', { type: 'poll', kind: 'qa' }],
  ['Insert › Audience poll › Market game', { type: 'poll', kind: 'market' }],
  ['Charts › 2D graph', { type: 'graph', expressions: expect.arrayContaining([expect.objectContaining({ text: 'y = a sin(bx)' })]) }, 'dialog'],
  ['Charts › 3D graph', { type: 'graph', dims: 3 }, 'dialog'],
  ['Charts › Bar chart', { type: 'chart', kind: 'bar' }, 'dialog'],
  ['Charts › Line chart', { type: 'chart', kind: 'line' }, 'dialog'],
  ['Charts › Waterfall chart', { type: 'chart', kind: 'waterfall' }, 'dialog'],
  ['Charts › Pie chart', { type: 'chart', kind: 'pie' }, 'dialog'],
  ['Charts › Gantt chart', { type: 'gantt' }, 'dialog'],
  ['Diagrams › Feynman diagram', { type: 'feynman' }, 'dialog'],
  ['Diagrams › Circuit', { type: 'circuit' }, 'dialog'],
  ['Diagrams › Logic gates', { type: 'logic' }, 'dialog'],
  ['Diagrams › Free-body diagram', { type: 'freebody' }, 'dialog'],
  ['Diagrams › Venn diagram', { type: 'venn' }, 'dialog'],
  ['Diagrams › Timing diagram', { type: 'timing' }, 'dialog'],
  ['Diagrams › Ray diagram', { type: 'raydiagram' }, 'dialog'],
  ['Diagrams › Neural network', { type: 'neuralnet' }, 'dialog'],
  ['Diagrams › Timeline', { type: 'timeline' }],
  ['Diagrams › Music notation', { type: 'music' }, 'dialog'],
  ['Diagrams › Geometry', { type: 'geometry' }, 'dialog'],
  ['Diagrams › Periodic table', { type: 'periodic' }],
  ['Diagrams › Spherical harmonics', { type: 'harmonics' }],
]
for (const [name, expected, dialog] of SIMPLE) {
  entry(name, async ({ page, api, expected: errors }) => {
    const deck = await start(page, api)
    await withoutWebGL(page, name, errors)
    await pick(page, name)
    if (dialog) await page.getByRole('button', { name: ACCEPT }).last().click()
    await adds(page, api, deck.id, expected)
  })
}

// ── Files ──────────────────────────────────────────────────────────────────

const picture = path.join(__dirname, '../../client/public/social/parallax.jpg')
const STL = 'solid t\nfacet normal 0 0 1\nouter loop\nvertex 0 0 0\nvertex 1 0 0\nvertex 0 1 0\nendloop\nendfacet\nendsolid t\n'
const WATER = '3\nwater\nO 0 0 0\nH 0.96 0 0\nH -0.24 0.93 0\n'
// A tenth of a second of silence
const WAV = (() => {
  const b = Buffer.alloc(44 + 800, 128)
  b.write('RIFF', 0); b.writeUInt32LE(836, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(8000, 24); b.writeUInt32LE(8000, 28)
  b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write('data', 36); b.writeUInt32LE(800, 40)
  return b
})()
const ONE_PAGE_PDF = [
  '%PDF-1.4',
  '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
  '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
  '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 200 100] >> endobj',
  'trailer << /Root 1 0 R >>',
  '%%EOF',
].join('\n')

const UPLOADS: [name: string, type: string, file: { name: string; mimeType: string; buffer: Buffer }][] = [
  // Not a film that plays: only the element is checked
  ['Insert › Upload video…', 'video', { name: 'clip.mp4', mimeType: 'video/mp4', buffer: Buffer.from('film') }],
  ['Insert › Upload audio…', 'audio', { name: 'tone.wav', mimeType: 'audio/wav', buffer: WAV }],
  ['Insert › 3D model…', 'model', { name: 'tri.stl', mimeType: 'model/stl', buffer: Buffer.from(STL) }],
]
for (const [name, type, file] of UPLOADS) {
  entry(name, async ({ page, api, expected }) => {
    const deck = await start(page, api)
    await withoutWebGL(page, name, expected)
    const ext = file.name.split('.').pop()!
    api.next = { ext, type: file.mimeType, body: file.buffer }
    await choose(page, () => pick(page, name), file)
    await adds(page, api, deck.id, { type, src: expect.stringMatching(new RegExp(`^/uploads/.+\\.${ext}$`)) })
  })
}

entry('Insert › Video from URL…', async ({ page, api }) => {
  const deck = await start(page, api)
  page.once('dialog', d => d.accept('https://example.com/clip.mp4'))
  await pick(page, 'Insert › Video from URL…')
  await adds(page, api, deck.id, { type: 'video', src: 'https://example.com/clip.mp4' })
})

entry('Insert › PDF pages…', async ({ page, api }) => {
  const deck = await start(page, api)
  await choose(page, () => pick(page, 'Insert › PDF pages…'), { name: 'one.pdf', mimeType: 'application/pdf', buffer: Buffer.from(ONE_PAGE_PDF) })
  await page.getByRole('button', { name: 'Insert 1 Page' }).click()
  await adds(page, api, deck.id, { type: 'image' })
})

// Kept as drawn unless a graph is asked for: a picture per layer, or one graph
async function importFigure(page: Page) {
  const figure = fs.readFileSync(path.join(__dirname, '../../client/src/utils/plotImport/fixtures/decay.svg'))
  await choose(page, () => pick(page, 'Charts › Plot from SVG/PDF…'), { name: 'decay.svg', mimeType: 'image/svg+xml', buffer: figure })
}
entry('Charts › Plot from SVG/PDF…', async ({ page, api }) => {
  const deck = await start(page, api)
  await importFigure(page)
  await page.getByRole('button', { name: 'Insert figure with 2 layers' }).click()
  await expect.poll(() => saved(api, deck.id).length).toBeGreaterThan(2)
  expect(new Set(saved(api, deck.id).map(e => e.groupId)).size).toBe(1)
  await expect(elements(page).first()).toBeVisible()
})
test('a plot can be imported as a graph of its data', async ({ page, api }) => {
  const deck = await start(page, api)
  await importFigure(page)
  await page.getByRole('radio', { name: /Make a graph of its data/ }).check()
  await page.getByRole('button', { name: 'Insert graph with 2 layers' }).click()
  await adds(page, api, deck.id, { type: 'graph' })
})

entry('Diagrams › Molecule', async ({ page, api, expected }) => {
  const deck = await start(page, api)
  await withoutWebGL(page, 'Diagrams › Molecule', expected)
  api.next = { ext: 'xyz', type: 'chemical/x-xyz', body: WATER }
  await pick(page, 'Diagrams › Molecule')
  await page.getByRole('tab', { name: 'File' }).click()
  await choose(page, () => page.getByRole('button', { name: /Choose a structure file/ }).click(),
    { name: 'water.xyz', mimeType: 'chemical/x-xyz', buffer: Buffer.from(WATER) })
  await adds(page, api, deck.id, { type: 'molecule' })
})

for (const [sub, pictures, mode] of [['Deep zoom', 1, 'zoom'], ['Compare two images', 2, 'slider']] as const) {
  const name = `Insert › Image viewer › ${sub}`
  entry(name, async ({ page, api }) => {
    const deck = await start(page, api)
    await pick(page, name)
    for (let i = 0; i < pictures; i++) {
      await choose(page, () => page.getByRole('button', { name: 'Upload…' }).first().click(), picture)
      await expect(page.getByRole('button', { name: 'Replace…' })).toHaveCount(i + 1)
    }
    await page.getByRole('button', { name: 'Insert', exact: true }).last().click()
    await adds(page, api, deck.id, { type: 'imageviewer', mode })
  })
}

// ── Chosen or drawn by hand ─────────────────────────────────────────────────

entry('Diagrams › Basic diagram', async ({ page, api }) => {
  const deck = await start(page, api)
  await pick(page, 'Diagrams › Basic diagram')
  await page.getByRole('button', { name: /Rectangle$/ }).first().click()
  // Between the grid lines, 40 apart: a click on one places nothing
  await page.locator('svg[viewBox="0 0 800 500"]').click({ position: { x: 420, y: 260 } })
  await page.getByRole('button', { name: 'Insert Diagram' }).click()
  await adds(page, api, deck.id, { type: 'html', ...words(/<svg[\s\S]*<rect/) })
})

// An empty diagram isn't added, so a box is placed first
entry('Diagrams › TikZ diagram', async ({ page, api }) => {
  const deck = await start(page, api)
  await pick(page, 'Diagrams › TikZ diagram')
  const editor = page.frameLocator('iframe[title="TikZ diagram editor"]')
  await editor.locator('#tool-box').click()
  await editor.locator('#canvas-wrap').click({ position: { x: 210, y: 170 } })
  await page.getByRole('button', { name: 'Save', exact: true }).last().click()
  await adds(page, api, deck.id, { type: 'tikz', tikz: expect.stringContaining('\\node') })
})

entry('Insert › Draw', async ({ page, api }) => {
  const deck = await start(page, api)
  await pick(page, 'Insert › Draw')
  const area = (await canvas(page).boundingBox())!
  await drag(page, { x: area.x + area.width * 0.3, y: area.y + area.height * 0.3 }, 200, 100)
  await adds(page, api, deck.id, { type: 'drawing' })
})

// It opens the Shape menu, where the icons are
entry('Insert › Icon', async ({ page, api }) => {
  const deck = await start(page, api)
  await pick(page, 'Insert › Icon')
  await page.getByRole('textbox', { name: 'Search icons' }).fill('rocket')
  await page.getByTitle('Rocket', { exact: true }).click()
  await adds(page, api, deck.id, { type: 'icon' })
})

// ── Several elements at once ────────────────────────────────────────────────

for (const n of [2, 3, 4]) {
  const name = `Insert › Tabs › ${n} tabs`
  entry(name, async ({ page, api }) => {
    const deck = await start(page, api)
    await pick(page, name)
    await expect.poll(() => saved(api, deck.id).filter(e => e.clickAction).length).toBe(n)
    // Each tab shows its own things, which no other tab shows
    const shown = saved(api, deck.id).filter(e => e.clickAction).map(e => e.clickAction.show as string[])
    expect(shown.every(ids => ids.length > 0)).toBe(true)
    expect(new Set(shown.flat()).size).toBe(shown.flat().length)
    // The first tab's panel is on the slide; the others start hidden
    await expect(elements(page)).toHaveCount(saved(api, deck.id).filter(e => !e.startHidden).length)
  })
}

entry('Insert › Hotspot', async ({ page, api }) => {
  const deck = await start(page, api)
  await pick(page, 'Insert › Hotspot')
  await expect.poll(() => saved(api, deck.id).length).toBe(3)
  const [marker, ...card] = saved(api, deck.id)
  expect(marker.hoverAction.show).toEqual(card.map(e => e.id))
})

entry('Insert › Flip card', async ({ page, api }) => {
  const deck = await start(page, api)
  await pick(page, 'Insert › Flip card')
  await expect.poll(() => saved(api, deck.id).map(e => [e.type, e.backfaceHidden])).toEqual([['shape', true], ['shape', true]])
  // A click on either face turns both over
  const faces = saved(api, deck.id)
  for (const face of faces) expect(face.clickAction.set.map((s: any) => s.id)).toEqual(faces.map(f => f.id))
})

entry('Insert › Quiz', async ({ page, api }) => {
  const deck = await start(page, api)
  await pick(page, 'Insert › Quiz')
  // A question and three answers, each changing its own look when clicked
  await expect.poll(() => saved(api, deck.id).map(e => e.type)).toEqual(['text', 'shape', 'shape', 'shape'])
  for (const answer of saved(api, deck.id).slice(1)) expect(answer.clickAction.set[0].id).toBe(answer.id)
})

const RULES: [string, shape: string, long?: 'wide' | 'tall'][] = [
  ['Thin line', 'rect', 'wide'], ['Medium line', 'rect', 'wide'], ['Heavy line', 'rect', 'wide'], ['Diagonal line', 'line'],
  ['Thin vertical line', 'rect', 'tall'], ['Medium vertical line', 'rect', 'tall'], ['Heavy vertical line', 'rect', 'tall'],
  ['Dot', 'circle'], ['Circle', 'circle'], ['Large circle', 'circle'],
  ['Dark block', 'rect'], ['Mid block', 'rect'], ['Light block', 'rect'], ['Accent block', 'rect'],
]
for (const [sub, shape, long] of RULES) {
  const name = `Insert › Lines and rules › ${sub}`
  entry(name, async ({ page, api }) => {
    const deck = await start(page, api)
    await pick(page, name)
    await expect.poll(() => saved(api, deck.id).map(e => [e.type, e.shape])).toEqual([['shape', shape]])
    const [rule] = saved(api, deck.id)
    if (long === 'wide') expect(rule.width).toBeGreaterThan(rule.height * 20)
    if (long === 'tall') expect(rule.height).toBeGreaterThan(rule.width * 20)
  })
}

const GRIDS: [string, shape: string, count: number][] = [
  ['2 × 2 squares', 'rect', 4], ['3 × 2 rectangles', 'rect', 6], ['4 × 3 rectangles', 'rect', 12],
  ['3 × 3 circles', 'circle', 9], ['4 × 2 cards', 'rounded-rect', 8], ['6 × 1 strip', 'rect', 6],
]
for (const [sub, shape, count] of GRIDS) {
  const name = `Insert › Modular grid › ${sub}`
  entry(name, async ({ page, api }) => {
    const deck = await start(page, api)
    await pick(page, name)
    await expect.poll(() => saved(api, deck.id).map(e => e.shape)).toEqual(Array(count).fill(shape))
    await expect(elements(page)).toHaveCount(count)
  })
}

// ── The menus themselves ────────────────────────────────────────────────────

// "Browse plugins…" adds nothing itself, and this build has no plugins
const NO_ELEMENT = ['Insert › Browse plugins…']

test('every entry in the Insert, Charts and Diagrams menus has a test here', async ({ page, api }) => {
  await start(page, api)
  const found: string[] = []
  for (const menu of ['Insert', 'Charts', 'Diagrams']) {
    await page.getByRole('button', { name: menu, exact: true }).first().click()
    const items = page.locator('.insert-item:not(.insert-sub)')
    await expect(items.first()).toBeVisible()
    for (const item of await items.all()) {
      const label = (await item.locator(':scope > span:not(.insert-icon)').innerText()).trim()
      if (await item.getAttribute('aria-expanded') === null) { found.push(`${menu} › ${label}`); continue }
      await item.click()
      const subs = await page.locator('.insert-sub > span:not(.insert-icon)').allInnerTexts()
      found.push(...subs.map(sub => `${menu} › ${label} › ${sub.trim()}`))
      await item.click()
    }
    await page.keyboard.press('Escape')
  }
  expect(found.sort()).toEqual([...covered, ...NO_ELEMENT].sort())
})
