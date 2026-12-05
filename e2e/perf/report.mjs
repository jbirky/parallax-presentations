// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Gathers what perf.spec.ts measured (results/raw/), adds the editor's built
// size, judges it all against budgets.json and the history, and writes:
//
//   results/<project>.json   this run's values, by deck
//   --history <file>         a line a run, which the baselines come from
//   --dashboard <file>       a page charting the history
//   --summary <file>         the run, what failed and the dashboard as one
//                            JSON report, which nightly.sh sends to /admin
//
// Exits 1 if a metric failed, 2 if nothing was measured.
//
//   node perf/report.mjs [--bundle ../client/dist] [--sha abc1234] [--no-save]
//     [--results perf/results] [--history …] [--dashboard …] [--summary …]

import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { parseArgs } from 'node:util'
import { fileURLToPath } from 'node:url'
import { judge } from './judge.mjs'
import { dashboard } from './dashboard.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const { values: args } = parseArgs({
  options: {
    results: { type: 'string', default: path.join(here, 'results') },
    history: { type: 'string' },
    dashboard: { type: 'string' },
    summary: { type: 'string' },
    bundle: { type: 'string' },
    sha: { type: 'string', default: '' },
    'no-save': { type: 'boolean', default: false },
  },
})
const historyFile = args.history || path.join(args.results, 'history.jsonl')
const dashboardFile = args.dashboard || path.join(args.results, 'dashboard.html')
const budgets = JSON.parse(fs.readFileSync(path.join(here, 'budgets.json'), 'utf8'))

function measured() {
  const raw = path.join(args.results, 'raw')
  const current = {}
  for (const file of fs.existsSync(raw) ? fs.readdirSync(raw).sort() : []) {
    const { project, deck, metrics } = JSON.parse(fs.readFileSync(path.join(raw, file), 'utf8'))
    for (const [metric, value] of Object.entries(metrics)) current[`${project}/${deck}/${metric}`] = value
  }
  return current
}

// The editor's scripts and styles, gzipped: all of them, and those its page
// asks for before it can start
function bundle(dist) {
  const page = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
  const assets = path.join(dist, 'assets')
  let all = 0
  let start = 0
  for (const file of fs.readdirSync(assets, { recursive: true })) {
    if (!/\.(m?js|css)$/.test(file)) continue
    const size = zlib.gzipSync(fs.readFileSync(path.join(assets, file)), { level: 9 }).length
    all += size
    if (page.includes(`assets/${file}`)) start += size
  }
  const kB = bytes => Math.round(bytes / 102.4) / 10
  return { 'node/editor/bundle': kB(all), 'node/editor-start/bundle': kB(start) }
}

const measurements = measured()
if (!Object.keys(measurements).length) {
  console.log(`Nothing was measured: ${path.join(args.results, 'raw')} is empty.`)
  process.exit(2)
}
const current = { ...measurements, ...(args.bundle ? bundle(args.bundle) : {}) }
const history = fs.existsSync(historyFile)
  ? fs.readFileSync(historyFile, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line))
  : []
// Judging again (--no-save), the last run recorded may be this one
const before = args['no-save'] && history.length && JSON.stringify(history.at(-1).metrics) === JSON.stringify(current) ? history.slice(0, -1) : history
const rows = judge(current, before, budgets)
const run = { at: new Date().toISOString(), sha: args.sha, metrics: current }

const byProject = {}
for (const [key, value] of Object.entries(current)) {
  const [project, deck, metric] = key.split('/')
  ;((byProject[project] ??= {})[deck] ??= {})[metric] = value
}
for (const [project, decks] of Object.entries(byProject)) fs.writeFileSync(path.join(args.results, `${project}.json`), JSON.stringify(decks, null, 1))

if (!args['no-save']) {
  fs.mkdirSync(path.dirname(historyFile), { recursive: true })
  fs.appendFileSync(historyFile, `${JSON.stringify(run)}\n`)
}
fs.mkdirSync(path.dirname(dashboardFile), { recursive: true })
const page = dashboard(args['no-save'] ? history : [...history, run], rows, budgets)
fs.writeFileSync(dashboardFile, page)

const failed = rows.filter(r => r.status !== 'ok')
const why = r => (r.status === 'over-budget' ? `over its budget of ${r.budget}` : `worse than its baseline of ${r.baseline}`)
if (args.summary) {
  const failing = failed.map(r => ({ key: r.key, value: r.value, unit: budgets.metrics[r.metric].unit, why: why(r) }))
  fs.mkdirSync(path.dirname(args.summary), { recursive: true })
  fs.writeFileSync(args.summary, JSON.stringify({ at: run.at, sha: run.sha, metrics: rows.length, failing, html: page }))
}
console.log(`${rows.length} metrics, ${failed.length} failing (${before.length} earlier runs)`)
for (const r of failed) {
  console.log(`  ${r.key}: ${r.value} ${budgets.metrics[r.metric].unit}, ${why(r)}`)
}
process.exit(failed.length ? 1 : 0)
