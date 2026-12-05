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
  fs.writeFileSync(path.join(dir, 'index.js'), '')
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

  describe('a package the server and a dependency need in different versions', () => {
    let tree
    // server needs a and x; a needs x too, and finds the root's x@1, while the
    // server has its own x@2: one copy at the top can't serve both
    const make = order => {
      tree = fs.mkdtempSync(path.join(os.tmpdir(), 'prepare-electron-conflict-'))
      const nm = path.join(tree, 'node_modules')
      pkg(path.join(tree, 'server'), 'server', Object.fromEntries(order.map(n => [n, '*'])))
      pkg(path.join(nm, 'a'), 'a', { x: '^1' })
      pkg(path.join(nm, 'x'), 'x', {})
      pkg(path.join(tree, 'server', 'node_modules', 'x'), 'x', {})
    }
    after(() => fs.rmSync(tree, { recursive: true, force: true }))
    for (const order of [['a', 'x'], ['x', 'a']]) {
      it(`puts the server's version at the top, and the other inside the package that needs it, whichever comes first (${order})`, () => {
        make(order)
        const deps = collectServerDeps(path.join(tree, 'server'), tree)
        assert.equal(deps.get('x'), path.join(tree, 'server', 'node_modules', 'x'))
        assert.equal(deps.get(path.join('a', 'node_modules', 'x')), path.join(tree, 'node_modules', 'x'))
        prepare(path.join(tree, 'server'), tree)
        // In the copy, each finds the version it was built against
        const nm = path.join(tree, 'server', 'node_modules')
        fs.rmSync(path.join(tree, 'node_modules'), { recursive: true, force: true })
        assert.equal(require.resolve('x', { paths: [path.join(nm, 'a')] }), path.join(nm, 'a', 'node_modules', 'x', 'index.js'))
        assert.equal(require.resolve('x', { paths: [path.join(tree, 'server')] }), path.join(nm, 'x', 'index.js'))
        fs.rmSync(tree, { recursive: true, force: true })
      })
    }
  })
})
