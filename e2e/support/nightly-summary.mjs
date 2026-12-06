// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Prints the nightly's results as a Markdown table, a row for each browser or
// device on each OS, from the files results-reporter.ts wrote. The workflow
// (.github/workflows/e2e-nightly.yml) puts it on the run's page.
//
//   node support/nightly-summary.mjs <directory> [--suite <suite>]
//
// With --suite, only that suite's rows (the real-device run's own table).

import fs from 'node:fs'
import path from 'node:path'

// What the workflow runs: keep in step with its matrices. One of these with no
// results has a row that says so. Real devices (e2e-devices.yml) run by hand
// or from /promote, not nightly, so they have rows only when they ran
const EXPECTED = {
  present: { linux: ['chromium', 'firefox', 'webkit', 'iphone', 'ipad', 'pixel'], darwin: ['webkit', 'iphone', 'ipad'], win32: ['chrome', 'msedge'] },
  app: { linux: ['chromium', 'firefox', 'webkit'], darwin: ['webkit'], win32: ['chrome', 'msedge'] },
  electron: { linux: ['electron'], darwin: ['electron'], win32: ['electron'] },
}
const SUITES = { present: 'Present mode', app: 'Editor', electron: 'Desktop app', devices: 'Real devices' }
const SYSTEMS = { linux: 'Ubuntu', darwin: 'macOS', win32: 'Windows' }
const BROWSERS = {
  chromium: 'Chromium', firefox: 'Firefox', webkit: 'WebKit', chrome: 'Chrome', msedge: 'Edge',
  iphone: 'iPhone (emulated)', ipad: 'iPad (emulated)', pixel: 'Pixel (emulated)',
  electron: 'Electron', 'iphone-real': 'iPhone (real)', 'ipad-real': 'iPad (real)',
}
const MAX_FAILURES = 50

const dir = process.argv[2]
const only = process.argv.includes('--suite') ? process.argv[process.argv.indexOf('--suite') + 1] : null
const files = dir && fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')) : []
const found = new Map(files.map(f => {
  const r = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
  return [`${r.suite} ${r.platform} ${r.project}`, r]
}))
const expected = Object.entries(EXPECTED).flatMap(([suite, systems]) =>
  Object.entries(systems).flatMap(([platform, projects]) => projects.map(p => `${suite} ${platform} ${p}`)))
const keys = [...expected, ...[...found.keys()].filter(k => !expected.includes(k))]
  .filter(k => !only || k.split(' ')[0] === only)

const suiteName = (suite, platform) => (suite === 'app' && platform === 'linux' ? 'Editor and live' : SUITES[suite] || suite)
const name = key => {
  const [suite, platform, project] = key.split(' ')
  return [suiteName(suite, platform), SYSTEMS[platform] || platform, BROWSERS[project] || project]
}
function verdict(r) {
  if (!r) return '❌ No results'
  if (r.failed.length) return '❌ Failed'
  if (r.notRun || r.errors) return '❌ Didn’t finish'
  if (!r.passed) return '⚠️ Nothing ran'
  return r.making ? '⚠️ Screenshots made, not compared' : '✅ Passed'
}

const rows = keys.map(key => ({ key, r: found.get(key), verdict: verdict(found.get(key)) }))
const good = rows.filter(row => row.verdict.startsWith('✅')).length
const out = [`## ${good} of ${rows.length} passed`, '',
  '| Tests | System | Browser | Result | Passed | Failed | Skipped | Not run |',
  '|---|---|---|---|--:|--:|--:|--:|',
  ...rows.map(({ key, r, verdict }) => `| ${[...name(key), verdict, ...(r ? [r.passed, r.failed.length, r.skipped, r.notRun] : ['', '', '', ''])].join(' | ')} |`)]

const failures = rows.flatMap(({ key, r }) => (r?.failed || []).map(title => `- **${name(key).join(', ')}:** \`${title.replace(/[`\r\n]/g, ' ')}\``))
if (failures.length) {
  out.push('', '### Failed tests', '', ...failures.slice(0, MAX_FAILURES))
  if (failures.length > MAX_FAILURES) out.push(`- and ${failures.length - MAX_FAILURES} more`)
}
console.log(out.join('\n'))
