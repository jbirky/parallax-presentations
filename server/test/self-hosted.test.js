// The self-hosted version (no sign-in, presentations as files) still opens,
// saves and uploads to presentations as before, and has no editing with
// others. Needs no database. .env isn't read.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const path = require('path')
const os = require('os')
const fs = require('fs')
const { addFolderPlugin } = require('./helpers')

const serverDir = path.join(__dirname, '..')
let base, server

function startServer() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'parallax-test-'))
  for (const key of ['PARALLAX_MODE', 'PARALLAX_DB', 'DATABASE_URL', 'PARALLAX_STORAGE']) delete process.env[key]
  Object.assign(process.env, {
    NODE_ENV: 'test', SLIDES_DATA_DIR: path.join(tmp, 'data'), SLIDES_UPLOADS_DIR: path.join(tmp, 'uploads'),
  })
  const dotenv = require.resolve('dotenv', { paths: [serverDir] })
  require.cache[dotenv] = { id: dotenv, filename: dotenv, loaded: true, exports: { config: () => ({ parsed: {} }) }, children: [], paths: [] }
  const { app } = require('../index.js')
  return new Promise(resolve => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s))
  })
}

async function call(method, url, body) {
  const res = await fetch(base + url, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await res.text()
  let json = null
  try { json = JSON.parse(text) } catch {}
  return { status: res.status, body: json }
}

describe('the self-hosted version', () => {
  before(async () => {
    server = await startServer()
    base = `http://127.0.0.1:${server.address().port}`
  })
  after(() => server?.close())

  it('reports its health: counts to this machine, only up or down through Cloudflare', async () => {
    await call('GET', '/api/presentations')
    const local = await call('GET', '/api/health')
    assert.equal(local.status, 200)
    assert.equal(local.body.ok, true)
    assert.ok(local.body.requests.last5m.requests >= 1)
    assert.equal(typeof local.body.queues.slideRenders, 'number')
    const res = await fetch(base + '/api/health', { headers: { 'CF-Connecting-IP': '203.0.113.7' } })
    assert.equal(res.headers.get('cache-control'), 'no-store')
    assert.deepEqual(await res.json(), { ok: true, db: 'unknown' })
  })

  it('opens and saves a presentation, with no version check', async () => {
    const created = await call('POST', '/api/presentations', { title: 'Local talk' })
    assert.equal(created.status, 201)
    const { id } = created.body
    const saved = await call('PUT', `/api/presentations/${id}`, { title: 'Renamed' })
    assert.equal(saved.status, 200)
    const opened = await call('GET', `/api/presentations/${id}`)
    assert.equal(opened.body.title, 'Renamed')
    assert.equal(opened.body.version, undefined)
    assert.equal((await call('GET', `/api/presentations/${id}/snapshots`)).status, 200)
    assert.ok((await call('GET', '/api/presentations')).body.some(p => p.id === id))
  })

  it('gives a new presentation the language it was made in, else English', async () => {
    const sent = (await call('POST', '/api/presentations', { title: 'Charla', lang: 'es-mx' })).body
    assert.equal(sent.lang, 'es-MX')
    assert.equal((await call('POST', '/api/presentations', { title: 'Talk' })).body.lang, 'en')
    assert.equal((await call('POST', '/api/presentations', { title: 'Odd', lang: '<b>' })).body.lang, 'en')
    // A copy keeps its original's
    const copy = (await call('POST', `/api/presentations/${sent.id}/duplicate`)).body
    assert.equal(copy.lang, 'es-MX')
  })

  it('lists no custom fonts, as there is no database to keep them in', async () => {
    const fonts = await call('GET', '/api/fonts')
    assert.equal(fonts.status, 200)
    assert.deepEqual(fonts.body, [])
  })

  it('lists each presentation with its first slide for its card, without notes', async () => {
    const { id } = (await call('POST', '/api/presentations', { title: 'Card' })).body
    await call('PUT', `/api/presentations/${id}`, {
      themeColors: { background: '#102030' }, globalFont: 'Jost',
      slides: [{ id: 's1', notes: 'secret', background: { type: 'color', color: '#abcdef' }, elements: [{ id: 'e1', type: 'text', content: 'Hi' }] }],
    })
    const card = (await call('GET', '/api/presentations')).body.find(p => p.id === id)
    assert.deepEqual(card.thumbnail, { type: 'color', color: '#abcdef' })
    assert.deepEqual(card.firstSlide, { id: 's1', elements: [{ id: 'e1', type: 'text', content: 'Hi' }] })
    assert.deepEqual(card.themeColors, { background: '#102030' })
    assert.equal(card.globalFont, 'Jost')
  })

  it('makes a presentation from a template under new ids, with its links and show/hide following them', async () => {
    const template = (await call('POST', '/api/templates', { title: 'Menu', slides: [
      { id: 'menu', elements: [
        { id: 'go', type: 'text', content: '<p><a href="#/s-end">End</a></p>', clickAction: { type: 'slide', slideId: 'end' } },
        { id: 'tab', type: 'shape', clickAction: { type: 'visibility', show: ['panel'] } },
        { id: 'panel', type: 'text', content: '<p>Hi</p>', startHidden: true },
      ] },
      { id: 'end', elements: [] },
    ] })).body
    const made = (await call('POST', '/api/presentations', { templateId: template.id })).body
    const [menu, end] = made.slides
    assert.notEqual(menu.id, 'menu')
    assert.notEqual(end.id, 'end')
    const [go, tab, panel] = menu.elements
    assert.equal(go.content, `<p><a href="#/s-${end.id}">End</a></p>`)
    assert.deepEqual(go.clickAction, { type: 'slide', slideId: end.id })
    assert.notEqual(panel.id, 'panel')
    assert.deepEqual(tab.clickAction, { type: 'visibility', show: [panel.id] })
  })

  it('serves the landing page’s example decks, sandboxed, and as decks to start from', async () => {
    const page = await fetch(base + '/examples/hero/deck')
    assert.equal(page.status, 200)
    const csp = page.headers.get('content-security-policy') || ''
    assert.match(csp, /^sandbox allow-scripts\b/)
    assert.doesNotMatch(csp, /allow-same-origin/)
    assert.match(await page.text(), /Why galaxies spin too fast/)
    assert.equal((await fetch(base + '/examples/nope')).status, 404)
    assert.equal((await fetch(base + '/examples/nope/deck')).status, 404)

    // Each example's own page, around its deck; a self-hosted copy isn't for search engines
    const venn = await fetch(base + '/examples/venn')
    assert.equal(venn.status, 200)
    assert.equal(venn.headers.get('content-security-policy'), null)
    const html = await venn.text()
    assert.match(html, /<h1>Venn diagrams<\/h1>/)
    assert.match(html, /<iframe src="\/examples\/venn\/deck"/)
    assert.match(html, /<meta property="og:image" content="http:\/\/127\.0\.0\.1:\d+\/examples\/thumbs\/venn\.jpg" \/>/)
    assert.match(html, /<meta name="robots" content="noindex" \/>/)
    assert.match(html, /href="\/examples\/chemistry"/)
    assert.equal((await fetch(base + '/examples/hero')).status, 200)
    assert.equal(await (await fetch(base + '/robots.txt')).text(), 'User-agent: *\nDisallow: /\n')
    assert.doesNotMatch(await (await fetch(base + '/sitemap.xml')).text(), /examples/)

    const chemistry = await call('GET', '/api/examples/chemistry')
    assert.equal(chemistry.status, 200)
    assert.deepEqual(chemistry.body.slides.map(s => s.elements.map(e => e.type)), [['periodic'], ['text', 'molecule', 'text']])
    assert.equal(chemistry.body.slides[1].elements[1].src, '/examples/caffeine.sdf')
    for (const slug of ['nope', '__proto__', 'constructor']) assert.equal((await call('GET', `/api/examples/${slug}`)).status, 404, slug)

    // The molecule's file answers the sandboxed page's null origin
    const file = await fetch(base + '/examples/caffeine.sdf', { headers: { Origin: 'null' } })
    assert.equal(file.headers.get('access-control-allow-origin'), '*')
  })

  it('presents a deck with states and a morphing shape', async () => {
    const { id } = (await call('POST', '/api/presentations', { title: 'States' })).body
    const shape = { id: 'dot', type: 'shape', shape: 'circle', x: 0, y: 0, width: 80, height: 80, text: '<b>x</b>', stateSteps: { 2: 'st_star' },
      states: [{ id: 'st_star', name: 'Star', shape: 'star', fill: '#ff0000', duration: 300 }, { id: 'bad"id', fill: 'red' }] }
    const button = { id: 'go', type: 'shape', shape: 'line-arrow', width: 80, height: 20, strokeDasharray: 'dashed', clickAction: { type: 'visibility', set: [{ id: 'dot', state: 'st_star', mode: 'toggle' }] } }
    await call('PUT', `/api/presentations/${id}`, { slides: [{ id: 's1', elements: [shape, button] }] })
    const res = await fetch(`${base}/api/presentations/${id}/present`)
    const html = await res.text()
    assert.equal(res.status, 200)
    assert.match(html, /data-el="dot" data-st-list="st_star" data-st="" data-st-start=""/)
    assert.match(html, /data-action-set="dot:st_star:toggle"/)
    assert.match(html, /<path d="M[^"]+" data-morph=":[^"|]+\|st_star:[^"]+" \/>/)
    assert.match(html, /:where\(\[data-el="dot"\]\[data-st="st_star"\][^{]*\{ --st-dur:300ms/)
    assert.match(html, /<polyline points=/) // line arrows, which the server's own copy used to leave out
    assert.match(html, /stroke-dasharray="/)
    assert.doesNotMatch(html, /bad"id|<b>x<\/b>/)
    assert.match(html, /<span class="fragment" data-fragment-index="2" data-st-steps="dot:st_star" aria-hidden="true"/)
  })

  it('serves uploads by their names, so none can run as this site', async () => {
    const dir = process.env.SLIDES_UPLOADS_DIR
    fs.writeFileSync(path.join(dir, 'pic.svg'), '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')
    fs.writeFileSync(path.join(dir, 'fake.png'), '<script>alert(1)</script>')
    fs.writeFileSync(path.join(dir, 'page.xhtml'), '<html xmlns="http://www.w3.org/1999/xhtml"><script>alert(1)</script></html>')
    fs.writeFileSync(path.join(dir, 'doc.pdf'), '%PDF-1.4')
    const get = async name => (await fetch(`${base}/uploads/${name}`)).headers
    const svg = await get('pic.svg')
    assert.equal(svg.get('content-type'), 'image/svg+xml')
    assert.equal(svg.get('content-security-policy'), 'sandbox')
    const png = await get('fake.png')
    assert.equal(png.get('content-type'), 'image/png')
    assert.equal(png.get('x-content-type-options'), 'nosniff')
    const page = await get('page.xhtml')
    assert.equal(page.get('content-type'), 'application/octet-stream')
    assert.equal(page.get('content-disposition'), 'attachment')
    const pdf = await get('doc.pdf')
    assert.equal(pdf.get('content-type'), 'application/pdf')
    assert.equal(pdf.get('content-security-policy'), null) // PDF viewers won't open in a sandbox
  })

  it('takes STL and GLB models, which a sandboxed deck can then read', async () => {
    const { id } = (await call('POST', '/api/presentations', { title: 'Models' })).body
    const upload = (name, bytes) => {
      const form = new FormData()
      form.append('file', new Blob([bytes]), name)
      return fetch(`${base}/api/presentations/${id}/upload`, { method: 'POST', body: form })
    }
    const glb = Buffer.from('glTF\x02\x00\x00\x00', 'latin1')
    for (const [name, bytes] of [['part.STL', 'solid part\nendsolid part\n'], ['assembly.glb', glb]]) {
      const res = await upload(name, bytes)
      assert.equal(res.status, 200, name)
      const { url } = await res.json()
      const file = await fetch(base + url, { headers: { Origin: 'null' } })
      assert.equal(file.status, 200)
      assert.equal(file.headers.get('access-control-allow-origin'), '*')
      assert.deepEqual(Buffer.from(await file.arrayBuffer()), Buffer.from(bytes))
    }
    // CAD formats the viewer can't read yet
    assert.equal((await upload('part.step', 'ISO-10303-21;')).status, 400)
  })

  it('takes molecular structures, served as downloads a sandboxed deck can read', async () => {
    const { id } = (await call('POST', '/api/presentations', { title: 'Molecules' })).body
    const upload = (name, text) => {
      const form = new FormData()
      form.append('file', new Blob([text], { type: 'text/plain' }), name)
      return fetch(`${base}/api/presentations/${id}/upload`, { method: 'POST', body: form })
    }
    const files = [
      ['1UBQ.pdb', 'HEADER    CHROMOSOMAL PROTEIN\nATOM      1  N   MET A   1      27.340  24.430   2.614  1.00  9.67           N\nEND\n'],
      ['4V6X.cif', 'data_4V6X\n_struct.title "Ribosome"\n'],
      ['caffeine.sdf', '2519\n  -OEChem-\n\n  0  0  0     0  0  0  0  0  0999 V2000\nM  END\n$$$$\n'],
      ['water.xyz', '3\nwater\nO 0 0 0\nH 0.76 0.59 0\nH -0.76 0.59 0\n'],
      ['ligand.mol2', '@<TRIPOS>MOLECULE\nligand\n'],
    ]
    for (const [name, text] of files) {
      const res = await upload(name, text)
      assert.equal(res.status, 200, name)
      const { url } = await res.json()
      const file = await fetch(base + url, { headers: { Origin: 'null' } })
      assert.equal(file.status, 200)
      assert.equal(file.headers.get('access-control-allow-origin'), '*')
      // Never shown as a page on this site
      assert.equal(file.headers.get('content-type'), 'application/octet-stream')
      assert.equal(file.headers.get('content-disposition'), 'attachment')
      assert.equal(await file.text(), text)
    }
  })

  it('answers only this computer, and no other site’s pages', async () => {
    const http = require('http')
    // A raw request, since fetch won't set Host
    const raw = (url, headers = {}, method = 'GET') => new Promise((resolve, reject) => {
      const req = http.request(base + url, { method, headers }, res => { res.resume(); resolve(res.statusCode) })
      req.on('error', reject)
      req.end()
    })
    const port = new URL(base).port
    assert.equal(await raw('/api/presentations'), 200)
    assert.equal(await raw('/api/presentations', { Host: `localhost:${port}` }), 200)
    // A site that points its own name at this computer (DNS rebinding)
    assert.equal(await raw('/api/presentations', { Host: `evil.example:${port}` }), 403)
    assert.equal(await raw('/', { Host: `evil.example:${port}` }), 403)
    // Another site's page, or a sandboxed one
    assert.equal(await raw('/api/presentations', { Origin: 'https://evil.example' }), 403)
    assert.equal(await raw('/api/presentations', { Origin: 'null' }, 'POST'), 403)
    assert.equal(await raw('/api/presentations', { 'Sec-Fetch-Site': 'cross-site' }), 403)
    assert.equal(await raw('/api/presentations', { Origin: base, 'Sec-Fetch-Site': 'same-origin' }), 200)
    // Files a sandboxed deck loads still load
    assert.equal(await raw('/uploads/pic.svg', { Origin: 'null' }), 200)
  })

  it('opens to other names only when told to', () => {
    const { localOnly } = require('../middleware/security')
    const answer = (mw, host) => { let status = 200; mw({ headers: { host }, path: '/' }, { status: s => { status = s; return { type: () => ({ send() {} }) } } }, () => {}); return status }
    assert.equal(answer(localOnly(), '[::1]:3002'), 200)
    assert.equal(answer(localOnly(), 'parallax.lan:3002'), 403)
    assert.equal(answer(localOnly('localhost, parallax.lan'), 'Parallax.LAN:3002'), 200)
  })

  it('sends plugin pages with the sandbox header, and has no community plugins', async () => {
    addFolderPlugin(process.env.SLIDES_DATA_DIR)
    const page = await fetch(`${base}/api/plugins/local-counter/assets/sandbox.html`)
    assert.equal(page.status, 200)
    assert.equal(page.headers.get('content-security-policy'), 'sandbox allow-scripts')
    assert.equal(page.headers.get('x-content-type-options'), 'nosniff')
    const listed = (await call('GET', '/api/plugins')).body
    assert.ok(listed.some(p => p.slug === 'local-counter' && !p.community))
    assert.equal((await call('GET', '/api/plugin-versions/io.github.someone.lorenz/1.0.0/sandbox')).status, 404)
    assert.equal((await call('POST', '/api/plugin-repos/lookup', { url: 'someone/lorenz' })).status, 404)
  })

  it('keeps a theme library in a file of its own', async () => {
    const empty = await call('GET', '/api/themes')
    assert.deepEqual([empty.status, empty.body], [200, []])
    const saved = await call('POST', '/api/themes', { name: 'Lab talks', base: 'white', colors: { accent: '#d62828' } })
    assert.equal(saved.status, 201)
    assert.deepEqual([saved.body.name, saved.body.base, saved.body.version, saved.body.colors], ['Lab talks', 'white', 1, { accent: '#d62828' }])
    const changed = await call('PUT', `/api/themes/${saved.body.id}`, { name: 'Lab talks', base: 'night', css: 'h2 { color: red }' })
    assert.deepEqual([changed.status, changed.body.version, changed.body.base, changed.body.colors, changed.body.css], [200, 2, 'night', undefined, 'h2 { color: red }'])
    assert.equal((await call('POST', '/api/themes', { name: 'x', base: 'neon' })).status, 400)
    assert.match((await call('POST', '/api/themes', { name: 'x', base: 'neon' })).body.error, /base must be one of/)
    assert.deepEqual((await call('GET', '/api/themes')).body.map(t => t.name), ['Lab talks'])
    assert.equal((await call('DELETE', `/api/themes/${saved.body.id}`)).status, 200)
    assert.equal((await call('DELETE', `/api/themes/${saved.body.id}`)).status, 404)
    assert.equal((await call('PUT', `/api/themes/${saved.body.id}`, { name: 'x', base: 'white' })).status, 404)
  })

  it('has no editing with others', async () => {
    const { id } = (await call('POST', '/api/presentations', { title: 'Another' })).body
    for (const [method, url] of [
      ['GET', `/api/presentations/${id}/collaborators`],
      ['POST', `/api/presentations/${id}/invite`],
      ['GET', '/api/invites/5f0c6b9e-4a1d-4c8e-9b7a-2d3e4f5a6b7c'],
      ['POST', '/api/invites/5f0c6b9e-4a1d-4c8e-9b7a-2d3e4f5a6b7c/accept'],
    ]) {
      assert.equal((await call(method, url)).status, 404, `${method} ${url}`)
    }
  })

  it('has no AI collaborator links', async () => {
    const { id } = (await call('POST', '/api/presentations', { title: 'No links' })).body
    for (const [method, url, body] of [
      ['GET', `/api/presentations/${id}/ai-links`],
      ['POST', `/api/presentations/${id}/ai-links`, { name: 'Claude' }],
      ['GET', `/mcp/plx_${'A'.repeat(43)}`],
      ['POST', `/mcp/plx_${'A'.repeat(43)}`, { jsonrpc: '2.0', id: 1, method: 'tools/list' }],
    ]) {
      assert.equal((await call(method, url, body)).status, 404, `${method} ${url}`)
    }
  })

  it('keeps folders for its one person, in its data folder', async () => {
    const talks = await call('POST', '/api/folders', { name: 'Talks' })
    assert.equal(talks.status, 201)
    const year = (await call('POST', '/api/folders', { name: '2026', parentId: talks.body.id })).body
    assert.equal((await call('POST', '/api/folders', { name: 'TALKS' })).status, 409)
    const made = await call('POST', '/api/presentations', { title: 'Filed talk', folderId: talks.body.id })
    assert.equal(made.body.folderId, talks.body.id)
    const folderOf = async title => (await call('GET', '/api/presentations')).body.find(p => p.title === title).folderId

    assert.equal((await call('PUT', `/api/presentations/${made.body.id}/location`, { folderId: year.id })).status, 200)
    assert.equal(await folderOf('Filed talk'), year.id)
    assert.equal((await call('PUT', `/api/presentations/${made.body.id}/location`, { teamId: '5f0c6b9e-4a1d-4c8e-9b7a-2d3e4f5a6b7c' })).status, 404)
    assert.equal((await call('POST', `/api/presentations/${made.body.id}/duplicate`)).body.folderId, year.id)
    assert.equal((await call('PATCH', `/api/folders/${talks.body.id}`, { parentId: year.id })).status, 400)

    // Deleting 2026 moves its talks up into Talks
    assert.equal((await call('DELETE', `/api/folders/${year.id}`)).status, 200)
    assert.equal(await folderOf('Filed talk'), talks.body.id)
    assert.deepEqual((await call('GET', '/api/folders')).body.folders.map(f => f.name), ['Talks'])
  })

  it('has no privacy policy of the hosted site’s', async () => {
    const res = await fetch(`${base}/privacy`)
    assert.doesNotMatch(await res.text(), /<h1>Privacy policy<\/h1>/)
  })

  it('has no security page or security.txt of the hosted site’s', async () => {
    assert.doesNotMatch(await (await fetch(`${base}/security`)).text(), /<h1>Security<\/h1>/)
    assert.doesNotMatch(await (await fetch(`${base}/.well-known/security.txt`)).text(), /^Contact: /m)
  })

  it('has no teams', async () => {
    const token = 'A'.repeat(43)
    for (const [method, url, body] of [
      ['GET', '/api/teams'],
      ['GET', '/api/teams/5f0c6b9e-4a1d-4c8e-9b7a-2d3e4f5a6b7c'],
      ['POST', '/api/teams/5f0c6b9e-4a1d-4c8e-9b7a-2d3e4f5a6b7c/invites', { role: 'member' }],
      ['GET', `/api/team-invites/${token}`],
      ['POST', `/api/team-invites/${token}/accept`],
      ['GET', '/api/admin/teams'],
      ['POST', '/api/admin/teams', { name: 'Lab', ownerEmail: 'a@b.c' }],
    ]) {
      assert.equal((await call(method, url, body)).status, 404, `${method} ${url}`)
    }
  })

  it('keeps a translation service key, checked first and never sent back, and translates with it', async () => {
    const realFetch = globalThis.fetch
    const sent = []
    // DeepL's answers; everything else (this test's own calls) goes through
    globalThis.fetch = async (url, init) => {
      if (!String(url).includes('deepl.com')) return realFetch(url, init)
      sent.push({ url: String(url), auth: init.headers.Authorization, body: init.body ? JSON.parse(init.body) : null })
      if (init.headers.Authorization !== 'DeepL-Auth-Key good:fx') return new Response('{}', { status: 403 })
      if (String(url).endsWith('/usage')) return Response.json({ character_count: 0 })
      return Response.json({ translations: JSON.parse(init.body).text.map(t => ({ text: `[es] ${t}` })) })
    }
    try {
      assert.deepEqual((await call('GET', '/api/translate/config')).body, { deepl: false, google: false })
      assert.equal((await call('POST', '/api/translate', { provider: 'deepl', source: 'en', target: 'es', texts: ['Hi'] })).status, 400)
      const bad = await call('PUT', '/api/translate/config/deepl', { key: 'bad' })
      assert.equal(bad.status, 400)
      assert.match(bad.body.error, /refused the key/)
      assert.equal((await call('PUT', '/api/translate/config/bing', { key: 'x' })).status, 404)
      assert.deepEqual((await call('PUT', '/api/translate/config/deepl', { key: ' good:fx ' })).body, { deepl: true, google: false })
      assert.deepEqual((await call('GET', '/api/translate/config')).body, { deepl: true, google: false })
      const out = await call('POST', '/api/translate', { provider: 'deepl', source: 'en', target: 'es', texts: ['Star', ''] })
      assert.deepEqual(out.body, { texts: ['[es] Star', ''] })
      assert.deepEqual(sent.at(-1).body, { text: ['Star'], source_lang: 'EN', target_lang: 'ES' })
      // Stored encrypted when there's a key to encrypt with; never in a reply
      assert.ok(!JSON.stringify(out.body).includes('good:fx'))
      assert.deepEqual((await call('PUT', '/api/translate/config/deepl', { key: '' })).body, { deepl: false, google: false })
    } finally {
      globalThis.fetch = realFetch
    }
  })
})
