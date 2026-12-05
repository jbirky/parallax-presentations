// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Deleting an account (cloud only). Asking schedules the deletion GRACE_DAYS
// ahead, as the privacy policy promises, and at once turns off what reaches
// the account from outside: share links, AI collaborator links, AI tokens and
// connected AI apps; a subscription is set to end with its period. Until the
// date, the account works as before, and keeping it (cancelDeletion) clears
// the date and resumes the subscription; links and tokens stay off.
//
// The owner of a team with anyone else in it can't ask: they hand the team
// over first (services/teams.js transferOwnership). A team only they are in is
// deleted with them.
//
// On the date, sweepDeletions deletes the account (deleteAccountNow):
//   1. Presentations they made in someone else's team, and the team library's
//      themes, fonts and datasets they added, go to that team's owner.
//   2. Their subscriptions are canceled at once.
//   3. Their R2 files: uploads, datasets and dataset versions, except files
//      another upload row still uses.
//   4. The sign-in: the Clerk user (already gone counts as done), or the
//      Better Auth user with its sessions and linked accounts.
//   5. The user row, which cascades to presentations, versions, datasets,
//      themes, fonts, tokens, links, folders, survey answers and services.
// A step that fails leaves the account for the next sweep to retry.

const { isR2Enabled, deleteManyFromR2 } = require('./r2')
const { getStripe } = require('./stripe')

const GRACE_DAYS = 30

class AccountError extends Error {
  constructor(status, message, extra = {}) {
    super(message)
    this.status = status
    Object.assign(this, extra)
  }
}

// Teams the person owns that have anyone else in them
async function blockingTeams(storage, userId) {
  const { rows } = await storage.query(
    `SELECT t.id, t.name FROM teams t
      WHERE t.owner_id = $1
        AND EXISTS (SELECT 1 FROM team_members m WHERE m.team_id = t.id AND m.user_id <> $1)
      ORDER BY t.name`,
    [userId]
  )
  return rows
}

// What deleting the account would take with it, for the dialog
async function deletionSummary(storage, userId) {
  const [{ rows: [user] }, { rows: [counts] }, teams] = await Promise.all([
    storage.query('SELECT email, deletion_scheduled_at FROM users WHERE id = $1', [userId]),
    storage.query(
      `SELECT
         (SELECT COUNT(*)::int FROM presentations WHERE user_id = $1 AND team_id IS NULL) AS presentations,
         (SELECT COUNT(*)::int FROM presentations p WHERE p.user_id = $1 AND p.team_id IS NULL
            AND (p.share_enabled OR EXISTS (SELECT 1 FROM presentation_collaborators c WHERE c.presentation_id = p.id))) AS shared,
         (SELECT COUNT(*)::int FROM presentations p JOIN teams t ON t.id = p.team_id
            WHERE p.user_id = $1 AND t.owner_id <> $1) AS team_presentations`,
      [userId]
    ),
    blockingTeams(storage, userId),
  ])
  if (!user) throw new AccountError(404, 'Account not found')
  return {
    email: user.email,
    scheduledAt: user.deletion_scheduled_at ? user.deletion_scheduled_at.toISOString() : null,
    graceDays: GRACE_DAYS,
    blockingTeams: teams,
    ...counts,
  }
}

// The account's own subscription and those of teams only they are in
async function subscriptionsOf(storage, userId) {
  const { rows } = await storage.query(
    `SELECT stripe_subscription_id AS id, 'user' AS kind FROM users WHERE id = $1 AND stripe_subscription_id IS NOT NULL
     UNION ALL
     SELECT t.stripe_subscription_id, 'team' FROM teams t
      WHERE t.owner_id = $1 AND t.stripe_subscription_id IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM team_members m WHERE m.team_id = t.id AND m.user_id <> $1)`,
    [userId]
  )
  return rows
}

const missing = err => err?.code === 'resource_missing' || err?.statusCode === 404

