// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The neural network element (type 'neuralnet'): the network kept as a text
// spec, one layer a line, drawn as blocks, tensors, neurons or a table, with
// every tensor's shape and every layer's parameters worked out. Clicking a
// layer zooms in, to its tensors, a tensor's channels and units, and how one
// unit is computed. The engine is neuralNetRuntime.js; this is the element
// around it: its fields, the still drawing for the canvas, thumbnails, PDF
// pages and PowerPoint, its steps, and the deck's markup and script.

import { neuralNetRuntime } from './neuralNetRuntime'

let rt = null
export const NN_RT = () => rt || (rt = neuralNetRuntime())

export const NEURALNET_FIELDS = ['spec', 'title', 'view', 'flow', 'fold', 'shapes', 'open', 'zoom', 'explore', 'theme', 'steps', 'stepStart']

export const NEURALNET_TEMPLATES = (() => {
  const R = NN_RT()
  return R.TEMPLATES.map(t => ({ key: t.key, name: t.name, cls: t.cls }))
})()

const fieldsOf = m => Object.fromEntries(NEURALNET_FIELDS.filter(k => m[k] !== undefined).map(k => [k, m[k]]))

// The element's settings, checked, as its editor and the server keep them
export function neuralNetModel(el = {}) { return fieldsOf(NN_RT().clean(el)) }
export function neuralNetFromTemplate(key, { dark = true } = {}) { return fieldsOf(NN_RT().fromTemplate(key, dark)) }
export function defaultNeuralNet(dark = true) { return neuralNetFromTemplate('lenet', { dark }) }

// The parsed network: { M (nodes, groups, errors, total), G (what's drawn) }
export function neuralNetAnalysis(el) {
  const R = NN_RT(), m = R.clean(el)
  return R.context(m, m.open)
}
export function neuralNetProblems(el) { return neuralNetAnalysis(el).M.errors }
// Whether a path (zoom: 'Conv 5×5, 6 › Output › channel 3') leads somewhere in the network
export function neuralNetPathOk(el, path) {
  const R = NN_RT(), m = R.clean(el)
  return R.resolve(R.contextAll(m), path).ok
}

// A still drawing: at rest, or as at a step (opts.step), or standalone with a size
export function neuralNetSvg(el, opts = {}) { return NN_RT().still(el, opts) }
export function neuralNetBox(el) { return NN_RT().box(el) }

// PyTorch code for the network
export function neuralNetPytorch(el) {
  const R = NN_RT(), m = R.clean(el), { M } = R.context(m, m.open)
  if (M.errors.length) return '# Fix the problems in the spec first:\n' + M.errors.map(e => `#   line ${e.line}: ${e.msg}`).join('\n')
  const tpl = R.TEMPLATES.find(t => t.text === m.spec)
  const cls = tpl ? tpl.cls : (m.title || '').replace(/[^A-Za-z0-9]+(.)?/g, (_, c) => (c ? c.toUpperCase() : '')).replace(/^[^A-Za-z]+/, '') || 'Net'
  return R.NN.pytorch(M, cls.charAt(0).toUpperCase() + cls.slice(1))
}

// ---------- Steps

// The diagram's states, one a slide step after the first
export function neuralNetStepCount(el) { return Math.max(0, NN_RT().expand(NN_RT().clean(el)).length - 1) }
// The diagram's steps: [[slide step, diagram step]]
export function neuralNetSteps(el) {
  if (el?.type !== 'neuralnet') return []
  const n = neuralNetStepCount(el), start = NN_RT().clean(el).stepStart
  return Array.from({ length: n }, (_, i) => [start + i, i + 1]).filter(([s]) => s <= 1000)
}
export function neuralNetStepAt(el, slideStep) {
  let at = 0
  for (const [n, s] of neuralNetSteps(el)) if (n <= slideStep) at = s
  return at
}
export function neuralNetStepMarkers(slide) {
  let html = ''
  for (const el of slide?.elements || []) {
    const id = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
    for (const [n, s] of neuralNetSteps(el)) html += `<span class="fragment" data-fragment-index="${n}" data-nn-step="${id}" data-nn-step-at="${s}" aria-hidden="true" style="position:absolute;"></span>`
  }
  return html
}
export function hasNeuralNet(presentation) {
  return (presentation?.slides || []).some(s => (s.elements || []).some(el => el.type === 'neuralnet'))
}

// ---------- Decks

const escAttr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// The element in a deck: drawn still as the slide opens, which the deck's
// script makes live (cards on hover, clicks that zoom in, its steps)
export function neuralNetDeckHtml(el) {
  const id = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
  const m = neuralNetModel(el), aspect = el.width > 0 && el.height > 0 ? Math.round(el.width / el.height * 100) / 100 : undefined
  return { id, attrs: ` data-nn="${id}" data-nn-config="${escAttr(JSON.stringify({ ...m, aspect }))}"`, svg: neuralNetSvg(m, { step: 0, aspect }) }
}

// In a deck with neural networks: the engine, once, which makes each one live
let deckScript = null
export function neuralNetDeckScript() {
  if (!deckScript) deckScript = `
    (function() {
      var R = (${neuralNetRuntime.toString()})();
      var items = [];
      document.querySelectorAll('[data-nn]').forEach(function(el) {
        // Not the overview's pictures of slides
        if (el.closest('[inert]')) return;
        var cfg;
        try { cfg = JSON.parse(el.getAttribute('data-nn-config')); } catch (e) { return; }
        items.push({ el: el, id: el.getAttribute('data-nn'), at: -1, api: R.attach(el, cfg, { step: 0 }) });
      });
      function stepOf(item) {
        var slide = item.el.closest('section'), n = 0;
        if (!slide) return 0;
        slide.querySelectorAll('.fragment[data-nn-step]').forEach(function(m) {
          if (m.getAttribute('data-nn-step') === item.id && m.classList.contains('visible')) n = Math.max(n, +m.getAttribute('data-nn-step-at') || 0);
        });
        return n;
      }
      function sync(ev) {
        var forward = !!ev && ev.type === 'fragmentshown';
        items.forEach(function(item) {
          var n = stepOf(item);
          if (n !== item.at) { item.api.setStep(n, forward); item.at = n; }
        });
      }
      ['ready', 'fragmentshown', 'fragmenthidden'].forEach(function(name) { Reveal.on(name, sync); });
      // On another slide, a place clicked to is let go
      Reveal.on('slidechanged', function() {
        items.forEach(function(item) { if (item.api.touched()) item.at = -1; });
        sync();
      });
      sync();
    })();
`
  return deckScript
}
