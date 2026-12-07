// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The documents people agree to before they use the hosted service: the
// terms of service and the privacy policy. Signed in for the first time, or
// after a document has changed in a way they must agree to again, the app
// asks them to tick a box before anything else (client/src/components/
// AgreementGate.jsx). Each agreement is kept, with the version and the time
// (agreement_acceptances, migration 057). Cloud only.
//
// A document is asked about only once it has a version. To publish or
// change one:
//   1. Write or edit its page, server/content/<file> (served at its path by
//      services/legal-pages.js).
//   2. Set version to the date it takes effect, YYYY-MM-DD. Accounts that
//      never agreed to the document are asked from then on.
//   3. For a change people must agree to again (prices, liability, what we
//      do with their data), set required to that same date too. For a small
//      fix (a typo, a new address), leave required as it was: no one is
//      asked again, and new accounts agree to the new version.

const fs = require('fs')
const path = require('path')

const DOCUMENTS = [
  { id: 'terms', title: 'Terms of Service', path: '/terms', file: 'terms.md', version: null, required: null },
  { id: 'privacy', title: 'Privacy Policy', path: '/privacy', file: 'privacy.md', version: null, required: null },
]

const DATE = /^\d{4}-\d{2}-\d{2}$/

// Throws on a document set up wrongly, so a test catches it before a deploy
function checkDocuments(docs) {
  for (const d of docs) {
    if (d.version == null) {
      if (d.required != null) throw new Error(`${d.id}: required is set but version isn’t`)
      continue
    }
    if (!DATE.test(d.version)) throw new Error(`${d.id}: version must be a date, YYYY-MM-DD`)
    if (d.required != null && (!DATE.test(d.required) || d.required > d.version)) {
      throw new Error(`${d.id}: required must be a date no later than version`)
    }
    if (!fs.existsSync(path.join(__dirname, '..', 'content', d.file))) throw new Error(`${d.id}: server/content/${d.file} is missing`)
  }
  return docs
}

let documents = checkDocuments(DOCUMENTS)
const active = () => documents.filter(d => d.version)

// Tests swap in documents of their own; returns the ones it replaced
function setDocumentsForTest(docs) {
  const before = documents
  documents = checkDocuments(docs)
  return before
}

// What an account has still to agree to: [{ id, title, path, version,
// updated }], updated when they agreed to an earlier version of it
async function pending(storage, userId) {
  const docs = active()
  if (!docs.length) return []
  const { rows } = await storage.query(
    'SELECT document, MAX(version) AS version FROM agreement_acceptances WHERE user_id = $1 AND document = ANY($2) GROUP BY document',
    [userId, docs.map(d => d.id)])
  const agreed = Object.fromEntries(rows.map(r => [r.document, r.version]))
  return docs
    .filter(d => !agreed[d.id] || (d.required && agreed[d.id] < d.required))
    .map(d => ({ id: d.id, title: d.title, path: d.path, version: d.version, updated: !!agreed[d.id] }))
}

class AgreementError extends Error {
  constructor(message, status, code) { super(message); this.status = status; this.code = code }
}

// Records agreeing to `versions` ({ terms: '2026-12-06', … }): every document
// still pending, each at its current version. A document that changed while
// they read it is refused (409), so they're asked again with the new one.
async function accept(storage, userId, versions) {
  if (!versions || typeof versions !== 'object' || Array.isArray(versions)) {
    throw new AgreementError('Say versions: { <document>: <version> }', 400, 'bad_versions')
  }
  const due = await pending(storage, userId)
  for (const d of due) {
    if (versions[d.id] !== d.version) {
      throw new AgreementError(`The ${d.title} has changed. Read the new version and agree again.`, 409, 'agreement_changed')
    }
  }
  for (const d of due) {
    await storage.query(
      'INSERT INTO agreement_acceptances (user_id, document, version) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
      [userId, d.id, d.version])
  }
  return pending(storage, userId)
}

// Everything an account agreed to, oldest first (for its data export)
async function history(storage, userId) {
  const { rows } = await storage.query(
    'SELECT document, version, accepted_at FROM agreement_acceptances WHERE user_id = $1 ORDER BY accepted_at, document',
    [userId])
  return rows.map(r => ({ document: r.document, version: r.version, acceptedAt: r.accepted_at.toISOString() }))
}

module.exports = { DOCUMENTS, checkDocuments, setDocumentsForTest, pending, accept, history, AgreementError }
