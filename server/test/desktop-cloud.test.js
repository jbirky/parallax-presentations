// The desktop app's offline copy of a Parallax account, end to end on this
// side of the network: electron/cloud-sync.js signs in to a stand-in for
// the site and copies its presentations to a folder, and the app's own
// server (self-hosted, SLIDES_CLOUD_DIR) lists them, builds their pages and
// serves their files from that folder. Needs no database; .env isn't read.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('crypto')
const http = require('http')
const path = require('path')
const os = require('os')
const fs = require('fs')
const { createCloudSync, deviceName, safeUploadPath } = require('../../electron/cloud-sync')

const serverDir = path.join(__dirname, '..')
const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8cfc0f01f0005000201a5e2b6e30000000049454e44ae426082', 'hex')
const PNG_SHA = crypto.createHash('sha256').update(PNG).digest('hex')
const ACCOUNT = { id: '0b5e8a52-1c55-4d8e-9a0e-3a6f7b9c1d2e', email: 'ada@example.org', name: 'Ada' }
const DECK_A = '1f0c6f4e-5d34-4b8a-8c2b-9f0e6a7d3c21'
const DECK_B = '2a1d7e5f-6e45-4c9b-9d3c-0a1f7b8e4d32'

// A stand-in for the site: OAuth registration and tokens, and /api/sync
function fakeSite() {
  const site = { decks: [DECK_A, DECK_B], revoked: false, codes: new Map(), requests: [], signedOut: 0, version: 1, uploads: [], events: [], uploadAnswer: [201, {}] }
  const deckOf = id => ({
    id, title: id === DECK_A ? 'Stellar spots' : 'Shared talk', version: site.version,
    slides: [{ id: 's1', elements: [
      { id: 'e1', type: 'text', x: 60, y: 40, width: 800, height: 80, content: `<h2>${id === DECK_A ? 'Stellar spots' : 'Shared talk'} v${site.version}</h2>` },
      ...(id === DECK_A ? [{ id: 'e2', type: 'image', x: 60, y: 140, width: 200, height: 200, src: `/uploads/${DECK_A}/pic.png` }] : []),
    ] }],
  })
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x')
    site.requests.push(`${req.method} ${url.pathname}`)
    const body = await new Promise(r => { const b = []; req.on('data', c => b.push(c)); req.on('end', () => r(Buffer.concat(b).toString('latin1'))) })
    const send = (status, obj, headers = {}) => { res.writeHead(status, { 'content-type': 'application/json', ...headers }); res.end(JSON.stringify(obj)) }
    if (url.pathname === '/api/auth/oauth2/register') {
      const reg = JSON.parse(body)
      site.registered = reg
      return send(201, { client_id: 'desktop-client-1', client_name: reg.client_name })
    }
    if (url.pathname === '/api/auth/oauth2/token') {
      const form = new URLSearchParams(body)
      site.resource = form.get('resource')
      if (form.get('grant_type') === 'authorization_code') {
        const want = site.codes.get(form.get('code'))
        const proof = crypto.createHash('sha256').update(form.get('code_verifier') || '').digest('base64url')
        if (!want || want.challenge !== proof || want.redirect !== form.get('redirect_uri')) return send(400, { error: 'invalid_grant' })
        return send(200, { access_token: 'access-1', refresh_token: 'refresh-1', expires_in: 3600 })
      }
      if (form.get('grant_type') === 'refresh_token') {
        return form.get('refresh_token') === 'refresh-1' && !site.revoked
          ? send(200, { access_token: 'access-2', refresh_token: 'refresh-1', expires_in: 3600 })
          : send(400, { error: 'invalid_grant' })
      }
    }
    if (url.pathname.startsWith('/api/sync/')) {
      if (site.revoked || !/^Bearer access-\d$/.test(req.headers.authorization || '')) return send(401, { signedOut: true })
      site.appVersion = req.headers['x-parallax-app-version'] || null
      // As services/app-version.js asks an app too old to sync to update
      if (site.minimum && url.pathname !== '/api/sync/sign-out' && site.appVersion !== site.minimum) return send(426, { code: 'update_required', minimum: site.minimum })
      if (url.pathname === '/api/sync/sign-out') { site.signedOut++; return send(200, { success: true }) }
      const up = /^\/api\/sync\/uploads\/([0-9a-f-]{36})\/([^/]+)$/.exec(url.pathname)
      if (up && req.method === 'PUT') {
        site.uploads.push({ name: `${up[1]}/${up[2]}`, sha: req.headers['x-content-sha256'], bodySha: crypto.createHash('sha256').update(body, 'latin1').digest('hex') })
        site.events.push(`upload ${up[2]}`)
        return send(site.uploadAnswer[0], site.uploadAnswer[1])
      }
      if (url.pathname === '/api/sync/manifest') {
        return send(200, { account: ACCOUNT, decks: site.decks.map(id => ({ id, title: deckOf(id).title, updatedAt: '2026-12-05T10:00:00.000Z', role: id === DECK_A ? 'owner' : 'editor', stamp: `${id.slice(0, 4)}-v${site.version}` })) })
      }
      const m = /^\/api\/sync\/decks\/([0-9a-f-]{36})(\/files\/(.+))?$/.exec(url.pathname)
      if (m && site.decks.includes(m[1])) {
        if (!m[2]) {
          return send(200, {
            deck: deckOf(m[1]), role: m[1] === DECK_A ? 'owner' : 'editor', deckData: null, plugins: {},
            files: m[1] === DECK_A ? [{ name: `${DECK_A}/pic.png`, sha256: PNG_SHA, size: PNG.length }] : [],
          })
        }
        if (m[3] === `${DECK_A}/pic.png`) { res.writeHead(200, { 'content-type': 'application/octet-stream' }); return res.end(PNG) }
      }
      return send(404, { error: 'Not found' })
    }
    send(404, { error: 'Not found' })
  })
  return { site, server }
}

