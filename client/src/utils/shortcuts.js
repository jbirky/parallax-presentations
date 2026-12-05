// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The editor's keyboard shortcuts: one table that the keyboard handler
// matches keys against (matchesShortcut), and that the Ctrl+/ sheet, the
// menus and the toolbar's tooltips show, so they never drift apart. "Mod" is
// Ctrl, or ⌘ on a Mac. The text ones are the text editor's own (TipTap's),
// which utils/customTextKeys.js overrides when they're changed.
//
// People can change most of them (CUSTOMIZABLE) from the Ctrl+/ sheet. Their
// keys are kept in this browser and written into SHORTCUTS in place, so code
// that reads SHORTCUTS.x when a key is pressed or a menu drawn sees them;
// useShortcuts() redraws a component when they change.

import { useSyncExternalStore } from 'react'
import { tActive } from '../i18n'

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '')

export const DEFAULT_SHORTCUTS = Object.freeze({
  undo: 'Mod+Z',
  redo: 'Mod+Y',
  redoAlt: 'Mod+Shift+Z',
  find: 'Mod+F',
  newSlide: 'Mod+M',
  shortcuts: 'Mod+/',
  searchMenus: 'Alt+/',
  selectAll: 'Mod+A',
  cut: 'Mod+X',
  copy: 'Mod+C',
  paste: 'Mod+V',
  duplicate: 'Mod+D',
  delete: 'Delete',
  group: 'Mod+G',
  ungroup: 'Mod+Shift+G',
  bold: 'Mod+B',
  italic: 'Mod+I',
  underline: 'Mod+U',
  strike: 'Mod+Shift+S',
  code: 'Mod+E',
  link: 'Mod+K',
  highlight: 'Mod+Shift+H',
  alignLeft: 'Mod+Shift+L',
  alignCenter: 'Mod+Shift+E',
  alignRight: 'Mod+Shift+R',
  bulletList: 'Mod+Shift+8',
  orderedList: 'Mod+Shift+7',
  heading1: 'Mod+Alt+1',
  heading2: 'Mod+Alt+2',
  heading3: 'Mod+Alt+3',
  paragraph: 'Mod+Alt+0',
  quote: 'Mod+Shift+B',
  codeBlock: 'Mod+Alt+C',
})

// The shortcuts as they are now: the defaults with this person's changes.
// '' is a command with no key.
export const SHORTCUTS = { ...DEFAULT_SHORTCUTS }

// The ones that can't be changed: the clipboard's are the browser's own
// (copy, cut and paste events), and Delete and Ctrl+Shift+Z go with their
// neighbors
const FIXED = new Set(['cut', 'copy', 'paste', 'delete', 'redoAlt'])
export const CUSTOMIZABLE = Object.keys(DEFAULT_SHORTCUTS).filter(id => !FIXED.has(id))

// Each command's name, for the sheet's customize view, in the language
// showing (toolbar.shortcuts.names in the catalog)
const NAMED = ['undo', 'redo', 'find', 'newSlide', 'shortcuts', 'searchMenus', 'selectAll', 'duplicate', 'group', 'ungroup', 'bold', 'italic', 'underline', 'strike', 'code', 'link', 'highlight', 'alignLeft', 'alignCenter', 'alignRight', 'bulletList', 'orderedList', 'heading1', 'heading2', 'heading3', 'paragraph', 'quote', 'codeBlock']
export const SHORTCUT_NAMES = Object.defineProperties({}, Object.fromEntries(NAMED.map(id => [id, {
  enumerable: true,
  get: () => tActive(`toolbar.shortcuts.names.${id}`),
}])))

const STORAGE_KEY = 'parallax.shortcuts'
const listeners = new Set()
let version = 0

// This person's changes: { id: keys } for the ones that differ
export function customShortcuts() {
  const out = {}
  for (const id of CUSTOMIZABLE) if (SHORTCUTS[id] !== DEFAULT_SHORTCUTS[id]) out[id] = SHORTCUTS[id]
  return out
}

