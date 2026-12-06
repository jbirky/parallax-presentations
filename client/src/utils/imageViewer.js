// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The image viewer element: a picture to zoom into, or two to compare under a
// slider, by fading between them or side by side, zoomed together. Views
// saved in its editor are flown to at the slide's steps, each with a caption.
//
// A view is { x, y, zoom, split }: the point of the first picture at the
// middle (fractions of its width and height), how far in (1 shows it whole),
// and where the slider is or how far the fade has gone (0 to 1). The second
// picture is drawn in the first one's frame, moved by `align`.
//
// Museums' and libraries' IIIF pictures (https://iiif.io) come in tiles as
// they're zoomed into, over a smaller copy in src. The canvas, thumbnails,
// PDF pages and the server's pages are viewerMarkup alone; decks and the
// editor add imageViewerRuntime's dragging and zooming to the same markup.

export const VIEWER_MODES = [['zoom', 'Zoom'], ['slider', 'Slider'], ['fade', 'Fade'], ['side', 'Side by side']]
export const VIEWER_FIELDS = ['mode', 'direction', 'src', 'alt', 'label', 'naturalW', 'naturalH', 'tiles', 'src2', 'alt2', 'label2', 'naturalW2', 'naturalH2', 'tiles2',
  'align', 'start', 'views', 'stepStart', 'maxZoom', 'controls', 'minimap', 'background']