describe('the desktop app’s offline copy', () => {
  let base, server, origin, siteServer, site, cloud, cloudDir, mirror
  const browsed = []

  before(async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'parallax-test-'))
    cloudDir = path.join(tmp, 'cloud')
    for (const key of ['PARALLAX_MODE', 'PARALLAX_DB', 'DATABASE_URL', 'PARALLAX_STORAGE']) delete process.env[key]
    Object.assign(process.env, {
      NODE_ENV: 'test', SLIDES_DATA_DIR: path.join(tmp, 'data'), SLIDES_UPLOADS_DIR: path.join(tmp, 'uploads'), SLIDES_CLOUD_DIR: cloudDir,
    })
    const dotenv = require.resolve('dotenv', { paths: [serverDir] })
    require.cache[dotenv] = { id: dotenv, filename: dotenv, loaded: true, exports: { config: () => ({ parsed: {} }) }, children: [], paths: [] }
    const { app } = require('../index.js')
    server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)) })
    base = `http://127.0.0.1:${server.address().port}`

    ;({ site, server: siteServer } = fakeSite())
    await new Promise(resolve => siteServer.listen(0, '127.0.0.1', resolve))
    origin = `http://127.0.0.1:${siteServer.address().port}`

    // The person agrees in the browser, which goes back to the app's port
    const openBrowser = async url => {
      const u = new URL(url)
      browsed.push(u)
      const code = crypto.randomBytes(8).toString('hex')
      site.codes.set(code, { challenge: u.searchParams.get('code_challenge'), redirect: u.searchParams.get('redirect_uri') })
      const back = new URL(u.searchParams.get('redirect_uri'))
      back.searchParams.set('code', code)
      back.searchParams.set('state', u.searchParams.get('state'))
      site.landing = await (await fetch(back)).text()
    }
    cloud = createCloudSync({
      dir: cloudDir, origin, openBrowser, name: 'Parallax for Linux on test-box', log: { warn() {}, error() {} }, appVersion: '1.3.1',
      secrets: { available: () => true, encrypt: s => Buffer.from(s, 'utf8').reverse(), decrypt: b => Buffer.from(b).reverse().toString('utf8') },
    })
    mirror = require('../services/cloud-mirror')
  })
  after(() => {
    cloud?.stop()
    server?.close()
    siteServer?.close()
  })

  const call = async (method, url) => {
    const res = await fetch(base + url, { method })
    const text = await res.text()
    let json = null
    try { json = JSON.parse(text) } catch {}
    return { status: res.status, body: json, text, headers: res.headers }
  }

  it('names the computer, and keeps file paths inside the copy', () => {
    assert.equal(deviceName('darwin', 'Adas-MacBook-Pro.local'), 'Parallax for Mac on Adas MacBook Pro')
    assert.equal(deviceName('win32', ''), 'Parallax for Windows')
    assert.equal(safeUploadPath('abc/pic.png'), true)
    assert.equal(safeUploadPath('../etc/passwd'), false)
    assert.equal(safeUploadPath('abc/../../x'), false)
  })

  it('shows nothing to sign in with outside the desktop app, and the folder’s state', async () => {
    const res = await call('GET', '/api/cloud')
    assert.equal(res.status, 200)
    assert.equal(res.body.signedIn, false)
    assert.equal(res.body.controls, false)
    assert.deepEqual(res.body.decks, [])
    assert.equal((await call('POST', '/api/cloud/sign-in')).status, 404)
  })

  it('signs in through the browser with PKCE, as an app of its own, and copies the account', async () => {
    mirror.setBridge(cloud)
    const signedIn = await cloud.signIn({ signedIn: 'Done, close this tab', failed: 'No' })
    assert.equal(signedIn.signedIn, true)
    assert.equal(site.registered.software_id, 'parallax-desktop')
    assert.equal(site.registered.application_type, 'native')
    assert.deepEqual(site.registered.redirect_uris, ['http://127.0.0.1/callback'])
    assert.equal(site.registered.client_name, 'Parallax for Linux on test-box')
    const asked = browsed[0]
    assert.equal(asked.pathname, '/api/auth/oauth2/authorize')
    assert.equal(asked.searchParams.get('code_challenge_method'), 'S256')
    assert.equal(asked.searchParams.get('resource'), `${origin}/mcp`)
    assert.match(asked.searchParams.get('redirect_uri'), /^http:\/\/127\.0\.0\.1:\d+\/callback$/)
    assert.match(site.landing, /Done, close this tab/)
    // The refresh token is kept only as the OS encrypts it
    const kept = fs.readFileSync(path.join(cloudDir, 'credentials.bin'))
    assert.ok(!kept.toString('utf8').includes('refresh-1'))

    const done = await cloud.sync()
    assert.equal(done.problem, null)
    assert.ok(done.lastSync)
    assert.equal(done.account.email, ACCOUNT.email)
    const blob = path.join(cloudDir, ACCOUNT.id, 'blobs', PNG_SHA)
    assert.deepEqual(fs.readFileSync(blob), PNG)
  })

  it('lists the copy, builds a presentation’s page here, and serves its files', async () => {
    const res = await call('GET', '/api/cloud')
    assert.equal(res.body.signedIn, true)
    assert.equal(res.body.controls, true)
    assert.deepEqual(res.body.decks.map(d => [d.title, d.role, d.slideCount]).sort(), [['Shared talk', 'editor', 1], ['Stellar spots', 'owner', 1]])

    const page = await call('GET', `/api/cloud/decks/${DECK_A}/present`)
    assert.equal(page.status, 200)
    assert.match(page.headers.get('content-security-policy'), /^sandbox allow-scripts/)
    assert.match(page.text, /Stellar spots v1/)
    assert.match(page.text, new RegExp(`/uploads/${DECK_A}/pic.png`))
    // Libraries from this app, not the web
    assert.ok(!/cdn\.jsdelivr\.net\/npm\/reveal\.js/.test(page.text))

    const pic = await fetch(`${base}/uploads/${DECK_A}/pic.png`)
    assert.equal(pic.status, 200)
    assert.equal(pic.headers.get('content-type'), 'image/png')
    assert.deepEqual(Buffer.from(await pic.arrayBuffer()), PNG)
    assert.equal((await call('GET', '/api/cloud/decks/not-a-deck/present')).status, 404)
    assert.equal((await fetch(`${base}/uploads/${DECK_B}/nothing.png`)).status, 404)
  })

  it('fetches only what changed, and drops what left the account, with its files', async () => {
    const before = site.requests.length
    await cloud.sync()
    assert.deepEqual(site.requests.slice(before), ['GET /api/sync/manifest'])

    site.version = 2
    site.decks = [DECK_B]
    await cloud.sync()
    const res = await call('GET', '/api/cloud')
    assert.deepEqual(res.body.decks.map(d => d.title), ['Shared talk'])
    assert.match((await call('GET', `/api/cloud/decks/${DECK_B}/present`)).text, /Shared talk v2/)
    assert.equal(fs.existsSync(path.join(cloudDir, ACCOUNT.id, 'blobs', PNG_SHA)), false)
    assert.equal((await fetch(`${base}/uploads/${DECK_A}/pic.png`)).status, 404)
  })

  it('tells the site its version, and stops syncing when the site wants a newer app', async () => {
    await cloud.sync()
    assert.equal(site.appVersion, '1.3.1')
    site.minimum = '1.4.0'
    const before = site.requests.length
    const stopped = await cloud.sync()
    assert.equal(stopped.updateRequired, '1.4.0')
    assert.equal(stopped.problem, null)
    assert.deepEqual(site.requests.slice(before), ['GET /api/sync/manifest'])
    const res = await call('GET', '/api/cloud')
    assert.equal(res.body.updateRequired, '1.4.0')
    // The copy still presents
    assert.equal((await call('GET', `/api/cloud/decks/${DECK_B}/present`)).status, 200)
    site.minimum = null
    assert.equal((await cloud.sync()).updateRequired, null)
  })

  it('stops when signed out on the site, keeping the copy to present', async () => {
    site.revoked = true
    // An access token that has run out, so the next request refreshes it
    const fresh = createCloudSync({
      dir: cloudDir, origin, openBrowser: () => {}, log: { warn() {}, error() {} },
      secrets: { available: () => true, encrypt: s => Buffer.from(s, 'utf8').reverse(), decrypt: b => Buffer.from(b).reverse().toString('utf8') },
    })
    mirror.setBridge(fresh)
    const after = await fresh.sync()
    assert.equal(after.signedIn, false)
    assert.equal(after.signedOutBySite, true)
    assert.equal(fs.existsSync(path.join(cloudDir, 'credentials.bin')), false)
    const res = await call('GET', '/api/cloud')
    assert.deepEqual(res.body.decks.map(d => d.title), ['Shared talk'])
    assert.equal((await call('GET', `/api/cloud/decks/${DECK_B}/present`)).status, 200)
  })

  it('signs out here: tells the site and removes the copy', async () => {
    site.revoked = false
    mirror.setBridge(cloud)
    await cloud.signIn()
    await cloud.sync()
    assert.equal((await call('GET', '/api/cloud')).body.decks.length, 1)
    // Sync now answers with the dashboard's whole view, its decks too
    const synced = await call('POST', '/api/cloud/sync')
    assert.equal(synced.status, 202)
    assert.equal(synced.body.controls, true)
    assert.equal(synced.body.decks.length, 1)
    await cloud.sync().catch(() => {})
    const out = await call('POST', '/api/cloud/sign-out')
    assert.equal(out.status, 200)
    assert.equal(out.body.signedIn, false)
    assert.deepEqual(out.body.decks, [])
    assert.equal(site.signedOut, 1)
    assert.deepEqual((await call('GET', '/api/cloud')).body.decks, [])
    assert.equal(fs.existsSync(path.join(cloudDir, ACCOUNT.id)), false)
    assert.equal(fs.existsSync(path.join(cloudDir, 'client.json')), false)
  })
})

