// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Promotions, for /admin › Plans › Promotions:
// - Plans given for a set time: users.plan and users.plan_expires_at (the
//   same end invite rewards use, services/invite-rewards.js, whose hourly
//   sweep puts ended ones back on Free), with a plan_grants row (039) for who
//   gave it and why.
// - Invite rewards: who brought in whom, and what it earned.
// - Stripe promotion codes: a coupon and one code for it, typed at checkout.
//   Only while billing is on (services/stripe.js).

const MAX_GRANT_DAYS = 730
const CODE_RE = /^[A-Za-z0-9-]{3,40}$/
const DURATIONS = ['once', 'repeating', 'forever']

class PromotionError extends Error {
  constructor(status, message) { super(message); this.status = status }
}

const iso = d => (d ? new Date(d).toISOString() : null)

// --- Plans for a set time ---

// Gives the account (by id, or by its email) `plan` for `days` days from now,
// in place of what it has: { userId, authId, email, plan, until }.
// assignable: the plans an admin can give. A paying subscriber is refused:
// their plan comes from Stripe.
async function grantPlan(storage, { userId, email, plan, days, note = '', grantedBy = null }, assignable) {
  if (!plan || plan === 'free' || !assignable.includes(plan)) throw new PromotionError(400, 'Choose a plan to give')
  const n = Number(days)
  if (!Number.isInteger(n) || n < 1 || n > MAX_GRANT_DAYS) throw new PromotionError(400, `Give it for 1 to ${MAX_GRANT_DAYS} days`)
  const { rows: found } = await storage.query(
    `SELECT id, email, auth_id, stripe_subscription_id FROM users
      WHERE auth_provider IN ('clerk', 'better-auth') AND (id::text = $1 OR lower(email) = lower($2)) LIMIT 1`,
    [userId || '', String(email || '').trim()]
  )
  const account = found[0]
  if (!account) throw new PromotionError(404, 'No account has that email')
  if (account.stripe_subscription_id) throw new PromotionError(409, 'That account pays through Stripe; change its subscription there')
  const { rows } = await storage.query(
    `UPDATE users SET plan = $2, plan_expires_at = NOW() + make_interval(days => $3)
      WHERE id = $1 RETURNING plan_expires_at`,
    [account.id, plan, n]
  )
  const until = rows[0].plan_expires_at
  await storage.query(
    'INSERT INTO plan_grants (user_id, plan, until, note, granted_by) VALUES ($1, $2, $3, $4, $5)',
    [account.id, plan, until, String(note || '').slice(0, 200), grantedBy]
  )
  return { userId: account.id, authId: account.auth_id, email: account.email, plan, until: iso(until) }
}

// Ends an account's plan for a set time now, back on Free: its auth_id, or
// null when it had none
async function endGrant(storage, userId) {
  const { rows } = await storage.query(
    `UPDATE users SET plan = 'free', plan_expires_at = NULL
      WHERE id = $1 AND plan_expires_at IS NOT NULL AND stripe_subscription_id IS NULL
      RETURNING auth_id`,
    [userId]
  )
  if (!rows.length) return null
  await storage.query('UPDATE plan_grants SET ended_at = NOW() WHERE user_id = $1 AND ended_at IS NULL AND until > NOW()', [userId])
  return rows[0].auth_id
}

// Accounts on a plan for a set time, soonest end first: { userId, email,
// name, plan, until, note, grantedBy, rewards } (note and grantedBy from the
// latest grant, if any; rewards: newcomers who earned them Pro)
async function listTemporaryPlans(storage) {
  const { rows } = await storage.query(
    `SELECT u.id AS "userId", u.email, u.name, u.plan, u.plan_expires_at AS until,
            g.note, gb.email AS "grantedBy",
            (SELECT COUNT(*)::int FROM invite_rewards r WHERE r.inviter_id = u.id AND r.granted_until IS NOT NULL) AS rewards
       FROM users u
       LEFT JOIN LATERAL (
         SELECT note, granted_by FROM plan_grants
          WHERE user_id = u.id AND ended_at IS NULL ORDER BY created_at DESC LIMIT 1
       ) g ON true
       LEFT JOIN users gb ON gb.id = g.granted_by
      WHERE u.plan_expires_at > NOW()
      ORDER BY u.plan_expires_at`
  )
  return rows.map(r => ({ ...r, until: iso(r.until) }))
}

// --- Invite rewards ---

// The latest `limit` rewards, newest first: { inviter, invitee, deck, days,
// grantedUntil, inviteeUntil, createdAt }, and totals { rewards, applied, inviters }
async function listInviteRewards(storage, limit = 100) {
  const { rows } = await storage.query(
    `SELECT a.email AS inviter, b.email AS invitee, p.title AS deck, r.days,
            r.granted_until AS "grantedUntil", r.invitee_until AS "inviteeUntil", r.created_at AS "createdAt"
       FROM invite_rewards r
       JOIN users a ON a.id = r.inviter_id
       JOIN users b ON b.id = r.invitee_id
       LEFT JOIN presentations p ON p.id = r.presentation_id
      ORDER BY r.created_at DESC LIMIT $1`,
    [limit]
  )
  const { rows: totals } = await storage.query(
    `SELECT COUNT(*)::int AS rewards, COUNT(granted_until)::int AS applied, COUNT(DISTINCT inviter_id)::int AS inviters
       FROM invite_rewards`
  )
  return {
    rewards: rows.map(r => ({ ...r, grantedUntil: iso(r.grantedUntil), inviteeUntil: iso(r.inviteeUntil), createdAt: iso(r.createdAt) })),
    totals: totals[0],
  }
}

