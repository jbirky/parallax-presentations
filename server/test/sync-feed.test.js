// The desktop app's offline copy (services/sync-feed.js): it signs in as an
// OAuth app of its own (software_id parallax-desktop, a loopback redirect on
// any port), then reads the manifest, presentations and their files with
// that access token. Against the Postgres in TEST_DATABASE_URL, with Better
// Auth as the provider; needs Node 22.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('crypto')
const fs = require('fs')
const path = require('path')
const { DB, startCloudServer, BETTER_AUTH_TEST_SECRET } = require('./helpers')
const { uploadRefs } = require('../services/sync-feed')

const nodeMajor = Number(process.versions.node.split('.')[0])
const skip = !DB ? 'TEST_DATABASE_URL is not set' : nodeMajor < 22 ? 'Better Auth needs Node 22' : false

const ORIGIN = 'https://parallax-presentations.com'
const b64u = buf => Buffer.from(buf).toString('base64url')
const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8cfc0f01f0005000201a5e2b6e30000000049454e44ae426082', 'hex')

describe('which files a deck points at', () => {
  it('finds /uploads paths anywhere in the deck, and nothing that leads out', () => {
    const deck = {
      slides: [{ elements: [
        { type: 'image', src: '/uploads/abc/pic.png' },
        { type: 'text', content: '<img src="/uploads/abc/two.jpg">' },
        { type: 'html', content: 'fetch("/uploads/../../etc/passwd")' },
      ] }],
      themeCss: '@font-face { src: url(/uploads/fonts/Plex.woff2) }',
    }
    assert.deepEqual([...uploadRefs(deck)].sort(), ['abc/pic.png', 'abc/two.jpg', 'fonts/Plex.woff2'])
  })
})

