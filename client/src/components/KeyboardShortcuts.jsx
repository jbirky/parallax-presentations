// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The keyboard shortcuts sheet (Ctrl+/, or Help › Keyboard shortcuts), from
// the table the keyboard handler uses (utils/shortcuts.js), with a search.
// Customize changes the keys: click one, press the new keys.

import { useEffect, useState } from 'react'
import { X, Search, RotateCcw } from 'lucide-react'
import { openReportProblem } from './ReportProblem'
import {
  shortcutGroups, keyLabel, useShortcuts, SHORTCUTS, DEFAULT_SHORTCUTS, SHORTCUT_NAMES,
  setShortcut, resetShortcut, resetAllShortcuts, customShortcuts, keysFromEvent, isShortcut,
} from '../utils/shortcuts'

// The groups' rows whose name or keys have every word typed
export function findShortcuts(query, groups = shortcutGroups()) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return groups.map(group => ({
    ...group,
    items: group.items.filter(([what, keys]) => {
      const text = `${group.name} ${what} ${keyLabel(keys)}`.toLowerCase()
      return words.every(w => text.includes(w))
    }),
  })).filter(group => group.items.length)
}

// The commands that can be given keys, by where they work
export const CUSTOMIZE_GROUPS = [
  { name: 'Slides and selection', ids: ['newSlide', 'selectAll', 'duplicate', 'group', 'ungroup'] },
  { name: 'Text', ids: ['bold', 'italic', 'underline', 'strike', 'highlight', 'code', 'link', 'alignLeft', 'alignCenter', 'alignRight', 'bulletList', 'orderedList', 'heading1', 'heading2', 'heading3', 'paragraph', 'quote', 'codeBlock'] },
  { name: 'Anywhere', ids: ['undo', 'redo', 'find', 'searchMenus', 'shortcuts'] },
]

// "Ctrl" or "⌘", "Alt" or "⌥"
const modifierName = mod => keyLabel(`${mod}+X`).replace(/\+?X$/, '')

