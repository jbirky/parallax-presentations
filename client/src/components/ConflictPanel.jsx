// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Conflicts between edits made offline in the desktop app and edits made on
// the site meanwhile: for each field both sides changed, the two values, the
// one the merge kept, and a choice. Shown in the editor wherever the
// presentation is open, here or on the site; choosing removes the conflict
// for everyone (utils/deckConflicts.js).

import { useEffect, useState } from 'react'
import { useI18n } from '../i18n'
import { conflictsIn, preview } from '../utils/deckConflicts'

const FIELD_KEYS = { content: 'text', text: 'text', notes: 'notes', title: 'title', x: 'position', y: 'position', width: 'size', height: 'size' }

export default function ConflictPanel({ doc, deck, readOnly = false, onChoose, onGoToSlide }) {
  const { t } = useI18n()
  const [entries, setEntries] = useState(() => conflictsIn(doc))
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!doc) return undefined
    const map = doc.getMap('conflicts')
    const update = () => setEntries(conflictsIn(doc))
    update()
    map.observe(update)
    return () => map.unobserve(update)
  }, [doc])

  if (!entries.length) return null
  const slides = deck?.slides || []
  const where = entry => {
    if (!entry.slideId) return t('editor.conflicts.presentation')
    const index = slides.findIndex(s => s.id === entry.slideId)
    const slide = index >= 0 ? t('editor.conflicts.slide', { n: index + 1 }) : t('editor.conflicts.slideGone')
    return entry.elementType ? `${slide} · ${entry.elementType}` : slide
  }
  const fieldName = key => (FIELD_KEYS[key] ? t(`editor.conflicts.field.${FIELD_KEYS[key]}`) : key)
  const offlineLabel = entry => (entry.device ? t('editor.conflicts.offlineOn', { device: entry.device }) : t('editor.conflicts.offline'))
  const shown = value => preview(value) ?? t('editor.conflicts.empty')

  return (
    <section aria-label={t('editor.conflicts.title', { count: entries.length })} style={{ position: 'fixed', top: 60, right: 16, zIndex: 8900, width: 'min(380px, calc(100vw - 32px))', maxHeight: 'calc(100vh - 90px)', overflowY: 'auto', borderRadius: 8, background: '#2a2140', border: '1px solid #7c5cd6', color: '#e9e3ff', fontSize: 13, boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px' }}>
        <strong style={{ flex: 1 }}>{t('editor.conflicts.title', { count: entries.length })}</strong>
        <button className="btn btn-secondary" aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? t('editor.conflicts.hide') : t('editor.conflicts.show')}</button>
      </div>
      {open && (
        <div style={{ padding: '0 12px 10px' }}>
          <p style={{ margin: '0 0 8px', opacity: 0.85 }}>{t('editor.conflicts.intro')}</p>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8 }}>
            {entries.map(entry => {
              const slideIndex = entry.slideId ? slides.findIndex(s => s.id === entry.slideId) : -1
              return (
                <li key={entry.id} data-conflict={entry.id} style={{ padding: 8, borderRadius: 6, background: 'rgba(255,255,255,0.06)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ flex: 1, fontWeight: 600 }}>{where(entry)}</span>
                    {slideIndex >= 0 && <button className="btn btn-secondary" onClick={() => onGoToSlide?.(slideIndex)}>{t('editor.conflicts.goTo')}</button>}
                  </div>
                  {entry.deleted ? (
                    <>
                      <p style={{ margin: '0 0 6px' }}>{entry.deleted.by === 'online' ? t('editor.conflicts.deletedOnline') : t('editor.conflicts.deletedOffline')}</p>
                      {!readOnly && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button className="btn btn-secondary" onClick={() => onChoose(entry, entry.deleted.by === 'online' ? 'offline' : 'online')}>{t('editor.conflicts.restore')}</button>
                          <button className="btn btn-secondary" onClick={() => onChoose(entry, entry.deleted.by)}>{t('editor.conflicts.leaveDeleted')}</button>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <dl style={{ margin: '0 0 6px', display: 'grid', gap: 4 }}>
                        {Object.entries(entry.fields || {}).map(([key, sides]) => (
                          <div key={key}>
                            <dt style={{ opacity: 0.75 }}>{fieldName(key)}</dt>
                            <dd style={{ margin: 0 }}>
                              <div>{offlineLabel(entry)}: {shown(sides.offline)}{sides.kept === 'offline' && <em> · {t('editor.conflicts.kept')}</em>}</div>
                              <div>{t('editor.conflicts.online')}: {shown(sides.online)}{sides.kept !== 'offline' && <em> · {t('editor.conflicts.kept')}</em>}</div>
                            </dd>
                          </div>
                        ))}
                      </dl>
                      {!readOnly && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button className="btn btn-secondary" onClick={() => onChoose(entry, 'offline')}>{t('editor.conflicts.keepOffline')}</button>
                          <button className="btn btn-secondary" onClick={() => onChoose(entry, 'online')}>{t('editor.conflicts.keepOnline')}</button>
                        </div>
                      )}
                    </>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}
