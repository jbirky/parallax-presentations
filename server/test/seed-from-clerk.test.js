// Moving accounts from Clerk to Better Auth ahead of the switch
// (server/auth/seed-from-clerk.js), against the Postgres in
// TEST_DATABASE_URL, with Clerk's user list faked. The server runs with
// Clerk, as it will while the seed runs.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('crypto')
const { DB, startCloudServer } = require('./helpers')

describe('seeding Better Auth from Clerk', { skip: !DB && 'TEST_DATABASE_URL is not set' }, () => {
  let t, seed, clerkUsers, clerkClient
  const email = (address, status = 'verified') => ({ id: `idn_${crypto.randomBytes(4).toString('hex')}`, emailAddress: address, verification: { status } })

  before(async () => {
    t = await startCloudServer()
    seed = require('../auth/seed-from-clerk')
    clerkUsers = []
    // Only this test's users: the database has others' from other test files
    clerkClient = { users: { getUserList: async ({ offset }) => ({ data: clerkUsers.slice(offset, offset + 100) }) } }
  })
  after(async () => { await t?.stop() })

  // A Clerk user with a Parallax account that hasn't been to the server yet
  // in this run (so nothing is cached)
  async function clerkUser(name, { externals = [], extraEmails = [], account = true } = {}) {
    const id = `user_${t.user(name)}`
    const primary = email(`${t.user(name)}@gmail.com`)
    const cu = {
      id, firstName: name, lastName: 'Test', username: null, imageUrl: `https://img.clerk.test/${name}.png`, createdAt: Date.now() - 86400000,
      primaryEmailAddressId: primary.id, emailAddresses: [primary, ...extraEmails],
      externalAccounts: externals.map(([provider, providerUserId]) => ({ provider, providerUserId })),
    }
    clerkUsers.push(cu)
    let userId = null
    if (account) {
      userId = crypto.randomUUID()
      await t.pool.query("INSERT INTO users (id, email, name, auth_provider, auth_id) VALUES ($1, $2, $3, 'clerk', $4)", [userId, primary.emailAddress, name, id])
    }
    return { cu, userId }
  }
  const accountOf = userId => t.pool.query('SELECT auth_id, auth_provider, clerk_id FROM users WHERE id = $1', [userId]).then(r => r.rows[0])

  it('reports in a dry run, and writes nothing', async () => {
    const { cu, userId } = await clerkUser('dry', { externals: [['oauth_google', `g-${t.run}-dry`]] })
    const { counts } = await seed.seedFromClerk({ pool: t.pool, clerkClient })
    assert.equal(counts.seeded, 1)
    assert.deepEqual(await accountOf(userId), { auth_id: cu.id, auth_provider: 'clerk', clerk_id: null })
    assert.equal((await t.pool.query('SELECT count(*)::int AS n FROM auth_user WHERE email = $1', [cu.emailAddresses[0].emailAddress])).rows[0].n, 0)
    clerkUsers.length = 0
    await t.pool.query('DELETE FROM users WHERE id = $1', [userId])
  })

  it('moves each account, by its Google and GitHub ids, keeping school addresses', async () => {
    const ada = await clerkUser('ada', {
      externals: [['oauth_google', `g-${t.run}-ada`], ['oauth_github', `${t.run}1`]],
      extraEmails: [email(`ada-${t.run}@cs.uw.edu`), email(`ada-${t.run}@unverified.edu`, 'unverified')],
    })
    const kim = await clerkUser('kim', { externals: [['oauth_github', `${t.run}2`]] })
    const never = await clerkUser('never', { account: false })
    const lines = []
    const { counts } = await seed.seedFromClerk({ pool: t.pool, clerkClient, apply: true, log: l => lines.push(l) })
    assert.deepEqual(counts, { seeded: 2, already: 0, 'no-account': 1, conflict: 0 })

    const moved = await accountOf(ada.userId)
    assert.equal(moved.auth_provider, 'better-auth')
    assert.equal(moved.clerk_id, ada.cu.id)
    assert.match(moved.auth_id, /^[A-Za-z0-9]{32}$/)
    const { rows: [authUser] } = await t.pool.query('SELECT name, email, email_verified, image FROM auth_user WHERE id = $1', [moved.auth_id])
    assert.deepEqual(authUser, { name: 'ada Test', email: ada.cu.emailAddresses[0].emailAddress, email_verified: true, image: 'https://img.clerk.test/ada.png' })
    const { rows: links } = await t.pool.query('SELECT provider_id, account_id FROM auth_account WHERE user_id = $1 ORDER BY provider_id', [moved.auth_id])
    assert.deepEqual(links, [{ provider_id: 'github', account_id: `${t.run}1` }, { provider_id: 'google', account_id: `g-${t.run}-ada` }])
    const { rows: schools } = await t.pool.query('SELECT email FROM user_emails WHERE user_id = $1 AND verified_at IS NOT NULL', [ada.userId])
    assert.deepEqual(schools.map(r => r.email), [`ada-${t.run}@cs.uw.edu`])
    assert.equal((await accountOf(kim.userId)).auth_provider, 'better-auth')
    assert.ok(lines.some(l => l.includes(ada.cu.id) && l.includes('google+github')))
    assert.equal(never.userId, null)

    // Again: nothing more to do
    const again = await seed.seedFromClerk({ pool: t.pool, clerkClient, apply: true })
    assert.deepEqual(again.counts, { seeded: 0, already: 2, 'no-account': 1, conflict: 0 })
  })

  it('keeps Clerk sign-ins working for moved accounts until the switch', async () => {
    const { cu, userId } = await clerkUser('lee', { externals: [['oauth_google', `g-${t.run}-lee`]] })
    await seed.seedFromClerk({ pool: t.pool, clerkClient, apply: true })
    assert.equal((await accountOf(userId)).auth_provider, 'better-auth')
    const me = await t.call(cu.id, 'GET', '/api/me')
    assert.equal(me.status, 200)
    assert.equal(me.body.id, userId, 'the same account, found by clerk_id')
    const { rows: [{ n }] } = await t.pool.query('SELECT count(*)::int AS n FROM users WHERE auth_id = $1 OR clerk_id = $1', [cu.id])
    assert.equal(n, 1, 'no second account')
  })

  it('reports an account Better Auth already gave a second Parallax account, and leaves it', async () => {
    const { cu, userId } = await clerkUser('dup', { externals: [['oauth_google', `g-${t.run}-dup`]] })
    const authId = seed.newId()
    await t.pool.query('INSERT INTO auth_user (id, name, email, email_verified) VALUES ($1, $2, $3, true)', [authId, 'dup', cu.emailAddresses[0].emailAddress])
    await t.pool.query("INSERT INTO users (id, email, name, auth_provider, auth_id) VALUES ($1, $2, 'dup', 'better-auth', $3)", [crypto.randomUUID(), `other-${t.run}@test.local`, authId])
    const lines = []
    const { counts } = await seed.seedFromClerk({ pool: t.pool, clerkClient, apply: true, log: l => lines.push(l) })
    assert.equal(counts.conflict, 1)
    assert.equal((await accountOf(userId)).auth_provider, 'clerk')
    assert.ok(lines.some(l => l.startsWith('conflict') && l.includes(authId)))
  })

  it('leaves an account whose email a Better Auth user has unverified', async () => {
    const { cu, userId } = await clerkUser('unv', { externals: [['oauth_google', `g-${t.run}-unv`]] })
    const authId = seed.newId()
    await t.pool.query('INSERT INTO auth_user (id, name, email, email_verified) VALUES ($1, $2, $3, false)', [authId, 'unv', cu.emailAddresses[0].emailAddress])
    const lines = []
    await seed.seedFromClerk({ pool: t.pool, clerkClient, apply: true, log: l => lines.push(l) })
    assert.equal((await accountOf(userId)).auth_provider, 'clerk')
    assert.ok(lines.some(l => l.startsWith('conflict') && l.includes(cu.id) && l.includes(authId) && l.includes('unverified')))
    assert.equal((await t.pool.query('SELECT count(*)::int AS n FROM auth_account WHERE user_id = $1', [authId])).rows[0].n, 0, 'not linked to it')
    await t.pool.query('DELETE FROM auth_user WHERE id = $1', [authId])
  })

  it('deletes a moved account’s Clerk user too, so it can’t sign in to a new, empty account', async () => {
    const { cu, userId } = await clerkUser('gone', { externals: [['oauth_google', `g-${t.run}-gone`]] })
    await seed.seedFromClerk({ pool: t.pool, clerkClient, apply: true })
    const { auth_id: authId } = await accountOf(userId)
    await t.pool.query(`UPDATE users SET deletion_scheduled_at = NOW() - interval '1 minute' WHERE id = $1`, [userId])
    const deleted = []
    const accountDeletion = require('../services/account-deletion')
    assert.equal(await accountDeletion.deleteAccountNow(t.pool, userId, { stripe: null, clerkClient: { users: { deleteUser: async id => { deleted.push(id) } } } }), true)
    assert.deepEqual(deleted, [cu.id])
    assert.equal((await t.pool.query('SELECT count(*)::int AS n FROM auth_user WHERE id = $1', [authId])).rows[0].n, 0)
  })

  it('gives ADMIN_USER_IDS as account ids, for after the switch', async () => {
    const { cu, userId } = await clerkUser('boss', { externals: [['oauth_google', `g-${t.run}-boss`]] })
    await seed.seedFromClerk({ pool: t.pool, clerkClient, apply: true })
    const ids = await seed.adminAccountIds({ pool: t.pool, env: { ADMIN_USER_IDS: ` ${cu.id}, user_nobody_${t.run}, ${userId}` } })
    assert.equal(ids, `${userId},user_nobody_${t.run}`)
    assert.equal(await seed.adminAccountIds({ pool: t.pool, env: {} }), '')
  })

  it('reverts to Clerk ids', async () => {
    const { cu, userId } = await clerkUser('back', { externals: [['oauth_github', `${t.run}9`]] })
    await seed.seedFromClerk({ pool: t.pool, clerkClient, apply: true })
    const dry = await seed.revertToClerk({ pool: t.pool })
    assert.ok(dry.reverted >= 1)
    assert.equal((await accountOf(userId)).auth_provider, 'better-auth', 'a dry run changes nothing')
    await seed.revertToClerk({ pool: t.pool, apply: true })
    assert.deepEqual(await accountOf(userId), { auth_id: cu.id, auth_provider: 'clerk', clerk_id: cu.id })
    // …and seeding again finds it by its Clerk id
    const { counts } = await seed.seedFromClerk({ pool: t.pool, clerkClient, apply: true })
    assert.ok(counts.seeded >= 1)
    assert.equal((await accountOf(userId)).auth_provider, 'better-auth')
  })
})
