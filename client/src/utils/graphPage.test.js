import { Window } from 'happy-dom'
import { describe, it, expect } from 'vitest'

// Stub browser APIs that generateHTML uses (only window.location.origin for absoluteSrc)
if (!globalThis.window) globalThis.window = {}
if (!globalThis.window.location) globalThis.window.location = { origin: 'http://localhost:3000' }

import { graphPageHtml, graphConfig, graphSteps, graphStepMarkers, defaultGraph, defaultGraph3d, graphSnapshotContent, graphStability, GRAPH_DECK_SCRIPT, GRAPH_FIELDS, setGraphDataSource } from './graphPage'
import { generateRevealHTML } from './generateHTML'

const graph = (expressions, extra = {}) => ({
  id: 'g1', type: 'graph', x: 0, y: 0, width: 560, height: 400, zIndex: 2,
  ...defaultGraph(false), expressions, ...extra,
})
const deck = elements => ({ title: 'Talk', slideWidth: 960, slideHeight: 540, slides: [{ id: 's1', elements }] })

// The page's one script
function script(html) {
  const scripts = html.match(/<script>([\s\S]*?)<\/script>/g)
  expect(scripts).toHaveLength(1)
  return scripts[0].slice('<script>'.length, -'</script>'.length)
}
// The graph the page was written with
function config(html) {
  const code = script(html)
  return JSON.parse(code.slice(code.lastIndexOf('})(), ') + 5, -2))
}

describe('graph pages', () => {
  it('carry the parser and runtime as a script that parses', () => {
    const html = graphPageHtml(graph([{ id: 'a', text: 'y = x^2' }]))
    expect(() => new Function(script(html))).not.toThrow()
    expect(html).not.toContain('cdn.jsdelivr.net')
  })

  it('can’t be ended early by what an expression says', () => {
    const html = graphPageHtml(graph([{ id: 'a', text: 'y = x </script><script>alert(1)</script> <!--' }]))
    expect(() => new Function(script(html))).not.toThrow()
    expect(config(html).expressions[0].text).toBe('y = x </script><script>alert(1)</script> <!--')
  })

  it('hold the graph, with the finished graph for the editor, thumbnails and PDF', () => {
    const el = graph([{ id: 'a', text: 'y = x', step: 2 }], { view: { xMin: -1, xMax: 1, yMin: 'oops', yMax: 3 } })
    const c = graphConfig(el)
    expect(c.showAll).toBe(false)
    expect(c.view).toEqual({ xMin: -1, xMax: 1, yMin: -7, yMax: 3 }) // an edge that isn't a number is the default's
    expect(c.x).toBeUndefined() // not its place on the slide
    expect(graphConfig(el, { print: true }).showAll).toBe(true)
    expect(graphConfig(el, { editor: true }).showAll).toBe(true)
    expect(graphConfig({ ...el, view: { xMin: 2, xMax: 1, yMin: 0, yMax: 1 } }).view.xMin).toBe(-10)
  })

  it('draw a new thumbnail when the graph changes, not when it moves', () => {
    const el = graph([{ id: 'a', text: 'y = x' }])
    expect(graphSnapshotContent({ ...el, x: 99 })).toBe(graphSnapshotContent(el))
    expect(graphSnapshotContent({ ...el, theme: 'dark' })).not.toBe(graphSnapshotContent(el))
    // ...nor in another theme's colors of stability
    expect(graphSnapshotContent(el, { stable: '#1d5fa8' })).not.toBe(graphSnapshotContent(el))
    expect(graphSnapshotContent(el, { text: '#222' })).toBe(graphSnapshotContent(el))
  })

  it('carry a region’s hatched fill to the page, the deck and the PDF', () => {
    const el = graph([{ id: 'a', text: '0 <= y <= normpdf(x) {x >= z}', fill: 'hatched' }, { id: 'b', text: 'z = 1.5' }])
    expect(config(graphPageHtml(el)).expressions[0].fill).toBe('hatched')
    expect(graphSnapshotContent(el)).not.toBe(graphSnapshotContent(graph([{ id: 'a', text: '0 <= y <= normpdf(x) {x >= z}' }, { id: 'b', text: 'z = 1.5' }])))
    const page = generateRevealHTML(deck([el])).match(/srcdoc="([^"]*)"/)[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&')
    expect(config(page).expressions[0].fill).toBe('hatched')
  })

  it('take the theme’s colors of stability from the slide, when it has them', () => {
    const el = graph([{ id: 'a', text: "(x', y') = (y, -sin x)" }])
    expect(graphConfig(el).stability).toBeUndefined()
    expect(graphConfig(el, { stability: { text: '#222', link: '#00f' } }).stability).toBeUndefined()
    expect(graphConfig(el, { stability: { text: '#222', stable: '#1d5fa8', unstable: '#cf4f1b' } }).stability).toEqual({ stable: '#1d5fa8', unstable: '#cf4f1b' })
    // Only colors: nothing else reaches the page
    expect(graphStability({ stable: 'red;}</script>', unstable: '#abc' })).toEqual({ unstable: '#abc' })
    expect(graphStability(null)).toBeNull()
  })
})

