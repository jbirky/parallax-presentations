// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The Themes panel's My themes: the themes this person saved (/api/themes,
// utils/customTheme.js). Clicking one applies it to the deck, which keeps a
// copy; Save as theme saves the deck's look, Save changes updates the theme
// the deck came from, and a newer saved version is offered as an update.
// Themes go to and from .json files with Export and Import.
//
// In a team's deck, team.id set, the team's themes are listed too (Team
// themes): its owner, admins and members save to them, and change or delete
// them (members only what they saved). One of yours can be copied to the team.

import { useEffect, useRef, useState } from 'react'
import { Download, Trash2, Upload, Plus, RefreshCw, Save, Check, Users } from 'lucide-react'
import { api } from '../utils/api'
import { deckTheme } from '../utils/themes'
import { deckFont } from '../utils/deckFont'
import { themeDocFromDeck, themeDiffers, themeFileText, readThemeFile, themeFileName } from '../utils/customTheme'
import { useT } from '../i18n'

// A theme's colors and fonts, small
function Chip({ doc }) {
  const t = deckTheme(doc.base, doc.colors)
  const style = t.backgroundCss ? { background: t.backgroundCss } : { backgroundColor: t.background }
  return (
    <span className="theme-lib-chip" style={style} aria-hidden="true">
      <span style={{ color: t.heading, fontFamily: deckFont(doc.textStyles?.headingFont || doc.font || t.font), fontWeight: doc.textStyles?.headingWeight || 700 }}>Aa</span>
      <span className="theme-lib-chip-bar" style={{ background: t.accent }} />
    </span>
  )
}

const ADDERS = ['owner', 'admin', 'member']

