// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Visual regression: a screenshot of every fixture slide, with animations
// off and the fonts loaded. Baselines live in e2e/__screenshots__/<project>/
// <platform>/; update them on purpose (npm run test:update in the Playwright
// image, see playwright.config.ts) and review the diffs in the HTML report.
//
// Each slide is drawn at its last step, so diagrams that draw themselves
// click by click are whole. The heavy deck is for load and memory: only its
// kinds of slide (text, picture, 50k-point graph) are drawn.

import { test, expect } from '../support/errors'
import { fixtures, openDeck, goToSlide, slowDeck } from '../support/deck'

const HEAVY_SLIDES = [0, 1, 3]

// Slides whose screenshot would record a bug, in the browsers given (all
// when none are)
const KNOWN_BROKEN: Record<string, { reason: string; browsers?: string[] }> = {}

for (const { name, deck } of fixtures()) {
  const slides = name === 'heavy' ? HEAVY_SLIDES : deck.slides.map((_, i) => i)
  test.describe(`${name} looks the same`, () => {
    for (const i of slides) {
      const id = deck.slides[i].id
      test(`slide ${i + 1} (${id})`, async ({ page, browserName }) => {
        const broken = KNOWN_BROKEN[`${name}/${id}`]
        test.fixme(!!broken && (!broken.browsers || broken.browsers.includes(browserName)), broken?.reason)
        if (name === 'heavy') test.setTimeout(slowDeck(browserName, test.info().timeout))
        await openDeck(page, name)
        await goToSlide(page, i, { lastStep: true })
        await expect(page).toHaveScreenshot(`${name}-${String(i + 1).padStart(2, '0')}-${id}.png`)
      })
    }
  })
}