function apply(changes) {
  for (const id of CUSTOMIZABLE) SHORTCUTS[id] = DEFAULT_SHORTCUTS[id]
  for (const [id, keys] of Object.entries(changes || {})) {
    if (CUSTOMIZABLE.includes(id) && typeof keys === 'string' && (keys === '' || isShortcut(keys))) SHORTCUTS[id] = keys
  }
  version++
  listeners.forEach(fn => fn())
}

function save() {
  try {
    const changes = customShortcuts()
    if (Object.keys(changes).length) localStorage.setItem(STORAGE_KEY, JSON.stringify(changes))
    else localStorage.removeItem(STORAGE_KEY)
  } catch { /* not kept */ }
}

export function loadShortcuts() {
  let changes = {}
  try { changes = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {} } catch { /* the defaults */ }
  apply(changes)
}

// The command other than `id` that `keys` is already for, if any
export function shortcutConflict(id, keys) {
  if (!keys) return null
  return Object.keys(SHORTCUTS).find(other => other !== id && SHORTCUTS[other] === keys) || null
}

// Gives `id` the keys `keys` ('' for none). The command that had them loses
// them, and is returned.
export function setShortcut(id, keys) {
  if (!CUSTOMIZABLE.includes(id)) return null
  const taken = shortcutConflict(id, keys)
  const changes = { ...customShortcuts(), [id]: keys }
  if (taken && CUSTOMIZABLE.includes(taken)) changes[taken] = ''
  apply(changes)
  save()
  return taken
}

export function resetShortcut(id) {
  const changes = customShortcuts()
  delete changes[id]
  // The command that has the default keys now gives them back
  const taken = shortcutConflict(id, DEFAULT_SHORTCUTS[id])
  if (taken && CUSTOMIZABLE.includes(taken)) changes[taken] = ''
  apply(changes)
  save()
}

export function resetAllShortcuts() {
  apply({})
  save()
}

// Redraws the component when the shortcuts change
export function useShortcuts() {
  return useSyncExternalStore(
    fn => { listeners.add(fn); return () => listeners.delete(fn) },
    () => version,
    () => version,
  )
}

// Whether `keys` is a shortcut this table can hold: a key with Ctrl/⌘ or
// ⌥, or a function key on its own
export function isShortcut(keys) {
  const parts = keys.split('+')
  const key = parts.pop()
  if (!key || parts.some(p => !['Mod', 'Shift', 'Alt'].includes(p))) return false
  return parts.includes('Mod') || parts.includes('Alt') || /^F\d{1,2}$/.test(key)
}

// The keys of a key press, as the table writes them ("Mod+Shift+G"), or null
// for a modifier on its own. A letter or digit goes by its place, as Shift
// and ⌥ change what it types.
export function keysFromEvent(e) {
  if (['Control', 'Meta', 'Shift', 'Alt', 'AltGraph', 'CapsLock', 'OS'].includes(e.key)) return null
  let key = e.key
  const code = e.code || ''
  if (/^Key[A-Z]$/.test(code)) key = code.slice(3)
  else if (/^Digit\d$/.test(code)) key = code.slice(5)
  else if (code === 'Slash') key = '/'
  else if (key.length === 1) key = key.toUpperCase()
  const parts = []
  if (e.ctrlKey || e.metaKey) parts.push('Mod')
  if (e.shiftKey) parts.push('Shift')
  if (e.altKey) parts.push('Alt')
  return [...parts, key].join('+')
}

loadShortcuts()

// "Mod+Shift+G" as this computer writes it; several, as a list (leaving out
// commands with no key)
export function keyLabel(keys, mac = isMac) {
  if (!keys) return ''
  if (Array.isArray(keys)) return keys.filter(Boolean).map(k => keyLabel(k, mac)).join('  ')
  return mac ? keys.replace(/Mod\+/g, '⌘').replace(/Shift\+/g, '⇧').replace(/Alt\+/g, '⌥') : keys.replace(/Mod\+/g, 'Ctrl+')
}

