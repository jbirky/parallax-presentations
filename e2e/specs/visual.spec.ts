// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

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
//
// A diagram's math labels are KaTeX in a foreignObject. WebKit (Safari, and
// every browser on iOS) paints KaTeX's relatively positioned parts, which
// subscripts and fractions use, away from the label: V_s, R_1 and V_out at
// the top of the slide while "10 V" stays put. Their boxes are where they
// belong, so only a picture shows it
const MATH_LABELS = 'WebKit paints a diagram’s math labels away from their parts'
const KNOWN_BROKEN: Record<string, { reason: string; browsers?: string[] }> = {
  'diagrams/feynman-0': { reason: MATH_LABELS, browsers: ['webkit'] },
  'diagrams/circuit-0': { reason: MATH_LABELS, browsers: ['webkit'] },
  'diagrams/logic-0': { reason: MATH_LABELS, browsers: ['webkit'] },
  'diagrams/freebody-0': { reason: MATH_LABELS, browsers: ['webkit'] },
  'diagrams/venn-0': { reason: MATH_LABELS, browsers: ['webkit'] },
}

for (const { name, deck } of fixtures()) {
  const slides = name === 'heavy' ? HEAVY_SLIDES : deck.slides.map((_, i) => i)
  test.describe(`${name} looks the same`, () => {
    for (const i of slides) {
      const id = deck.slides[i].id
      test(`slide ${i + 1} (${id})`, async ({ page, browserName }) => {
        const broken = KNOWN_BROKEN[`${name}/${id}`]
        test.fixme(!!broken && (!broken.browsers || broken.browsers.includes(browserName)), broken?.reason)
        if (name === 'heavy') test.setTimeout(slowDeck(browserName))
        await openDeck(page, name)
        await goToSlide(page, i, { lastStep: true })
        await expect(page).toHaveScreenshot(`${name}-${String(i + 1).padStart(2, '0')}-${id}.png`)
      })
    }
  })
}
