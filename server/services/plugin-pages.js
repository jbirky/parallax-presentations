// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The public plugin gallery (/plugins) and each listed plugin's own page
// (/plugins/<slug>): the community plugins an admin approved
// (services/community-plugins.js), in the site's pages' shell
// (services/site-pages.js). A plugin's page shows it live, from
// /plugins/<slug>/preview, in a sandbox, and its README, which anyone could
// have written: its raw HTML shows as text, links keep only web, mail and
// in-page addresses, and images come only from GitHub's own hosts.

const { sitePage, pageMeta, fitScript, esc, richText, SOCIAL_IMAGE, landingTabs, SIGN_IN } = require('./site-pages')
const { serverT } = require('../i18n')

const CATEGORY_LABELS = {
  math: 'Math', physics: 'Physics', chemistry: 'Chemistry', biology: 'Biology', astronomy: 'Astronomy',
  data: 'Data', 'computer science': 'Computer science', teaching: 'Teaching', other: 'Other',
}
// The repo to copy to start a plugin
const TEMPLATE_URL = 'https://github.com/jbirky/parallax-plugin-template'
// Where a README's images may come from
const IMAGE_HOSTS = ['raw.githubusercontent.com', 'github.com', 'user-images.githubusercontent.com', 'private-user-images.githubusercontent.com', 'camo.githubusercontent.com', 'avatars.githubusercontent.com']

// The pages' words in `lang` (site.plugins in server/i18n): plugins' own
// names, descriptions and READMEs are their authors', as written
const words = lang => {
  const T = (key, vars) => serverT(lang, `site.plugins.${key}`, vars)
  const count = n => Number(n || 0).toLocaleString(lang === 'en' ? 'en-US' : lang)
  return {
    T, count,
    date: iso => (iso ? new Date(iso).toLocaleDateString(lang === 'en' ? 'en-US' : lang, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }) : ''),
    installs: n => (Number(n) === 1 ? T('installs.one') : T('installs.other', { count: count(n) })),
    category: c => (Object.prototype.hasOwnProperty.call(CATEGORY_LABELS, c) ? T(`categories.${c}`) : c),
  }
}
const isoDate = iso => (iso ? new Date(iso).toISOString() : '')
const repoUrl = p => `https://github.com/${encodeURIComponent(p.repoOwner)}/${encodeURIComponent(p.repoName)}`
const avatarUrl = owner => `https://github.com/${encodeURIComponent(owner)}.png?size=64`
const pathUrl = file => String(file).split('/').map(encodeURIComponent).join('/')

// A plugin's icon, from its own files, or null
function iconUrl(p) {
  const icon = p.manifest?.icon
  return icon ? `/api/plugin-files/${encodeURIComponent(p.pluginId)}/${encodeURIComponent(p.version)}/${pathUrl(icon)}` : null
}

function iconHtml(p, size) {
  const url = iconUrl(p)
  return url
    ? `<span class="picon" style="width:${size}px;height:${size}px"><img src="${esc(url)}" alt="" width="${size}" height="${size}" /></span>`
    : `<span class="picon blank" style="width:${size}px;height:${size}px" aria-hidden="true">${esc((p.name || '?').slice(0, 1).toUpperCase())}</span>`
}

// --- READMEs ---

// A README as HTML. Relative links and images point into the repo at the
// version's commit; the first heading goes when it starts the README,
// since the page has the plugin's name as its own.
async function renderReadme(markdown, { owner, repo, commit }) {
  const { Marked } = await import('marked')
  const at = `${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
  function address(href, kind) {
    const h = String(href || '').trim()
    if (/^(https?:|mailto:)/i.test(h)) return h
    if (h.startsWith('#')) return h
    // javascript:, data:, //host and anything else with a scheme
    if (/^[a-z][a-z0-9+.-]*:/i.test(h) || h.startsWith('//') || !h) return null
    const file = h.replace(/^(\.\/)+/, '').replace(/^\//, '')
    return kind === 'image' ? `https://raw.githubusercontent.com/${at}/${commit}/${file}` : `https://github.com/${at}/blob/${commit}/${file}`
  }
  const marked = new Marked({
    gfm: true,
    renderer: {
      html({ text }) { return esc(text) },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens)
        const url = address(href, 'link')
        if (!url) return inner
        return `<a href="${esc(url)}"${title ? ` title="${esc(title)}"` : ''}${url.startsWith('#') ? '' : ' rel="nofollow noopener" target="_blank"'}>${inner}</a>`
      },
      image({ href, title, text }) {
        const url = address(href, 'image')
        let host = ''
        try { host = new URL(url).hostname } catch { /* not an address */ }
        if (!url || !url.startsWith('https:') || !IMAGE_HOSTS.includes(host)) return text ? `<span class="noimg">[${esc(text)}]</span>` : ''
        return `<img src="${esc(url)}" alt="${esc(text)}"${title ? ` title="${esc(title)}"` : ''} loading="lazy" />`
      },
    },
  })
  const tokens = marked.lexer(String(markdown || ''))
  while (tokens.length && tokens[0].type === 'space') tokens.shift()
  if (tokens[0]?.type === 'heading' && tokens[0].depth === 1) tokens.shift()
  return marked.parser(tokens)
}

