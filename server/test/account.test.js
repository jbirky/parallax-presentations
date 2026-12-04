// Your data: downloading everything, and deleting an account after its
// 30-day grace period (services/account-export.js, account-deletion.js),
// through the HTTP API against a real Postgres. Needs TEST_DATABASE_URL, as
// collaboration.test.js describes; skipped without it. A test user's email
// address is <their id>@test.local.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const path = require('path')
const { DB, startCloudServer } = require('./helpers')

const skip = DB ? false : 'TEST_DATABASE_URL is not set'
const JSZip = require(require.resolve('jszip', { paths: [path.join(__dirname, '..', '..', 'client')] }))

describe('your data', { skip }, () => {
  let t, call, pool, userId
  let siteAdmin, leaver, boss, mate, stays
  let accountDeletion

  const email = who => `${who}@test.local`
  const makeTeam = async (owner, name) => {
    const res = await call(siteAdmin, 'POST', '/api/admin/teams', { name: `${name} ${t.run}`, ownerEmail: email(owner), seats: 5 })
    assert.equal(res.status, 201, JSON.stringify(res.body))
    return res.body.team.id
  }
  const join = async (teamId, by, who, role = 'admin') => {
    const { token } = (await call(by, 'POST', `/api/teams/${teamId}/invites`, { role })).body
    assert.equal((await call(who, 'POST', `/api/team-invites/${token}/accept`)).status, 200)
  }

  before(async () => {
    t = await startCloudServer()
    ;({ call, pool, userId } = t)
    ;[siteAdmin, leaver, boss, mate, stays] = ['site-admin', 'leaver', 'boss', 'mate', 'stays'].map(t.user)
    process.env.ADMIN_USER_IDS = siteAdmin
    for (const who of [siteAdmin, leaver, boss, mate, stays]) assert.equal((await call(who, 'GET', '/api/me')).status, 200)
    accountDeletion = require('../services/account-deletion')
  })

  after(() => t?.stop())

  it('downloads everything as a zip, through a link that works once', async () => {
    const deck = await t.createDeck(leaver, 'Thesis defense')
    await pool.query(
      `INSERT INTO themes (user_id, name, doc) VALUES ($1, 'Lab look', '{"base":"black"}')`, [await userId(leaver)]
    )
    assert.equal((await call(null, 'POST', '/api/me/export')).status, 401)
    const { status, body } = await call(leaver, 'POST', '/api/me/export')
    assert.equal(status, 200)
    assert.match(body.url, /^\/api\/account-export\/[\w-]{20,}$/)

    const res = await fetch(t.base + body.url)
    assert.equal(res.status, 200)
    assert.equal(res.headers.get('content-type'), 'application/zip')
    assert.match(res.headers.get('content-disposition'), /parallax-export-\d{4}-\d\d-\d\d\.zip/)
    const zip = await JSZip.loadAsync(Buffer.from(await res.arrayBuffer()))
    const names = Object.keys(zip.files)
    const dir = `decks/Thesis-defense-${deck.slice(0, 8)}`
    for (const name of ['README.txt', 'account.json', `${dir}/deck.json`, `${dir}/deck.html`]) {
      assert.ok(names.includes(name), `${name} in ${names.join(', ')}`)
    }
    assert.ok(names.some(n => /^themes\/Lab-look-[0-9a-f]{8}\.json$/.test(n)))
    const account = JSON.parse(await zip.file('account.json').async('string'))
    assert.equal(account.email, email(leaver))
    assert.equal(JSON.parse(await zip.file(`${dir}/deck.json`).async('string')).title, 'Thesis defense')
    assert.match(await zip.file(`${dir}/deck.html`).async('string'), /<html/i)

    // Used, the link is gone
    assert.equal((await fetch(t.base + body.url)).status, 404)
    assert.equal((await fetch(t.base + '/api/account-export/nonsense')).status, 404)
  })

  it('asks for the email address, and is blocked while they own a team with others in it', async () => {
    const summary = await call(leaver, 'GET', '/api/me/deletion')
    assert.equal(summary.status, 200)
    assert.equal(summary.body.graceDays, 30)
    assert.equal(summary.body.scheduledAt, null)

    assert.equal((await call(leaver, 'POST', '/api/me/deletion', {})).status, 400)
    assert.equal((await call(leaver, 'POST', '/api/me/deletion', { confirm: 'someone@else.org' })).status, 400)

    const own = await makeTeam(leaver, 'Leaver lab')
    await join(own, leaver, mate)
    const blocked = await call(leaver, 'POST', '/api/me/deletion', { confirm: email(leaver) })
    assert.equal(blocked.status, 409)
    assert.deepEqual(blocked.body.blockingTeams.map(x => x.id), [own])
    assert.equal((await call(leaver, 'GET', '/api/me/deletion')).body.blockingTeams.length, 1)

    // Handed over, it no longer blocks
    assert.equal((await call(leaver, 'POST', `/api/teams/${own}/transfer`, { userId: await userId(mate) })).status, 200)
    assert.deepEqual((await call(leaver, 'GET', '/api/me/deletion')).body.blockingTeams, [])
  })

  it('schedules the deletion 30 days ahead, and turns off links and AI tokens', async () => {
    const deck = await t.createDeck(leaver, 'Shared talk')
    assert.equal((await call(leaver, 'POST', `/api/presentations/${deck}/share`)).status, 200)
    assert.equal((await call(leaver, 'POST', '/api/me/ai-tokens', { name: 'Claude Code' })).status, 201)

    const res = await call(leaver, 'POST', '/api/me/deletion', { confirm: `  ${email(leaver).toUpperCase()} ` })
    assert.equal(res.status, 200, JSON.stringify(res.body))
    const days = (new Date(res.body.scheduledAt) - Date.now()) / 86400000
    assert.ok(days > 29.9 && days <= 30, `${days} days`)
    assert.equal((await call(leaver, 'GET', '/api/me')).body.deletionScheduledAt, res.body.scheduledAt)

    const me = await userId(leaver)
    const { rows: shared } = await pool.query('SELECT COUNT(*)::int AS n FROM presentations WHERE user_id = $1 AND share_enabled', [me])
    assert.equal(shared[0].n, 0)
    const { rows: tokens } = await pool.query('SELECT COUNT(*)::int AS n FROM ai_tokens WHERE user_id = $1 AND revoked_at IS NULL', [me])
    assert.equal(tokens[0].n, 0)
    // Asking again changes nothing
    const again = await call(leaver, 'POST', '/api/me/deletion', { confirm: email(leaver) })
    assert.equal(again.body.scheduledAt, res.body.scheduledAt)
    // The account still works meanwhile
    assert.equal((await call(leaver, 'GET', `/api/presentations/${deck}`)).status, 200)
  })

  it('is canceled by keeping the account', async () => {
    const kept = await call(leaver, 'DELETE', '/api/me/deletion')
    assert.equal(kept.status, 200)
    assert.equal(kept.body.scheduledAt, null)
    assert.equal((await call(leaver, 'GET', '/api/me')).body.deletionScheduledAt, null)
  })

  it('deletes the account when the date passes, handing team work to the team owner', async () => {
    const bossTeam = await makeTeam(boss, 'Boss lab')
    await join(bossTeam, boss, leaver, 'member')
    const teamDeck = (await call(leaver, 'POST', '/api/presentations', { title: 'Group meeting', teamId: bossTeam })).body.id
    const ownDeck = await t.createDeck(leaver, 'My notes')
    const solo = await makeTeam(leaver, 'Solo lab')
    const me = await userId(leaver)
    await pool.query(
      `INSERT INTO uploads (presentation_id, user_id, filename, storage_key) VALUES ($1, $2, 'x.png', $4), ($3, $2, 'y.png', $5)`,
      [ownDeck, me, teamDeck, `k1-${t.run}`, `k2-${t.run}`]
    )
    assert.equal((await call(leaver, 'POST', '/api/me/deletion', { confirm: email(leaver) })).status, 200)

    // Not yet due: the sweep leaves it
    const deletedUsers = []
    const clerkClient = { users: { deleteUser: async id => { deletedUsers.push(id) } } }
    await accountDeletion.sweepDeletions(pool, { clerkClient, stripe: null })
    assert.equal((await pool.query('SELECT 1 FROM users WHERE id = $1', [me])).rows.length, 1)

    await pool.query(`UPDATE users SET deletion_scheduled_at = NOW() - interval '1 minute' WHERE id = $1`, [me])
    assert.ok(await accountDeletion.sweepDeletions(pool, { clerkClient, stripe: null }) >= 1)

    // The sweep takes every due account in the database, which other test
    // files share: this one's among them
    assert.ok(deletedUsers.includes(leaver), JSON.stringify(deletedUsers))
    assert.equal((await pool.query('SELECT 1 FROM users WHERE id = $1', [me])).rows.length, 0)
    assert.equal((await pool.query('SELECT 1 FROM presentations WHERE id = $1', [ownDeck])).rows.length, 0)
    assert.equal((await pool.query('SELECT 1 FROM teams WHERE id = $1', [solo])).rows.length, 0)
    const { rows: [moved] } = await pool.query('SELECT user_id FROM presentations WHERE id = $1', [teamDeck])
    assert.equal(moved.user_id, await userId(boss))
    const { rows: files } = await pool.query('SELECT filename, user_id FROM uploads WHERE storage_key IN ($1, $2)', [`k1-${t.run}`, `k2-${t.run}`])
    assert.deepEqual(files.map(f => [f.filename, f.user_id]), [['y.png', await userId(boss)]])
    // The team keeps going without them
    assert.equal((await call(boss, 'GET', `/api/presentations/${teamDeck}`)).status, 200)
  })

  it('waits for a team that gained members after the request to be handed over', async () => {
    await t.createDeck(stays, 'Kept')
    assert.equal((await call(stays, 'POST', '/api/me/deletion', { confirm: email(stays) })).status, 200)
    const late = await makeTeam(stays, 'Late lab')
    await join(late, stays, mate)
    const me = await userId(stays)
    await pool.query(`UPDATE users SET deletion_scheduled_at = NOW() - interval '1 minute' WHERE id = $1`, [me])
    assert.equal(await accountDeletion.deleteAccountNow(pool, me, { stripe: null }), false)
    assert.equal((await pool.query('SELECT 1 FROM users WHERE id = $1', [me])).rows.length, 1)
  })

  it('is for signed-in accounts only', async () => {
    assert.equal((await call(null, 'GET', '/api/me/deletion')).status, 401)
    assert.equal((await call(null, 'DELETE', '/api/me/deletion')).status, 401)
  })
})
