#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Copies the landing cards' translations (client/src/i18n/locales/<lang>/
// gallery.json) into one file for the server (server/i18n/gallery.json), whose
// example and template pages show them too (server/i18n/gallery.js). The
// server's image has no client sources. Run after changing a gallery.json:
//   node scripts/copy-gallery.js
// server/test/gallery.test.js fails while the copy is out of date.

const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..')
const dir = path.join(root, 'client/src/i18n/locales')

function galleries() {
  const out = {}
  for (const code of fs.readdirSync(dir).sort()) {
    const file = path.join(dir, code, 'gallery.json')
    if (!fs.existsSync(file)) continue
    const { fields, items } = JSON.parse(fs.readFileSync(file, 'utf8'))
    out[code] = { fields, items }
  }
  return out
}

const text = () => `${JSON.stringify(galleries(), null, 1)}\n`

if (require.main === module) {
  fs.writeFileSync(path.join(root, 'server/i18n/gallery.json'), text())
  console.log('wrote server/i18n/gallery.json')
}

module.exports = { text }
