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
import { fixtures, openDeck, goToSlide } from '../support/deck'

const HEAVY_SLIDES = [0, 1, 3]

// Slides whose screenshot would record a bug; present.spec.ts tracks each
const KNOWN_BROKEN: Record<string, string> = {
  'latex/tabular': 'LaTeX tables show "HtmlGenerator is not defined" (present.spec.ts)',
  // A frame inside a section reveal.js hasn't laid out yet is 0×0; when the
  // embed's script wins that race (about 1 load in 5 under CI load), the
  // JSXGraph board is made 0×0 and stays blank
  'embeds/jsxgraph': 'JSXGraph board sometimes made at 0×0 before reveal.js lays out the slide (blank)',
}

for (const { name, deck } of fixtures()) {
  const slides = name === 'heavy' ? HEAVY_SLIDES : deck.slides.map((_, i) => i)
  test.describe(`${name} looks the same`, () => {
    for (const i of slides) {
      const id = deck.slides[i].id
      test(`slide ${i + 1} (${id})`, async ({ page }) => {
        test.fixme(!!KNOWN_BROKEN[`${name}/${id}`], KNOWN_BROKEN[`${name}/${id}`])
        if (name === 'heavy') test.slow()
        await openDeck(page, name)
        await goToSlide(page, i, { lastStep: true })
        await expect(page).toHaveScreenshot(`${name}-${String(i + 1).padStart(2, '0')}-${id}.png`)
      })
    }
  })
}
