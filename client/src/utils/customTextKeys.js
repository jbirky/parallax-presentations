// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The text editor's keys as the person set them (utils/shortcuts.js). TipTap
// binds its own (Mod-b and so on) when the editor is made; this runs first, on
// every key press, so changed keys work at once: a command's keys now run it,
// and a text command's old keys no longer do it (the toolbar still sees them,
// as for a link).

import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { SHORTCUTS, DEFAULT_SHORTCUTS, matchesShortcut } from './shortcuts'

// The text commands, as TipTap chains. Link is the toolbar's (it asks for
// the address), so it's left to the toolbar.
export const TEXT_COMMANDS = {
  undo: c => c.undo(),
  redo: c => c.redo(),
  bold: c => c.toggleBold(),
  italic: c => c.toggleItalic(),
  underline: c => c.toggleUnderline(),
  strike: c => c.toggleStrike(),
  code: c => c.toggleCode(),
  highlight: c => c.toggleHighlight(),
  alignLeft: c => c.setTextAlign('left'),
  alignCenter: c => c.setTextAlign('center'),
  alignRight: c => c.setTextAlign('right'),
  bulletList: c => c.toggleBulletList(),
  orderedList: c => c.toggleOrderedList(),
  heading1: c => c.toggleHeading({ level: 1 }),
  heading2: c => c.toggleHeading({ level: 2 }),
  heading3: c => c.toggleHeading({ level: 3 }),
  paragraph: c => c.setParagraph(),
  quote: c => c.toggleBlockquote(),
  codeBlock: c => c.toggleCodeBlock(),
}

// What a key press in the text editor does: the text command it's for now,
// 'block' for a default that's no longer any command's, or null to leave it
// to TipTap. Nothing changed, nothing happens here.
export function textKeyAction(e) {
  for (const id of Object.keys(TEXT_COMMANDS)) {
    if (SHORTCUTS[id] !== DEFAULT_SHORTCUTS[id] && matchesShortcut(e, SHORTCUTS[id])) return id
  }
  // A text command's old keys: no one's, or a slide command's or the link's
  // now, so not TipTap's
  for (const id of Object.keys(TEXT_COMMANDS)) {
    const def = DEFAULT_SHORTCUTS[id]
    if (SHORTCUTS[id] !== def && matchesShortcut(e, def)) return 'block'
  }
  return null
}

export const CustomTextKeys = Extension.create({
  name: 'customTextKeys',
  // Before TipTap's own keymaps (100)
  priority: 1000,
  addProseMirrorPlugins() {
    const editor = this.editor
    return [new Plugin({
      key: new PluginKey('customTextKeys'),
      props: {
        handleKeyDown: (_view, e) => {
          const action = textKeyAction(e)
          if (!action) return false
          if (action !== 'block') TEXT_COMMANDS[action](editor.chain().focus()).run()
          return true
        },
      },
    })]
  },
})
