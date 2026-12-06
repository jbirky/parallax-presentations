// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { describe, it, expect } from 'vitest'
import { JSDOM } from 'jsdom'
import { svgLabelsScript } from './svgLabels'

const SAFARI = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15'
const IOS_CHROME = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0 Mobile/15E148 Safari/604.1'
const CHROME = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'
const FO = '<foreignObject width="50" height="20"><div><span>x</span></div></foreignObject>'
const svg = (viewBox, inner = FO) => `<svg viewBox="${viewBox}" style="width:400px;height:200px;overflow:visible">${inner}</svg>`

// The page with the script run from its source, as decks run it
function page(body, userAgent = SAFARI) {
  const { window } = new JSDOM(`<!doctype html><head></head><body>${body}</body>`, { runScripts: 'outside-only' })
  Object.defineProperty(window.navigator, 'userAgent', { value: userAgent })
  const resized = []
  window.ResizeObserver = class { constructor(f) { this.f = f } observe(target) { resized.push(() => this.f([{ target }])) } }
  window.eval(svgLabelsScript(FO))
  return { doc: window.document, svg: window.document.querySelector('svg'), resize: () => resized.forEach(f => f()) }
}
const tick = () => new Promise(r => setTimeout(r, 0))

describe('svgLabels', () => {
  it('turns a viewBox into the same CSS transform in WebKit, fitted and centered', () => {
    for (const ua of [SAFARI, IOS_CHROME]) {
      const { svg: s } = page(svg('-50 -20 100 100'), ua)
      expect(s.hasAttribute('viewBox')).toBe(false)
      expect(s.style.transform.replace(/ /g, '')).toBe('matrix(2,0,0,2,200,40)')
    }
  })

  it('leaves other browsers, and SVGs without labels or drawn 1:1, alone', () => {
    expect(page(svg('-50 -20 100 100'), CHROME).svg.hasAttribute('viewBox')).toBe(true)
    expect(page(svg('-50 -20 100 100', '<path d="M0 0"/>')).svg.hasAttribute('viewBox')).toBe(true)
    expect(page(svg('0 0 400 200')).svg.hasAttribute('viewBox')).toBe(true)
  })

  it('follows its size, a new viewBox, and diagrams added later', async () => {
    const { doc, svg: s, resize } = page(svg('0 0 100 100'))
    s.style.width = '100px'; s.style.height = '100px'
    resize()
    expect(s.style.transform.replace(/ /g, '')).toBe('matrix(1,0,0,1,0,0)')
    s.setAttribute('viewBox', '10 0 50 50')
    await tick()
    expect(s.style.transform.replace(/ /g, '')).toBe('matrix(2,0,0,2,-20,0)')
    doc.body.insertAdjacentHTML('beforeend', `<div>${svg('0 0 100 100')}</div>`)
    await tick()
    expect(doc.querySelectorAll('svg[data-view-box]')).toHaveLength(2)
  })

  it('is only in pages with labels', () => {
    expect(svgLabelsScript('<svg><path/></svg>')).toBe('')
  })

  it('gives a label its group’s opacity', () => {
    const { doc } = page(svg('0 0 100 100', `<g opacity=".6">${FO}</g>`))
    expect(doc.querySelector('span').style.opacity).toBe('0.6')
  })
})
