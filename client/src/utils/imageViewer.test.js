// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { IV, viewerModel, viewerMode, viewerBox, viewerMarkup, viewerSteps, viewerStepAt, viewerConfig, viewerDeckAttrs, viewerDeckScript, iiifBase, iiifPicture, imageViewerRuntime } from './imageViewer'
import { generateRevealHTML, exportPDF } from './generateHTML'
import { safeHtml } from './safeHtml'

const zoom = { id: 'v1', type: 'imageviewer', x: 0, y: 0, width: 800, height: 400, src: '/uploads/d/a.jpg', alt: 'A painting', naturalW: 4000, naturalH: 2000,
  views: [{ x: 0.25, y: 0.5, zoom: 4, caption: 'The <mirror>' }, { x: 0.9, y: 0.9, zoom: 2 }] }
const pair = { ...zoom, id: 'v2', mode: 'slider', src2: '/uploads/d/b.jpg', alt2: 'Its X-ray', naturalW2: 2000, naturalH2: 1000, label: 'Paint', label2: 'X-ray', views: [] }
const deck = els => ({ title: 'T', slides: [{ id: 's1', elements: els }] })

describe('the model', () => {
  it('checks what it is given', () => {
    const m = viewerModel({ mode: 'spin', start: { x: 9, zoom: 'x' }, views: [null, { zoom: 1e9 }], background: 'red;}', tiles: { base: 'javascript:x' }, maxZoom: '' })
    expect(m).toMatchObject({ mode: 'zoom', start: { x: 1, y: 0.5, zoom: 1, split: 0.5 }, background: 'transparent', tiles: null, maxZoom: null })
    expect(m.views.map(v => v.zoom)).toEqual([1, 400])
    expect(viewerModel(m)).toEqual(m)
  })
  it('keeps a data: picture whole', () => {
    const src = `data:image/png;base64,${'A'.repeat(1e5)}`
    expect(viewerModel({ src, src2: src })).toMatchObject({ src, src2: src })
  })
  it('zooms until there are two pictures to compare', () => {
    expect(viewerMode(viewerModel({ mode: 'side', src: 'a' }))).toBe('zoom')
    expect(viewerBox(pair)).toEqual({ w: 900, h: 450 })
    expect(viewerBox({ ...pair, mode: 'side' })).toEqual({ w: 1800, h: 450 })
  })
})

describe('where the picture is', () => {
  const m = viewerModel(zoom)
  it('puts the view in the middle and stays within the edges', () => {
    expect(IV.place(m, 'zoom', { x: 0.5, y: 0.5, zoom: 2 }, 800, 400)).toMatchObject({ w: 1600, h: 800, left: -400, top: -200 })
    expect(IV.place(m, 'zoom', { x: 0, y: 1, zoom: 2 }, 800, 400)).toMatchObject({ left: 0, top: -400 })
    // A taller box: centered up and down until it fills it
    expect(IV.place(m, 'zoom', { x: 0.5, y: 0, zoom: 1 }, 800, 800)).toMatchObject({ w: 800, h: 400, left: 0, top: 200 })
    expect(IV.settle(m, 'zoom', { x: 0, y: 1, zoom: 2 }, 800, 400)).toMatchObject({ x: 0.25, y: 0.75 })
  })
  it('flies between views by equal ratios, ending where it should', () => {
    const a = { x: 0.5, y: 0.5, zoom: 1, split: 0 }, b = { x: 0.1, y: 0.2, zoom: 16, split: 1 }
    expect(IV.between(a, b, 0.5).zoom).toBeCloseTo(4)
    for (const [t, v] of [[0, a], [1, b]]) for (const k of ['x', 'y', 'zoom', 'split']) expect(IV.between(a, b, t)[k]).toBeCloseTo(v[k])
  })
})

describe('steps', () => {
  it('has one a view', () => {
    expect(viewerSteps({ ...zoom, stepStart: 3 })).toEqual([[3, 1], [4, 2]])
    expect(viewerStepAt(zoom, 1)).toBe(1)
    expect(viewerSteps({ type: 'image' })).toEqual([])
  })
})

describe('the markup', () => {
  it('draws a view, escaping its words', () => {
    const html = viewerMarkup(zoom, { step: 1 })
    expect(html).toContain('left:-50%;top:-150%;width:400%;height:400%')
    expect(html).toContain('The &lt;mirror&gt;')
  })
  it('cuts both pictures at the divider, also once cleaned for the canvas', () => {
    const html = safeHtml(viewerMarkup({ ...pair, start: { split: 0.3 } }))
    expect(html).toContain('inset(0 70% 0 0)')
    expect(html).toContain('inset(0 0 0 30%)')
    expect(html).toContain('X-ray')
  })
  it('fits a second picture of another shape in the first one’s frame', () => {
    expect(viewerConfig(viewerModel({ ...pair, naturalH2: 2000 })).fit2).toEqual({ x: 0.25, y: 0, w: 0.5, h: 1 })
    expect(viewerConfig(viewerModel({ ...pair, align: { x: 0.1, y: 0, scale: 0.5 } })).fit2).toEqual({ x: 0.35, y: 0.25, w: 0.5, h: 0.5 })
  })
})

