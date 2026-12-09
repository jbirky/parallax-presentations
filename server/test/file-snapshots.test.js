// Versions in self-hosted storage (storage/file-storage.js): saved, read
// back for Compare in History, and restored. Needs no database.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const os = require('os')
const path = require('path')
const FileStorage = require('../storage/file-storage')

describe('versions, self-hosted', () => {
  let dir, storage
  before(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'file-snapshots-'))
    storage = new FileStorage(dir)
  })
  after(() => fs.rmSync(dir, { recursive: true, force: true }))

  it('reads a version back to compare, and restores it', async () => {
    const { id } = await storage.createPresentation({ title: 'Talk', slides: [{ id: 's1', notes: 'one' }] })
    const saved = await storage.createSnapshot(id, 'First')
    await storage.updatePresentation(id, { slides: [{ id: 's1', notes: 'two' }] })
    assert.equal((await storage.getSnapshotData(id, saved.id)).slides[0].notes, 'one')
    assert.equal(await storage.getSnapshotData(id, 'not-there'), null)
    await storage.restoreSnapshot(id, saved.id)
    assert.equal((await storage.getPresentation(id)).slides[0].notes, 'one')
  })
})
