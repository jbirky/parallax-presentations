// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Moves accounts from Clerk to Better Auth ahead of the switch, so the first
// Better Auth sign-in lands in the same Parallax account: by the Google or
// GitHub account's own id, as Better Auth matches a returning sign-in, not
// just by email. For each Clerk user with a Parallax account:
//
// - an auth_user with their primary email (verified), name and picture;
// - an auth_account per Google or GitHub account linked in Clerk
//   (provider_id google|github, account_id the provider's user id);
// - their other verified addresses in user_emails (school addresses);
// - users.clerk_id = the Clerk id, auth_id = the auth_user's,
//   auth_provider = 'better-auth'.
//
// Clerk keeps working meanwhile: provisioning looks Clerk ids up in
// users.clerk_id too (index.js provisionUser). Safe to run again: accounts
// already moved are skipped, so run it once more just before the switch for
// anyone who signed up in between.
//
// In the server's container, from /app:
//   node server/auth/seed-from-clerk.js            # dry run: report only
//   node server/auth/seed-from-clerk.js --apply    # write, in one transaction
//   node server/auth/seed-from-clerk.js --revert   # back to Clerk ids
// It needs DATABASE_URL and CLERK_SECRET_KEY (the container has both).

const crypto = require('crypto')

const PROVIDERS = { oauth_google: 'google', oauth_github: 'github' }
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

// An id like Better Auth's own: 32 letters and digits
function newId() {
  const bytes = crypto.randomBytes(32)
  return [...bytes].map(b => ALPHABET[b % ALPHABET.length]).join('')
}

const verified = e => e?.verification?.status === 'verified'

// Every Clerk user, a page at a time
async function* clerkUsers(clerkClient) {
  for (let offset = 0; ; offset += 100) {
    const page = await clerkClient.users.getUserList({ limit: 100, offset, orderBy: '+created_at' })
    const users = Array.isArray(page) ? page : page.data
    yield* users
    if (users.length < 100) return
  }
}