// Schedules the deletion. `confirm` must be the account's email address.
async function requestDeletion(storage, userId, { confirm, stripe = getStripe() } = {}) {
  const summary = await deletionSummary(storage, userId)
  if (summary.scheduledAt) return summary
  if (String(confirm || '').trim().toLowerCase() !== summary.email.toLowerCase()) {
    throw new AccountError(400, 'Type your email address to confirm')
  }
  if (summary.blockingTeams.length) {
    const names = summary.blockingTeams.map(t => t.name).join(', ')
    throw new AccountError(409, `Hand ${names} to another admin before deleting your account`, { blockingTeams: summary.blockingTeams })
  }

  // A subscription ends with its period instead of renewing
  let paused = false
  const subs = stripe ? await subscriptionsOf(storage, userId) : []
  for (const sub of subs) {
    try {
      const current = await stripe.subscriptions.retrieve(sub.id)
      if (['canceled', 'incomplete_expired'].includes(current.status) || current.cancel_at_period_end) continue
      await stripe.subscriptions.update(sub.id, { cancel_at_period_end: true })
      if (sub.kind === 'user') paused = true
    } catch (err) {
      if (!missing(err)) throw err
    }
  }

  await storage.query(
    `UPDATE users SET deletion_scheduled_at = NOW() + make_interval(days => $2), deletion_paused_subscription = $3, updated_at = NOW()
      WHERE id = $1`,
    [userId, GRACE_DAYS, paused]
  )
  // What reaches the account from outside stops now
  await storage.query('UPDATE presentations SET share_enabled = false WHERE user_id = $1 AND share_enabled', [userId])
  await storage.query(
    `UPDATE ai_links SET revoked_at = NOW()
      WHERE revoked_at IS NULL AND presentation_id IN (SELECT id FROM presentations WHERE user_id = $1)`,
    [userId]
  )
  await storage.query('UPDATE ai_tokens SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL', [userId])
  return deletionSummary(storage, userId)
}

// Keeps the account: clears the date, and resumes a subscription asking paused
async function cancelDeletion(storage, userId, { stripe = getStripe() } = {}) {
  const { rows: [user] } = await storage.query(
    'SELECT stripe_subscription_id, deletion_scheduled_at, deletion_paused_subscription FROM users WHERE id = $1',
    [userId]
  )
  if (!user) throw new AccountError(404, 'Account not found')
  if (!user.deletion_scheduled_at) return deletionSummary(storage, userId)
  if (user.deletion_paused_subscription && user.stripe_subscription_id && stripe) {
    try {
      await stripe.subscriptions.update(user.stripe_subscription_id, { cancel_at_period_end: false })
    } catch (err) {
      // Its period ended in the meantime: they subscribe again from Billing
      if (!missing(err)) console.error('Resuming subscription failed:', err.message)
    }
  }
  await storage.query(
    'UPDATE users SET deletion_scheduled_at = NULL, deletion_paused_subscription = false, updated_at = NOW() WHERE id = $1',
    [userId]
  )
  return deletionSummary(storage, userId)
}

// Files that leave with the account: its uploads and the uploads of the
// presentations it still owns, its datasets and their versions, less any
// file another upload row (a copy of a presentation) still uses
const OWN_KEYS_SQL = `
  SELECT u.storage_key FROM uploads u
   WHERE (u.user_id = $1 OR u.presentation_id IN (SELECT id FROM presentations WHERE user_id = $1))
     AND NOT EXISTS (
       SELECT 1 FROM uploads o
        WHERE o.storage_key = u.storage_key
          AND COALESCE(o.user_id::text, '') <> $1::text
          AND (o.presentation_id IS NULL OR o.presentation_id NOT IN (SELECT id FROM presentations WHERE user_id = $1)))
  UNION SELECT storage_key FROM datasets WHERE user_id = $1
  UNION SELECT v.storage_key FROM dataset_versions v JOIN datasets d ON d.id = v.dataset_id WHERE d.user_id = $1`