describe('the desktop app’s offline copy', { skip }, () => {
  let t, ctx
  before(async () => {
    t = await startCloudServer({ env: { AUTH_PROVIDER: 'better-auth', BETTER_AUTH_SECRET: BETTER_AUTH_TEST_SECRET } })
    ctx = await require('../auth').getAuth().$context
  })
  after(async () => { await t?.stop() })

  const local = url => url.replace(ORIGIN, t.base)
  async function signedIn(name) {
    const user = await ctx.test.saveUser(ctx.test.createUser({ email: `${t.user(name)}@test.local`, name, emailVerified: true }))
    const { headers } = await ctx.test.login({ userId: user.id })
    const cookie = headers.get('cookie')
    const { token } = await (await fetch(`${t.base}/api/session-token`, { headers: { cookie } })).json()
    return { user, cookie, api: token }
  }
  async function call(token, method, url, body) {
    const res = await fetch(t.base + url, {
      method, headers: { authorization: `Bearer ${token}`, ...(body !== undefined && { 'content-type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    const text = await res.text()
    let json = null
    try { json = JSON.parse(text) } catch {}
    return { status: res.status, body: json, text, headers: res.headers }
  }

  // The desktop app's sign-in (electron/cloud-sync.js): register as a native
  // app, then PKCE through the browser, on a port of its own
  async function signInDevice(person, { software = 'parallax-desktop', name = 'Parallax for Linux on test-box' } = {}) {
    const reg = await fetch(`${t.base}/api/auth/oauth2/register`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        client_name: name, ...(software && { software_id: software }), application_type: 'native',
        redirect_uris: ['http://127.0.0.1/callback'], grant_types: ['authorization_code', 'refresh_token'],
        response_types: ['code'], token_endpoint_auth_method: 'none',
      }),
    })
    const client = await reg.json()
    assert.equal(reg.status, 201, JSON.stringify(client))
    const redirect = 'http://127.0.0.1:53127/callback'
    const verifier = b64u(crypto.randomBytes(32))
    const url = new URL(`${t.base}/api/auth/oauth2/authorize`)
    Object.entries({
      response_type: 'code', client_id: client.client_id, redirect_uri: redirect, scope: 'openid profile email offline_access',
      state: 's', code_challenge: b64u(crypto.createHash('sha256').update(verifier).digest()), code_challenge_method: 'S256', resource: `${ORIGIN}/mcp`,
    }).forEach(([k, v]) => url.searchParams.set(k, v))
    const res = await fetch(url, { redirect: 'manual', headers: { accept: 'text/html', 'sec-fetch-mode': 'navigate', cookie: person.cookie } })
    const to = res.status === 302 ? res.headers.get('location') : (await res.json().catch(() => ({}))).url
    assert.ok(to, `authorize answered ${res.status}`)
    const toConsent = new URL(to, ORIGIN)
    assert.equal(toConsent.pathname, '/oauth/consent')
    const agreed = await (await fetch(`${t.base}/api/auth/oauth2/consent`, {
      method: 'POST', headers: { cookie: person.cookie, origin: ORIGIN, 'content-type': 'application/json' },
      body: JSON.stringify({ accept: true, oauth_query: toConsent.search.slice(1) }),
    })).json()
    const code = new URL(agreed.url).searchParams.get('code')
    const tokens = await (await fetch(local(`${ORIGIN}/api/auth/oauth2/token`), {
      method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirect, client_id: client.client_id, code_verifier: verifier, resource: `${ORIGIN}/mcp` }),
    })).json()
    assert.ok(tokens.access_token, JSON.stringify(tokens))
    assert.ok(tokens.refresh_token)
    return { client, ...tokens }
  }

  let ada, bea, device, own, shared, theirs, file
  it('signs the desktop app in from the browser and lists it as a computer', async () => {
    ada = await signedIn('ada')
    bea = await signedIn('bea')
    device = await signInDevice(ada)
    // It reads nothing until it asks, so ask once: it becomes a device row
    assert.equal((await call(device.access_token, 'GET', '/api/sync/manifest')).status, 200)
    const { body } = await call(ada.api, 'GET', '/api/me/ai-tokens')
    const row = body.apps.find(a => a.name === 'Parallax for Linux on test-box')
    assert.equal(row.device, true)
    assert.equal(row.host, '')
  })

  it('lists what the copy holds: own decks and those shared with the person, not others', async () => {
    own = (await call(ada.api, 'POST', '/api/presentations', { title: 'Own talk' })).body.id
    theirs = (await call(bea.api, 'POST', '/api/presentations', { title: 'Bea alone' })).body.id
    shared = (await call(bea.api, 'POST', '/api/presentations', { title: 'Bea shares' })).body.id
    const { inviteToken } = (await call(bea.api, 'POST', `/api/presentations/${shared}/invite`)).body
    assert.equal((await call(ada.api, 'POST', `/api/invites/${inviteToken}/accept`)).status, 200)

    const res = await call(device.access_token, 'GET', '/api/sync/manifest')
    assert.equal(res.status, 200)
    assert.equal(res.body.account.email, `${t.user('ada')}@test.local`)
    const byId = Object.fromEntries(res.body.decks.map(d => [d.id, d]))
    assert.equal(byId[own].role, 'owner')
    assert.equal(byId[shared].role, 'editor')
    assert.equal(byId[theirs], undefined)
    assert.match(byId[own].stamp, /^[0-9a-f]{24}$/)

    // Unchanged: 304 with the same ETag
    const again = await fetch(`${t.base}/api/sync/manifest`, { headers: { authorization: `Bearer ${device.access_token}`, 'if-none-match': res.headers.get('etag') } })
    assert.equal(again.status, 304)
  })

  it('gives a deck with the files it points at, and only those files', async () => {
    const userId = (await t.pool.query('SELECT id FROM users WHERE auth_id = $1', [ada.user.id])).rows[0].id
    file = `${own}/pic.png`
    fs.mkdirSync(path.join(process.env.SLIDES_UPLOADS_DIR, own), { recursive: true })
    fs.writeFileSync(path.join(process.env.SLIDES_UPLOADS_DIR, file), PNG)
    const sha = crypto.createHash('sha256').update(PNG).digest('hex')
    await t.pool.query(
      'INSERT INTO uploads (presentation_id, user_id, filename, storage_key, content_type, size_bytes, file_hash) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [own, userId, file, `local:${file}`, 'image/png', PNG.length, sha])
    // A file of Bea's the deck doesn't point at
    await t.pool.query(
      'INSERT INTO uploads (presentation_id, user_id, filename, storage_key, content_type, size_bytes) VALUES ($1, NULL, $2, $3, $4, $5)',
      [theirs, `${theirs}/secret.png`, `local:${theirs}/secret.png`, 'image/png', 4])
    const deck = (await call(ada.api, 'GET', `/api/presentations/${own}`)).body
    const before = (await call(device.access_token, 'GET', '/api/sync/manifest')).body.decks.find(d => d.id === own).stamp
    const saved = await call(ada.api, 'PUT', `/api/presentations/${own}`, {
      ...deck, slides: [{ id: 's1', elements: [{ id: 'e1', type: 'image', x: 0, y: 0, width: 100, height: 100, src: `/uploads/${file}` }] }],
    })
    assert.equal(saved.status, 200, saved.text)
    const after = (await call(device.access_token, 'GET', '/api/sync/manifest')).body.decks.find(d => d.id === own).stamp
    assert.notEqual(after, before)

    const got = await call(device.access_token, 'GET', `/api/sync/decks/${own}`)
    assert.equal(got.status, 200, got.text)
    assert.equal(got.body.role, 'owner')
    assert.equal(got.body.deck.slides[0].elements[0].src, `/uploads/${file}`)
    assert.deepEqual(got.body.files, [{ name: file, sha256: sha, size: PNG.length }])

    const bytes = await fetch(`${t.base}/api/sync/decks/${own}/files/${file}`, { headers: { authorization: `Bearer ${device.access_token}` } })
    assert.equal(bytes.status, 200)
    assert.deepEqual(Buffer.from(await bytes.arrayBuffer()), PNG)
    // Not a file the deck doesn't point at, nor another person's deck
    assert.equal((await call(device.access_token, 'GET', `/api/sync/decks/${own}/files/${theirs}/secret.png`)).status, 404)
    assert.equal((await call(device.access_token, 'GET', `/api/sync/decks/${theirs}`)).status, 404)
    assert.equal((await call(device.access_token, 'GET', `/api/sync/decks/${shared}`)).status, 200)
  })

  it('keeps the desktop app’s sign-in to the copy, and other sign-ins out of it', async () => {
    // Not /mcp
    const mcp = await fetch(`${t.base}/mcp`, {
      method: 'POST', headers: { authorization: `Bearer ${device.access_token}`, 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 't', version: '1' } } }),
    })
    assert.equal(mcp.status, 403)
    // An AI app's sign-in doesn't read the copy, nor a session's token
    const agent = await signInDevice(ada, { software: null, name: 'Some agent' })
    assert.equal((await call(agent.access_token, 'GET', '/api/sync/manifest')).status, 403)
    assert.equal((await call(ada.api, 'GET', '/api/sync/manifest')).status, 401)
    assert.equal((await call('nonsense', 'GET', '/api/sync/manifest')).status, 401)
  })

  // Level 2: the app's own copy of each deck's document (services/cloud-replica.js)
  it('keeps a replica of each deck in step with the site, both ways, with a version before its edits', async () => {
    const os = require('os')
    const WebSocket = require('ws')
    const { createReplicas } = require('../services/cloud-replica')
    const { readDeck, writeDeck } = require('../services/deck-doc')
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'parallax-replica-'))
    const url = `${t.base.replace(/^http/, 'ws')}/collab`
    const token = device.access_token
    let replicas = createReplicas({ decksDir: () => dir, WebSocket })

    // First sync: filled from the site's document; Bea's own deck is refused
    assert.deepEqual(await replicas.sync([own, shared, theirs], { url, token }), { [own]: 'synced', [shared]: 'synced', [theirs]: 'refused' })
    assert.equal(replicas.deck(own).slides[0].elements[0].src, `/uploads/${file}`)
    assert.equal(replicas.deck(shared).title, 'Bea shares')
    assert.equal(replicas.deck(theirs), null)
    assert.equal(replicas.editedSince(own), null)

    // Edited here with no network, then the app restarts: the edit is kept
    const held = replicas.acquire(own)
    held.doc.transact(() => { const prev = readDeck(held.doc); writeDeck(held.doc, prev, { ...prev, title: 'Edited offline' }) })
    held.release()
    assert.ok(replicas.editedSince(own))
    replicas.closeAll()
    replicas = createReplicas({ decksDir: () => dir, WebSocket })
    assert.equal(replicas.deck(own).title, 'Edited offline')

    // Meanwhile on the site, another slide
    const onSite = (await call(ada.api, 'GET', `/api/presentations/${own}`)).body
    assert.equal(onSite.title, 'Own talk')
    const put = await call(ada.api, 'PUT', `/api/presentations/${own}`, { ...onSite, slides: [...onSite.slides, { id: 's2', elements: [] }] })
    assert.equal(put.status, 200, put.text)
    const versions = async () => (await t.pool.query('SELECT label FROM snapshots WHERE presentation_id = $1 ORDER BY created_at', [own])).rows.map(r => r.label)
    const before = await versions()

    // Back online: both edits on both sides
    assert.deepEqual(await replicas.sync([own], { url, token }), { [own]: 'synced' })
    assert.equal(replicas.editedSince(own), null)
    assert.deepEqual(replicas.deck(own).slides.map(s => s.id), ['s1', 's2'])
    const merged = (await call(ada.api, 'GET', `/api/presentations/${own}`)).body
    assert.equal(merged.title, 'Edited offline')
    assert.deepEqual(merged.slides.map(s => s.id), ['s1', 's2'])

    // A version from before the edits, named for the computer, holding the site's deck as it was
    const after = await versions()
    assert.deepEqual(after.slice(before.length), ['Before edits from Parallax for Linux on test-box'])
    const { rows: [version] } = await t.pool.query('SELECT data FROM snapshots WHERE presentation_id = $1 AND label LIKE $2', [own, 'Before edits from%'])
    assert.equal(version.data.title, 'Own talk')

    // Nothing new to send: no new version; another edit soon after: none either (a quiet spell first)
    assert.deepEqual(await replicas.sync([own], { url, token }), { [own]: 'synced' })
    const again = replicas.acquire(own)
    again.doc.transact(() => { const prev = readDeck(again.doc); writeDeck(again.doc, prev, { ...prev, title: 'Edited twice' }) })
    again.release()
    assert.deepEqual(await replicas.sync([own], { url, token }), { [own]: 'synced' })
    assert.equal((await call(ada.api, 'GET', `/api/presentations/${own}`)).body.title, 'Edited twice')
    assert.deepEqual(await versions(), after)
    replicas.closeAll()
    fs.rmSync(dir, { recursive: true, force: true })
  })

  it('keeps what lost when the same field changed offline and on the site, for whoever opens the deck next', async () => {
    const os = require('os')
    const WebSocket = require('ws')
    const Y = require('yjs')
    const { createReplicas } = require('../services/cloud-replica')
    const { readDeck, writeDeck } = require('../services/deck-doc')
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'parallax-replica-'))
    const url = `${t.base.replace(/^http/, 'ws')}/collab`
    const token = device.access_token
    const replicas = createReplicas({ decksDir: () => dir, WebSocket, deviceName: 'Test laptop' })
    const edit = (id, change) => { const held = replicas.acquire(id); held.doc.transact(() => { const prev = readDeck(held.doc); writeDeck(held.doc, prev, change(prev)) }); held.release() }
    assert.deepEqual(await replicas.sync([own], { url, token }), { [own]: 'synced' })
    const imageId = replicas.deck(own).slides[0].elements[0].id

    // Offline: the title, and the picture moved
    edit(own, d => ({ ...d, title: 'Offline title', slides: d.slides.map((sl, i) => i ? sl : { ...sl, elements: sl.elements.map(el => ({ ...el, x: 321 })) }) }))
    // On the site: the title too, and the picture deleted
    const onSite = (await call(ada.api, 'GET', `/api/presentations/${own}`)).body
    const put = await call(ada.api, 'PUT', `/api/presentations/${own}`, { ...onSite, title: 'Site title', slides: onSite.slides.map((sl, i) => i ? sl : { ...sl, elements: [] }) })
    assert.equal(put.status, 200, put.text)

    assert.deepEqual(await replicas.sync([own], { url, token }), { [own]: 'synced' })
    const held = replicas.acquire(own)
    const conflicts = held.doc.getMap('conflicts').toJSON()
    held.release()
    assert.deepEqual(Object.keys(conflicts).sort(), ['deck', `element:${imageId}:deleted`])
    const title = conflicts.deck.fields.title
    assert.equal(title.offline, 'Offline title')
    assert.equal(title.online, 'Site title')
    assert.equal(title.kept, replicas.deck(own).title === 'Offline title' ? 'offline' : 'online')
    assert.equal(conflicts.deck.device, 'Test laptop')
    const gone = conflicts[`element:${imageId}:deleted`]
    assert.equal(gone.deleted.by, 'online')
    assert.equal(gone.deleted.item.x, 321)
    assert.equal(gone.deleted.index, 0)
    assert.equal(gone.slideId, 's1')
    // Not in the deck's JSON
    assert.equal(replicas.deck(own).conflicts, undefined)
    assert.equal((await call(ada.api, 'GET', `/api/presentations/${own}`)).body.conflicts, undefined)

    // On the site's document too: another computer's first sync has them
    const other = fs.mkdtempSync(path.join(os.tmpdir(), 'parallax-replica-'))
    const elsewhere = createReplicas({ decksDir: () => other, WebSocket })
    assert.deepEqual(await elsewhere.sync([own], { url, token }), { [own]: 'synced' })
    const there = elsewhere.acquire(own)
    assert.deepEqual(Object.keys(there.doc.getMap('conflicts').toJSON()).sort(), ['deck', `element:${imageId}:deleted`])
    there.release()

    // Edits that don't clash: no conflict
    edit(own, d => ({ ...d, footer: 'Offline footer' }))
    const site2 = (await call(ada.api, 'GET', `/api/presentations/${own}`)).body
    await call(ada.api, 'PUT', `/api/presentations/${own}`, { ...site2, subtitle: 'Site subtitle' })
    const clear = replicas.acquire(own)
    clear.doc.transact(() => clear.doc.getMap('conflicts').clear())
    clear.release()
    assert.deepEqual(await replicas.sync([own], { url, token }), { [own]: 'synced' })
    const after = replicas.acquire(own)
    assert.deepEqual(after.doc.getMap('conflicts').toJSON(), {})
    after.release()
    void Y
    replicas.closeAll()
    elsewhere.closeAll()
    fs.rmSync(dir, { recursive: true, force: true })
    fs.rmSync(other, { recursive: true, force: true })
  })

  it('keeps a deck open in the desktop editor connected, sending edits both ways as they happen', async () => {
    const os = require('os')
    const WebSocket = require('ws')
    const { createReplicas } = require('../services/cloud-replica')
    const { readDeck, writeDeck } = require('../services/deck-doc')
    const { until } = require('./helpers')
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'parallax-replica-'))
    const url = `${t.base.replace(/^http/, 'ws')}/collab`
    const replicas = createReplicas({ decksDir: () => dir, WebSocket })
    const rename = (doc, title) => doc.transact(() => { const prev = readDeck(doc); writeDeck(doc, prev, { ...prev, title }) })
    const siteTitle = async () => (await call(ada.api, 'GET', `/api/presentations/${shared}`)).body.title
    assert.deepEqual(await replicas.sync([shared], { url, token: device.access_token }), { [shared]: 'synced' })

    // Edited offline, then opened in the editor: connecting sends it
    const held = replicas.acquire(shared)
    rename(held.doc, 'Offline, then opened')
    const close = replicas.connect(shared, { url, token: () => device.access_token })
    assert.equal(replicas.isConnected(shared), true)
    await until(async () => (await siteTitle()) === 'Offline, then opened', 'the offline edit on the site')
    await until(() => replicas.editedSince(shared) === null, 'the edit to be confirmed')

    // While open: an edit here reaches the site, and the site's reaches here
    rename(held.doc, 'Typed in the desktop editor')
    await until(async () => (await siteTitle()) === 'Typed in the desktop editor', 'the live edit on the site')
    const onSite = (await call(bea.api, 'GET', `/api/presentations/${shared}`)).body
    assert.equal((await call(bea.api, 'PUT', `/api/presentations/${shared}`, { ...onSite, slides: [...onSite.slides, { id: 'from-bea', elements: [] }] })).status, 200)
    await until(() => readDeck(held.doc).slides.some(s => s.id === 'from-bea'), 'Bea’s slide in the replica')

    // A background sync leaves an open deck to its connection
    assert.deepEqual(await replicas.sync([shared], { url, token: device.access_token }), { [shared]: 'synced' })
    close()
    held.release()
    assert.equal(replicas.isConnected(shared), false)
    replicas.closeAll()
    fs.rmSync(dir, { recursive: true, force: true })
  })

  it('notes conflicts with edits made while a deck open in the editor was offline', async () => {
    const os = require('os')
    const net = require('net')
    const WebSocket = require('ws')
    const { createReplicas } = require('../services/cloud-replica')
    const { readDeck, writeDeck } = require('../services/deck-doc')
    const { until } = require('./helpers')
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'parallax-replica-'))
    const replicas = createReplicas({ decksDir: () => dir, WebSocket, deviceName: 'Test laptop' })
    const rename = (doc, title) => doc.transact(() => { const prev = readDeck(doc); writeDeck(doc, prev, { ...prev, title }) })
    const siteDeck = async () => (await call(bea.api, 'GET', `/api/presentations/${shared}`)).body

    // The network, as a proxy that can be cut and restored on one port
    const target = new URL(t.base)
    const links = new Set()
    let proxy = null
    let port = 0
    const up = () => new Promise(resolve => {
      proxy = net.createServer(client => {
        const server = net.connect(Number(target.port), target.hostname)
        client.pipe(server).pipe(client)
        const pair = { client, server }
        links.add(pair)
        const end = () => { client.destroy(); server.destroy(); links.delete(pair) }
        client.on('error', end).on('close', end)
        server.on('error', end).on('close', end)
      })
      proxy.listen(port, '127.0.0.1', () => { port = proxy.address().port; resolve() })
    })
    const down = () => new Promise(resolve => {
      for (const { client, server } of links) { client.destroy(); server.destroy() }
      links.clear()
      proxy.close(() => resolve())
    })
    await up()
    const url = `ws://127.0.0.1:${port}/collab`

    assert.deepEqual(await replicas.sync([shared], { url, token: device.access_token }), { [shared]: 'synced' })
    const held = replicas.acquire(shared)
    const close = replicas.connect(shared, { url, token: () => device.access_token })
    rename(held.doc, 'Live before the train')
    await until(async () => (await siteDeck()).title === 'Live before the train', 'the live edit on the site')
    await until(() => replicas.editedSince(shared) === null, 'the edit to be confirmed')

    // Offline: the title changed here, and on the site by Bea
    await down()
    await new Promise(r => setTimeout(r, 200))
    rename(held.doc, 'Changed on the train')
    const onSite = await siteDeck()
    assert.equal((await call(bea.api, 'PUT', `/api/presentations/${shared}`, { ...onSite, title: 'Changed in the office' })).status, 200)

    // Back: merged, with the conflict noted on both sides
    await up()
    const conflict = await until(() => held.doc.getMap('conflicts').get('deck'), 'the conflict', 15000)
    assert.equal(conflict.fields.title.offline, 'Changed on the train')
    assert.equal(conflict.fields.title.online, 'Changed in the office')
    await until(() => replicas.editedSince(shared) === null, 'the edits to be confirmed', 15000)
    const merged = readDeck(held.doc).title
    assert.equal((await siteDeck()).title, merged)
    assert.equal(conflict.fields.title.kept, merged === 'Changed on the train' ? 'offline' : 'online')

    close()
    held.release()
    replicas.closeAll()
    await down()
    fs.rmSync(dir, { recursive: true, force: true })
  })

  it('takes a file added to a deck on the computer, under the name the app gave it', async () => {
    const put = (deckId, file, bytes, sha = crypto.createHash('sha256').update(bytes).digest('hex')) => fetch(`${t.base}/api/sync/uploads/${deckId}/${file}`, {
      method: 'PUT', body: bytes,
      headers: { authorization: `Bearer ${device.access_token}`, 'content-type': 'application/octet-stream', 'x-content-sha256': sha },
    })
    const name = `${crypto.randomUUID()}.png`
    const sha = crypto.createHash('sha256').update(PNG).digest('hex')

    // Checked against its SHA-256
    assert.equal((await put(own, name, PNG, 'a'.repeat(64))).status, 400)
    const res = await put(own, name, PNG)
    assert.equal(res.status, 201, await res.clone().text())
    assert.deepEqual(await res.json(), { url: `/uploads/${own}/${name}` })
    const { rows: [row] } = await t.pool.query('SELECT presentation_id, file_hash, size_bytes, content_type FROM uploads WHERE filename = $1', [`${own}/${name}`])
    assert.equal(row.presentation_id, own)
    assert.equal(row.file_hash, sha)
    assert.equal(Number(row.size_bytes), PNG.length)
    assert.equal(row.content_type, 'image/png')
    // Served as any upload is
    const served = await fetch(`${t.base}/uploads/${own}/${name}`)
    assert.equal(served.status, 200)
    assert.deepEqual(Buffer.from(await served.arrayBuffer()), PNG)

    // Sent again (the answer was lost): fine. Another file under the name: no
    assert.equal((await put(own, name, PNG)).status, 200)
    assert.equal((await put(own, name, Buffer.from('other bytes'))).status, 409)

    // Only names this app gives, types any upload may have, decks the person edits
    assert.equal((await put(own, 'pic.png', PNG)).status, 400)
    assert.equal((await put(own, `${crypto.randomUUID()}.exe`, PNG)).status, 400)
    assert.equal((await put(theirs, `${crypto.randomUUID()}.png`, PNG)).status, 404)
    assert.equal((await put(shared, `${crypto.randomUUID()}.png`, PNG)).status, 201)

    // Past the plan's storage: refused as any upload, saying why
    const userId = (await t.pool.query('SELECT id FROM users WHERE auth_id = $1', [ada.user.id])).rows[0].id
    const { rows: [big] } = await t.pool.query(
      `INSERT INTO uploads (presentation_id, user_id, filename, storage_key, content_type, size_bytes) VALUES ($1, $2, $3, $4, 'image/png', $5) RETURNING id`,
      [own, userId, `${own}/huge.png`, `local:${own}/huge.png`, 10 ** 13])
    const full = await put(own, `${crypto.randomUUID()}.png`, PNG)
    assert.equal(full.status, 413)
    assert.match((await full.json()).code, /^storage_full/)
    await t.pool.query('DELETE FROM uploads WHERE id = $1', [big.id])
  })

  it('asks an app too old to sync to update, on /api/sync and /collab', async () => {
    const os = require('os')
    const { createReplicas } = require('../services/cloud-replica')
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'parallax-replica-'))
    const replicas = createReplicas({ decksDir: () => dir, WebSocket: require('ws') })
    const collab = `${t.base.replace(/^http/, 'ws')}/collab`
    const manifestAs = version => fetch(`${t.base}/api/sync/manifest`, { headers: { authorization: `Bearer ${device.access_token}`, ...(version && { 'x-parallax-app-version': version }) } })
    // Today's minimum: 1.3.0, which is what an app that says nothing is
    assert.equal((await manifestAs(null)).status, 200)
    process.env.PARALLAX_MIN_DESKTOP_VERSION = '1.4.0'
    try {
      for (const version of [null, '1.3.9', 'nonsense']) {
        const res = await manifestAs(version)
        assert.equal(res.status, 426, String(version))
        assert.deepEqual(await res.json(), { error: 'Update Parallax to version 1.4.0 or later to sync.', code: 'update_required', minimum: '1.4.0' })
      }
      assert.equal((await manifestAs('1.4.0')).status, 200)
      assert.equal((await manifestAs('1.10.0')).status, 200)
      assert.deepEqual(await replicas.sync([own], { url: `${collab}?app=1.3.9`, token: device.access_token }), { [own]: 'refused' })
      assert.deepEqual(await replicas.sync([own], { url: `${collab}?app=1.4.0`, token: device.access_token }), { [own]: 'synced' })
    } finally {
      delete process.env.PARALLAX_MIN_DESKTOP_VERSION
    }
  })

  it('stops a device signed out in account settings, and stops listing it', async () => {
    const { body } = await call(ada.api, 'GET', '/api/me/ai-tokens')
    const row = body.apps.find(a => a.device)
    assert.equal((await call(ada.api, 'DELETE', `/api/me/ai-tokens/${row.id}`)).status, 200)
    const res = await call(device.access_token, 'GET', '/api/sync/manifest')
    assert.equal(res.status, 401)
    assert.equal(res.body.signedOut, true)
    const listed = (await call(ada.api, 'GET', '/api/me/ai-tokens')).body.apps
    assert.equal(listed.some(a => a.device), false)
    // Nor does its replica sync
    const os = require('os')
    const { createReplicas } = require('../services/cloud-replica')
    const replicas = createReplicas({ decksDir: () => fs.mkdtempSync(path.join(os.tmpdir(), 'parallax-replica-')), WebSocket: require('ws') })
    assert.deepEqual(await replicas.sync([own], { url: `${t.base.replace(/^http/, 'ws')}/collab`, token: device.access_token }), { [own]: 'refused' })
  })
})