describe('graphs in decks', () => {
  it('draw fixed points in the theme’s colors of stability, presented and in the PDF', () => {
    const el = graph([{ id: 'a', text: "(x', y') = (y, -sin x)" }])
    const pages = html => [...html.matchAll(/srcdoc="([^"]*)"/g)].map(m => m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&'))
    const shown = pages(generateRevealHTML({ ...deck([el]), theme: 'separatrix' }))
    expect(shown).toHaveLength(1)
    expect(config(shown[0]).stability).toEqual({ stable: '#1d5fa8', unstable: '#cf4f1b' })
    expect(config(pages(generateRevealHTML({ ...deck([el]), theme: 'white' }))[0]).stability).toBeUndefined()
  })

  it('are presented in an iframe', () => {
    const html = generateRevealHTML(deck([graph([{ id: 'a', text: 'y = sin x' }])]))
    const srcdoc = html.match(/<iframe srcdoc="([^"]*)" data-graph-id="g1"[^>]*title="Graph"/)[1]
      .replace(/&quot;/g, '"').replace(/&amp;/g, '&')
    expect(config(srcdoc).expressions[0].text).toBe('y = sin x')
    expect(config(srcdoc).showAll).toBe(false)
    // No steps, so no markers; the deck's graph script is there for the keys
    expect(html).not.toMatch(/<span class="fragment"[^>]*data-graph-step/)
    expect(html).toContain("type: 'graph-step'")
    expect(generateRevealHTML(deck([]))).not.toContain("type: 'graph-step'")
  })

  it('show expressions at their steps', () => {
    const el = graph([
      { id: 'a', text: 'y = x' },
      { id: 'b', text: 'y = x^2', step: 1 },
      { id: 'c', text: 'y = x^3', step: 3 },
      { id: 'd', text: 'y = x^4', step: 3 },
      { id: 'e', text: 'y = x^5', step: 2, hidden: true },
    ])
    expect(graphSteps(el)).toEqual([1, 3])
    const markers = graphStepMarkers({ elements: [el] })
    expect(markers.match(/data-fragment-index="(\d+)" data-graph-step="g1"/g)).toHaveLength(2)
    const html = generateRevealHTML(deck([el]))
    expect(html).toContain('<span class="fragment" data-fragment-index="3" data-graph-step="g1" data-graph-step-at="3"')
  })

  it('leave at their steps, which the deck steps through too', () => {
    const el = graph([
      { id: 'a', text: 'y = x', step: 1, until: 3 },
      { id: 'b', text: 'y = x^2', until: 2 },
      { id: 'c', text: 'y = x^3', until: 4, hidden: true },
    ])
    expect(graphSteps(el)).toEqual([1, 2, 3])
    const html = generateRevealHTML(deck([el]))
    expect(html).toContain('data-graph-step="g1" data-graph-step-at="2"')
    expect(html).toContain('data-graph-step="g1" data-graph-step-at="3"')
  })

  it('are told how much the deck enlarges them, to draw sharp', () => {
    const html = generateRevealHTML(deck([graph([{ id: 'a', text: 'y = x' }])]))
    expect(html).toMatch(/<iframe srcdoc="[^"]*" data-graph-id="g1" data-deck-scale /)
    expect(html).toContain("type: 'scale', scale: s")
    expect(generateRevealHTML(deck([{ id: 't', type: 'text', x: 0, y: 0, width: 10, height: 10, content: 'Hi' }]))).not.toContain("type: 'scale', scale: s")
  })

  it('take no click action, since they take their own clicks', () => {
    const html = generateRevealHTML(deck([graph([{ id: 'a', text: 'y = x' }], { clickAction: { type: 'next' } })]))
    expect(html).not.toContain('data-action="next"')
  })
})