// --- Stripe promotion codes ---

function codeJSON(pc) {
  const c = pc.promotion?.coupon ?? pc.coupon ?? null
  const coupon = c && typeof c === 'object' ? c : null
  return {
    id: pc.id, code: pc.code, active: !!pc.active,
    timesRedeemed: pc.times_redeemed ?? 0, maxRedemptions: pc.max_redemptions ?? null,
    expiresAt: pc.expires_at ? new Date(pc.expires_at * 1000).toISOString() : null,
    firstTimeOnly: !!pc.restrictions?.first_time_transaction,
    createdAt: pc.created ? new Date(pc.created * 1000).toISOString() : null,
    coupon: coupon && {
      id: coupon.id, name: coupon.name || null,
      percentOff: coupon.percent_off ?? null, amountOffCents: coupon.amount_off ?? null, currency: coupon.currency || null,
      duration: coupon.duration, durationMonths: coupon.duration_in_months ?? null,
    },
  }
}

// The newest 100 promotion codes, active first
async function listCodes(stripe) {
  const { data } = await stripe.promotionCodes.list({ limit: 100, expand: ['data.promotion.coupon'] })
  return data.map(codeJSON).sort((a, b) => (b.active - a.active))
}

// Makes a coupon and a promotion code for it. Body: { code, percentOff |
// amountOffCents, duration ('once', 'repeating', 'forever'), durationMonths
// (repeating), maxRedemptions?, expiresAt? (ISO date), firstTimeOnly? }
async function createCode(stripe, body = {}) {
  const code = String(body.code || '').trim().toUpperCase()
  if (!CODE_RE.test(code)) throw new PromotionError(400, 'A code is 3 to 40 letters, digits and dashes')
  const percent = body.percentOff == null || body.percentOff === '' ? null : Number(body.percentOff)
  const amount = body.amountOffCents == null || body.amountOffCents === '' ? null : Number(body.amountOffCents)
  if ((percent == null) === (amount == null)) throw new PromotionError(400, 'Give a percent off or an amount off')
  if (percent != null && !(percent > 0 && percent <= 100)) throw new PromotionError(400, 'A percent off is more than 0 and at most 100')
  if (amount != null && !(Number.isInteger(amount) && amount > 0)) throw new PromotionError(400, 'An amount off is a whole number of cents')
  const duration = DURATIONS.includes(body.duration) ? body.duration : 'once'
  const months = Number(body.durationMonths)
  if (duration === 'repeating' && !(Number.isInteger(months) && months >= 1 && months <= 36)) {
    throw new PromotionError(400, 'A repeating discount lasts 1 to 36 months')
  }
  const max = body.maxRedemptions == null || body.maxRedemptions === '' ? null : Number(body.maxRedemptions)
  if (max != null && !(Number.isInteger(max) && max > 0)) throw new PromotionError(400, 'Uses is a whole number')
  let expiresAt = null
  if (body.expiresAt) {
    const t = Date.parse(body.expiresAt)
    if (!Number.isFinite(t) || t <= Date.now()) throw new PromotionError(400, 'The end date has to be in the future')
    expiresAt = Math.floor(t / 1000)
  }

  const coupon = await stripe.coupons.create({
    name: code,
    duration,
    ...(duration === 'repeating' ? { duration_in_months: months } : {}),
    ...(percent != null ? { percent_off: percent } : { amount_off: amount, currency: 'usd' }),
    metadata: { parallax_promotion: code },
  })
  try {
    const pc = await stripe.promotionCodes.create({
      promotion: { type: 'coupon', coupon: coupon.id },
      code,
      ...(max ? { max_redemptions: max } : {}),
      ...(expiresAt ? { expires_at: expiresAt } : {}),
      ...(body.firstTimeOnly ? { restrictions: { first_time_transaction: true } } : {}),
    })
    return codeJSON({ ...pc, promotion: { type: 'coupon', coupon } })
  } catch (err) {
    // A taken code: don't leave its coupon behind
    await stripe.coupons.del(coupon.id).catch(() => {})
    if (err.type === 'StripeInvalidRequestError') throw new PromotionError(400, err.message)
    throw err
  }
}

async function setCodeActive(stripe, id, active) {
  if (!/^promo_[A-Za-z0-9]+$/.test(String(id))) throw new PromotionError(400, 'Invalid code id')
  const pc = await stripe.promotionCodes.update(id, { active: !!active, expand: ['promotion.coupon'] })
  return codeJSON(pc)
}

module.exports = {
  PromotionError, MAX_GRANT_DAYS,
  grantPlan, endGrant, listTemporaryPlans, listInviteRewards,
  listCodes, createCode, setCodeActive, codeJSON,
}
