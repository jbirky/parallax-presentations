// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Diagrams' math labels in Safari (and every iPhone and iPad browser, all
// WebKit). The labels are KaTeX's HTML in an SVG's foreignObject, and WebKit
// paints the positioned parts of that HTML, which is most of KaTeX's, without
// the SVG's own transforms or opacity: away from the diagram and at the wrong
// size, though their DOM boxes are right (https://bugs.webkit.org/show_bug.cgi?id=23113).
// CSS transforms on the <svg> itself do reach them. So in WebKit an SVG's
// viewBox becomes the CSS transform that draws the same picture, kept up as
// it's resized or its viewBox changes. Other browsers are left alone.

// A page runs this from its source (svgLabelsScript), so it uses nothing else
export function svgLabelsRuntime(win) {
  var doc = win.document, ua = win.navigator.userAgent
  // Chrome, Edge and Electron say AppleWebKit too, but on iOS they're CriOS and EdgiOS
  if (!/AppleWebKit/.test(ua) || /Chrome|Chromium|Android/.test(ua) || !win.ResizeObserver || !win.MutationObserver) return
  var css = doc.createElement('style')
  // A step's opacity, which stops at the foreignObject (diagramCore's DIAGRAM_CSS)
  css.textContent = 'svg[data-view-box] foreignObject>div{transition:opacity .35s ease}'
    + 'svg[data-view-box] .pxfx-past foreignObject>div{opacity:.34}'
    + 'svg[data-view-box] .pxfx-new .pxfx-fade foreignObject>div,svg[data-view-box] .pxfx-new.pxfx-v foreignObject>div{animation:pxfx-fade .35s .45s ease-out both}'
    + 'svg[data-view-box] .pxfx-new .pxvn-in foreignObject>div{animation:pxfx-fade .45s ease-out both}'
    + '@media (prefers-reduced-motion:reduce){svg[data-view-box] foreignObject>div{animation:none!important;transition:none}}'
  doc.head.appendChild(css)

  function place(svg) {
    var now = svg.getAttribute('viewBox')
    var b = (now || svg.getAttribute('data-view-box') || '').trim().split(/[ ,]+/).map(Number)
    if (b.length !== 4 || !(b[2] > 0 && b[3] > 0) || svg.getAttribute('preserveAspectRatio') === 'none') return
    // Its size on the page before any transform; none while it's hidden
    var cs = win.getComputedStyle(svg), W = parseFloat(cs.width), H = parseFloat(cs.height)
    if (!(W > 0 && H > 0)) return
    var s = Math.min(W / b[2], H / b[3]), x = (W - b[2] * s) / 2 - b[0] * s, y = (H - b[3] * s) / 2 - b[1] * s
    // Drawn 1:1 from its corner already (a geometry figure): nothing to move
    if (now && !svg.hasAttribute('data-view-box') && Math.abs(s - 1) < 1e-4 && Math.abs(x) < 0.01 && Math.abs(y) < 0.01) return
    if (now) { svg.setAttribute('data-view-box', now); svg.removeAttribute('viewBox') }
    // What it clipped to its box, it still does
    if (cs.overflowX !== 'visible' || svg.style.clipPath) {
      var l = -x / s + 'px ', r = (W - x) / s + 'px ', t = -y / s + 'px', e = (H - y) / s + 'px'
      svg.style.clipPath = 'polygon(' + [l + t, r + t, r + e, l + e].join(',') + ')'
      svg.style.overflow = 'visible'
    }
    svg.style.transformOrigin = '0 0'
    svg.style.transform = 'matrix(' + [s, 0, 0, s, x, y].join(',') + ')'
  }

  // A group's own opacity (opacity=".6"), on the label inside, where a step's
  // dimming of the div around it multiplies with it
  function fade(f) {
    var o = 1, g = f.parentNode, label = f.firstElementChild && f.firstElementChild.firstElementChild
    for (; g && g.localName === 'g'; g = g.parentNode) if (g.hasAttribute('opacity')) o *= +g.getAttribute('opacity')
    if (label && o < 1) label.style.opacity = o
  }

  var sizes = new win.ResizeObserver(function (list) { list.forEach(function (r) { place(r.target) }) })
  var seen = new win.WeakSet()
  function find(root) {
    if (root.nodeType !== 1) return
    var all = Array.prototype.slice.call(root.querySelectorAll('foreignObject'))
    if (root.localName === 'foreignObject') all.push(root)
    all.forEach(function (f) {
      fade(f)
      var svg = f.ownerSVGElement
      if (!svg || seen.has(svg)) return
      seen.add(svg)
      place(svg)
      sizes.observe(svg)
    })
  }
  new win.MutationObserver(function (list) {
    list.forEach(function (m) {
      if (m.type === 'childList') m.addedNodes.forEach(find)
      else if (seen.has(m.target) && m.target.hasAttribute('viewBox')) place(m.target)
    })
  }).observe(doc.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['viewBox'] })
  find(doc.documentElement)
}

// The script for a page showing `html`, when that has any such labels
export const svgLabelsScript = html => (/<foreignObject/i.test(html) ? `\n    (${svgLabelsRuntime.toString()})(window);` : '')
