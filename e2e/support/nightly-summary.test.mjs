// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'nightly-summary.mjs')
const table = dir => spawnSync(process.execPath, [script, dir], { encoding: 'utf8' }).stdout
let dir

describe('the nightly results table', () => {
  before(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nightly-summary-')) })
  after(() => fs.rmSync(dir, { recursive: true, force: true }))

  it('lists the desktop app on every OS, even with no results', () => {
    const out = table(dir)
    for (const system of ['Ubuntu', 'macOS', 'Windows']) assert.match(out, new RegExp(`\\| Desktop app \\| ${system} \\| Electron \\| ❌ No results \\|`))
  })

  it('counts a passing desktop run', () => {
    const result = { suite: 'electron', platform: 'darwin', project: 'electron', passed: 10, failed: [], skipped: 0, notRun: 0 }
    fs.writeFileSync(path.join(dir, 'electron-darwin-electron.json'), JSON.stringify(result))
    assert.match(table(dir), /\| Desktop app \| macOS \| Electron \| ✅ Passed \| 10 \|/)
  })
})
