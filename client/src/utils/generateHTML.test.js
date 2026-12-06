import { describe, it, expect, vi, beforeEach } from 'vitest'
import { Window } from 'happy-dom'

// Stub browser APIs that generateHTML uses (only window.location.origin for absoluteSrc)
if (!globalThis.window) globalThis.window = {}
if (!globalThis.window.location) globalThis.window.location = { origin: 'http://localhost:3000' }

import { generateRevealHTML, generatePrintHTML, generatePresenterHTML, ADDRESS_GUARD_SCRIPT } from './generateHTML'

function makePresentation(overrides = {}) {
  return {
    title: 'Test Deck',
    theme: 'black',
    transition: 'slide',
    slideWidth: 960,
    slideHeight: 540,
    slides: [
      {
        id: 's1',
        elements: [
          { id: 'e1', type: 'text', x: 80, y: 80, width: 400, height: 60, zIndex: 1, content: '<h1>Title</h1>' },
        ],
        background: { type: 'color', color: '#1e1e2e' },
      },
    ],
    ...overrides,
  }
}

describe('generateRevealHTML', () => {
  it('returns a complete HTML document', () => {
    const html = generateRevealHTML(makePresentation())
    expect(html).toContain('<!doctype html>')
    expect(html).toContain('<html>')
    expect(html).toContain('</html>')
    expect(html).toContain('Reveal.initialize')
  })

  it('includes the presentation title', () => {
    const html = generateRevealHTML(makePresentation({ title: 'My Talk' }))
    expect(html).toContain('<title>My Talk</title>')
  })

  it('escapes HTML in the title', () => {
    const html = generateRevealHTML(makePresentation({ title: '<script>alert(1)</script>' }))
    expect(html).not.toContain('<title><script>')
    expect(html).toContain('&lt;script&gt;')
  })

  it('applies the selected theme', () => {
    const html = generateRevealHTML(makePresentation({ theme: 'moon' }))
    expect(html).toContain('/theme/moon.css')
  })

  it('sets the correct slide dimensions in Reveal.initialize', () => {
    const html = generateRevealHTML(makePresentation({ slideWidth: 1280, slideHeight: 720 }))
    expect(html).toContain('width: 1280')
    expect(html).toContain('height: 720')
  })

  it('renders text elements', () => {
    const html = generateRevealHTML(makePresentation())
    expect(html).toContain('<h1>Title</h1>')
  })

  it('renders image elements with absolute src', () => {
    const pres = makePresentation({
      slides: [{
        id: 's1',
        elements: [{ id: 'e1', type: 'image', x: 0, y: 0, width: 200, height: 150, zIndex: 1, src: '/uploads/photo.png' }],
      }],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('http://localhost:3000/uploads/photo.png')
  })

  it('preserves absolute image urls', () => {
    const pres = makePresentation({
      slides: [{
        id: 's1',
        elements: [{ id: 'e1', type: 'image', x: 0, y: 0, width: 200, height: 150, zIndex: 1, src: 'https://example.com/img.png' }],
      }],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('https://example.com/img.png')
  })

  it('applies the global transition', () => {
    const html = generateRevealHTML(makePresentation({ transition: 'fade' }))
    expect(html).toContain('_globalTransition = "fade"')
  })

  it('renders footer when showFooter is true', () => {
    const pres = makePresentation({
      showFooter: true,
      slides: [{ id: 's1', elements: [], section: 'Intro' }],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('reveal-footer')
    expect(html).toContain('Intro')
  })

  it('renders page numbers when enabled', () => {
    const pres = makePresentation({
      showPageNumbers: true,
      pageNumberFormat: 'c/t',
      slides: [
        { id: 's1', elements: [] },
        { id: 's2', elements: [] },
      ],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('1 / 2')
  })

  it('includes speaker notes', () => {
    const pres = makePresentation({
      slides: [{ id: 's1', elements: [], notes: 'Remember to pause here' }],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('<aside class="notes">Remember to pause here</aside>')
  })

  it('applies per-slide background color', () => {
    const pres = makePresentation({
      slides: [{ id: 's1', elements: [], background: { type: 'color', color: '#ff0000' } }],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('data-background-color="#ff0000"')
  })

  it('applies per-slide background image', () => {
    const pres = makePresentation({
      slides: [{
        id: 's1', elements: [],
        background: { type: 'image', image: 'https://example.com/bg.jpg', size: 'contain' },
      }],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('data-background-image="https://example.com/bg.jpg"')
    expect(html).toContain('data-background-size="contain"')
  })

  it('applies auto-animate attributes', () => {
    const pres = makePresentation({
      slides: [
        { id: 's1', autoAnimate: true, elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 100, height: 50, zIndex: 1, content: 'A' }] },
        { id: 's2', autoAnimate: true, elements: [{ id: 'e1', type: 'text', x: 200, y: 0, width: 100, height: 50, zIndex: 1, content: 'A' }] },
      ],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('data-auto-animate')
    expect(html).toContain('data-id="e1"')
  })

  it('renders fragment elements', () => {
    const pres = makePresentation({
      slides: [{
        id: 's1',
        elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 100, height: 50, zIndex: 1, content: 'Hi', fragment: true, fragmentAnimation: 'fade-up', fragmentIndex: 0 }],
      }],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('class="fragment fade-up px-text"')
    expect(html).toContain('data-fragment-index="0"')
  })

  it('wraps multi-slide columns in nested sections for 2D navigation', () => {
    const pres = makePresentation({
      slides: [
        { id: 's1', column: 0, elements: [] },
        { id: 's2', column: 0, elements: [] },
        { id: 's3', column: 1, elements: [] },
      ],
    })
    const html = generateRevealHTML(pres)
    const outerSections = html.match(/<div class="slides">\n([\s\S]*?)\n    <\/div>/)?.[1] || ''
    const nestedSectionCount = (outerSections.match(/<section>\n\s*<section/g) || []).length
    expect(nestedSectionCount).toBeGreaterThanOrEqual(1)
  })

  it('renders grid overlay when showPresentGrid is true', () => {
    const pres = makePresentation({ showPresentGrid: true, gridSize: 40 })
    const html = generateRevealHTML(pres)
    expect(html).toContain('linear-gradient')
  })

  it('includes overview panel elements', () => {
    const html = generateRevealHTML(makePresentation())
    expect(html).toContain('id="overview-panel"')
    expect(html).toContain('id="overview-toggle"')
  })

  it('sets overview layout class to linear by default', () => {
    const html = generateRevealHTML(makePresentation())
    expect(html).toContain('class="ov-body linear"')
  })

  it('sets overview layout class to sections when configured', () => {
    const html = generateRevealHTML(makePresentation({ overviewLayout: 'sections' }))
    expect(html).toContain('class="ov-body sections"')
  })

  it('embeds slide section metadata in the overview JS', () => {
    const pres = makePresentation({
      slides: [
        { id: 's1', elements: [], section: 'Intro' },
        { id: 's2', elements: [], section: 'Methods' },
      ],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('"section":"Intro"')
    expect(html).toContain('"section":"Methods"')
  })

  it('includes time widget when footerTimeMode is set', () => {
    const html = generateRevealHTML(makePresentation({ footerTimeMode: 'clock12' }))
    expect(html).toContain('reveal-time-widget')
    expect(html).toContain('clock12')
  })

  it('excludes time widget when footerTimeMode is none', () => {
    const html = generateRevealHTML(makePresentation({ footerTimeMode: 'none' }))
    expect(html).not.toContain('reveal-time-widget')
  })

  it('applies custom CSS when provided', () => {
    const html = generateRevealHTML(makePresentation({ customCSS: '.my-class { color: red; }' }))
    expect(html).toContain('.my-class { color: red; }')
  })

  it('applies globalFont to text elements', () => {
    const html = generateRevealHTML(makePresentation({ globalFont: 'Inter, sans-serif' }))
    expect(html).toContain('font-family:Inter, sans-serif')
  })

  it('sets slides in Arial when no font is picked, headings too', () => {
    const html = generateRevealHTML(makePresentation())
    expect(html).toMatch(/\.reveal \.slides section \{[^}]*font-family: Arial, sans-serif;/)
    expect(html).not.toMatch(/\.reveal \.slides section \{[^}]*-apple-system/)
    // the reveal.js theme's heading font (League Gothic, …) doesn't win
    expect(html).toContain('.reveal .slides section :is(h1, h2, h3, h4, h5, h6) { font-family: inherit; }')
  })

  it('draws text paths in Arial when neither they nor the deck pick a font', () => {
    const pres = makePresentation({
      slides: [{ id: 's1', elements: [{ id: 'e1', type: 'textpath', x: 0, y: 0, width: 400, height: 200, zIndex: 1, content: 'Around', pathType: 'arc' }] }],
    })
    expect(generateRevealHTML(pres)).toContain('font-family="Arial, sans-serif"')
  })

  it('renders code elements', () => {
    const pres = makePresentation({
      slides: [{
        id: 's1',
        elements: [{ id: 'e1', type: 'code', x: 0, y: 0, width: 400, height: 200, zIndex: 1, language: 'python', content: 'print("hello")' }],
      }],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('language-python')
    expect(html).toContain('print(&quot;hello&quot;)')
  })

  it('renders shape elements', () => {
    const pres = makePresentation({
      slides: [{
        id: 's1',
        elements: [{ id: 'e1', type: 'shape', x: 0, y: 0, width: 100, height: 80, zIndex: 1, shape: 'circle', fill: '#ff0000' }],
      }],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('<svg')
    expect(html).toContain('<ellipse')
  })

  it('renders 3D text unclipped, with its shadow around the letters', () => {
    const pres = makePresentation({
      globalFont: 'Inter, sans-serif',
      slides: [{
        id: 's1',
        elements: [{ id: 'e1', type: 'text3d', x: 10, y: 20, width: 600, height: 200, zIndex: 1, content: 'Deep', depth: 4, rotateX: 10, rotateY: -20, shadowY: 6, shadowBlur: 4, shadowColor: '#000000' }],
      }],
    })
    const html = generateRevealHTML(pres)
    const box = html.match(/<div[^>]*style="position:absolute;left:10px;top:20px[^"]*"/)[0]
    expect(box).toContain('overflow:visible;')
    expect(box).not.toContain('box-shadow')
    expect(box).toContain('filter:drop-shadow(0px 6px 4px #000000);')
    expect(html).toContain('transform-style:preserve-3d;transform:rotateX(10deg) rotateY(-20deg)')
    expect(html.match(/aria-hidden="true" style="position:absolute;inset:0;/g)).toHaveLength(4)
    expect(html).toContain('font-family:Inter, sans-serif;font-size:192px;') // drawn at twice the size, scaled down
  })

  // ── Laser pointer / spotlight ──────────────────────────────────────

  it('excludes laser pointer elements when laserPointer is off', () => {
    const html = generateRevealHTML(makePresentation({ laserPointer: 'off' }))
    expect(html).toContain('id="laser-dot"')
    expect(html).toContain('id="spotlight-overlay"')
    expect(html).not.toContain('var mode = "dot"')
    expect(html).not.toContain('var mode = "spotlight"')
  })

  it('includes laser dot JS when laserPointer is dot', () => {
    const html = generateRevealHTML(makePresentation({ laserPointer: 'dot' }))
    expect(html).toContain('var mode = "dot"')
    expect(html).toContain('#laser-dot')
    expect(html).toContain("e.key === 'l'")
  })

  it('includes spotlight JS when laserPointer is spotlight', () => {
    const html = generateRevealHTML(makePresentation({ laserPointer: 'spotlight' }))
    expect(html).toContain('var mode = "spotlight"')
    expect(html).toContain('drawSpotlight')
    expect(html).toContain('destination-out')
  })

  it('includes laser pointer CSS styles', () => {
    const html = generateRevealHTML(makePresentation({ laserPointer: 'dot' }))
    expect(html).toContain('#laser-dot {')
    expect(html).toContain('#spotlight-overlay {')
  })

  // ── Bibliography / references slide ────────────────────────────────

  it('does not add references slide when bibliography is empty', () => {
    const html = generateRevealHTML(makePresentation({ bibliography: [] }))
    expect(html).not.toContain('References')
  })

  it('does not add references slide when bibliography is undefined', () => {
    const html = generateRevealHTML(makePresentation())
    expect(html).not.toContain('>References<')
  })

  it('does not add references slide when no entries are cited', () => {
    const pres = makePresentation({
      bibliography: [
        { key: 'unused', type: 'article', author: 'Nobody', title: 'Uncited', year: '2020' },
      ],
    })
    const html = generateRevealHTML(pres)
    expect(html).not.toContain('>References<')
  })

  it('generates a references slide for entries cited via [N] in text', () => {
    const pres = makePresentation({
      slides: [{
        id: 's1',
        elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 400, height: 60, zIndex: 1, content: '<p>See <sup>[1]</sup></p>' }],
      }],
      bibliography: [
        { key: 'smith2020', type: 'article', author: 'Smith, John', title: 'A Paper', year: '2020', journal: 'Nature', volume: '42', pages: '100-110', doi: '10.1234/test' },
      ],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('>References<')
    expect(html).toContain('John Smith (2020)')
    expect(html).toContain('A Paper')
    expect(html).toContain('<em>Nature</em>')
  })

  it('lists authors by name, with et al. where BibTeX says "and others"', () => {
    const pres = makePresentation({
      slides: [{ id: 's1', elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 400, height: 60, zIndex: 1, content: '<p>See <sup>[1]</sup> and <sup>[2]</sup></p>' }] }],
      bibliography: [
        { key: 'atlas', type: 'article', author: 'Aad, Georges and others', title: 'Observation', year: '2012' },
        { key: 'pair', type: 'article', author: 'Doe, Jane and Roe, Rick', title: 'Pairs', year: '2019' },
      ],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('Georges Aad et al. (2012)')
    expect(html).toContain('Jane Doe and Rick Roe (2019)')
    expect(html).not.toContain('and others')
  })

  it('numbers references in the theme’s link color and sets them in the deck’s font', () => {
    const pres = makePresentation({
      theme: 'preprint',
      slides: [{ id: 's1', elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 400, height: 60, zIndex: 1, content: '<p>See <sup>[1]</sup></p>' }] }],
      bibliography: [{ key: 'smith2020', type: 'article', author: 'Smith, John', title: 'A Paper', year: '2020' }],
    })
    const html = generateRevealHTML(pres)
    // not the footer's color, which is a faint white unless the deck sets one
    expect(html).toContain('<span style="color:#1f4e9c;font-weight:700;margin-right:6px">[1]</span>')
    expect(html).toContain("column-gap:30px;font-family:'Computer Modern Serif', serif\">")
    expect(html).toContain('color:rgba(0,0,0,0.95)">References</h2>')
  })

  it('generates a references slide for entries cited via image citationText', () => {
    const pres = makePresentation({
      slides: [{
        id: 's1',
        elements: [{ id: 'e1', type: 'image', x: 0, y: 0, width: 200, height: 150, zIndex: 1, src: 'https://example.com/img.png', citationText: 'Smith (2020)' }],
      }],
      bibliography: [
        { key: 'smith2020', type: 'article', author: 'Smith, John', title: 'A Paper', year: '2020' },
      ],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('>References<')
    expect(html).toContain('A Paper')
  })

  it('generates a references slide for entries cited via key match', () => {
    const pres = makePresentation({
      slides: [{
        id: 's1',
        elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 400, height: 60, zIndex: 1, content: '<p>As shown in smith2020</p>' }],
      }],
      bibliography: [
        { key: 'smith2020', type: 'article', author: 'Smith, John', title: 'Key Match Paper', year: '2020' },
      ],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('>References<')
    expect(html).toContain('Key Match Paper')
  })

  it('only includes referenced entries, not all bibliography', () => {
    const pres = makePresentation({
      slides: [{
        id: 's1',
        elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 400, height: 60, zIndex: 1, content: '<p><sup>[1]</sup></p>' }],
      }],
      bibliography: [
        { key: 'cited', type: 'article', author: 'Cited, A', title: 'Cited Paper', year: '2020' },
        { key: 'uncited', type: 'article', author: 'Uncited, B', title: 'Uncited Paper', year: '2021' },
      ],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('Cited Paper')
    expect(html).not.toContain('Uncited Paper')
  })

  it('uses 2-column layout for more than 8 referenced entries', () => {
    const entries = Array.from({ length: 10 }, (_, i) => ({
      key: `e${i}`, type: 'article', author: `Author${i}`, title: `Title ${i}`, year: '2020',
    }))
    const content = entries.map((_, i) => `[${i + 1}]`).join(' ')
    const pres = makePresentation({
      slides: [{ id: 's1', elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 400, height: 60, zIndex: 1, content: content }] }],
      bibliography: entries,
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('columns:2')
  })

  it('uses 1-column layout for 8 or fewer referenced entries', () => {
    const entries = Array.from({ length: 5 }, (_, i) => ({
      key: `e${i}`, type: 'article', author: `Author${i}`, title: `Title ${i}`, year: '2020',
    }))
    const content = entries.map((_, i) => `[${i + 1}]`).join(' ')
    const pres = makePresentation({
      slides: [{ id: 's1', elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 400, height: 60, zIndex: 1, content: content }] }],
      bibliography: entries,
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('columns:1')
  })

  it('uses explicit width and height on references slide container', () => {
    const pres = makePresentation({
      slideWidth: 960, slideHeight: 540,
      slides: [{ id: 's1', elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 100, height: 50, zIndex: 1, content: '[1]' }] }],
      bibliography: [{ key: 'a', type: 'article', title: 'Test' }],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('width:880px')
    expect(html).toContain('height:480px')
  })

  it('escapes HTML in bibliography entry titles', () => {
    const pres = makePresentation({
      slides: [{ id: 's1', elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 100, height: 50, zIndex: 1, content: '[1]' }] }],
      bibliography: [
        { key: 'xss', type: 'article', title: '<script>alert(1)</script>', year: '2020' },
      ],
    })
    const html = generateRevealHTML(pres)
    expect(html).not.toContain('<script>alert(1)</script>')
    expect(html).toContain('&lt;script&gt;')
  })

  it('generates DOI link in references', () => {
    const pres = makePresentation({
      slides: [{ id: 's1', elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 100, height: 50, zIndex: 1, content: '[1]' }] }],
      bibliography: [
        { key: 'doi', type: 'article', title: 'Paper', doi: '10.1038/s41586-023-06330-w' },
      ],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('href="https://doi.org/10.1038/s41586-023-06330-w"')
    expect(html).toContain('>DOI<')
  })

  it('handles entries with booktitle instead of journal', () => {
    const pres = makePresentation({
      slides: [{ id: 's1', elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 100, height: 50, zIndex: 1, content: '[1]' }] }],
      bibliography: [
        { key: 'conf', type: 'inproceedings', title: 'A Talk', booktitle: 'ICML 2023' },
      ],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('<em>ICML 2023</em>')
  })

  it('handles entries with missing optional fields', () => {
    const pres = makePresentation({
      slides: [{ id: 's1', elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 100, height: 50, zIndex: 1, content: '[1]' }] }],
      bibliography: [
        { key: 'minimal', type: 'misc', title: 'Just a Title' },
      ],
    })
    const html = generateRevealHTML(pres)
    expect(html).toContain('Just a Title')
    expect(html).toContain('[1]')
  })
})

describe('generateRevealHTML — HTML embeds', () => {
  const JSX_EMBED = `<!DOCTYPE html>
<html>
<head>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jsxgraph/1.11.1/jsxgraphcore.js"></script>
</head>
<body>
<div id="box" class="jxgbox" style="width:600px;height:400px"></div>
<script>
const B = JXG.JSXGraph.initBoard('box', { boundingbox: [-5, 5, 5, -5], axis: true });
const a = B.create('slider', [[-4, 4], [0, 4], [0, 1, 3]]);
B.create('functiongraph', [x => a.Value() * Math.sin(x) & 1]);
</script>
</body>
</html>`

  function embedPresentation(content) {
    return makePresentation({
      slides: [{
        id: 's1',
        elements: [{ id: 'e1', type: 'html', x: 0, y: 0, width: 600, height: 400, zIndex: 1, content }],
      }],
    })
  }

  // Embeds must render through srcdoc, like the editor canvas does. A data: URL
  // gives the embed an opaque origin and a data: base URL, which breaks scripts
  // that JSXGraph-style embeds rely on.
  it('renders html embeds via srcdoc, not a data: URL', () => {
    const html = generateRevealHTML(embedPresentation(JSX_EMBED))
    expect(html).toContain('<iframe srcdoc="')
    expect(html).not.toContain('data:text/html;charset=utf-8,%3C')
  })

  it('escapes ampersands and quotes so the srcdoc attribute stays intact', () => {
    const html = generateRevealHTML(embedPresentation(JSX_EMBED))
    const srcdoc = html.match(/<iframe srcdoc="([\s\S]*?)" style=/)[1]
    expect(srcdoc).not.toMatch(/(^|[^&])"/)
    expect(srcdoc).toContain('&quot;https://cdnjs.cloudflare.com')
    expect(srcdoc).toContain('&amp; 1')
  })

  it('injects the sizing script into the embed head', () => {
    const html = generateRevealHTML(embedPresentation(JSX_EMBED))
    expect(html).toContain('const EMBED_WIDTH=600,EMBED_HEIGHT=400')
  })

  it('never writes a zero-area viewBox onto an unsized svg', () => {
    const html = generateRevealHTML(embedPresentation(JSX_EMBED))
    const srcdoc = html.match(/<iframe srcdoc="([\s\S]*?)" style=/)[1]
    expect(srcdoc).toContain('if(!(w>0&amp;&amp;h>0))return;')
  })

  // Clicked into, an embed has the keyboard: it can post the keys that move
  // through the slides back, and the deck hears them from embeds alone
  it('moves through the slides with the keys an embed posts back', () => {
    const html = generateRevealHTML(embedPresentation(JSX_EMBED))
    expect(html).toMatch(/<iframe srcdoc="[^"]*"[^>]* data-html-embed="[A-Za-z0-9_-]+">/)
    expect(html).toContain("d.source !== 'parallax-embed' || d.type !== 'key'")
    expect(html).toContain("querySelectorAll('iframe[data-html-embed]')")
    const none = generateRevealHTML({ ...embedPresentation(JSX_EMBED), slides: [{ id: 's', elements: [] }] })
    expect(none).not.toContain('parallax-embed')
  })

  // utils/embedRuntime.js: an embed hears its slide's clicks and whether its
  // slide is showing, and the deck keeps what it reports
  it('gives an embed its steps, tells it where it is, and keeps what it reports', () => {
    const deck = embedPresentation(JSX_EMBED)
    deck.slides[0].elements[0] = { ...deck.slides[0].elements[0], id: 'emb', steps: 2, stepStart: 3 }
    const html = generateRevealHTML(deck)
    expect(html).toContain('data-html-embed="emb"')
    expect(html).toContain('data-fragment-index="3" data-html-step="emb" data-html-step-at="1"')
    expect(html).toContain('data-fragment-index="4" data-html-step="emb" data-html-step-at="2"')
    const srcdoc = html.match(/<iframe srcdoc="([\s\S]*?)" style=/)[1]
    expect(srcdoc).toContain('&quot;steps&quot;:2,&quot;step&quot;:0,&quot;shown&quot;:false')
    expect(html).toContain("type: 'embed-state'")
    const head = html.slice(0, html.indexOf('</head>'))
    expect(head).toContain('window.__parallaxEmbedProblems = []')
    const none = generateRevealHTML({ ...deck, slides: [{ id: 's', elements: [] }] })
    expect(none).not.toContain('__parallaxEmbedProblems')
    expect(none).not.toContain('data-html-step')
  })
})

describe('generateRevealHTML — Markdown, TikZ and LaTeX tables', () => {
  // Each draws in a frame of its own; parsed as a browser parses the srcdoc,
  // that page's scripts must close, or the first swallows the rest of it
  const framePage = el => {
    const html = generateRevealHTML(makePresentation({ slides: [{ id: 's1', elements: [{ id: 'e1', x: 0, y: 0, width: 400, height: 300, zIndex: 1, ...el }] }] }))
    const attr = html.match(/<iframe srcdoc="([^"]*)"/)[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&')
    return new (new Window().DOMParser)().parseFromString(attr, 'text/html')
  }

  it('closes the scripts of each one’s page', () => {
    const tikz = framePage({ type: 'latex', content: '\\begin{tikzpicture}\\draw (0,0) -- (1,1);\\end{tikzpicture}' })
    expect(tikz.querySelector('script[type="text/tikz"]').textContent).toContain('\\draw (0,0)')
    const table = framePage({ type: 'latex', content: '\\begin{tabular}{cc} a & b \\end{tabular}' })
    expect(table.querySelector('#out table td').textContent).toBe('a')
    expect([...table.querySelectorAll('script')].pop().textContent).toContain('katex.render')
    const md = framePage({ type: 'markdown', content: '# Hi' })
    expect(md.querySelector('#out')).toBeTruthy()
    expect([...md.querySelectorAll('script')].pop().textContent).toContain('marked.parse')
  })

  it('never scrolls a page it\'s embedded in: the overview scrolls its own panel', () => {
    const html = generateRevealHTML(makePresentation({ slides: [{ id: 's1', elements: [] }, { id: 's2', elements: [] }] }))
    expect(html).toContain("id=\"ov-body\"")
    expect(html).not.toContain('scrollIntoView(')
  })

  it('prints a reference\'s page range with an en dash, as stored before -- was read too', () => {
    const html = generateRevealHTML(makePresentation({
      bibliography: [{ type: 'article', key: 'z33', author: 'Zwicky, F.', title: 'Rotverschiebung', journal: 'Helv. Phys. Acta', year: '1933', volume: '6', pages: '110--127' }],
      slides: [{ id: 's1', elements: [{ id: 'e1', x: 0, y: 0, width: 400, height: 100, zIndex: 1, type: 'text', content: '<p>Coma <sup data-cite="z33">[1]</sup></p>' }] }],
    }))
    expect(html).toContain('6, 110–127.')
    expect(html).not.toContain('110--127')
  })

  it('draws TikZ in the slide\'s ink, or its own text color, since TikZJax draws in black', () => {
    const tikzIn = (slide, el = {}, theme) => {
      const html = generateRevealHTML(makePresentation({ ...(theme ? { theme } : {}), slides: [{ id: 's1', ...slide, elements: [{ id: 'e1', x: 0, y: 0, width: 400, height: 300, zIndex: 1, type: 'latex', content: '\\begin{tikzpicture}\\draw (0,0) -- (1,1);\\end{tikzpicture}', ...el }] }] }))
      const attr = html.match(/<iframe srcdoc="([^"]*)"/)[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&')
      return new (new Window().DOMParser)().parseFromString(attr, 'text/html').querySelector('script[type="text/tikz"]').textContent
    }
    expect(tikzIn({}, {}, 'black')).toBe('\\definecolor{parallaxink}{HTML}{FFFFFF}\\color{parallaxink}\n\\begin{tikzpicture}\\draw (0,0) -- (1,1);\\end{tikzpicture}')
    expect(tikzIn({}, {}, 'white')).toMatch(/^\\definecolor\{parallaxink\}\{HTML\}\{222222\}/)
    expect(tikzIn({ background: { type: 'color', color: '#1e1e2e' } }, {}, 'white')).toMatch(/\{HTML\}\{FFFFFF\}/)
    expect(tikzIn({}, { textColor: 'rgb(255, 136, 0)' }, 'white')).toMatch(/\{HTML\}\{FF8800\}/)
  })
})

describe('what a deck writes into its page', () => {
  const box = { x: 0, y: 0, width: 100, height: 50, zIndex: 1 }

  it('loads the deck’s custom fonts', () => {
    const html = generateRevealHTML(makePresentation(), { customFonts: [
      { familyName: 'Lato', source: 'google', url: 'https://fonts.googleapis.com/css2?family=Lato&display=swap' },
      { familyName: "My 'Font'", source: 'upload', url: '/api/fonts/file/a.woff2' },
      { familyName: 'Bad', source: 'upload', url: 'javascript:alert(1)' },
    ] })
    expect(html).toContain('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lato&amp;display=swap">')
    expect(html).toContain("@font-face { font-family: 'My Font'; src: url('http://localhost:3000/api/fonts/file/a.woff2'); }")
    expect(html).not.toContain('javascript:alert')
  })

  it('keeps colors like rgba(…) whole', () => {
    const html = generateRevealHTML(makePresentation({
      footerColor: 'rgba(1,2,3,0.5)', showPageNumbers: true,
      slides: [{ id: 's1', elements: [{ id: 'e', type: 'shape', shapeType: 'rect', ...box, shadowBlur: 4, shadowColor: 'hsl(10 20% 30%)' }] }],
    }))
    expect(html).toContain('.reveal-footer { color: rgba(1,2,3,0.5) !important; }')
    expect(html).toContain('0px 0px 4px hsl(10 20% 30%);')
  })

  it('lets no value end its attribute or rule', () => {
    const html = generateRevealHTML(makePresentation({
      footerColor: 'red;}</style><script>x()</script>',
      theme: 'black.css"><script>x()</script>',
      transition: "slide';x();'",
      slides: [{
        id: 's1', transition: 'fade" onclick="x()',
        background: { type: 'image', image: 'javascript:x()' },
        elements: [
          { id: 'i', type: 'image', ...box, src: '/a.png" onerror="x()', alt: '"><b>' },
          { id: 'j', type: 'image', ...box, src: 'data:text/html,<script>x()</script>' },
          { id: 'k', type: 'image', ...box, src: 'data:image/png;base64,AAAA' },
          { id: 'f', type: 'text', ...box, content: 'x', fragment: true, fragmentAnimation: 'fade-in" onclick="x()' },
        ],
      }],
    }))
    expect(html).not.toMatch(/<script>x\(\)<\/script>/)
    expect(html).not.toMatch(/" on(error|click)="x\(\)/)
    expect(html).not.toContain('javascript:x()')
    expect(html).not.toContain('data:text/html,')
    expect(html).toContain('src="data:image/png;base64,AAAA"')
    expect(html).toContain('dist/theme/black.css')
    expect(html).toContain(`var _globalTransition = "slide';x();'";`)
  })

  it('links the reveal.js theme Bauhaus is drawn on, and writes in its stylesheet', () => {
    const html = generateRevealHTML(makePresentation({ theme: 'bauhaus', customCSS: '.mine { color: red }' }))
    expect(html).toContain('dist/theme/white.css')
    expect(html).not.toContain('dist/theme/bauhaus.css')
    expect(html).toContain('<div class="reveal deck-theme-bauhaus">')
    expect(html).toContain(':root { --r-background-color: #f7f6f2; }')
    const sheet = html.indexOf('.deck-theme-bauhaus :is(h1, h2, h3, h4, h5, h6)')
    expect(sheet).toBeGreaterThan(html.indexOf('.reveal h1 { font-size'))
    expect(sheet).toBeLessThan(html.indexOf('.mine { color: red }'))
    expect(html).toContain('family=Jost')
  })

  it('draws Mission on reveal’s white, with its grid on slides that show its page', () => {
    const html = generateRevealHTML(makePresentation({ theme: 'mission' }))
    expect(html).toContain('dist/theme/white.css')
    expect(html).toContain('<div class="reveal deck-theme-mission">')
    expect(html).toContain('.deck-theme-mission .slides > section:not([data-background-color])')
    expect(html).toContain("font-family: 'Barlow Condensed', sans-serif; font-weight: 600;")
    expect(html).toContain('family=B612+Mono')
  })

  it('draws Turin and Gutter on reveal’s white, with their bands on the slides', () => {
    const turin = generateRevealHTML(makePresentation({ theme: 'turin' }))
    expect(turin).toContain('dist/theme/white.css')
    expect(turin).toContain('<div class="reveal deck-theme-turin">')
    expect(turin).toContain('.deck-theme-turin .px-slide::after')
    expect(turin).toMatch(/class="px-slide"/)
    const gutter = generateRevealHTML(makePresentation({ theme: 'gutter' }))
    expect(gutter).toContain('<div class="reveal deck-theme-gutter">')
    expect(gutter).toContain('.deck-theme-gutter .px-slide::before')
    expect(gutter).toContain('@keyframes gutter-caret')
    expect(gutter).toContain('family=JetBrains+Mono')
  })

  it('draws Lemma, Beamline, Kourou and Ledger, and marks slides with a background of their own', () => {
    const kourou = generateRevealHTML(makePresentation({ theme: 'kourou', slides: [
      { id: 's1', layout: 'title', elements: [], background: { type: 'color', color: '#1e1e2e' } },
      { id: 's2', layout: 'title', elements: [] },
    ] }))
    expect(kourou).toContain('dist/theme/white.css')
    expect(kourou).toContain('class="px-slide" data-layout="title" data-own-background>')
    expect(kourou).toContain('class="px-slide" data-layout="title">')
    expect(kourou).toContain('.deck-theme-kourou .px-slide[data-layout=title]:not([data-own-background])::before')
    expect(kourou).toContain('family=Titillium+Web')
    expect(generateRevealHTML(makePresentation({ theme: 'lemma' }))).toContain('<div class="reveal deck-theme-lemma">')
    const beamline = generateRevealHTML(makePresentation({ theme: 'beamline' }))
    expect(beamline).toContain('dist/theme/black.css')
    expect(beamline).toContain('@keyframes beamline-bunch')
    expect(generateRevealHTML(makePresentation({ theme: 'ledger' }))).toContain('.deck-theme-ledger .slides > section:not([data-background-color])')
  })

  it('sets text in the theme’s body size until the deck has its own, as the editor does', () => {
    expect(generateRevealHTML(makePresentation({ theme: 'turin' }))).toContain("font-family:'Computer Modern Sans', sans-serif;font-size:28px;")
    expect(generateRevealHTML(makePresentation({ theme: 'turin', textStyles: { bodySize: 40 } }))).toContain('font-size:40px;')
    expect(generateRevealHTML(makePresentation({ theme: 'pixel' }))).toContain('font-size:32px;')
    // a theme without text styles leaves text boxes at the slide's size
    expect(generateRevealHTML(makePresentation({ theme: 'black' }))).toContain('padding:8px 12px; color:#ffffff;line-height:1.5;')
  })

  it('keeps a quote’s paragraphs blocks, as the editor has them, over reveal.js’s inline ones', () => {
    expect(generateRevealHTML(makePresentation())).toContain('.reveal blockquote p:first-child, .reveal blockquote p:last-child { display: block; }')
  })

  it('marks the footer and its sections, for themes to draw them', () => {
    const slides = [0, 1, 2].map(i => ({ id: `s${i}`, activeSection: i, elements: [] }))
    const html = generateRevealHTML(makePresentation({ theme: 'transit', showFooter: true, showPageNumbers: true, footerMode: 'sequence', sequenceSections: [{ label: 'Why', color: '#00a650' }, 'How', 'Next'], slides }))
    expect(html).toContain('class="reveal-footer px-footer" data-footer="sequence"')
    expect(html).toContain('<div class="px-footer-sections"')
    expect(html).toContain('<span class="px-footer-section" data-state="current" style="--px-section-color:#00a650;')
    expect(html).toContain('<span class="px-footer-section" data-state="past" style="--px-section-color:#00a650;')
    expect(html).toContain('<span class="px-footer-section" data-state="future" style="color:')
    expect(html).toContain('class="px-footer-page"')
    const basic = generateRevealHTML(makePresentation({ theme: 'preprint', showPageNumbers: true }))
    expect(basic).toContain('class="reveal-footer px-footer" data-footer="basic"')
    expect(basic).toContain('<span class="px-footer-label"></span><span class="px-footer-page">1 / 1</span>')
  })

  it('keeps themes’ pictures off the background layers reveal.js copies slides’ classes onto', () => {
    expect(generateRevealHTML(makePresentation({ theme: 'turin' }))).toContain('.reveal .backgrounds .px-slide::before, .reveal .backgrounds .px-slide::after { content: none !important; }')
  })

  it('sets Pixel’s headings in its heading font, on reveal’s black', () => {
    const html = generateRevealHTML(makePresentation({ theme: 'pixel' }))
    expect(html).toContain('dist/theme/black.css')
    expect(html).toContain(':root { --r-background-color: #14112e; }')
    expect(html).toContain('.reveal .slides section h2 { font-size: 1.125em; }')
    expect(html).toContain("font-family: 'Press Start 2P', monospace; font-weight: 400;")
    expect(html).toContain("font-family:'Pixelify Sans', sans-serif;")
    expect(html).toContain('family=Press+Start+2P')
    const own = generateRevealHTML(makePresentation({ theme: 'pixel', textStyles: { headingFont: 'Georgia, serif' } }))
    expect(own).toContain('font-family: Georgia, serif; font-weight: 400;')
  })

  it('lets embeds and videos fill their boxes, past reveal’s 95% cap', () => {
    expect(generateRevealHTML(makePresentation())).toContain('.reveal iframe, .reveal video { max-width: none !important; max-height: none !important; }')
  })

  it('sets text in the theme’s font until the deck has one of its own', () => {
    expect(generateRevealHTML(makePresentation({ theme: 'bauhaus' }))).toContain('font-family:Jost, sans-serif;')
    const own = generateRevealHTML(makePresentation({ theme: 'bauhaus', globalFont: 'Georgia, serif' }))
    expect(own).toContain('font-family:Georgia, serif;')
    expect(own).not.toContain('font-family:Jost, sans-serif;')
    const plain = generateRevealHTML(makePresentation())
    expect(plain).toContain('<div class="reveal deck-theme-black">')
    expect(plain).not.toContain('.deck-theme-bauhaus')
    expect(plain).not.toContain('--r-background-color: #')
  })

  it('keeps a deck’s own CSS inside its <style>, @import and all', () => {
    const html = generateRevealHTML(makePresentation({ customCSS: "@import url('https://fonts.example/x.css');\n.a{color:red}</style><script>x()</script>" }))
    expect(html).toContain("@import url('https://fonts.example/x.css');")
    expect(html).not.toContain('</style><script>')
  })

  it('grows auto-sized text with what it holds', () => {
    const html = generateRevealHTML(makePresentation({ slides: [{ id: 's1', elements: [{ id: 't', type: 'text', ...box, sizeMode: 'auto', content: '<p>Grows</p>' }] }] }))
    expect(html).toMatch(/style="position:absolute;left:0px;top:0px;width:100px;height:auto;z-index:1;overflow:visible;[^"]*"><p>Grows<\/p>/)
  })

  // GSAP isn't open source, and its license doesn't fit a paid Parallax, so
  // nothing a deck ships may load it or name it
  it('runs the differential rotation transition without GSAP', () => {
    const html = generateRevealHTML(makePresentation({ transition: 'differential-rotation' }))
    expect(html).not.toMatch(/gsap/i)
    expect(html).toContain("band.animate([{ transform: 'translateX(0)' }")
  })
})

describe('a deck whose browser refuses to write its address', () => {
  // The deck's own guard, run as its page runs it
  const guard = history => new Function('window', ADDRESS_GUARD_SCRIPT)({ history })

  it('goes on when refused, with the guard in place before Reveal starts', () => {
    const html = generateRevealHTML(makePresentation())
    expect(html).toContain(ADDRESS_GUARD_SCRIPT)
    expect(html.indexOf(ADDRESS_GUARD_SCRIPT)).toBeLessThan(html.indexOf('Reveal.initialize'))
    const refuse = () => { throw new Error('SecurityError') }
    const history = { replaceState: refuse, pushState: refuse }
    guard(history)
    expect(() => history.replaceState(null, null, '#/s-1/0')).not.toThrow()
    expect(() => history.pushState(null, null, '#/s-2')).not.toThrow()
  })

  it('writes the address as before where the browser allows it', () => {
    const history = { replaceState: vi.fn(), pushState: vi.fn() }
    const { replaceState } = history
    guard(history)
    history.replaceState(null, null, '#/s-2')
    expect(replaceState).toHaveBeenCalledWith(null, null, '#/s-2')
  })
})

describe('timelines whose events open a card', () => {
  const deck = (items, look = {}) => makePresentation({
    slides: [
      { id: 's1', elements: [{ id: 't', type: 'timeline', x: 40, y: 140, width: 880, height: 260, zIndex: 1, startDate: '1939', endDate: '1945', textColor: 'rgb(43, 33, 24)', items, ...look }] },
      { id: 's2', elements: [] },
    ],
  })
  const event = (extra = {}) => ({ id: 'a', date: '1940', label: 'Dunkirk', description: 'Evacuation', side: 'top', detailedDescription: 'Troops leave by sea.', ...extra })

  // The deck as a browser parses it, with the timeline's own script run: a
  // click on one of its events, and the card that opens
  function open(items, look) {
    const win = new Window()
    const doc = new win.DOMParser().parseFromString(generateRevealHTML(deck(items, look)), 'text/html')
    const card = doc.querySelector('.tl-overlay')
    const script = card.nextElementSibling
    new Function('document', 'getComputedStyle', script.textContent)(
      { currentScript: script, createElement: tag => doc.createElement(tag) },
      el => ({ color: el.style.color }),
    )
    const click = el => el.dispatchEvent(new win.Event('click', { bubbles: true }))
    return { doc, card, click, events: [...doc.querySelectorAll('.tl-event')] }
  }

  it('close their script, so the rest of the deck is still there', () => {
    const html = generateRevealHTML(deck([event()]))
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1])
    expect(scripts.some(code => code.includes('tl-event'))).toBe(true)
    scripts.forEach(code => expect(() => new Function(code)).not.toThrow())
    const doc = new (new Window().DOMParser)().parseFromString(html, 'text/html')
    expect(doc.querySelectorAll('.slides > section')).toHaveLength(2)
  })

  it('open the clicked event and close on another click', () => {
    const { card, click, events } = open([event(), event({ id: 'b', date: '1944', label: 'D-Day', detailedDescription: '', image: '/uploads/beach.jpg' }), event({ id: 'c', detailedDescription: '' })])
    expect(events).toHaveLength(2) // the third has nothing to open
    expect(card.style.display).toBe('none')
    click(events[0])
    expect(card.style.display).toBe('flex')
    expect(card.textContent).toBe('Dunkirk1940EvacuationTroops leave by sea.')
    click(card)
    expect(card.style.display).toBe('none')
    click(events[1])
    expect(card.textContent).toBe('D-Day1944Evacuation')
    expect(card.querySelector('img').getAttribute('src')).toBe('http://localhost:3000/uploads/beach.jpg')
  })

  it('show what an event says as text, never as HTML', () => {
    const markup = '<img src=x onerror=alert(1)></script><b>bold</b>'
    const { doc, card, click, events } = open([event({ date: '1940<b>', label: markup, description: markup, detailedDescription: markup, image: 'javascript:alert(1)' })], { textColor: '"><b>' })
    click(events[0])
    expect(card.querySelectorAll('img, b, script')).toHaveLength(0)
    expect(card.textContent.split(markup)).toHaveLength(4)
    expect(doc.querySelector('.slides b')).toBeNull()
    expect([...doc.querySelectorAll('.tl-event text')].map(t => t.textContent)).toEqual([markup, markup, '1940'])
  })

  it('put dark text on a light card and light text on a dark one', () => {
    const background = textColor => {
      const { card, click, events } = open([event()], { textColor })
      click(events[0])
      return card.style.background.replace(/ /g, '')
    }
    expect(background('rgb(43, 33, 24)')).toBe('rgba(255,255,255,0.96)')
    expect(background('rgb(255, 255, 255)')).toBe('rgba(0,0,0,0.75)')
  })
})


// The deck's language (deck.lang, utils/deckLang.js) on its pages
describe('the deck language', () => {
  const shape = { id: 'sh', type: 'shape', shape: 'rect', x: 0, y: 0, width: 100, height: 50, text: 'شكل' }
  const plainShape = { id: 'sh2', type: 'shape', shape: 'rect', x: 0, y: 0, width: 100, height: 50 }
  const deck = lang => makePresentation({ lang, slides: [{ id: 's1', elements: [
    { id: 'e1', type: 'text', x: 80, y: 80, width: 400, height: 60, zIndex: 1, content: '<p>Hola</p>' },
    { id: 'e2', type: 'text', x: 80, y: 180, width: 400, height: 60, zIndex: 1, sizeMode: 'shrink', content: '<p>Hola</p>' },
    shape, plainShape,
  ] }] })

  it('marks <html lang> on the deck and its print page, and leaves it off when unset', () => {
    expect(generateRevealHTML(deck('es'))).toContain('<html lang="es">')
    expect(generatePrintHTML(deck('pt-br'))).toContain('<html lang="pt-BR">')
    expect(generateRevealHTML(deck(undefined))).toContain('<html>')
    expect(generatePrintHTML(deck(undefined))).toContain('<html>')
    expect(generateRevealHTML(deck('"><script>'))).toContain('<html>')
  })

  it('runs right-to-left text right to left in its boxes, not on the page or slides', () => {
    const html = generateRevealHTML(deck('ar'))
    expect(html).toContain('<html lang="ar">')
    expect(html).not.toMatch(/<html[^>]*dir=/)
    expect(html).not.toMatch(/<section[^>]*dir=/)
    // Both text boxes and the shape with text; not the shape without
    expect(html.match(/ dir="rtl"/g)).toHaveLength(3)
    expect(generatePrintHTML(deck('he')).match(/ dir="rtl"/g)).toHaveLength(3)
    expect(generateRevealHTML(deck('es'))).not.toContain(' dir="rtl"')
  })

  it('loads a Noto font for scripts that need one, after the theme’s fonts', () => {
    const cases = [['zh', 'Noto+Sans+SC'], ['zh-TW', 'Noto+Sans+TC'], ['zh-Hant', 'Noto+Sans+TC'], ['ja', 'Noto+Sans+JP'], ['ko', 'Noto+Sans+KR'], ['fa', 'Noto+Sans+Arabic'], ['he', 'Noto+Sans+Hebrew']]
    for (const [lang, family] of cases) {
      expect(generateRevealHTML(deck(lang))).toContain(`https://fonts.googleapis.com/css2?family=${family}:wght@400;700&display=swap`)
      expect(generatePrintHTML(deck(lang))).toContain(`family=${family}:wght@400;700`)
    }
    const html = generateRevealHTML({ ...deck('ja'), globalFont: 'Georgia, serif' })
    expect(html).toContain("font-family:Georgia, serif, 'Noto Sans JP';")
    expect(html).toContain("font-family: Arial, sans-serif, 'Noto Sans JP';")
    for (const lang of ['es', 'en', undefined]) expect(generateRevealHTML(deck(lang))).not.toContain('Noto+Sans')
  })

  it('gives the presenter view its own words in the viewer’s language, and the notes the deck’s', () => {
    const p = { ...deck('ar'), title: 'Charla', slides: [{ id: 's1', notes: 'Hola', elements: [] }] }
    const en = generatePresenterHTML(p)
    expect(en).toContain('<html lang="en">')
    expect(en).toContain('Speaker notes')
    expect(en).toContain('id="pv-notes-text" lang="ar" dir="rtl"')
    const es = generatePresenterHTML(p, { locale: 'es' })
    expect(es).toContain('<html lang="es">')
    expect(es).toContain('<title>Presentador — Charla</title>')
    expect(es).toContain('Notas del orador')
    expect(es).toContain('Diapositiva 1 / 1')
    expect(es).toContain('Esta diapositiva no tiene notas')
    expect(es).not.toContain('Upcoming')
  })

  it('puts a translated deck’s language menu beside Fullscreen, with each language named in itself', () => {
    const langMenu = { current: 'es', items: [
      { code: 'en', name: 'English', machine: false, href: '/share/t?lang=en' },
      { code: 'es', name: 'Español', machine: false, href: '/share/t?lang=es' },
      { code: 'de', name: 'Deutsch', machine: true, href: '/share/t?lang=de' },
    ] }
    const html = generateRevealHTML(deck('es'), { langMenu, locale: 'fr' })
    expect(html).toContain('id="lang-menu"')
    expect(html).toMatch(/<button id="lang-btn"[^>]*tabindex="-1"[^>]*title="Langue"/)
    expect(html).toContain('<span lang="es">Español</span></button>')
    expect(html).toContain('aria-checked="true" data-lang="es" href="/share/t?lang=es"')
    expect(html).toContain('<small lang="fr">Traduction automatique</small>')
    expect(html.match(/<small/g)).toHaveLength(1)
    // No menu for one language, or none
    expect(generateRevealHTML(deck('es'), { langMenu: { current: 'es', items: [langMenu.items[1]] } })).not.toContain('id="lang-menu"')
    expect(generateRevealHTML(deck('es'))).not.toContain('id="lang-menu"')
  })

  it('escapes what the language menu writes', () => {
    const langMenu = { current: 'x', items: [
      { code: 'x', name: '<img src=x onerror=alert(1)>', href: 'javascript:"><script>' },
      { code: 'y"><b>', name: 'Y' },
    ] }
    const html = generateRevealHTML(deck('es'), { langMenu })
    expect(html).not.toContain('<img src=x')
    expect(html).not.toContain('"><script>')
    expect(html).not.toContain('y"><b>')
  })

  it('switches language from the menu by its link, on the slide showing, or asks the page around it', () => {
    const items = [{ code: 'en', name: 'English' }, { code: 'es', name: 'Español' }]
    const html = generateRevealHTML(deck('en'), { langMenu: { current: 'en', items } })
    const [, markup, script] = /(<div id="lang-menu">[\s\S]*?<\/div><\/div>)\s*<script>([\s\S]*?)<\/script>/.exec(html)
    expect(script).not.toContain('\\')
    const win = new Window()
    win.document.body.innerHTML = `<button id="fs-btn">Fullscreen</button>${markup}`
    const posted = []
    // In a page of its own (the offline file with every language)
    const fakeWindow = { parent: { postMessage: m => posted.push(m) }, addEventListener: () => {}, Reveal: { getIndices: () => ({ h: 3, v: 1 }) }, location: {} }
    new Function('window', 'document', 'Reveal', script)(fakeWindow, win.document, fakeWindow.Reveal)
    const btn = win.document.getElementById('lang-btn')
    const list = win.document.getElementById('lang-list')
    expect(list.hidden).toBe(true)
    btn.click()
    expect(list.hidden).toBe(false)
    expect(btn.getAttribute('aria-expanded')).toBe('true')
    list.querySelector('a[data-lang="es"]').click()
    expect(list.hidden).toBe(true)
    expect(posted).toEqual([{ type: 'parallax-lang', lang: 'es', h: 3, v: 1 }])
  })

  it('shows the presenter which translation is presented, and the notes as written on request', () => {
    const source = { ...deck('en'), title: 'Talk', slides: [{ id: 's1', notes: 'Say hello', elements: [] }] }
    const shown = { ...source, lang: 'es', slides: [{ id: 's1', notes: 'Di hola', elements: [] }] }
    const html = generatePresenterHTML(shown, { sourceDeck: source })
    expect(html).toContain('id="pv-lang">Presenting in Spanish</span>')
    expect(html).toContain('Show the notes in English')
    expect(html).toContain('id="pv-source-text" lang="en"')
    expect(html).toContain('var SOURCE_NOTES = ["Say hello"]')
    expect(html).toMatch(/<input type="checkbox" id="pv-source-toggle" tabindex="-1">/)
    // Not for the deck as written
    const plain = generatePresenterHTML(source, { sourceDeck: source })
    expect(plain).not.toContain('id="pv-lang"')
    expect(plain).toContain('var SOURCE_NOTES = null')
    expect(generatePresenterHTML(source)).not.toContain('id="pv-source-toggle"')
  })
})

// Present mode's drawing toolbar, in the viewer's language
describe('the drawing toolbar', () => {
  const set = { id: 'a1', slides: {}, boards: [] }
  it('takes its words from the viewer’s language', () => {
    const ja = generateRevealHTML(makePresentation(), { annotate: { set }, locale: 'ja' })
    for (const word of ['蛍光ペン', 'レーザーポインター', '消しゴム（E）', 'スライドの書き込みを消去', '"lang":"ja"']) expect(ja).toContain(word)
    const en = generateRevealHTML(makePresentation(), { annotate: { set } })
    expect(en).toContain('"highlighter":"Highlighter"')
    expect(en).not.toContain('蛍光ペン')
  })
})
