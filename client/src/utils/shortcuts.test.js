// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest'
import { beforeEach } from 'vitest'
import { SHORTCUTS, DEFAULT_SHORTCUTS, shortcutGroups, keyLabel, withShortcut, matchesShortcut, setShortcut, resetShortcut, resetAllShortcuts, customShortcuts, loadShortcuts, keysFromEvent, isShortcut } from './shortcuts'
import { textKeyAction } from './customTextKeys'
import { findShortcuts } from '../components/KeyboardShortcuts'

const press = (key, extra = {}) => ({ key, code: '', ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...extra })

describe('the shortcuts table', () => {
  it('writes keys as this computer does', () => {
    expect(keyLabel('Mod+Shift+G', false)).toBe('Ctrl+Shift+G')
    expect(keyLabel('Mod+Shift+G', true)).toBe('⌘⇧G')
    expect(keyLabel('Alt+/', true)).toBe('⌥/')
    expect(keyLabel([SHORTCUTS.cut, SHORTCUTS.copy], false)).toBe('Ctrl+X  Ctrl+C')
    expect(keyLabel('↑  ↓', false)).toBe('↑  ↓')
    expect(withShortcut('Bold', 'Mod+B')).toMatch(/^Bold \((Ctrl\+B|⌘B)\)$/)
    expect(withShortcut('Text box')).toBe('Text box')
  })

  it('matches a key only with exactly its modifiers', () => {
    expect(matchesShortcut(press('m', { ctrlKey: true }), SHORTCUTS.newSlide)).toBe(true)
    expect(matchesShortcut(press('m', { metaKey: true }), SHORTCUTS.newSlide)).toBe(true)
    expect(matchesShortcut(press('m'), SHORTCUTS.newSlide)).toBe(false)
    expect(matchesShortcut(press('m', { ctrlKey: true, shiftKey: true }), SHORTCUTS.newSlide)).toBe(false)
    expect(matchesShortcut(press('G', { ctrlKey: true, shiftKey: true }), SHORTCUTS.ungroup)).toBe(true)
    expect(matchesShortcut(press('g', { ctrlKey: true }), SHORTCUTS.ungroup)).toBe(false)
    expect(matchesShortcut(press('Z', { ctrlKey: true, shiftKey: true }), SHORTCUTS.redoAlt)).toBe(true)
    expect(matchesShortcut(press('z', { ctrlKey: true, shiftKey: true }), SHORTCUTS.undo)).toBe(false)
  })

  it('goes by the key’s place where Shift or ⌥ change what it types', () => {
    // ⌥/ types ÷ on a Mac
    expect(matchesShortcut(press('÷', { altKey: true, code: 'Slash' }), SHORTCUTS.searchMenus)).toBe(true)
    // Shift+8 types *
    expect(matchesShortcut(press('*', { ctrlKey: true, shiftKey: true, code: 'Digit8' }), SHORTCUTS.bulletList)).toBe(true)
    // / with Shift, on keyboards that need it
    expect(matchesShortcut(press('/', { ctrlKey: true, shiftKey: true, code: 'Digit7' }), SHORTCUTS.shortcuts)).toBe(true)
    expect(matchesShortcut(press('Delete'), SHORTCUTS.delete)).toBe(true)
  })

  it('is where the sheet’s keys come from', () => {
    // Every key combination the sheet lists is one of the table's
    const known = new Set(Object.values(SHORTCUTS))
    for (const group of shortcutGroups()) {
      for (const [, keys] of group.items) {
        for (const k of [keys].flat()) {
          if (/Mod\+|Alt\+/.test(k)) expect(known.has(k), k).toBe(true)
        }
      }
    }
  })

  it('is searched by name or by keys', () => {
    expect(findShortcuts('bold').flatMap(g => g.items.map(([what]) => what))).toEqual(['Bold, italic, underline'])
    expect(findShortcuts('group').flatMap(g => g.items.map(([what]) => what))).toEqual(['Group, ungroup'])
    expect(findShortcuts('slide list').map(g => g.name)).toEqual(['Slides'])
    expect(findShortcuts('nothing like this')).toEqual([])
    expect(findShortcuts('').length).toBe(shortcutGroups().length)
  })
})

