// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Serves the app's build (.app, from vite.app.mjs) for the specs with the
// faked API: its files and the bundled libraries, and its page for any path
// of the app's own. A real server, as WebKit doesn't hand Playwright the
// requests of a presented deck's sandboxed frame. It keeps the faked API's
// uploads too (PUT), as Edge at times lets a sandboxed frame ask it for one.
//
//   node support/serve-app.mjs <port>

import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const APP = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.app')
if (!fs.existsSync(path.join(APP, 'index.html'))) { console.error('No app build: run npm run build:app in e2e/ first'); process.exit(1) }

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.wasm': 'application/wasm',
}

const uploads = new Map()
// Frames of origin null ask for files here
const ANY = { 'Access-Control-Allow-Origin': '*' }

http.createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://app')
  if (pathname.startsWith('/uploads/')) {
    if (req.method === 'PUT') {
      const chunks = []
      req.on('data', chunk => chunks.push(chunk))
      return req.on('end', () => {
        uploads.set(pathname, { type: req.headers['content-type'], body: Buffer.concat(chunks) })
        res.writeHead(204).end()
      })
    }
    const upload = uploads.get(pathname)
    if (!upload) return res.writeHead(404, ANY).end()
    return res.writeHead(200, { ...ANY, 'Content-Type': upload.type }).end(upload.body)
  }
  let file = APP
  try { file = path.join(APP, path.normalize(decodeURIComponent(new URL(req.url, 'http://app').pathname))) } catch { /* the app's page */ }
  if (!file.startsWith(APP + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    if (path.extname(file) && file !== APP) return res.writeHead(404).end()
    file = path.join(APP, 'index.html')
  }
  // Presented decks are sandboxed (origin null), so their fonts need CORS
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', ...ANY })
  fs.createReadStream(file).pipe(res)
}).listen(Number(process.argv[2]), '127.0.0.1')
