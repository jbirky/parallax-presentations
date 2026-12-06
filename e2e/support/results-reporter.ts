// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Writes each project's results to e2e/results/, a file a project, for the
// nightly's table of them (nightly-summary.mjs). Used on CI.

import fs from 'node:fs'
import path from 'node:path'
import type { FullConfig, Reporter, Suite, TestCase } from '@playwright/test/reporter'

const DIR = path.join(__dirname, '..', 'results')

export default class ResultsReporter implements Reporter {
  private root!: Suite
  private making = false
  private errors = 0
  constructor(private options: { suite: 'present' | 'app' | 'electron' | 'devices' }) {}

  onBegin(config: FullConfig, root: Suite) {
    this.root = root
    // Screenshots made anew, so compared with nothing
    this.making = config.updateSnapshots === 'all'
  }

  // Errors outside any test, such as a server that didn't start
  onError() { this.errors++ }

  onEnd() {
    fs.mkdirSync(DIR, { recursive: true })
    for (const suite of this.root?.suites || []) {
      const project = suite.project()!.name
      const tests = suite.allTests()
      // Playwright calls a test that never ran, or was cut short, skipped
      const ran = (t: TestCase) => t.results.length > 0 && t.results.at(-1)!.status !== 'interrupted'
      const of = (...outcomes: string[]) => tests.filter(t => ran(t) && outcomes.includes(t.outcome()))
      fs.writeFileSync(path.join(DIR, `${this.options.suite}-${process.platform}-${project}.json`), JSON.stringify({
        suite: this.options.suite, platform: process.platform, project, making: this.making, errors: this.errors,
        passed: of('expected', 'flaky').length,
        failed: of('unexpected').map(t => t.titlePath().slice(2).join(' › ')),
        skipped: of('skipped').length,
        notRun: tests.filter(t => !ran(t)).length,
      }))
    }
  }

  printsToStdio() { return false }
}
