// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Spherical harmonics draw with WebGL, whose context a browser can take away
// at any time (the GPU reset, memory short): they get another and draw again,
// and say WebGL is off only when it is (client/src/utils/harmonicsView.js).

import type { Page } from '@playwright/test'
import { test, expect } from '../support/errors'
import { fixture, openDeck, goToSlide } from '../support/deck'

const SLIDE = fixture('diagrams').deck.slides.findIndex(s => s.id === 'orbitals-0')
const NOTE = 'Drawing this needs WebGL 2'

// The first n contexts the page makes are lost at once, or with off, none is made
const breakWebGL = (page: Page, n: number, off = false) => page.addInitScript(([lose, none]) => {
  const w = window as any
  w.contexts = []
  const get = HTMLCanvasElement.prototype.getContext as any
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
    if (type !== 'webgl2') return get.call(this, type, ...rest)
    if (none) return null
    const gl = get.call(this, type, ...rest)
    w.contexts.push(gl)
    if (gl && w.contexts.length <= lose) gl.getExtension('WEBGL_lose_context').loseContext()
    return gl
  } as any
}, [n, off] as const)

// How much of the slide's figure is painted, or of the overview's picture of it
const painted = (page: Page, at = '.reveal .slides section.present [data-sh] canvas') => page.evaluate(sel => {
  const c = document.querySelector(sel) as HTMLCanvasElement
  if (!c || !c.width) return 0
  const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data
  let n = 0
  for (let i = 3; i < d.length; i += 4) if (d[i]) n++
  return n / (c.width * c.height)
}, at)

// Not in headless Firefox on Linux
const needsWebGL = async (page: Page) => {
  test.skip(!await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2')), 'this browser has no WebGL 2')
}

test.describe('spherical harmonics', () => {
  test('draw once there is a context again, after ones lost as they were made', async ({ page }) => {
    await needsWebGL(page)
    await breakWebGL(page, 2)
    await openDeck(page, 'diagrams')
    await goToSlide(page, SLIDE)
    await expect.poll(() => painted(page), { timeout: 10_000 }).toBeGreaterThan(0.02)
    await expect(page.locator('section.present').getByText(NOTE)).toBeHidden()
  })

  test('draw again after their context is lost', async ({ page }) => {
    await needsWebGL(page)
    await breakWebGL(page, 0)
    await openDeck(page, 'diagrams')
    await goToSlide(page, SLIDE)
    await expect.poll(() => painted(page), { timeout: 10_000 }).toBeGreaterThan(0.02)
    await page.evaluate(() => {
      const w = window as any
      w.contexts[w.contexts.length - 1].getExtension('WEBGL_lose_context').loseContext()
      // The next picture, drawn before the page hears of the loss
      const c = document.querySelector('section.present [data-sh] canvas') as HTMLCanvasElement
      c.getContext('2d')!.clearRect(0, 0, c.width, c.height)
      const at = (type: string, x: number) => c.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: 200, button: 0, bubbles: true }))
      at('pointerdown', 200); at('pointermove', 240); at('pointerup', 240)
    })
    await expect.poll(() => painted(page), { timeout: 10_000 }).toBeGreaterThan(0.02)
  })

  // The overview's are drawn once and let go of
  test('draw in the overview too, once there is a context', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the same on a desktop')
    await needsWebGL(page)
    await breakWebGL(page, 2)
    await openDeck(page, 'diagrams')
    await page.getByText('Overview').first().click()
    await expect.poll(() => painted(page, '[inert] [data-sh] canvas'), { timeout: 10_000 }).toBeGreaterThan(0.02)
  })

  test('stop trying when every context is lost, and say so', async ({ page }) => {
    await needsWebGL(page)
    await breakWebGL(page, 1000)
    await openDeck(page, 'diagrams')
    await goToSlide(page, SLIDE)
    await expect(page.locator('section.present').getByText(NOTE)).toBeVisible({ timeout: 15_000 })
    const made = () => page.evaluate(() => (window as any).contexts.length)
    const n = await made()
    expect(n).toBeLessThan(10)
    await page.waitForTimeout(1000)
    expect(await made()).toBe(n)
  })

  test('say so when WebGL is off', async ({ page }) => {
    await breakWebGL(page, 0, true)
    await openDeck(page, 'diagrams')
    await goToSlide(page, SLIDE)
    await expect(page.locator('section.present').getByText(NOTE)).toBeVisible({ timeout: 15_000 })
  })
})
