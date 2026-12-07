// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { describe, it, expect } from 'vitest'
import {
  NN_RT, NEURALNET_TEMPLATES, neuralNetModel, neuralNetFromTemplate, neuralNetAnalysis, neuralNetSvg, neuralNetBox, neuralNetPytorch,
  neuralNetSteps, neuralNetStepAt, neuralNetStepMarkers, neuralNetDeckHtml, neuralNetDeckScript, neuralNetPathOk, hasNeuralNet,
} from './neuralNet'

const el = (key, over = {}) => ({ id: 'nn-1', type: 'neuralnet', x: 10, y: 20, width: 800, height: 300, ...neuralNetFromTemplate(key), ...over })

describe('the network', () => {
  it('counts parameters as PyTorch does', () => {
    const total = key => neuralNetAnalysis(el(key)).M.total
    expect(total('lenet')).toBe(61706)
    expect(total('resnet')).toBe(11689512)
    expect(total('vit')).toBe(86567656)
  })

  it('works out every template without a problem', () => {
    for (const t of NEURALNET_TEMPLATES) expect(neuralNetAnalysis(el(t.key)).M.errors, t.key).toEqual([])
  })

  it('flags a skip between tensors that don’t match, on its line', () => {
    const { M } = neuralNetAnalysis({ spec: 'input 3x32x32\nconv 16 k3 p1 @a\nconv 32 k3 s2 p1\nadd @a' })
    expect(M.errors).toHaveLength(1)
    expect(M.errors[0].line).toBe(4)
  })

  it('writes PyTorch, with repeated blocks as their own classes', () => {
    const code = neuralNetPytorch(el('resnet'))
    expect(code).toMatch(/class ResNet18\(nn\.Module\)/)
    expect(code).toMatch(/nn\.ModuleList/)
    expect(neuralNetPytorch({ spec: 'input 784\nadd @nope' })).toMatch(/^# Fix the problems/)
  })
})

describe('the element', () => {
  it('keeps only what it knows, checked', () => {
    const m = neuralNetModel({ spec: 'input 784', view: 'pie', flow: 'sideways', fold: 0, explore: 'paths', theme: 'blue', open: { A: true, B: 'yes' }, steps: [{ build: 1 }, { pass: 'sideways' }, { zoom: 'x' }, { open: '' }], stepStart: 0, extra: 1 })
    expect(m).toEqual({ spec: 'input 784', title: '', view: 'blocks', flow: 'down', fold: true, shapes: true, open: { A: true }, zoom: '', explore: 'all', theme: 'dark', steps: [{ build: true }, { zoom: 'x' }], stepStart: 1 })
  })

  it('draws every view of every template, on a dark or light slide', () => {
    for (const t of NEURALNET_TEMPLATES) {
      for (const view of ['blocks', 'tensors', 'neurons', 'table']) {
        for (const theme of ['dark', 'light']) {
          const svg = neuralNetSvg(el(t.key, { view, theme }))
          expect(svg.startsWith('<svg'), `${t.key} ${view}`).toBe(true)
          expect(svg).toMatch(/viewBox="/)
        }
      }
      const box = neuralNetBox(el(t.key))
      expect(box.w).toBeGreaterThan(100)
      expect(box.h).toBeGreaterThan(50)
    }
  })

  it('lays itself out to fill its box', () => {
    const vb = svg => /viewBox="([^"]+)"/.exec(svg)[1].split(/\s+/).map(Number)
    const fill = (e, W, H) => { const [, , w, h] = vb(neuralNetSvg({ ...e, width: W, height: H })), k = Math.min(W / w, H / h); return (w * k * h * k) / (W * H) }
    // A short chain stays on one line in a wide box, and wraps in a squarer one
    const chain = { spec: 'input 784\nlinear 128\nrelu\nlinear 64\nrelu\nlinear 10', view: 'blocks', flow: 'right' }
    const [, , w0, h0] = vb(neuralNetSvg({ ...chain, width: 900, height: 170 }))
    expect(w0 / h0).toBeGreaterThan(5)
    const [, , w1, h1] = vb(neuralNetSvg({ ...chain, width: 300, height: 300 }))
    expect(w1 / h1).toBeLessThan(2)
    // Neurons spread to a wide box and close up in a narrow one
    const mlp = { spec: 'input 4\nlinear 6\nrelu\nlinear 3', view: 'neurons' }
    expect(fill(mlp, 900, 170)).toBeGreaterThan(0.8)
    expect(fill(mlp, 400, 380)).toBeGreaterThan(0.8)
    // The table's name column is as wide as its names
    expect(vb(neuralNetSvg(el('lenet', { view: 'table' })))[2]).toBeLessThan(450)
    // A deck draws it to its box, and its script keeps to it
    const d = neuralNetDeckHtml({ ...el('lenet'), ...chain, width: 900, height: 170 })
    expect(d.attrs).toContain('&quot;aspect&quot;:5.29')
    expect(vb(d.svg)[2] / vb(d.svg)[3]).toBeGreaterThan(4)
  })

  it('gives each drawing its own arrowheads', () => {
    const a = neuralNetSvg(el('lenet', { view: 'blocks' })), b = neuralNetSvg(el('lenet', { view: 'blocks', theme: 'light' }))
    const id = s => /id="(nn-arrow-[a-z0-9]+)"/.exec(s)[1]
    expect(id(a)).not.toBe(id(b))
    expect(a).toContain(`url(#${id(a)})`)
  })
})