describe('graphs with fields', () => {
  it('carry the field numerics in the page’s one script', () => {
    const html = graphPageHtml(graph([{ id: 'a', text: "x' = y" }, { id: 'b', text: "y' = -sin x" }]))
    expect(script(html)).toContain('function graphFields')
    expect(() => new Function(script(html))).not.toThrow()
    expect(config(html).expressions[0].text).toBe("x' = y")
  })

  it('step in their overlays at their own steps', () => {
    const el = graph([{ id: 'a', text: "x' = y", step: 1, field: { equilibria: true, separatrices: true, steps: { equilibria: 2, separatrices: 3 } } }, { id: 'b', text: "y' = -x" }])
    expect(graphSteps(el)).toEqual([1, 2, 3])
    expect(graphSteps({ ...el, expressions: [{ ...el.expressions[0], hidden: true }] })).toEqual([])
  })
})

describe('3D graphs', () => {
  it('start as a surface with sliders, in a box, with a camera', () => {
    const g = defaultGraph3d(true)
    expect(g).toMatchObject({ dims: 3, camera: { turn: 35, tilt: 25 }, theme: 'dark', view: { zMin: -10, zMax: 10 } })
    expect(g.expressions[0].text).toBe('z = a sin(bx) cos(by)')
  })

  it('carry their box and camera to the page, kept in range', () => {
    const el = { ...graph([{ id: 'a', text: 'z = x y' }]), dims: 3, view: { xMin: -2, xMax: 2, yMin: -3, yMax: 3, zMin: 5, zMax: 1 }, camera: { turn: 10, tilt: 120 } }
    const c = graphConfig(el)
    expect(c.view).toEqual({ xMin: -2, xMax: 2, yMin: -3, yMax: 3, zMin: -10, zMax: 10 })
    expect(c.camera).toEqual({ turn: 10, tilt: 89 })
    expect(graphConfig(graph([{ id: 'a', text: 'y = x' }])).view.zMin).toBeUndefined()
    const html = graphPageHtml(el)
    expect(script(html)).toContain('function graph3d')
    expect(() => new Function(script(html))).not.toThrow()
    expect(config(html).dims).toBe(3)
  })
})

describe('data lines and log axes', () => {
  const dataLine = { id: 'd', data: { dataset: 'exoplanets', x: 'p', y: 'm' } }

  it('keep a graph’s scales, and give a log axis a positive range', () => {
    expect(GRAPH_FIELDS).toEqual(expect.arrayContaining(['xScale', 'yScale']))
    const c = graphConfig(graph([dataLine], { xScale: 'log', yScale: 'log', view: { xMin: -10, xMax: 1e4, yMin: -7, yMax: -1 } }))
    expect(c.xScale).toBe('log')
    expect(c.view).toEqual({ xMin: 10, xMax: 1e4, yMin: 0.1, yMax: 100 })
    expect(graphConfig(graph([dataLine], { xScale: 'log', view: { xMin: 0.5, xMax: 50, yMin: -1, yMax: 1 } })).view).toEqual({ xMin: 0.5, xMax: 50, yMin: -1, yMax: 1 })
  })

  it('write a data line’s rows into the page, given or from the editor’s store, where nothing can end the script', () => {
    const rows = { d: { x: [1, 2], y: [3, 4], label: ['</script><b>x'], version: 'v1' } }
    const html = graphPageHtml(graph([dataLine]), { data: rows })
    expect(config(html).data).toEqual(rows)
    expect(script(html)).not.toContain('</script><b>')

    expect(config(graphPageHtml(graph([dataLine]))).data).toBeUndefined()
    let asked = 0
    setGraphDataSource(el => { asked++; return el.id === 'g1' ? rows : null })
    try {
      expect(config(graphPageHtml(graph([dataLine]))).data).toEqual(rows)
      // A graph without data lines doesn't ask
      const before = asked
      graphPageHtml(graph([{ id: 'a', text: 'y = x' }]))
      expect(asked).toBe(before)
      // nor goes into a deck without them
      expect(generateRevealHTML(deck([graph([dataLine])]))).toContain('&quot;data&quot;:{&quot;d&quot;')
    } finally {
      setGraphDataSource(null)
    }
  })

  it('give a thumbnail a new key once the rows come, or change', () => {
    const g = graph([dataLine])
    const without = graphSnapshotContent(g)
    let version = 'v1'
    setGraphDataSource(() => ({ d: { x: [1], y: [2], version } }))
    try {
      const first = graphSnapshotContent(g)
      expect(first).not.toBe(without)
      version = 'v2'
      expect(graphSnapshotContent(g)).not.toBe(first)
    } finally {
      setGraphDataSource(null)
    }
  })
})