// --- The gallery ---

const GALLERY_STYLES = `
  /* As wide as the landing page (.lp-wrap in client/src/index.css), header and footer too */
  .wrap { max-width: 1340px; padding-inline: clamp(16px, 3vw, 40px); }
  .toolbar { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; }
  .toolbar input, .toolbar select { min-height: 48px; padding: 0 14px; font: inherit; font-size: 15px; color: var(--text); background: transparent; border: 1.5px solid var(--edge); border-radius: 0; }
  .toolbar select { cursor: pointer; }
  .toolbar select option { color: initial; }
  .toolbar input { flex: 1 1 260px; min-width: 0; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
  .chips button { min-height: 40px; padding: 0 14px; font: 600 14px Inter, sans-serif; color: var(--text); background: transparent; border: 1.5px solid var(--text); cursor: pointer; }
  .chips button:hover { background: color-mix(in srgb, var(--text) 8%, transparent); }
  .chips button[aria-pressed="true"] { color: var(--bg); background: var(--text); }
  .plugins { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 20px; margin-top: 28px; }
  .pcard { display: flex; gap: 14px; padding: 18px; background: var(--card); border-top: 4px solid var(--text); text-decoration: none; min-width: 0; transition: box-shadow 0.15s, transform 0.15s; }
  .pcard:hover { transform: translateY(-3px); box-shadow: var(--small-shadow); }
  .picon { display: grid; place-items: center; flex: none; overflow: hidden; background: var(--bg); }
  .picon img { width: 100%; height: 100%; display: block; }
  .picon.blank { font: 800 22px var(--display); color: var(--text); }
  .pbody { display: grid; gap: 4px; min-width: 0; }
  .pname { font: 700 17px/1.25 var(--display); letter-spacing: -0.01em; }
  .pname .ver { font: 500 12px var(--mono); letter-spacing: 0; color: var(--faint); margin-left: 6px; }
  .pdesc { color: var(--muted); font-size: 14.5px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .pmeta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; font-size: 13px; color: var(--faint); margin-top: 2px; }
  .pmeta img { width: 18px; height: 18px; border-radius: 50%; vertical-align: -4px; margin-right: 5px; }
  .empty { margin-top: 24px; color: var(--muted); }
  .publish { margin-top: 80px; padding-top: 40px; border-top: 1px solid var(--line); max-width: 72ch; }
  .publish h2 { margin: 0 0 12px; font: 800 clamp(26px, 3vw, 34px)/1.1 var(--display); letter-spacing: -0.02em; }
  .publish > p { margin: 0; color: var(--muted); }
  .publish .actions { margin-top: 22px; }
  .publish ol { margin: 24px 0 0; padding-left: 22px; color: var(--muted); }
  .publish li { margin-top: 14px; padding-left: 4px; }
  .publish li strong { color: var(--text); }
  .publish a:not(.btn) { color: var(--soft); }
  .publish code { font: 500 13.5px var(--mono); color: var(--text); }
  .publish pre { margin: 10px 0 0; padding: 12px 14px; background: var(--raise); border: 1px solid var(--line); overflow-x: auto; }
  .publish pre code { font-size: 13px; line-height: 1.7; color: var(--muted); }`

// Filters by search words and category, and sorts, without a reload
const GALLERY_SCRIPT = `(function () {
        var q = document.getElementById('q'), sort = document.getElementById('sort'), list = document.getElementById('list'), none = document.getElementById('none')
        if (!list) return
        var cards = Array.prototype.slice.call(list.children)
        var cat = ''
        var chips = Array.prototype.slice.call(document.querySelectorAll('#cats button'))
        chips.forEach(function (b) {
          b.addEventListener('click', function () {
            cat = b.getAttribute('data-cat')
            chips.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)) })
            apply()
          })
        })
        q.addEventListener('input', apply)
        sort.addEventListener('change', apply)
        function apply() {
          var words = q.value.toLowerCase().split(/\\s+/).filter(Boolean)
          var key = sort.value
          var shown = 0
          cards.forEach(function (c) {
            var ok = (!cat || c.getAttribute('data-cats').split(',').indexOf(cat) >= 0) && words.every(function (w) { return c.getAttribute('data-search').indexOf(w) >= 0 })
            c.hidden = !ok
            if (ok) shown++
          })
          cards.slice().sort(function (a, b) {
            if (key === 'installs') return Number(b.getAttribute('data-installs')) - Number(a.getAttribute('data-installs'))
            var x = a.getAttribute('data-' + key), y = b.getAttribute('data-' + key)
            return x < y ? 1 : x > y ? -1 : 0
          }).forEach(function (c) { list.appendChild(c) })
          none.hidden = shown > 0
        }
      })()`