// One Clerk user; returns what happened: 'seeded', 'already', 'no-account',
// with notes
async function seedOne(db, cu) {
  const { rows: [account] } = await db.query(
    'SELECT id, email, auth_id, auth_provider, clerk_id FROM users WHERE auth_id = $1 OR clerk_id = $1', [cu.id])
  if (!account) return { result: 'no-account' }
  if (account.auth_provider === 'better-auth' && account.clerk_id === cu.id) return { result: 'already' }

  const primary = cu.emailAddresses.find(e => e.id === cu.primaryEmailAddressId) || cu.emailAddresses[0]
  const email = String(primary?.emailAddress || account.email).toLowerCase()
  const notes = []
  const externals = (cu.externalAccounts || [])
    .filter(x => PROVIDERS[x.provider] && x.providerUserId)
    .map(x => ({ providerId: PROVIDERS[x.provider], accountId: String(x.providerUserId) }))
  if (!externals.length) notes.push('no Google or GitHub account in Clerk: matched by email on first sign-in')

  // An auth_user may already have this email (someone signed in with Better
  // Auth before being moved): use it
  const { rows: [existing] } = await db.query('SELECT id, email_verified FROM auth_user WHERE lower(email) = $1', [email])
  if (existing && !existing.email_verified) {
    // Whoever made it never proved the address: don't hand them this account
    return { result: 'conflict', notes: [...notes, `Better Auth user ${existing.id} has this email, unverified`] }
  }
  const authId = existing?.id || newId()
  if (existing) {
    notes.push('already had a Better Auth user')
    const { rows: [taken] } = await db.query('SELECT id FROM users WHERE auth_id = $1 AND id <> $2', [authId, account.id])
    if (taken) {
      // A second Parallax account was made for that Better Auth user; leave both for a person to sort out
      return { result: 'conflict', notes: [...notes, `Better Auth user ${authId} already has Parallax account ${taken.id}`] }
    }
  } else {
    await db.query(
      `INSERT INTO auth_user (id, name, email, email_verified, image, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
      [authId, [cu.firstName, cu.lastName].filter(Boolean).join(' ') || cu.username || email.split('@')[0], email,
        verified(primary), cu.imageUrl || null, new Date(cu.createdAt || Date.now())]
    )
  }

  for (const x of externals) {
    const { rows: [linked] } = await db.query(
      `INSERT INTO auth_account (id, account_id, provider_id, user_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, NOW(), NOW())
       ON CONFLICT (provider_id, account_id) DO UPDATE SET updated_at = auth_account.updated_at
       RETURNING user_id`,
      [newId(), x.accountId, x.providerId, authId]
    )
    if (linked.user_id !== authId) notes.push(`${x.providerId} account ${x.accountId} already belongs to Better Auth user ${linked.user_id}`)
  }

  // The other verified addresses, such as a school one, for the education price
  for (const e of cu.emailAddresses) {
    const other = String(e.emailAddress || '').toLowerCase()
    if (!verified(e) || !other || other === email) continue
    await db.query(
      `INSERT INTO user_emails (user_id, email, verified_at) VALUES ($1, $2, NOW()) ON CONFLICT DO NOTHING`, [account.id, other])
  }

  await db.query(
    `UPDATE users SET clerk_id = $2, auth_id = $3, auth_provider = 'better-auth', updated_at = NOW() WHERE id = $1`,
    [account.id, cu.id, authId])
  return { result: 'seeded', notes, authId, providers: externals.map(x => x.providerId) }
}

// Seeds every Clerk user in one transaction, kept only with apply.
// Resolves to { counts, rows }.
async function seedFromClerk({ pool, clerkClient, apply = false, log = () => {} }) {
  const db = await pool.connect()
  const counts = { seeded: 0, already: 0, 'no-account': 0, conflict: 0 }
  const rows = []
  try {
    await db.query('BEGIN')
    for await (const cu of clerkUsers(clerkClient)) {
      const outcome = await seedOne(db, cu)
      counts[outcome.result]++
      rows.push({ clerkId: cu.id, ...outcome })
      if (outcome.result !== 'already' && outcome.result !== 'no-account') log(`${outcome.result.padEnd(8)} ${cu.id} ${(outcome.providers || []).join('+') || '-'}${outcome.notes?.length ? `  (${outcome.notes.join('; ')})` : ''}`)
    }
    await db.query(apply ? 'COMMIT' : 'ROLLBACK')
  } catch (err) {
    await db.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    db.release()
  }
  const { rows: [{ clerkLeft }] } = await pool.query("SELECT count(*)::int AS \"clerkLeft\" FROM users WHERE auth_provider = 'clerk'")
  return { counts, rows, clerkLeft }
}

// Undoes it: Clerk ids back in auth_id. Better Auth's rows stay, unused.
// Accounts made after the switch have no Clerk id and stay as they are.
async function revertToClerk({ pool, apply = false }) {
  const db = await pool.connect()
  try {
    await db.query('BEGIN')
    const { rowCount } = await db.query(
      `UPDATE users SET auth_id = clerk_id, auth_provider = 'clerk', updated_at = NOW()
       WHERE clerk_id IS NOT NULL AND auth_provider = 'better-auth'`)
    const { rows: [{ n }] } = await db.query(
      "SELECT count(*)::int AS n FROM users WHERE auth_provider = 'better-auth' AND clerk_id IS NULL")
    await db.query(apply ? 'COMMIT' : 'ROLLBACK')
    return { reverted: rowCount, betterAuthOnly: n }
  } finally {
    db.release()
  }
}

// ADMIN_USER_IDS as Better Auth needs it: each Clerk id in it swapped for
// its Parallax account id (users.id), which /admin checks once Clerk is off
// (middleware/auth.js isAdmin). Ids with no account are left as they are.
async function adminAccountIds({ pool, env = process.env }) {
  const ids = (env.ADMIN_USER_IDS || '').split(',').map(s => s.trim()).filter(Boolean)
  if (!ids.length) return ''
  const { rows } = await pool.query('SELECT id, auth_id, clerk_id FROM users WHERE auth_id = ANY($1) OR clerk_id = ANY($1)', [ids])
  const account = id => rows.find(r => r.auth_id === id || r.clerk_id === id)?.id || id
  return [...new Set(ids.map(account))].join(',')
}

async function main(argv) {
  const apply = argv.includes('--apply')
  const { Pool } = require('pg')
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: true })
  const { rows: [{ db }] } = await pool.query('SELECT current_database() AS db')
  console.log(`Database: ${db}. ${apply ? 'Applying.' : 'Dry run: nothing is written (add --apply to write).'}`)
  try {
    if (argv.includes('--revert')) {
      const r = await revertToClerk({ pool, apply })
      console.log(`Reverted to Clerk ids: ${r.reverted}. Better Auth-only accounts (no Clerk id, left as they are): ${r.betterAuthOnly}`)
      return
    }
    const { clerkClient } = require('@clerk/express')
    const { counts, clerkLeft } = await seedFromClerk({ pool, clerkClient, apply, log: line => console.log('  ' + line) })
    console.log(`Seeded: ${counts.seeded}. Already seeded: ${counts.already}. Clerk users who never opened the app: ${counts['no-account']}. Conflicts: ${counts.conflict}.`)
    console.log(`Accounts still on Clerk ${apply ? 'now' : 'after applying would be'}: ${apply ? clerkLeft : clerkLeft - counts.seeded}`)
    const admins = await adminAccountIds({ pool })
    if (admins) console.log(`ADMIN_USER_IDS for Better Auth (set before switching; Clerk ids stop counting): ${admins}`)
  } finally {
    await pool.end()
  }
}

if (require.main === module) main(process.argv.slice(2)).catch(err => { console.error(err.message); process.exit(1) })

module.exports = { seedFromClerk, revertToClerk, adminAccountIds, newId }
