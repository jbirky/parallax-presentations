// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// News and offers by email (the privacy policy: "We don't send marketing
// email without your consent").
//
// - People say yes or no in the sign-up questions or Your data
//   (users.marketing_opt_in_at, migration 041). Asking to delete an account
//   says no at once.
// - Saying yes or no is copied to Resend's contacts (global contacts,
//   https://resend.com/docs/api-reference/contacts): yes makes or updates a
//   contact with unsubscribed false (in RESEND_SEGMENT_ID, if set), no sets
//   unsubscribed true. Campaigns are written and sent as Broadcasts in
//   Resend's dashboard, whose {{{RESEND_UNSUBSCRIBE_URL}}} link unsubscribes.
// - Copying runs only with PARALLAX_MARKETING_SYNC=on and RESEND_API_KEY, so
//   dev's test accounts stay out of the list. Changes made while it's off
//   wait and go once it's on (syncPending, every 10 minutes).
// - Resend tells us about unsubscribes and spam complaints through a webhook
//   (POST /api/email/webhook, signed with RESEND_WEBHOOK_SECRET, Svix's
//   scheme), and the account is set to no.
// - A deleted account's contact is deleted from Resend (forget).

const crypto = require('crypto')

const API = 'https://api.resend.com/contacts'
const TIMEOUT_MS = 10000
const SIGNATURE_TOLERANCE_S = 5 * 60

function syncEnabled() {
  return process.env.PARALLAX_MARKETING_SYNC === 'on' && !!process.env.RESEND_API_KEY
}

async function resend(method, path, body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (res.status === 404) return null
  if (!res.ok) {
    let msg = ''
    try { msg = (await res.json()).message || '' } catch {}
    throw new Error(`Resend ${method} contacts: ${res.status} ${msg}`.trim())
  }
  return res.json().catch(() => ({}))
}

const nameParts = name => {
  const [first = '', ...rest] = String(name || '').trim().split(/\s+/)
  return { first_name: first, last_name: rest.join(' ') }
}

// Makes Resend's contact for this account match its choice
async function pushContact({ email, name, optedIn }) {
  const at = `/${encodeURIComponent(email)}`
  if (!optedIn) {
    await resend('PATCH', at, { unsubscribed: true })
    return
  }
  const updated = await resend('PATCH', at, { unsubscribed: false, ...nameParts(name) })
  if (updated) return
  const segment = process.env.RESEND_SEGMENT_ID
  await resend('POST', '', { email, unsubscribed: false, ...nameParts(name), ...(segment ? { segments: [{ id: segment }] } : {}) })
}

// --- The account's choice ---

async function getChoice(storage, userId) {
  const { rows } = await storage.query('SELECT marketing_opt_in_at FROM users WHERE id = $1', [userId])
  return { optedIn: !!rows[0]?.marketing_opt_in_at, at: rows[0]?.marketing_opt_in_at?.toISOString() || null }
}

// Sets yes or no; a no to no or a yes to yes changes nothing. Then tries to
// copy it to Resend at once (a failure waits for syncPending).
async function setChoice(storage, userId, optedIn) {
  const { rowCount } = await storage.query(
    `UPDATE users SET marketing_opt_in_at = CASE WHEN $2 THEN NOW() ELSE NULL END, marketing_changed_at = NOW()
      WHERE id = $1 AND auth_provider IN ('clerk', 'better-auth') AND (marketing_opt_in_at IS NULL) = $2`,
    [userId, !!optedIn]
  )
  if (rowCount && syncEnabled()) {
    await syncPending(storage, { userId }).catch(err => console.error('Marketing sync failed:', err.message))
  }
  return getChoice(storage, userId)
}