function galleryCard(p, w, q = '') {
  const m = p.manifest || {}
  // Searchable by category in English and in the page's language
  const search = [p.name, p.description, p.repoOwner, p.repoName, ...(m.keywords || []), ...(m.categories || []).flatMap(c => [CATEGORY_LABELS[c] || c, w.category(c)])].join(' ').toLowerCase()
  return `<a class="pcard" href="/plugins/${esc(p.slug)}${q}" data-search="${esc(search)}" data-cats="${esc((m.categories || []).join(','))}" data-installs="${Number(p.installs) || 0}" data-new="${esc(isoDate(p.listedAt))}" data-updated="${esc(isoDate(p.updatedAt))}">
          ${iconHtml(p, 52)}
          <span class="pbody">
            <span class="pname">${esc(p.name)}<span class="ver">${esc(p.version)}</span></span>
            <span class="pdesc">${esc(p.description)}</span>
            <span class="pmeta"><span><img src="${esc(avatarUrl(p.repoOwner))}" alt="" loading="lazy" />${esc(p.repoOwner)}</span><span>${esc(w.installs(p.installs))}</span>${(m.categories || []).map(c => `<span>${esc(w.category(c))}</span>`).join('')}</span>
          </span>
        </a>`
}

// /plugins: every listed plugin, to search, filter by category and sort
// `lang`: the page's language; `langQuery` ('?lang=xx' when the address
// chose it) goes on its links to plugins' pages
function galleryPage({ origin, plugins, analytics, index, lang = 'en', langQuery = '' }) {
  const w = words(lang)
  const { T } = w
  const q = esc(langQuery)
  const description = T('description')
  const meta = pageMeta({ origin, path: '/plugins', title: T('title'), description, index })
  const categories = [...new Set(plugins.flatMap(p => p.manifest?.categories || []))].sort((a, b) => Object.keys(CATEGORY_LABELS).indexOf(a) - Object.keys(CATEGORY_LABELS).indexOf(b))
  const list = plugins.length ? `
      <div class="toolbar" role="search">
        <input type="search" id="q" placeholder="${esc(T('search'))}" aria-label="${esc(T('search'))}" />
        <select id="sort" aria-label="${esc(T('sortBy'))}">
          <option value="installs">${esc(T('sort.installs'))}</option>
          <option value="new">${esc(T('sort.new'))}</option>
          <option value="updated">${esc(T('sort.updated'))}</option>
        </select>
      </div>
      ${categories.length > 1 ? `<div class="chips" id="cats" role="group" aria-label="${esc(T('category'))}">
        <button type="button" data-cat="" aria-pressed="true">${esc(T('all'))}</button>
        ${categories.map(c => `<button type="button" data-cat="${esc(c)}" aria-pressed="false">${esc(w.category(c))}</button>`).join('\n        ')}
      </div>` : ''}
      <div class="plugins" id="list">
        ${plugins.map(p => galleryCard(p, w, q)).join('\n        ')}
      </div>
      <p class="empty" id="none" hidden>${esc(T('none'))}</p>` : `
      <p class="empty">${esc(T('empty'))}</p>`
  const P = (key, vars) => T(`publish.${key}`, vars)
  return sitePage({
    meta, analytics, lang, nav: landingTabs('/plugins', 'page'), end: [SIGN_IN[0], serverT(lang, 'site.chrome.signIn')],
    styles: GALLERY_STYLES,
    main: `
      <div class="label">${esc(T('label'))}</div>
      <h1>${esc(T('heading'))}</h1>
      <p class="lead">${esc(description)}</p>
      ${list}
      <section class="publish" id="publish" aria-labelledby="publish-title">
        <h2 id="publish-title">${esc(P('title'))}</h2>
        <p>${richText(P('intro'), `<a href="${TEMPLATE_URL}" rel="noopener" target="_blank">`)}</p>
        <div class="actions">
          <a class="btn primary" href="${TEMPLATE_URL}/generate" rel="noopener" target="_blank" data-umami-event="plugin-template" data-umami-event-how="template">${esc(P('useTemplate'))}</a>
          <a class="btn" href="${TEMPLATE_URL}/fork" rel="noopener" target="_blank" data-umami-event="plugin-template" data-umami-event-how="fork">${esc(P('fork'))}</a>
        </div>
        <ol>
          <li>${richText(P('copy', { pluginId: 'io.github.<you>.orbits' }))}</li>
          <li>${richText(P('make'))}
            <pre><code>git clone https://github.com/&lt;you&gt;/parallax-orbits
cd parallax-orbits
npm run build    # ${esc(P('build'))}
npm test         # ${esc(P('test'))}
npm run check    # ${esc(P('check'))}</code></pre>
            ${richText(P('try'), '<a href="/#docs/tutorials/writing-plugins">')}</li>
          <li>${richText(P('tag'))}
            <pre><code>git tag v0.1.0
git push origin v0.1.0</code></pre></li>
          <li>${richText(P('publish'))}</li>
        </ol>
      </section>`,
    script: plugins.length ? GALLERY_SCRIPT : '',
  })
}