export const MAX_VIEWS = 40
const ZOOM_LIMIT = 400

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
const numberIn = (v, min, max, otherwise) => (v !== null && v !== '' && Number.isFinite(Number(v)) ? Math.min(max, Math.max(min, Number(v))) : otherwise)
const roundTo5 = v => Math.round(v * 1e5) / 1e5
const textUpTo = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '')
// Whole: a picture can be a data: address, megabytes long
const pictureIn = v => (typeof v === 'string' ? v : '')
const COLOR = /^(transparent|#[0-9a-f]{3,8}|rgba?\([0-9.,%\s/]+\))$/i

function cleanView(v, split) {
  return {
    x: roundTo5(numberIn(v?.x, 0, 1, 0.5)), y: roundTo5(numberIn(v?.y, 0, 1, 0.5)),
    zoom: roundTo5(numberIn(v?.zoom, 1, ZOOM_LIMIT, 1)), split: roundTo5(numberIn(v?.split, 0, 1, split)),
  }
}

function cleanTiles(t) {
  if (!t || typeof t !== 'object' || typeof t.base !== 'string' || !/^https:\/\/[^\s"'<>]+$/i.test(t.base)) return null
  const size = v => Math.round(numberIn(v, 1, 1e7, 0))
  const out = { base: t.base.slice(0, 2000), version: t.version === 3 ? 3 : 2, w: size(t.w), h: size(t.h), tw: size(t.tw), th: size(t.th) }
  out.factors = (Array.isArray(t.factors) ? t.factors : []).map(Number).filter(f => Number.isInteger(f) && f >= 1 && f <= 65536).sort((a, b) => a - b).slice(0, 20)
  // Tiles too small would ask the museum for thousands at once
  return out.w && out.h && out.tw >= 64 && out.th >= 64 && out.factors.length ? out : null
}

// An element's settings, checked field by field, as the editor and the server
// keep them
export function viewerModel(el = {}) {
  const src2 = pictureIn(el.src2)
  const mode = VIEWER_MODES.some(([id]) => id === el.mode) ? el.mode : 'zoom'
  const split = mode === 'fade' ? 0 : 0.5
  return {
    mode, direction: el.direction === 'vertical' ? 'vertical' : 'horizontal',
    src: pictureIn(el.src), alt: textUpTo(el.alt, 1000), label: textUpTo(el.label, 120),
    naturalW: numberIn(el.naturalW, 1, 1e7, null), naturalH: numberIn(el.naturalH, 1, 1e7, null), tiles: cleanTiles(el.tiles),
    src2, alt2: textUpTo(el.alt2, 1000), label2: textUpTo(el.label2, 120),
    naturalW2: numberIn(el.naturalW2, 1, 1e7, null), naturalH2: numberIn(el.naturalH2, 1, 1e7, null), tiles2: cleanTiles(el.tiles2),
    align: { x: roundTo5(numberIn(el.align?.x, -1, 1, 0)), y: roundTo5(numberIn(el.align?.y, -1, 1, 0)), scale: roundTo5(numberIn(el.align?.scale, 0.1, 10, 1)) },
    start: cleanView(el.start, split),
    views: (Array.isArray(el.views) ? el.views : []).slice(0, MAX_VIEWS).map(v => ({ ...cleanView(v, split), caption: textUpTo(v?.caption, 400) })),
    stepStart: Math.round(numberIn(el.stepStart, 1, 1000, 1)),
    maxZoom: numberIn(el.maxZoom, 1, ZOOM_LIMIT, null),
    controls: el.controls !== false, minimap: el.minimap !== false,
    background: COLOR.test(el.background || '') ? el.background : 'transparent',
  }
}

// The mode it's drawn in: a comparison still missing its second picture zooms
export const viewerMode = m => (m.mode !== 'zoom' && !m.src2 ? 'zoom' : m.mode)

// The size it's inserted at, before fitting the slide: the first picture's
// shape, twice over for two side by side
export function viewerBox(el) {
  const m = viewerModel(el)
  const ratio = Math.min(6, Math.max(1 / 6, m.naturalW && m.naturalH ? m.naturalW / m.naturalH : 4 / 3))
  const side = viewerMode(m) === 'side'
  const w = 900 * (side && m.direction === 'horizontal' ? 2 : 1)
  return { w, h: 900 / ratio * (side && m.direction === 'vertical' ? 2 : 1) }
}

// ---------- Steps: the element's kth step is its view k

export function viewerSteps(el) {
  if (el?.type !== 'imageviewer') return []
  const m = viewerModel(el)
  return m.views.map((_, i) => [m.stepStart + i, i + 1]).filter(([n]) => n <= 1000)
}
export function viewerStepAt(el, slideStep) {
  let at = 0
  for (const [n, s] of viewerSteps(el)) if (n <= slideStep) at = s
  return at
}
const cleanId = el => String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
export function viewerStepMarkers(slide) {
  let html = ''
  for (const el of slide?.elements || []) {
    for (const [n, s] of viewerSteps(el)) html += `<span class="fragment" data-fragment-index="${n}" data-iv-step="${cleanId(el)}" data-iv-step-at="${s}" aria-hidden="true" style="position:absolute;"></span>`
  }
  return html
}
export function hasViewers(presentation) {
  return (presentation?.slides || []).some(s => (s.elements || []).some(el => el.type === 'imageviewer'))
}

// ---------- The runtime, written into deck pages too, so it uses nothing from
// outside itself

/* eslint-disable no-var */
export function imageViewerRuntime() {
  var GAP = 6
  // The picture's box in its pane, in the pane's pixels, for a view: never
  // dragged away from the pane's edges, and centered where it's the smaller
  function place(m, mode, view, W, H) {
    var across = mode === 'side' && m.direction !== 'vertical', down = mode === 'side' && m.direction === 'vertical'
    var pw = across ? (W - GAP) / 2 : W, ph = down ? (H - GAP) / 2 : H
    var ratio = m.naturalW && m.naturalH ? m.naturalW / m.naturalH : pw / ph
    var fw = Math.min(pw, ph * ratio), w = fw * view.zoom, h = fw / ratio * view.zoom
    function along(p, size, room) { return size <= room + 0.01 ? (room - size) / 2 : Math.min(0, Math.max(room - size, room / 2 - p * size)) }
    return { pw: pw, ph: ph, w: w, h: h, left: along(view.x, w, pw), top: along(view.y, h, ph) }
  }
  // The view with its middle where place() puts it
  function settle(m, mode, view, W, H) {
    var b = place(m, mode, view, W, H)
    return { x: (b.pw / 2 - b.left) / b.w, y: (b.ph / 2 - b.top) / b.h, zoom: view.zoom, split: view.split }
  }
  // Between two views: the zoom by equal ratios, and the middle so that the
  // point they share stays where it is on the screen
  function between(a, b, t) {
    var zoom = a.zoom * Math.pow(b.zoom / a.zoom, t)
    var s = Math.abs(b.zoom / a.zoom - 1) < 0.001 ? t : (1 / zoom - 1 / a.zoom) / (1 / b.zoom - 1 / a.zoom)
    return { x: a.x + (b.x - a.x) * s, y: a.y + (b.y - a.y) * s, zoom: zoom, split: a.split + (b.split - a.split) * t }
  }
  function limit(m, W) { return m.maxZoom || Math.min(400, Math.max(8, 2 * (m.naturalW || 0) / Math.max(1, W))) }

  // The IIIF tiles that cover what's shown: { key, url, x, y, w, h }, the box
  // in fractions of the picture. px is how many device pixels wide it's drawn
  function tilesFor(t, b, px) {
    var s = t.factors[0], i
    for (i = 0; i < t.factors.length; i++) if (t.factors[i] <= Math.max(1, t.w / px)) s = t.factors[i]
    var tw = t.tw * s, th = t.th * s, out = []
    var x0 = Math.max(0, -b.left / b.w), x1 = Math.min(1, (b.pw - b.left) / b.w)
    var y0 = Math.max(0, -b.top / b.h), y1 = Math.min(1, (b.ph - b.top) / b.h)
    for (var r = Math.floor(y0 * t.h / th); r * th < y1 * t.h && r * th < t.h; r++) {
      for (var c = Math.floor(x0 * t.w / tw); c * tw < x1 * t.w && c * tw < t.w; c++) {
        var x = c * tw, y = r * th, w = Math.min(tw, t.w - x), h = Math.min(th, t.h - y)
        var ow = Math.ceil(w / s), oh = Math.ceil(h / s)
        var region = w === t.w && h === t.h ? 'full' : [x, y, w, h].join(',')
        var size = t.version === 3 ? ow + ',' + oh : ow + ','
        if (region === 'full' && s === 1) size = t.version === 3 ? 'max' : 'full'
        out.push({ key: s + '/' + c + '/' + r, url: t.base + '/' + region + '/' + size + '/0/default.jpg', x: x / t.w, y: y / t.h, w: w / t.w, h: h / t.h })
        if (out.length >= 200) return out
      }
    }
    return out
  }

  // Makes viewerMarkup's markup, in `root`, live. opts.onChange(view) hears
  // where it's looking; opts.box is its size before it's been laid out
  function attach(root, m, opts) {
    opts = opts || {}
    var mode = m.mode !== 'zoom' && !m.two ? 'zoom' : m.mode
    var q = function (name) { return root.querySelector('[data-iv-' + name + ']') }
    var panes = [q('pane="1"'), q('pane="2"')], layers = [q('layer="1"'), q('layer="2"')]
    var handle = q('handle'), caption = q('caption'), label = q('label="1"')
    var sources = [m.tiles, m.tiles2], shown = [{}, {}]
    var W = 0, H = 0, view = m.start, raf = 0, tileTimer = 0, dead = false, undo = []
    var sideways = m.direction !== 'vertical'
    function on(target, name, fn, options) {
      target.addEventListener(name, fn, options)
      undo.push(function () { target.removeEventListener(name, fn, options) })
    }
    function make(tag, css, parent) {
      var el = document.createElement(tag)
      el.style.cssText = css
      parent.appendChild(el)
      undo.push(function () { el.remove() })
      return el
    }

    // ---- Drawing
    var bar = null, range = null, map = null, mapBox = null
    function draw() {
      W = root.clientWidth; H = root.clientHeight
      if (!W || !H) return
      var b = place(m, mode, view, W, H)
      layers.forEach(function (layer) {
        if (!layer) return
        layer.style.left = b.left + 'px'; layer.style.top = b.top + 'px'
        layer.style.width = b.w + 'px'; layer.style.height = b.h + 'px'
      })
      var at = view.split * 100
      if (mode === 'slider') {
        panes[0].style.clipPath = sideways ? 'inset(0 ' + (100 - at) + '% 0 0)' : 'inset(0 0 ' + (100 - at) + '% 0)'
        panes[1].style.clipPath = sideways ? 'inset(0 0 0 ' + at + '%)' : 'inset(' + at + '% 0 0 0)'
        if (handle) handle.style[sideways ? 'left' : 'top'] = at + '%'
      } else if (mode === 'fade') {
        panes[1].style.opacity = view.split
        if (label) label.style.opacity = 1 - view.split
        if (range && +range.value !== view.split) range.value = view.split
      }
      if (map) {
        map.style.display = view.zoom > 1.05 ? 'block' : 'none'
        // Sized here: decks let no picture have a largest size
        var mw = Math.min(110, 84 * b.w / b.h)
        map.style.width = mw + 'px'; map.style.height = mw * b.h / b.w + 'px'
        mapBox.style.left = Math.max(0, -b.left / b.w) * 100 + '%'
        mapBox.style.top = Math.max(0, -b.top / b.h) * 100 + '%'
        mapBox.style.width = Math.min(1, b.pw / b.w) * 100 + '%'
        mapBox.style.height = Math.min(1, b.ph / b.h) * 100 + '%'
      }
      root.style.cursor = view.zoom > 1.001 ? 'grab' : mode === 'slider' ? (sideways ? 'ew-resize' : 'ns-resize') : ''
      // On a scrolling slide, a finger on a whole picture scrolls
      root.style.touchAction = scrolls && view.zoom <= 1.001 ? 'pan-x pan-y' : 'none'
      if (sources[0] || sources[1]) { clearTimeout(tileTimer); tileTimer = setTimeout(drawTiles, 120) }
    }
    function drawTiles() {
      if (dead || !root.clientWidth) return
      var b = place(m, mode, view, W, H)
      var scale = root.getBoundingClientRect().width / W * (window.devicePixelRatio || 1)
      sources.forEach(function (t, i) {
        if (!t || !layers[i]) return
        var want = {}, old = shown[i], waiting = 0, into = layers[i].querySelector('[data-iv-fit]')
        // The sharper ones are in: those from before go
        function clear() {
          if (waiting || dead || shown[i] !== want) return
          into.querySelectorAll('[data-iv-tile]').forEach(function (img) { if (want[img.getAttribute('data-iv-tile')] !== img) img.remove() })
        }
        var f = i ? m.fit2 : { x: 0, y: 0, w: 1, h: 1 }
        var box = { pw: b.pw, ph: b.ph, left: b.left + f.x * b.w, top: b.top + f.y * b.h, w: f.w * b.w, h: f.h * b.h }
        // Where the copy in src is sharp enough, it's left to it
        var list = box.w * scale > (layers[i].querySelector('img').naturalWidth || 0) ? tilesFor(t, box, box.w * scale) : []
        list.forEach(function (tile) {
          if (old[tile.key]) { want[tile.key] = old[tile.key]; return }
          var img = document.createElement('img')
          img.alt = ''; img.draggable = false; img.setAttribute('data-iv-tile', tile.key)
          img.style.cssText = 'position:absolute;margin:0;max-width:none;max-height:none;border:0;box-shadow:none;background:none;opacity:0;pointer-events:none;left:' + tile.x * 100 + '%;top:' + tile.y * 100 + '%;width:' + tile.w * 100 + '%;height:' + tile.h * 100 + '%'
          waiting++
          img.onload = function () { img.style.opacity = 1; waiting--; clear() }
          img.onerror = function () { waiting--; clear() }
          img.src = tile.url
          into.appendChild(img)
          want[tile.key] = img
        })
        shown[i] = want
        clear()
      })
    }
    function look(next, quiet) {
      view = W && H ? settle(m, mode, next, W, H) : next
      draw()
      if (opts.onChange && !quiet) opts.onChange(view)
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0 }
    function go(next, animate) {
      stop()
      var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!animate || still || !root.clientWidth) { look(next); return }
      W = root.clientWidth; H = root.clientHeight
      var from = view, to = settle(m, mode, next, W, H), t0 = 0
      var far = Math.abs(Math.log(to.zoom / from.zoom)) + Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)) * Math.min(from.zoom, to.zoom)
      var ms = opts.duration || Math.min(2200, 700 + 350 * far)
      function frame(now) {
        if (dead) return
        if (!t0) t0 = now
        var t = Math.min(1, (now - t0) / ms), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2
        look(between(from, to, e))
        raf = t < 1 ? requestAnimationFrame(frame) : 0
      }
      raf = requestAnimationFrame(frame)
    }

    // ---- The hand: positions are in the element's own pixels, whatever the
    // deck scales it to
    var scrolls = !!root.closest('.slide-scroller')
    function point(e) {
      var r = root.getBoundingClientRect()
      return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }
    }
    // A point in its pane: side by side, the second pane's too
    function inPane(p, b) {
      return { x: mode === 'side' && sideways && p.x > b.pw + GAP / 2 ? p.x - b.pw - GAP : p.x, y: mode === 'side' && !sideways && p.y > b.ph + GAP / 2 ? p.y - b.ph - GAP : p.y }
    }
    // Zooms by k, keeping what's under p where it is
    function zoomAt(p, k) {
      stop()
      var b = place(m, mode, view, W, H), c = inPane(p, b)
      var zoom = Math.min(Math.max(limit(m, W), view.zoom), Math.max(1, view.zoom * k))
      k = zoom / view.zoom
      look({ x: (b.pw / 2 - c.x + (c.x - b.left) * k) / (b.w * k), y: (b.ph / 2 - c.y + (c.y - b.top) * k) / (b.h * k), zoom: zoom, split: view.split })
    }
    function splitAt(p) {
      stop()
      look({ x: view.x, y: view.y, zoom: view.zoom, split: Math.min(1, Math.max(0, sideways ? p.x / W : p.y / H)) })
    }
    var fingers = {}, sliding = false
    on(root, 'pointerdown', function (e) {
      if (e.button || (e.target.closest && e.target.closest('[data-iv-ui]'))) return
      if (!W) draw()
      stop()
      sliding = mode === 'slider' && ((e.target.closest && !!e.target.closest('[data-iv-handle]')) || view.zoom <= 1.001)
      fingers[e.pointerId] = point(e)
      if (!scrolls || view.zoom > 1.001 || sliding) { try { root.setPointerCapture(e.pointerId) } catch (err) { /* gone already */ } }
      if (sliding && Object.keys(fingers).length === 1) splitAt(point(e))
      if (e.pointerType === 'mouse') e.preventDefault()
    })
    on(root, 'pointermove', function (e) {
      var was = fingers[e.pointerId]
      if (!was) return
      var now = point(e), ids = Object.keys(fingers)
      if (ids.length === 2) {
        var other = fingers[ids[0] === String(e.pointerId) ? ids[1] : ids[0]]
        var d0 = Math.hypot(was.x - other.x, was.y - other.y), d1 = Math.hypot(now.x - other.x, now.y - other.y)
        if (d0 > 4) zoomAt({ x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 }, d1 / d0)
      } else if (sliding) splitAt(now)
      else if (view.zoom > 1.001) {
        var b = place(m, mode, view, W, H)
        look({ x: view.x - (now.x - was.x) / b.w, y: view.y - (now.y - was.y) / b.h, zoom: view.zoom, split: view.split })
      }
      fingers[e.pointerId] = now
    })
    function lift(e) { delete fingers[e.pointerId]; if (!Object.keys(fingers).length) sliding = false }
    on(root, 'pointerup', lift)
    on(root, 'pointercancel', lift)
    on(root, 'lostpointercapture', lift)
    on(root, 'dblclick', function (e) {
      if (e.target.closest && e.target.closest('[data-iv-ui], [data-iv-handle]')) return
      e.preventDefault()
      zoomAt(point(e), 2)
    })
    // On a scrolling slide the wheel scrolls; with Ctrl, as a trackpad's pinch
    // sends it, it zooms there too
    on(root, 'wheel', function (e) {
      if (scrolls && !e.ctrlKey) return
      e.preventDefault(); e.stopPropagation()
      if (!W) draw()
      var dy = e.deltaY * (e.deltaMode === 1 ? 16 : 1)
      zoomAt(point(e), Math.exp(-Math.max(-60, Math.min(60, dy)) * (e.ctrlKey ? 0.01 : 0.004)))
    }, { passive: false })

    // ---- Buttons. None keeps the keyboard, which changes slides
    var ui = 'position:absolute;z-index:4;'
    if (m.controls) {
      bar = make('div', ui + 'right:8px;bottom:8px;display:flex;gap:4px', root)
      bar.setAttribute('data-iv-ui', '')
      var said = m.words || {}
      var buttons = [['+', said.zoomIn || 'Zoom in', function () { zoomAt({ x: W / (mode === 'side' && sideways ? 4 : 2), y: H / (mode === 'side' && !sideways ? 4 : 2) }, 1.6) }],
        [String.fromCharCode(8722), said.zoomOut || 'Zoom out', function () { zoomAt({ x: W / (mode === 'side' && sideways ? 4 : 2), y: H / (mode === 'side' && !sideways ? 4 : 2) }, 1 / 1.6) }],
        [String.fromCharCode(8634), said.showWhole || 'Show the whole picture', function () { go({ x: 0.5, y: 0.5, zoom: 1, split: view.split }, true) }]]
      buttons.forEach(function (d) {
        var button = make('button', 'all:unset;box-sizing:border-box;width:28px;height:28px;border-radius:6px;background:rgba(0,0,0,0.62);color:#fff;font:600 17px/28px system-ui,sans-serif;text-align:center;cursor:pointer;user-select:none', bar)
        button.type = 'button'; button.tabIndex = -1; button.textContent = d[0]; button.title = d[1]
        button.setAttribute('aria-label', d[1])
        on(button, 'click', function (e) { e.stopPropagation(); if (!W) draw(); d[2](); button.blur() })
      })
    }
    if (mode === 'fade') {
      var track = make('div', ui + 'left:50%;bottom:8px;width:34%;min-width:90px;transform:translateX(-50%);height:28px;display:flex;align-items:center;padding:0 10px;box-sizing:border-box;border-radius:14px;background:rgba(0,0,0,0.62)', root)
      track.setAttribute('data-iv-ui', '')
      range = make('input', 'width:100%;margin:0;cursor:pointer;accent-color:#fff', track)
      range.type = 'range'; range.min = 0; range.max = 1; range.step = 'any'; range.tabIndex = -1; range.value = view.split
      range.setAttribute('aria-label', (m.words || {}).fade || 'Fade between the pictures')
      on(range, 'input', function () { stop(); look({ x: view.x, y: view.y, zoom: view.zoom, split: +range.value }) })
      on(range, 'pointerup', function () { range.blur() })
      on(range, 'change', function () { range.blur() })
      if (caption) caption.style.bottom = '44px'
    }
    if (m.minimap && layers[0]) {
      map = make('div', ui + 'left:8px;bottom:8px;display:none;line-height:0;border:1px solid rgba(255,255,255,0.7);box-shadow:0 1px 6px rgba(0,0,0,0.5);background:#000;pointer-events:none;overflow:hidden', root)
      map.setAttribute('data-iv-map', '')
      var small = make('img', 'display:block;margin:0;border:0;width:100%;height:100%', map)
      small.alt = ''; small.src = layers[0].querySelector('img').src
      mapBox = make('div', 'position:absolute;box-sizing:border-box;border:2px solid #ffcc33', map)
    }

    // A picture whose size wasn't kept is measured as it loads
    var first = layers[0] && layers[0].querySelector('img')
    function measure() {
      if (!m.naturalW && first.naturalWidth) { m.naturalW = first.naturalWidth; m.naturalH = first.naturalHeight }
      look(view, true)
    }
    if (first) { if (first.complete) setTimeout(function () { if (!dead) measure() }, 0); else on(first, 'load', measure) }
    var seen = window.ResizeObserver ? new ResizeObserver(function () { draw() }) : null
    if (seen) seen.observe(root)
    draw()
    return {
      go: go,
      view: function () { return view },
      caption: function (text) {
        if (!caption) return
        caption.firstChild.textContent = text || ''
        caption.style.display = text ? 'block' : 'none'
      },
      destroy: function () {
        dead = true
        stop(); clearTimeout(tileTimer)
        if (seen) seen.disconnect()
        root.querySelectorAll('[data-iv-tile]').forEach(function (img) { img.remove() })
        undo.forEach(function (f) { f() })
      },
    }
  }
  return { GAP: GAP, place: place, settle: settle, between: between, limit: limit, tilesFor: tilesFor, attach: attach }
}
/* eslint-enable no-var */