const mono = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 12 }
const rowStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '4px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }
const headStyle = { fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', margin: '0 0 6px' }

export default function KeyboardShortcuts({ onClose }) {
  useShortcuts()
  const [query, setQuery] = useState('')
  const [customizing, setCustomizing] = useState(false)
  // The command whose new keys are being pressed
  const [recording, setRecording] = useState(null)
  const [note, setNote] = useState('')

  useEffect(() => {
    const onKey = e => {
      if (recording) {
        // The keys pressed are the command's, and go nowhere else
        e.preventDefault(); e.stopPropagation()
        if (e.key === 'Escape') { setRecording(null); setNote(''); return }
        const plain = !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey
        if (plain && (e.key === 'Backspace' || e.key === 'Delete')) {
          setShortcut(recording, '')
          setNote(`${SHORTCUT_NAMES[recording]} has no key now.`)
          setRecording(null)
          return
        }
        const keys = keysFromEvent(e)
        if (!keys) return
        if (!isShortcut(keys)) { setNote(`Hold ${modifierName('Mod')} or ${modifierName('Alt')} with the key, or use F1–F12.`); return }
        const taken = setShortcut(recording, keys)
        setNote(taken
          ? `${keyLabel(keys)} was ${SHORTCUT_NAMES[taken] || taken}’s; ${SHORTCUT_NAMES[taken] || taken} has no key now.`
          : '')
        setRecording(null)
        return
      }
      // Escape closes the sheet and nothing else
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose() }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose, recording])

  const groups = findShortcuts(query)
  const changed = customShortcuts()
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const customizeGroups = CUSTOMIZE_GROUPS.map(g => ({
    ...g,
    ids: g.ids.filter(id => {
      const text = `${g.name} ${SHORTCUT_NAMES[id]} ${keyLabel(SHORTCUTS[id])}`.toLowerCase()
      return words.every(w => text.includes(w))
    }),
  })).filter(g => g.ids.length)

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-labelledby="shortcuts-title" onClick={e => e.stopPropagation()} style={{ maxWidth: 680, width: '92vw' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, gap: 12 }}>
          <h2 id="shortcuts-title" style={{ margin: 0, fontSize: 16 }}>Keyboard shortcuts</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {customizing && Object.keys(changed).length > 0 && (
              <button className="btn btn-secondary" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => { resetAllShortcuts(); setNote('All the shortcuts are back to their defaults.') }}>Reset all</button>
            )}
            <button className="btn btn-secondary" style={{ fontSize: 12, padding: '4px 10px' }} aria-pressed={customizing}
              onClick={() => { setCustomizing(v => !v); setRecording(null); setNote('') }}>
              {customizing ? 'Done' : 'Customize'}
            </button>
            <button className="btn-icon" onClick={onClose} title="Close" aria-label="Close"><X size={16} /></button>
          </div>
        </div>
        <div className="insert-search" style={{ margin: '0 0 14px' }}>
          <Search size={13} aria-hidden="true" />
          <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search, e.g. bold, group, slide" aria-label="Search the shortcuts" />
        </div>
        {customizing && (
          <p style={{ fontSize: 12, color: note ? 'var(--text-primary)' : 'var(--text-muted)', margin: '0 0 10px', minHeight: 16 }} role="status">
            {note || 'Click a shortcut and press the new keys. Backspace removes it; Esc cancels. Kept in this browser.'}
          </p>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '16px 28px', maxHeight: '60vh', overflowY: 'auto' }}>
          {!customizing && groups.map(group => (
            <section key={group.name}>
              <h3 style={headStyle}>{group.name}</h3>
              <dl style={{ margin: 0 }}>
                {group.items.map(([what, keys]) => (
                  <div key={what} style={rowStyle}>
                    <dt style={{ color: 'var(--text-secondary)' }}>{what}</dt>
                    <dd style={{ margin: 0, color: 'var(--text-primary)', whiteSpace: 'nowrap', ...mono }}>{keyLabel(keys) || '—'}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
          {customizing && customizeGroups.map(group => (
            <section key={group.name}>
              <h3 style={headStyle}>{group.name}</h3>
              {group.ids.map(id => (
                <div key={id} style={rowStyle}>
                  <span style={{ color: 'var(--text-secondary)' }}>{SHORTCUT_NAMES[id]}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    {id in changed && (
                      <button className="btn-icon" title={`Back to ${keyLabel(DEFAULT_SHORTCUTS[id])}`} aria-label={`Reset ${SHORTCUT_NAMES[id]}`}
                        onClick={() => { resetShortcut(id); setNote('') }}><RotateCcw size={12} /></button>
                    )}
                    <button
                      className="btn btn-secondary"
                      aria-label={`${SHORTCUT_NAMES[id]}: ${keyLabel(SHORTCUTS[id]) || 'no key'}. Change`}
                      onClick={() => { setRecording(r => (r === id ? null : id)); setNote('') }}
                      style={{ ...mono, minWidth: 92, padding: '2px 8px', whiteSpace: 'nowrap', fontWeight: id in changed ? 600 : 400, ...(recording === id ? { borderColor: 'var(--accent)', color: 'var(--accent)' } : {}) }}>
                      {recording === id ? 'Press keys…' : (keyLabel(SHORTCUTS[id]) || '—')}
                    </button>
                  </span>
                </div>
              ))}
            </section>
          ))}
          {!(customizing ? customizeGroups : groups).length && <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>No shortcut matches “{query.trim()}”.</p>}
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '14px 0 0' }}>
          Something not working? <button type="button" className="link-button" onClick={() => { onClose(); openReportProblem() }}
            style={{ background: 'none', border: 'none', padding: 0, color: 'var(--accent)', cursor: 'pointer', font: 'inherit', textDecoration: 'underline' }}>Report a problem</button>
        </p>
      </div>
    </div>
  )
}
