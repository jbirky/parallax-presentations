// The cache of built share and live pages (services/deck-page-cache.js).
// Needs no database.

const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const zlib = require('zlib')
const { createDeckPageCache, sendPage } = require('../services/deck-page-cache')

describe('the deck page cache', () => {
  it('builds a page once for its key, and again for another key', async () => {
    const cache = createDeckPageCache()
    let builds = 0
    const build = html => async () => { builds++; return { html } }
    const a = await cache.get('deck|v1', build('<p>one</p>'))
    const again = await cache.get('deck|v1', build('<p>never built</p>'))
    assert.equal(builds, 1)
    assert.equal(again.html.toString(), '<p>one</p>')
    assert.equal(zlib.gunzipSync(a.gzipped).toString(), '<p>one</p>')
    assert.equal((await cache.get('deck|v2', build('<p>two</p>'))).html.toString(), '<p>two</p>')
    assert.equal(builds, 2)
  })

  it('has views that come in while a page is built wait for that build', async () => {
    const cache = createDeckPageCache()
    let builds = 0
    let finish
    const slow = () => { builds++; return new Promise(resolve => { finish = () => resolve({ html: '<p>built</p>' }) }) }
    const views = Array.from({ length: 20 }, () => cache.get('deck|v1', slow))
    await new Promise(resolve => setImmediate(resolve))
    finish()
    const pages = await Promise.all(views)
    assert.equal(builds, 1)
    assert.ok(pages.every(p => p.html.toString() === '<p>built</p>'))
  })

  it('builds a page again once it is old, and when its build failed', async () => {
    let clock = 0
    const cache = createDeckPageCache({ maxAgeMs: 1000, now: () => clock })
    let builds = 0
    const build = (extra = {}) => async () => { builds++; return { html: `<p>${builds}</p>`, ...extra } }
    await cache.get('k', build())
    clock = 999
    await cache.get('k', build())
    assert.equal(builds, 1)
    clock = 1000
    await cache.get('k', build())
    assert.equal(builds, 2)

    await cache.get('broken', build({ keep: false }))
    await cache.get('broken', build({ keep: false }))
    assert.equal(builds, 4)
    // A failed build isn't kept, and the next one is tried
    await assert.rejects(cache.get('fails', async () => { throw new Error('no data') }), /no data/)
    assert.equal((await cache.get('fails', build())).html.toString(), '<p>5</p>')
  })

  it('drops the pages viewed longest ago past its size', async () => {
    const big = 'x'.repeat(4000)
    const cache = createDeckPageCache({ maxBytes: 3 * 4100 })
    for (const k of ['a', 'b', 'c']) await cache.get(k, async () => ({ html: big + k }))
    await cache.get('a', async () => assert.fail('a is kept'))
    await cache.get('d', async () => ({ html: big + 'd' }))
    let rebuilt = []
    for (const k of ['a', 'b', 'c', 'd']) await cache.get(k, async () => { rebuilt.push(k); return { html: big + k } })
    assert.deepEqual(rebuilt.slice(0, 1), ['b'])
    assert.ok(cache.bytes() <= 3 * 4100)
  })

  it('sends a page gzipped to a browser that takes it, and plain to one that doesn’t', async () => {
    const page = { html: Buffer.from('<p>hi</p>'), gzipped: zlib.gzipSync('<p>hi</p>') }
    const sent = encoding => {
      const headers = {}
      let body = null
      const req = { acceptsEncodings: (...names) => (encoding && names.includes(encoding) ? encoding : 'identity') }
      const res = { setHeader: (k, v) => { headers[k.toLowerCase()] = v }, vary: v => { headers.vary = `${headers.vary}, ${v}` }, send: b => { body = b } }
      sendPage(req, res, page, { 'Content-Type': 'text/html', Vary: 'Accept-Language, Cookie' })
      return { headers, body }
    }
    const zipped = sent('gzip')
    assert.equal(zipped.headers['content-encoding'], 'gzip')
    assert.equal(zipped.headers.vary, 'Accept-Language, Cookie, Accept-Encoding')
    assert.equal(zlib.gunzipSync(zipped.body).toString(), '<p>hi</p>')
    const plain = sent(null)
    assert.equal(plain.headers['content-encoding'], undefined)
    assert.equal(plain.body.toString(), '<p>hi</p>')
  })
})