export const IV = imageViewerRuntime()

// What the runtime needs of a model: not the pictures' addresses, which the
// markup has, so an offline copy of a deck holds each picture once
export function viewerConfig(m) {
  const { mode, direction, naturalW, naturalH, tiles, tiles2, start, views, maxZoom, controls, minimap, src2 } = m
  return { mode, direction, naturalW, naturalH, tiles, tiles2, fit2: secondFit(m), start, views, maxZoom, controls, minimap, two: !!src2 }
}

// Where the second picture is in the first one's frame, in fractions of it:
// as large as fits, then scaled about the middle and moved by `align`
function secondFit(m) {
  const { x, y, scale } = m.align
  const r1 = m.naturalW && m.naturalH ? m.naturalW / m.naturalH : 0, r2 = m.naturalW2 && m.naturalH2 ? m.naturalW2 / m.naturalH2 : 0
  const k = r1 && r2 ? r2 / r1 : 1
  const w = Math.min(1, k) * scale, h = Math.min(1, 1 / k) * scale
  return { x: roundTo5((1 - w) / 2 + x), y: roundTo5((1 - h) / 2 + y), w: roundTo5(w), h: roundTo5(h) }
}

// ---------- The markup: everything, drawn at a step (0 its start, k its view
// k). srcOf makes a picture's address one the page can use
const NO_STYLE = 'margin:0;padding:0;border:0;box-shadow:none;background:none;max-width:none;max-height:none;'
const TAG = 'position:absolute;box-sizing:border-box;background:rgba(0,0,0,0.62);color:#fff;border-radius:5px;line-height:1.3;text-align:left;'

