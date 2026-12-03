// scripts/prepare-electron.js: the server's dependencies, as Node would find
// them, copied into server/node_modules for the desktop app. A package nested
// inside another (glob's own brace-expansion) can need one from the top level
// (concat-map): the packaged server failed to start without it.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { collectServerDeps, prepare } = require('../../scripts/prepare-electron')

let root
const pkg = (dir, name, deps = {}) => {
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name, version: '1.0.0', dependencies: deps }))
}

describe('preparing the server for the desktop app', () => {
  before(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'prepare-electron-'))
    const nm = path.join(root, 'node_modules')
    pkg(path.join(root, 'server'), 'server', { glob: '^7', own: '^2' })
    pkg(path.join(nm, 'glob'), 'glob', { 'brace-expansion': '^1' })
    pkg(path.join(nm, 'glob', 'node_modules', 'brace-expansion'), 'brace-expansion', { 'concat-map': '0.0.1' })
    pkg(path.join(nm, 'brace-expansion'), 'brace-expansion', {})
    pkg(path.join(nm, 'concat-map'), 'concat-map', {})
    pkg(path.join(nm, 'unused'), 'unused', {})
    // A version only the server uses, which npm puts in server/node_modules
    pkg(path.join(root, 'server', 'node_modules', 'own'), 'own', {})
    pkg(path.join(nm, 'own'), 'own', {})
    fs.writeFileSync(path.join(root, 'server', 'node_modules', 'own', 'server-copy'), '')
  })
  after(() => fs.rmSync(root, { recursive: true, force: true }))

  it('finds what nested packages need from the top level', () => {
    const deps = collectServerDeps(path.join(root, 'server'), root)
    assert.deepEqual([...deps.keys()].sort(), ['concat-map', 'glob', 'own'])
    assert.equal(deps.get('own'), path.join(root, 'server', 'node_modules', 'own'))
  })

  it('copies them, nested packages with their parent, and keeps the server’s own versions', () => {
    prepare(path.join(root, 'server'), root)
    const nm = path.join(root, 'server', 'node_modules')
    for (const p of ['glob', 'concat-map', 'own', 'glob/node_modules/brace-expansion']) assert.ok(fs.existsSync(path.join(nm, p, 'package.json')), p)
    assert.ok(fs.existsSync(path.join(nm, 'own', 'server-copy')), 'the server’s own version')
    assert.equal(fs.existsSync(path.join(nm, 'unused')), false)
  })
})
