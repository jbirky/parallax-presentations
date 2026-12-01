// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// More email addresses on an account (migration 049), above all a school
// address for the education price (services/education.js): add one, get a
// six-digit code at it by email, enter the code. A code lasts 15 minutes
// and takes 5 tries; a new one can be sent after a minute. An address
// counts once verified, and then for this account only.

const crypto = require('crypto')

const CODE_MINUTES = 15
const MAX_ATTEMPTS = 5
const RESEND_SECONDS = 60
const MAX_ADDRESSES = 5
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

class UserEmailError extends Error {
  constructor(status, message) { super(message); this.status = status }
}

const normalize = email => String(email || '').trim().toLowerCase()
const hashCode = (id, code) => crypto.createHash('sha256').update(`${id}:${code}`).digest('hex')

function checkAddress(email) {
  if (!EMAIL_RE.test(email) || email.length > 254) throw new UserEmailError(400, 'Give an email address, such as you@school.edu')
}

// The account's added addresses: [{ email, verified, pending }]; pending: a
// code was sent and hasn't expired
async function listEmails(storage, userId) {
  const { rows } = await storage.query(
    `SELECT email, verified_at IS NOT NULL AS verified, (verified_at IS NULL AND code_expires_at > NOW()) AS pending
     FROM user_emails WHERE user_id = $1 ORDER BY created_at`, [userId])
  return rows
}

// The verified addresses, for the education check
async function verifiedEmails(storage, userId) {
  const { rows } = await storage.query('SELECT email FROM user_emails WHERE user_id = $1 AND verified_at IS NOT NULL', [userId])
  return rows.map(r => r.email)
}

// Adds an address (or finds it again) and emails it a new code.
// send({ to, code, minutes }) sends the message.
async function startVerification(storage, userId, input, { send }) {
  const email = normalize(input)
  checkAddress(email)
  const { rows: [account] } = await storage.query('SELECT email FROM users WHERE id = $1', [userId])
  if (account && normalize(account.email) === email) throw new UserEmailError(400, 'That’s already the address you sign in with')

  const { rows: [taken] } = await storage.query(
    'SELECT 1 FROM user_emails WHERE lower(email) = $1 AND verified_at IS NOT NULL AND user_id <> $2', [email, userId])
  if (taken) throw new UserEmailError(409, 'That address is already on another account')

  const { rows: [existing] } = await storage.query(
    'SELECT id, verified_at, code_sent_at FROM user_emails WHERE user_id = $1 AND lower(email) = $2', [userId, email])
  if (existing?.verified_at) throw new UserEmailError(400, 'That address is already verified')
  if (existing?.code_sent_at && Date.now() - existing.code_sent_at.getTime() < RESEND_SECONDS * 1000) {
    throw new UserEmailError(429, 'A code was just sent. Wait a minute before asking for another.')
  }
  if (!existing) {
    const { rows: [{ n }] } = await storage.query('SELECT count(*)::int AS n FROM user_emails WHERE user_id = $1', [userId])
    if (n >= MAX_ADDRESSES) throw new UserEmailError(400, `An account can have ${MAX_ADDRESSES} added addresses. Remove one first.`)
  }

  const id = existing?.id || crypto.randomUUID()
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0')
  await storage.query(
    `INSERT INTO user_emails (id, user_id, email, code_hash, code_expires_at, code_sent_at, attempts)
     VALUES ($1, $2, $3, $4, NOW() + make_interval(mins => $5), NOW(), 0)
     ON CONFLICT (id) DO UPDATE SET code_hash = EXCLUDED.code_hash, code_expires_at = EXCLUDED.code_expires_at,
       code_sent_at = EXCLUDED.code_sent_at, attempts = 0`,
    [id, userId, email, hashCode(id, code), CODE_MINUTES]
  )
  try {
    await send({ to: email, code, minutes: CODE_MINUTES })
  } catch (err) {
    // Not sent: the code is no good, and asking again needn't wait
    await storage.query('UPDATE user_emails SET code_hash = NULL, code_expires_at = NULL, code_sent_at = NULL WHERE id = $1', [id])
    throw new UserEmailError(502, `The code couldn’t be sent: ${err.message}`)
  }
  return { email, minutes: CODE_MINUTES }
}

// Checks a code; resolves to { email, verified: true } or throws
async function confirmEmail(storage, userId, input, code) {
  const email = normalize(input)
  const { rows: [row] } = await storage.query(
    `SELECT id, verified_at, code_hash, code_expires_at, attempts FROM user_emails
     WHERE user_id = $1 AND lower(email) = $2`, [userId, email])
  if (!row) throw new UserEmailError(404, 'Add the address first')
  if (row.verified_at) return { email, verified: true }
  if (!row.code_hash || row.code_expires_at <= new Date()) throw new UserEmailError(400, 'That code has expired. Send a new one.')
  // Each try counts before the code is compared, in one statement, so
  // guesses sent at once can't get past MAX_ATTEMPTS
  const { rows: [counted] } = await storage.query(
    'UPDATE user_emails SET attempts = attempts + 1 WHERE id = $1 AND attempts < $2 RETURNING attempts', [row.id, MAX_ATTEMPTS])
  if (!counted) throw new UserEmailError(400, 'Too many wrong codes. Send a new one.')

  const given = hashCode(row.id, String(code || '').replace(/\D/g, ''))
  const right = given.length === row.code_hash.length && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(row.code_hash))
  if (!right) {
    const left = MAX_ATTEMPTS - counted.attempts
    throw new UserEmailError(400, left > 0 ? `That code isn’t right. ${left} ${left === 1 ? 'try' : 'tries'} left.` : 'Too many wrong codes. Send a new one.')
  }
  try {
    await storage.query(
      'UPDATE user_emails SET verified_at = NOW(), code_hash = NULL, code_expires_at = NULL, attempts = 0 WHERE id = $1', [row.id])
  } catch (err) {
    // Another account verified it first (user_emails_verified_email)
    if (err.code === '23505') throw new UserEmailError(409, 'That address is already on another account')
    throw err
  }
  return { email, verified: true }
}

async function removeEmail(storage, userId, input) {
  const { rowCount } = await storage.query('DELETE FROM user_emails WHERE user_id = $1 AND lower(email) = $2', [userId, normalize(input)])
  if (!rowCount) throw new UserEmailError(404, 'No such address')
}

// The message with the code
function codeEmail({ code, minutes }) {
  return {
    subject: `${code} is your Parallax verification code`,
    text: `Your code to add this address to your Parallax account is ${code}.\n\n`
      + `It works for ${minutes} minutes. If you didn't ask for it, you can ignore this email: nothing changes without the code.\n`,
  }
}

module.exports = {
  UserEmailError, listEmails, verifiedEmails, startVerification, confirmEmail, removeEmail, codeEmail,
  CODE_MINUTES, MAX_ATTEMPTS, MAX_ADDRESSES,
}
