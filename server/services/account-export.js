// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// "Download everything" (cloud only): one zip of what an account holds,
// streamed as it's built so a large account never sits in memory.
//
//   README.txt              what's inside
//   account.json            profile, plan, sign-up answers, teams, agreements
//   decks/<title>-<id>/     deck.json (the presentation as saved), deck.html
//                           (the standalone export) and files/ (its uploads)
//   files/                  uploads not tied to a presentation
//   datasets/<name>-<id>/   the dataset's file, and versions/ for live ones
//   themes/<name>.json      saved themes
//   fonts/                  fonts.json, and uploaded font files
//
// A file that can't be read is left out and named in README.txt.

const fs = require('fs')
const path = require('path')
const archiver = require('archiver')
const { isR2Enabled, streamFromR2 } = require('./r2')

// A name safe in any file system, kept short
function safeName(name, fallback = 'untitled') {
  const s = String(name || '').normalize('NFKD').replace(/[^\w.\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 60)
  return s || fallback
}
const shortId = id => String(id).slice(0, 8)

// The README's text
function readme({ email, when, decks, missing }) {
  return [
    'Parallax: everything in your account',
    '',
    `Account: ${email}`,
    `Made: ${when}`,
    '',
    'decks/      one folder per presentation you own: deck.json is the',
    '            presentation as Parallax saves it, deck.html opens in a browser',
    '            (its pictures load from Parallax while your account exists),',
    '            and files/ holds the files it uses.',
    'files/      uploads not tied to one presentation.',
    'datasets/   your datasets, with earlier versions of live ones.',
    'themes/     your saved themes, as Parallax stores them.',
    'fonts/      your fonts: fonts.json lists them, with uploaded font files.',
    'account.json  your profile, plan, sign-up answers, teams, and the terms you agreed to.',
    '',
    `${decks} presentations.`,
    ...(missing.length
      ? ['', 'These files could not be read and are not included:', ...missing.map(m => `  ${m}`)]
      : []),
    '',
  ].join('\n')
}

// Writes the zip to `out` (a response). deckJson(id) gives a presentation as
// saved, deckHtml(deck) its standalone page; localFile(urlPath) the path on
// disk of an /uploads file, or null; dataDir holds local datasets.
async function writeAccountExport(storage, userId, out, { deckJson, deckHtml, localFile, dataDir }) {
  const archive = archiver('zip', { zlib: { level: 6 } })
  const missing = []
  archive.on('warning', err => { missing.push(err.message) })
  // Errors reach whoever is waiting: add() or finalize()
  archive.on('error', () => {})
  const done = new Promise(resolve => {
    out.on('close', resolve)
    out.on('finish', resolve)
  })
  archive.pipe(out)

  // One entry at a time, so files are fetched only as the zip takes them
  const add = (source, name) => new Promise((resolve, reject) => {
    const onError = err => { archive.off('entry', onEntry); reject(err) }
    const onEntry = () => { archive.off('error', onError); resolve() }
    archive.once('entry', onEntry)
    archive.once('error', onError)
    archive.append(source, { name })
  })
  // A stored file by its key: local, or in R2
  const addStored = async (storageKey, localPath, name) => {
    try {
      if (isR2Enabled() && storageKey && !storageKey.startsWith('local:')) {
        const { body } = await streamFromR2(storageKey)
        await add(body, name)
      } else if (localPath && fs.existsSync(localPath)) {
        await add(fs.createReadStream(localPath), name)
      } else {
        missing.push(name)
      }
    } catch (err) {
      missing.push(name)
    }
  }

  const { rows: [user] } = await storage.query(
    'SELECT id, email, name, avatar_url, plan, created_at FROM users WHERE id = $1', [userId]
  )
  const { rows: survey } = await storage.query('SELECT * FROM signup_answers WHERE user_id = $1', [userId])
  const { rows: teams } = await storage.query(
    `SELECT t.name, m.role FROM team_members m JOIN teams t ON t.id = m.team_id WHERE m.user_id = $1 ORDER BY t.name`,
    [userId]
  )
  // Problems they reported (migration 037), without the admin's status
  let reports = []
  try {
    ;({ rows: reports } = await storage.query(
      'SELECT category, title, body, expected, context, error, created_at AS "createdAt" FROM issue_reports WHERE user_id = $1 ORDER BY created_at', [userId]
    ))
  } catch (err) { if (err.code !== '42P01') throw err }
  // The terms and policies they agreed to (migration 057)
  let agreements = []
  try {
    agreements = await require('./agreements').history(storage, userId)
  } catch (err) { if (err.code !== '42P01') throw err }
  const { user_id: _u, ...answers } = survey[0] || {}
  await add(JSON.stringify({
    email: user.email, name: user.name, avatarUrl: user.avatar_url, plan: user.plan,
    createdAt: user.created_at, signupAnswers: survey.length ? answers : null, teams, problemReports: reports, agreements,
  }, null, 2), 'account.json')

  // Presentations, with their files
  const { rows: decks } = await storage.query(
    'SELECT id, title FROM presentations WHERE user_id = $1 ORDER BY created_at', [userId]
  )
  const deckDir = new Map(decks.map(d => [d.id, `decks/${safeName(d.title)}-${shortId(d.id)}`]))
  for (const d of decks) {
    const dir = deckDir.get(d.id)
    try {
      const deck = await deckJson(d.id)
      if (!deck) continue
      await add(JSON.stringify(deck, null, 2), `${dir}/deck.json`)
      try { await add(await deckHtml(deck), `${dir}/deck.html`) } catch { missing.push(`${dir}/deck.html`) }
    } catch {
      missing.push(`${dir}/deck.json`)
    }
  }

  const { rows: uploads } = await storage.query(
    `SELECT DISTINCT ON (filename) filename, storage_key, presentation_id FROM uploads
      WHERE user_id = $1 OR presentation_id = ANY($2::uuid[])
      ORDER BY filename`,
    [userId, decks.map(d => d.id)]
  )
  for (const u of uploads) {
    const dir = deckDir.get(u.presentation_id)
    const name = dir ? `${dir}/files/${path.basename(u.filename)}` : `files/${u.filename}`
    await addStored(u.storage_key, localFile(u.filename), name)
  }

  // Datasets, and the earlier versions of live ones
  const { rows: datasets } = await storage.query(
    'SELECT id, name, filename, format, storage_key, current_version_id FROM datasets WHERE user_id = $1 ORDER BY name',
    [userId]
  )
  const localDataset = key => (key?.startsWith('local:') ? path.join(dataDir, 'datasets', key.slice('local:'.length)) : null)
  for (const ds of datasets) {
    const dir = `datasets/${safeName(ds.name)}-${shortId(ds.id)}`
    const file = path.basename(ds.filename || `${safeName(ds.name)}.${ds.format}`)
    await addStored(ds.storage_key, localDataset(ds.storage_key), `${dir}/${file}`)
    const { rows: versions } = await storage.query(
      'SELECT id, storage_key, format, created_at FROM dataset_versions WHERE dataset_id = $1 ORDER BY created_at', [ds.id]
    )
    for (const v of versions) {
      const stamp = new Date(v.created_at).toISOString().replace(/[:.]/g, '-')
      await addStored(v.storage_key, localDataset(v.storage_key), `${dir}/versions/${stamp}.${v.format}`)
    }
  }

  // Themes and fonts
  const { rows: themes } = await storage.query('SELECT id, name, version, doc FROM themes WHERE user_id = $1 ORDER BY name', [userId])
  for (const t of themes) {
    await add(JSON.stringify({ name: t.name, version: t.version, doc: t.doc }, null, 2), `themes/${safeName(t.name)}-${shortId(t.id)}.json`)
  }
  const { rows: fonts } = await storage.query('SELECT family_name, source, url FROM user_fonts WHERE user_id = $1 ORDER BY family_name', [userId])
  if (fonts.length) {
    await add(JSON.stringify(fonts.map(f => ({ family: f.family_name, source: f.source, url: f.url })), null, 2), 'fonts/fonts.json')
    for (const f of fonts) {
      if (f.url?.startsWith('/uploads/fonts/')) {
        const rel = f.url.slice('/uploads/'.length)
        await addStored(null, localFile(rel), `fonts/${path.basename(rel)}`)
      }
    }
  }

  await add(readme({ email: user.email, when: new Date().toISOString(), decks: decks.length, missing }), 'README.txt')
  await archive.finalize()
  await done
}

module.exports = { writeAccountExport, safeName }
