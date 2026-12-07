// Secrets stored encrypted (utils/crypto.js), and the hosted service's refusal
// to start without the key (index.js)

const { describe, it, afterEach } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const path = require('node:path')

const KEY = 'PARALLAX_ENCRYPTION_KEY'
const before = process.env[KEY]
afterEach(() => { if (before === undefined) delete process.env[KEY]; else process.env[KEY] = before })

describe('the encryption key', () => {
  it('counts only as 64 hex characters', () => {
    const { hasEncryptionKey } = require('../utils/crypto')
    for (const [value, ok] of [['', false], ['abc', false], ['g'.repeat(64), false], ['a'.repeat(63), false], ['0F'.repeat(32), true]]) {
      process.env[KEY] = value
      assert.equal(hasEncryptionKey(), ok, JSON.stringify(value))
    }
  })

  it('keeps cloud mode from starting without it', () => {
    // A child process, with dotenv stubbed so the repo's own settings file
    // can't supply a key
    const script = `
      const Module = require('module')
      const load = Module._load
      Module._load = function (request, ...rest) {
        return request === 'dotenv' ? { config: () => ({ parsed: {} }) } : load.call(this, request, ...rest)
      }
      try { require(${JSON.stringify(path.join(__dirname, '..', 'index.js'))}) } catch (err) { console.log(err.message); process.exit(3) }
      process.exit(0)`
    const env = { ...process.env, PARALLAX_MODE: 'cloud', NODE_ENV: 'test' }
    delete env[KEY]
    const run = spawnSync(process.execPath, ['-e', script], { env, encoding: 'utf8', timeout: 60000 })
    assert.equal(run.status, 3, run.stderr)
    assert.match(run.stdout, /PARALLAX_ENCRYPTION_KEY must be 64 hex characters in cloud mode/)
  })
})
