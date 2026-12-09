// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The desktop app's offline copy of a Parallax account (level 1 of offline
// sync: a read-only mirror). Runs in Electron's main process, with Node's
// own modules only (the packaged app has no node_modules of its own).
//
// Signing in: the app registers with the site as an OAuth app of its own
// (software_id parallax-desktop, a loopback redirect, RFC 8252), opens the
// system browser at the site's authorize page with PKCE, and takes the code
// on a port it listens on for that one request. The refresh token is kept
// encrypted by the OS (Electron's safeStorage, passed in as `secrets`); the
// access token only in memory. The site lists the app in account settings,
// where signing it out stops it (server/services/sync-feed.js).
//
// Syncing: on launch, every few minutes, and when asked, the app reads the
// manifest (every presentation the copy holds, with a stamp), fetches each
// one whose stamp changed, and the files it points at that it lacks, and
// drops those gone from the manifest. Files are kept once each, by SHA-256.
//
//   <dir>/client.json                     the app's registration, by site
//   <dir>/credentials.bin                 the refresh token, encrypted
//   <dir>/state.json                      whose copy, last sync, last problem
//   <dir>/<account>/decks/<id>/deck.json  the presentation as saved
//   <dir>/<account>/decks/<id>/data.json  { deckData, plugins }: what its page carries
//   <dir>/<account>/decks/<id>/meta.json  title, role, stamp, files (written last)
//   <dir>/<account>/blobs/<sha256>        every file, once
//   <dir>/<account>/files.json            /uploads path → sha256, for every deck
//
// The local server reads that folder (server/services/cloud-mirror.js) and
// presents from it with no network.
//
// Level 2: with createReplicas (server/services/cloud-replica.js, passed in
// from the server's folder, since this file has no node_modules), each deck
// also gets a replica of its Yjs document beside its files, which the
// desktop editor edits offline. Each sync brings into step, over the site's
// /collab, every replica that is new, changed on the site, or edited here.
// A deck gone from the manifest stays while its replica holds edits the
// site hasn't had.
//
// Files added to a copy on the computer (a picture put on a slide offline)
// are in the app's uploads folder (uploadsDir), named as the site names
// files, <deck>/<uuid><ext>. Before a deck's edits go, the files it points at
// that the site doesn't have yet go up, under those names
// (PUT /api/sync/uploads). <account>/uploads.json says how each went, for
// the dashboard: sent, or refused and why (storage full, say), in which case
// the deck's edits still go, and the file is tried again at the next sync.

const crypto = require('crypto')
const fs = require('fs')
const fsp = require('fs/promises')
const http = require('http')
const path = require('path')
const os = require('os')

const SOFTWARE_ID = 'parallax-desktop'
const SCOPE = 'openid profile email offline_access'
const SYNC_EVERY_MS = 5 * 60 * 1000
// While the network is down, try again sooner
const RETRY_OFFLINE_MS = 60 * 1000
const SIGN_IN_WAIT_MS = 10 * 60 * 1000
const FETCH_MS = 60 * 1000
const FILE_FETCH_MS = 10 * 60 * 1000
const MAX_FILE_BYTES = 2 * 1024 * 1024 * 1024
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const SHA256 = /^[0-9a-f]{64}$/

const b64u = buf => Buffer.from(buf).toString('base64url')

class SignedOut extends Error {}
class Offline extends Error {}
// The site wants a newer app to sync (server/services/app-version.js)
class UpdateRequired extends Error { constructor(minimum) { super(`Update Parallax to version ${minimum} or later to sync`); this.minimum = minimum } }

// The name the site shows for this computer: "Parallax for Mac on MacBook Pro"
function deviceName(platform = process.platform, host = os.hostname()) {
  const system = { darwin: 'Mac', win32: 'Windows', linux: 'Linux' }[platform] || platform
  const machine = String(host || '').replace(/\.local$/i, '').replace(/[-_]+/g, ' ').trim().slice(0, 40)
  return machine ? `Parallax for ${system} on ${machine}` : `Parallax for ${system}`
}