// Level 2: which decks' replicas each sync brings into step
// (services/cloud-replica.js), with a stand-in for the replicas
describe('the desktop app’s replicas of its decks', () => {
  let siteServer, site, cloud, cloudDir, origin, mirror, uploadsDir
  const calls = []
  const held = new Set()
  const edited = new Set()
  const refuse = new Set()
  const replicaDecks = {}

  before(async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'parallax-test-'))
    cloudDir = path.join(tmp, 'cloud')
    uploadsDir = path.join(tmp, 'uploads')
    ;({ site, server: siteServer } = fakeSite())
    await new Promise(resolve => siteServer.listen(0, '127.0.0.1', resolve))
    origin = `http://127.0.0.1:${siteServer.address().port}`
    const openBrowser = async url => {
      const u = new URL(url)
      const code = crypto.randomBytes(8).toString('hex')
      site.codes.set(code, { challenge: u.searchParams.get('code_challenge'), redirect: u.searchParams.get('redirect_uri') })
      const back = new URL(u.searchParams.get('redirect_uri'))
      back.searchParams.set('code', code)
      back.searchParams.set('state', u.searchParams.get('state'))
      await (await fetch(back)).text()
    }
    cloud = createCloudSync({
      dir: cloudDir, origin, openBrowser, log: { warn() {}, error() {} }, uploadsDir,
      secrets: { available: () => true, encrypt: s => Buffer.from(s, 'utf8').reverse(), decrypt: b => Buffer.from(b).reverse().toString('utf8') },
      createReplicas: () => ({
        exists: id => held.has(id),
        editedSince: id => (edited.has(id) ? '2026-12-06T10:00:00.000Z' : null),
        deck: id => replicaDecks[id] || null,
        closeAll() {},
        sync: async (ids, { url, token }) => {
          calls.push({ ids: [...ids].sort(), url, token })
          site.events.push(`sync ${[...ids].sort().join(',')}`)
          return Object.fromEntries(ids.map(id => {
            if (refuse.has(id)) return [id, 'refused']
            held.add(id)
            edited.delete(id)
            return [id, 'synced']
          }))
        },
      }),
    })
    mirror = require('../services/cloud-mirror')
    await cloud.signIn()
    await cloud.sync()
  })
  after(() => {
    cloud?.stop()
    siteServer?.close()
    mirror?.setBridge(null)
  })

  it('fills a replica for each deck on the first sync, over the site’s /collab', () => {
    assert.equal(calls.length, 1)
    assert.deepEqual(calls[0].ids, [DECK_A, DECK_B].sort())
    assert.equal(calls[0].url, `${origin.replace('http', 'ws')}/collab`)
    assert.match(calls[0].token, /^access-\d$/)
  })

  it('syncs again only a replica edited here, or whose deck changed on the site', async () => {
    await cloud.sync()
    assert.equal(calls.length, 1)
    edited.add(DECK_A)
    await cloud.sync()
    assert.deepEqual(calls[1].ids, [DECK_A])
    site.version = 2
    await cloud.sync()
    assert.deepEqual(calls[2].ids, [DECK_A, DECK_B].sort())
  })

  it('notes a deck the site refused', async () => {
    refuse.add(DECK_B)
    site.version = 3
    await cloud.sync()
    const meta = JSON.parse(fs.readFileSync(path.join(cloudDir, ACCOUNT.id, 'decks', DECK_B, 'meta.json'), 'utf8'))
    assert.equal(meta.refused, true)
    refuse.clear()
  })

  it('keeps a deck that left the account while its replica holds edits the site lacks', async () => {
    edited.add(DECK_A)
    refuse.add(DECK_A)
    site.decks = [DECK_B]
    await cloud.sync()
    assert.equal(fs.existsSync(path.join(cloudDir, ACCOUNT.id, 'decks', DECK_A, 'meta.json')), true)
    // Once nothing is left to send, it goes
    edited.delete(DECK_A)
    await cloud.sync()
    assert.equal(fs.existsSync(path.join(cloudDir, ACCOUNT.id, 'decks', DECK_A)), false)
    refuse.clear()
  })

  it('presents a deck from its replica, with the edits made here', () => {
    replicaDecks[DECK_B] = { title: 'Edited here', slides: [{ id: 's1', elements: [] }] }
    mirror.setBridge(cloud)
    assert.equal(mirror.readDeck(cloudDir, DECK_B).deck.title, 'Edited here')
    delete replicaDecks[DECK_B]
    assert.equal(mirror.readDeck(cloudDir, DECK_B).deck.title, 'Shared talk')
  })
  // A picture put on a slide of a copy, in the editor here: in the uploads
  // folder under the name the site would give it
  const addFile = (deckId, bytes) => {
    const name = `${crypto.randomUUID()}.png`
    fs.mkdirSync(path.join(uploadsDir, deckId), { recursive: true })
    fs.writeFileSync(path.join(uploadsDir, deckId, name), bytes)
    return name
  }
  const pointAt = (deckId, ...names) => {
    replicaDecks[deckId] = { title: 'Shared talk', slides: [{ id: 's1', elements: names.map((n, i) => ({ id: `img${i}`, type: 'image', src: `/uploads/${deckId}/${n}` })) }] }
  }

  it('sends a file added on the computer before the deck’s edits, once', async () => {
    const name = addFile(DECK_B, PNG)
    pointAt(DECK_B, name)
    edited.add(DECK_B)
    site.events.length = 0
    await cloud.sync()
    assert.deepEqual(site.events, [`upload ${name}`, `sync ${DECK_B}`])
    const [sent] = site.uploads.slice(-1)
    assert.equal(sent.name, `${DECK_B}/${name}`)
    assert.equal(sent.sha, PNG_SHA)
    assert.equal(sent.bodySha, PNG_SHA)
    // Not again
    edited.add(DECK_B)
    site.events.length = 0
    await cloud.sync()
    assert.deepEqual(site.events, [`sync ${DECK_B}`])
  })

  it('notes a file the site refused, still sends the edits, and tries the file again', async () => {
    const name = addFile(DECK_B, Buffer.from('another picture'))
    pointAt(DECK_B, name)
    edited.add(DECK_B)
    site.uploadAnswer = [413, { error: 'Your storage is full', code: 'storage_full_own_free' }]
    site.events.length = 0
    await cloud.sync()
    assert.deepEqual(site.events, [`upload ${name}`, `sync ${DECK_B}`])
    mirror.setBridge(cloud)
    const listed = mirror.listDecks(cloudDir).find(d => d.id === DECK_B)
    assert.equal(listed.filesNotSent, 1)
    assert.equal(listed.filesNotSentWhy, 'storage_full_own_free')

    site.uploadAnswer = [201, {}]
    edited.add(DECK_B)
    site.events.length = 0
    await cloud.sync()
    assert.deepEqual(site.events, [`upload ${name}`, `sync ${DECK_B}`])
    assert.equal(mirror.listDecks(cloudDir).find(d => d.id === DECK_B).filesNotSent, 0)
  })

  it('sends a file just added in the editor at once, before the deck points at it', async () => {
    const name = addFile(DECK_B, Buffer.from('just added'))
    site.events.length = 0
    cloud.uploaded(DECK_B, name)
    const end = Date.now() + 3000
    while (!site.events.includes(`upload ${name}`) && Date.now() < end) await new Promise(r => setTimeout(r, 20))
    assert.deepEqual(site.events, [`upload ${name}`])
    // Not a name this app gives: nothing
    cloud.uploaded(DECK_B, '../../etc/passwd')
    await new Promise(r => setTimeout(r, 100))
    assert.deepEqual(site.events, [`upload ${name}`])
    delete replicaDecks[DECK_B]
  })
})
