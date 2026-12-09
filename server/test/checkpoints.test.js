// Checkpoints: versions kept for you as a presentation changes, at most one
// every 10 minutes, and one before every restore (migration 058 in Postgres,
// FileStorage self-hosted). The Postgres half needs TEST_DATABASE_URL, as
// collaboration.test.js does; without it, it is skipped.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { DB, startCloudServer } = require('./helpers')
const FileStorage = require('../storage/file-storage')

const slide = text => ({ id: 's1', elements: [{ id: 'e1', type: 'text', x: 0, y: 0, width: 100, height: 50, zIndex: 1, content: `<p>${text}</p>` }] })
const textOf = deck => deck.slides[0].elements[0].content

describe('checkpoints, in Postgres', { skip: DB ? false : 'TEST_DATABASE_URL is not set' }, () => {
  let t, call, createDeck, pool
  before(async () => {
    t = await startCloudServer()
    ;({ call, createDeck, pool } = t)
  })
  after(async () => { await t?.stop() })

  const versions = async (who, id) => (await call(who, 'GET', `/api/presentations/${id}/snapshots`)).body
  const save = async (who, id, text) => {
    const res = await call(who, 'PUT', `/api/presentations/${id}`, { slides: [slide(text)] })
    assert.equal(res.status, 200, JSON.stringify(res.body))
  }
  // As if the deck's checkpoints were kept a quarter of an hour earlier
  const age = id => pool.query(`UPDATE snapshots SET created_at = created_at - INTERVAL '15 minutes' WHERE presentation_id = $1`, [id])

  it('keeps the presentation as it was before a change, at most once every 10 minutes', async () => {
    const owner = t.user('owner')
    const id = await createDeck(owner, 'Talk', { slides: [slide('one')] })
    assert.deepEqual(await versions(owner, id), [])

    await save(owner, id, 'two')
    await save(owner, id, 'three')
    let list = await versions(owner, id)
    assert.equal(list.length, 1)
    assert.equal(list[0].kind, 'autosave')
    assert.equal(textOf((await call(owner, 'GET', `/api/presentations/${id}/snapshots/${list[0].id}/data`)).body), '<p>one</p>')

    // Ink drawn while presenting isn't a change to keep a checkpoint for
    await age(id)
    assert.equal((await call(owner, 'PUT', `/api/presentations/${id}`, { annotationSets: [{ id: 'ink' }] })).status, 200)
    assert.equal((await versions(owner, id)).length, 1)

    await save(owner, id, 'four')
    list = await versions(owner, id)
    assert.equal(list.length, 2)
    assert.equal(textOf((await call(owner, 'GET', `/api/presentations/${id}/snapshots/${list[0].id}/data`)).body), '<p>three</p>')
  })

  it('keeps the presentation before a restore, so the restore can be undone', async () => {
    const owner = t.user('owner')
    const id = await createDeck(owner, 'Talk', { slides: [slide('one')] })
    const saved = (await call(owner, 'POST', `/api/presentations/${id}/snapshot`, { name: 'First' })).body
    await save(owner, id, 'two')
    const restored = await call(owner, 'POST', `/api/presentations/${id}/restore/${saved.id}`)
    assert.equal(restored.status, 200)
    assert.equal(textOf(restored.body), '<p>one</p>')
    const list = await versions(owner, id)
    assert.deepEqual(list.map(v => v.kind || null), ['restore', 'autosave', null])
    assert.equal(list[0].name, 'Before restoring')
    assert.equal(textOf((await call(owner, 'GET', `/api/presentations/${id}/snapshots/${list[0].id}/data`)).body), '<p>two</p>')
  })

  it('keeps a presentation’s latest 30, apart from the versions people save', async () => {
    const owner = t.user('owner')
    const id = await createDeck(owner, 'Talk', { slides: [slide('0')] })
    await call(owner, 'POST', `/api/presentations/${id}/snapshot`, { name: 'Mine' })
    for (let i = 1; i <= 32; i++) { await age(id); await save(owner, id, String(i)) }
    const list = await versions(owner, id)
    assert.equal(list.filter(v => v.kind).length, 30)
    assert.equal(list.filter(v => !v.kind).length, 1)
    assert.equal(textOf((await call(owner, 'GET', `/api/presentations/${id}/snapshots/${list[0].id}/data`)).body), '<p>31</p>')
  })
})

describe('checkpoints, self-hosted', () => {
  let dir, storage
  before(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'checkpoints-'))
    storage = new FileStorage(dir)
  })
  after(() => fs.rmSync(dir, { recursive: true, force: true }))

  it('keeps a checkpoint before a change at most every 10 minutes, and one before a restore', async () => {
    const { id } = await storage.createPresentation({ title: 'Talk', slides: [slide('one')] })
    await storage.updatePresentation(id, { slides: [slide('two')] })
    await storage.updatePresentation(id, { slides: [slide('three')] })
    await storage.updatePresentation(id, { annotationSets: [{ id: 'ink' }] })
    let list = await storage.listSnapshots(id)
    assert.deepEqual(list.map(v => v.kind), ['autosave'])
    assert.equal(textOf(await storage.getSnapshotData(id, list[0].id)), '<p>one</p>')

    await storage.restoreSnapshot(id, list[0].id)
    assert.equal(textOf(await storage.getPresentation(id)), '<p>one</p>')
    list = await storage.listSnapshots(id)
    assert.deepEqual(list.map(v => v.kind), ['restore', 'autosave'])
    assert.equal(textOf(await storage.getSnapshotData(id, list[0].id)), '<p>three</p>')
  })
})
