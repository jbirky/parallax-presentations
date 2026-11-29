// Invite rewards: when someone new to Parallax signs up through a
// presentation's invite link and joins it, the presentation's owner gets
// PARALLAX_INVITE_REWARD_DAYS (default 30) days of Pro. 0 turns it off.
//
// - "New" means the account was made less than NEW_ACCOUNT_HOURS before it
//   joined, and has never rewarded anyone (invite_rewards is keyed by invitee).
// - Rewards stack, from whichever is later of now and the Pro already earned,
//   up to MAX_AHEAD_DAYS ahead.
// - An owner already on a paid plan, an admin-given plan or any plan other
//   than Free or reward Pro keeps it; the reward is recorded, not applied.
// - Team presentations don't reward: their editors join through the team.
// - When reward Pro ends (users.plan_expires_at), the account goes back to
//   Free: expireRewards runs hourly, and provisioning checks on sign-in.

const REWARD_PLAN = 'pro'
const NEW_ACCOUNT_HOURS = 24
const MAX_AHEAD_DAYS = 365

function rewardDays() {
  const days = parseInt(process.env.PARALLAX_INVITE_REWARD_DAYS ?? '30', 10)
  return Number.isFinite(days) && days > 0 ? Math.min(days, MAX_AHEAD_DAYS) : 0
}

// After inviteeId joined presentationId through its invite link: rewards the
// owner if inviteeId is new. Returns { inviterId, inviterAuthId, days,
// grantedUntil } (grantedUntil null when not applied), or null for no reward.
async function rewardInvite(storage, { presentationId, inviteeId }) {
  const days = rewardDays()
  if (!days || !storage.query) return null
  const { rows } = await storage.query(
    `INSERT INTO invite_rewards (invitee_id, inviter_id, presentation_id, days)
     SELECT n.id, p.user_id, p.id, $3
       FROM users n, presentations p
      WHERE n.id = $2 AND p.id = $1 AND p.user_id <> n.id AND p.team_id IS NULL
        AND n.auth_provider = 'clerk'
        AND n.created_at > NOW() - make_interval(hours => $4)
     ON CONFLICT (invitee_id) DO NOTHING
     RETURNING inviter_id`,
    [presentationId, inviteeId, days, NEW_ACCOUNT_HOURS]
  )
  if (!rows.length) return null
  const inviterId = rows[0].inviter_id
  const { rows: granted } = await storage.query(
    `UPDATE users SET plan = $2,
            plan_expires_at = LEAST(GREATEST(COALESCE(plan_expires_at, NOW()), NOW()) + make_interval(days => $3),
                                    NOW() + make_interval(days => $4))
      WHERE id = $1 AND stripe_subscription_id IS NULL
        AND (COALESCE(plan, 'free') = 'free' OR (plan = $2 AND plan_expires_at IS NOT NULL))
      RETURNING plan_expires_at, auth_id`,
    [inviterId, REWARD_PLAN, days, MAX_AHEAD_DAYS]
  )
  const grantedUntil = granted[0]?.plan_expires_at || null
  if (grantedUntil) {
    await storage.query('UPDATE invite_rewards SET granted_until = $2 WHERE invitee_id = $1', [inviteeId, grantedUntil])
  }
  return { inviterId, inviterAuthId: granted[0]?.auth_id || null, days, grantedUntil }
}

// Puts accounts whose reward Pro has ended back on Free. Returns their
// auth_ids, so the caller can drop cached plans.
async function expireRewards(storage, { userId = null } = {}) {
  if (!storage.query) return []
  const { rows } = await storage.query(
    `UPDATE users SET plan = 'free', plan_expires_at = NULL
      WHERE plan_expires_at IS NOT NULL AND plan_expires_at <= NOW()
        AND stripe_subscription_id IS NULL AND ($1::uuid IS NULL OR id = $1)
      RETURNING auth_id`,
    [userId]
  )
  return rows.map(r => r.auth_id).filter(Boolean)
}

// For the dashboard: { days, planExpiresAt, joined } (joined: how many
// newcomers have rewarded userId), or null when rewards are off
async function rewardSummary(storage, userId) {
  const days = rewardDays()
  if (!days || !storage.query || !userId) return null
  const { rows } = await storage.query(
    `SELECT u.plan_expires_at AS "planExpiresAt",
            (SELECT COUNT(*)::int FROM invite_rewards r WHERE r.inviter_id = u.id) AS joined
       FROM users u WHERE u.id = $1`,
    [userId]
  )
  if (!rows.length) return null
  const at = rows[0].planExpiresAt
  return { days, planExpiresAt: at && at > new Date() ? at.toISOString() : null, joined: rows[0].joined }
}

module.exports = { REWARD_PLAN, NEW_ACCOUNT_HOURS, MAX_AHEAD_DAYS, rewardDays, rewardInvite, expireRewards, rewardSummary }