// Copies waiting changes to Resend: those changed since they were last
// copied, oldest first. Returns how many went.
async function syncPending(storage, { userId = null, limit = 50 } = {}) {
  if (!syncEnabled()) return 0
  const { rows } = await storage.query(
    `SELECT id, email, name, marketing_opt_in_at IS NOT NULL AS "optedIn",
            -- As text: a JS Date would drop the microseconds, and the row would look unsynced
            marketing_changed_at::text AS changed
       FROM users
      WHERE marketing_changed_at IS NOT NULL
        AND (marketing_synced_at IS NULL OR marketing_synced_at < marketing_changed_at)
        AND email NOT LIKE '%@auth.local' AND ($1::uuid IS NULL OR id = $1)
        -- Never said yes: Resend has no contact to tell
        AND NOT (marketing_opt_in_at IS NULL AND marketing_synced_at IS NULL)
      ORDER BY marketing_changed_at LIMIT $2`,
    [userId, limit]
  )
  let done = 0
  for (const r of rows) {
    await pushContact(r)
    await storage.query('UPDATE users SET marketing_synced_at = $2::timestamptz WHERE id = $1', [r.id, r.changed])
    done++
  }
  return done
}

// Deletes a deleted account's contact from Resend, if it was ever copied there
async function forget(user) {
  if (!user?.email || !user.marketing_synced_at || !process.env.RESEND_API_KEY) return
  await resend('DELETE', `/${encodeURIComponent(user.email)}`)
}

// For /admin: { optedIn, pending, sync, segment, webhook }
async function summary(storage) {
  const { rows } = await storage.query(
    `SELECT COUNT(*) FILTER (WHERE marketing_opt_in_at IS NOT NULL)::int AS "optedIn",
            COUNT(*) FILTER (WHERE marketing_changed_at IS NOT NULL
              AND (marketing_synced_at IS NULL OR marketing_synced_at < marketing_changed_at)
              AND NOT (marketing_opt_in_at IS NULL AND marketing_synced_at IS NULL))::int AS pending
       FROM users WHERE auth_provider IN ('clerk', 'better-auth')`
  )
  return {
    ...rows[0], sync: syncEnabled(), segment: !!process.env.RESEND_SEGMENT_ID, webhook: !!process.env.RESEND_WEBHOOK_SECRET,
  }
}

// --- Resend's webhook ---

// Whether a webhook body is Resend's: Svix's scheme, an HMAC-SHA256 of
// "<svix-id>.<svix-timestamp>.<raw body>" keyed with the secret after
// "whsec_" (base64), sent as one or more "v1,<base64>" in svix-signature
function verifyWebhook(rawBody, headers, secret = process.env.RESEND_WEBHOOK_SECRET, now = Date.now()) {
  if (!secret) return false
  const id = headers['svix-id'], timestamp = headers['svix-timestamp'], signature = headers['svix-signature']
  if (!id || !timestamp || !signature) return false
  if (Math.abs(now / 1000 - Number(timestamp)) > SIGNATURE_TOLERANCE_S) return false
  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64')
  const expected = crypto.createHmac('sha256', key).update(`${id}.${timestamp}.${rawBody}`).digest()
  return String(signature).split(' ').some(part => {
    const [version, sig] = part.split(',')
    if (version !== 'v1' || !sig) return false
    const given = Buffer.from(sig, 'base64')
    return given.length === expected.length && crypto.timingSafeEqual(given, expected)
  })
}

// Acts on one of Resend's events: a contact unsubscribed (contact.updated
// with unsubscribed true, or contact.deleted), or a spam complaint
// (email.complained), sets that address's account to no. Returns the
// number of accounts changed.
async function handleWebhookEvent(storage, event) {
  const type = event?.type
  let emails = []
  if ((type === 'contact.updated' && event.data?.unsubscribed === true) || type === 'contact.deleted') emails = [event.data?.email]
  else if (type === 'email.complained') emails = [].concat(event.data?.to || [])
  emails = emails.filter(e => typeof e === 'string' && e.includes('@'))
  if (!emails.length) return 0
  // Resend already has it right, so the change is synced as made
  const { rowCount } = await storage.query(
    `UPDATE users SET marketing_opt_in_at = NULL, marketing_changed_at = NOW(), marketing_synced_at = NOW()
      WHERE lower(email) = ANY($1) AND marketing_opt_in_at IS NOT NULL`,
    [emails.map(e => e.toLowerCase())]
  )
  return rowCount
}

module.exports = {
  syncEnabled, getChoice, setChoice, syncPending, forget, summary, verifyWebhook, handleWebhookEvent, pushContact,
}