// Hands what they made in other people's teams to each team's owner
async function handOverTeamWork(storage, userId) {
  const owned = `FROM teams t WHERE t.id = %s.team_id AND t.owner_id <> $1`
  await storage.query(
    `UPDATE uploads u SET user_id = t.owner_id FROM presentations p, teams t
      WHERE u.presentation_id = p.id AND p.user_id = $1 AND t.id = p.team_id AND t.owner_id <> $1`,
    [userId]
  )
  await storage.query(`UPDATE presentations p SET user_id = t.owner_id ${owned.replace('%s', 'p')} AND p.user_id = $1`, [userId])
  await storage.query(`UPDATE themes x SET user_id = t.owner_id ${owned.replace('%s', 'x')} AND x.user_id = $1`, [userId])
  await storage.query(`UPDATE user_fonts x SET user_id = t.owner_id ${owned.replace('%s', 'x')} AND x.user_id = $1`, [userId])
  // A dataset's name is unique per person: one the owner already has a
  // dataset by gets its id's start added
  await storage.query(
    `UPDATE datasets x SET user_id = t.owner_id,
            name = CASE WHEN EXISTS (SELECT 1 FROM datasets d WHERE d.user_id = t.owner_id AND d.name = x.name)
                        THEN x.name || ' (' || left(x.id::text, 8) || ')' ELSE x.name END
       ${owned.replace('%s', 'x')} AND x.user_id = $1`,
    [userId]
  )
}

// Deletes the account now. Returns false, deleting nothing, when it isn't
// scheduled or now owns a team with others in it (it waits for a sweep after
// the team is handed over).
async function deleteAccountNow(storage, userId, { clerkClient = null, stripe = getStripe(), onDeleted = () => {}, forgetMarketing = null } = {}) {
  const { rows: [user] } = await storage.query(
    'SELECT id, auth_id, auth_provider, clerk_id, email, deletion_scheduled_at, marketing_synced_at FROM users WHERE id = $1', [userId]
  )
  if (!user?.deletion_scheduled_at) return false
  if ((await blockingTeams(storage, userId)).length) {
    console.error(`Account ${userId} is due for deletion but owns a team with members`)
    return false
  }

  await handOverTeamWork(storage, userId)

  if (stripe) {
    for (const sub of await subscriptionsOf(storage, userId)) {
      try { await stripe.subscriptions.cancel(sub.id) } catch (err) { if (!missing(err)) throw err }
    }
  }

  if (isR2Enabled()) {
    const { rows } = await storage.query(OWN_KEYS_SQL, [userId])
    const keys = rows.map(r => r.storage_key).filter(k => k && !k.startsWith('local:'))
    const failed = await deleteManyFromR2(keys)
    if (failed.length) throw new Error(`could not delete ${failed.length} R2 files; will retry`)
  }

  // Its contact in Resend's news-email list (services/marketing.js)
  if (forgetMarketing) await forgetMarketing(user)

  // Its sign-in: the Better Auth user, whose sessions, linked Google and
  // GitHub accounts go with it (ON DELETE CASCADE), and the Clerk user: the
  // account's own, or, for one moved ahead of the switch, its old one
  // (clerk_id), which could otherwise still sign in to a new, empty account
  if (user.auth_provider === 'better-auth' && user.auth_id) {
    await storage.query('DELETE FROM auth_user WHERE id = $1', [user.auth_id])
  }
  const clerkId = user.auth_provider === 'better-auth' ? user.clerk_id : user.auth_id
  if (clerkClient && clerkId) {
    try { await clerkClient.users.deleteUser(clerkId) } catch (err) { if (err?.status !== 404) throw err }
  }

  // uploads.user_id has no ON DELETE rule; teams only they are in go too
  await storage.query('DELETE FROM uploads WHERE user_id = $1', [userId])
  await storage.query('DELETE FROM teams WHERE owner_id = $1', [userId])
  await storage.query('DELETE FROM users WHERE id = $1', [userId])
  onDeleted(user)
  return true
}

// Deletes the accounts whose date has passed; one that fails is retried next run
async function sweepDeletions(storage, opts = {}) {
  const { rows } = await storage.query(
    'SELECT id FROM users WHERE deletion_scheduled_at <= NOW() ORDER BY deletion_scheduled_at LIMIT 20'
  )
  let deleted = 0
  for (const { id } of rows) {
    try {
      if (await deleteAccountNow(storage, id, opts)) deleted++
    } catch (err) {
      console.error(`Deleting account ${id} failed:`, err.message)
    }
  }
  return deleted
}

module.exports = {
  GRACE_DAYS, AccountError, blockingTeams, deletionSummary, requestDeletion, cancelDeletion,
  deleteAccountNow, sweepDeletions,
}
