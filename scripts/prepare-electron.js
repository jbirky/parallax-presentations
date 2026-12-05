// Copies the server's dependencies into server/node_modules, so
// electron-builder packages them with the server (extraResources). Each is
// found as Node would find it, from the package that needs it upward, so
// what a nested package needs from the top level (glob's own brace-expansion
// needs concat-map) comes too. Nested packages come inside their parent;
// a version npm keeps in server/node_modules for the server alone stays.
// A package needed in two versions goes at the top once (the server's own
// version first), and the other version inside the package that needs it,
// as npm would nest it: archiver 7's readable-stream 4 at the top, and
// lazystream's readable-stream 2 in lazystream/node_modules.
//
//   node scripts/prepare-electron.js
const fs = require('fs')
const path = require('path')

const readPkg = dir => JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
const depsOf = dir => { const pkg = readPkg(dir); return Object.keys({ ...pkg.dependencies, ...pkg.optionalDependencies }) }

// Where `name` resolves from `fromDir`, walking up to `rootDir`, or null
function resolveFrom(name, fromDir, rootDir) {
  for (let dir = fromDir; ; dir = path.dirname(dir)) {
    const candidate = path.join(dir, 'node_modules', name)
    if (fs.existsSync(path.join(candidate, 'package.json'))) return candidate
    if (dir === rootDir || dir === path.dirname(dir)) return null
  }
}

// What the copy of server/node_modules must hold, apart from what comes
// inside a package copied whole: where it goes in the copy (a name, or
// 'a/node_modules/x' for a nested version) → where it is now
function collectServerDeps(serverDir, rootDir) {
  const tops = new Set([path.join(serverDir, 'node_modules'), path.join(rootDir, 'node_modules')])
  const isTop = (name, at) => tops.has(path.dirname(name.startsWith('@') ? path.dirname(at) : at))
  // Every package found, from the server down, as fn(name, at, dir)
  const walk = fn => {
    const seen = new Set()
    const visit = (dir, dest) => {
      const key = fs.realpathSync(dir) + '\0' + dest
      if (seen.has(key)) return
      seen.add(key)
      for (const name of depsOf(dir)) {
        const at = resolveFrom(name, dir, rootDir)
        if (at) visit(at, fn(name, at, dir, dest))
      }
    }
    visit(serverDir, '')
  }

  // The server's own versions (those npm keeps in server/node_modules) claim
  // the top first, so the server's packages find theirs where npm put them
  const placed = new Map()
  const own = path.join(serverDir, 'node_modules')
  walk((name, at, dir, dest) => {
    if (isTop(name, at) && path.dirname(name.startsWith('@') ? path.dirname(at) : at) === own) placed.set(name, at)
    return isTop(name, at) ? name : path.join(dest, path.relative(dir, at))
  })

  walk((name, at, dir, dest) => {
    // One nested in its parent comes with the parent, at the same place
    // relative to the package that found it
    if (!isTop(name, at)) return path.join(dest, path.relative(dir, at))
    const real = fs.realpathSync(at)
    // From where the package that needs it sits in the copy, Node walks up
    // and takes the first copy of `name` it meets: if that's this one, done;
    // if it's another version, this one goes inside the package that needs it
    for (let d = dest; ; d = path.dirname(d)) {
      const slot = d === '.' || d === '' ? name : path.join(d, 'node_modules', name)
      const there = placed.get(slot)
      if (there && fs.realpathSync(there) === real) return slot
      if (there) {
        const nested = path.join(dest, 'node_modules', name)
        if (!dest) throw new Error(`${name} is needed in two versions by the server itself`)
        placed.set(nested, at)
        return nested
      }
      if (d === '.' || d === '') { placed.set(name, at); return name }
    }
  })
  return placed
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
  // Shallower first, so a nested version lands inside its parent's copy
  const order = [...deps].sort(([a], [b]) => a.split(path.sep).length - b.split(path.sep).length)
  for (const [dest, src] of order) copyDirSync(src, path.join(staging, dest))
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
