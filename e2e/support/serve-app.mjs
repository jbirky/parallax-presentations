// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// Serves the app's build (.app, from vite.app.mjs) for the specs with the
// faked API: its files and the bundled libraries, and its page for any path
// of the app's own. A real server, as WebKit doesn't hand Playwright the
// requests of a presented deck's sandboxed frame.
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

http.createServer((req, res) => {
  let file = APP
  try { file = path.join(APP, path.normalize(decodeURIComponent(new URL(req.url, 'http://app').pathname))) } catch { /* the app's page */ }
  if (!file.startsWith(APP + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    if (path.extname(file) && file !== APP) return res.writeHead(404).end()
    file = path.join(APP, 'index.html')
  }
  // Presented decks are sandboxed (origin null), so their fonts need CORS
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Access-Control-Allow-Origin': '*' })
  fs.createReadStream(file).pipe(res)
}).listen(Number(process.argv[2]), '127.0.0.1')