// A name with its shortcut, for a tooltip: "Bold (Ctrl+B)"
export function withShortcut(name, keys) {
  return keys ? `${name} (${keyLabel(keys)})` : name
}

// Whether a key event is `keys` (exactly those modifiers). Digits, letters
// and / go by the key's place too, as Shift and ⌥ change what they type.
export function matchesShortcut(e, keys) {
  if (!keys) return false
  const parts = keys.split('+')
  const key = parts.pop()
  const mod = parts.includes('Mod')
  const shift = parts.includes('Shift')
  const alt = parts.includes('Alt')
  // Some keyboards type / with Shift
  const shiftOk = key === '/' || !!e.shiftKey === shift
  if (!!(e.ctrlKey || e.metaKey) !== mod || !shiftOk || !!e.altKey !== alt) return false
  if (/^\d$/.test(key)) return e.code === `Digit${key}` || e.key === key
  if (key === '/') return e.key === '/' || e.code === 'Slash'
  if (/^[A-Z]$/.test(key)) return (e.key || '').toLowerCase() === key.toLowerCase() || e.code === `Key${key}`
  return e.key === key
}

// The sheet's groups, with the keys as they are now, in the language showing
const g = key => tActive(`toolbar.shortcuts.${key}`)
export const shortcutGroups = () => [
  {
    name: g('groups.slides'),
    items: [
      [g('items.newSlideAfterThisOne'), SHORTCUTS.newSlide],
      [g('items.newSlideInList'), 'Enter'],
      [g('items.duplicateSlideInList'), SHORTCUTS.duplicate],
      [g('items.deleteSlideInList'), SHORTCUTS.delete],
      [g('items.prevNextSlideInList'), '↑  ↓'],
    ],
  },
  {
    name: g('groups.onSlide'),
    items: [
      [g('items.selectEverythingOnTheSlide'), SHORTCUTS.selectAll],
      [g('items.cutCopyPaste'), [SHORTCUTS.cut, SHORTCUTS.copy, SHORTCUTS.paste]],
      [g('items.duplicate'), SHORTCUTS.duplicate],
      [g('items.delete'), SHORTCUTS.delete],
      [g('items.move1px'), '←  ↑  →  ↓'],
      [g('items.move10px'), g('keys.shiftArrow')],
      [g('items.groupUngroup'), [SHORTCUTS.group, SHORTCUTS.ungroup]],
      [g('items.deselect'), 'Esc'],
    ],
  },
  {
    name: g('groups.text'),
    items: [
      [g('items.editTheSelectedTextBox'), g('keys.enterF2Type')],
      [g('items.boldItalicUnderline'), [SHORTCUTS.bold, SHORTCUTS.italic, SHORTCUTS.underline]],
      [g('items.strikethrough'), SHORTCUTS.strike],
      [g('items.highlight'), SHORTCUTS.highlight],
      [g('items.link'), SHORTCUTS.link],
      [g('items.alignLeftCenterRight'), [SHORTCUTS.alignLeft, SHORTCUTS.alignCenter, SHORTCUTS.alignRight]],
      [g('items.bulletListNumberedList'), [SHORTCUTS.bulletList, SHORTCUTS.orderedList]],
      [g('items.heading123'), [SHORTCUTS.heading1, SHORTCUTS.heading2, SHORTCUTS.heading3]],
      [g('items.normalText'), SHORTCUTS.paragraph],
      [g('items.inlineCodeCodeBlock'), [SHORTCUTS.code, SHORTCUTS.codeBlock]],
      [g('items.quote'), SHORTCUTS.quote],
      [g('items.stopEditing'), 'Esc'],
    ],
  },
  {
    name: g('groups.anywhere'),
    items: [
      [g('items.undoRedo'), [SHORTCUTS.undo, SHORTCUTS.redo]],
      [g('items.findAndReplace'), SHORTCUTS.find],
      [g('items.searchTheMenus'), SHORTCUTS.searchMenus],
      [g('items.thisList'), SHORTCUTS.shortcuts],
    ],
  },
]