describe('zooming in', () => {
  const R = NN_RT()
  it('names every level by a path that leads back to it', () => {
    for (const t of NEURALNET_TEMPLATES) {
      const m = R.clean(el(t.key)), all = R.contextAll(m)
      for (const d of all.G.nodes) {
        if (d.kind !== 'layer') continue
        const tensors = R.DRILL.layerTensors(all.M, all.G, all.values(), d).tensors
        for (const T of tensors) {
          const frames = [{ lv: 'layer', key: d.key }, { lv: 'tensor', key: d.key, tid: T.tid }]
          const back = R.resolve(all, R.pathOf(all, frames))
          expect(back.ok, R.pathOf(all, frames)).toBe(true)
          expect(back.frames[1].tid).toBe(T.tid)
        }
      }
    }
  })

  it('reads a path as the trail says it', () => {
    const e = el('lenet')
    expect(neuralNetPathOk(e, 'Conv 5×5, 6 › Output › channel 3 › (3, 14, 9)')).toBe(true)
    expect(neuralNetPathOk(e, 'Conv 5×5, 6 › Output › channel 9')).toBe(false)
    expect(neuralNetPathOk(e, 'Conv 5×5, 16 › Filters')).toBe(true)
    expect(neuralNetPathOk(e, 'ReLU #2')).toBe(true)
    expect(neuralNetPathOk(e, 'Nothing like it')).toBe(false)
  })

  it('walks a unit’s inputs back a layer, the levels agreeing', () => {
    const m = R.clean(el('lenet')), all = R.contextAll(m), Vs = all.values()
    const relu = all.M.nodes.find(n => n.type === 'relu'), conv = all.M.nodes[relu.inputs[0]]
    // ReLU of the conv's own value, exactly
    expect(Vs.V(relu, [2, 5, 7])).toBe(Math.max(0, Vs.V(conv, [2, 5, 7])))
    // LeNet's first conv is worked out from the input, weight by weight
    const taps = Vs.convTaps(conv, [2, 5, 7])
    const z = taps.reduce((s, p) => s + (p.pad ? 0 : Vs.param(conv, 'W', p.w) * Vs.V(all.M.nodes[conv.inputs[0]], p.idx)), Vs.param(conv, 'b', [2]))
    expect(Vs.V(conv, [2, 5, 7])).toBeCloseTo(z, 10)
  })

  it('draws a zoomed level with its trail, and says its values are illustrative', () => {
    const svg = neuralNetSvg(el('lenet', { zoom: 'Conv 5×5, 6 › Output › channel 3' }))
    expect(svg).toContain('LeNet-5 › Conv 5×5, 6 › Output 6×28×28 › Channel 3')
    expect(svg).toContain('illustrative')
  })

  it('stays quick in a deep network', () => {
    const m = R.clean(el('unet')), all = R.contextAll(m)
    const t0 = performance.now()
    for (const d of all.G.nodes) if (d.kind === 'layer') neuralNetSvg({ ...m, zoom: R.pathOf(all, [{ lv: 'layer', key: d.key }]) })
    expect(performance.now() - t0).toBeLessThan(4000)
  })
})

describe('steps', () => {
  it('makes a slide step a layer for a build or a pass, and one for a block or a zoom', () => {
    const e = el('lenet', { steps: [{ build: true }, { zoom: 'Conv 5×5, 6' }, { zoom: '' }, { pass: 'forward' }], stepStart: 2 })
    const layers = neuralNetAnalysis(e).G.nodes.length
    const steps = neuralNetSteps(e)
    expect(steps).toHaveLength(2 * layers + 2)
    expect(steps[0]).toEqual([2, 1])
    expect(neuralNetStepAt(e, 1)).toBe(0)
    expect(neuralNetStepAt(e, 3)).toBe(2)
    expect(neuralNetSteps({ ...e, type: 'text' })).toEqual([])
  })

  it('draws a build’s first step empty, and a zoom step zoomed in', () => {
    const e = el('lenet', { view: 'blocks', steps: [{ build: true }, { zoom: 'Conv 5×5, 6' }] })
    const layers = neuralNetAnalysis(e).G.nodes.length
    const empty = neuralNetSvg(e, { step: 0 }), full = neuralNetSvg(e, { step: layers })
    expect((empty.match(/data-key=/g) || []).length).toBeLessThan((full.match(/data-key=/g) || []).length)
    expect(neuralNetSvg(e, { step: layers + 1 })).toContain('› Conv 5×5, 6')
  })

  it('puts a fragment on the slide for each step', () => {
    const e = el('lenet', { steps: [{ zoom: 'Conv 5×5, 6' }, { zoom: '' }] })
    const html = neuralNetStepMarkers({ elements: [e] })
    expect(html.match(/data-nn-step="nn-1"/g)).toHaveLength(2)
    expect(html).toContain('data-fragment-index="2" data-nn-step="nn-1" data-nn-step-at="2"')
  })
})

describe('decks', () => {
  it('gives the deck its settings and a drawing to start from', () => {
    const d = neuralNetDeckHtml(el('lenet'))
    expect(d.attrs).toContain('data-nn="nn-1"')
    expect(JSON.parse(d.attrs.match(/data-nn-config="([^"]*)"/)[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')).spec).toMatch(/^# LeNet-5/)
    expect(d.svg.startsWith('<svg')).toBe(true)
  })

  it('ships the engine, which runs on its own', () => {
    const src = neuralNetDeckScript()
    expect(src).not.toMatch(/<\/script/i)
    const body = src.slice(src.indexOf('var R = ') + 8, src.indexOf(';\n      var items'))
    const R = new Function(`return ${body}`)()
    expect(R.context(R.fromTemplate('lenet'), {}).M.total).toBe(61706)
  })

  it('knows a deck that has one', () => {
    expect(hasNeuralNet({ slides: [{ elements: [{ type: 'text' }] }, { elements: [{ type: 'neuralnet' }] }] })).toBe(true)
    expect(hasNeuralNet({ slides: [{ elements: [{ type: 'text' }] }] })).toBe(false)
  })
})