function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function ThemeLibrary({ deck, onApply, onSource, team = null }) {
  const tr = useT()
  const [themes, setThemes] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const fileRef = useRef(null)
  const teamId = team?.id || null

  useEffect(() => {
    let live = true
    api.listThemes(teamId || undefined).then(list => { if (live) setThemes(Array.isArray(list) ? list : []) }, err => { if (live) { setThemes([]); setError(err.message) } })
    return () => { live = false }
  }, [teamId])

  const canAdd = !!teamId && ADDERS.includes(team.role)
  const canChange = theme => !theme.teamId || team?.role === 'owner' || team?.role === 'admin' || (team?.role === 'member' && theme.createdBy === team.you)
  const mine = (themes || []).filter(t => !t.teamId)
  const teams = (themes || []).filter(t => t.teamId)

  const source = deck?.themeSource
  const saved = source && themes?.find(t => t.id === source.id)
  const newer = saved && saved.version > (source.version || 0)
  const changed = saved && !newer && canChange(saved) && themeDiffers(deck, saved)
  // In the team's library, or this person's (the .team and .own words)
  const where = saved?.teamId ? 'team' : 'own'

  const act = async work => {
    setBusy(true)
    setError('')
    try { await work() } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  const replace = theme => setThemes(list => [...(list || []).filter(t => t.id !== theme.id), theme].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })))

  const saveAs = (toTeam = false) => {
    const name = window.prompt(toTeam ? tr('panels.themeLibrary.nameForTeam') : tr('panels.themeLibrary.name'), source?.name ? `${source.name} copy` : `${deck?.title || 'My'} theme`)
    if (!name || !name.trim()) return
    act(async () => {
      const doc = themeDocFromDeck(deck, name)
      const theme = toTeam ? await api.createTeamTheme(teamId, doc) : await api.createTheme(doc)
      replace(theme)
      onSource({ id: theme.id, name: theme.name, version: theme.version })
    })
  }
  const saveChanges = () => act(async () => {
    const doc = themeDocFromDeck(deck, saved.name)
    const theme = saved.teamId ? await api.updateTeamTheme(saved.teamId, saved.id, doc) : await api.updateTheme(saved.id, doc)
    replace(theme)
    onSource({ id: theme.id, name: theme.name, version: theme.version })
  })
  const update = () => {
    if (!window.confirm(tr(`panels.themeLibrary.useNewest.${where}`, { name: saved.name }))) return
    onApply(saved, saved)
  }
  const remove = theme => {
    if (!window.confirm(tr(`panels.themeLibrary.confirmDelete.${theme.teamId ? 'team' : 'own'}`, { name: theme.name }))) return
    act(async () => {
      if (theme.teamId) await api.deleteTeamTheme(theme.teamId, theme.id)
      else await api.deleteTheme(theme.id)
      setThemes(list => list.filter(t => t.id !== theme.id))
    })
  }
  const copyToTeam = theme => act(async () => {
    const { id, version, createdAt, updatedAt, ...doc } = theme
    replace(await api.createTeamTheme(teamId, doc))
  })
  const importFile = file => act(async () => {
    const doc = readThemeFile(await file.text())
    const theme = await api.createTheme(doc)
    replace(theme)
    onApply(theme, theme)
  })

  const row = theme => {
    const current = source?.id === theme.id
    return (
      <li key={theme.id} className={current ? 'current' : undefined}>
        <button type="button" className="theme-lib-apply" onClick={() => onApply(theme, theme)} disabled={busy}
          title={theme.creatorName ? tr('panels.themeLibrary.useBy', { name: theme.name, creator: theme.creatorName }) : tr('panels.themeLibrary.use', { name: theme.name })} aria-current={current || undefined}>
          <Chip doc={theme} />
          <span className="theme-lib-name">{theme.name}</span>
          {current && <Check size={12} aria-label={tr('panels.themeLibrary.inThisDeck')} />}
        </button>
        {canAdd && !theme.teamId && (
          <button type="button" className="btn-icon" onClick={() => copyToTeam(theme)} disabled={busy} title={tr('panels.themeLibrary.copyToTeamTitle', { name: theme.name })} aria-label={tr('panels.themeLibrary.copyToTeam', { name: theme.name })}><Users size={12} /></button>
        )}
        <button type="button" className="btn-icon" onClick={() => download(themeFileName(theme.name), themeFileText(theme))} title={tr('panels.themeLibrary.exportTitle', { name: theme.name })} aria-label={tr('panels.themeLibrary.export', { name: theme.name })}><Download size={12} /></button>
        {canChange(theme) && (
          <button type="button" className="btn-icon" onClick={() => remove(theme)} disabled={busy} title={tr('panels.themeLibrary.deleteTitle', { name: theme.name })} aria-label={tr('panels.themeLibrary.delete', { name: theme.name })}><Trash2 size={12} /></button>
        )}
      </li>
    )
  }
  return (
    <section className="theme-lib" aria-label={tr('panels.themeLibrary.mine')}>
      <div className="theme-lib-head">
        <h4 className="text-styles-heading" style={{ margin: 0 }}>{tr('panels.themeLibrary.mine')}</h4>
        <div className="theme-lib-actions">
          <button type="button" className="btn-icon" onClick={() => saveAs()} disabled={busy} title={tr('panels.themeLibrary.saveAsTitle')} aria-label={tr('panels.themeLibrary.saveAs')}><Plus size={14} /></button>
          <button type="button" className="btn-icon" onClick={() => fileRef.current?.click()} disabled={busy} title={tr('panels.themeLibrary.importTitle')} aria-label={tr('panels.themeLibrary.import')}><Upload size={13} /></button>
          <button type="button" className="btn-icon" onClick={() => download(themeFileName(source?.name || deck?.title), themeFileText(themeDocFromDeck(deck, source?.name || `${deck?.title || 'Deck'} theme`)))}
            title={tr('panels.themeLibrary.exportDeckTitle')} aria-label={tr('panels.themeLibrary.exportDeck')}><Download size={13} /></button>
          <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) importFile(f) }} />
        </div>
      </div>
      {newer && (
        <div className="theme-lib-notice" role="status">
          <span>{tr(`panels.themeLibrary.changed.${where}`, { name: saved.name })}</span>
          <button type="button" className="theme-css-link" onClick={update}><RefreshCw size={11} /> {tr('panels.themeLibrary.update')}</button>
        </div>
      )}
      {changed && (
        <button type="button" className="btn btn-secondary theme-lib-save" onClick={saveChanges} disabled={busy}>
          <Save size={12} /> {tr('panels.themeLibrary.saveChanges', { name: saved.name })}
        </button>
      )}
      {error && <p className="theme-lib-error" role="alert">{error}</p>}
      {themes === null ? (
        <p className="prop-hint">{tr('common.loading')}</p>
      ) : mine.length === 0 ? (
        <p className="prop-hint">{tr('panels.themeLibrary.empty')}</p>
      ) : (
        <ul className="theme-lib-list">{mine.map(row)}</ul>
      )}
      {teamId && themes !== null && (
        <>
          <div className="theme-lib-head theme-lib-team-head">
            <h4 className="text-styles-heading" style={{ margin: 0 }}>{tr('panels.themeLibrary.team')}</h4>
            {canAdd && (
              <div className="theme-lib-actions">
                <button type="button" className="btn-icon" onClick={() => saveAs(true)} disabled={busy} title={tr('panels.themeLibrary.saveToTeamTitle')} aria-label={tr('panels.themeLibrary.saveToTeam')}><Plus size={14} /></button>
              </div>
            )}
          </div>
          {teams.length === 0 ? (
            <p className="prop-hint">{canAdd ? tr('panels.themeLibrary.teamHint') : tr('panels.themeLibrary.teamNone')}</p>
          ) : (
            <ul className="theme-lib-list">{teams.map(row)}</ul>
          )}
        </>
      )}
    </section>
  )
}