// --- A plugin's page ---

const PLUGIN_STYLES = `
  .back { display: inline-block; margin-bottom: 18px; color: var(--muted); text-decoration: none; font-size: 14.5px; }
  .back:hover { color: var(--text); }
  .phead { display: flex; gap: 20px; align-items: flex-start; }
  .phead > div { min-width: 0; }
  .picon { display: grid; place-items: center; flex: none; overflow: hidden; background: var(--card); }
  .picon img { width: 100%; height: 100%; display: block; }
  .picon.blank { font: 800 34px var(--display); color: var(--text); }
  .byline { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; margin: 14px 0 0; color: var(--faint); font-size: 14.5px; }
  .byline img { width: 20px; height: 20px; border-radius: 50%; vertical-align: -5px; margin-right: 6px; }
  .byline a { color: var(--muted); }
  /* A new deck's slides (the Black theme, utils/themes.js), in light and dark
     alike: plugins draw for the slide they start on, so on the light page's
     card their light text and lines vanished */
  .stage.plugin { background: #191919; }
  /* The page inside has the default color scheme; a frame whose scheme differs gets an opaque backdrop */
  .stage.plugin iframe { color-scheme: normal; }
  .cols { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 40px; margin-top: 48px; align-items: start; }
  @media (max-width: 820px) { .cols { grid-template-columns: minmax(0, 1fr); } .phead .picon { width: 56px !important; height: 56px !important; } }
  .facts h2 { margin: 0 0 12px; font: 600 13px Inter, sans-serif; text-transform: uppercase; letter-spacing: 0.15em; color: var(--text); }
  .facts dl, .facts ul { padding-top: 12px; border-top: 4px solid var(--text); }
  .facts dl { margin: 0 0 28px; display: grid; grid-template-columns: max-content 1fr; gap: 6px 14px; font-size: 14.5px; }
  .facts dt { color: var(--faint); }
  .facts dd { margin: 0; min-width: 0; overflow-wrap: anywhere; }
  .facts ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; font-size: 14.5px; }
  .facts .when { color: var(--faint); }
  .readme { min-width: 0; font-size: 15.5px; }
  .readme h1, .readme h2, .readme h3 { letter-spacing: -0.02em; line-height: 1.25; margin: 1.6em 0 0.5em; }
  .readme h1 { font-size: 26px; } .readme h2 { font-size: 21px; } .readme h3 { font-size: 17px; }
  .readme > :first-child { margin-top: 0; }
  .readme p, .readme ul, .readme ol, .readme table, .readme pre, .readme blockquote { margin: 0 0 1em; }
  .readme a { color: var(--soft); }
  .readme img { max-width: 100%; height: auto; }
  .readme code { font: 500 0.88em var(--mono); background: var(--raise); border: 1px solid var(--line); padding: 1px 5px; }
  .readme pre { background: var(--raise); border: 1px solid var(--line); padding: 14px 16px; overflow-x: auto; }
  .readme pre code { background: none; border: 0; padding: 0; }
  .readme table { border-collapse: collapse; display: block; overflow-x: auto; }
  .readme th, .readme td { border: 1px solid var(--line); padding: 6px 10px; text-align: left; vertical-align: top; }
  .readme blockquote { border-left: 3px solid var(--line); padding-left: 14px; color: var(--muted); }
  .readme .noimg { color: var(--faint); }`