export function viewerMarkup(el, { step = 0, view = null, srcOf = esc } = {}) {
  const m = viewerModel(el)
  const W = Number(el.width) || 640, H = Number(el.height) || 400
  const mode = viewerMode(m)
  const frame = `position:absolute;inset:0;overflow:hidden;background:${m.background};user-select:none;-webkit-user-select:none;`
  if (!m.src) {
    return `<div style="${frame}display:flex;align-items:center;justify-content:center;border:1px dashed rgba(128,128,128,0.7);box-sizing:border-box;color:rgb(128,128,128);font:15px/1.4 system-ui,sans-serif;">No picture yet</div>`
  }
  const v = view || (step > 0 && m.views[Math.min(step, m.views.length) - 1]) || m.start
  const b = IV.place(m, mode, v, W, H)
  const pct = (a, of) => `${roundTo5(a / of * 100)}%`
  const layerBox = `position:absolute;left:${pct(b.left, b.pw)};top:${pct(b.top, b.ph)};width:${pct(b.w, b.pw)};height:${pct(b.h, b.ph)};`
  const across = m.direction === 'horizontal'
  const at = roundTo5(v.split * 100)
  const pane = (n) => {
    let box = 'inset:0;'
    if (mode === 'side') box = across ? `top:0;bottom:0;width:calc(50% - ${IV.GAP / 2}px);${n === 1 ? 'left' : 'right'}:0;` : `left:0;right:0;height:calc(50% - ${IV.GAP / 2}px);${n === 1 ? 'top' : 'bottom'}:0;`
    else if (mode === 'slider') box += `clip-path:${across ? (n === 1 ? `inset(0 ${roundTo5(100 - at)}% 0 0)` : `inset(0 0 0 ${at}%)`) : (n === 1 ? `inset(0 0 ${roundTo5(100 - at)}% 0)` : `inset(${at}% 0 0 0)`)};`
    else if (mode === 'fade' && n === 2) box += `opacity:${roundTo5(v.split)};`
    const f = n === 2 ? secondFit(m) : { x: 0, y: 0, w: 1, h: 1 }
    const img = `<img src="${srcOf(n === 1 ? m.src : m.src2)}" alt="${esc(n === 1 ? m.alt : m.alt2)}" draggable="false" style="${NO_STYLE}display:block;position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;pointer-events:none;">`
    const inner = `<div data-iv-layer="${n}" style="${layerBox}"><div data-iv-fit style="position:absolute;left:${pct(f.x, 1)};top:${pct(f.y, 1)};width:${pct(f.w, 1)};height:${pct(f.h, 1)};">${img}</div></div>`
    const text = n === 1 ? m.label : m.label2
    const corner = mode === 'slider' && n === 2 && !across ? 'left:8px;bottom:8px;' : n === 2 && mode !== 'side' ? 'right:8px;top:8px;' : 'left:8px;top:8px;'
    const tag = text ? `<div data-iv-label="${n}" style="${TAG}${corner}padding:3px 8px;max-width:46%;font-size:14px;font-weight:600;pointer-events:none;${n === 1 && mode === 'fade' ? `opacity:${roundTo5(1 - v.split)};` : ''}">${esc(text)}</div>` : ''
    return `<div data-iv-pane="${n}" style="position:absolute;overflow:hidden;${box}">${inner}${tag}</div>`
  }
  const handle = mode !== 'slider' ? '' : `<div data-iv-handle style="position:absolute;z-index:3;touch-action:none;${across ? `left:${at}%;top:0;bottom:0;width:32px;margin-left:-16px;cursor:ew-resize;` : `top:${at}%;left:0;right:0;height:32px;margin-top:-16px;cursor:ns-resize;`}">`
    + `<div style="position:absolute;background:#fff;box-shadow:0 0 4px rgba(0,0,0,0.6);${across ? 'left:15px;width:2px;top:0;bottom:0;' : 'top:15px;height:2px;left:0;right:0;'}"></div>`
    + `<svg viewBox="0 0 32 32" width="32" height="32" style="position:absolute;${across ? 'left:0;top:calc(50% - 16px);' : 'top:0;left:calc(50% - 16px);transform:rotate(90deg);'}"><circle cx="16" cy="16" r="14" fill="#fff" stroke="rgba(0,0,0,0.35)"/><path d="M13 10 L7 16 L13 22 M19 10 L25 16 L19 22" fill="none" stroke="#222" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`
  const said = v.caption || ''
  const caption = m.views.some(x => x.caption) ? `<div data-iv-caption style="position:absolute;z-index:3;left:50%;bottom:10px;transform:translateX(-50%);width:max-content;max-width:68%;pointer-events:none;display:${said ? 'block' : 'none'};"><div style="${TAG}position:relative;padding:6px 12px;font-size:17px;">${esc(said)}</div></div>` : ''
  return `<div data-iv-root style="${frame}">${pane(1)}${mode === 'zoom' ? '' : pane(2)}${handle}${caption}</div>`
}