// An /uploads path a deck may name, kept inside the copy's folders
const safeUploadPath = name => typeof name === 'string' && name.length <= 300 &&
  /^[A-Za-z0-9][A-Za-z0-9._\-/]*$/.test(name) && !name.split('/').includes('..')

async function writeAtomic(file, data) {
  await fsp.mkdir(path.dirname(file), { recursive: true })
  const tmp = `${file}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`
  await fsp.writeFile(tmp, data)
  await fsp.rename(tmp, file)
}
async function readJson(file, fallback = null) {
  try { return JSON.parse(await fsp.readFile(file, 'utf8')) } catch { return fallback }
}

// dir: where the copy lives; origin: the site (https://parallax-presentations.com);
// secrets: { available(), encrypt(string) → Buffer, decrypt(Buffer) → string };
// openBrowser(url); onChange(status) when anything the dashboard shows changes;
// appVersion: this app's version, told to the site, which may ask an older
// one to update before it syncs
function createCloudSync({ dir, origin, secrets, openBrowser, onChange = () => {}, fetchImpl = globalThis.fetch, name = deviceName(), log = console, createReplicas = null, uploadsDir = null, appVersion = null }) {
  origin = String(origin).replace(/\/+$/, '')
  const resource = `${origin}/mcp`
  const auth = `${origin}/api/auth`
  let access = null // { token, until }
  let state = null // state.json
  let running = null // the sync under way
  let timer = null
  let signingIn = null
  let progress = null // { done, total } while syncing
  let manifestEtag = null
  // Decks open in the editor here
  const live = new Set()

  const statePath = path.join(dir, 'state.json')
  const accountDir = () => (state?.account?.id && UUID.test(state.account.id) ? path.join(dir, state.account.id) : null)
  // Each deck's Yjs document (level 2), or null
  const replicas = createReplicas ? createReplicas({ decksDir: () => { const root = accountDir(); return root && path.join(root, 'decks') }, log, deviceName: name }) : null
  const collabUrl = `${origin.replace(/^http/, 'ws')}/collab${appVersion ? `?app=${encodeURIComponent(appVersion)}` : ''}`
  const unsentEdits = id => { try { return !!replicas?.editedSince(id) } catch { return false } }

  async function load() {
    if (state) return state
    state = (await readJson(statePath)) || {}
    if (state.origin && state.origin !== origin) state = {} // another site's copy
    return state
  }
  async function save(change) {
    state = { ...state, ...change, origin }
    await writeAtomic(statePath, JSON.stringify(state, null, 2))
    onChange(status())
  }

  function status() {
    const s = state || {}
    return {
      origin,
      signedIn: !!s.signedIn,
      signingIn: !!signingIn,
      account: s.account || null,
      syncing: !!running,
      progress,
      lastSync: s.lastSync || null,
      offline: !!s.offline,
      problem: s.problem || null,
      // The version the site wants before this app syncs again, or null
      updateRequired: s.updateRequired || null,
      signedOutBySite: !!s.signedOutBySite,
      dir: accountDir(),
    }
  }

  // --- The network ---

  async function request(url, { method = 'GET', headers = {}, body, ms = FETCH_MS } = {}) {
    const ac = new AbortController()
    const t = setTimeout(() => ac.abort(), ms)
    try {
      const own = appVersion && String(url).startsWith(`${origin}/`)
      return await fetchImpl(url, { method, headers: own ? { ...headers, 'x-parallax-app-version': appVersion } : headers, body, signal: ac.signal, redirect: 'error' })
    } catch (err) {
      throw new Offline(err.name === 'AbortError' ? 'The site took too long to answer' : `Can't reach ${new URL(origin).host}`)
    } finally {
      clearTimeout(t)
    }
  }
  async function json(res, what) {
    const text = await res.text()
    try { return JSON.parse(text) } catch { throw new Error(`${what}: the site answered ${res.status}`) }
  }

  // --- Signing in ---

  const clientPath = path.join(dir, 'client.json')
  const credentialsPath = path.join(dir, 'credentials.bin')

  // This app's registration with the site, made the first time
  async function client() {
    const saved = await readJson(clientPath)
    if (saved?.origin === origin && saved.clientId) return saved.clientId
    const res = await request(`${auth}/oauth2/register`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        client_name: name, software_id: SOFTWARE_ID, application_type: 'native',
        redirect_uris: ['http://127.0.0.1/callback'], grant_types: ['authorization_code', 'refresh_token'],
        response_types: ['code'], token_endpoint_auth_method: 'none',
      }),
    })
    const body = await json(res, 'Registering this app')
    if (res.status !== 201 && res.status !== 200) throw new Error(body.error_description || body.error || `Registering this app failed (${res.status})`)
    await writeAtomic(clientPath, JSON.stringify({ origin, clientId: body.client_id }, null, 2))
    return body.client_id
  }

  async function saveRefresh(token) {
    if (!secrets.available()) throw new Error('This computer can’t keep the sign-in safe (no system keychain), so Parallax won’t keep it.')
    await writeAtomic(credentialsPath, secrets.encrypt(JSON.stringify({ origin, refreshToken: token })))
  }
  async function readRefresh() {
    try {
      const saved = JSON.parse(secrets.decrypt(await fsp.readFile(credentialsPath)))
      return saved.origin === origin ? saved.refreshToken : null
    } catch { return null }
  }

  async function tokens(form) {
    const res = await request(`${auth}/oauth2/token`, {
      method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ ...form, resource }),
    })
    const body = await json(res, 'Signing in')
    if (res.status !== 200 || !body.access_token) {
      if (res.status === 400 || res.status === 401) throw new SignedOut(body.error_description || 'The sign-in has ended')
      throw new Error(body.error_description || body.error || `Signing in failed (${res.status})`)
    }
    access = { token: body.access_token, until: Date.now() + Math.max(30, (body.expires_in || 3600) - 60) * 1000 }
    if (body.refresh_token) await saveRefresh(body.refresh_token)
    return access.token
  }

  async function accessToken() {
    if (access && access.until > Date.now()) return access.token
    const refresh = await readRefresh()
    if (!refresh) throw new SignedOut('Not signed in')
    return tokens({ grant_type: 'refresh_token', refresh_token: refresh, client_id: await client() })
  }

  // Listens on a free port of this computer for the browser to come back:
  // { port, result (resolves to { code, error }), finish(signedIn) }, after
  // which the browser's tab says how it went
  async function loopback(expected, words) {
    let got
    let finish
    const result = new Promise(r => { got = r })
    const finished = new Promise(r => { finish = r })
    const server = http.createServer(async (req, res) => {
      const url = new URL(req.url, 'http://127.0.0.1')
      if (url.pathname !== '/callback') { res.writeHead(404); return res.end() }
      const ours = url.searchParams.get('state') === expected
      got({ code: ours ? url.searchParams.get('code') : null, error: ours ? url.searchParams.get('error') : 'state_mismatch' })
      const signedIn = await finished
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })
      res.end(page(signedIn ? words.signedIn : words.failed))
    })
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve) })
    const close = () => { const t = setTimeout(() => server.close(), 2000); t.unref?.() }
    const timeout = setTimeout(() => { got({ code: null, error: 'timeout' }); finish(false); close() }, SIGN_IN_WAIT_MS)
    timeout.unref?.()
    return { port: server.address().port, result, finish: ok => { clearTimeout(timeout); finish(ok); close() } }
  }

  // The page the browser shows once it has come back
  const page = text => `<!doctype html><meta charset="utf-8"><title>Parallax</title><body style="font: 16px system-ui, sans-serif; display: grid; place-items: center; height: 90vh; color: #222">${String(text).replace(/[<&]/g, c => ({ '<': '&lt;', '&': '&amp;' }[c]))}</body>`

  // Signs in through the system browser; resolves once signed in and the
  // first sync has started
  function signIn(words = { signedIn: 'Signed in to Parallax. You can close this tab and go back to the app.', failed: 'Parallax didn’t sign in. Close this tab and try again from the app.' }) {
    if (signingIn) return signingIn
    signingIn = (async () => {
      await load()
      onChange(status())
      const clientId = await client()
      const verifier = b64u(crypto.randomBytes(32))
      const nonce = b64u(crypto.randomBytes(16))
      const back = await loopback(nonce, words)
      const redirect = `http://127.0.0.1:${back.port}/callback`
      const url = new URL(`${auth}/oauth2/authorize`)
      Object.entries({
        response_type: 'code', client_id: clientId, redirect_uri: redirect, scope: SCOPE, state: nonce,
        code_challenge: b64u(crypto.createHash('sha256').update(verifier).digest()), code_challenge_method: 'S256', resource,
      }).forEach(([k, v]) => url.searchParams.set(k, v))
      openBrowser(url.toString())
      const { code, error } = await back.result
      try {
        if (!code) {
          // A registration the site no longer knows: make a new one next time
          if (error === 'invalid_client') await fsp.rm(clientPath, { force: true })
          throw new Error(error === 'access_denied' ? 'Signing in was cancelled.'
            : error === 'timeout' ? 'Signing in took too long. Try again.' : 'Signing in didn’t finish. Try again.')
        }
        await tokens({ grant_type: 'authorization_code', code, redirect_uri: redirect, client_id: clientId, code_verifier: verifier })
        back.finish(true)
      } catch (err) {
        back.finish(false)
        throw err
      }
      await save({ signedIn: true, signedOutBySite: false, problem: null })
      sync().catch(() => {})
      return status()
    })().finally(() => { signingIn = null; onChange(status()) })
    return signingIn
  }

  // Signs out here: tells the site (so this computer leaves account
  // settings), forgets the sign-in and the registration, and removes the copy
  async function signOut() {
    await load()
    // Changes made here that haven't reached the site: one last try first
    const root = accountDir()
    const held = root ? (await fsp.readdir(path.join(root, 'decks')).catch(() => [])) : []
    if (state.signedIn && held.some(unsentEdits)) await sync().catch(() => {})
    try {
      const token = await accessToken()
      await request(`${origin}/api/sync/sign-out`, { method: 'POST', headers: { authorization: `Bearer ${token}` } })
    } catch {}
    access = null
    await fsp.rm(credentialsPath, { force: true })
    await fsp.rm(clientPath, { force: true })
    const mine = accountDir()
    replicas?.closeAll()
    if (mine) await fsp.rm(mine, { recursive: true, force: true })
    manifestEtag = null
    await save({ signedIn: false, account: null, lastSync: null, problem: null, offline: false, signedOutBySite: false })
    return status()
  }

  // --- Syncing ---

  async function get(pathname, { etag } = {}) {
    const token = await accessToken()
    const res = await request(`${origin}${pathname}`, { headers: { authorization: `Bearer ${token}`, ...(etag && { 'if-none-match': etag }) } })
    if (res.status === 401) throw new SignedOut('Signed out on the site')
    return res
  }

  // A file to blobs/<sha256>, checked against the sha256 the site gave, if any
  async function fetchFile(deckId, file, blobs) {
    const token = await accessToken()
    const res = await request(`${origin}/api/sync/decks/${deckId}/files/${file.name.split('/').map(encodeURIComponent).join('/')}`, {
      headers: { authorization: `Bearer ${token}` }, ms: FILE_FETCH_MS,
    })
    if (res.status === 401) throw new SignedOut('Signed out on the site')
    if (res.status !== 200) return null
    const tmp = path.join(blobs, `.${crypto.randomBytes(8).toString('hex')}.part`)
    const hash = crypto.createHash('sha256')
    let size = 0
    const out = fs.createWriteStream(tmp)
    try {
      for await (const chunk of res.body) {
        size += chunk.length
        if (size > MAX_FILE_BYTES) throw new Error('File too large')
        hash.update(chunk)
        if (!out.write(chunk)) await new Promise(r => out.once('drain', r))
      }
      await new Promise((resolve, reject) => out.end(err => (err ? reject(err) : resolve())))
      const sha = hash.digest('hex')
      if (file.sha256 && file.sha256 !== sha) throw new Error('File changed while downloading')
      await fsp.rename(tmp, path.join(blobs, sha))
      return sha
    } catch (err) {
      out.destroy()
      await fsp.rm(tmp, { force: true })
      if (err instanceof SignedOut) throw err
      log.warn?.(`Offline copy: ${file.name} not kept: ${err.message}`)
      return null
    }
  }

  async function syncOnce() {
    await load()
    if (!state.signedIn) return status()
    const res = await get('/api/sync/manifest', { etag: manifestEtag })
    let manifest
    if (res.status === 426) {
      const body = await res.json().catch(() => ({}))
      throw new UpdateRequired(body.minimum || 'newer')
    }
    if (res.status === 304) {
      manifest = null
    } else if (res.status === 200) {
      manifest = await res.json()
      manifestEtag = res.headers.get('etag')
    } else {
      throw new Error(`The site answered ${res.status}`)
    }
    if (manifest) {
      // Another person's copy here: start over
      if (state.account?.id && state.account.id !== manifest.account.id) {
        replicas?.closeAll()
        const old = accountDir()
        if (old) await fsp.rm(old, { recursive: true, force: true })
      }
      await save({ account: manifest.account })
      const root = accountDir()
      const decksDir = path.join(root, 'decks')
      const blobs = path.join(root, 'blobs')
      await fsp.mkdir(blobs, { recursive: true })
      const wanted = manifest.decks.filter(d => UUID.test(d.id))
      const changed = []
      for (const d of wanted) {
        const meta = await readJson(path.join(decksDir, d.id, 'meta.json'))
        const missing = meta && Object.values(meta.files || {}).some(sha => !fs.existsSync(path.join(blobs, sha)))
        if (!meta || meta.stamp !== d.stamp || missing) changed.push(d)
        else if (meta.title !== d.title || meta.role !== d.role) await writeAtomic(path.join(decksDir, d.id, 'meta.json'), JSON.stringify({ ...meta, title: d.title, role: d.role }, null, 2))
      }
      progress = { done: 0, total: changed.length }
      onChange(status())
      for (const d of changed) {
        const got = await get(`/api/sync/decks/${d.id}`)
        if (got.status === 404) { progress.done++; continue } // gone since the manifest
        if (got.status !== 200) throw new Error(`The site answered ${got.status}`)
        const body = await got.json()
        const files = {}
        const notKept = []
        for (const file of body.files || []) {
          if (!safeUploadPath(file.name)) continue
          if (file.sha256 && SHA256.test(file.sha256) && fs.existsSync(path.join(blobs, file.sha256))) { files[file.name] = file.sha256; continue }
          const sha = await fetchFile(d.id, file, blobs)
          if (sha) files[file.name] = sha
          else notKept.push(file.name)
        }
        const here = path.join(decksDir, d.id)
        await writeAtomic(path.join(here, 'deck.json'), JSON.stringify(body.deck))
        await writeAtomic(path.join(here, 'data.json'), JSON.stringify({ deckData: body.deckData || null, plugins: body.plugins || {} }))
        // Last: a deck counts as kept once its meta.json says which stamp
        await writeAtomic(path.join(here, 'meta.json'), JSON.stringify({
          id: d.id, title: d.title, role: body.role || d.role, updatedAt: d.updatedAt, stamp: d.stamp, files, notKept,
          slideCount: Array.isArray(body.deck?.slides) ? body.deck.slides.length : 0,
        }, null, 2))
        progress.done++
        onChange(status())
      }
      // What's gone from the manifest leaves the copy, and files no deck uses
      const keep = new Set(wanted.map(d => d.id))
      const index = {}
      for (const id of await fsp.readdir(decksDir).catch(() => [])) {
        // Kept while its replica holds edits the site hasn't had (deleted or
        // unshared there while edited here)
        if (!keep.has(id) && !unsentEdits(id)) { await fsp.rm(path.join(decksDir, id), { recursive: true, force: true }); continue }
        const meta = await readJson(path.join(decksDir, id, 'meta.json'))
        Object.assign(index, meta?.files || {})
      }
      const used = new Set(Object.values(index))
      for (const f of await fsp.readdir(blobs)) {
        if (!used.has(f)) await fsp.rm(path.join(blobs, f), { force: true })
      }
      await writeAtomic(path.join(root, 'files.json'), JSON.stringify(index))
    }
    if (replicas) await syncReplicas(manifest ? manifest.decks : null)
    progress = null
    await save({ lastSync: new Date().toISOString(), offline: false, problem: null, updateRequired: null })
    return status()
  }

  // --- Files added on the computer (level 2) ---

  const ADDED_REF = /\/uploads\/([0-9a-f-]{36})\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[A-Za-z0-9]{1,10})/gi
  const uploadsLog = () => { const root = accountDir(); return root && path.join(root, 'uploads.json') }

  // The files deck `id` points at that are in the uploads folder here and
  // that the site doesn't have (not in its copy's files, not sent yet), and
  // `also`: names of files just added, which the deck may not point at yet
  async function pendingUploads(id, also = []) {
    if (!uploadsDir || !replicas) return []
    let deck = null
    try { deck = replicas.deck(id) } catch { return [] }
    if (!deck) return []
    const meta = (await readJson(path.join(accountDir(), 'decks', id, 'meta.json'))) || {}
    const sent = (await readJson(uploadsLog())) || {}
    const found = new Map()
    for (const m of JSON.stringify(deck).matchAll(ADDED_REF)) {
      if (m[1].toLowerCase() !== id.toLowerCase()) continue
      const name = `${id}/${m[2]}`
      if (found.has(name) || (meta.files && name in meta.files) || sent[name]?.status === 'sent') continue
      const file = path.join(uploadsDir, id, m[2])
      if (fs.existsSync(file)) found.set(name, file)
    }
    for (const base of also) {
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[A-Za-z0-9]{1,10}$/i.test(base)) continue
      const file = path.join(uploadsDir, id, base)
      if (sent[`${id}/${base}`]?.status !== 'sent' && fs.existsSync(file)) found.set(`${id}/${base}`, file)
    }
    return [...found].map(([name, file]) => ({ name, file }))
  }

  const sha256Of = file => new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256')
    fs.createReadStream(file).on('data', c => hash.update(c)).on('end', () => resolve(hash.digest('hex'))).on('error', reject)
  })

  // Sends deck `id`'s files the site doesn't have; a refusal is noted and
  // doesn't stop the rest. Throws Offline or SignedOut as the other requests
  async function pushUploads(id, also = []) {
    const pending = await pendingUploads(id, also)
    if (!pending.length) return
    const results = {}
    for (const { name, file } of pending) {
      const sha = await sha256Of(file)
      const token = await accessToken()
      const size = fs.statSync(file).size
      const res = await request(`${origin}/api/sync/uploads/${name.split('/').map(encodeURIComponent).join('/')}`, {
        method: 'PUT', ms: FILE_FETCH_MS,
        headers: { authorization: `Bearer ${token}`, 'x-content-sha256': sha, 'content-type': 'application/octet-stream', 'content-length': String(size) },
        body: fs.readFileSync(file),
      })
      if (res.status === 401) throw new SignedOut('Signed out on the site')
      const body = await res.json().catch(() => ({}))
      results[name] = res.status === 200 || res.status === 201
        ? { status: 'sent', sha }
        : { status: 'refused', sha, code: body.code || (res.status === 409 ? 'name_taken' : res.status === 413 ? 'too_large' : `http_${res.status}`), error: body.error || null }
    }
    const logPath = uploadsLog()
    await writeAtomic(logPath, JSON.stringify({ ...((await readJson(logPath)) || {}), ...results }, null, 2))
    onChange(status())
  }

  // A file was just added to a copy in the editor: send it soon, so the
  // site has it before (or not long after) the edit pointing at it
  function uploaded(id, file) {
    if (!replicas || !UUID.test(id) || !state?.signedIn || state.updateRequired) return
    pushUploads(id, file ? [file] : []).catch(err => { if (!(err instanceof Offline)) log.warn?.(`Offline copy: sending ${id}'s files failed: ${err.message}`) })
  }

  // Level 2: brings into step with the site each replica that is new, whose
  // deck changed there (its stamp), or that holds edits made here. decks:
  // the manifest's, or null when it hasn't changed (then only those edited
  // here). What the site refused is noted in the deck's meta.json.
  const replicaStamps = new Map()
  async function syncReplicas(decks) {
    const root = accountDir()
    if (!root) return
    const decksDir = path.join(root, 'decks')
    const held = (await fsp.readdir(decksDir).catch(() => [])).filter(id => UUID.test(id))
    const ids = new Set(held.filter(unsentEdits))
    for (const d of decks || []) {
      if (!UUID.test(d.id)) continue
      if (!replicas.exists(d.id) || replicaStamps.get(d.id) !== d.stamp) ids.add(d.id)
    }
    // Files first, then the edits that point at them (decks open in the
    // editor too: their edits are already going)
    for (const id of new Set([...ids, ...held.filter(id => replicas.isConnected?.(id))])) await pushUploads(id)
    if (!ids.size) return
    const results = await replicas.sync([...ids], { url: collabUrl, token: await accessToken() })
    for (const [id, result] of Object.entries(results)) {
      const stamp = decks?.find(d => d.id === id)?.stamp
      if (result === 'synced' && stamp) replicaStamps.set(id, stamp)
      const metaPath = path.join(decksDir, id, 'meta.json')
      const meta = await readJson(metaPath)
      if (meta && !!meta.refused !== (result === 'refused')) await writeAtomic(metaPath, JSON.stringify({ ...meta, refused: result === 'refused' }, null, 2))
    }
    // Nothing went through: the site can't be reached
    if (Object.values(results).every(r => r === 'failed')) throw new Offline(`Can't reach ${new URL(origin).host}`)
  }

  // A deck open in the desktop editor (server/services/local-collab.js) stays
  // connected to the site until it's closed, so edits go both ways as
  // they're made, and as soon as the network is back. A refusal is noted as
  // a sync's is.
  function openLive(id) {
    live.add(id)
    if (!replicas || !UUID.test(id) || !state?.signedIn || state.updateRequired) return
    replicas.connect(id, {
      url: collabUrl,
      // The site turns away an empty token: signed out, it refuses
      token: () => accessToken().catch(() => ''),
      onRefused: async () => {
        const root = accountDir()
        if (!root) return
        const metaPath = path.join(root, 'decks', id, 'meta.json')
        const meta = await readJson(metaPath)
        if (meta && !meta.refused) await writeAtomic(metaPath, JSON.stringify({ ...meta, refused: true }, null, 2))
      },
    })
  }
  function closeLive(id) {
    live.delete(id)
    replicas?.disconnect(id)
    // A last sync of what's left to send, if the connection didn't manage it
    if (unsentEdits(id) && state?.signedIn) sync().catch(() => {})
  }

  // One sync at a time; a problem is kept in the state for the dashboard
  function sync() {
    if (running) return running
    running = (async () => {
      try {
        return await syncOnce()
      } catch (err) {
        progress = null
        if (err instanceof SignedOut) {
          // Signed out on the site (account settings): stop, keep the copy
          access = null
          await fsp.rm(credentialsPath, { force: true })
          await fsp.rm(clientPath, { force: true })
          await save({ signedIn: false, signedOutBySite: !!state.account, problem: null, offline: false })
        } else if (err instanceof UpdateRequired) {
          // Nothing more goes to the site; edits made here stay here meanwhile
          for (const id of [...live]) replicas?.disconnect(id)
          await save({ updateRequired: err.minimum, offline: false, problem: null })
        } else if (err instanceof Offline) {
          await save({ offline: true, problem: null })
        } else {
          log.error?.('Offline copy: sync failed:', err.message)
          await save({ problem: err.message, offline: false })
        }
        return status()
      } finally {
        running = null
        schedule()
        onChange(status())
      }
    })()
    onChange(status())
    return running
  }

  function schedule() {
    clearTimeout(timer)
    if (!state?.signedIn) return
    timer = setTimeout(() => sync().catch(() => {}), state.offline ? RETRY_OFFLINE_MS : SYNC_EVERY_MS)
    timer.unref?.()
  }

  async function start() {
    await load()
    onChange(status())
    if (state.signedIn) sync().catch(() => {})
    return status()
  }
  function stop() { clearTimeout(timer) }

  return { start, stop, signIn, signOut, sync, status, load, replicas, openLive, closeLive, uploaded }
}

module.exports = { createCloudSync, deviceName, safeUploadPath, SOFTWARE_ID }
