// Editing the desktop app's copy of a cloud presentation (level 2 of offline
// sync), on this side of the network: the app's own server (self-hosted,
// SLIDES_CLOUD_DIR) opens a copy under its id from its replica
// (services/cloud-replica.js), saves into it, and serves it live at /collab
// (services/local-collab.js) to the app's own pages only. Syncing a replica
// with the site is in sync-feed.test.js. Needs no database; .env isn't read.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const path = require('path')
const os = require('os')
const fs = require('fs')
const Y = require('yjs')
const WebSocket = require('ws')

const serverDir = path.join(__dirname, '..')
const ACCOUNT = { id: '0b5e8a52-1c55-4d8e-9a0e-3a6f7b9c1d2e', email: 'ada@example.org', name: 'Ada' }
const DECK = '3c2e8f60-7f56-4dad-8e4d-1b2a8c9f5e43'
const REFUSED = '4d3f9071-8067-4ebe-9f5e-2c3b9dae6f54'

async function until(check, what, ms = 5000) {
  const end = Date.now() + ms
  for (;;) {
    const value = await check()
    if (value) return value
    if (Date.now() > end) throw new Error(`Timed out waiting for ${what}`)
    await new Promise(resolve => setTimeout(resolve, 20))
  }
}

describe('editing the desktop app’s copy of a cloud presentation', () => {
  let server, base, port, replicas, mirror, deckDoc, HocuspocusProvider
  const opened = []
  const closed = []

  before(async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'parallax-test-'))
    const cloudDir = path.join(tmp, 'cloud')
    for (const key of ['PARALLAX_MODE', 'PARALLAX_DB', 'DATABASE_URL', 'PARALLAX_STORAGE']) delete process.env[key]
    Object.assign(process.env, {
      NODE_ENV: 'test', SLIDES_DATA_DIR: path.join(tmp, 'data'), SLIDES_UPLOADS_DIR: path.join(tmp, 'uploads'), SLIDES_CLOUD_DIR: cloudDir,
    })
    const dotenv = require.resolve('dotenv', { paths: [serverDir] })
    require.cache[dotenv] = { id: dotenv, filename: dotenv, loaded: true, exports: { config: () => ({ parsed: {} }) }, children: [], paths: [] }

    // A copy as electron/cloud-sync.js leaves it: two decks, each with a
    // replica filled from the site; the site has refused the second
    deckDoc = require('../services/deck-doc')
    const decksDir = path.join(cloudDir, ACCOUNT.id, 'decks')
    fs.mkdirSync(decksDir, { recursive: true })
    fs.writeFileSync(path.join(cloudDir, 'state.json'), JSON.stringify({ signedIn: true, account: ACCOUNT }))
    const { createReplicas } = require('../services/cloud-replica')
    replicas = createReplicas({ decksDir: () => decksDir, WebSocket })
    for (const [id, title, refused] of [[DECK, 'Stellar spots', false], [REFUSED, 'Gone talk', true]]) {
      fs.mkdirSync(path.join(decksDir, id), { recursive: true })
      fs.writeFileSync(path.join(decksDir, id, 'meta.json'), JSON.stringify({ id, title, role: 'owner', updatedAt: '2026-12-06T10:00:00.000Z', stamp: 'x', files: {}, slideCount: 1, refused }))
      const held = replicas.acquire(id)
      deckDoc.loadDeck(held.doc, deckDoc.withIds({ title, slides: [{ id: 's1', elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 100, height: 40, content: '<p>Hi</p>' }] }] }))
      held.release()
    }

    mirror = require('../services/cloud-mirror')
    mirror.setBridge({
      status: () => ({ signedIn: true, account: ACCOUNT, syncing: false, offline: false }),
      replicas,
      openLive: id => opened.push(id),
      closeLive: id => closed.push(id),
    })
    const { app, attachLiveEditing } = require('../index.js')
    server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)) })
    attachLiveEditing(server)
    port = server.address().port
    base = `http://127.0.0.1:${port}`
    ;({ HocuspocusProvider } = require('@hocuspocus/provider'))
  })
  after(() => {
    replicas?.closeAll()
    server?.close()
  })

  const call = async (method, url, body) => {
    const res = await fetch(base + url, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
    const text = await res.text()
    let json = null
    try { json = JSON.parse(text) } catch {}
    return { status: res.status, body: json }
  }

  // The editor's connection (utils/liveDeck.js), from one of the app's pages
  const PageSocket = origin => class extends WebSocket {
    constructor(url, protocols) { super(url, protocols, { origin }) }
  }
  function connect(id, origin = `http://127.0.0.1:${port}`) {
    const doc = new Y.Doc()
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Not synced')), 5000)
      const provider = new HocuspocusProvider({
        url: `ws://127.0.0.1:${port}/collab`, name: id, document: doc, token: null, WebSocketPolyfill: PageSocket(origin),
        onSynced: ({ state }) => { if (state) { clearTimeout(timer); resolve({ doc, provider }) } },
        onAuthenticationFailed: () => { clearTimeout(timer); provider.destroy(); reject(new Error('Refused')) },
      })
    })
  }
  const rename = (doc, title) => doc.transact(() => { const prev = deckDoc.readDeck(doc); deckDoc.writeDeck(doc, prev, { ...prev, title }) })

  it('opens a copy under its id, from its replica, marked as a copy to edit live', async () => {
    const res = await call('GET', `/api/presentations/${DECK}`)
    assert.equal(res.status, 200)
    assert.equal(res.body.id, DECK)
    assert.equal(res.body.title, 'Stellar spots')
    assert.equal(res.body.slides[0].elements[0].content, '<p>Hi</p>')
    assert.deepEqual(res.body.cloudCopy, { role: 'owner', refused: false })
    // Not among the app's own presentations
    assert.equal((await call('GET', '/api/presentations')).body.some(p => p.id === DECK), false)
  })

  it('lists which copies open in the editor, and which have changes not yet synced', async () => {
    const { body } = await call('GET', '/api/cloud')
    const byId = Object.fromEntries(body.decks.map(d => [d.id, d]))
    assert.equal(byId[DECK].editable, true)
    assert.equal(byId[REFUSED].editable, false)
    assert.equal(byId[REFUSED].refused, true)
    // Filled here in this test, so not yet confirmed by a site
    assert.equal(byId[DECK].unsent, true)
  })

  it('edits it live: changes go into the replica, and the site’s come back', async () => {
    const editor = await connect(DECK)
    assert.equal(deckDoc.readDeck(editor.doc).title, 'Stellar spots')
    assert.deepEqual(opened, [DECK])

    rename(editor.doc, 'Edited here')
    await until(() => replicas.deck(DECK).title === 'Edited here', 'the edit in the replica')
    // On disk: another instance reading the log sees it
    const { createReplicas } = require('../services/cloud-replica')
    const fresh = createReplicas({ decksDir: () => path.join(process.env.SLIDES_CLOUD_DIR, ACCOUNT.id, 'decks') })
    assert.equal(fresh.deck(DECK).title, 'Edited here')

    // What a sync brings from the site reaches the editor
    const held = replicas.acquire(DECK)
    const site = new Y.Doc()
    Y.applyUpdate(site, Y.encodeStateAsUpdate(held.doc))
    rename(site, 'Renamed on the site')
    Y.applyUpdate(held.doc, Y.encodeStateAsUpdate(site, Y.encodeStateVector(held.doc)), 'the site')
    held.release()
    await until(() => deckDoc.readDeck(editor.doc).title === 'Renamed on the site', 'the site’s edit in the editor')

    editor.provider.destroy()
    await until(() => closed.includes(DECK), 'the copy to be closed', 10000)
  })

  it('saves a copy through the API into its replica', async () => {
    const before = (await call('GET', `/api/presentations/${DECK}`)).body
    const res = await call('PUT', `/api/presentations/${DECK}`, { ...before, title: 'Saved by PUT' })
    assert.equal(res.status, 200)
    assert.equal(replicas.deck(DECK).title, 'Saved by PUT')
    assert.equal(replicas.deck(DECK).cloudCopy, undefined)
  })

  it('shows a copy the site refused, without taking changes', async () => {
    const editor = await connect(REFUSED)
    rename(editor.doc, 'Changed anyway')
    await new Promise(resolve => setTimeout(resolve, 200))
    assert.equal(replicas.deck(REFUSED).title, 'Gone talk')
    assert.equal((await call('PUT', `/api/presentations/${REFUSED}`, { title: 'Nope' })).status, 404)
    editor.provider.destroy()
  })

  it('saves a copy the site refused as a new presentation of the app’s own, with its files, and lets the copy go', async () => {
    // The copy holds a picture the deck shows
    const root = path.join(process.env.SLIDES_CLOUD_DIR, ACCOUNT.id)
    const picture = Buffer.from('not really a png')
    const sha = require('crypto').createHash('sha256').update(picture).digest('hex')
    fs.mkdirSync(path.join(root, 'blobs'), { recursive: true })
    fs.writeFileSync(path.join(root, 'blobs', sha), picture)
    const metaPath = path.join(root, 'decks', REFUSED, 'meta.json')
    fs.writeFileSync(metaPath, JSON.stringify({ ...JSON.parse(fs.readFileSync(metaPath, 'utf8')), files: { 'gone/pic.png': sha, '../escape.png': sha } }))
    // A copy still in the account isn't one to save this way
    assert.equal((await call('POST', `/api/cloud/decks/${DECK}/save-as-new`)).status, 409)

    const res = await until(async () => {
      const r = await call('POST', `/api/cloud/decks/${REFUSED}/save-as-new`)
      return r.status === 201 && r
    }, 'the copy to be saved')
    assert.equal(res.body.title, 'Gone talk')
    assert.notEqual(res.body.id, REFUSED)
    const saved = (await call('GET', `/api/presentations/${res.body.id}`)).body
    assert.equal(saved.slides[0].elements[0].content, '<p>Hi</p>')
    assert.equal(saved.cloudCopy, undefined)
    assert.deepEqual(fs.readFileSync(path.join(process.env.SLIDES_UPLOADS_DIR, 'gone', 'pic.png')), picture)
    assert.equal(fs.existsSync(path.join(process.env.SLIDES_UPLOADS_DIR, '..', 'escape.png')), false)
    // and the copy is gone
    assert.deepEqual(res.body.decks.map(d => d.id), [DECK])
    assert.equal(replicas.exists(REFUSED), false)
    assert.equal((await call('POST', `/api/cloud/decks/${REFUSED}/save-as-new`)).status, 404)
  })

  it('lets only the app’s own pages connect', async () => {
    const tryOrigin = (origin, host = `127.0.0.1:${port}`) => new Promise(resolve => {
      const ws = new WebSocket(`ws://127.0.0.1:${port}/collab`, { origin, headers: { host } })
      ws.on('open', () => { ws.close(); resolve('open') })
      ws.on('unexpected-response', (req, res) => resolve(res.statusCode))
      ws.on('error', () => resolve('error'))
    })
    assert.equal(await tryOrigin('https://evil.example'), 403)
    assert.equal(await tryOrigin(undefined), 403)
    // A name that leads here (DNS rebinding) isn't one of the app's
    assert.equal(await tryOrigin(`http://evil.example:${port}`, `evil.example:${port}`), 403)
    assert.equal(await tryOrigin(`http://localhost:${port}`, `localhost:${port}`), 'open')
  })

  it('refuses a presentation the copy doesn’t hold', async () => {
    await assert.rejects(connect('5e4fa182-9178-4fcf-8a6f-3d4caebf7a65'))
  })
})
