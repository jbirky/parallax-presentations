// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Renders each fixture deck (e2e/fixtures/*.json) to a static page through
// server/services/deck-html.js, the generator behind share links, exports and
// live sessions, and with --serve serves them for the specs (playwright.config
// starts it as its webServer):
//
//   /<fixture>.html          the presented deck, library links localized
//   /vendor/<pkg>@<ver>/...  the bundled libraries, from node_modules, as the
//                            app serves them (server/vendor-libraries.js)
//   /<fixture>.html?sandbox  the same, sandboxed as the app's server sends decks
//   /assets/...              images a fixture names, drawn here
//
// A fixture is a deck as the editor saves it. Two extras:
//   datasets: { <name>: { synthetic: { rows, seed } } }  a light curve made
//     here (columns t, flux, band), plotted by graphs that name it
//   images at /assets/heavy-<n>.png are made here, 2400×1350
//
//   node e2e/support/render-fixtures.mjs [--serve] [--port 4173]

import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import zlib from 'node:zlib'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const e2eDir = path.join(here, '..')
const root = path.join(e2eDir, '..')
const require = createRequire(import.meta.url)
const deckHtml = require(path.join(root, 'server/services/deck-html.js'))
const { localizeLibraries } = require(path.join(root, 'server/services/libraries.js'))
const { buildDeckData, readsData } = require(path.join(root, 'server/services/deck-data.js'))
const { rowsToTable, inferColumns } = require(path.join(root, 'server/services/dataset-table.js'))
const { packages } = require(path.join(root, 'server/vendor-libraries.js'))

const FIXTURES = path.join(e2eDir, 'fixtures')
const SANDBOX = 'sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals allow-downloads allow-pointer-lock'
const SITE = path.join(e2eDir, '.site')

// A seeded generator, so every run draws the same data and pictures
function random(seed) {
  let s = seed >>> 0 || 1
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32)
}

function syntheticTable({ rows = 1000, seed = 1 }) {
  const rand = random(seed)
  const out = new Array(rows)
  for (let i = 0; i < rows; i++) {
    out[i] = { t: i, flux: Math.sin(i / 900) * Math.cos(i / 4100) + (rand() - 0.5) * 0.3, band: i % 3 === 0 ? 'g' : 'r' }
  }
  return rowsToTable(out)
}

async function deckDataFor(deck) {
  if (!deck.datasets || !readsData(deck)) return undefined
  const tables = new Map()
  const linked = Object.entries(deck.datasets).map(([name, spec], i) => {
    const table = syntheticTable(spec.synthetic || {})
    const columns = inferColumns(table)
    tables.set(name, { table, columns })
    return { id: `fixture-${i}`, name, columns, rowCount: table.length, asOf: null, version: 1 }
  })
  return buildDeckData(deck, linked, ds => tables.get(ds.name))
}

// ── A PNG encoder, for the heavy deck's large pictures ───────────────────
function png(width, height, pixel) {
  const raw = Buffer.alloc((width * 3 + 1) * height)
  for (let y = 0, o = 0; y < height; y++) {
    raw[o++] = 0
    for (let x = 0; x < width; x++, o += 3) pixel(x, y, raw, o)
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
    const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(body))
    return Buffer.concat([len, body, crc])
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8; ihdr[9] = 2 // 8-bit RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0)),
  ])
}

function writeAssets(dir) {
  fs.mkdirSync(dir, { recursive: true })
  for (let n = 0; n < 5; n++) {
    const file = path.join(dir, `heavy-${n}.png`)
    if (fs.existsSync(file)) continue
    const rand = random(100 + n)
    // Noise keeps the file large (several MB), as photos are
    fs.writeFileSync(file, png(2400, 1350, (x, y, buf, o) => {
      const r = rand() * 40
      buf[o] = (x / 2400) * 200 + r
      buf[o + 1] = (y / 1350) * 160 + r
      buf[o + 2] = ((x + y + n * 300) % 600) / 600 * 220 + r
    }))
  }
}

export async function renderFixtures({ only } = {}) {
  fs.mkdirSync(SITE, { recursive: true })
  writeAssets(path.join(SITE, 'assets'))
  const names = []
  for (const file of fs.readdirSync(FIXTURES).filter(f => f.endsWith('.json')).sort()) {
    const name = file.replace(/\.json$/, '')
    if (only && !only.includes(name)) continue
    const deck = JSON.parse(fs.readFileSync(path.join(FIXTURES, file), 'utf8'))
    const html = localizeLibraries(deckHtml.generateRevealHTML(deck, { notes: false, deckData: await deckDataFor(deck) }))
    fs.writeFileSync(path.join(SITE, `${name}.html`), html)
    names.push(name)
  }
  return names
}

// ── The static server ─────────────────────────────────────────────────────
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.ttf': 'font/ttf', '.otf': 'font/otf',
}

// /vendor/<name>@<version>/<file> → node_modules/<name>/<file>, for the
// packages server/vendor-libraries.js lists, as client/vite.config.js finds
// them (the root package.json pins their versions)
function vendorFile(urlPath) {
  const m = urlPath.match(/^\/vendor\/((?:@[^/]+\/)?[^/@]+)@[^/]+\/(.+)$/)
  if (!m || !packages[m[1]]) return null
  const dir = path.join(root, 'node_modules', m[1])
  const file = path.normalize(path.join(dir, m[2]))
  return file.startsWith(dir + path.sep) ? file : null
}

function siteFile(urlPath) {
  const file = path.normalize(path.join(SITE, urlPath === '/' ? 'index.html' : urlPath))
  return file.startsWith(SITE + path.sep) ? file : null
}

export function serve(port) {
  const server = http.createServer((req, res) => {
    let urlPath
    try { urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname) } catch { urlPath = '' }
    // Real Safari asks for one, and logs a 404 as an error
    if (urlPath === '/favicon.ico') { res.writeHead(204); return res.end() }
    const file = urlPath.startsWith('/vendor/') ? vendorFile(urlPath) : siteFile(urlPath)
    if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' })
      return res.end('Not found')
    }
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Access-Control-Allow-Origin': '*',
      // As the app sends decks (server/index.js, sendDeckPage): no origin, no storage
      ...(/[?&]sandbox\b/.test(req.url) ? { 'Content-Security-Policy': SANDBOX } : {}),
    })
    fs.createReadStream(file).pipe(res)
  })
  return new Promise(resolve => server.listen(port, '127.0.0.1', () => resolve(server)))
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const portAt = args.indexOf('--port')
  const port = Number(portAt >= 0 ? args[portAt + 1] : process.env.E2E_PORT || 4173)
  const started = Date.now()
  const names = await renderFixtures()
  console.log(`Rendered ${names.length} fixture decks to ${path.relative(root, SITE)} in ${Date.now() - started} ms: ${names.join(', ')}`)
  if (args.includes('--serve')) {
    await serve(port)
    console.log(`Serving fixture decks at http://127.0.0.1:${port}/`)
  }
}