describe('custom shortcuts', () => {
  beforeEach(() => { localStorage.clear(); resetAllShortcuts() })

  it('changes a key everywhere it is read, and keeps it in this browser', () => {
    expect(setShortcut('newSlide', 'Mod+Alt+N')).toBe(null)
    expect(SHORTCUTS.newSlide).toBe('Mod+Alt+N')
    expect(matchesShortcut(press('n', { ctrlKey: true, altKey: true, code: 'KeyN' }), SHORTCUTS.newSlide)).toBe(true)
    expect(shortcutGroups()[0].items[0][1]).toBe('Mod+Alt+N')
    expect(JSON.parse(localStorage.getItem('parallax.shortcuts'))).toEqual({ newSlide: 'Mod+Alt+N' })
    // Back from storage, as on the next visit
    Object.assign(SHORTCUTS, DEFAULT_SHORTCUTS)
    loadShortcuts()
    expect(SHORTCUTS.newSlide).toBe('Mod+Alt+N')
  })

  it('takes keys from the command that had them', () => {
    expect(setShortcut('newSlide', 'Mod+B')).toBe('bold')
    expect(SHORTCUTS.bold).toBe('')
    expect(customShortcuts()).toEqual({ newSlide: 'Mod+B', bold: '' })
    // Resetting gives the default back, taking it from whoever has it
    resetShortcut('bold')
    expect(SHORTCUTS.bold).toBe('Mod+B')
    expect(SHORTCUTS.newSlide).toBe('')
    resetAllShortcuts()
    expect(customShortcuts()).toEqual({})
    expect(localStorage.getItem('parallax.shortcuts')).toBe(null)
  })

  it('won’t change the clipboard’s keys, and ignores bad stored ones', () => {
    expect(setShortcut('copy', 'Mod+J')).toBe(null)
    expect(SHORTCUTS.copy).toBe('Mod+C')
    localStorage.setItem('parallax.shortcuts', JSON.stringify({ bold: 'B', italic: 'Mod+J', cut: 'Mod+Q' }))
    loadShortcuts()
    expect(SHORTCUTS.bold).toBe('Mod+B')
    expect(SHORTCUTS.italic).toBe('Mod+J')
    expect(SHORTCUTS.cut).toBe('Mod+X')
  })

  it('reads a key press as the table writes it', () => {
    expect(keysFromEvent(press('G', { ctrlKey: true, shiftKey: true, code: 'KeyG' }))).toBe('Mod+Shift+G')
    expect(keysFromEvent(press('¡', { metaKey: true, altKey: true, code: 'Digit1' }))).toBe('Mod+Alt+1')
    expect(keysFromEvent(press('Control', { ctrlKey: true }))).toBe(null)
    expect(keysFromEvent(press('F6', { code: 'F6' }))).toBe('F6')
    expect(isShortcut('Mod+Shift+G')).toBe(true)
    expect(isShortcut('F6')).toBe(true)
    expect(isShortcut('Shift+G')).toBe(false)
    expect(isShortcut('G')).toBe(false)
  })

  it('overrides the text editor’s own keys only where they changed', () => {
    const ctrlB = press('b', { ctrlKey: true, code: 'KeyB' })
    expect(textKeyAction(ctrlB)).toBe(null)
    setShortcut('bold', 'Mod+Alt+B')
    expect(textKeyAction(press('b', { ctrlKey: true, altKey: true, code: 'KeyB' }))).toBe('bold')
    // TipTap's Mod-b no longer bolds
    expect(textKeyAction(ctrlB)).toBe('block')
    // unless another command has it now
    setShortcut('italic', 'Mod+B')
    expect(textKeyAction(ctrlB)).toBe('italic')
    // Italic's old Mod+I is no one's now
    expect(textKeyAction(press('i', { ctrlKey: true, code: 'KeyI' }))).toBe('block')
    // A slide command's keys do nothing while typing
    setShortcut('newSlide', 'Mod+I')
    expect(textKeyAction(press('i', { ctrlKey: true, code: 'KeyI' }))).toBe('block')
  })
})
