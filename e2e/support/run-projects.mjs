// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// Runs the Playwright projects named in PROJECTS (space-separated), for the
// nightly workflow (.github/workflows/e2e-nightly.yml). A project with
// screenshot baselines for this OS is tested against them. One without (a new
// project, or a new OS) makes them instead, as does every project when
// UPDATE=all, and e2e/.new-baselines is left behind so the workflow uploads
// them for review. The functional specs run either way, and fail the run.
//
//   PROJECTS="webkit iphone" node support/run-projects.mjs

import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const e2eDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const projects = (process.env.PROJECTS || '').split(/\s+/).filter(Boolean)
if (!projects.length) { console.error('PROJECTS names no project'); process.exit(2) }

const hasBaselines = p => fs.existsSync(path.join(e2eDir, '__screenshots__', p, process.platform))
const remake = process.env.UPDATE === 'all'
const tested = remake ? [] : projects.filter(hasBaselines)
const made = projects.filter(p => !tested.includes(p))

function run(names, extra = []) {
  if (!names.length) return 0
  const args = ['playwright', 'test', ...names.flatMap(n => ['--project', n]), ...extra]
  console.log(`\n$ npx ${args.join(' ')}`)
  const r = spawnSync('npx', args, { cwd: e2eDir, stdio: 'inherit', shell: process.platform === 'win32' })
  return r.status ?? 1
}

let status = run(tested)
if (made.length) {
  console.log(`\nNo baselines on ${process.platform} for ${made.join(', ')}${remake ? ' (remaking all)' : ''}: making them`)
  status = run(made, ['--update-snapshots=all']) || status
  fs.writeFileSync(path.join(e2eDir, '.new-baselines'), made.join('\n') + '\n')
}
process.exit(status)
