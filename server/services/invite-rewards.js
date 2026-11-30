// Invite rewards: when someone new to Parallax signs up through a
// presentation's invite link and joins it, both they and the presentation's
// owner get PARALLAX_INVITE_REWARD_DAYS (default 30) days of Pro. 0 turns it
// off.
//
// - "New" means the account was made less than NEW_ACCOUNT_HOURS before it
//   joined, and has never rewarded anyone (invite_rewards is keyed by invitee).
// - Rewards stack, from whichever is later of now and the Pro already earned,
//   up to MAX_AHEAD_DAYS ahead. A longer end already there (Pro given from
//   /admin for a set time) is never shortened.
// - Either of them already on a paid plan, an admin-given plan or any plan other
//   than Free or reward Pro keeps it; the reward is recorded, not applied.
// - Team presentations don't reward: their editors join through the team.
// - When reward Pro ends (users.plan_expires_at), the account goes back to
//   Free: expireRewards runs hourly, and provisioning checks on sign-in.

const REWARD_PLAN = 'pro'
const NEW_ACCOUNT_HOURS = 24
const MAX_AHEAD_DAYS = 90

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
        AND n.auth_provider IN ('clerk', 'better-auth')
        AND n.created_at > NOW() - make_interval(hours => $4)
     ON CONFLICT (invitee_id) DO NOTHING
     RETURNING inviter_id`,
    [presentationId, inviteeId, days, NEW_ACCOUNT_HOURS]
  )
  if (!rows.length) return null
  const inviterId = rows[0].inviter_id
  const owner = await addProDays(storage, inviterId, days)
  const newcomer = await addProDays(storage, inviteeId, days)
  await storage.query(
    'UPDATE invite_rewards SET granted_until = $2, invitee_until = $3 WHERE invitee_id = $1',
    [inviteeId, owner?.until || null, newcomer?.until || null]
  )
  return {
    inviterId, inviterAuthId: owner?.authId || null, days,
    grantedUntil: owner?.until || null, inviteeUntil: newcomer?.until || null,
  }
}

// Adds days of reward Pro to an account on Free or on reward Pro, from the
// later of now and its end, up to MAX_AHEAD_DAYS ahead: { until, authId },
// or null when it has a plan of another kind
async function addProDays(storage, userId, days) {
  const { rows } = await storage.query(
    `UPDATE users SET plan = $2,
            plan_expires_at = GREATEST(COALESCE(plan_expires_at, NOW()),
                                       LEAST(GREATEST(COALESCE(plan_expires_at, NOW()), NOW()) + make_interval(days => $3),
                                             NOW() + make_interval(days => $4)))
      WHERE id = $1 AND stripe_subscription_id IS NULL
        AND (COALESCE(plan, 'free') = 'free' OR (plan = $2 AND plan_expires_at IS NOT NULL))
      RETURNING plan_expires_at, auth_id`,
    [userId, REWARD_PLAN, days, MAX_AHEAD_DAYS]
  )
  return rows.length ? { until: rows[0].plan_expires_at, authId: rows[0].auth_id } : null
}

// The days of Pro userId would get for joining presentationId through its
// invite link now, for the invite page: 0 when they wouldn't
async function welcomeDays(storage, presentationId, userId) {
  const days = rewardDays()
  if (!days || !storage.query || !userId) return 0
  const { rows } = await storage.query(
    `SELECT 1 FROM users n, presentations p
      WHERE n.id = $2 AND p.id = $1 AND p.user_id <> n.id AND p.team_id IS NULL
        AND n.auth_provider IN ('clerk', 'better-auth') AND n.stripe_subscription_id IS NULL
        AND COALESCE(n.plan, 'free') = 'free'
        AND n.created_at > NOW() - make_interval(hours => $3)
        AND NOT EXISTS (SELECT 1 FROM invite_rewards r WHERE r.invitee_id = n.id)
        AND NOT EXISTS (SELECT 1 FROM presentation_collaborators c WHERE c.presentation_id = p.id AND c.user_id = n.id)`,
    [presentationId, userId, NEW_ACCOUNT_HOURS]
  )
  return rows.length ? days : 0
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

// For the dashboard: { days, planExpiresAt, joined, welcomed } (joined: how
// many newcomers have rewarded userId; welcomed: whether userId got Pro for
// joining through an invite link themselves), or null when rewards are off
async function rewardSummary(storage, userId) {
  const days = rewardDays()
  if (!days || !storage.query || !userId) return null
  const { rows } = await storage.query(
    `SELECT u.plan_expires_at AS "planExpiresAt",
            (SELECT COUNT(*)::int FROM invite_rewards r WHERE r.inviter_id = u.id) AS joined,
            EXISTS (SELECT 1 FROM invite_rewards r WHERE r.invitee_id = u.id AND r.invitee_until IS NOT NULL) AS welcomed
       FROM users u WHERE u.id = $1`,
    [userId]
  )
  if (!rows.length) return null
  const at = rows[0].planExpiresAt
  return { days, planExpiresAt: at && at > new Date() ? at.toISOString() : null, joined: rows[0].joined, welcomed: rows[0].welcomed }
}

module.exports = { REWARD_PLAN, NEW_ACCOUNT_HOURS, MAX_AHEAD_DAYS, rewardDays, rewardInvite, welcomeDays, expireRewards, rewardSummary }