// /plugins/<slug>: a listed plugin, live, with its README and its facts
async function pluginPage({ origin, plugin: p, analytics, index, lang = 'en', langQuery = '' }) {
  const w = words(lang)
  const T = (key, vars) => w.T(`page.${key}`, vars)
  const m = p.manifest || {}
  const types = m.contributes?.elementTypes || []
  const size = types[0]?.defaultSize || { width: 640, height: 420 }
  const hosts = (m.permissions || []).filter(x => x.startsWith('network:')).map(x => x.slice('network:'.length))
  const newest = p.versions.find(v => v.version === p.version) || p.versions[0]
  const readme = p.readme && newest ? await renderReadme(p.readme, { owner: p.repoOwner, repo: p.repoName, commit: newest.commitSha }) : ''
  const meta = pageMeta({ origin, path: `/plugins/${p.slug}`, title: T('title', { name: p.name }), description: p.description, image: SOCIAL_IMAGE, index })
  const facts = [
    [T('facts.version'), esc(p.version)],
    [T('facts.updated'), esc(w.date(newest?.approvedAt || p.updatedAt))],
    [T('facts.listed'), esc(w.date(p.listedAt))],
    [T('facts.installs'), esc(w.count(p.installs))],
    [T('facts.license'), esc(m.license || '')],
    [T('facts.elements'), types.map(t => esc(t.label || t.type)).join(', ')],
    [T('facts.reaches'), hosts.length ? hosts.map(esc).join(', ') : esc(T('noSites'))],
    [T('facts.source'), `<a href="${esc(repoUrl(p))}" rel="noopener" target="_blank">github.com/${esc(p.repoOwner)}/${esc(p.repoName)}</a>`],
    ...(m.homepage && m.homepage.replace(/\/+$/, '').toLowerCase() !== repoUrl(p).toLowerCase() ? [[T('facts.homepage'), `<a href="${esc(m.homepage)}" rel="nofollow noopener" target="_blank">${esc(m.homepage.replace(/^https:\/\//, ''))}</a>`]] : []),
  ]
  return sitePage({
    meta, analytics, lang, nav: landingTabs('/plugins', 'true'), end: [SIGN_IN[0], serverT(lang, 'site.chrome.signIn')],
    styles: PLUGIN_STYLES,
    main: `
      <a class="back" href="/plugins${esc(langQuery)}">${esc(T('allPlugins'))}</a>
      <div class="phead">
        ${iconHtml(p, 84)}
        <div>
          ${(m.categories || []).length ? `<div class="label">${m.categories.map(c => esc(w.category(c))).join(' · ')}</div>` : ''}
          <h1>${esc(p.name)}</h1>
          <p class="lead">${esc(p.description)}</p>
          <p class="byline"><span><img src="${esc(avatarUrl(p.repoOwner))}" alt="" /><a href="https://github.com/${esc(encodeURIComponent(p.repoOwner))}" rel="noopener" target="_blank">${esc(p.repoOwner)}</a></span><span>${esc(T('version', { version: p.version }))}</span><span>${esc(w.installs(p.installs))}</span></p>
        </div>
      </div>
      <div class="actions">
        <a class="btn primary" href="/plugins/${esc(p.slug)}/install" data-umami-event="plugin-install" data-umami-event-plugin="${esc(p.slug)}">${esc(T('install'))}</a>
        <span class="small">${esc(T('installNote'))}</span>
      </div>
      <div class="stage plugin"><div class="slide" id="slide" style="aspect-ratio: ${Number(size.width)} / ${Number(size.height)}"><iframe src="/plugins/${esc(p.slug)}/preview" sandbox="allow-scripts" title="${esc(T('frameTitle', { name: p.name }))}" style="width: ${Number(size.width)}px; height: ${Number(size.height)}px"></iframe></div></div>
      <p class="hint">${esc(T('hint'))}</p>
      <div class="cols">
        <article class="readme">${readme || `<p class="hint">${esc(T('noReadme'))}</p>`}</article>
        <aside class="facts">
          <h2>${esc(T('details'))}</h2>
          <dl>${facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
          <h2>${esc(T('versions'))}</h2>
          <ul>${p.versions.map(v => `<li><a href="${esc(repoUrl(p))}/tree/${esc(v.commitSha)}" rel="noopener" target="_blank">${esc(v.tag)}</a> <span class="when">${esc(w.date(v.approvedAt))}</span></li>`).join('')}</ul>
        </aside>
      </div>`,
    script: fitScript(Number(size.width)),
  })
}

module.exports = { galleryPage, pluginPage, renderReadme, iconUrl, CATEGORY_LABELS }