// In a deck: the markup, with what the script needs to make it live
// words: its controls' labels in the viewer's language ({ zoomIn, zoomOut,
// showWhole, fade }), carried in its config
export function viewerDeckAttrs(el, words = null) {
  const config = viewerConfig(viewerModel(el))
  if (words) config.words = words
  // data-prevent-swipe: a finger on it moves the picture, not the slides
  return ` data-iv="${cleanId(el)}" data-iv-config="${esc(JSON.stringify(config))}" data-prevent-swipe`
}

let deckScript = null
export function viewerDeckScript() {
  if (!deckScript) deckScript = `
    (function() {
      var IV = (${imageViewerRuntime.toString()})();
      var items = [];
      document.querySelectorAll('[data-iv]').forEach(function(el) {
        var root = el.querySelector('[data-iv-root]'), cfg;
        if (!root || el.closest('[inert]')) return;
        try { cfg = JSON.parse(el.getAttribute('data-iv-config')); } catch (e) { return; }
        items.push({ el: el, id: el.getAttribute('data-iv'), cfg: cfg, at: 0, api: IV.attach(root, cfg) });
      });
      function stepOf(item) {
        var slide = item.el.closest('section'), n = 0;
        if (!slide) return 0;
        slide.querySelectorAll('.fragment[data-iv-step]').forEach(function(m) {
          if (m.getAttribute('data-iv-step') === item.id && m.classList.contains('visible')) n = Math.max(n, +m.getAttribute('data-iv-step-at') || 0);
        });
        return n;
      }
      // Goes to each one's view for its slide's step; all: also those that
      // are there already, but may have been moved by hand
      function sync(animate, all) {
        items.forEach(function(item) {
          var n = stepOf(item);
          if (n === item.at && !all) return;
          item.at = n;
          var view = n ? item.cfg.views[n - 1] : item.cfg.start;
          if (!view) return;
          item.api.caption(view.caption);
          item.api.go(view, animate);
        });
      }
      Reveal.on('ready', function() { sync(false, true); });
      Reveal.on('fragmentshown', function() { sync(true); });
      Reveal.on('fragmenthidden', function() { sync(true); });
      Reveal.on('slidechanged', function() { sync(false, true); });
    })();
`
  return deckScript
}

