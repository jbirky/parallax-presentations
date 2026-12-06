/* The theme lab: a panel for trying the site's colors and fonts on the real
   pages. It sets the brand tokens (--px-*, client/src/index.css and
   server/services/site-pages.js) on <html>, so every surface built from them
   (landing page, dashboard, editor chrome, site pages) changes as you go.

   Open it with ?themelab in the URL; it stays open on later visits until
   "Close lab". Changes stay in this browser only (localStorage); "Copy CSS"
   gives the values to paste into the two files above. The loaders in
   client/index.html and site-pages.js never load it on the live site. */
(function () {
  if (window.__parallaxThemeLab) return
  window.__parallaxThemeLab = true

  var STATE_KEY = 'parallax-theme-lab'
  var PRESETS_KEY = 'parallax-theme-lab-presets'
  var root = document.documentElement

  var BRAND = [
    ['--px-ink', 'Ink'], ['--px-paper', 'Paper'], ['--px-white', 'White'],
    ['--px-red', 'Red (left eye)'], ['--px-blue', 'Blue (right eye)'],
    ['--px-blue-hover', 'Blue, hovered'], ['--px-blue-soft', 'Blue on ink'], ['--px-blue-deep', 'Blue on paper'],
    ['--px-tag', 'Label on ink'], ['--px-tag-deep', 'Label on paper'],
  ]
  var INK_STEPS = [
    ['--px-ink-1', 'Ink 1'], ['--px-ink-2', 'Ink 2 (panels)'], ['--px-ink-3', 'Ink 3 (cards)'],
    ['--px-ink-4', 'Ink 4 (hover)'], ['--px-ink-5', 'Ink 5 (active)'],
    ['--px-ink-line', 'Line'], ['--px-ink-line-2', 'Line, strong'],
    ['--px-ink-text', 'Text'], ['--px-ink-faint', 'Text, faint'],
  ]
  var PAPER_STEPS = [
    ['--px-paper-1', 'Paper 1 (panels)'], ['--px-paper-2', 'Paper 2 (alt band)'], ['--px-paper-3', 'Paper 3 (hover, lines)'],
    ['--px-paper-4', 'Paper 4 (active)'], ['--px-paper-line', 'Line'], ['--px-paper-line-2', 'Line, strong'],
    ['--px-paper-text', 'Text'], ['--px-paper-faint', 'Text, faint'],
  ]
  var FONTS = [
    ['--px-font-display', 'Display (headings)'], ['--px-font-body', 'Body (landing page)'],
    ['--px-font-ui', 'UI (dashboard, site pages)'], ['--px-font-mono', 'Mono'],
  ]
  var COLORS = BRAND.concat(INK_STEPS, PAPER_STEPS)
  var FONT_IDEAS = ['Computer Modern Serif', 'Computer Modern Sans', 'Computer Modern Bright', 'Computer Modern Concrete', 'Computer Modern Typewriter', 'Archivo', 'Inter', 'Roboto', 'JetBrains Mono', 'Space Grotesk', 'IBM Plex Sans', 'IBM Plex Mono', 'Manrope',
    'Figtree', 'Geist', 'Geist Mono', 'Bricolage Grotesque', 'Fraunces', 'Newsreader', 'Source Serif 4', 'Instrument Serif',
    'Instrument Sans', 'DM Sans', 'DM Mono', 'Public Sans', 'Libre Franklin', 'Work Sans', 'Sora', 'Outfit', 'Lexend',
    'Schibsted Grotesk', 'Hanken Grotesk', 'Onest', 'Unbounded', 'Syne', 'Big Shoulders Display', 'Barlow', 'Barlow Condensed',
    'Archivo Narrow', 'Saira', 'Rubik', 'Nunito Sans', 'Source Sans 3', 'Fira Sans', 'Fira Code', 'Space Mono', 'Martian Mono',
    'Red Hat Display', 'Red Hat Text', 'Red Hat Mono', 'EB Garamond', 'Cormorant Garamond', 'Playfair Display', 'Merriweather']

  // ── Colors ────────────────────────────────────────────────
  function hexToRgb(h) {
    h = String(h || '').trim().replace(/^#/, '')
    if (h.length === 3) h = h.replace(/./g, '$&$&')
    if (!/^[0-9a-f]{6}$/i.test(h)) return null
    return [0, 2, 4].map(function (i) { return parseInt(h.slice(i, i + 2), 16) })
  }
  function rgbToHex(c) {
    return '#' + c.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0') }).join('')
  }
  function mix(a, b, t) { return a.map(function (v, i) { return v + t * (b[i] - v) }) }
  function lum(c) {
    var l = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) })
    return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]
  }
  function contrast(a, b) {
    var x = lum(a), y = lum(b)
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
  }
  // A step as a point between two ends (t) plus what's left over (its tint),
  // fitted to the defaults, so moving the ends moves the step with them
  function fit(c, a, b) {
    var d = b.map(function (v, i) { return v - a[i] }), dd = d[0] * d[0] + d[1] * d[1] + d[2] * d[2]
    var t = dd ? ((c[0] - a[0]) * d[0] + (c[1] - a[1]) * d[1] + (c[2] - a[2]) * d[2]) / dd : 0
    var m = mix(a, b, t)
    return { t: t, rest: c.map(function (v, i) { return v - m[i] }) }
  }

  // ── State ─────────────────────────────────────────────────
  // The defaults are what the stylesheets say, read once they've loaded
  // (readDefaults), with the lab's own values taken off <html> for a moment
  var defaults = {}
  var ALL = COLORS.concat(FONTS).concat([['--px-stereo']])
  function readDefaults() {
    var mine = ALL.map(function (r) { var v = root.style.getPropertyValue(r[0]); root.style.removeProperty(r[0]); return v })
    var cs = getComputedStyle(root)
    ALL.forEach(function (r, i) {
      var v = cs.getPropertyValue(r[0]).trim()
      if (v) defaults[r[0]] = /^--px-font/.test(r[0]) ? v.replace(/^['"]|['"]$/g, '') : v
      if (mine[i]) root.style.setProperty(r[0], mine[i])
    })
    return '--px-ink' in defaults
  }
  var has = function (k) { return k in defaults }
  var fits = {}
  function fitSteps() {
    var ink = hexToRgb(defaults['--px-ink']), paper = hexToRgb(defaults['--px-paper']), white = hexToRgb(defaults['--px-white'] || '#ffffff')
    if (!ink || !paper) return
    INK_STEPS.forEach(function (r) { var c = hexToRgb(defaults[r[0]]); if (c) fits[r[0]] = { from: 'ink', to: 'paper', f: fit(c, ink, paper) } })
    PAPER_STEPS.forEach(function (r) { var c = hexToRgb(defaults[r[0]]); if (c) fits[r[0]] = { from: 'white', to: 'ink', f: fit(c, white, ink) } })
  }

  var saved = {}
  try { saved = JSON.parse(localStorage.getItem(STATE_KEY) || '{}') || {} } catch (e) {}
  var state = { values: saved.values || {}, derive: saved.derive !== false, side: saved.side || 'right', open: saved.open !== false }
  var loadedFonts = {}

  function value(k) { return k in state.values ? state.values[k] : defaults[k] }
  function save() { try { localStorage.setItem(STATE_KEY, JSON.stringify(state)) } catch (e) {} }
  function fontStack(name) { return /^[\w-]+$/.test(name) ? name : "'" + name.replace(/'/g, '') + "'" }
  function loadFont(name) {
    if (!name || loadedFonts[name]) return
    loadedFonts[name] = true
    var fam = encodeURIComponent(name).replace(/%20/g, '+')
    var link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = 'https://fonts.googleapis.com/css2?family=' + fam + ':wght@400;500;600;700;800&display=swap'
    link.onerror = function () { link.href = 'https://fonts.googleapis.com/css2?family=' + fam + '&display=swap'; link.onerror = null }
    document.head.appendChild(link)
  }
  function apply() {
    ALL.forEach(function (r) {
      var k = r[0]
      if (k in state.values) {
        var v = state.values[k]
        if (/^--px-font/.test(k)) { loadFont(v); v = fontStack(v) }
        root.style.setProperty(k, v)
      } else root.style.removeProperty(k)
    })
  }
  function derive() {
    if (!state.derive) return
    var ink = hexToRgb(value('--px-ink')), paper = hexToRgb(value('--px-paper')), white = hexToRgb(value('--px-white') || '#ffffff')
    if (!ink || !paper || !white) return
    var ends = { ink: ink, paper: paper, white: white }
    var moved = ['--px-ink', '--px-paper', '--px-white'].some(function (k) { return k in state.values })
    Object.keys(fits).forEach(function (k) {
      if (!moved) { delete state.values[k]; return }
      var s = fits[k], m = mix(ends[s.from], ends[s.to], s.f.t)
      state.values[k] = rgbToHex(m.map(function (v, i) { return v + s.f.rest[i] }))
    })
  }
  // quiet: while a picker or slider is being dragged, restyle the page but
  // leave the panel as it is (rebuilding it would close the picker)
  function set(k, v, quiet) {
    if (v === defaults[k] || v === '' || v == null) delete state.values[k]
    else state.values[k] = v
    if (/^--px-(ink|paper|white)$/.test(k)) derive()
    apply(); save()
    if (!quiet) refresh()
  }

  // ── Panel ─────────────────────────────────────────────────
  var host = document.createElement('div')
  host.id = 'parallax-theme-lab'
  host.style.cssText = 'position:fixed;z-index:2147483646;bottom:16px;' + state.side + ':16px'
  var shadow = host.attachShadow({ mode: 'open' })
  shadow.innerHTML = '<style>' + [
    ':host { all: initial; }',
    '* { box-sizing: border-box; }',
    '.box { width: 340px; max-height: calc(100vh - 32px); display: flex; flex-direction: column; font: 12.5px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif; color: #e8e8e4; background: #18181b; border: 1px solid #3a3a40; box-shadow: 0 12px 40px rgba(0,0,0,.45); }',
    '.head { display: flex; align-items: center; gap: 6px; padding: 8px 10px; border-bottom: 1px solid #3a3a40; }',
    '.head b { flex: 1; font-size: 13px; letter-spacing: .02em; }',
    'button { font: inherit; color: inherit; background: #2a2a30; border: 1px solid #44444b; padding: 4px 8px; cursor: pointer; }',
    'button:hover { background: #35353c; } button.on { background: #1e60ff; border-color: #1e60ff; color: #fff; }',
    '.body { overflow-y: auto; padding: 4px 10px 10px; }',
    'details { border-bottom: 1px solid #2c2c32; padding: 6px 0; } summary { cursor: pointer; font-weight: 600; padding: 2px 0; }',
    '.row { display: grid; grid-template-columns: 1fr 26px 78px 18px; align-items: center; gap: 6px; margin-top: 5px; }',
    '.row.font { grid-template-columns: 1fr 150px 18px; }',
    '.row label { color: #b6b6b1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.row.changed label { color: #fff; font-weight: 600; }',
    'input[type=color] { width: 26px; height: 22px; padding: 0; border: 1px solid #44444b; background: none; cursor: pointer; }',
    'input[type=text] { width: 100%; font: 12px ui-monospace, Menlo, monospace; color: #e8e8e4; background: #222227; border: 1px solid #44444b; padding: 3px 5px; }',
    '.x { width: 18px; height: 18px; padding: 0; line-height: 1; border: 0; background: none; color: #9a9a96; visibility: hidden; }',
    '.changed .x { visibility: visible; } .x:hover { color: #fff; background: none; }',
    '.bar { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; align-items: center; }',
    '.bar .grow { flex: 1; min-width: 0; }',
    'select { font: inherit; color: inherit; background: #222227; border: 1px solid #44444b; padding: 3px; max-width: 150px; }',
    '.note { color: #9a9a96; margin: 6px 0 0; }',
    '.ratios { display: grid; grid-template-columns: 1fr auto; gap: 2px 10px; margin-top: 6px; font-variant-numeric: tabular-nums; }',
    '.bad { color: #ff8a80; } .ok { color: #8bd49c; }',
    '.fab { width: 44px; height: 44px; padding: 0; border-radius: 50%; display: grid; place-items: center; background: #18181b; box-shadow: -3px 0 0 #ee2b2b, 3px 0 0 #1e60ff, 0 6px 20px rgba(0,0,0,.4); }',
    '.fab svg { width: 20px; height: 20px; }',
    'textarea { width: 100%; height: 120px; margin-top: 6px; font: 11px/1.4 ui-monospace, Menlo, monospace; color: #e8e8e4; background: #222227; border: 1px solid #44444b; }',
  ].join('\n') + '</style><div id="mount"></div>'
  var mount = shadow.getElementById('mount')

  function el(tag, attrs, kids) {
    var n = document.createElement(tag)
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'on') Object.keys(attrs.on).forEach(function (ev) { n.addEventListener(ev, attrs.on[ev]) })
      else if (k === 'text') n.textContent = attrs.text
      else n.setAttribute(k, attrs[k])
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c) })
    return n
  }

  function colorRow(r) {
    var k = r[0]
    if (!has(k)) return null
    var v = value(k), hex = hexToRgb(v) ? rgbToHex(hexToRgb(v)) : '#000000'
    var row = el('div', { class: 'row' + (k in state.values ? ' changed' : ''), title: k })
    row.appendChild(el('label', { text: r[1] }))
    row.appendChild(el('input', { type: 'color', value: hex, on: {
      input: function (e) { set(k, e.target.value, true); row.className = 'row changed'; text.value = e.target.value },
      change: function () { refresh() },
    } }))
    var text = el('input', { type: 'text', value: v, spellcheck: 'false', on: { change: function (e) { var c = hexToRgb(e.target.value); if (c) set(k, rgbToHex(c)); else e.target.value = value(k) } } })
    row.appendChild(text)
    row.appendChild(el('button', { class: 'x', title: 'Back to the default', text: '×', on: { click: function () { set(k, null) } } }))
    return row
  }
  // Whether a family can be drawn: a web font the page loaded, or one installed
  // here (its text measures differently from two fallbacks). Otherwise the
  // browser quietly uses the next font in the stack
  var fontFound = {}
  function checkFont(name) {
    if (name in fontFound) return
    fontFound[name] = null
    var q = '"' + name.replace(/"/g, '') + '"'
    var local = function () {
      var c = document.createElement('canvas').getContext('2d'), t = 'mmmmmmmmmlli1WQ@#'
      return ['monospace', 'serif'].some(function (f) { c.font = '40px ' + f; var w = c.measureText(t).width; c.font = '40px ' + q + ', ' + f; return c.measureText(t).width !== w })
    }
    var done = function (ok) { fontFound[name] = ok; refresh() }
    // Give the Google Fonts request a moment, then ask
    setTimeout(function () {
      document.fonts.load('400 40px ' + q).then(function (faces) { done(faces.length > 0 || local()) }, function () { done(local()) })
    }, 1200)
  }
  function fontRow(r) {
    var k = r[0]
    if (!has(k)) return null
    var row = el('div', { class: 'row font' + (k in state.values ? ' changed' : ''), title: k })
    row.appendChild(el('label', { text: r[1] }))
    row.appendChild(el('input', { type: 'text', value: value(k), list: 'ptl-fonts', spellcheck: 'false', on: { change: function (e) { set(k, e.target.value.trim().replace(/^['"]|['"]$/g, '')) } } }))
    row.appendChild(el('button', { class: 'x', title: 'Back to the default', text: '×', on: { click: function () { set(k, null) } } }))
    var name = value(k)
    checkFont(name)
    if (fontFound[name] === false) {
      var wrap = el('div', {}, [row, el('p', { class: 'note bad', style: 'margin:2px 0 0', text: '"' + name + '" isn\'t on Google Fonts, loaded by the page, or installed here: the next font in the stack shows instead.' })])
      return wrap
    }
    return row
  }
  function section(title, rows, open, extra) {
    rows = rows.filter(Boolean)
    if (!rows.length) return null
    var d = el('details', open ? { open: '' } : {}, [el('summary', { text: title })].concat(extra || [], rows))
    d.dataset.title = title
    return d
  }
  function ratios() {
    var g = function (k) { return hexToRgb(value(k)) }
    var pairs = [
      ['Paper on ink', '--px-paper', '--px-ink', 7], ['Text on ink', '--px-ink-text', '--px-ink', 4.5],
      ['Faint on ink', '--px-ink-faint', '--px-ink', 4.5], ['Blue (soft) on ink', '--px-blue-soft', '--px-ink', 4.5],
      ['Label on ink', '--px-tag', '--px-ink', 4.5], ['Ink on white', '--px-ink', '--px-white', 7],
      ['Text on white', '--px-paper-text', '--px-white', 4.5], ['Faint on white', '--px-paper-faint', '--px-white', 4.5],
      ['Blue (deep) on white', '--px-blue-deep', '--px-white', 4.5], ['Label on white', '--px-tag-deep', '--px-white', 4.5],
      ['Blue on ink (fills)', '--px-blue', '--px-ink', 3], ['Red on ink (fills)', '--px-red', '--px-ink', 3],
    ]
    var box = el('div', { class: 'ratios' })
    pairs.forEach(function (p) {
      var a = g(p[1]), b = g(p[2])
      if (!a || !b) return
      var c = contrast(a, b)
      box.appendChild(el('span', { text: p[0] }))
      box.appendChild(el('span', { class: c >= p[3] ? 'ok' : 'bad', text: c.toFixed(1) + ':1' + (c >= p[3] ? '' : '  < ' + p[3]) }))
    })
    return box
  }
  function css() {
    var keys = Object.keys(state.values)
    if (!keys.length) return '/* No changes from the defaults */'
    var line = function (k) {
      var v = state.values[k]
      return '  ' + k + ': ' + (/^--px-font/.test(k) ? fontStack(v) : v) + ';'
    }
    return '/* client/src/index.css :root and server/services/site-pages.js :root */\n:root {\n' + keys.sort().map(line).join('\n') + '\n}'
  }
  function presets() { try { return JSON.parse(localStorage.getItem(PRESETS_KEY) || '{}') || {} } catch (e) { return {} } }
  function savePresets(p) { try { localStorage.setItem(PRESETS_KEY, JSON.stringify(p)) } catch (e) {} }

  var openSections = { Brand: true, Fonts: true }
  function refresh() {
    shadow.querySelectorAll('details').forEach(function (d) { openSections[d.dataset.title] = d.open })
    var scroll = shadow.querySelector('.body') ? shadow.querySelector('.body').scrollTop : 0
    mount.textContent = ''
    if (!state.open) {
      mount.appendChild(el('button', { class: 'fab', title: 'Theme lab', 'aria-label': 'Open the theme lab', on: { click: function () { state.open = true; save(); refresh() } } },
        [svgIcon()]))
      return
    }
    var mode = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'
    var head = el('div', { class: 'head' }, [
      el('b', { text: 'Theme lab' }),
      el('button', { class: mode === 'dark' ? 'on' : '', text: 'Dark', title: 'Show the dark theme (this page only)', on: { click: function () { root.removeAttribute('data-theme'); root.setAttribute('data-theme', 'dark'); refresh() } } }),
      el('button', { class: mode === 'light' ? 'on' : '', text: 'Light', title: 'Show the light theme (this page only)', on: { click: function () { root.setAttribute('data-theme', 'light'); refresh() } } }),
      el('button', { text: state.side === 'right' ? '⇤' : '⇥', title: 'Move to the other side', on: { click: function () { host.style[state.side] = ''; state.side = state.side === 'right' ? 'left' : 'right'; host.style[state.side] = '16px'; save(); refresh() } } }),
      el('button', { text: '–', title: 'Minimize', on: { click: function () { state.open = false; save(); refresh() } } }),
    ])
    var deriveBox = el('label', { class: 'note', style: 'display:flex;gap:6px;align-items:center;margin:6px 0 0' }, [
      el('input', { type: 'checkbox', on: { change: function (e) { state.derive = e.target.checked; derive(); apply(); save(); refresh() } } }),
      'Steps follow ink, paper and white',
    ])
    if (state.derive) deriveBox.firstChild.checked = true
    var stereoOut = el('span', { text: value('--px-stereo') })
    var stereo = has('--px-stereo') ? el('div', { class: 'row', style: 'grid-template-columns:1fr 1fr 40px 18px' + ('--px-stereo' in state.values ? '' : '') }, [
      el('label', { text: 'Stereo offset' }),
      el('input', { type: 'range', min: '0', max: '24', step: '1', value: parseFloat(value('--px-stereo')) || 0, on: { input: function (e) { set('--px-stereo', e.target.value + 'px', true); stereoOut.textContent = e.target.value + 'px' }, change: function () { refresh() } } }),
      stereoOut,
      el('button', { class: 'x', style: '--px-stereo' in state.values ? 'visibility:visible' : '', text: '×', title: 'Back to the default', on: { click: function () { set('--px-stereo', null) } } }),
    ]) : null

    var p = presets(), names = Object.keys(p).sort()
    var pick = el('select', { 'aria-label': 'Saved palettes' }, [el('option', { value: '', text: names.length ? 'Saved palettes…' : 'No saved palettes' })].concat(names.map(function (n) { return el('option', { value: n, text: n }) })))
    var nameIn = el('input', { type: 'text', class: 'grow', placeholder: 'Name this palette', spellcheck: 'false' })
    var out = el('textarea', { readonly: '', 'aria-label': 'CSS for the changes' })
    out.value = css()
    var copyBtn = el('button', { text: 'Copy CSS', on: { click: function () {
      out.select()
      var done = function () { copyBtn.textContent = 'Copied'; setTimeout(function () { copyBtn.textContent = 'Copy CSS' }, 1200) }
      if (navigator.clipboard) navigator.clipboard.writeText(out.value).then(done, function () { document.execCommand('copy'); done() })
      else { document.execCommand('copy'); done() }
    } } })

    var body = el('div', { class: 'body' }, [
      section('Brand', BRAND.map(colorRow).concat([stereo]), openSections.Brand),
      section('Ink steps (dark)', INK_STEPS.map(colorRow), openSections['Ink steps (dark)'], [deriveBox]),
      section('Paper steps (light)', PAPER_STEPS.map(colorRow), openSections['Paper steps (light)']),
      section('Fonts', FONTS.map(fontRow).concat([el('p', { class: 'note', text: 'Any Google Fonts family; it loads when you press Enter.' })]), openSections.Fonts),
      section('Contrast', [ratios()], openSections.Contrast),
      section('Palettes', [
        el('div', { class: 'bar' }, [nameIn, el('button', { text: 'Save', on: { click: function () {
          var n = nameIn.value.trim(); if (!n) return
          var q = presets(); q[n] = { values: state.values, derive: state.derive }; savePresets(q); refresh()
        } } })]),
        el('div', { class: 'bar' }, [pick,
          el('button', { text: 'Load', on: { click: function () { var q = presets()[pick.value]; if (!q) return; state.values = Object.assign({}, q.values); state.derive = q.derive !== false; apply(); save(); refresh() } } }),
          el('button', { text: 'Delete', on: { click: function () { var q = presets(); if (!pick.value || !confirm('Delete "' + pick.value + '"?')) return; delete q[pick.value]; savePresets(q); refresh() } } }),
        ]),
      ], openSections.Palettes),
      section('CSS', [out, el('div', { class: 'bar' }, [copyBtn])], openSections.CSS),
      el('div', { class: 'bar' }, [
        el('span', { class: 'grow note', style: 'margin:0', text: Object.keys(state.values).length + ' changed' }),
        el('button', { text: 'Reset all', on: { click: function () { if (!Object.keys(state.values).length || confirm('Reset every color and font to the default?')) { state.values = {}; apply(); save(); refresh() } } } }),
        el('button', { text: 'Close lab', title: 'Remove the changes and the panel (add ?themelab to bring it back)', on: { click: function () {
          state.values = {}; apply()
          try { localStorage.removeItem(STATE_KEY) } catch (e) {}
          host.remove(); window.__parallaxThemeLab = false
        } } }),
      ]),
    ])
    var box = el('div', { class: 'box' }, [head, body,
      el('datalist', { id: 'ptl-fonts' }, FONT_IDEAS.map(function (f) { return el('option', { value: f }) }))])
    mount.appendChild(box)
    body.scrollTop = scroll
  }
  function svgIcon() {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg')
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', '#e8e8e4'); s.setAttribute('stroke-width', '2')
    var p = document.createElementNS(ns, 'path')
    p.setAttribute('d', 'M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.3A4.7 4.7 0 0 0 22 9.7C22 5.9 17.5 3 12 3Z')
    s.appendChild(p)
    ;[[7.5, 10.5], [10.5, 7], [15, 7.5]].forEach(function (c) { var o = document.createElementNS(ns, 'circle'); o.setAttribute('cx', c[0]); o.setAttribute('cy', c[1]); o.setAttribute('r', '1.2'); s.appendChild(o) })
    return s
  }

  // Remember it's open, so later pages (and the site pages) load it too.
  // The saved values go on at once; the panel waits for the stylesheets
  save()
  apply()
  var tries = 0
  function start() {
    if (!readDefaults() && ++tries < 50) { setTimeout(start, 100); return }
    fitSteps()
    document.body.appendChild(host); refresh()
  }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start)
  // The app's own theme toggle changes data-theme: keep the Dark/Light buttons in step
  new MutationObserver(function () { if (state.open && host.isConnected) refresh() }).observe(root, { attributes: true, attributeFilter: ['data-theme'] })
})()
