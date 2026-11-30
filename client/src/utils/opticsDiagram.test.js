import { describe, it, expect, vi } from 'vitest'
import { Window } from 'happy-dom'

// generateHTML reads window.location.origin
if (!globalThis.window) globalThis.window = {}
if (!globalThis.window.location) globalThis.window.location = { origin: 'http://localhost:3000' }
import * as O from './opticsTrace'
import {
  OPTICS_TEMPLATES, OPTICS_FIELDS, opticsModel, opticsFromTemplate, defaultOptics, opticsSvg, opticsBox, opticsReadout, opticsTikz,
  opticsSteps, opticsStepAt, opticsStepMarkers, hasOptics, opticsAnalysis,
} from './opticsDiagram'
import { applyDiagramStep, DIAGRAM_CSS } from './diagramCore'
import { generateRevealHTML, exportPDF } from './generateHTML'

const el = (key, over = {}) => ({ id: 'op-1', type: 'raydiagram', x: 10, y: 20, width: 800, height: 300, ...opticsFromTemplate(key), ...over })
const image = key => { const e = el(key); return opticsAnalysis(e).a.objects[0] }
const text = key => opticsReadout(el(key)).map(r => [r.title, ...r.lines, ...(r.eq ? r.eq.lines : [])].join(' | ')).join(' || ')

describe('tracing, checked against problems worked by hand', () => {
  it('finds lens images: a camera, a magnifier, a diverging lens', () => {
    const cam = image('camera').steps[0]
    expect(cam.dI).toBeCloseTo(50 / 3, 3) // 1/10 = 1/25 + 1/d_i
    expect(cam.m).toBeCloseTo(-2 / 3, 3)
    expect(image('camera').img.real).toBe(true)
    const mag = image('magnifier')
    expect(mag.steps[0].dI).toBeCloseTo(-15, 3)
    expect(mag.img.m).toBeCloseTo(2.5, 3)
    expect(mag.img.real).toBe(false)
    expect(image('diverging').steps[0].dI).toBeCloseTo(-20 / 3, 3)
  })

  it('finds mirror images', () => {
    const cc = image('concave')
    expect(cc.steps[0].dI).toBeCloseTo(30, 3)
    expect(cc.img.m).toBeCloseTo(-2, 3)
    expect(image('convex').steps[0].dI).toBeCloseTo(-20 / 3, 3)
  })

  it('refracts by Snell’s law, and reflects past the critical angle', () => {
    const t = text('snell')
    expect(t).toMatch(/1\.49 sin 30\.0° = 1\.00 sin θ, so θ = 48\.\d°/)
    expect(t).toMatch(/Total internal reflection: 50\.0° is past the critical angle, 42\.\d°/)
    expect(Math.asin(1 / O.indexOf('acrylic')) / O.D2R).toBeCloseTo(42.1, 0)
  })

  it('works out a telescope, a Cassegrain’s focus, a prism and apparent depth', () => {
    expect(text('telescope')).toMatch(/Angular magnification -4\b/)
    expect(text('cassegrain')).toMatch(/The rays meet at \(10, 0\)/)
    expect(text('prism')).toMatch(/Red is turned [\d.]+°, violet [\d.]+°: a spread of [\d.]+°/)
    expect(image('depth').img.tip.pt[1]).toBeCloseTo(-4.5, 1)
    expect(text('aberration')).toMatch(/spherical aberration/)
  })

  it('splits white light into seven colors at the first glass', () => {
    const paths = opticsAnalysis(el('prism')).a.tr.paths
    expect(new Set(paths.filter(p => typeof p.lam === 'number').map(p => p.lam)).size).toBe(7)
  })

  it('writes the equation in either sign convention', () => {
    expect(text('camera')).toMatch(/1\/f = 1\/d_o \+ 1\/d_i \| 1\/10 = 1\/25 \+ 1\/d_i \| d_i = 16\.7 \\text\{cm\}/)
    const cart = opticsReadout(el('camera', { convention: 'cartesian' }))[0].eq.lines
    expect(cart[0]).toBe('1/v − 1/u = 1/f')
    expect(cart[2]).toBe('v = 16.7 \\text{cm}')
  })

  it('reads every template', () => {
    for (const t of OPTICS_TEMPLATES) {
      const e = el(t.key)
      expect(opticsReadout(e).length, t.key).toBeGreaterThan(0)
      expect(opticsSvg(e), t.key).toMatch(/^<svg [^>]*viewBox="[-\d. ]+"/)
    }
  })
})

