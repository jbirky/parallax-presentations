// SPDX-License-Identifier: AGPL-3.0-or-later
// The desktop app's menu (electron/menu.js), in the app's language
const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const { menuTemplate, wordsFor, matchCode, CODES } = require('../../electron/menu')
const { SUPPORTED } = require('../services/locale')

const labels = items => items.flatMap(i => [i.label, ...(i.submenu ? labels(i.submenu) : [])]).filter(Boolean)

describe('the desktop menu', () => {
  it('has words for every language Parallax has', () => {
    assert.deepEqual([...CODES].sort(), [...SUPPORTED].sort())
  })

  it('is in the language picked, by its base, else English', () => {
    assert.equal(matchCode('pt-BR'), 'pt')
    assert.equal(matchCode('sv'), 'en')
    assert.equal(menuTemplate('de', { platform: 'linux' })[0].label, 'Datei')
    assert.equal(menuTemplate('xx', { platform: 'linux' })[0].label, 'File')
    assert.equal(wordsFor('fr')('startupFailed', { message: 'port' }), 'Parallax n’a pas pu démarrer\u00a0: port')
  })

  it('gives every item a label, and the app menu only on macOS', () => {
    for (const code of CODES) {
      for (const platform of ['linux', 'darwin', 'win32']) {
        const menu = menuTemplate(code, { platform })
        assert.equal(menu[0].label === 'Parallax', platform === 'darwin')
        const items = menu.flatMap(m => m.submenu).filter(i => i.type !== 'separator')
        for (const i of items) assert.ok(i.label && !/^[a-z][A-Za-z]+$/.test(i.label), `${code} ${platform}: ${i.role || 'item'} has no words`)
      }
    }
    assert.ok(labels(menuTemplate('ja', { platform: 'darwin' })).includes('Parallax を終了'))
  })

  it('opens the docs and the problem report through what the app passes', () => {
    let docs = 0, report = 0
    const help = menuTemplate('en', { platform: 'linux', openDocs: () => docs++, reportProblem: () => report++ }).find(m => m.role === 'help')
    help.submenu[0].click(); help.submenu[1].click()
    assert.deepEqual([docs, report], [1, 1])
  })
})
