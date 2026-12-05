// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The desktop app under Playwright (cross-platform testing, phase 5): launched
// from source, or, with PARALLAX_ELECTRON_EXE, as a packaged build (the
// release workflow's unpacked app). Each launch keeps its presentations in a
// folder of its own (PARALLAX_USER_DATA), never the real one. The `test` here
// gives a spec the app, its first window and that folder, and fails it on a
// page error or console.error in any of its windows (the rule of errors.ts).

import { _electron, test as base, expect, type ElectronApplication, type Page } from '@playwright/test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { watch } from './app'

const ROOT = path.resolve(__dirname, '../..')

export type Launched = { app: ElectronApplication; window: Page; dataDir: string }

export async function launchApp(opts: { dataDir?: string; timeout?: number } = {}): Promise<Launched> {
  const dataDir = opts.dataDir ?? fs.mkdtempSync(path.join(os.tmpdir(), 'parallax-electron-'))
  fs.mkdirSync(dataDir, { recursive: true })
  const env: Record<string, string> = { ...process.env as Record<string, string>, PARALLAX_USER_DATA: dataDir }
  delete env.ELECTRON_RUN_AS_NODE
  // The server loads the repo's env file (live settings in a cloud checkout);
  // dotenv never overrides what's set, so pin the mode, database and storage
  Object.assign(env, { PARALLAX_MODE: 'selfhosted', PARALLAX_DB: 'file', PARALLAX_STORAGE: 'local' })
  const exe = process.env.PARALLAX_ELECTRON_EXE
  const timeout = opts.timeout ?? 60_000
  // chromiumSandbox: Playwright passes --no-sandbox unless told otherwise, and
  // the app runs in Chromium's sandbox (main.js)
  let app: ElectronApplication
  if (exe) {
    // Playwright attaches through Node's inspector flags, which an
    // electronFuses setting can turn off in a packaged build. (No spec: a
    // launch that times out also leaks unhandled rejections from inside
    // Playwright 1.63, which fail any test that tries it.)
    try {
      app = await _electron.launch({ executablePath: exe, args: [], env, timeout, chromiumSandbox: true })
    } catch (err) {
      throw new Error(`Playwright couldn't attach to the packaged app (${exe}). Check that electron-builder's electronFuses leaves EnableNodeCliInspectArguments on.\n${(err as Error).message}`)
    }
  } else {
    app = await _electron.launch({ args: [ROOT], env, timeout, chromiumSandbox: true })
  }
  const window = await app.firstWindow()
  await window.waitForURL(/^http:\/\/localhost:\d+\//)
  return { app, window, dataDir }
}

// Closes the app, if it isn't already
export async function closeApp(app: ElectronApplication) {
  await app.close().catch(() => {})
}

export const test = base.extend<Launched & { problems: string[]; expected: RegExp[] }>({
  problems: async ({}, use) => { await use([]) },
  // Errors one spec expects, besides the allowlist: it pushes patterns here
  expected: async ({}, use) => { await use([]) },
  dataDir: async ({}, use, testInfo) => { await use(testInfo.outputPath('user-data')) },
  app: async ({ dataDir, problems, expected }, use) => {
    const launched = await launchApp({ dataDir })
    watch(launched.app.context(), problems, new URL(launched.window.url()).origin)
    await use(launched.app)
    await closeApp(launched.app)
    expect(problems.filter(p => !expected.some(re => re.test(p))), 'errors in the app').toEqual([])
  },
  window: async ({ app }, use) => { await use(await app.firstWindow()) },
})
export { expect }

// Saves every download of the app in `dir`, under its own name, with no
// dialog (in the main process)
export async function saveDownloadsTo(app: ElectronApplication, dir: string) {
  fs.mkdirSync(dir, { recursive: true })
  await app.evaluate(({ session }, dir) => {
    session.defaultSession.on('will-download', (_e, item) => item.setSavePath(`${dir}/${item.getFilename()}`))
  }, dir)
}

// Stands in for shell.openExternal in the main process, so a link meant for
// the browser opens nothing; resolves to a reader of the URLs it was given
export async function recordExternalOpens(app: ElectronApplication): Promise<() => Promise<string[]>> {
  await app.evaluate(({ shell }) => {
    const g = globalThis as unknown as { opened: string[] }
    g.opened = []
    shell.openExternal = async (url: string) => { g.opened.push(url) }
  })
  return () => app.evaluate(() => (globalThis as unknown as { opened: string[] }).opened)
}

// Makes a presentation from the home page and waits for the editor
export async function newPresentation(window: Page, title: string) {
  await window.goto(new URL('/dashboard', window.url()).href)
  await window.getByRole('button', { name: 'New Presentation' }).last().click()
  await window.getByPlaceholder('My Presentation').fill(title)
  await window.getByRole('button', { name: 'Create' }).click()
  await expect(window.getByRole('button', { name: 'Present', exact: true }).first()).toBeVisible({ timeout: 20_000 })
}

// Every file under a folder whose text contains `text`
export function filesContaining(dir: string, text: string): string[] {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(e => e.isFile())
    .map(e => path.join(e.parentPath, e.name))
    .filter(f => {
      // Windows won't let a file the app is writing be read: not yet, then
      try { return fs.statSync(f).size < 5_000_000 && fs.readFileSync(f, 'utf8').includes(text) } catch { return false }
    })
}

// Whether the window's page runs in Chromium's sandbox, from its process: on
// Linux one PID namespace deeper than the app (both of Chromium's sandboxes
// make one), elsewhere as Electron's process metrics say
export async function pageSandboxed(app: ElectronApplication, window: Page): Promise<boolean> {
  const pid = await app.evaluate(({ webContents }, url) => webContents.getAllWebContents().find(w => w.getURL() === url)!.getOSProcessId(), window.url())
  if (process.platform === 'linux') {
    const main = await app.evaluate(() => process.pid)
    // NSpid lists a process's id at each level of PID namespace it's in
    const levels = (p: number) => fs.readFileSync(`/proc/${p}/status`, 'utf8').match(/^NSpid:\s*(.*)$/m)![1].trim().split(/\s+/).length
    return levels(pid) > levels(main)
  }
  return app.evaluate(({ app }, pid) => app.getAppMetrics().find(m => m.pid === pid)?.sandboxed === true, pid)
}