describe('slider names', () => {
  // The runtime's panel writes a slider named mu as μ; every Greek name the
  // parser accepts needs its letter there, or the panel shows the spelling
  it('show every Greek name the parser accepts as its letter', async () => {
    const { readFileSync } = await import('node:fs')
    const src = f => readFileSync(new URL(f, import.meta.url), 'utf8')
    const accepted = JSON.parse(src('./graphParser.js').match(/const GREEK = (\[[^\]]*\])/)[1].replace(/'/g, '"'))
    const letters = src('./graphRuntime.js').match(/const greek = \{([^}]*)\}/)[1]
    expect(accepted).toContain('mu')
    for (const name of accepted) expect(letters).toMatch(new RegExp('\\b' + name + ": '"))
  })
})

describe('what several graphs share', () => {
  const n = 500
  const x = Array.from({ length: n }, (_, i) => i + 0.125), y = x.map(v => v * 2)
  const label = x.map((_, i) => `</script><!-- $& /*graph-code*/ <!--graph-columns--> ${i}`)
  const graph = id => ({ ...defaultGraph(), id, type: 'graph', x: 0, y: 0, width: 300, height: 200, expressions: [{ id: 'd', data: { dataset: 'stars', x: 'x', y: 'y', label: 'name' } }] })
  const rows = { d: { x, y, label, total: n, version: 'v' } }
  const html = generateRevealHTML({ title: 'T', slides: ['a', 'b', 'c'].map(id => ({ id: 's' + id, elements: [graph(id)] })) }, { deckData: { graphs: { a: rows, b: rows, c: rows } } })

  it('is the code too, unless the deck has one graph', () => {
    const copies = h => h.split('function graphRuntime(').length - 1
    expect(copies(html)).toBe(1)
    const one = generateRevealHTML(deck([graph('a')]))
    expect(copies(one)).toBe(1)
    expect(one).not.toContain('pp-graph-code')
  })

  it('is each column once, and nothing in one ends a script', () => {
    expect(html.split(JSON.stringify(x)).length).toBe(2)
    expect(html.split('id="pp-graph-column-').length).toBe(4)
    expect(html).not.toContain('</script><!-- $&')
  })

  it('is put in each graph’s page, which gives the graph its rows whole', () => {
    const win = new Window({ settings: { disableIframePageLoading: true } })
    win.document.body.innerHTML = html.slice(html.indexOf('<div class="slides">'), html.indexOf('<button id="fs-btn"'))
    const fill = [...html.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map(m => m[1]).find(c => c.includes('data-graph-columns'))
    new Function('document', fill.replace(/<\\\//g, '</'))(win.document)
    const frames = [...win.document.querySelectorAll('iframe[data-graph-id]')]
    expect(frames).toHaveLength(3)
    for (const f of frames) {
      expect(f.hasAttribute('data-graph-page')).toBe(false)
      const scripts = [...f.getAttribute('srcdoc').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1])
      expect(scripts).toHaveLength(2)
      expect(scripts[1].startsWith('(function graphRuntime(')).toBe(true)
      expect(() => new Function(scripts[1])).not.toThrow()
      const given = scripts[1].slice(scripts[1].lastIndexOf('(function(c,s)'), -2)
      const config = new Function(`${scripts[0]};return ${given}`)()
      expect(config.data.d).toEqual(rows.d)
    }
  })
})
