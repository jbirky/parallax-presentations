// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'nightly-summary.mjs')
const table = (dir, ...args) => spawnSync(process.execPath, [script, dir, ...args], { encoding: 'utf8' }).stdout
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

  it('shows a real-device run without expecting it nightly', () => {
    const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'nightly-summary-empty-'))
    try { assert.doesNotMatch(table(empty), /Real devices/) } finally { fs.rmSync(empty, { recursive: true, force: true }) }
    const result = { suite: 'devices', platform: 'linux', project: 'iphone-real', passed: 12, failed: [], skipped: 0, notRun: 0 }
    fs.writeFileSync(path.join(dir, 'devices-linux-iphone-real.json'), JSON.stringify(result))
    assert.match(table(dir), /\| Real devices \| Ubuntu \| iPhone \(real\) \| ✅ Passed \| 12 \|/)
  })

  it('shows only one suite’s rows when asked, as the real-device run does', () => {
    const out = table(dir, '--suite', 'devices')
    assert.match(out, /\| Real devices \| Ubuntu \| iPhone \(real\) \| ✅ Passed \| 12 \|/)
    assert.doesNotMatch(out, /Desktop app|Present mode|Editor/)
    assert.match(out, /^## 1 of 1 passed/)
  })
})

