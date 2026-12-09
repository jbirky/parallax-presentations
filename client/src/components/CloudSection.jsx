// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The desktop app's offline copy of a Parallax account, on its dashboard:
// signing in, how the copy stands (synced, syncing, offline), and its
// presentations to present and edit with no network (onEdit opens one in
// the editor, which edits it on this computer; changes reach the account
// when the app is next online; onOpen(id, title) opens one of the app's own,
// as Save as a new presentation makes from a copy the site refused). The app keeps the
// copy (electron/cloud-sync.js) and its server shows it
// (server/services/cloud-mirror.js); anywhere else /api/cloud doesn't exist
// and this shows nothing.

import { useCallback, useEffect, useState } from 'react'
import { Cloud, CloudOff, FilePlus, Pencil, Play, RefreshCw } from 'lucide-react'
import { api } from '../utils/api'
import { useT, intlLocale } from '../i18n'

const when = iso => {
  try { return new Date(iso).toLocaleString(intlLocale(), { dateStyle: 'medium', timeStyle: 'short' }) } catch { return iso }
}

export default function CloudSection({ onEdit = null, onOpen = null }) {
  const t = useT()
  const [cloud, setCloud] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const load = useCallback(() => api.getCloud().then(setCloud).catch(() => {}), [])
  useEffect(() => { load() }, [load])
  // Closely while signing in or syncing, now and then otherwise
  const active = !!(cloud?.signingIn || cloud?.syncing)
  useEffect(() => {
    if (!cloud) return undefined
    const timer = setInterval(load, active ? 1500 : 30000)
    return () => clearInterval(timer)
  }, [!!cloud, active, load])

  if (!cloud) return null

  const act = async (fn, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return
    setBusy(true)
    setError(null)
    try { setCloud(await fn()) } catch (err) { setError(err.message) } finally { setBusy(false); load() }
  }
  // A presentation the site refused, kept with the edits made here, as one of
  // this app's own; the copy goes
  const saveAsNew = async d => {
    setBusy(true)
    setError(null)
    try {
      const saved = await api.saveCloudCopyAsNew(d.id)
      setCloud(saved)
      onOpen?.(saved.id, saved.title)
    } catch (err) { setError(err.message) } finally { setBusy(false); load() }
  }
  const slides = count => t('home.common.slideCount', { count })
  // Changes made here that haven't reached the account: signing out loses them
  const decks = cloud.decks || []
  const unsentCount = decks.filter(d => d.unsent).length
  const signOutConfirm = unsentCount ? t('home.cloud.signOutConfirmUnsent', { count: unsentCount }) : t('home.cloud.signOutConfirm')
  const state = cloud.syncing ? 'syncing' : cloud.offline ? 'offline' : cloud.signedIn ? 'synced' : 'signedOut'

  let line
  if (!cloud.signedIn) line = cloud.signedOutBySite && cloud.lastSync ? t('home.cloud.signedOutBySite', { time: when(cloud.lastSync) }) : t('home.cloud.intro')
  else if (cloud.syncing) line = cloud.progress?.total ? t('home.cloud.syncingCount', { done: cloud.progress.done, total: cloud.progress.total }) : t('home.cloud.syncing')
  else if (cloud.offline) line = cloud.lastSync ? t('home.cloud.offline', { time: when(cloud.lastSync) }) : t('home.cloud.offlineNever')
  else line = cloud.lastSync ? t('home.cloud.synced', { time: when(cloud.lastSync) }) : t('home.cloud.neverSynced')

  return (
    <section className="cloud-section" aria-labelledby="cloud-heading">
      <div className="cloud-head">
        <h2 id="cloud-heading">{t('home.cloud.heading')}</h2>
        {cloud.signedIn && (
          <span className={`cloud-status cloud-status-${state}`} role="status">
            {state === 'offline' ? <CloudOff size={14} aria-hidden="true" /> : <Cloud size={14} aria-hidden="true" />}
            {t(`home.cloud.status.${state}`)}
          </span>
        )}
        {cloud.controls && (
          <div className="cloud-actions">
            {cloud.signedIn ? (<>
              <button type="button" className="btn btn-ghost" disabled={busy || cloud.syncing} onClick={() => act(api.syncCloud)}>
                <RefreshCw size={14} aria-hidden="true" /> {t('home.cloud.syncNow')}
              </button>
              <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => act(api.signOutCloud, signOutConfirm)}>
                {t('home.cloud.signOut')}
              </button>
            </>) : (
              <button type="button" className="btn btn-primary" disabled={busy || cloud.signingIn} onClick={() => act(api.signInCloud)}>
                {cloud.signingIn ? t('home.cloud.waiting') : t('home.cloud.signIn')}
              </button>
            )}
          </div>
        )}
      </div>
      <p className="cloud-line">
        {cloud.signedIn && cloud.account?.email && <>{t('home.cloud.signedInAs', { email: cloud.account.email })} · </>}
        {line}
      </p>
      {cloud.signedIn && cloud.updateRequired && <p className="cloud-problem" role="alert">{t('home.cloud.updateRequired', { version: cloud.updateRequired })}</p>}
      {(cloud.problem || error) && <p className="cloud-problem" role="alert">{t('home.cloud.problem', { message: error || cloud.problem })}</p>}
      {decks.length > 0 ? (
        <ul className="cloud-decks">
          {decks.map(d => (
            <li key={d.id}>
              <div className="cloud-deck-name">
                <span className="cloud-deck-title">{d.title || t('home.common.untitled')}</span>
                <span className="cloud-deck-facts">
                  {slides(d.slideCount)}
                  {d.role !== 'owner' && <> · {t('home.cloud.shared')}</>}
                  {d.filesMissing > 0 && <> · {t('home.cloud.filesMissing')}</>}
                  {d.unsent && <> · {t('home.cloud.unsent')}</>}
                  {d.refused && <> · {t('home.cloud.refused')}</>}
                  {d.filesNotSent > 0 && <> · {t(String(d.filesNotSentWhy || '').startsWith('storage_full') ? 'home.cloud.filesNotSentFull' : 'home.cloud.filesNotSent', { count: d.filesNotSent })}</>}
                </span>
              </div>
              {onEdit && d.editable && (
                <button type="button" className="btn btn-ghost" onClick={() => onEdit(d)}
                  aria-label={t('home.cloud.editLabel', { title: d.title || t('home.common.untitled') })}>
                  <Pencil size={14} aria-hidden="true" /> {t('home.cloud.edit')}
                </button>
              )}
              {cloud.controls && d.refused && (
                <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => saveAsNew(d)}
                  title={t('home.cloud.saveAsNewTitle')}
                  aria-label={t('home.cloud.saveAsNewLabel', { title: d.title || t('home.common.untitled') })}>
                  <FilePlus size={14} aria-hidden="true" /> {t('home.cloud.saveAsNew')}
                </button>
              )}
              <a className="btn btn-ghost" href={`/api/cloud/decks/${d.id}/present`} target="_blank" rel="noopener"
                aria-label={t('home.cloud.presentLabel', { title: d.title || t('home.common.untitled') })}>
                <Play size={14} aria-hidden="true" /> {t('home.cloud.present')}
              </a>
            </li>
          ))}
        </ul>
      ) : cloud.signedIn && cloud.lastSync ? <p className="cloud-line">{t('home.cloud.empty')}</p> : null}
    </section>
  )
}
