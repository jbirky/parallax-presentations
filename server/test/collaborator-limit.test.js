// The invite link takes no one new past its plan's editors: one on Free,
// any number on Pro, and editors who joined before stay
const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const { acceptInvite, collaboratorLimit } = require('../services/collaboration')

const cloud = { cloud: true }
// A presentation owned by "owner" on `plan` with `editors` editors, `joined` saying whether the caller is one
function storage({ plan = 'free', editors = 0, joined = false } = {}) {
  const inserts = []
  return {
    inserts,
    async query(sql, params) {
      if (/^\s*SELECT p\.id/.test(sql)) return { rows: [{ id: 'd1', title: 'Talk', user_id: 'owner', plan, joined, editors }] }
      if (/INSERT INTO presentation_collaborators/.test(sql)) { inserts.push(params); return { rowCount: joined ? 0 : 1 } }
      throw new Error(`unexpected query: ${sql}`)
    },
  }
}

describe('collaborator limit', () => {
  it('is one on Free and for guests, none on Pro and Team, and none self-hosted', () => {
    assert.equal(collaboratorLimit('free', cloud), 1)
    assert.equal(collaboratorLimit(null, cloud), 1)
    assert.equal(collaboratorLimit('guest', cloud), 1)
    assert.equal(collaboratorLimit('pro', cloud), null)
    assert.equal(collaboratorLimit('team', cloud), null)
    assert.equal(collaboratorLimit('free', { cloud: false }), null)
  })

  it('lets the first editor join a Free presentation, and no second', async () => {
    const first = storage({ editors: 0 })
    assert.deepEqual(await acceptInvite(first, 'tok', 'u1', cloud), { id: 'd1', title: 'Talk', role: 'editor', added: true })
    const second = storage({ editors: 1 })
    assert.deepEqual(await acceptInvite(second, 'tok', 'u2', cloud), { id: 'd1', title: 'Talk', full: { limit: 1, plan: 'Free' } })
    assert.equal(second.inserts.length, 0)
  })

  it('lets an editor who joined before back in, the owner in, and anyone onto Pro', async () => {
    assert.equal((await acceptInvite(storage({ editors: 3, joined: true }), 'tok', 'u1', cloud)).role, 'editor')
    assert.equal((await acceptInvite(storage({ editors: 1 }), 'tok', 'owner', cloud)).role, 'owner')
    assert.equal((await acceptInvite(storage({ plan: 'pro', editors: 40 }), 'tok', 'u9', cloud)).added, true)
  })
})
