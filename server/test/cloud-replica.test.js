// The desktop app's replica of a presentation's document
// (services/cloud-replica.js): its update log on disk. Needs no database;
// syncing with the site is tested in sync-feed.test.js.

const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const os = require('os')
const path = require('path')
const Y = require('yjs')
const { createLog, createReplicas, LOG } = require('../services/cloud-replica')

const tmpDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'parallax-replica-'))
const ID = '0b5e1c9a-3f2d-4e6b-9a1c-7d8e9f0a1b2c'

describe('a replica’s update log', () => {
  it('keeps every update, and reads them back in order', () => {
    const file = path.join(tmpDir(), LOG)
    const log = createLog(file)
    const doc = new Y.Doc()
    doc.on('update', u => log.append(u))
    doc.getMap('m').set('a', 1)
    doc.getMap('m').set('b', 2)
    log.close()
    const back = new Y.Doc()
    createLog(file).load(back)
    assert.deepEqual(back.getMap('m').toJSON(), { a: 1, b: 2 })
  })

  it('drops a record cut short by a crash, and keeps writing after it', () => {
    const file = path.join(tmpDir(), LOG)
    const log = createLog(file)
    const doc = new Y.Doc()
    doc.on('update', u => log.append(u))
    doc.getMap('m').set('a', 1)
    log.close()
    const whole = fs.statSync(file).size
    // Half a record: a length, then fewer bytes than it says
    fs.appendFileSync(file, Buffer.from([200, 0, 0, 0, 1, 2, 3]))
    const back = new Y.Doc()
    const again = createLog(file)
    again.load(back)
    assert.equal(fs.statSync(file).size, whole)
    assert.deepEqual(back.getMap('m').toJSON(), { a: 1 })
    back.on('update', u => again.append(u))
    back.getMap('m').set('b', 2)
    again.close()
    const third = new Y.Doc()
    createLog(file).load(third)
    assert.deepEqual(third.getMap('m').toJSON(), { a: 1, b: 2 })
  })

  it('compacts to one record past 500 updates, losing nothing', () => {
    const dir = tmpDir()
    const replicas = createReplicas({ decksDir: () => dir })
    const held = replicas.acquire(ID)
    const map = held.doc.getMap('m')
    for (let i = 0; i < 520; i++) map.set('n', i)
    held.release()
    const back = new Y.Doc()
    const log = createLog(path.join(dir, ID, LOG))
    log.load(back)
    assert.equal(back.getMap('m').get('n'), 519)
    assert.ok(log.size().entries < 30, `${log.size().entries} records`)
  })

  it('notes edits made here until a sync confirms them', () => {
    const dir = tmpDir()
    const replicas = createReplicas({ decksDir: () => dir })
    assert.equal(replicas.editedSince(ID), null)
    const held = replicas.acquire(ID)
    held.doc.getMap('m').set('a', 1)
    held.release()
    assert.match(replicas.editedSince(ID), /^\d{4}-\d\d-\d\dT/)
    // Another instance (the app restarted) still knows
    assert.ok(createReplicas({ decksDir: () => dir }).editedSince(ID))
  })

  it('closes a deck while its connection is still being made, without an uncaught error', async () => {
    const net = require('net')
    const WebSocket = require('ws')
    // Takes the connection and never answers, as a network going down can
    const silent = net.createServer(() => {})
    await new Promise(resolve => silent.listen(0, '127.0.0.1', resolve))
    const uncaught = []
    const onUncaught = err => uncaught.push(err)
    process.on('uncaughtException', onUncaught)
    try {
      const dir = tmpDir()
      const replicas = createReplicas({ decksDir: () => dir, WebSocket })
      const close = replicas.connect(ID, { url: `ws://127.0.0.1:${silent.address().port}/collab`, token: () => 't' })
      await new Promise(resolve => setTimeout(resolve, 50))
      close()
      // And a site that refuses the connection outright
      const closeRefused = replicas.connect(ID, { url: 'ws://127.0.0.1:1/collab', token: () => 't' })
      await new Promise(resolve => setTimeout(resolve, 200))
      closeRefused()
      await new Promise(resolve => setTimeout(resolve, 200))
      assert.deepEqual(uncaught.map(e => e.message), [])
      assert.equal(replicas.isConnected(ID), false)
    } finally {
      process.off('uncaughtException', onUncaught)
      silent.close()
    }
  })

  it('refuses a name that isn’t a presentation’s id', () => {
    const replicas = createReplicas({ decksDir: () => tmpDir() })
    assert.throws(() => replicas.acquire('../escape'))
    assert.equal(replicas.exists('../escape'), false)
  })
})
