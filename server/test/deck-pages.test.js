// Pages built from a deck (share links, live sessions) are served in a
// sandbox, since a deck runs its author's code, and what they load from this
// site answers the null origin a sandboxed page has. Against a real Postgres,
// as helpers.js describes; skipped without TEST_DATABASE_URL.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('crypto')
const { DB, startCloudServer } = require('./helpers')

const skip = DB ? false : 'TEST_DATABASE_URL is not set'
let t, owner, deck

// Sandboxed, with an origin of its own: never allow-same-origin
function assertSandboxed(res) {
  assert.equal(res.status, 200)
  const csp = res.headers.get('content-security-policy') || ''
  assert.match(csp, /^sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox\b/)
  assert.doesNotMatch(csp, /allow-same-origin|allow-top-navigation/)
}

describe('pages built from a deck', { skip }, () => {
  before(async () => {
    t = await startCloudServer()
    owner = t.user('owner')
    deck = await t.createDeck(owner, 'Sandboxed talk', {
      slides: [{ id: 's1', notes: 'SPEAKER ONLY', elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 100, height: 40, content: '<p>Hi</p>' }] }, { id: 's2', elements: [] }],
    })
  })
  after(() => t?.stop())

  it('serves a share link in a sandbox', async () => {
    const { token } = (await t.call(owner, 'POST', `/api/presentations/${deck}/share`)).body
    const res = await fetch(`${t.base}/share/${token}`)
    assertSandboxed(res)
    const html = await res.text()
    assert.match(html, /<p>Hi<\/p>/)
    // Speaker notes stay with whoever presents: anyone with the link opens this
    assert.doesNotMatch(html, /SPEAKER ONLY/)
    const own = await fetch(`${t.base}/api/presentations/${deck}/present`, { headers: { 'X-Test-User': owner } })
    assert.match(await own.text(), /SPEAKER ONLY/)
  })

  it('sends a share link’s page gzipped, built again when the deck changes', async () => {
    const id = await t.createDeck(owner, 'Cached talk', { slides: [{ id: 's1', elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 100, height: 40, content: '<p>First words</p>' }] }] })
    const { token } = (await t.call(owner, 'POST', `/api/presentations/${id}/share`)).body
    const view = () => fetch(`${t.base}/share/${token}`, { headers: { 'Accept-Encoding': 'gzip' } })
    const first = await view()
    assertSandboxed(first)
    assert.equal(first.headers.get('content-encoding'), 'gzip')
    assert.match(first.headers.get('vary'), /Accept-Language, Cookie, Accept-Encoding/)
    assert.match(await first.text(), /First words/)
    assert.match(await (await view()).text(), /First words/)
    const deckNow = (await t.call(owner, 'GET', `/api/presentations/${id}`)).body
    const saved = await t.call(owner, 'PUT', `/api/presentations/${id}`, { version: deckNow.version, slides: [{ id: 's1', elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 100, height: 40, content: '<p>Second words</p>' }] }] })
    assert.equal(saved.status, 200, JSON.stringify(saved.body))
    const after = await (await view()).text()
    assert.match(after, /Second words/)
    assert.doesNotMatch(after, /First words/)
    // and a browser that takes no gzip gets it plain
    const plain = await new Promise((resolve, reject) => require('http').get(`${t.base}/share/${token}`, { headers: { 'Accept-Encoding': 'identity' } }, res => {
      let body = ''
      res.setEncoding('utf8').on('data', c => { body += c }).on('end', () => resolve({ encoding: res.headers['content-encoding'], body }))
    }).on('error', reject))
    assert.equal(plain.encoding, undefined)
    assert.match(plain.body, /Second words/)
  })

  it('gives a new share link after sharing is turned off, and the old one stops', async () => {
    const first = (await t.call(owner, 'POST', `/api/presentations/${deck}/share`)).body.token
    // Turning it on again while it's on keeps the link
    assert.equal((await t.call(owner, 'POST', `/api/presentations/${deck}/share`)).body.token, first)
    await t.call(owner, 'DELETE', `/api/presentations/${deck}/share`)
    const second = (await t.call(owner, 'POST', `/api/presentations/${deck}/share`)).body.token
    assert.notEqual(second, first)
    assert.equal((await fetch(`${t.base}/share/${first}`)).status, 404)
    assertSandboxed(await fetch(`${t.base}/share/${second}`))
  })

  it('serves a live session in a sandbox, and its slide feed to anyone', async () => {
    const { sessionId } = (await t.call(owner, 'POST', `/api/presentations/${deck}/live/start`)).body
    assert.match(sessionId, /^[a-z2-9]{6}$/)
    const page = await fetch(`${t.base}/live/${sessionId}`)
    assertSandboxed(page)
    assert.doesNotMatch(await page.text(), /SPEAKER ONLY/)

    // As the sandboxed page asks: from origin null, not signed in
    const status = await fetch(`${t.base}/api/live/${sessionId}/status`, { headers: { Origin: 'null' } })
    assert.equal(status.status, 200)
    assert.equal(status.headers.get('access-control-allow-origin'), '*')
    assert.equal((await status.json()).currentSlide, 0)

    const stop = new AbortController()
    const stream = await fetch(`${t.base}/api/live/${sessionId}/stream`, { headers: { Origin: 'null' }, signal: stop.signal })
    assert.equal(stream.status, 200)
    assert.equal(stream.headers.get('access-control-allow-origin'), '*')
    const { value } = await stream.body.getReader().read()
    assert.match(Buffer.from(value).toString(), /^data: \{"type":"init","currentSlide":0/)
    stop.abort()

    // Moving the slides takes signing in, as whoever started the session
    const move = await fetch(`${t.base}/api/live/${sessionId}/slide`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"flatIndex":1}' })
    assert.equal(move.status, 401)
    const slide = `/api/live/${sessionId}/slide`
    assert.equal((await t.call(t.user('audience'), 'POST', slide, { flatIndex: 1 })).status, 404)
    assert.equal((await t.call(owner, 'POST', slide, { flatIndex: -1 })).status, 400)
    assert.equal((await t.call(owner, 'POST', slide, { flatIndex: 1.5 })).status, 400)
    assert.equal((await t.call(owner, 'POST', slide, { flatIndex: 1 })).status, 200)
    const after = await (await fetch(`${t.base}/api/live/${sessionId}/status`)).json()
    assert.equal(after.currentSlide, 1)
    await t.call(owner, 'POST', `/api/presentations/${deck}/live/stop`, { sessionId })
  })

  it("shows a share link's content in the viewer's language when the deck is translated into it", async () => {
    const { textHash } = require('../mcp/shared')
    const src = '<p>Good morning</p>'
    const translated = await t.createDeck(owner, 'Morning', {
      lang: 'en', languages: ['es', 'pt-BR'],
      i18n: { es: { title: { t: 'Mañana', s: textHash('Morning') } } },
      slides: [{ id: 's1', elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 300, height: 40, content: src,
        i18n: { es: { content: { t: '<p>Buenos días</p>', s: textHash(src) } }, 'pt-BR': { content: { t: '<p>Bom dia</p>', s: textHash(src) } } } }] }],
    })
    const { token } = (await t.call(owner, 'POST', `/api/presentations/${translated}/share`)).body
    const page = async (query = '', headers = {}) => {
      const res = await fetch(`${t.base}/share/${token}${query}`, { headers })
      assertSandboxed(res)
      assert.match(res.headers.get('vary') || '', /Accept-Language/)
      return res.text()
    }
    const es = await page('?lang=es')
    assert.match(es, /Buenos días/)
    assert.doesNotMatch(es, /Good morning/)
    assert.match(es, /<html[^>]* lang="es"/)
    // the viewer's language: Accept-Language, then the cookie over it; pt finds pt-BR
    assert.match(await page('', { 'Accept-Language': 'fr;q=0.9, es-MX;q=0.8' }), /Buenos días/)
    assert.match(await page('', { 'Accept-Language': 'es', Cookie: 'parallax_locale=pt' }), /Bom dia/)
    // a language it doesn't have: as written
    const de = await page('?lang=de', { 'Accept-Language': 'de' })
    assert.match(de, /Good morning/)
    assert.match(de, /<html[^>]* lang="en"/)
    // ?lang= of the deck's own language wins over the browser's
    assert.match(await page('?lang=en', { 'Accept-Language': 'es' }), /Good morning/)
    // each language it reads in, its own first
    const links = [...es.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(m => [m[1], m[2]])
    assert.deepEqual(links.map(l => l[0]), ['en', 'es', 'pt-BR'])
    assert.ok(links[2][1].endsWith(`/share/${token}?lang=pt-BR`))
    // a deck with no translations has none
    const { token: plain } = (await t.call(owner, 'POST', `/api/presentations/${deck}/share`)).body
    assert.doesNotMatch(await (await fetch(`${t.base}/share/${plain}`)).text(), /hreflang/)

    // the live audience's copy, and an export, too
    const { sessionId } = (await t.call(owner, 'POST', `/api/presentations/${translated}/live/start`)).body
    assert.match(await (await fetch(`${t.base}/live/${sessionId}?lang=es`)).text(), /Buenos días/)
    assert.match(await (await fetch(`${t.base}/live/${sessionId}`, { headers: { 'Accept-Language': 'pt-PT' } })).text(), /Bom dia/)
    assert.match(await (await fetch(`${t.base}/live/${sessionId}`)).text(), /Good morning/)
    await t.call(owner, 'POST', `/api/presentations/${translated}/live/stop`, { sessionId })
    const exported = await fetch(`${t.base}/api/presentations/${translated}/export?lang=es`, { headers: { 'X-Test-User': owner } })
    assert.match(await exported.text(), /Buenos días/)
    // an export follows only an explicit language
    const asWritten = await fetch(`${t.base}/api/presentations/${translated}/export`, { headers: { 'X-Test-User': owner, 'Accept-Language': 'es' } })
    assert.match(await asWritten.text(), /Good morning/)
  })

  it('lets any page load uploads, without credentials, and keeps the API to this site', async () => {
    const boundary = `----parallax${crypto.randomBytes(8).toString('hex')}`
    const png = Buffer.from('89504e470d0a1a0a0000000d4948445200000001000000010806000000'
      + '1f15c4890000000d49444154789c6360000002000100e221bc330000000049454e44ae426082', 'hex')
    const body = Buffer.concat([
      Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="dot.png"\r\nContent-Type: image/png\r\n\r\n`),
      png, Buffer.from(`\r\n--${boundary}--\r\n`),
    ])
    const { url } = (await t.call(owner, 'POST', `/api/presentations/${deck}/upload`, body, { 'Content-Type': `multipart/form-data; boundary=${boundary}` })).body
    const file = await fetch(t.base + url, { headers: { Origin: 'null' } })
    assert.equal(file.status, 200)
    assert.equal(file.headers.get('access-control-allow-origin'), '*')
    assert.equal(file.headers.get('access-control-allow-credentials'), null)

    const api = await fetch(`${t.base}/api/presentations`, { headers: { Origin: 'null', 'X-Test-User': owner } })
    assert.equal(api.headers.get('access-control-allow-origin'), null)
  })

  it('trusts only its own site’s pages and sign-ins, not the other environment’s', async () => {
    // PARALLAX_PUBLIC_URL isn't set, so this server is prod's site
    const from = origin => fetch(`${t.base}/api/presentations`, { headers: { Origin: origin, 'X-Test-User': owner } })
    const own = await from('https://parallax-presentations.com')
    assert.equal(own.status, 200)
    assert.equal(own.headers.get('access-control-allow-origin'), 'https://parallax-presentations.com')
    const dev = await from('https://dev.parallax-presentations.com')
    assert.equal(dev.status, 403)
    assert.equal(dev.headers.get('access-control-allow-origin'), null)
    assert.deepEqual(t.clerkOptions.middleware.authorizedParties, ['https://parallax-presentations.com'])
  })
})