describe('the model', () => {
  it('cleans what it’s given', () => {
    const m = opticsModel({
      parts: [{ kind: 'lens', x: 'nope', f: 0, id: 'L1' }, { kind: 'warp' }, { kind: 'prism', glass: 'unobtainium', apex: 500, id: 'L1' }],
      sources: [{ kind: 'beam', count: 900, light: 'white' }, { kind: 'laser', light: 9999 }],
      captions: { 1: 'One', x: 'bad', 99: 'far' }, stepStart: -3,
    })
    expect(m.parts.map(p => p.kind)).toEqual(['lens', 'prism'])
    expect(m.parts[0]).toMatchObject({ id: 'L1', x: 0, f: 0.2 })
    expect(m.parts[1].id).not.toBe('L1')
    expect(m.parts[1]).toMatchObject({ glass: 'crown', apex: 179 })
    expect(m.sources[0]).toMatchObject({ count: 41, light: 'white' })
    expect(m.sources[1].light).toBe(780)
    expect(m.captions).toEqual({ 1: 'One' })
    expect(m.stepStart).toBe(1)
    expect(Object.keys(opticsFromTemplate('camera')).sort()).toEqual(OPTICS_FIELDS.filter(k => k !== 'view').sort())
  })

  it('matches the slide’s ink, with colors that read on a light slide', () => {
    expect(defaultOptics(true).color).toBe('#ffffff')
    const light = opticsSvg(el('telescope', { color: '#1a1a1a' }))
    expect(light).toContain('#d97706')
    expect(light).not.toContain('#fbbf24')
    expect(opticsSvg(el('telescope'))).toContain('#fbbf24')
  })

  it('escapes labels', () => {
    const e = el('camera')
    e.parts[0].label = '<script>x</script>'
    expect(opticsSvg(e)).not.toContain('<script')
  })

  it('has a box the shape of what it draws, with room for captions', () => {
    const b = opticsBox(el('camera')), plain = opticsBox(el('camera', { captions: {} }))
    expect(b.w).toBe(plain.w)
    expect(b.h).toBeGreaterThan(plain.h)
    const vb = opticsSvg(el('camera')).match(/viewBox="([^"]+)"/)[1].split(' ').map(Number)
    expect(vb[2] / vb[3]).toBeCloseTo(b.w / b.h, 1)
  })

  it('writes TikZ, with Beamer steps', () => {
    const t = opticsTikz(el('camera'))
    expect(t).toContain('\\begin{tikzpicture}')
    expect(t).toContain('\\draw[lens, {Stealth}-{Stealth}]')
    expect(opticsTikz(el('camera'), { beamer: true })).toContain('\\only<2->{')
  })
})

describe('steps', () => {
  it('steps the textbook rays, then the image', () => {
    expect(opticsSteps(el('camera'))).toEqual([[1, 1], [2, 2], [3, 3], [4, 4]])
    expect(opticsSteps(el('camera', { stepStart: 3 }))[0]).toEqual([3, 1])
    expect(opticsSteps(el('prism'))).toEqual([])
    expect(opticsStepAt(el('camera'), 2)).toBe(2)
    expect(opticsStepMarkers({ elements: [el('camera')] })).toContain('data-fx-step="op-1" data-fx-step-at="4"')
  })

  it('draws each ray in at its step in a deck, with the latest caption', () => {
    const win = new Window()
    win.document.body.innerHTML = `<style>${DIAGRAM_CSS}</style><div id="d">${opticsSvg(el('camera'), { deck: 'op-1' })}</div>`
    const root = win.document.getElementById('d')
    const shown = () => [...root.querySelectorAll('.pxfx-part')].filter(p => !p.classList.contains('pxfx-off')).length
    const caption = () => [...root.querySelectorAll('[data-fx-cap]')].filter(t => !t.classList.contains('pxfx-off')).map(t => t.textContent)
    applyDiagramStep(root, 0, false, false)
    expect(shown()).toBe(0)
    expect(caption()).toEqual([])
    applyDiagramStep(root, 1, true, false)
    expect(shown()).toBe(1)
    expect(caption()[0]).toMatch(/^A ray parallel to the axis bends through F/)
    expect(root.querySelector('.pxfx-new .pxfx-reveal')).toBeTruthy()
    applyDiagramStep(root, 4, true, false)
    expect(shown()).toBe(4)
    expect(caption()[0]).toMatch(/They meet at the image/)
  })

  it('draws a step for a page', () => {
    const one = opticsSvg(el('camera'), { step: 1 })
    expect((one.match(/class="rayg/g) || []).length).toBe(1)
    expect(one).not.toContain('class="img')
  })

  it('goes in a deck, with the steps’ script', () => {
    const e = el('camera', { dimPast: true })
    expect(hasOptics({ slides: [{ elements: [e] }] })).toBe(true)
    const html = generateRevealHTML({ title: 'T', slides: [{ id: 's1', elements: [e] }] })
    expect(html).toContain('data-fx="op-1" data-fx-dim="1"')
    expect(html).toContain('data-fx-step="op-1" data-fx-step-at="4"')
    expect(html).toContain("querySelectorAll('[data-fx]')")
  })

  it('prints a page per step', async () => {
    let blob = null
    vi.spyOn(URL, 'createObjectURL').mockImplementation(b => { blob = b; return 'blob:x' })
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    globalThis.window.open = vi.fn()
    vi.useFakeTimers()
    try {
      exportPDF({ id: 'p', title: 'T', slides: [{ id: 's1', elements: [el('camera')] }] })
      const html = JSON.parse((await blob.text()).match(/frame\.srcdoc = (".*");/)[1])
      expect([...html.matchAll(/data-op-at-page="([^"]+)"/g)].map(m => m[1])).toEqual(['0', '1', '2', '3', '4'])
    } finally {
      vi.useRealTimers()
      vi.restoreAllMocks()
    }
  })
})
