// Invite rewards (services/invite-rewards.js): someone new who joins through
// an invite link earns the presentation's owner a month of Pro. Against a
// real Postgres, like collaboration.test.js; skipped without TEST_DATABASE_URL.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const { DB, startCloudServer } = require('./helpers')

const skip = DB ? false : 'TEST_DATABASE_URL is not set'
const DAY = 24 * 3600 * 1000

describe('invite rewards', { skip }, () => {
  let t, call, pool, userId, createDeck

  before(async () => {
    t = await startCloudServer()
    ;({ call, pool, userId, createDeck } = t)
    process.env.PARALLAX_INVITE_REWARD_DAYS = '30'
  })
  after(() => { process.env.PARALLAX_INVITE_REWARD_DAYS = '0'; t?.stop() })

  async function sharedDeck(owner) {
    assert.equal((await call(owner, 'GET', '/api/me')).status, 200)
    const deck = await createDeck(owner, `Rewarded ${owner}`)
    const token = (await call(owner, 'POST', `/api/presentations/${deck}/invite`)).body.inviteToken
    return { deck, token }
  }
  const join = async (who, token) => {
    assert.equal((await call(who, 'GET', '/api/me')).status, 200)
    return call(who, 'POST', `/api/invites/${token}/accept`)
  }
  const account = async who => (await pool.query('SELECT plan, plan_expires_at FROM users WHERE auth_id = $1', [who])).rows[0]

  it('gives the owner a month of Pro when a newcomer joins, once per newcomer', async () => {
    const owner = t.user('rw-owner'), newcomer = t.user('rw-new')
    const { deck, token } = await sharedDeck(owner)
    assert.equal((await call(owner, 'GET', `/api/presentations/${deck}/collaborators`)).body.inviteRewardDays, 30)

    // The invite page tells the newcomer what joining gives them, and not the owner
    await call(newcomer, 'GET', '/api/me')
    assert.equal((await call(newcomer, 'GET', `/api/invites/${token}`)).body.welcomeDays, 30)
    assert.equal((await call(owner, 'GET', `/api/invites/${token}`)).body.welcomeDays, 0)

    const joined = await join(newcomer, token)
    assert.deepEqual(joined.body, { id: deck, title: `Rewarded ${owner}`, role: 'editor', welcomeDays: 30 })
    // The newcomer has a month of Pro too, and is told so on the dashboard
    const n = await account(newcomer)
    assert.equal(n.plan, 'pro')
    assert.ok(Math.abs(n.plan_expires_at.getTime() - (Date.now() + 30 * DAY)) < 60 * 1000)
    const theirs = (await call(newcomer, 'GET', '/api/me')).body
    assert.equal(theirs.plan, 'pro')
    assert.deepEqual([theirs.inviteRewards.joined, theirs.inviteRewards.welcomed], [0, true])
    assert.equal((await call(newcomer, 'GET', `/api/invites/${token}`)).body.welcomeDays, 0)
    let a = await account(owner)
    assert.equal(a.plan, 'pro')
    const until = a.plan_expires_at.getTime()
    assert.ok(Math.abs(until - (Date.now() + 30 * DAY)) < 60 * 1000)

    const me = (await call(owner, 'GET', '/api/me')).body
    assert.equal(me.plan, 'pro')
    assert.equal(me.inviteRewards.joined, 1)
    assert.equal(me.inviteRewards.planExpiresAt, a.plan_expires_at.toISOString())

    // Joining again, or another of the owner's decks, adds nothing
    await join(newcomer, token)
    const other = await sharedDeck(owner)
    await join(newcomer, other.token)
    assert.equal((await account(owner)).plan_expires_at.getTime(), until)

    // A second newcomer stacks another month
    await join(t.user('rw-new2'), token)
    a = await account(owner)
    assert.ok(Math.abs(a.plan_expires_at.getTime() - (until + 30 * DAY)) < 60 * 1000)
  })

  it('does not reward accounts older than a day', async () => {
    const owner = t.user('rw-owner2'), old = t.user('rw-old')
    const { token } = await sharedDeck(owner)
    await call(old, 'GET', '/api/me')
    await pool.query("UPDATE users SET created_at = NOW() - interval '3 days' WHERE auth_id = $1", [old])
    assert.equal((await call(old, 'GET', `/api/invites/${token}`)).body.welcomeDays, 0)
    assert.equal((await join(old, token)).status, 200)
    assert.equal((await account(owner)).plan, 'free')
    assert.equal((await account(old)).plan, 'free')
  })

  it('caps stacked Pro at 90 days ahead, without shortening a longer end', async () => {
    const owner = t.user('rw-owner3')
    const { token } = await sharedDeck(owner)
    await pool.query("UPDATE users SET plan = 'pro', plan_expires_at = NOW() + interval '80 days' WHERE auth_id = $1", [owner])
    await join(t.user('rw-cap'), token)
    const until = (await account(owner)).plan_expires_at.getTime()
    assert.ok(Math.abs(until - (Date.now() + 90 * DAY)) < 60 * 1000)

    // Pro given for longer (from /admin) keeps its end
    await pool.query("UPDATE users SET plan_expires_at = NOW() + interval '200 days' WHERE auth_id = $1", [owner])
    const before = (await account(owner)).plan_expires_at.getTime()
    await join(t.user('rw-cap2'), token)
    assert.equal((await account(owner)).plan_expires_at.getTime(), before)
  })

  it('records but does not apply a reward to a paid or admin-given plan', async () => {
    const owner = t.user('rw-paid')
    const { token } = await sharedDeck(owner)
    await pool.query("UPDATE users SET plan = 'pro', plan_expires_at = NULL WHERE auth_id = $1", [owner])
    await join(t.user('rw-paid-new'), token)
    const a = await account(owner)
    assert.equal(a.plan, 'pro')
    assert.equal(a.plan_expires_at, null)
    const { rows } = await pool.query('SELECT granted_until, invitee_until IS NOT NULL AS welcomed FROM invite_rewards WHERE inviter_id = $1', [await userId(owner)])
    assert.deepEqual(rows, [{ granted_until: null, welcomed: true }])
    assert.equal((await account(t.user('rw-paid-new'))).plan, 'pro')
  })

  it('puts ended reward Pro back on Free', async () => {
    const owner = t.user('rw-ended')
    await call(owner, 'GET', '/api/me')
    await pool.query("UPDATE users SET plan = 'pro', plan_expires_at = NOW() - interval '1 minute' WHERE auth_id = $1", [owner])
    const { expireRewards } = require('../services/invite-rewards')
    const ended = await expireRewards({ query: (...a) => pool.query(...a) })
    assert.ok(ended.includes(owner))
    assert.deepEqual(await account(owner), { plan: 'free', plan_expires_at: null })
  })

  it('is off with PARALLAX_INVITE_REWARD_DAYS=0', async () => {
    const owner = t.user('rw-off')
    const { deck, token } = await sharedDeck(owner)
    process.env.PARALLAX_INVITE_REWARD_DAYS = '0'
    try {
      assert.equal((await call(owner, 'GET', `/api/presentations/${deck}/collaborators`)).body.inviteRewardDays, 0)
      await call(t.user('rw-off-new'), 'GET', '/api/me')
      assert.equal((await call(t.user('rw-off-new'), 'GET', `/api/invites/${token}`)).body.welcomeDays, 0)
      await join(t.user('rw-off-new'), token)
      assert.equal((await account(owner)).plan, 'free')
      assert.equal((await account(t.user('rw-off-new'))).plan, 'free')
      assert.equal((await call(owner, 'GET', '/api/me')).body.inviteRewards, null)
    } finally { process.env.PARALLAX_INVITE_REWARD_DAYS = '30' }
  })
})
