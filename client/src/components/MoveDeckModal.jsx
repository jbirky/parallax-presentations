// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { api } from '../utils/api'
import { folderPaths } from '../utils/folders'
import { useT } from '../i18n'

const PERSONAL = 'personal'
const muted = { fontSize: 12, color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }

// The teams someone can put presentations in: not as a viewer, nor in a team
// whose subscription has lapsed
export const teamsToAddTo = teams => teams.filter(t => ['owner', 'admin', 'member'].includes(t.role) && t.status !== 'lapsed')

// Moves a presentation between the person's own folders and their teams'.
// `deck` is { id, title, teamId, folderId, creatorId }; `teams` is
// api.listTeams' list (empty self-hosted); `you` is the person's id.
export default function MoveDeckModal({ deck, teams = [], you, onMoved, onClose }) {
  const t = useT()
  const places = teamsToAddTo(teams)
  const [teamId, setTeamId] = useState(deck.teamId || PERSONAL)
  const [folders, setFolders] = useState(null)
  const [folderId, setFolderId] = useState(deck.folderId || '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setFolders(null)
    const load = teamId === PERSONAL ? api.listFolders() : api.getTeamSpace(teamId)
    load.then(r => setFolders(r?.folders || [])).catch(err => setError(err.message))
  }, [teamId])

  const toPersonal = teamId === PERSONAL
  const fromHere = toPersonal ? !deck.teamId : teamId === deck.teamId
  const unchanged = fromHere && (folderId || null) === (deck.folderId || null)
  const takesOver = toPersonal && deck.teamId && deck.creatorId && deck.creatorId !== you
  const teamName = id => teams.find(tm => tm.id === id)?.name || t('home.moveDialog.theTeam')

  async function move(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.moveDeck(deck.id, { teamId: toPersonal ? null : teamId, folderId: folderId || null })
      onMoved()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <form className="modal" role="dialog" aria-labelledby="move-title" onSubmit={move} style={{ width: 440, maxWidth: '92vw', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 id="move-title" style={{ margin: 0 }}>{t('home.moveDialog.title', { title: deck.title || t('home.common.untitled') })}</h2>
          <button type="button" className="btn btn-ghost" onClick={onClose} style={{ padding: 4 }} aria-label={t('home.common.close')}><X size={16} /></button>
        </div>
        {(places.length > 0 || deck.teamId) && (
          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="move-to">{t('home.moveDialog.to')}</label>
            <select id="move-to" className="form-select" value={teamId} onChange={e => { setTeamId(e.target.value); setFolderId('') }}>
              <option value={PERSONAL}>{t('home.moveDialog.personal')}</option>
              {places.map(tm => <option key={tm.id} value={tm.id}>{tm.name}</option>)}
            </select>
          </div>
        )}
        <div className="form-group" style={{ margin: 0 }}>
          <label htmlFor="move-folder">{t('home.moveDialog.folder')}</label>
          <select id="move-folder" className="form-select" value={folderId} onChange={e => setFolderId(e.target.value)} disabled={!folders}>
            <option value="">{folders ? t('home.moveDialog.noFolder') : t('home.moveDialog.loading')}</option>
            {folders && folderPaths(folders).map(f => <option key={f.id} value={f.id}>{f.path}</option>)}
          </select>
        </div>
        <p style={muted}>
          {fromHere
            ? t('home.moveDialog.stays')
            : toPersonal
              ? takesOver
                ? t('home.moveDialog.becomesYours')
                : t('home.moveDialog.leavesTeam')
              : t('home.moveDialog.toTeam', { team: teamName(teamId) })}
        </p>
        {error && <p role="alert" style={{ ...muted, color: 'var(--danger)' }}>{error}</p>}
        <div className="modal-footer" style={{ marginTop: 0 }}>
          <button type="button" className="btn btn-secondary" onClick={onClose}>{t('home.common.cancel')}</button>
          <button type="submit" className="btn btn-primary" disabled={busy || unchanged}>{busy ? t('home.moveDialog.moving') : t('home.moveDialog.move')}</button>
        </div>
      </form>
    </div>
  )
}