// ---------- IIIF: museums' and libraries' pictures, in tiles

// An image service's address from what was pasted (its info.json, the service
// itself, or a picture from it), or null when it doesn't look like one
export function iiifBase(text) {
  const url = String(text || '').trim()
  if (!/^https:\/\//i.test(url)) return null
  if (/\/info\.json(\?.*)?$/i.test(url)) return url.replace(/\/info\.json(\?.*)?$/i, '')
  const request = url.match(/^(.+)\/(full|square|(?:pct:)?[\d.]+,[\d.]+,[\d.]+,[\d.]+)\/(\^?(?:max|full|pct:[\d.]+|!?\d*,\d*))\/!?[\d.]+\/(?:default|native|color|gray|bitonal)\.\w+$/i)
  return request ? request[1] : null
}

// What the element keeps of a service's info.json: { src, naturalW, naturalH,
// tiles }, src being a copy of the whole picture up to about 1600 px wide
export function iiifPicture(info, base) {
  const w = Number(info?.width), h = Number(info?.height)
  if (!(w > 0 && h > 0)) throw new Error('That address has no IIIF picture.')
  const context = [].concat(info['@context'] || []).join(' ')
  const version = /image\/3\//.test(context) || info.type === 'ImageService3' ? 3 : 2
  const id = String(info.id || info['@id'] || base).replace(/\/$/, '')
  // Some answer with an http: address for themselves, which a page can't load
  const at = /^https:\/\//i.test(id) ? id : base
  const tile = (Array.isArray(info.tiles) ? info.tiles : []).find(t => t?.width >= 64)
  let tw = tile?.width, th = tile ? tile.height || tile.width : null, factors = tile?.scaleFactors
  if (!tile) {
    tw = th = 1024
    factors = []
    for (let f = 1; f < 2 * Math.max(w, h) / 1024; f *= 2) factors.push(f)
  }
  const sizeOf = (sw, sh) => (version === 3 ? `${sw},${sh}` : `${sw},`)
  const listed = (Array.isArray(info.sizes) ? info.sizes : []).filter(s => s?.width >= 600 && s.width <= 3000).sort((a, b) => Math.abs(a.width - 1600) - Math.abs(b.width - 1600))[0]
  // Scaled to fit 1600 px either way, and the largest the service gives
  const k = Math.min(1, 1600 / Math.max(w, h), (Number(info.maxWidth) || w) / w, (Number(info.maxHeight || info.maxWidth) || h) / h)
  const size = listed ? sizeOf(listed.width, listed.height) : k === 1 ? (version === 3 ? 'max' : 'full') : sizeOf(Math.round(w * k), Math.round(h * k))
  return { src: `${at}/full/${size}/0/default.jpg`, naturalW: w, naturalH: h, tiles: cleanTiles({ base: at, version, w, h, tw, th, factors: factors?.length ? factors : [1] }) }
}

export async function loadIiif(base) {
  let info
  try {
    const answer = await fetch(`${base}/info.json`)
    if (!answer.ok) throw new Error(`HTTP ${answer.status}`)
    info = await answer.json()
  } catch (err) {
    throw new Error(`The IIIF picture couldn’t be read (${err.message}).`, { cause: err })
  }
  return iiifPicture(info, base)
}