describe('decks', () => {
  it('has the script and a marker a view, with each picture once', () => {
    const html = generateRevealHTML(deck([zoom, pair]))
    expect(html.match(/data-iv-step="v1"/g)).toHaveLength(2)
    expect(html.match(/\/uploads\/d\/b\.jpg/g)).toHaveLength(1)
    expect(html).toContain('IV.attach(root, cfg)')
    expect(generateRevealHTML(deck([]))).not.toContain('IV.attach(root, cfg)')
  })
  it('prints a page a view', async () => {
    let blob = null
    URL.createObjectURL = b => { blob = b; return 'blob:x' }
    URL.revokeObjectURL = () => {}
    window.open = vi.fn()
    vi.useFakeTimers()
    try {
      exportPDF(deck([zoom]))
      const page = new FileReader()
      vi.useRealTimers()
      await new Promise(done => { page.onload = done; page.readAsText(blob) })
      const html = JSON.parse(page.result.match(/frame\.srcdoc = (".*");/)[1])
      expect(html.match(/data-iv-root/g)).toHaveLength(3)
      expect(html).toContain('width:400%')
    } finally {
      vi.useRealTimers()
      vi.restoreAllMocks()
    }
  })
  it('has a script that can be read as a page’s', () => {
    expect(imageViewerRuntime.toString()).not.toContain('\\')
    expect(() => new Function('Reveal', 'document', viewerDeckScript())).not.toThrow()
  })
})

describe('IIIF', () => {
  const base = 'https://iiif.example.org/image/abc'
  it('knows a service from what was pasted', () => {
    for (const url of [`${base}/info.json`, `${base}/full/max/0/default.jpg`, `${base}/full/843,/0/default.jpg`, `${base}/0,0,100,100/!90,90/0/color.png`]) expect(iiifBase(url)).toBe(base)
    expect(iiifBase('https://example.org/cat.jpg')).toBe(null)
    expect(iiifBase('http://example.org/info.json')).toBe(null)
  })
  it('keeps a service’s size, tiles and a small copy', () => {
    const v2 = iiifPicture({ '@context': 'http://iiif.io/api/image/2/context.json', '@id': base, width: 8000, height: 4000, tiles: [{ width: 512, scaleFactors: [1, 2, 4, 8, 16] }] }, base)
    expect(v2).toMatchObject({ src: `${base}/full/1600,/0/default.jpg`, naturalW: 8000, naturalH: 4000, tiles: { version: 2, tw: 512, th: 512, factors: [1, 2, 4, 8, 16] } })
    const v3 = iiifPicture({ type: 'ImageService3', id: 'http://iiif.example.org/image/abc', width: 8000, height: 4000, sizes: [{ width: 1000, height: 500 }] }, base)
    expect(v3.src).toBe(`${base}/full/1000,500/0/default.jpg`)
    expect(v3.tiles.factors).toEqual([1, 2, 4, 8])
    expect(() => iiifPicture({ width: 'x' }, base)).toThrow()
  })
  it('asks for the tiles in sight, at the size they are drawn', () => {
    const t = { base, version: 2, w: 8000, h: 4000, tw: 512, th: 512, factors: [1, 2, 4, 8, 16] }
    const all = IV.tilesFor(t, { pw: 1000, ph: 500, w: 1000, h: 500, left: 0, top: 0 }, 1000)
    expect(all.map(x => x.url)).toEqual([`${base}/0,0,4096,4000/512,/0/default.jpg`, `${base}/4096,0,3904,4000/488,/0/default.jpg`])
    const near = IV.tilesFor(t, { pw: 1000, ph: 500, w: 8000, h: 4000, left: -512, top: -1024 }, 8000)
    expect(near.map(x => x.key)).toEqual(['1/1/2', '1/2/2'])
    expect(near[0].url).toBe(`${base}/512,1024,512,512/512,/0/default.jpg`)
  })
})

describe('the viewer’s words in a deck', () => {
  it('carries its controls’ labels in the viewer’s language', () => {
    const el = { id: 'v1', type: 'imageviewer', src: 'https://example.com/a.png', width: 640, height: 400 }
    const attrs = viewerDeckAttrs(el, { zoomIn: 'Acercar', fade: 'Fundido' })
    const config = JSON.parse(attrs.match(/data-iv-config="([^"]*)"/)[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&'))
    expect(config.words).toEqual({ zoomIn: 'Acercar', fade: 'Fundido' })
    expect(viewerDeckAttrs(el)).not.toContain('words')
  })
})
