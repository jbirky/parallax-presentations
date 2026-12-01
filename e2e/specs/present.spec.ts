// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// Present mode: every fixture deck loads without errors; the keys that move
// through a talk change slides; and a tall slide scrolls by wheel, trackpad
// or touch, never by keys (CLAUDE.md, product rules).

import { test, expect } from '../support/errors'
import { fixtures, fixture, openDeck, goToSlide, slideIndex, indices, settle } from '../support/deck'

test.describe('every fixture deck', () => {
  for (const { name, deck } of fixtures()) {
    test(`${name} loads with all its slides`, async ({ page }) => {
      await openDeck(page, name)
      const ids = await page.locator('.reveal .slides > section').evaluateAll(els => els.map(el => el.getAttribute('data-slide-id')))
      expect(ids).toEqual(deck.slides.map(s => s.id))
      expect(await slideIndex(page)).toBe(0)
    })
  }
})

test.describe('keys change slides', () => {
  test('arrows, space and PageDown go forward; arrows, PageUp and Shift+Space go back', async ({ page }) => {
    await openDeck(page, 'text-layouts')
    await page.evaluate(() => window.Reveal.configure({ transition: 'none' }))
    const steps: [string, number][] = [
      ['ArrowRight', 1], ['Space', 2], ['PageDown', 3], ['ArrowLeft', 2], ['PageUp', 1], ['Shift+Space', 0],
    ]
    for (const [key, expected] of steps) {
      await page.keyboard.press(key)
      await expect.poll(() => slideIndex(page), { message: `after ${key}` }).toBe(expected)
    }
  })

  test('a slide’s fragments come first, one key at a time', async ({ page }) => {
    await openDeck(page, 'interactions')
    await goToSlide(page, 1)
    const shown = () => page.locator('.reveal .slides section.present .fragment.visible').count()
    await page.keyboard.press('ArrowRight')
    await expect.poll(shown).toBe(1)
    await page.keyboard.press('Space')
    await expect.poll(shown).toBe(2)
    expect(await slideIndex(page)).toBe(1)
    await page.keyboard.press('PageDown')
    await expect.poll(() => slideIndex(page)).toBe(2)
  })

  test('a click action changes slides, and a visibility action swaps panels', async ({ page }) => {
    await openDeck(page, 'interactions')
    // The overview panel keeps a copy of each slide: look at the slide itself
    const slide = page.locator('.reveal .slides section.present')
    const panelA = slide.locator('[data-el="panelA"]')
    const panelB = slide.locator('[data-el="panelB"]')
    await expect(panelA).toBeVisible()
    await expect(panelB).toBeHidden()
    // A clicker is marked by its action (data-el marks only what actions change)
    await slide.locator('[data-action="visibility"][data-action-show="panelB"]').click()
    await expect(panelB).toBeVisible()
    await expect(panelA).toBeHidden()
    await goToSlide(page, 2)
    await page.locator('.reveal .slides section.present [data-action="slide"]').click()
    await expect.poll(() => slideIndex(page)).toBe(0)
  })
})

test.describe('a tall slide', () => {
  const TALL = fixture('scrolling').deck.slides.findIndex(s => s.scrollHeight)
  const scroller = '.reveal .slides section.present > .slide-scroller'
  const scrollTop = (page: import('@playwright/test').Page) => page.locator(scroller).evaluate(el => el.scrollTop)

  test.beforeEach(async ({ page }) => {
    await openDeck(page, 'scrolling')
    await goToSlide(page, TALL)
    expect(await scrollTop(page)).toBe(0)
  })

  test('scrolls with the mouse wheel and stays on the slide', async ({ page }) => {
    await page.mouse.move(480, 300)
    await page.mouse.wheel(0, 400)
    await expect.poll(() => scrollTop(page)).toBeGreaterThan(300)
    expect(await slideIndex(page)).toBe(TALL)
    await page.mouse.wheel(0, -1000)
    await expect.poll(() => scrollTop(page)).toBe(0)
  })

  test('scrolls with a trackpad’s many small deltas', async ({ page }) => {
    await page.mouse.move(480, 300)
    for (let i = 0; i < 16; i++) await page.mouse.wheel(0, 18)
    await expect.poll(() => scrollTop(page)).toBeGreaterThan(200)
    expect(await slideIndex(page)).toBe(TALL)
  })

  for (const key of ['ArrowDown', 'ArrowUp', 'End', 'Home', 'PageDown', 'Space', 'ArrowRight']) {
    test(`does not scroll with ${key}`, async ({ page }) => {
      // Focus the scroller, as a click into it would, where a browser's own
      // key scrolling would act
      await page.locator(scroller).click({ position: { x: 480, y: 300 } })
      const before = await indices(page)
      await page.keyboard.press(key)
      await settle(page)
      await page.waitForTimeout(400)
      await page.evaluate(n => window.Reveal.slide(n, 0), TALL)
      await settle(page)
      expect(await scrollTop(page), `${key} scrolled the canvas`).toBe(0)
      expect(before.h).toBe(TALL)
    })
  }

  test('keys that move forward leave it for the next slide', async ({ page }) => {
    for (const key of ['PageDown', 'Space', 'ArrowRight']) {
      await goToSlide(page, TALL)
      await page.keyboard.press(key)
      await expect.poll(() => slideIndex(page), { message: key }).toBe(TALL + 1)
    }
  })
})

test.describe('a tall slide, on a touch screen', () => {
  test.use({ hasTouch: true })

  test('scrolls with a finger', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'the touches are sent through CDP')
    const TALL = fixture('scrolling').deck.slides.findIndex(s => s.scrollHeight)
    await openDeck(page, 'scrolling')
    await goToSlide(page, TALL)
    const scroller = page.locator('.reveal .slides section.present > .slide-scroller')
    // A finger dragged up the slide, as raw touch events (Chromium's
    // synthesized scroll gesture doesn't scroll in headless mode)
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 480, y: 420 }] })
    for (let i = 1; i <= 10; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 480, y: 420 - i * 25 }] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(() => scroller.evaluate(el => el.scrollTop)).toBeGreaterThan(150)
    expect(await slideIndex(page)).toBe(TALL)
  })
})

// latex.js 0.12's browser build defines window.latexjs, but the page a LaTeX
// table is drawn in (generateHTML.js, latexRenderer.js) calls HtmlGenerator
// and parse as globals. Expected to fail until that's fixed: then drop
// test.fail and the entry in visual.spec.ts's KNOWN_BROKEN.
test('a LaTeX table is drawn', async ({ page }) => {
  test.fail(true, 'known bug: "HtmlGenerator is not defined"')
  await openDeck(page, 'latex')
  await goToSlide(page, fixture('latex').deck.slides.findIndex(s => s.id === 'tabular'))
  const frame = page.frameLocator('.reveal .slides section.present iframe').first()
  await expect(frame.locator('#out')).not.toContainText('Error', { timeout: 3000 })
  await expect(frame.locator('#out table, #out .tabular').first()).toBeVisible({ timeout: 3000 })
})

test('the heavy deck loads and moves to its last slide', async ({ page }) => {
  test.slow()
  const started = Date.now()
  await openDeck(page, 'heavy')
  const loadMs = Date.now() - started
  test.info().annotations.push({ type: 'load', description: `${loadMs} ms` })
  const count = fixture('heavy').deck.slides.length
  await page.keyboard.press('End')
  await expect.poll(() => slideIndex(page)).toBe(count - 1)
  await page.keyboard.press('Home')
  await expect.poll(() => slideIndex(page)).toBe(0)
})
