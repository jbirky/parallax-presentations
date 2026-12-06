// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// What the site tells link previews and search engines: the tags in each
// page's head (title, description, preview image, canonical address), a page
// of its own for each landing page example and template, the shell the
// plugin gallery's pages share (services/plugin-pages.js), robots.txt and
// sitemap.xml. Only the landing page and the examples', templates' and
// plugins' pages are for search engines, and only on a site that's indexed
// (not dev, nor a self-hosted copy).

const TAGLINE = 'Interactive slides for complex concepts'
const DESCRIPTION = 'Parallax is a slide editor that runs in your browser. Put live graphs, physics and circuit diagrams, equations and 3D molecules on a slide, and move them while you present. Free to start, open source.'
const SOCIAL_IMAGE = { path: '/social/parallax.jpg', width: 1200, height: 630 }
const SUPPORT = 'support@parallax-presentations.com'
// The hosted site has a privacy policy (/privacy, legal-pages.js); a self-hosted copy doesn't
const CLOUD = process.env.PARALLAX_MODE === 'cloud'

// The landing page in each language: English at /, the others at /<code>/
// (client/src/i18n/index.jsx landingPathLocale), with a head in that language
const { SUPPORTED } = require('./locale')
const { serverT } = require('../i18n')
const gallery = require('../i18n/gallery')
const RTL = new Set(['ar'])
const landingHref = code => (code === 'en' ? '/' : `/${code}/`)
function landingLocale(path) {
  if (path === '/') return 'en'
  const m = /^\/([a-z]{2})\/$/.exec(path || '')
  return m && m[1] !== 'en' && SUPPORTED.includes(m[1]) ? m[1] : null
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
// A catalog's string as HTML, escaped but for its <kbd> tags
const kbdOnly = s => esc(s).replace(/&lt;(\/?)kbd&gt;/g, '<$1kbd>')
// A catalog's string as HTML, escaped but for its <strong>, <code> and <kbd>
// tags, and its <link> as an <a> opened by `link` (attributes already escaped)
const richText = (s, link = '<a>') => esc(s).replace(/&lt;(\/?)(strong|code|kbd)&gt;/g, '<$1$2>').replace(/&lt;link&gt;/g, link).replace(/&lt;\/link&gt;/g, '</a>')

// What a frame around a deck page lets it do. The deck page is sandboxed
// (DECK_PAGE_SANDBOX in index.js), so its origin is opaque, and a bare
// "fullscreen" grants only the frame's src origin, which that never
// matches: its Fullscreen button was refused. "*" reaches it.
const DECK_FRAME_ALLOW = 'fullscreen *'

// Words an admin typed, ending as a sentence does, to go before another
const sentence = s => (/[.!?…]['’"”)]?$/.test(s.trim()) ? s.trim() : `${s.trim()}.`)

// The head tags for a page. `image` is { path, width, height } on this site.
function pageMeta({ origin, path, title, description, image = SOCIAL_IMAGE, index = false }) {
  const url = origin + path
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta name="robots" content="${index ? 'index, follow' : 'noindex'}" />`,
    `<meta property="og:site_name" content="Parallax" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
  ]
  if (image) {
    tags.push(
      `<meta property="og:image" content="${esc(origin + image.path)}" />`,
      `<meta property="og:image:width" content="${image.width}" />`,
      `<meta property="og:image:height" content="${image.height}" />`,
      `<meta property="og:image:alt" content="${esc(image.alt || title)}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:image" content="${esc(origin + image.path)}" />`,
    )
  }
  tags.push(`<meta name="twitter:title" content="${esc(title)}" />`, `<meta name="twitter:description" content="${esc(description)}" />`)
  return tags.join('\n    ')
}

// The app's HTML with its head tags for `path`: the landing page's at /, and
// a plain title, kept out of search engines, everywhere else in the app
function appHtml(template, { origin, path, index }) {
  const lang = landingLocale(path)
  const landing = !!lang
  let meta = pageMeta({
    origin, path,
    title: landing ? `Parallax · ${serverT(lang, 'site.tagline')}` : 'Parallax',
    description: landing ? serverT(lang, 'site.description') : DESCRIPTION,
    index: landing && index,
  })
  // Each language's landing page names the others, for search engines
  if (landing) {
    meta += '\n    ' + [...SUPPORTED.map(c => `<link rel="alternate" hreflang="${c}" href="${esc(origin + landingHref(c))}" />`),
      `<link rel="alternate" hreflang="x-default" href="${esc(origin)}/" />`].join('\n    ')
  }
  const html = template.replace(/<!-- meta -->[\s\S]*?<!-- \/meta -->/, `<!-- meta -->\n    ${meta}\n    <!-- /meta -->`)
  return lang && lang !== 'en' ? html.replace(/<html lang="en"/, `<html lang="${lang}"${RTL.has(lang) ? ' dir="rtl"' : ''}`) : html
}

function robotsTxt({ origin, index }) {
  if (!index) return 'User-agent: *\nDisallow: /\n'
  return [
    'User-agent: *',
    'Allow: /',
    ...['/api/', '/dashboard', '/admin', '/try', '/share/', '/live/', '/j/', '/invite/', '/teams/', '/uploads/', '/stats/'].map(p => `Disallow: ${p}`),
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n')
}

// The landing page, each example shown as a card, and the plugin gallery
// with each listed plugin's page (plugins: their slugs; none, no gallery)
function sitemapXml({ origin, examples, templates = [], plugins = [] }) {
  const urls = [`${origin}/`, ...SUPPORTED.filter(c => c !== 'en').map(c => `${origin}/${c}/`), ...examples.map(e => `${origin}/examples/${e.slug}`), ...templates.map(e => `${origin}/templates/${e.slug}`),
    ...(plugins.length ? [`${origin}/plugins`, ...plugins.map(slug => `${origin}/plugins/${slug}`)] : [])]
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${esc(u)}</loc></url>`).join('\n')}\n</urlset>\n`
}

// Light or dark, as the visitor chose on the site's pages: the landing page
// and these share a choice in localStorage, apart from the dashboard's and
// the editor's (utils/theme.js, the 'site' surface). Dark unless light was
// chosen. Set before the page draws, so it doesn't show the other one first.
const THEME_EARLY = "try { var t = localStorage.getItem('parallax-site-theme'); if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t) } catch (e) {}"
// The theme lab (client/public/theme-lab.js), a panel for trying colors and
// fonts, when ?themelab is in the URL or was last time; never on the live site
const THEME_LAB = "try { if (!/^(www\\.)?parallax-presentations\\.com$/.test(location.hostname) && (/[?&]themelab\\b/.test(location.search) || localStorage.getItem('parallax-theme-lab'))) { var s = document.createElement('script'); s.src = '/theme-lab.js'; s.defer = true; document.head.appendChild(s) } } catch (e) {}"
// The mark, as on the landing page: the P as each eye sees it, red and
// blue, and where they overlap in the page's ink
const MARK_P = 'M26 18H56A22 22 0 0 1 56 62H42V82H26ZM42 32H55A8 8 0 0 1 55 48H42Z'
// The mark as the P of the wordmark: its box fits the glyphs, so at a
// capital's height (0.69em of Archivo) on the baseline it reads as the first
// letter (as client/src/components/ParallaxMark.jsx Wordmark has it)
const MARK = `<svg class="wm-p" viewBox="18 18 64 64" aria-hidden="true" focusable="false"><defs><clipPath id="mark-clip"><path d="${MARK_P}" transform="translate(-6 0)" clip-rule="evenodd"/></clipPath></defs>`
  + `<g transform="translate(-2 0)" fill-rule="evenodd"><path d="${MARK_P}" transform="translate(-6 0)" style="fill: var(--red)"/><path d="${MARK_P}" transform="translate(6 0)" style="fill: var(--blue)"/>`
  + `<g clip-path="url(#mark-clip)"><path d="${MARK_P}" transform="translate(6 0)" style="fill: var(--text)"/></g></g></svg>`
// The header's toggle: a sun to go light, a moon to go dark
const themeButton = toLight => `<button type="button" class="theme" id="theme-toggle" aria-label="${esc(toLight)}" title="${esc(toLight)}">`
  + `<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`
  + `<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg></button>`
const themeToggle = (toDark, toLight) => `(function () {
      var root = document.documentElement, button = document.getElementById('theme-toggle')
      function label() {
        var next = root.getAttribute('data-theme') === 'light' ? ${JSON.stringify(toDark).replace(/</g, '\\u003c')} : ${JSON.stringify(toLight).replace(/</g, '\\u003c')}
        button.setAttribute('aria-label', next); button.title = next
      }
      button.addEventListener('click', function () {
        var theme = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light'
        root.setAttribute('data-theme', theme)
        try { localStorage.setItem('parallax-site-theme', theme) } catch (e) {}
        label()
      })
      label()
    })()`

// The site's own pages around `main`: the head (`meta` from pageMeta, the
// analytics script when it's on), a header with `nav` and `end`, and the
// footer. `nav` is links, each [href, text, hide on a phone] or { href,
// text, hide, current, external }, where hide is 'wide' or 'mid' to leave
// it out where the landing page's nav does (client/src/index.css), and
// current is the aria-current it gets; `end` is the header's last link,
// [href, text], a button. `styles` and `script` are the page's own, after
// the shared ones. `lang` is the language of the page's own words (site.chrome
// in server/i18n names the header's and footer's); the landing tabs (`key`)
// and the default `end` are named in it.
function sitePage({ meta, analytics, nav = [], end, main, styles = '', script = '', lang = 'en' }) {
  const c = key => serverT(lang, `site.chrome.${key}`)
  end = end || ['/', c('home')]
  const links = nav.map(n => {
    if (n === SECTIONS) return sectionsMenu(c)
    const { href, text: given, key, hide, current, external, icon } = Array.isArray(n) ? { href: n[0], text: n[1], hide: n[2] } : n
    const text = key ? c(key) : given
    const cls = [hide === 'wide' || hide === 'mid' ? hide : hide ? 'hide' : '', icon ? 'icon' : ''].filter(Boolean).join(' ')
    return `<a${cls ? ` class="${cls}"` : ''} href="${esc(href)}"${current ? ` aria-current="${esc(current)}"` : ''}${external ? ' target="_blank" rel="noopener noreferrer"' : ''}${icon ? ` aria-label="${esc(text)}" title="${esc(text)}">${icon}` : `>${esc(text)}`}</a>`
  })
  return `<!doctype html>
<html lang="${esc(lang)}"${RTL.has(lang) ? ' dir="rtl"' : ''}>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    ${meta}
    <script>${THEME_EARLY}</script>
    <script>${THEME_LAB}</script>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/dreampulse/computer-modern-web-font@master/font/Sans/cmun-sans.css" />
    ${analytics ? `<script defer src="/stats/script.js" data-website-id="${esc(analytics.websiteId)}" data-do-not-track="true"></script>` : ''}
    <style>
      /* As the landing page has it (client/src/index.css, Landing Page): ink,
         or paper when light is chosen; the red and blue of 3D glasses as
         offset shadows; Computer Modern headings over Inter; square corners. Ink and
         paper are a soft charcoal and a warm gray-white, not black and white */
      :root {
        /* The brand tokens, as client/src/index.css has them (the theme lab, ?themelab, overrides them) */
        --px-ink: #1f1f22; --px-paper: #ecebe6; --px-white: #ffffff; --px-red: #ee2b2b; --px-blue: #1e60ff;
        --px-blue-soft: #8db0ff; --px-blue-deep: #1650d8; --px-tag: #ff8a80; --px-tag-deep: #b81b1b;
        --px-ink-2: #28282c; --px-ink-3: #2e2e32; --px-ink-text: #b6b6b1; --px-ink-faint: #9a9a96;
        --px-paper-1: #faf9fc; --px-paper-3: #efeef3; --px-paper-text: #434347; --px-paper-faint: #5e5e62;
        --px-font-display: 'Computer Modern Sans'; --px-font-ui: Inter; --px-font-mono: 'JetBrains Mono'; --px-stereo: 10px; }
      :root { color-scheme: dark; --ink: var(--px-ink); --paper: var(--px-paper); --bg: var(--ink); --raise: var(--px-ink-2); --card: var(--px-ink-3); --line: color-mix(in srgb, var(--px-paper) 16%, transparent); --chip-line: color-mix(in srgb, var(--px-paper) 25%, transparent); --edge: color-mix(in srgb, var(--px-paper) 45%, transparent); --text: var(--paper); --muted: var(--px-ink-text); --faint: var(--px-ink-faint); --tag: var(--px-tag); --soft: var(--px-blue-soft); --accent: var(--px-blue); --nav-bg: color-mix(in srgb, var(--px-ink) 92%, transparent); --chip: transparent; --ring: color-mix(in srgb, var(--px-paper) 20%, transparent);
        --red: var(--px-red); --blue: var(--px-blue); --stereo: var(--px-stereo); --ui: var(--px-font-ui), -apple-system, 'Segoe UI', sans-serif;
        --frame-shadow: calc(-1 * var(--stereo)) 0 0 var(--red), var(--stereo) 0 0 var(--blue);
        --small-shadow: calc(-0.5 * var(--stereo)) 0 0 var(--red), calc(0.5 * var(--stereo)) 0 0 var(--blue);
        --stage-shadow: var(--frame-shadow);
        --display: var(--px-font-display), var(--px-font-ui), -apple-system, 'Segoe UI', sans-serif; --mono: var(--px-font-mono), ui-monospace, monospace; }
      :root[data-theme="light"] { color-scheme: light; --bg: var(--px-white); --raise: var(--px-paper-1); --card: var(--px-paper-1); --line: var(--px-paper-3); --chip-line: color-mix(in srgb, var(--px-ink) 25%, transparent); --edge: var(--ink); --text: var(--ink); --muted: var(--px-paper-text); --faint: var(--px-paper-faint); --tag: var(--px-tag-deep); --soft: var(--px-blue-deep); --nav-bg: color-mix(in srgb, var(--px-white) 92%, transparent); --ring: color-mix(in srgb, var(--px-ink) 18%, transparent); }
      @media (max-width: 600px) { :root { --stereo: calc(0.6 * var(--px-stereo)); } }
      @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
      * { box-sizing: border-box; }
      body { margin: 0; background: var(--bg); color: var(--text); font: 16px/1.6 var(--ui); -webkit-font-smoothing: antialiased; }
      a { color: inherit; }
      :focus-visible { outline: 3px solid var(--blue); outline-offset: 3px; }
      .wrap { max-width: 1040px; margin: 0 auto; padding-inline: clamp(16px, 4vw, 40px); }
      header { border-bottom: 1px solid var(--line); background: var(--nav-bg); position: sticky; top: 0; z-index: 5; backdrop-filter: blur(10px); }
      header .wrap { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-block: 8px; }
      .logo { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; white-space: nowrap; }
      .logo .wm { display: inline-flex; align-items: baseline; font: 800 28px/1 var(--display); letter-spacing: -0.035em; }
      .logo .wm-p { display: block; flex: none; width: 0.69em; height: 0.69em; margin-right: 0.05em; }
      .vh { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; }
      .beta { padding: 3px 6px; font: 700 10px/1.2 var(--ui); letter-spacing: 0.1em; text-transform: uppercase; color: var(--bg); background: var(--text); }
      nav { display: flex; align-items: center; gap: 2px; }
      nav a { padding: 12px 10px; color: var(--text); font-size: 14.5px; font-weight: 500; text-decoration: none; text-underline-offset: 7px; text-decoration-thickness: 2px; white-space: nowrap; }
      nav a:hover { text-decoration: underline; text-decoration-color: var(--edge); }
      nav a[aria-current] { text-decoration: underline; text-decoration-color: var(--red); }
      nav a.icon { display: inline-grid; place-items: center; }
      /* Hovered, the two eyes' copies of a button move apart */
      .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; padding: 0 20px; font-weight: 600; font-size: 15px; color: var(--text); text-decoration: none; border: 1.5px solid var(--edge); transition: box-shadow 0.15s, background-color 0.15s; }
      .btn:hover { border-color: var(--text); background: color-mix(in srgb, var(--text) 8%, transparent); }
      .btn.primary { color: var(--bg); background: var(--text); border-color: var(--text); box-shadow: var(--small-shadow); }
      .btn.primary:hover { background: var(--text); box-shadow: var(--frame-shadow); }
      nav .btn { min-height: 44px; margin-left: 8px; padding: 0 16px; font-size: 14px; }
      nav a.btn:hover { text-decoration: none; color: var(--bg); background: var(--text); border-color: var(--text); }
      .theme { display: inline-grid; place-items: center; width: 40px; height: 44px; padding: 0; border: 0; background: none; color: var(--text); cursor: pointer; }
      .theme:hover { background: color-mix(in srgb, var(--text) 8%, transparent); }
      .theme svg { width: 17px; height: 17px; }
      :root[data-theme="light"] .theme .sun, :root:not([data-theme="light"]) .theme .moon { display: none; }
      main { padding-block: clamp(40px, 7vw, 72px) 96px; }
      .label { font: 600 12px/1.4 var(--ui); letter-spacing: 0.08em; text-transform: uppercase; color: var(--tag); }
      /* The page's eyebrow, after the mark's three bars */
      main > .label, .phead .label { display: flex; align-items: center; gap: 14px; font-size: 13px; letter-spacing: 0.15em; color: var(--text); }
      main > .label::before, .phead .label::before { content: ''; flex: none; width: 32px; height: 10px; background: linear-gradient(90deg, var(--red) 0 7px, var(--text) 7px 25px, var(--blue) 25px); }
      h1 { margin: 18px 0 0; font: 800 clamp(36px, 5.6vw, 64px)/1.02 var(--display); letter-spacing: -0.03em; text-wrap: balance; }
      h2, h3 { font-family: var(--display); }
      .lead { margin: 18px 0 0; max-width: 62ch; font-size: 18px; line-height: 1.5; color: var(--muted); }
      .tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 18px; }
      .tags span { padding: 3px 8px; font-size: 12px; line-height: 1.4; color: var(--muted); border: 1px solid var(--line); }
      .stage { margin-top: 40px; overflow: hidden; background: #000; box-shadow: var(--stage-shadow); }
      .slide { position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; }
      .slide iframe { position: absolute; left: 0; top: 0; width: 960px; height: 540px; border: 0; transform-origin: 0 0; transform: scale(var(--s, 1)); }
      .hint { margin: 20px 0 0; font-size: 14px; color: var(--faint); }
      .hint kbd { font: 500 12px var(--mono); color: var(--text); border: 1px solid var(--edge); border-bottom-width: 2px; padding: 0 5px; }
      .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 20px; margin-top: 24px; }
      .small { font-size: 13.5px; color: var(--faint); max-width: 44ch; }
      footer { border-top: 1px solid var(--line); padding-block: 32px; color: var(--faint); font-size: 13.5px; }
      footer .wrap { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 20px; }
      footer a { color: var(--soft); }
      /* The Sections menu, as the landing page's: a list under its button */
      .sections { position: relative; }
      .sections > summary { display: inline-flex; align-items: center; gap: 4px; padding: 12px 10px; font-size: 14.5px; font-weight: 500; white-space: nowrap; cursor: pointer; list-style: none; text-underline-offset: 7px; text-decoration-thickness: 2px; }
      .sections > summary::-webkit-details-marker { display: none; }
      .sections > summary:hover { text-decoration: underline; text-decoration-color: var(--edge); }
      .sections > summary .chev { width: 14px; height: 14px; transition: transform 0.15s; }
      .sections[open] > summary .chev { transform: rotate(180deg); }
      .sections > summary .icon { display: none; width: 20px; height: 20px; }
      .sections > div { position: absolute; top: calc(100% + 2px); left: 0; z-index: 10; min-width: 230px; display: flex; flex-direction: column; padding: 6px; background: var(--bg); border: 1px solid var(--line); box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28); }
      .sections > div a { padding: 10px 12px; font-size: 14.5px; text-decoration: none; white-space: nowrap; }
      .sections > div a:hover, .sections > div a:focus-visible { background: var(--line); outline: none; }
      @media (max-width: 600px) { .sections { position: static; } .sections > div { position: fixed; top: 58px; left: 16px; right: 16px; min-width: 0; } .sections > summary { padding-inline: 6px; } .sections > summary .label-text, .sections > summary .chev { display: none; } .sections > summary .icon { display: block; } }
      @media (max-width: 680px) { nav .hide { display: none; } }
      @media (max-width: 960px) { nav .wide { display: none; } }
      @media (max-width: 600px) { nav .mid { display: none; } }
      @media (max-width: 520px) { .beta { display: none; } .logo .wm { font-size: 25px; } nav a { padding-inline: 7px; } nav .btn { margin-left: 4px; padding-inline: 12px; } }
      @media (max-width: 420px) { header .wrap, .logo { gap: 8px; } .logo .wm { font-size: 23px; } .beta { display: none; } nav a { padding-inline: 6px; font-size: 14px; } .theme { width: 30px; } nav .btn { margin-left: 2px; padding-inline: 10px; } }
      @media (max-width: 370px) { nav a { padding-inline: 5px; } nav .btn { padding-inline: 8px; } }
      /* The smallest phones: the mark alone (its link still says Parallax) */
      @media (max-width: 359px) { .logo .word { display: none; } .logo .wm-p { width: 24px; height: 24px; margin: 0; } }${styles ? `\n      ${styles.trim().split('\n').map(l => l.trim()).join('\n      ')}` : ''}
    </style>
  </head>
  <body>
    <header>
      <div class="wrap">
        <a class="logo" href="/" aria-label="Parallax"><span class="wm">${MARK}<span class="word"><span class="vh">P</span>arallax</span></span><span class="beta">${esc(c('beta'))}</span></a>
        <nav aria-label="${esc(c('main'))}">
          ${[...links, themeButton(c('toLight')), `<a class="btn" href="${esc(end[0])}">${esc(end[1])}</a>`].join('\n          ')}
        </nav>
      </div>
    </header>
    <main class="wrap">
      ${main.trim()}
    </main>
    <footer>
      <div class="wrap">
        <span>${esc(c('license'))}</span>
        <span>${esc(c('supportLine'))} <a href="mailto:${SUPPORT}">${SUPPORT}</a>${CLOUD ? ` · <a href="/support">${esc(c('help'))}</a> · <a href="/privacy">${esc(c('privacy'))}</a>` : ''}</span>
      </div>
    </footer>
    <script>${themeToggle(c('toDark'), c('toLight'))}</script>${script ? `
    <script>
      ${script.trim()}
    </script>` : ''}
  </body>
</html>
`
}

// GitHub's mark (lucide's github icon), as the landing page's nav has it
const GITHUB_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>'

// The landing page's Sections menu (SECTION_LINKS in
// client/src/pages/LandingPage.jsx): its home tab's sections, by their ids
// there, which it scrolls to. A <details>, so it needs no script.
const SECTION_LINKS = [
  ['features', 'Features'],
  ['examples', 'Examples'],
  ['compare', 'Compared with other tools'],
  ['workflow', 'How it works'],
  ['ai', 'AI agents'],
  ['start', 'Sign up, self host, or download'],
]
const SECTIONS = Symbol('sections')
const sectionsMenu = (c = key => serverT('en', `site.chrome.${key}`)) => `<details class="sections"><summary aria-label="${esc(c('sections'))}"><span class="label-text">${esc(c('sections'))}</span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></summary><div>${SECTION_LINKS.map(([id]) => `<a href="/#${id}">${esc(c(`sectionLinks.${id}`))}</a>`).join('')}</div></details>`

// The landing page's tabs, in its order (client/src/pages/LandingPage.jsx),
// after its Sections menu; `href` is the tab of the page they head, marked
// with `current` (its aria-current). For the hosted site's pages, where
// there are a landing page, templates and a sign-in: SIGN_IN ends their header
const LANDING_TABS = [
  SECTIONS,
  { href: '/#templates', key: 'templates', text: 'Templates' },
  { href: '/plugins', key: 'plugins', text: 'Plugins', hide: 'wide' },
  { href: '/#tutorials', key: 'tutorials', text: 'Tutorials', hide: 'mid' },
  { href: '/#install', key: 'install', text: 'Install', hide: 'mid' },
  { href: '/#docs', key: 'docs', text: 'Docs' },
  { href: '/support', key: 'support', text: 'Support', hide: 'wide' },
  { href: 'https://github.com/jbirky/parallax-presentations', text: 'GitHub', hide: 'wide', external: true, icon: GITHUB_ICON },
]
const landingTabs = (href, current = 'true') => LANDING_TABS.map(n => (n !== SECTIONS && n.href === href ? { ...n, current } : n))
const SIGN_IN = ['/sign-in', 'Sign in']

// Scales a page's 960 × 540 deck, or a w × h element, in #slide to the page's width
const fitScript = (w = 960) => `// Drawn at ${w} pixels wide and scaled to the page's width
      (function () {
        var box = document.getElementById('slide')
        function fit() { box.style.setProperty('--s', String(box.clientWidth / ${w})) }
        fit()
        if (window.ResizeObserver) new ResizeObserver(fit).observe(box); else window.addEventListener('resize', fit)
      })()`

// The other examples, or templates, under a page: cards as the landing
// page has them, square, under a rule in the page's ink
const MORE_STYLES = `
      .more { margin-top: 80px; padding-top: 40px; border-top: 1px solid var(--line); }
      .more h2 { margin: 0 0 24px; font: 800 clamp(26px, 3vw, 34px)/1.1 var(--display); letter-spacing: -0.02em; }
      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr)); gap: 20px; }
      .card { display: grid; gap: 6px; align-content: start; padding-bottom: 16px; text-decoration: none; background: var(--card); border-top: 4px solid var(--text); transition: box-shadow 0.15s, transform 0.15s; }
      .card > .label, .card > .name { padding-inline: 14px; }
      .card > .label { margin-top: 8px; }
      .card:hover { transform: translateY(-3px); box-shadow: var(--small-shadow); }
      .thumb { position: relative; display: grid; place-items: center; aspect-ratio: 16 / 9; overflow: hidden; }
      .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .thumb b { padding: 12px; text-align: center; color: #fff; font-family: var(--display); }
      .card .name { font: 700 17px/1.25 var(--display); letter-spacing: -0.01em; }`

// An example's own page: what it is, the live deck, a way into the editor,
// and the other examples. `example` and `others` are as the landing page has
// them ({ slug, field, title, desc, tags, thumbnail, background }). On the
// hosted site (`cloud`) its header has the landing page's tabs; a
// self-hosted server has no landing page, so a few links and one home.
// `lang`: the reader's language, for the page's words and the cards'
// (server/i18n/gallery.js); `langQuery` ('?lang=xx' when the address chose
// it) goes on its links to the deck and other examples, to keep it.
function examplePage({ origin, example, others, guestEnabled, analytics, index, cloud = false, lang = 'en', langQuery = '' }) {
  const T = (key, vars) => serverT(lang, `site.example.${key}`, vars)
  const c = key => serverT(lang, `site.chrome.${key}`)
  const e = gallery.localizeCard(example, lang)
  others = others.map(o => gallery.localizeCard(o, lang))
  const q = esc(langQuery)
  const thumbnail = e.thumbnail ? { path: e.thumbnail, width: 960, height: 540, alt: T('thumbAlt', { title: e.title }) } : SOCIAL_IMAGE
  const description = e.desc ? T('description', { desc: sentence(e.desc) }) : T('descriptionBare', { title: e.title })
  const meta = pageMeta({ origin, path: `/examples/${e.slug}`, title: T('title', { title: e.title }), description, image: thumbnail, index })
  const bg = b => (b?.type === 'color' && b.color) || '#1e1e2e'
  const card = o => `<a class="card" href="/examples/${esc(o.slug)}${q}">
          <span class="thumb" style="background:${esc(bg(o.background))}">${o.thumbnail ? `<img loading="lazy" alt="" src="${esc(o.thumbnail)}" />` : `<b>${esc(o.title)}</b>`}</span>
          ${o.field ? `<span class="label">${esc(o.fieldLabel)}</span>` : ''}
          <span class="name">${esc(o.title)}</span>
        </a>`
  const editor = guestEnabled
    ? `<a class="btn primary" href="/try?example=${esc(e.slug)}" data-umami-event="example-to-editor" data-umami-event-example="${esc(e.slug)}" data-umami-event-from="page">${esc(T('openEditor'))}</a>
        <span class="small">${esc(T('openEditorNote'))}</span>`
    : `<a class="btn primary" href="/" data-umami-event="sign-in" data-umami-event-from="example-page">${esc(T('makeOwn'))}</a>`
  return sitePage({
    meta, analytics, lang,
    ...(cloud ? { nav: landingTabs(null), end: [SIGN_IN[0], c('signIn')] } : { nav: [['/#examples', c('allExamples'), true], ['/plugins', c('plugins'), true], ['/#docs', c('docs'), true]] }),
    styles: MORE_STYLES,
    main: `
      ${e.field ? `<div class="label">${esc(e.fieldLabel)}</div>` : ''}
      <h1>${esc(e.title)}</h1>
      ${e.desc ? `<p class="lead">${esc(e.desc)}</p>` : ''}
      ${e.tags?.length ? `<div class="tags">${e.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
      <div class="stage"><div class="slide" id="slide"><iframe src="/examples/${esc(e.slug)}/deck${q}" title="${esc(T('frameTitle', { title: e.title }))}" allow="${DECK_FRAME_ALLOW}"></iframe></div></div>
      <p class="hint">${kbdOnly(T('hint'))}</p>
      <div class="actions">
        ${editor}
      </div>
      ${others.length ? `<section class="more" aria-labelledby="more">
        <h2 id="more">${esc(T('more'))}</h2>
        <div class="grid">
        ${others.map(card).join('\n        ')}
        </div>
      </section>` : ''}`,
    script: fitScript(),
  })
}

// A color for a style attribute: a hex color, rgb()/hsl(), or a name; else
// the fallback
const safeColor = (c, fallback = '#1e1e2e') => (/^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d\s.,%/]+\)|[a-z]{3,20})$/i.test(String(c || '').trim()) ? String(c).trim() : fallback)

// A landing page template's own page: what it is, its deck live with every
// slide to jump to (drawn small by the server, services/template-slides.js,
// once a page has asked; until then each shows its name on its color), Use
// this template (the app's /templates/<slug>/use, which signs people in and
// makes their copy), its theme, and each slide's contents. On a phone, Use
// this template comes right after the slides.
// `template` and `others` are as the landing page has them; `facts` is
// client/src/utils/templateFacts.js's account of the deck.
// `lang` and `langQuery` as examplePage has them; the facts' names (kinds,
// layouts, colors, sizes) come from site.template in server/i18n by their
// keys, the English names when a fact has none.
function templatePage({ origin, template, facts, others, guestEnabled, analytics, index, lang = 'en', langQuery = '' }) {
  const T = (key, vars) => serverT(lang, `site.template.${key}`, vars)
  const c = key => serverT(lang, `site.chrome.${key}`)
  // A catalog name by key, or the English name given
  const named = (key, fallback) => { const v = T(key); return v === `site.template.${key}` ? fallback : v }
  const kind = ([type, n]) => {
    const k = typeof type === 'string' && type.startsWith('plugin:') ? 'plugin' : type
    const v = serverT(lang, `site.template.kinds.${k}.${n === 1 ? 'one' : 'other'}`, { count: n })
    return v.startsWith('site.template.kinds.') ? serverT(lang, `site.template.kinds.element.${n === 1 ? 'one' : 'other'}`, { count: n }) : v
  }
  const t = gallery.localizeCard(template, lang)
  others = others.map(o => gallery.localizeCard(o, lang))
  const q = esc(langQuery)
  const thumbnail = t.thumbnail ? { path: t.thumbnail, width: 960, height: 540, alt: serverT(lang, 'site.example.thumbAlt', { title: t.title }) } : SOCIAL_IMAGE
  const description = t.desc ? T('description', { desc: sentence(t.desc) }) : T('descriptionBare', { title: t.title })
  const meta = pageMeta({ origin, path: `/templates/${t.slug}`, title: T('title', { title: t.title }), description, image: thumbnail, index })
  const slides = facts.slides
  const slug = esc(t.slug)
  const bg = b => (b?.type === 'color' && b.color) || '#1e1e2e'
  const card = o => `<a class="card" href="/templates/${esc(o.slug)}${q}">
          <span class="thumb" style="background:${esc(safeColor(bg(o.background)))}">${o.thumbnail ? `<img loading="lazy" alt="" src="${esc(o.thumbnail)}" />` : `<b>${esc(o.title)}</b>`}${o.theme ? `<i class="theme-pill">${esc(o.theme)}<span class="sr">${esc(T('themeSr'))}</span></i>` : ''}</span>
          ${o.field ? `<span class="label">${esc(o.fieldLabel)}</span>` : ''}
          <span class="name">${esc(o.title)}</span>
        </a>`
  const thumb = (s, i) => `<button type="button" class="tp-thumb" role="listitem" data-go="${i}" aria-label="${esc(T('slideLabel', { n: i + 1, title: s.title }))}" style="background:${esc(safeColor(s.background))};color:${esc(safeColor(s.text, '#ffffff'))}">
            <span class="tp-ph">${esc(s.title)}</span><img alt="" hidden /><span class="tp-n">${i + 1}</span>
          </button>`
  const layoutOf = s => (s.layoutId ? named(`layouts.${s.layoutId}`, s.layout) : s.layout)
  const kindsOf = s => (s.kindCounts ? s.kindCounts.map(kind) : s.kinds)
  const row = (s, i) => `<li>
            <button type="button" class="tp-jump" data-go="${i}" aria-label="${esc(T('showSlide', { n: i + 1 }))}">${i + 1}</button>
            <div><h3>${esc(s.title)}</h3>${s.layout || s.kinds.length ? `<p>${esc([layoutOf(s), kindsOf(s).join(', ')].filter(Boolean).join(' · '))}</p>` : ''}</div>
          </li>`
  const swatch = col => `<li><i style="background:${esc(safeColor(col.value))}"></i><span>${esc(col.role ? named(`colors.${col.role}`, col.name) : col.name)}<small>${esc(col.value)}</small></span></li>`
  const contents = facts.contentCounts ? facts.contentCounts.map(kind) : facts.contents
  const theme = facts.theme
  return sitePage({
    meta, analytics, lang,
    nav: landingTabs('/#templates'), end: [SIGN_IN[0], c('signIn')],
    styles: `
      .wrap { max-width: 1280px; }
      .tp-layout { display: grid; gap: 28px; grid-template-columns: minmax(0, 1fr); margin-top: 28px; }
      @media (min-width: 1040px) { .tp-layout { grid-template-columns: minmax(0, 1fr) 330px; align-items: start; } }
      .tp-main { display: grid; gap: 12px; min-width: 0; }
      .stage { margin-top: 0; }
      .tp-controls { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
      .tp-controls .btn { min-height: 40px; padding: 0 14px; font-size: 14px; background: transparent; cursor: pointer; font-family: inherit; }
      .tp-controls .btn:disabled { opacity: 0.45; cursor: default; }
      .tp-where { flex: 1; min-width: 160px; font-weight: 600; }
      .tp-where span:first-child { font: 500 13px var(--mono); color: var(--faint); margin-right: 8px; }
      .hint { margin: 0; }
      .tp-thumbs { display: grid; grid-auto-flow: column; grid-auto-columns: 152px; gap: 10px; overflow-x: auto; padding: 4px 2px 10px; scrollbar-width: thin; }
      .tp-thumb { position: relative; width: 152px; height: 85.5px; padding: 0; border: 2px solid var(--line); overflow: hidden; cursor: pointer; font: inherit; }
      .tp-thumb[aria-current="true"] { border-color: var(--blue); box-shadow: var(--small-shadow); }
      .tp-thumb img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
      .tp-ph { position: absolute; inset: 0; display: grid; place-items: center; padding: 8px; font-size: 11px; font-weight: 600; line-height: 1.25; text-align: center; overflow: hidden; }
      .tp-n { position: absolute; right: 4px; bottom: 4px; z-index: 1; font: 600 10px/16px var(--mono); color: var(--paper); background: rgba(31, 31, 34, 0.85); padding: 0 5px; }
      .tp-slides { margin-top: 56px; }
      .tp-slides h2 { margin: 0 0 20px; font: 800 clamp(26px, 3vw, 34px)/1.1 var(--display); letter-spacing: -0.02em; }
      .tp-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); }
      .tp-list li { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 12px; align-items: start; padding: 14px; background: var(--card); border-top: 3px solid var(--text); }
      .tp-list h3 { margin: 0; font-size: 16px; font-weight: 700; line-height: 1.3; }
      .tp-list p { margin: 2px 0 0; font-size: 13.5px; color: var(--muted); }
      .tp-jump { font: 600 12px/18px var(--mono); min-width: 32px; padding: 4px 6px; border: 1.5px solid var(--edge); background: transparent; color: var(--text); cursor: pointer; }
      .tp-jump:hover { color: var(--bg); background: var(--text); border-color: var(--text); }
      .tp-side { display: grid; gap: 14px; min-width: 0; }
      .tp-card { background: var(--card); border-top: 4px solid var(--text); padding: 20px; display: grid; gap: 10px; min-width: 0; }
      .tp-card h2 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.01em; }
      .tp-card p { margin: 0; font-size: 14px; color: var(--muted); }
      .tp-card strong { color: var(--text); }
      .tp-use .btn.primary { width: 100%; }
      .tp-quiet { font-size: 14px; color: var(--muted); text-underline-offset: 3px; }
      .tp-quiet:hover { color: var(--text); }
      .tp-swatches { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 8px; }
      .tp-swatches li { display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: 8px; align-items: center; font-size: 13.5px; line-height: 1.25; }
      .tp-swatches i { width: 22px; height: 22px; box-shadow: inset 0 0 0 1px var(--ring); }
      .tp-swatches small { display: block; font: 11px var(--mono); color: var(--faint); }
      .tp-facts { width: 100%; border-collapse: collapse; font-size: 13.5px; }
      .tp-facts td { padding: 5px 0; border-top: 1px solid var(--line); }
      .tp-facts td:last-child { text-align: right; color: var(--muted); }
      .tp-chips { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
      .tp-chips li { font-size: 12px; line-height: 1.4; color: var(--muted); border: 1px solid var(--line); padding: 3px 8px; }
      .tp-card details summary { cursor: pointer; font-size: 14px; font-weight: 600; }
      .tp-card pre { max-height: 260px; overflow: auto; margin: 8px 0 0; padding: 10px; background: var(--bg); border: 1px solid var(--line); font: 11.5px/1.5 var(--mono); white-space: pre; }
      .theme-pill { position: absolute; right: 8px; bottom: 8px; padding: 5px 9px; font: normal 600 11.5px/1 var(--ui); color: var(--ink); background: var(--paper); box-shadow: 0 0 0 1px rgba(31, 31, 34, 0.2); }
      .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
      ${MORE_STYLES}`,
    main: `
      <div class="label">${t.field ? `${esc(t.fieldLabel)} · ` : ''}${esc(T('label'))}</div>
      <h1>${esc(t.title)}</h1>
      ${t.desc ? `<p class="lead">${esc(t.desc)}</p>` : ''}
      ${t.tags?.length ? `<div class="tags">${t.tags.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
      <div class="tp-layout">
        <div class="tp-main">
          <div class="stage"><div class="slide" id="slide"><iframe id="deck" src="/examples/${slug}/deck${q}" title="${esc(serverT(lang, 'site.example.frameTitle', { title: t.title }))}" allow="${DECK_FRAME_ALLOW}"></iframe></div></div>
          <div class="tp-controls">
            <button type="button" class="btn" id="tp-prev">${esc(T('back'))}</button>
            <div class="tp-where" aria-live="polite"><span id="tp-num">1 / ${slides.length}</span><span id="tp-name">${esc(slides[0]?.title || '')}</span></div>
            <button type="button" class="btn" id="tp-next">${esc(T('next'))}</button>
          </div>
          <p class="hint">${kbdOnly(T('hint'))}</p>
          <div class="tp-thumbs" id="tp-thumbs" role="list" aria-label="${esc(T('slides'))}">
          ${slides.map(thumb).join('\n          ')}
          </div>
        </div>
        <aside class="tp-side">
          <section class="tp-card tp-use">
            <h2>${esc(T('use'))}</h2>
            <p>${esc(T('copyNote', { count: slides.length }))}</p>
            <a class="btn primary" href="/templates/${slug}/use" data-umami-event="template-to-account" data-umami-event-template="${slug}" data-umami-event-from="page">${esc(T('use'))}</a>
            <p>${esc(T('signInNote'))}</p>
            ${guestEnabled ? `<a class="tp-quiet" href="/try?example=${slug}" data-umami-event="template-to-guest" data-umami-event-template="${slug}" data-umami-event-from="page">${esc(T('tryGuest'))}</a>` : ''}
          </section>
          <section class="tp-card">
            <h2>${esc(T('theme'))}</h2>
            <p><strong>${esc(theme.label)}</strong>${theme.named ? esc(T('ownTheme', { base: theme.base })) : `${theme.ownColors ? esc(T('ownColors')) : ''}${theme.stylesheet ? esc(T('ownSheet')) : ''}`}</p>
            ${theme.note ? `<p>${esc(theme.note)}</p>` : ''}
            <ul class="tp-swatches">
              ${facts.colors.map(swatch).join('\n              ')}
            </ul>
            <table class="tp-facts">
              <tr><td>${esc(T('textFont'))}</td><td>${esc(facts.fonts.text)}</td></tr>
              <tr><td>${esc(T('headingFont'))}</td><td>${esc(facts.fonts.heading)}</td></tr>
              ${facts.sizes.map(s => `<tr><td>${esc(s.key ? named(`sizes.${s.key}`, s.name) : s.name)}</td><td>${s.px} px</td></tr>`).join('\n              ')}
            </table>
            ${theme.stylesheet ? `<details><summary>${esc(T('stylesheet'))}</summary><pre>${esc(theme.stylesheet)}</pre></details>` : ''}
          </section>
          ${contents.length ? `<section class="tp-card">
            <h2>${esc(T('contents'))}</h2>
            <ul class="tp-chips">
              ${contents.map(x => `<li>${esc(x)}</li>`).join('\n              ')}
            </ul>
          </section>` : ''}
        </aside>
      </div>
      <section class="tp-slides" aria-labelledby="tp-slides-title">
        <h2 id="tp-slides-title">${esc(T('bySlide'))}</h2>
        <ol class="tp-list">
        ${slides.map(row).join('\n        ')}
        </ol>
      </section>
      ${others.length ? `<section class="more" aria-labelledby="more">
        <h2 id="more">${esc(T('more'))}</h2>
        <div class="grid">
        ${others.map(card).join('\n        ')}
        </div>
      </section>` : ''}`,
    script: `${fitScript()}
      // The deck says which slide it shows; Back, Next, the keys and the
      // slides below move it (the deck's bridge, client/src/utils/generateHTML.js)
      ;(function () {
        var deck = document.getElementById('deck')
        var names = ${JSON.stringify(slides.map(s => s.title)).replace(/</g, '\\u003c')}
        var thumbs = Array.prototype.slice.call(document.querySelectorAll('.tp-thumb'))
        var at = 0
        function send(msg) { deck.contentWindow && deck.contentWindow.postMessage(Object.assign({ type: 'parallax-deck-go' }, msg), '*') }
        function show(i) {
          at = i
          document.getElementById('tp-num').textContent = (i + 1) + ' / ' + names.length
          document.getElementById('tp-name').textContent = names[i] || ''
          thumbs.forEach(function (t, k) { t.setAttribute('aria-current', String(k === i)) })
          var t = thumbs[i], strip = document.getElementById('tp-thumbs')
          if (t && (t.offsetLeft < strip.scrollLeft || t.offsetLeft + t.offsetWidth > strip.scrollLeft + strip.clientWidth)) strip.scrollLeft = t.offsetLeft - 20
        }
        window.addEventListener('message', function (e) {
          if (e.source !== deck.contentWindow || !e.data || e.data.type !== 'parallax-deck' || typeof e.data.slide !== 'number') return
          show(e.data.slide)
        })
        document.getElementById('tp-prev').addEventListener('click', function () { send({ step: -1 }) })
        document.getElementById('tp-next').addEventListener('click', function () { send({ step: 1 }) })
        document.querySelectorAll('[data-go]').forEach(function (b) {
          b.addEventListener('click', function () { send({ slide: Number(b.getAttribute('data-go')) }) })
        })
        document.addEventListener('keydown', function (e) {
          if (e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return
          if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); send({ step: 1 }) }
          else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); send({ step: -1 }) }
        })
        show(0)

        // The slides drawn small, once the server has them
        var tries = 0
        function load() {
          fetch('/templates/${slug}/slides.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null }).then(function (s) {
            if (s && s.ready) {
              thumbs.forEach(function (t, k) {
                if (k >= s.count) return
                var img = t.querySelector('img')
                img.onload = function () { img.hidden = false; t.querySelector('.tp-ph').hidden = true }
                img.src = s.path + (k + 1) + '.jpg'
              })
            } else if (s && s.drawing && ++tries < 40) setTimeout(load, 4000)
          }).catch(function () {})
        }
        load()
      })()`,
  })
}

module.exports = { richText, landingLocale, pageMeta, appHtml, robotsTxt, sitemapXml, examplePage, templatePage, sitePage, fitScript, esc, landingTabs, SIGN_IN, DESCRIPTION, TAGLINE, SOCIAL_IMAGE }
