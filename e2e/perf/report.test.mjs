// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import zlib from 'node:zlib'
import { execFileSync, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dashboard } from './dashboard.mjs'

const report = path.join(path.dirname(fileURLToPath(import.meta.url)), 'report.mjs')
let dir
const at = (...p) => path.join(dir, ...p)
const write = (file, text) => { fs.mkdirSync(path.dirname(at(file)), { recursive: true }); fs.writeFileSync(at(file), text) }
const raw = (project, deck, kind, metrics) => write(`results/raw/${project}--${deck}--${kind}.json`, JSON.stringify({ project, deck, kind, metrics }))
const run = (...args) => spawnSync(process.execPath, [report, '--results', at('results'), '--history', at('history.jsonl'), '--dashboard', at('dashboard.html'), ...args], { encoding: 'utf8' })
const history = () => fs.readFileSync(at('history.jsonl'), 'utf8').trim().split('\n').map(JSON.parse)

describe('the report', () => {
  before(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'perf-report-')) })
  after(() => fs.rmSync(dir, { recursive: true, force: true }))

  it('fails when nothing was measured, and records no run', () => {
    const r = run()
    assert.equal(r.status, 2)
    assert.equal(fs.existsSync(at('history.jsonl')), false)
  })

  it('records a run that passes: history, a file a project, a dashboard', () => {
    raw('chromium', 'math', 'load', { ttfs: 200, lcp: 220 })
    raw('webkit', 'math', 'load', { ttfs: 300 })
    // Two files built for the editor, one of which its page asks for first
    write('dist/index.html', '<script type="module" src="/assets/index-a1.js"></script>')
    write('dist/assets/index-a1.js', 'const start = 1\n'.repeat(500))
    write('dist/assets/later-b2.js', 'const later = 2\n'.repeat(900))
    write('dist/assets/picture.png', 'not code')
    const r = run('--bundle', at('dist'), '--sha', 'abc1234')
    assert.equal(r.status, 0, r.stdout + r.stderr)
    const [only] = history()
    assert.equal(only.sha, 'abc1234')
    const kB = (...files) => Math.round(files.reduce((n, f) => n + zlib.gzipSync(fs.readFileSync(at('dist/assets', f)), { level: 9 }).length, 0) / 102.4) / 10
    assert.deepEqual(only.metrics, {
      'chromium/math/ttfs': 200, 'chromium/math/lcp': 220, 'webkit/math/ttfs': 300,
      'node/editor/bundle': kB('index-a1.js', 'later-b2.js'), 'node/editor-start/bundle': kB('index-a1.js'),
    })
    assert.equal(JSON.parse(fs.readFileSync(at('results/chromium.json'), 'utf8')).math.ttfs, 200)
    assert.match(fs.readFileSync(at('dashboard.html'), 'utf8'), /abc1234/)
  })

  it('exits 1 and names what failed, the run recorded all the same', () => {
    raw('chromium', 'math', 'load', { ttfs: 1600, lcp: 220 })
    const r = run()
    assert.equal(r.status, 1)
    assert.match(r.stdout, /chromium\/math\/ttfs.*1600.*over its budget of 1500/)
    assert.equal(history().length, 2)
  })

  it('judges without recording when asked, as after a budget is changed', () => {
    assert.equal(run('--no-save').status, 1)
    assert.equal(history().length, 2)
  })

  it('writes the summary /admin is sent: the run, what failed, the page', () => {
    raw('chromium', 'math', 'load', { ttfs: 1700, lcp: 220 })
    const r = run('--sha', 'def5678', '--summary', at('summary.json'))
    assert.equal(r.status, 1)
    const s = JSON.parse(fs.readFileSync(at('summary.json'), 'utf8'))
    assert.equal(s.sha, 'def5678')
    assert.equal(s.at, history().at(-1).at)
    assert.ok(s.metrics >= 2)
    assert.deepEqual(s.failing, [{ key: 'chromium/math/ttfs', value: 1700, unit: 'ms', why: 'over its budget of 1500' }])
    assert.match(s.html, /^<!doctype html>/)
    assert.match(s.html, /def5678/)
  })
})

describe('the dashboard', () => {
  it('draws nothing it was given as markup', () => {
    const html = dashboard([{ at: '2026-12-03T11:00:00Z', sha: '</script><img src=x>', metrics: { 'chromium/a/ttfs': 1 } }], [], { metrics: { ttfs: { unit: 'ms', label: 'First slide' } } })
    assert.doesNotMatch(html, /<img src=x>/)
  })
})
