// Copies the server's dependencies into server/node_modules, so
// electron-builder packages them with the server (extraResources). Each is
// found as Node would find it, from the package that needs it upward, so
// what a nested package needs from the top level (glob's own brace-expansion
// needs concat-map) comes too. Nested packages come inside their parent;
// a version npm keeps in server/node_modules for the server alone stays.
// A package needed in two versions at the top level stops it with an error.
//
//   node scripts/prepare-electron.js
const fs = require('fs')
const path = require('path')

const readPkg = dir => JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))

// Where `name` resolves from `fromDir`, walking up to `rootDir`, or null
function resolveFrom(name, fromDir, rootDir) {
  for (let dir = fromDir; ; dir = path.dirname(dir)) {
    const candidate = path.join(dir, 'node_modules', name)
    if (fs.existsSync(path.join(candidate, 'package.json'))) return candidate
    if (dir === rootDir || dir === path.dirname(dir)) return null
  }
}

// The packages server/node_modules must hold at its top level: name → where
// it is now (the server's own node_modules first, then the root's)
function collectServerDeps(serverDir, rootDir) {
  const tops = new Set([path.join(serverDir, 'node_modules'), path.join(rootDir, 'node_modules')])
  const found = new Map()
  const neededBy = new Map()
  const seen = new Set()
  const visit = dir => {
    const real = fs.realpathSync(dir)
    if (seen.has(real)) return
    seen.add(real)
    const pkg = readPkg(dir)
    for (const name of Object.keys({ ...pkg.dependencies, ...pkg.optionalDependencies })) {
      const at = resolveFrom(name, dir, rootDir)
      if (!at) continue
      // One at the top of a node_modules folder goes at the top of the copy;
      // a nested one comes inside the package it's nested in
      const parent = path.dirname(name.startsWith('@') ? path.dirname(at) : at)
      if (tops.has(parent)) {
        const had = found.get(name)
        // Two copies can't share one top-level folder: rather than ship one
        // of them to the package built against the other, stop
        if (had && fs.realpathSync(had) !== fs.realpathSync(at)) {
          throw new Error(`${name} is needed from ${had} (by ${neededBy.get(name)}) and from ${at} (by ${dir}); the packaged server can hold only one at its top level`)
        }
        found.set(name, at)
        if (!neededBy.has(name)) neededBy.set(name, dir)
      }
      visit(at)
    }
  }
  visit(serverDir)
  return found
}

function copyDirSync(src, dest) {
  fs.mkdirSync(dest, { recursive: true })
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name)
    const destPath = path.join(dest, entry.name)
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath)
    } else if (entry.isSymbolicLink()) {
      const target = fs.readlinkSync(srcPath)
      try { fs.symlinkSync(target, destPath) } catch { copyDirSync(fs.realpathSync(srcPath), destPath) }
    } else {
      fs.copyFileSync(srcPath, destPath)
    }
  }
}

// Collects first, from server/node_modules as it is, then puts the copy in
// its place
function prepare(serverDir, rootDir) {
  const deps = collectServerDeps(serverDir, rootDir)
  const staging = path.join(serverDir, '.node_modules-electron')
  fs.rmSync(staging, { recursive: true, force: true })
  for (const [name, src] of deps) copyDirSync(src, path.join(staging, name))
  fs.mkdirSync(staging, { recursive: true })
  const serverModules = path.join(serverDir, 'node_modules')
  fs.rmSync(serverModules, { recursive: true, force: true })
  fs.renameSync(staging, serverModules)
  return deps.size
}

module.exports = { collectServerDeps, prepare }

if (require.main === module) {
  const root = path.join(__dirname, '..')
  console.log(`Copied ${prepare(path.join(root, 'server'), root)} packages into server/node_modules/`)
}
