// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Present mode: every fixture deck loads without errors; the keys that move
// through a talk change slides; and a tall slide scrolls by wheel, trackpad
// or touch, never by keys (CLAUDE.md, product rules). Specs tagged @device
// also run on a real iPhone and iPad (playwright.devices.config.ts).

import { test, expect } from '../support/errors'
import { fixtures, fixture, openDeck, goToSlide, slideIndex, indices, settle, inScrollView, SLIDES, slowDeck } from '../support/deck'

test.describe('every fixture deck', { tag: '@device' }, () => {
  for (const { name, deck } of fixtures()) {
    test(`${name} loads with all its slides`, async ({ page, browserName }) => {
      if (name === 'heavy') test.setTimeout(slowDeck(browserName, test.info().timeout))
      await openDeck(page, name)
      const ids = await page.locator(SLIDES).evaluateAll(els => els.map(el => el.getAttribute('data-slide-id')))
      expect(ids).toEqual(deck.slides.map(s => s.id))
      expect(await slideIndex(page)).toBe(0)
    })
  }
})

test.describe('keys change slides', () => {
  test.skip(({ viewport }) => inScrollView(viewport), 'a phone has no keys: reveal.js shows its scroll view')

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

  test.skip(({ viewport }) => inScrollView(viewport), 'a phone has no keys: reveal.js shows its scroll view')

  test.beforeEach(async ({ page }) => {
    await openDeck(page, 'scrolling')
    await goToSlide(page, TALL)
    expect(await scrollTop(page)).toBe(0)
  })

  test('scrolls with the mouse wheel and stays on the slide', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a touch screen has no wheel')
    await page.mouse.move(480, 300)
    await page.mouse.wheel(0, 400)
    await expect.poll(() => scrollTop(page)).toBeGreaterThan(300)
    expect(await slideIndex(page)).toBe(TALL)
    await page.mouse.wheel(0, -1000)
    await expect.poll(() => scrollTop(page)).toBe(0)
  })

  test('scrolls with a trackpad’s many small deltas', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a touch screen has no trackpad')
    await page.mouse.move(480, 300)
    for (let i = 0; i < 16; i++) await page.mouse.wheel(0, 18)
    await expect.poll(() => scrollTop(page)).toBeGreaterThan(200)
    expect(await slideIndex(page)).toBe(TALL)
  })

  for (const key of ['ArrowDown', 'ArrowUp', 'End', 'Home', 'PageDown', 'Space', 'ArrowRight']) {
    test(`does not scroll with ${key}`, async ({ page }) => {
      // Focus the scroller, as a click into it would, where a browser's own
      // key scrolling would act
      await page.locator(scroller).click()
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

test.describe('a tall slide, on a touch screen', { tag: '@device' }, () => {
  test.use({ hasTouch: true })

  test('scrolls with a finger', async ({ page, browserName }) => {
    // A real device on BrowserStack (playwright.devices.config.ts) has no
    // CDP; it scrolls by mouse.wheel, which it turns into a swipe
    const real = test.info().project.name.endsWith('-real')
    test.skip(browserName !== 'chromium' && !real, 'the touches are sent through CDP')
    const TALL = fixture('scrolling').deck.slides.findIndex(s => s.scrollHeight)
    await openDeck(page, 'scrolling')
    await goToSlide(page, TALL)
    const scroller = page.locator('.reveal .slides section.present > .slide-scroller')
    // A finger dragged up the slide, as raw touch events (Chromium's
    // synthesized scroll gesture doesn't scroll in headless mode), from low
    // on the slide as drawn, at whatever size the screen draws it
    const box = (await scroller.boundingBox())!
    const x = box.x + box.width / 2, y = box.y + box.height * 0.8, step = box.height * 0.05
    if (real) {
      await page.mouse.move(x, y)
      await page.mouse.wheel(0, step * 10)
    } else {
      const cdp = await page.context().newCDPSession(page)
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
      for (let i = 1; i <= 10; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - i * step }] })
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    await expect.poll(() => scroller.evaluate(el => el.scrollTop)).toBeGreaterThan(150)
    expect(await slideIndex(page)).toBe(TALL)
  })
})

// latex.js 0.12's browser build defines only window.latexjs; the table's page
// once called HtmlGenerator and parse as globals and drew an error instead
test('a LaTeX table is drawn', { tag: '@device' }, async ({ page }) => {
  await openDeck(page, 'latex')
  await goToSlide(page, fixture('latex').deck.slides.findIndex(s => s.id === 'tabular'))
  // Read through the parent page (the frame is same-origin srcdoc), as
  // BrowserStack's real Safari gives Playwright no way into it
  const out = () => page.evaluate(() => {
    const doc = document.querySelector<HTMLIFrameElement>('.reveal .slides section.present iframe')?.contentDocument
    const el = doc?.querySelector('#out')
    const table = el?.querySelector('table, .tabular') as HTMLElement | null
    return { text: el?.textContent ?? '', table: !!table && table.getBoundingClientRect().height > 0 }
  })
  await expect.poll(async () => (await out()).table, { timeout: 10_000 }).toBe(true)
  expect((await out()).text).not.toContain('Error')
})

// Its 8 graphs plot one dataset, which the deck carries once and puts in each
// graph's page: in a sandboxed deck too, whose frames can't reach its page
// Not on real devices: BrowserStack's Safari can't evaluate in a sandboxed
// deck's frames (0 of 8 found, every time)
test('graphs that share a dataset draw it in a sandboxed deck', async ({ page, browserName }) => {
  test.setTimeout(slowDeck(browserName, test.info().timeout))
  await page.goto('/heavy.html?sandbox', { waitUntil: 'load' })
  const graphs = page.locator('.reveal .slides iframe[data-graph-id]')
  // None at all would pass the count below: a blank page once did
  await expect(graphs.first()).toBeAttached()
  await expect.poll(() => Promise.all(page.frames().map(f => f.evaluate(() => {
    const columns = (window as any).graphColumns
    return columns ? Object.values(columns).every((c: any) => c.length > 1000) && !!document.querySelector('canvas') : false
  }).catch(() => false))).then(all => all.filter(Boolean).length), { timeout: 60_000 }).toBe(await graphs.count())
})

test('the heavy deck loads and moves to its last slide', async ({ page, viewport, browserName }) => {
  test.setTimeout(slowDeck(browserName, test.info().timeout))
  const started = Date.now()
  await openDeck(page, 'heavy')
  const loadMs = Date.now() - started
  test.info().annotations.push({ type: 'load', description: `${loadMs} ms` })
  const count = fixture('heavy').deck.slides.length
  // A phone scrolls there instead of pressing End and Home
  const phone = inScrollView(viewport)
  const last = count - 1
  const move = (key: string, n: number) => phone ? goToSlide(page, n) : page.keyboard.press(key)
  // WebKit takes 8-10 s over each of these jumps
  await move('End', last)
  await expect.poll(() => slideIndex(page), { timeout: 30_000 }).toBe(last)
  await move('Home', 0)
  await expect.poll(() => slideIndex(page), { timeout: 30_000 }).toBe(0)
})

// reveal.js's scroll view stops short of a slide it's sent to, and the scroll
// snaps to the one before; client/src/utils/scrollViewFix.js puts that right
test.describe('on a phone', { tag: '@device' }, () => {
  test.skip(({ viewport }) => !inScrollView(viewport), 'only the scroll view')

  // Where it is once the scroll has snapped, not on the way there. The scroll
  // event comes with a drawn frame, and headless WebKit can go half a second
  // without one
  const settled = async (page: Page) => {
    await settle(page)
    await page.waitForTimeout(200)
    await settle(page)
    return slideIndex(page)
  }

  test('Reveal.slide() reaches every slide', async ({ page }) => {
    await openDeck(page, 'text-layouts')
    const count = fixture('text-layouts').deck.slides.length
    const order = [...Array(count).keys()]
    for (const n of [...order, ...order.reverse()]) {
      await page.evaluate(i => window.Reveal.slide(i, 0), n)
      expect(await settled(page), `slide ${n}`).toBe(n)
    }
  })

  // Slides with steps have pages several screens tall
  test('Reveal.slide() reaches every slide of a deck with steps, at its first', async ({ page }) => {
    await openDeck(page, 'diagrams')
    for (let n = fixture('diagrams').deck.slides.length - 1; n >= 0; n--) {
      await page.evaluate(i => window.Reveal.slide(i, 0), n)
      expect(await settled(page), `slide ${n}`).toBe(n)
      expect(await page.evaluate(() => document.querySelectorAll('.reveal .slides section.present .fragment.visible').length), `steps shown on slide ${n}`).toBe(0)
    }
  })

  test('a link to a slide opens on it', async ({ page }) => {
    const last = fixture('text-layouts').deck.slides.length - 1
    await page.goto(`/text-layouts.html#/${last}`, { waitUntil: 'load' })
    await page.waitForFunction(() => window.Reveal && window.Reveal.isReady())
    expect(await settled(page)).toBe(last)
  })

  // The app's server sends decks sandboxed, where reading sessionStorage
  // throws: the scroll view, which keeps its place there, never finished
  // starting, and the page stayed hidden
  test('a sandboxed deck shows, and follows the scroll', async ({ page }) => {
    await page.goto('/text-layouts.html?sandbox', { waitUntil: 'load' })
    await page.waitForFunction(() => window.Reveal && window.Reveal.isReady())
    await expect(page.locator(`${SLIDES}`).first()).toBeVisible()
    await page.evaluate(() => { const v = document.querySelector('.reveal-viewport')!; v.scrollTop = v.scrollHeight })
    expect(await settled(page)).toBe(fixture('text-layouts').deck.slides.length - 1)
  })

  // The slides' scroll ranges added up to just under 1 over 80 slides, so at
  // the bottom none was current: its embeds weren't told they're shown
  test('the bottom of a long deck is its last slide', async ({ page, browserName }) => {
    test.setTimeout(slowDeck(browserName, test.info().timeout))
    await openDeck(page, 'heavy')
    await page.evaluate(() => { const v = document.querySelector('.reveal-viewport')!; v.scrollTop = v.scrollHeight })
    await expect.poll(() => slideIndex(page), { timeout: 30_000 }).toBe(fixture('heavy').deck.slides.length - 1)
    expect(await page.locator(`${SLIDES}.present`).count()).toBe(1)
  })
})
