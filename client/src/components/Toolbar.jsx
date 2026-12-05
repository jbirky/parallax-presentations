// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The toolbar: one row of the basics, as in Google Slides. Undo and Redo, New
// slide, then Text box, Image, Shape, Table, Insert (everything else, in
// groups), Charts and Diagrams (Parallax's own elements), then what the selection
// offers (Crop, Edit, Align) and the slide's Background. While a text box is
// selected or being edited, its formatting tools take the place of the
// insert tools.

import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { slideHref, slideIdFromHref, slideLabel } from '../utils/clickActions'
import { keyLabel, withShortcut, SHORTCUTS, matchesShortcut, useShortcuts } from '../utils/shortcuts'
import BackgroundEditor, { BackgroundSwatch } from './BackgroundEditor'
import {
  Undo2, Redo2,
  Pencil,
  Bold, Italic, Underline, Strikethrough,
  AlignLeft, AlignCenter, AlignRight,
  List, ListOrdered,
  Code, FileCode, Quote,
  Link, Unlink,
  Image,
  Type,
  RemoveFormatting,
  Upload,
  Shapes,
  Table2,
  Highlighter,
  Group,
  Ungroup,
  HelpCircle,
  BookOpen,
  Check,
  Plus,
  ChevronDown,
  ChevronRight,
  Search,
  Crop,
  ImageUp,
  FlaskConical, ChartSpline,
  LayoutGrid,
  AlignHorizontalSpaceAround,
  Palette,
} from 'lucide-react'
import { SHAPES } from '../utils/shapeUtils'
import { tActive, useT, useI18n, lowerName } from '../i18n'

const DOCS_BASE = '/#docs/tutorials/'
const DocsLink = ({ page, onClose }) => {
  const t = useT()
  return (<>
    <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }} />
    <a href={`${DOCS_BASE}${page}`} target="_blank" rel="noopener noreferrer" onClick={() => onClose?.()} className="tool-menu-docs">
      <HelpCircle size={12} /> {t('toolbar.main.howToUse')}
    </a>
  </>)
}

// What's selected, by its kind (utils/elementDocs.js selectionInfo), as a
// button to the docs for it, in a new tab; several kinds, just how many
export function SelectionKind({ info }) {
  const t = useT()
  const { locale } = useI18n()
  if (!info) return null
  const Icon = info.icon
  // Outside English, the kind's name from the inspector's catalog (a plugin's
  // own label stays), and several as "N elements selected"
  if (locale !== 'en' && info.type) {
    const key = info.name === '3D graph' ? 'properties.element.graph3d' : `properties.element.${info.type}`
    const name = t(key) === key ? info.name : t(key)
    info = { ...info, name, label: info.count > 1 ? t('properties.multi.selected', { count: info.count }) : name }
  }
  else if (locale !== 'en') info = { ...info, label: t('properties.multi.selected', { count: info.count }) }
  const body = <>{Icon && <Icon size={14} />} <span className="tl-text">{info.label}</span></>
  if (!info.href) return <span className="toolbar-selection-kind" title={info.label}>{body}</span>
  const href = info.href.startsWith('#') ? `/${info.href}` : info.href
  const what = t('toolbar.main.howToUseKind', { kind: info.count > 1 && locale === 'en' ? info.label.replace(/^\d+ /, '') : info.name })
  return (
    <a className="btn-icon toolbar-labeled toolbar-selection-kind" href={href} target="_blank" rel="noopener noreferrer"
      title={t('toolbar.main.docsNewTab', { what })} aria-label={t('toolbar.main.docsLabel', { label: info.label, what: lowerName(what) })}>
      {body}<BookOpen size={12} className="toolbar-selection-docs" />
    </a>
  )
}

// The font weights' names are toolbar.format.weights.<weight>
const WEIGHTS = ['100', '200', '300', '400', '500', '600', '700', '800', '900']

const COLOR_PALETTE = [
  '#ffffff','#e2e8f0','#94a3b8','#64748b','#334155','#1e293b','#0f172a','#000000',
  '#fca5a5','#f87171','#ef4444','#dc2626','#fcd34d','#fbbf24','#f59e0b','#d97706',
  '#86efac','#4ade80','#22c55e','#16a34a','#6ee7b7','#34d399','#10b981','#059669',
  '#93c5fd','#60a5fa','#3b82f6','#2563eb','#a5b4fc','#818cf8','#6366f1','#4f46e5',
  '#d8b4fe','#c084fc','#a855f7','#7c3aed','#f5d0fe','#f0abfc','#e879f9','#d946ef',
]

const ICON_NAMES = ['Star','Heart','Check','X','AlertTriangle','Info','ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Zap','Target','Award','BookOpen','Briefcase','Calendar','Camera','Cloud','Coffee','Cpu','Database','Eye','Flag','Globe','Home','Key','Layers','Lock','Mail','Map','MessageCircle','Monitor','Moon','Music','Phone','Play','Search','Settings','Shield','Sun','ThumbsUp','ThumbsDown','Trash2','TrendingUp','TrendingDown','User','Users','Wifi','Wrench','Lightbulb','Rocket','Clock','Gift','Link','Clipboard','FileText','Folder','Image','PieChart','BarChart3']


// [type, label]: the label is read in the language showing
// (toolbar.align.<type>), as the menu bar's Arrange menu uses these too
export const ALIGN_COMMANDS = ['left', 'center-h', 'right', 'top', 'center-v', 'bottom', 'distribute-h', 'distribute-v']
  .map(type => Object.defineProperty([type], 1, { enumerable: true, get: () => tActive(`toolbar.align.${type}`) }))

// A toolbar button with a dropdown under it
function ToolMenu({ id, open, onToggle, onClose, icon, label, title, width, align = 'left', minor = false, children }) {
  return (
    <div style={{ position: 'relative' }}>
      <button className={`btn-icon toolbar-labeled ${open ? 'active' : ''}`} title={title || label} aria-label={label}
        aria-haspopup="true" aria-expanded={open} onClick={() => onToggle(id)}>
        {icon} <span className={`tl-text ${minor ? 'tl-minor' : ''}`}>{label}</span> <ChevronDown size={11} style={{ opacity: 0.6 }} aria-hidden="true" />
      </button>
      {open && (<>
        <div style={{ position: 'fixed', inset: 0, zIndex: 999 }} onClick={onClose} />
        <div className="tool-menu" data-menu={id} onMouseDown={e => e.stopPropagation()}
          style={{ [align]: 0, ...(width ? { width } : {}) }}>
          {children}
        </div>
      </>)}
    </div>
  )
}

// A rows-by-columns grid: point at the size, click to insert
export function TablePicker({ onPick, rows = 8, cols = 10 }) {
  const [size, setSize] = useState([3, 3])
  const t = useT()
  const [r, c] = size
  return (
    <div>
      <div role="grid" aria-label={t('toolbar.table.size')} tabIndex={0} autoFocus
        onKeyDown={e => {
          const moves = { ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] }
          if (moves[e.key]) {
            e.preventDefault()
            setSize(([a, b]) => [Math.max(1, Math.min(rows, a + moves[e.key][0])), Math.max(1, Math.min(cols, b + moves[e.key][1]))])
          } else if (e.key === 'Enter') { e.preventDefault(); onPick(r, c) }
        }}
        style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 16px)`, gap: 3, outline: 'none' }}>
        {Array.from({ length: rows * cols }, (_, i) => {
          const row = Math.floor(i / cols) + 1
          const col = (i % cols) + 1
          const on = row <= r && col <= c
          return (
            <button key={i} type="button" aria-label={`${row} × ${col}`}
              onMouseEnter={() => setSize([row, col])} onClick={() => onPick(row, col)}
              style={{ width: 16, height: 16, padding: 0, borderRadius: 2, cursor: 'pointer',
                border: `1px solid ${on ? 'var(--accent)' : 'var(--border)'}`, background: on ? 'var(--accent-wash)' : 'var(--bg-hover)' }} />
          )
        })}
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 8, textAlign: 'center' }} aria-live="polite">
        {t('toolbar.table.rows', { count: r })} × {t('toolbar.table.columns', { count: c })}
      </div>
    </div>
  )
}

// What can be added, in groups under headings, with a search field when
// asked: [{ heading, docs, items: [{ label, icon, title, keywords, action, items }] }]
export function InsertList({ groups, onClose, searchable = false }) {
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(null)
  const t = useT()
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const matches = (item, heading) => words.every(w => `${heading || ''} ${item.label} ${item.keywords || ''}`.toLowerCase().includes(w))
  const shown = groups.filter(Boolean).map(group => ({
    ...group,
    items: group.items.filter(Boolean).flatMap(item => {
      if (!words.length || matches(item, group.heading)) return [item]
      const sub = (item.items || []).filter(s => matches(s, `${group.heading} ${item.label}`))
      return sub.length ? [{ ...item, items: sub }] : []
    }),
  })).filter(group => group.items.length)
  const run = item => { onClose(); item.action() }
  const first = shown[0]?.items[0]

  return (
    <div className="insert-list">
      {searchable && (
        <div className="insert-search">
          <Search size={13} aria-hidden="true" />
          <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder={t('common.search')} aria-label={t('toolbar.main.searchInsert')}
            onKeyDown={e => { if (e.key === 'Enter' && first) { e.preventDefault(); first.items ? setExpanded(first.label) : run(first) } }} />
        </div>
      )}
      {shown.map((group, g) => (
        <div key={group.heading || g} role="group" aria-label={group.heading}>
          {group.heading && (
            <div className="insert-heading">
              <span>{group.heading}</span>
              {group.docs && (
                <a href={`${DOCS_BASE}${group.docs}`} target="_blank" rel="noopener noreferrer" onClick={onClose} title={t('toolbar.main.howToUseHeading', { heading: group.heading })} aria-label={t('toolbar.main.howToUseHeading', { heading: group.heading })}>
                  <HelpCircle size={11} />
                </a>
              )}
            </div>
          )}
          {group.items.map(item => {
            const open = item.items && (expanded === item.label || words.length > 0)
            return (
              <div key={item.label}>
                <button type="button" className="insert-item" title={item.title} disabled={item.disabled}
                  aria-expanded={item.items ? !!open : undefined}
                  onClick={() => (item.items ? setExpanded(open ? null : item.label) : run(item))}>
                  <span className="insert-icon" aria-hidden="true">{item.icon}</span>
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {item.items && <ChevronRight size={12} style={{ opacity: 0.6, transform: open ? 'rotate(90deg)' : undefined }} aria-hidden="true" />}
                </button>
                {open && item.items.map(sub => (
                  <button key={sub.label} type="button" className="insert-item insert-sub" title={sub.title} onClick={() => run(sub)}>
                    <span className="insert-icon" aria-hidden="true">{sub.icon}</span>
                    <span style={{ flex: 1 }}>{sub.label}</span>
                  </button>
                ))}
              </div>
            )
          })}
          {!group.heading && group.docs && <DocsLink page={group.docs} onClose={onClose} />}
        </div>
      ))}
      {searchable && !shown.length && <div style={{ padding: '8px 12px', fontSize: 12, color: 'var(--text-muted)' }}>{t('toolbar.main.nothingMatches', { query: query.trim() })}</div>}
    </div>
  )
}

export default function Toolbar({
  editor, editingElementId, wholeBox = false,
  onUndo, onRedo, canUndo, canRedo,
  onNewSlide, onNewSlideFromLayout,
  onAddText, onAddImage, onUploadImage, onAddShape, onAddIcon, onAddCallout, onAddTable,
  insertGroups = [], chartItems = [], scienceItems = [],
  selection = null, selectionKind = null, onSelectionCommand, onAlignElements,
  slide, slides = [], onUpdateSlide,
  drawTool, onSetDrawTool,
  customFonts = [], onManageFonts,
  request = null,
  theme = 'black', themeColors = null, onTheme, themesOpen = false,
}) {
  // Its tooltips show the keys as the person set them
  useShortcuts()
  const t = useT()
  // The insert tools' dropdown that's open: 'image', 'shape', 'table',
  // 'insert', 'science', 'align' or 'background'
  const [openMenu, setOpenMenu] = useState(null)
  const toggleMenu = id => setOpenMenu(m => (m === id ? null : id))
  const closeMenu = () => { setOpenMenu(null); setIconSearch('') }
  const [showTableMenu, setShowTableMenu] = useState(false)
  const [showColorPalette, setShowColorPalette] = useState(false)
  const [showHighlightPalette, setShowHighlightPalette] = useState(false)
  const [iconSearch, setIconSearch] = useState('')
  const [linkModal, setLinkModal] = useState(null)
  const linkInputRef = useRef(null)
  const [showMoreFormat, setShowMoreFormat] = useState(false)
  const moreFormatRef = useRef(null)

  // While text is being edited, its formatting tools take the place of the
  // insert tools. The toolbar keeps at least the height it had before, so the
  // slide below doesn't move when editing starts or ends
  const toolbarRef = useRef(null)
  const [insertHeight, setInsertHeight] = useState(0)
  const editing = !!editor
  useLayoutEffect(() => {
    const el = toolbarRef.current
    if (!el || editing) return
    const measure = () => setInsertHeight(el.getBoundingClientRect().height)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [editing])

  // A toolbar too narrow for one row drops its buttons' words: first the
  // minor ones' (level 1), then all (level 2). The level is worked out
  // before each paint from the row's natural widths, measured unwrapped
  const [compact, setCompact] = useState(0)
  const levelRef = useRef(0)
  const measureCompact = useRef(() => {})
  measureCompact.current = () => {
    const el = toolbarRef.current
    if (!el?.clientWidth) return
    // Widths to the fraction of a pixel (scrollWidth and clientWidth are
    // rounded, and a row that rounds to just fit still wraps): the room
    // inside the borders, and how far the row reaches unwrapped, to its
    // last button's right edge and the padding after it
    const box = el.getBoundingClientRect()
    const style = getComputedStyle(el)
    const width = box.width - (parseFloat(style.borderLeftWidth) || 0) - (parseFloat(style.borderRightWidth) || 0)
    const reach = () => {
      let right = 0
      for (const child of el.children) {
        const r = child.getBoundingClientRect()
        if (r.width) right = Math.max(right, r.right)
      }
      return right ? right - box.left - (parseFloat(style.borderLeftWidth) || 0) + (parseFloat(style.paddingRight) || 0) : el.scrollWidth
    }
    const classes = el.classList
    const had = [...classes].filter(c => c.startsWith('toolbar-compact'))
    const wrap = el.style.flexWrap
    had.forEach(c => classes.remove(c))
    // Unwrapped and unshrunk: a flex item would otherwise shrink to fit (a
    // label breaking onto two lines), and the row seem to fit when it wraps
    el.style.flexWrap = 'nowrap'
    classes.add('toolbar-measuring')
    const natural = reach()
    classes.add('toolbar-compact', 'toolbar-compact-1')
    const minorHidden = reach()
    classes.remove('toolbar-compact', 'toolbar-compact-1', 'toolbar-measuring')
    el.style.flexWrap = wrap
    had.forEach(c => classes.add(c))
    const level = natural <= width ? 0 : minorHidden <= width ? 1 : 2
    if (level !== levelRef.current) { levelRef.current = level; setCompact(level) }
  }
  useLayoutEffect(() => measureCompact.current())
  useEffect(() => {
    const el = toolbarRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => measureCompact.current())
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // The formatting row: alignment, lists, link, math, table, headings and
  // clear formatting take what room is left, in that order; the groups that
  // don't fit are hidden and offered under More
  const zoneRef = useRef(null)
  const [hiddenGroups, setHiddenGroups] = useState([])
  const inLink = !!editor?.isActive?.('link')
  useLayoutEffect(() => {
    const zone = zoneRef.current
    if (!zone) { setHiddenGroups(h => (h.length ? [] : h)); return }
    const measure = () => {
      // Wrapped to a second line, or (the first, which never wraps) too wide
      const hidden = [...zone.children].filter(g => g.offsetTop > 2 || g.offsetLeft + g.offsetWidth > zone.clientWidth + 1).map(g => g.dataset.group)
      setHiddenGroups(prev => (prev.join() === hidden.join() ? prev : hidden))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(zone)
    return () => observer.disconnect()
  }, [editing, wholeBox, inLink])

  useEffect(() => {
    if (!showMoreFormat) return
    const close = e => { if (!moreFormatRef.current?.contains(e.target)) setShowMoreFormat(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [showMoreFormat])
  useEffect(() => { if (!editing) setShowMoreFormat(false) }, [editing])
  useEffect(() => { if (editing || drawTool) setOpenMenu(null) }, [editing, drawTool])
  // Undo while editing text undoes the typing; for a selected box (a whole-box
  // stand-in), it's the presentation's
  const textUndo = editing && !wholeBox

  // A menu asking for one of the dropdowns: Slide › Background…, Insert › Table…
  useEffect(() => { if (request?.name) setOpenMenu(request.name) }, [request?.n]) // eslint-disable-line react-hooks/exhaustive-deps

  // Escape closes the dropdown, and nothing else
  useEffect(() => {
    if (!openMenu) return
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeMenu() } }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [openMenu])

  useEffect(() => {
    if (!showColorPalette) return
    const close = () => setShowColorPalette(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [showColorPalette])

  useEffect(() => {
    if (!showHighlightPalette) return
    const close = () => setShowHighlightPalette(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [showHighlightPalette])

  function handleLink() {
    if (!editor) return
    const previousUrl = editor.getAttributes('link').href || ''
    const linkedSlide = slideIdFromHref(previousUrl)
    setLinkModal({
      mode: linkedSlide ? 'slide' : 'web',
      url: linkedSlide ? 'https://' : previousUrl || 'https://',
      slideId: linkedSlide || slides.find(s => s.id && s.id !== slide?.id)?.id || '',
      isEdit: !!previousUrl,
    })
    if (!linkedSlide) setTimeout(() => linkInputRef.current?.select(), 50)
  }

  function submitLink() {
    if (!editor || !linkModal) return
    // A slide link opens in the same page, and follows the slide wherever it moves
    if (linkModal.mode === 'slide') {
      if (linkModal.slideId) editor.chain().focus().extendMarkRange('link').setLink({ href: slideHref(linkModal.slideId), target: null }).run()
      setLinkModal(null)
      return
    }
    const url = linkModal.url.trim()
    if (url === '' || url === 'https://') {
      editor.chain().focus().unsetLink().run()
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
    }
    setLinkModal(null)
  }

  useEffect(() => {
    if (!editor || !editingElementId) return
    const onKey = (e) => {
      if (matchesShortcut(e, SHORTCUTS.link)) {
        e.preventDefault()
        handleLink()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [editor, editingElementId])

  function handleImage() {
    if (!editor) return
    const url = window.prompt(t('toolbar.format.imageUrlPrompt'))
    if (url) {
      editor.chain().focus().setImage({ src: url }).run()
    }
  }

  function handleClearFormatting() {
    if (!editor) return
    editor.chain().focus().clearNodes().unsetAllMarks().run()
  }

  const currentColor = editor ? (editor.getAttributes('textStyle').color || '#ffffff') : '#ffffff'
  // Falls back to the first preset so the custom picker opens on a usable
  // highlight rather than white when nothing is highlighted yet.
  const currentHighlight = editor ? (editor.getAttributes('highlight').color || '#fef08a') : '#fef08a'

  // The formatting groups as More's items, when they don't fit in the row
  const chain = () => editor.chain().focus()
  const overflowItems = editor ? {
    align: [
      { keys: SHORTCUTS.alignLeft, label: t('toolbar.format.alignLeft'), icon: <AlignLeft size={14} />, on: editor.isActive({ textAlign: 'left' }), run: () => chain().setTextAlign('left').run() },
      { keys: SHORTCUTS.alignCenter, label: t('toolbar.format.alignCenter'), icon: <AlignCenter size={14} />, on: editor.isActive({ textAlign: 'center' }), run: () => chain().setTextAlign('center').run() },
      { keys: SHORTCUTS.alignRight, label: t('toolbar.format.alignRight'), icon: <AlignRight size={14} />, on: editor.isActive({ textAlign: 'right' }), run: () => chain().setTextAlign('right').run() },
    ],
    lists: [
      { keys: SHORTCUTS.bulletList, label: t('toolbar.format.bulletList'), icon: <List size={14} />, on: editor.isActive('bulletList'), run: () => chain().toggleBulletList().run() },
      { keys: SHORTCUTS.orderedList, label: t('toolbar.format.orderedList'), icon: <ListOrdered size={14} />, on: editor.isActive('orderedList'), run: () => chain().toggleOrderedList().run() },
    ],
    link: [
      { keys: SHORTCUTS.link, label: t('toolbar.format.linkMenu'), icon: <Link size={14} />, on: inLink, run: handleLink },
      inLink && { label: t('toolbar.format.removeLink'), icon: <Unlink size={14} />, run: () => chain().unsetLink().run() },
    ].filter(Boolean),
    math: [
      { label: t('toolbar.format.inlineMathMenu'), icon: <span style={{ fontFamily: 'serif', fontWeight: 700, width: 14, textAlign: 'center' }}>∑</span>, run: () => { const latex = window.prompt(t('toolbar.format.latexInline'), 'E = mc^2'); if (latex) chain().insertMath(latex, false).run() } },
      { label: t('toolbar.format.displayMathMenu'), icon: <span style={{ fontFamily: 'serif', fontWeight: 700, width: 14, textAlign: 'center' }}>∫</span>, run: () => { const latex = window.prompt(t('toolbar.format.latexDisplay'), '\\int_0^\\infty e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}'); if (latex) chain().insertMath(latex, true).run() } },
    ],
    table: [
      { label: t('toolbar.format.insertTableMenu'), icon: <Table2 size={14} />, run: () => { const r = parseInt(window.prompt(t('toolbar.format.rowsPrompt'), '3') || '3'); const c = parseInt(window.prompt(t('toolbar.format.colsPrompt'), '3') || '3'); if (r && c) chain().insertTable({ rows: r, cols: c, withHeaderRow: true }).run() } },
      ...(editor.isActive('table') ? [
        ['addRowBefore', c => c.addRowBefore()], ['addRowAfter', c => c.addRowAfter()], ['deleteRow', c => c.deleteRow()],
        ['addColumnBefore', c => c.addColumnBefore()], ['addColumnAfter', c => c.addColumnAfter()], ['deleteColumn', c => c.deleteColumn()],
        ['deleteTable', c => c.deleteTable()],
      ].map(([key, op]) => ({ label: t(`toolbar.format.table.${key}`), icon: <span style={{ width: 14 }} />, run: () => op(chain()).run() })) : []),
    ],
    headings: [
      { keys: SHORTCUTS.heading1, label: t('toolbar.format.heading1'), icon: <span style={{ fontSize: 11, fontWeight: 700, width: 14 }}>H1</span>, on: editor.isActive('heading', { level: 1 }), run: () => chain().toggleHeading({ level: 1 }).run() },
      { keys: SHORTCUTS.heading2, label: t('toolbar.format.heading2'), icon: <span style={{ fontSize: 11, fontWeight: 700, width: 14 }}>H2</span>, on: editor.isActive('heading', { level: 2 }), run: () => chain().toggleHeading({ level: 2 }).run() },
      { keys: SHORTCUTS.heading3, label: t('toolbar.format.heading3'), icon: <span style={{ fontSize: 11, fontWeight: 700, width: 14 }}>H3</span>, on: editor.isActive('heading', { level: 3 }), run: () => chain().toggleHeading({ level: 3 }).run() },
      { keys: SHORTCUTS.paragraph, label: t('toolbar.format.normalText'), icon: <Type size={14} />, on: editor.isActive('paragraph') && !editor.isActive('heading'), run: () => chain().setParagraph().run() },
    ],
    clear: [{ label: t('toolbar.format.clearFormatting'), icon: <RemoveFormatting size={14} />, run: handleClearFormatting }],
  } : {}

  const menuProps = { onToggle: toggleMenu, onClose: closeMenu }
  const pickFromMenu = action => () => { closeMenu(); action() }

  return (
    <div className={`toolbar ${compact ? `toolbar-compact toolbar-compact-${compact}` : ''}`} ref={toolbarRef}
      style={editing && insertHeight ? { minHeight: insertHeight, boxSizing: 'border-box' } : undefined}>
      {/* Undo / Redo: the presentation's, or while editing text, the text's,
          as Ctrl+Z does */}
      <button className="btn-icon" title={withShortcut(t('common.undo'), SHORTCUTS.undo)}
        onClick={textUndo ? () => editor.chain().focus().undo().run() : onUndo}
        disabled={textUndo ? !editor.can().undo() : !canUndo}>
        <Undo2 size={14} />
      </button>
      <button className="btn-icon" title={withShortcut(t('common.redo'), SHORTCUTS.redo)}
        onClick={textUndo ? () => editor.chain().focus().redo().run() : onRedo}
        disabled={textUndo ? !editor.can().redo() : !canRedo}>
        <Redo2 size={14} />
      </button>
      {/* New slide: after this one, in the layout that follows; ▾ picks the layout */}
      {onNewSlide && (
        <div className="split-button">
          <button className="btn-icon toolbar-labeled" title={withShortcut(t('toolbar.main.newSlide'), SHORTCUTS.newSlide)} aria-label={t('toolbar.main.newSlide')} onClick={onNewSlide}>
            <Plus size={14} />{!editing && <span className="tl-text">{t('toolbar.main.newSlide')}</span>}
          </button>
          {onNewSlideFromLayout && (
            <button className="btn-icon split-arrow" title={t('toolbar.main.newSlideFromLayout')} aria-label={t('toolbar.main.newSlideFromLayout')} onClick={onNewSlideFromLayout}>
              <ChevronDown size={11} />
            </button>
          )}
        </div>
      )}
      <span className="toolbar-divider" />

      {/* The insert tools, out of the way while text is being edited or drawn */}
      {!editor && !drawTool && (<>
        <button className="btn-icon toolbar-labeled" title={t('toolbar.main.textBox')} aria-label={t('toolbar.main.textBox')} onClick={onAddText}>
          <Type size={14} /> <span className="tl-text">{t('toolbar.main.textBox')}</span>
        </button>

        <ToolMenu id="image" minor open={openMenu === 'image'} {...menuProps} icon={<Image size={14} />} label={t('common.image')}>
          <button className="tool-menu-item" onClick={pickFromMenu(onUploadImage)}><Upload size={14} /> {t('toolbar.main.uploadImage')}</button>
          <button className="tool-menu-item" onClick={pickFromMenu(onAddImage)}><Link size={14} /> {t('toolbar.main.imageFromUrl')}</button>
          <DocsLink page="images" onClose={closeMenu} />
        </ToolMenu>

        <ToolMenu id="shape" minor open={openMenu === 'shape'} {...menuProps} icon={<Shapes size={14} />} label={t('toolbar.main.shape')} width={260}>
          <div style={{ padding: '4px 6px' }}>
            <div className="tool-menu-heading">{t('toolbar.main.shapes')}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, marginBottom: 8 }}>
              {SHAPES.map(s => (
                <button key={s.id} title={s.name} aria-label={s.name} className="shape-choice" onClick={pickFromMenu(() => onAddShape(s.id))}>
                  <span>{s.icon}</span><span style={{ fontSize: 9, color: 'var(--text-muted)' }}>{s.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>
            {onAddCallout && (
              <button className="tool-menu-item" style={{ padding: '6px 4px' }} onClick={pickFromMenu(onAddCallout)}>
                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 16, height: 16, borderRadius: '50%', background: '#ef4444', color: 'white', fontSize: 10, fontWeight: 700, lineHeight: 1 }}>1</span> {t('toolbar.main.callout')}
              </button>
            )}
            {onAddIcon && (<>
              <div style={{ height: 1, background: 'var(--border)', margin: '6px 0' }} />
              <div className="tool-menu-heading">{t('toolbar.main.icons')}</div>
              <input type="text" placeholder={t('toolbar.main.searchIconsPlaceholder')} aria-label={t('toolbar.main.searchIcons')} value={iconSearch} onChange={e => setIconSearch(e.target.value)} style={{ width: '100%', padding: '5px 8px', background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)', borderRadius: 4, fontSize: 12, marginBottom: 6, boxSizing: 'border-box' }} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 3, maxHeight: 140, overflow: 'auto' }}>
                {ICON_NAMES.filter(name => !iconSearch || name.toLowerCase().includes(iconSearch.toLowerCase())).map(name => (
                  <button key={name} title={name} style={{ padding: 6, background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', fontSize: 10, color: 'var(--text-primary)', textAlign: 'center' }} onClick={pickFromMenu(() => onAddIcon(name))}>{name.slice(0, 3)}</button>
                ))}
              </div>
            </>)}
          </div>
          <DocsLink page="shapes-drawing" onClose={closeMenu} />
        </ToolMenu>

        {onAddTable && (
          <ToolMenu id="table" minor open={openMenu === 'table'} {...menuProps} icon={<Table2 size={14} />} label={t('toolbar.main.table')} title={t('toolbar.main.tableTitle')}>
            <div style={{ padding: 8 }}>
              <TablePicker onPick={(r, c) => { closeMenu(); onAddTable(r, c) }} />
            </div>
            <DocsLink page="tables" onClose={closeMenu} />
          </ToolMenu>
        )}

        {insertGroups.length > 0 && (
          <ToolMenu id="insert" open={openMenu === 'insert'} {...menuProps} icon={<LayoutGrid size={14} />} label={t('common.insert')} title={t('toolbar.main.insertTitle')} width={250}>
            <InsertList groups={insertGroups} onClose={closeMenu} searchable />
          </ToolMenu>
        )}

        {chartItems.length > 0 && (
          <ToolMenu id="charts" open={openMenu === 'charts'} {...menuProps} icon={<ChartSpline size={14} />} label={t('toolbar.main.charts')} title={t('toolbar.main.chartsTitle')} width={230}>
            <InsertList groups={[{ items: chartItems, docs: 'graphs' }]} onClose={closeMenu} />
          </ToolMenu>
        )}

        {scienceItems.length > 0 && (
          <ToolMenu id="science" open={openMenu === 'science'} {...menuProps} icon={<FlaskConical size={14} />} label={t('toolbar.main.diagrams')} title={t('toolbar.main.diagramsTitle')} width={230}>
            <InsertList groups={[{ items: scienceItems, docs: 'diagrams' }]} onClose={closeMenu} />
          </ToolMenu>
        )}

        {/* What the selection offers: an image's Crop and Replace, a
            diagram's Edit, and for several elements, Align and Group */}
        {selection && (selection.image || selection.editLabel || selection.count >= 2 || selection.canUngroup) && (<>
          <span className="toolbar-divider" />
          {selection.image && (<>
            <button className="btn-icon toolbar-labeled" title={t('toolbar.main.cropTitle')} aria-label={t('toolbar.main.crop')} onClick={() => onSelectionCommand?.('crop')}><Crop size={14} /> <span className="tl-text tl-minor">{t('toolbar.main.crop')}</span></button>
            <button className="btn-icon toolbar-labeled" title={t('toolbar.main.replaceImageTitle')} aria-label={t('toolbar.main.replaceImage')} onClick={() => onSelectionCommand?.('replace-image')}><ImageUp size={14} /> <span className="tl-text tl-minor">{t('toolbar.main.replace')}</span></button>
          </>)}
          {selection.editLabel && (
            <button className="btn-icon toolbar-labeled" title={selection.editLabel} aria-label={selection.editLabel} onClick={() => onSelectionCommand?.('edit')}><Pencil size={14} /> <span className="tl-text tl-minor">{t('common.edit')}</span></button>
          )}
          {selection.count >= 2 && onAlignElements && (
            <ToolMenu id="align" minor open={openMenu === 'align'} {...menuProps} icon={<AlignHorizontalSpaceAround size={14} />} label={t('toolbar.main.align')} title={t('toolbar.main.alignTitle', { count: selection.count })}>
              {ALIGN_COMMANDS.map(([type, label]) => (
                <button key={type} className="tool-menu-item" onClick={pickFromMenu(() => onAlignElements(type))}>{label}</button>
              ))}
            </ToolMenu>
          )}
          {selection.count >= 2 && (
            <button className="btn-icon" title={withShortcut(t('toolbar.main.group'), SHORTCUTS.group)} aria-label={t('toolbar.main.group')} onClick={() => onSelectionCommand?.('group')}><Group size={14} /></button>
          )}
          {selection.canUngroup && (
            <button className="btn-icon" title={withShortcut(t('toolbar.main.ungroup'), SHORTCUTS.ungroup)} aria-label={t('toolbar.main.ungroup')} onClick={() => onSelectionCommand?.('ungroup')}><Ungroup size={14} /></button>
          )}
        </>)}

        <span className="toolbar-divider" />
        {/* The deck's theme, in a panel beside the slide */}
        {onTheme && (
          <button className={`btn-icon toolbar-labeled ${themesOpen ? 'active' : ''}`} title={t('toolbar.main.themeTitle')} aria-label={t('toolbar.main.theme')} aria-pressed={themesOpen} onClick={onTheme}>
            <Palette size={14} /> <span className="tl-text tl-minor">{t('toolbar.main.theme')}</span>
          </button>
        )}
        {/* The slide's background */}
        {slide && onUpdateSlide && (
          <ToolMenu id="background" minor open={openMenu === 'background'} {...menuProps} icon={<BackgroundSwatch background={slide.background} theme={theme} colors={themeColors} />} label={t('toolbar.main.background')} title={t('toolbar.main.backgroundTitle')} width={260}>
            <div style={{ padding: 8 }}>
              <BackgroundEditor slide={slide} onUpdateSlide={onUpdateSlide} theme={theme} colors={themeColors} />
            </div>
          </ToolMenu>
        )}

        {/* Hint when nothing is selected or being edited */}
        {!selection?.count && (
          <span className="toolbar-hint"><span>{t('toolbar.main.hint')}</span></span>
        )}
        {/* What's selected, as a button to its docs, at the right end */}
        {selectionKind && <span className="toolbar-end"><SelectionKind info={selectionKind} /></span>}
      </>)}

      {/* Drawing: the pen, in place of the insert tools */}
      {!editor && drawTool && (<>
        <span style={{ fontSize: 12, color: 'var(--text-secondary)', padding: '0 6px', display: 'flex', alignItems: 'center', gap: 4 }}><Pencil size={14} /> {t('toolbar.draw.drawing')}</span>
        <input type="color"
          title={t('toolbar.draw.strokeColor')}
          aria-label={t('toolbar.draw.strokeColor')}
          value={drawTool.color || '#ffffff'}
          onChange={e => onSetDrawTool({ ...drawTool, color: e.target.value })}
          style={{ width: 28, height: 28, padding: 2, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer' }}
        />
        <select
          title={t('toolbar.draw.strokeWidth')}
          value={drawTool.strokeWidth || 3}
          onChange={e => onSetDrawTool({ ...drawTool, strokeWidth: Number(e.target.value) })}
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '2px 4px', borderRadius: 4, fontSize: 12, width: 52 }}
        >
          {[1, 2, 3, 4, 6, 8, 12, 18].map(w => <option key={w} value={w}>{w}px</option>)}
        </select>
        <select
          title={t('common.opacity')}
          value={drawTool.opacity ?? 1}
          onChange={e => onSetDrawTool({ ...drawTool, opacity: Number(e.target.value) })}
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '2px 4px', borderRadius: 4, fontSize: 12, width: 60 }}
        >
          {[1, 0.75, 0.5, 0.25].map(o => <option key={o} value={o}>{Math.round(o * 100)}%</option>)}
        </select>
        <button
          className={`btn-icon ${drawTool.smooth ? 'active' : ''}`}
          title={drawTool.smooth ? t('toolbar.draw.smoothOn') : t('toolbar.draw.smoothOff')}
          onClick={() => onSetDrawTool({ ...drawTool, smooth: !drawTool.smooth })}
          style={{ width: 'auto', padding: '0 6px', fontSize: 11 }}
        >
          ~
        </button>
        <button className="btn btn-primary" title={t('toolbar.draw.stop', { keys: 'Esc' })} onClick={() => onSetDrawTool(null)} style={{ padding: '3px 10px', fontSize: 12, marginLeft: 4 }}>
          {t('common.done')}
        </button>
      </>)}


      {editor && (
        <>
          {/* Font Family */}
          <select
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '3px 6px', borderRadius: 4, fontSize: 12, cursor: 'pointer' }}
            className="font-family-select"
            value={editor.getAttributes('textStyle').fontFamily || ''}
            onChange={e => e.target.value ? editor.chain().focus().setFontFamily(e.target.value).run() : editor.chain().focus().unsetFontFamily().run()}
            title={t('toolbar.format.fontFamily')}
          >
            <option value="">{t('common.default')}</option>
            {customFonts.length > 0 && (
              <optgroup label={t('toolbar.format.fontGroups.mine')}>
                {customFonts.map(f => (
                  <option key={f.id} value={`'${f.familyName}', sans-serif`}>{f.familyName}</option>
                ))}
              </optgroup>
            )}
            <optgroup label={t('toolbar.format.fontGroups.sansSerif')}>
              <option value="Arial, sans-serif">Arial</option>
              <option value="'Helvetica Neue', sans-serif">Helvetica</option>
              <option value="Verdana, sans-serif">Verdana</option>
              <option value="Tahoma, sans-serif">Tahoma</option>
              <option value="'Trebuchet MS', sans-serif">Trebuchet</option>
              <option value="Inter, sans-serif">Inter</option>
              <option value="'Inter Tight', sans-serif">Inter Tight</option>
              <option value="Roboto, sans-serif">Roboto</option>
              <option value="'Roboto Flex', sans-serif">Roboto Flex</option>
              <option value="'Open Sans', sans-serif">Open Sans</option>
              <option value="'Source Sans Pro', sans-serif">Source Sans Pro</option>
              <option value="'Source Sans 3', sans-serif">Source Sans 3</option>
              <option value="'Fira Sans', sans-serif">Fira Sans</option>
              <option value="'IBM Plex Sans', sans-serif">IBM Plex Sans</option>
              <option value="Manrope, sans-serif">Manrope</option>
              <option value="Geist, sans-serif">Geist</option>
              <option value="Figtree, sans-serif">Figtree</option>
              <option value="'Public Sans', sans-serif">Public Sans</option>
              <option value="Jost, sans-serif">Jost</option>
              <option value="'Pixelify Sans', sans-serif">Pixelify Sans</option>
              <option value="'Press Start 2P', monospace">Press Start 2P</option>
              <option value="VT323, monospace">VT323</option>
              <option value="Ubuntu, sans-serif">Ubuntu</option>
              <option value="Rubik, sans-serif">Rubik</option>
              <option value="'PT Sans', sans-serif">PT Sans</option>
              <option value="'Istok Web', sans-serif">Istok Web</option>
              <option value="'Didact Gothic', sans-serif">Didact Gothic</option>
              <option value="Questrial, sans-serif">Questrial</option>
              <option value="Barlow, sans-serif">Barlow</option>
              <option value="'Libre Franklin', sans-serif">Libre Franklin</option>
              <option value="'Bricolage Grotesque', sans-serif">Bricolage Grotesque</option>
              <option value="Lexend, sans-serif">Lexend</option>
              <option value="Archivo, sans-serif">Archivo</option>
              <option value="Saira, sans-serif">Saira</option>
              <option value="'Computer Modern Sans', sans-serif">Computer Modern Sans</option>
              <option value="'Humanist 777 BT', 'Gill Sans', 'Gill Sans MT', Calibri, sans-serif">Humanist 777</option>
            </optgroup>
            <optgroup label={t('toolbar.format.fontGroups.rounded')}>
              <option value="Comfortaa, sans-serif">Comfortaa</option>
              <option value="Nunito, sans-serif">Nunito</option>
              <option value="'Nunito Sans', sans-serif">Nunito Sans</option>
              <option value="Quicksand, sans-serif">Quicksand</option>
              <option value="Dosis, sans-serif">Dosis</option>
              <option value="'M PLUS Rounded 1c', sans-serif">M PLUS Rounded 1c</option>
              <option value="Jura, sans-serif">Jura</option>
            </optgroup>
            <optgroup label={t('toolbar.format.fontGroups.condensed')}>
              <option value="'Barlow Condensed', sans-serif">Barlow Condensed</option>
              <option value="'Asap Condensed', sans-serif">Asap Condensed</option>
              <option value="'Roboto Condensed', sans-serif">Roboto Condensed</option>
            </optgroup>
            <optgroup label={t('toolbar.format.fontGroups.serif')}>
              <option value="Georgia, serif">Georgia</option>
              <option value="'Times New Roman', serif">Times New Roman</option>
              <option value="'Playfair Display', serif">Playfair Display</option>
              <option value="Merriweather, serif">Merriweather</option>
              <option value="'STIX Two Text', serif">STIX Two Text</option>
              <option value="'EB Garamond', Georgia, serif">EB Garamond</option>
              <option value="'Computer Modern Serif', serif">Computer Modern</option>
              <option value="'Latin Modern Roman', serif">Latin Modern Roman</option>
            </optgroup>
            <optgroup label={t('toolbar.format.fontGroups.monospace')}>
              <option value="'Courier New', monospace">Courier New</option>
              <option value="'Courier Prime', monospace">Courier Prime</option>
              <option value="'Martian Mono', monospace">Martian Mono</option>
              <option value="'Fira Code', monospace">Fira Code</option>
              <option value="'JetBrains Mono', monospace">JetBrains Mono</option>
              <option value="'DM Mono', monospace">DM Mono</option>
              <option value="Inconsolata, monospace">Inconsolata</option>
              <option value="'Roboto Mono', monospace">Roboto Mono</option>
              <option value="'Space Mono', monospace">Space Mono</option>
            </optgroup>
            <optgroup label={t('toolbar.format.fontGroups.display')}>
              <option value="Impact, sans-serif">Impact</option>
              <option value="'Bebas Neue', sans-serif">Bebas Neue</option>
              <option value="'Big Shoulders Display', sans-serif">Big Shoulders</option>
              <option value="'Big Shoulders Stencil Display', sans-serif">Big Shoulders Stencil</option>
              <option value="'Space Grotesk', sans-serif">Space Grotesk</option>
              <option value="'Fraunces', Georgia, serif">Fraunces</option>
              <option value="'Newsreader', Georgia, serif">Newsreader</option>
              <option value="'Cinzel', Georgia, serif">Cinzel</option>
              <option value="'Cormorant Garamond', Georgia, serif">Cormorant Garamond</option>
              <option value="'Alegreya Sans', sans-serif">Alegreya Sans</option>
              <option value="Codystar, sans-serif">Codystar</option>
              <option value="'National Park', sans-serif">National Park</option>
              <option value="'Futura PT', Futura, 'Century Gothic', sans-serif">Futura</option>
              <option value="'Bauhaus 93', Impact, sans-serif">Bauhaus 93</option>
              <option value="Caveat, cursive">Caveat</option>
              <option value="'Architects Daughter', cursive">Architects Daughter</option>
            </optgroup>
          </select>
          {onManageFonts && (
            <button
              onClick={onManageFonts}
              title={t('toolbar.format.manageFonts')}
              style={{ background: 'none', border: '1px solid var(--border)', color: 'var(--text-muted)', borderRadius: 4, padding: '3px 6px', fontSize: 11, cursor: 'pointer' }}
            >
              +
            </button>
          )}

          {/* Font Size */}
          <select
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '3px 6px', borderRadius: 4, fontSize: 12, width: 60, cursor: 'pointer' }}
            value={editor.getAttributes('textStyle').fontSize || ''}
            onChange={e => e.target.value ? editor.chain().focus().setFontSize(e.target.value).run() : editor.chain().focus().unsetFontSize().run()}
            title={t('toolbar.format.fontSize')}
          >
            <option value="">{t('common.auto')}</option>
            {['10px','12px','14px','16px','18px','20px','24px','28px','32px','36px','40px','48px','56px','64px','72px','96px'].map(s => (
              <option key={s} value={s}>{s.replace('px','')}</option>
            ))}
          </select>

          <span className="toolbar-divider" />

          {/* Text formatting */}
          <button
            className={`btn-icon ${editor.isActive('bold') ? 'active' : ''}`}
            onClick={() => editor.chain().focus().toggleBold().run()}
            title={withShortcut(t('toolbar.format.bold'), SHORTCUTS.bold)}
          >
            <Bold size={15} />
          </button>
          <button
            className={`btn-icon ${editor.isActive('italic') ? 'active' : ''}`}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            title={withShortcut(t('toolbar.format.italic'), SHORTCUTS.italic)}
          >
            <Italic size={15} />
          </button>
          <button
            className={`btn-icon ${editor.isActive('underline') ? 'active' : ''}`}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            title={withShortcut(t('toolbar.format.underline'), SHORTCUTS.underline)}
          >
            <Underline size={15} />
          </button>

          <span className="toolbar-divider" />

          {/* Text color palette */}
          <div style={{ position: 'relative' }}>
            <button
              className={`btn-icon ${showColorPalette ? 'active' : ''}`}
              style={{ position: 'relative' }}
              onClick={() => setShowColorPalette(v => !v)}
              title={t('toolbar.format.textColor')}
            >
              <Type size={15} />
              <span className="color-indicator" style={{ background: currentColor }} />
            </button>
            {showColorPalette && (
              <div
                onMouseDown={e => e.stopPropagation()}
                style={{
                  position: 'absolute', top: 'calc(100% + 4px)', left: '50%', transform: 'translateX(-50%)',
                  zIndex: 1000, background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 8, padding: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                  display: 'grid', gridTemplateColumns: 'repeat(8, 22px)', gap: 3,
                }}
              >
                {COLOR_PALETTE.map(color => (
                  <button
                    key={color}
                    title={color}
                    style={{
                      width: 22, height: 22, background: color, padding: 0,
                      border: currentColor.toLowerCase() === color.toLowerCase() ? '2px solid white' : '1px solid rgba(255,255,255,0.12)',
                      borderRadius: 4, cursor: 'pointer', flexShrink: 0,
                    }}
                    onMouseDown={e => {
                      e.preventDefault()
                      editor.chain().focus().setColor(color).run()
                      setShowColorPalette(false)
                    }}
                  />
                ))}
                <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, paddingTop: 6, borderTop: '1px solid var(--border)' }}>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{t('common.custom')}</span>
                  <div className="color-btn-wrapper" style={{ flex: 1 }}>
                    <div style={{ width: '100%', height: 22, borderRadius: 4, background: currentColor, border: '1px solid rgba(255,255,255,0.15)', cursor: 'pointer' }} />
                    <input
                      type="color"
                      value={currentColor}
                      style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%' }}
                      onChange={e => editor.chain().focus().setColor(e.target.value).run()}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Highlight color palette */}
          <div style={{ position: 'relative' }}>
            <button
              className={`btn-icon ${showHighlightPalette ? 'active' : ''}`}
              style={{ position: 'relative' }}
              onClick={() => setShowHighlightPalette(v => !v)}
              title={t('toolbar.format.highlightColor')}
            >
              <Highlighter size={15} />
              <span className="color-indicator" style={{ background: editor.getAttributes('highlight').color || 'transparent', border: '1px solid rgba(255,255,255,0.2)' }} />
            </button>
            {showHighlightPalette && (
              <div
                onMouseDown={e => e.stopPropagation()}
                style={{
                  position: 'absolute', top: 'calc(100% + 4px)', left: '50%', transform: 'translateX(-50%)',
                  zIndex: 1000, background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 8, padding: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                  display: 'grid', gridTemplateColumns: 'repeat(6, 26px)', gap: 3,
                }}
              >
                {[
                  '#fef08a','#fde047','#facc15',
                  '#bbf7d0','#86efac','#4ade80',
                  '#bfdbfe','#93c5fd','#60a5fa',
                  '#fbcfe8','#f9a8d4','#f472b6',
                  '#fed7aa','#fdba74','#fb923c',
                  '#e9d5ff','#d8b4fe','#c084fc',
                  '#fecaca','#fca5a5','#f87171',
                  '#e2e8f0','#94a3b8','#64748b',
                ].map(color => (
                  <button
                    key={color}
                    title={color}
                    style={{
                      width: 26, height: 26, background: color, padding: 0,
                      border: '1px solid rgba(0,0,0,0.15)',
                      borderRadius: 4, cursor: 'pointer',
                    }}
                    onMouseDown={e => {
                      e.preventDefault()
                      editor.chain().focus().setHighlight({ color }).run()
                      setShowHighlightPalette(false)
                    }}
                  />
                ))}
                <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, paddingTop: 6, borderTop: '1px solid var(--border)' }}>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{t('common.custom')}</span>
                  <div className="color-btn-wrapper" style={{ flex: 1 }}>
                    <div style={{ width: '100%', height: 22, borderRadius: 4, background: currentHighlight, border: '1px solid rgba(255,255,255,0.15)', cursor: 'pointer' }} />
                    <input
                      type="color"
                      value={currentHighlight}
                      style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%' }}
                      onChange={e => editor.chain().focus().setHighlight({ color: e.target.value }).run()}
                    />
                  </div>
                </div>
                <button
                  title={t('toolbar.format.removeHighlight')}
                  style={{
                    gridColumn: '1 / -1', padding: '4px 8px', marginTop: 4,
                    background: 'var(--bg-hover)', border: '1px solid var(--border)',
                    borderRadius: 4, cursor: 'pointer', color: 'var(--text-primary)',
                    fontSize: 11, textAlign: 'center',
                  }}
                  onMouseDown={e => {
                    e.preventDefault()
                    editor.chain().focus().unsetHighlight().run()
                    setShowHighlightPalette(false)
                  }}
                >
                  {t('toolbar.format.removeHighlight')}
                </button>
              </div>
            )}
          </div>


          {/* What fits of the rest, in one row; what doesn't is under More */}
          <div className="format-overflow" ref={zoneRef}>
            <span className="format-group" data-group="align" data-hidden={hiddenGroups.includes('align') || undefined} aria-hidden={hiddenGroups.includes('align') || undefined}>
              <span className="toolbar-divider" />
              <button
                className={`btn-icon ${editor.isActive({ textAlign: 'left' }) ? 'active' : ''}`}
                onClick={() => editor.chain().focus().setTextAlign('left').run()}
                title={withShortcut(t('toolbar.format.alignLeft'), SHORTCUTS.alignLeft)}
              >
                <AlignLeft size={15} />
              </button>
              <button
                className={`btn-icon ${editor.isActive({ textAlign: 'center' }) ? 'active' : ''}`}
                onClick={() => editor.chain().focus().setTextAlign('center').run()}
                title={withShortcut(t('toolbar.format.alignCenter'), SHORTCUTS.alignCenter)}
              >
                <AlignCenter size={15} />
              </button>
              <button
                className={`btn-icon ${editor.isActive({ textAlign: 'right' }) ? 'active' : ''}`}
                onClick={() => editor.chain().focus().setTextAlign('right').run()}
                title={withShortcut(t('toolbar.format.alignRight'), SHORTCUTS.alignRight)}
              >
                <AlignRight size={15} />
              </button>
            </span>
            <span className="format-group" data-group="lists" data-hidden={hiddenGroups.includes('lists') || undefined} aria-hidden={hiddenGroups.includes('lists') || undefined}>
              <span className="toolbar-divider" />
              <button
                className={`btn-icon ${editor.isActive('bulletList') ? 'active' : ''}`}
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                title={withShortcut(t('toolbar.format.bulletList'), SHORTCUTS.bulletList)}
              >
                <List size={15} />
              </button>
              <button
                className={`btn-icon ${editor.isActive('orderedList') ? 'active' : ''}`}
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                title={withShortcut(t('toolbar.format.orderedList'), SHORTCUTS.orderedList)}
              >
                <ListOrdered size={15} />
              </button>
            </span>
            {!wholeBox && (<>
            <span className="format-group" data-group="link" data-hidden={hiddenGroups.includes('link') || undefined} aria-hidden={hiddenGroups.includes('link') || undefined}>
              <span className="toolbar-divider" />
              <button
                className={`btn-icon ${editor.isActive('link') ? 'active' : ''}`}
                onClick={handleLink}
                title={withShortcut(t('toolbar.format.addLink'), SHORTCUTS.link)}
              >
                <Link size={15} />
              </button>
              {editor.isActive('link') && (
                <button
                  className="btn-icon"
                  onClick={() => editor.chain().focus().unsetLink().run()}
                  title={t('toolbar.format.removeLink')}
                >
                  <Unlink size={15} />
                </button>
              )}
            </span>
            <span className="format-group" data-group="math" data-hidden={hiddenGroups.includes('math') || undefined} aria-hidden={hiddenGroups.includes('math') || undefined}>
              <span className="toolbar-divider" />
              <button
                className="btn-icon"
                title={t('toolbar.format.inlineMathTitle')}
                onClick={() => {
                  const latex = window.prompt(t('toolbar.format.latexInline'), 'E = mc^2')
                  if (latex) editor.chain().focus().insertMath(latex, false).run()
                }}
                style={{ fontFamily: 'serif', fontWeight: 'bold', fontSize: 14 }}
              >
                ∑
              </button>
              <button
                className="btn-icon"
                title={t('toolbar.format.displayMathTitle')}
                onClick={() => {
                  const latex = window.prompt(t('toolbar.format.latexDisplay'), '\\int_0^\\infty e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}')
                  if (latex) editor.chain().focus().insertMath(latex, true).run()
                }}
                style={{ fontFamily: 'serif', fontWeight: 'bold', fontSize: 14 }}
              >
                ∫
              </button>
            </span>
            <span className="format-group" data-group="table" data-hidden={hiddenGroups.includes('table') || undefined} aria-hidden={hiddenGroups.includes('table') || undefined}>
              <span className="toolbar-divider" />
              <div style={{ position: 'relative' }}>
                <button
                  className={`btn-icon ${editor.isActive('table') ? 'active' : ''}`}
                  title={t('toolbar.main.table')}
                  onClick={() => setShowTableMenu(v => !v)}
                  style={{ fontSize: 13 }}
                >
                  ⊞
                </button>
                {showTableMenu && (
                  <div
                    style={{
                      position: 'absolute', top: '100%', left: 0, marginTop: 4,
                      background: 'var(--bg-card)', border: '1px solid var(--border)',
                      borderRadius: 8, padding: 4, zIndex: 1000, width: 160, display: 'flex', flexDirection: 'column', gap: 2
                    }}
                    onMouseLeave={() => setShowTableMenu(false)}
                  >
                    {[
                      ['insertTable', () => { const r=parseInt(window.prompt(t('toolbar.format.rowsPrompt'),'3')||'3'); const c=parseInt(window.prompt(t('toolbar.format.colsPrompt'),'3')||'3'); if(r&&c) editor.chain().focus().insertTable({rows:r,cols:c,withHeaderRow:true}).run() }],
                      ['addRowBefore', () => editor.chain().focus().addRowBefore().run()],
                      ['addRowAfter',  () => editor.chain().focus().addRowAfter().run()],
                      ['deleteRow',     () => editor.chain().focus().deleteRow().run()],
                      ['addColumnBefore', () => editor.chain().focus().addColumnBefore().run()],
                      ['addColumnAfter',  () => editor.chain().focus().addColumnAfter().run()],
                      ['deleteColumn',     () => editor.chain().focus().deleteColumn().run()],
                      ['deleteTable',   () => editor.chain().focus().deleteTable().run()],
                    ].map(([key, action]) => (
                      <button
                        key={key}
                        style={{ padding: '6px 10px', background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: 12, cursor: 'pointer', textAlign: 'left', borderRadius: 4 }}
                        onMouseEnter={e => e.target.style.background='var(--bg-hover)'}
                        onMouseLeave={e => e.target.style.background='none'}
                        onClick={() => { action(); setShowTableMenu(false) }}
                      >{t(`toolbar.format.tableMenu.${key}`)}</button>
                    ))}
                  </div>
                )}
              </div>
            </span>
            </>)}
            <span className="format-group" data-group="headings" data-hidden={hiddenGroups.includes('headings') || undefined} aria-hidden={hiddenGroups.includes('headings') || undefined}>
              <span className="toolbar-divider" />
              <button
                className={`btn-icon ${editor.isActive('heading', { level: 1 }) ? 'active' : ''}`}
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                title={withShortcut(t('toolbar.format.heading1'), SHORTCUTS.heading1)}
                style={{ fontSize: 12, fontWeight: 700, width: 'auto', padding: '0 6px' }}
              >
                H1
              </button>
              <button
                className={`btn-icon ${editor.isActive('heading', { level: 2 }) ? 'active' : ''}`}
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                title={withShortcut(t('toolbar.format.heading2'), SHORTCUTS.heading2)}
                style={{ fontSize: 12, fontWeight: 700, width: 'auto', padding: '0 6px' }}
              >
                H2
              </button>
              <button
                className={`btn-icon ${editor.isActive('heading', { level: 3 }) ? 'active' : ''}`}
                onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                title={withShortcut(t('toolbar.format.heading3'), SHORTCUTS.heading3)}
                style={{ fontSize: 12, fontWeight: 700, width: 'auto', padding: '0 6px' }}
              >
                H3
              </button>
              <button
                className={`btn-icon ${editor.isActive('paragraph') && !editor.isActive('heading') ? 'active' : ''}`}
                onClick={() => editor.chain().focus().setParagraph().run()}
                title={withShortcut(t('toolbar.format.normalText'), SHORTCUTS.paragraph)}
              >
                <Type size={15} />
              </button>
            </span>
            <span className="format-group" data-group="clear" data-hidden={hiddenGroups.includes('clear') || undefined} aria-hidden={hiddenGroups.includes('clear') || undefined}>
              <span className="toolbar-divider" />
              <button
                className="btn-icon"
                onClick={handleClearFormatting}
                title={t('toolbar.format.clearFormatting')}
              >
                <RemoveFormatting size={15} />
              </button>
            </span>
          </div>

          <span className="toolbar-divider" />
          {/* The less-used formatting, and what didn't fit in the row */}
          <div ref={moreFormatRef} style={{ position: 'relative' }}>
            <button
              className={`btn-icon ${showMoreFormat ? 'active' : ''}`}
              title={t('toolbar.format.moreFormatting')}
              aria-haspopup="menu"
              aria-expanded={showMoreFormat}
              onClick={() => setShowMoreFormat(v => !v)}
              style={{ width: 'auto', padding: '0 8px', fontSize: 12, gap: 4, display: 'flex', alignItems: 'center' }}
            >
              {t('common.more')} <span style={{ fontSize: 9, marginLeft: 1, opacity: 0.6 }}>&#9660;</span>
            </button>
            {showMoreFormat && (
              <div role="menu" style={{ position: 'absolute', top: '100%', right: 0, marginTop: 4, background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 6, boxShadow: '0 8px 24px rgba(0,0,0,0.4)', zIndex: 1000, minWidth: 240, padding: '4px 0' }}>
                {[
                  ...hiddenGroups.flatMap(key => overflowItems[key] || []),
                  hiddenGroups.length > 0 && '-',
                  { label: t('toolbar.format.strikethrough'), icon: <Strikethrough size={14} />, keys: SHORTCUTS.strike, on: editor.isActive('strike'), run: () => editor.chain().focus().toggleStrike().run() },
                  { label: t('toolbar.format.inlineCode'), icon: <Code size={14} />, keys: SHORTCUTS.code, on: editor.isActive('code'), run: () => editor.chain().focus().toggleCode().run() },
                  { label: t('toolbar.format.codeBlock'), icon: <FileCode size={14} />, keys: SHORTCUTS.codeBlock, on: editor.isActive('codeBlock'), run: () => editor.chain().focus().toggleCodeBlock().run() },
                  { label: t('toolbar.format.quote'), icon: <Quote size={14} />, keys: SHORTCUTS.quote, on: editor.isActive('blockquote'), run: () => editor.chain().focus().toggleBlockquote().run() },
                  !wholeBox && { label: t('toolbar.format.imageInText'), icon: <Image size={14} />, run: handleImage },
                ].filter(Boolean).map((item, i) => item === '-' ? <div key={`line-${i}`} style={{ height: 1, background: 'var(--border)', margin: '4px 0' }} /> : (
                  <button
                    key={item.label}
                    role="menuitem"
                    onClick={() => { setShowMoreFormat(false); item.run() }}
                    style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '7px 12px', background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: 13, cursor: 'pointer', textAlign: 'left' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    {item.icon} {item.label}
                    {item.keys && <span className="menu-shortcut" style={{ marginLeft: 'auto', paddingLeft: 12, fontSize: 11, color: 'var(--text-muted)' }}>{keyLabel(item.keys)}</span>}
                    {item.on && <Check size={13} style={{ marginLeft: item.keys ? 6 : 'auto', color: 'var(--accent-light)' }} aria-label={t('toolbar.format.isOn')} />}
                  </button>
                ))}
                <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }} />
                <label style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 12px', fontSize: 13, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                  {t('toolbar.format.weight')}
                  <select
                    style={{ marginLeft: 'auto', background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '3px 6px', borderRadius: 4, fontSize: 12, width: 110, cursor: 'pointer' }}
                    value={editor.getAttributes('textStyle').fontWeight || ''}
                    onChange={e => e.target.value ? editor.chain().focus().setFontWeight(e.target.value).run() : editor.chain().focus().unsetFontWeight().run()}
                  >
                    <option value="">{t('common.default')}</option>
                    {WEIGHTS.map(w => <option key={w} value={w}>{w} {t(`toolbar.format.weights.${w}`)}</option>)}
                  </select>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 12px', fontSize: 13, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                  {t('toolbar.format.lineSpacing')}
                  <select
                    style={{ marginLeft: 'auto', background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '3px 6px', borderRadius: 4, fontSize: 12, width: 110, cursor: 'pointer' }}
                    value={editor.getAttributes('paragraph').lineHeight || editor.getAttributes('heading').lineHeight || ''}
                    onChange={e => e.target.value ? editor.chain().focus().setLineHeight(e.target.value).run() : editor.chain().focus().unsetLineHeight().run()}
                  >
                    <option value="">{t('common.default')}</option>
                    {['0.7', '0.75', '0.8', '0.85', '0.9', '0.95', '1', '1.15', '1.25', '1.5', '1.75', '2', '2.5', '3'].map(v => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </div>
          {selectionKind && <span className="toolbar-end"><SelectionKind info={selectionKind} /></span>}
        </>
      )}

      {linkModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)' }}
          onClick={e => { if (e.target === e.currentTarget) setLinkModal(null) }}>
          <div style={{ background: 'var(--bg-card, #1e1e2e)', borderRadius: 10, padding: '20px 24px', width: 380, maxWidth: '90vw', border: '1px solid var(--border, #333)', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary, #fff)', marginBottom: 12 }}>
              {linkModal.isEdit ? t('toolbar.link.editTitle') : t('toolbar.link.insertTitle')}
            </div>
            <div role="radiogroup" aria-label={t('toolbar.link.linkTo')} style={{ display: 'flex', gap: 4, marginBottom: 12, padding: 3, borderRadius: 7, background: 'var(--bg-hover, #252530)' }}>
              {[['web', t('toolbar.link.webPage')], ['slide', t('toolbar.link.slide')]].map(([mode, label]) => (
                <button key={mode} role="radio" aria-checked={linkModal.mode === mode}
                  onClick={() => setLinkModal(prev => ({ ...prev, mode }))}
                  style={{ flex: 1, padding: '5px 8px', borderRadius: 5, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 500,
                    background: linkModal.mode === mode ? 'var(--accent, #1e60ff)' : 'none', color: linkModal.mode === mode ? '#fff' : 'var(--text-secondary, #aaa)' }}>
                  {label}
                </button>
              ))}
            </div>
            {linkModal.mode === 'slide' ? (<>
              <div style={{ fontSize: 11, color: 'var(--text-muted, #888)', marginBottom: 4 }}>{t('toolbar.link.slide')}</div>
              <select
                value={slides.some(s => s.id && s.id === linkModal.slideId) ? linkModal.slideId : ''}
                onChange={e => setLinkModal(prev => ({ ...prev, slideId: e.target.value }))}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); submitLink() } else if (e.key === 'Escape') setLinkModal(null) }}
                aria-label={t('toolbar.link.slide')}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border, #333)', background: 'var(--bg-hover, #252530)', color: 'var(--text-primary, #fff)', fontSize: 14, boxSizing: 'border-box', outline: 'none' }}
                autoFocus
              >
                {!slides.some(s => s.id && s.id === linkModal.slideId) && <option value="">{linkModal.slideId ? t('toolbar.link.slideDeleted') : t('toolbar.link.chooseSlide')}</option>}
                {slides.map((s, i) => s.id && <option key={s.id} value={s.id}>{slideLabel(s, i)}</option>)}
              </select>
              <div style={{ fontSize: 11, color: 'var(--text-muted, #888)', marginTop: 6 }}>{t('toolbar.link.slideHelp')}</div>
            </>) : (<>
            <div style={{ fontSize: 11, color: 'var(--text-muted, #888)', marginBottom: 4 }}>{t('toolbar.link.url')}</div>
            <input
              ref={linkInputRef}
              type="text"
              value={linkModal.url}
              onChange={e => setLinkModal(prev => ({ ...prev, url: e.target.value }))}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); submitLink() } else if (e.key === 'Escape') setLinkModal(null) }}
              placeholder="https://..."
              style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid var(--border, #333)', background: 'var(--bg-hover, #252530)', color: 'var(--text-primary, #fff)', fontSize: 14, boxSizing: 'border-box', outline: 'none' }}
              autoFocus
            />
            </>)}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
              {linkModal.isEdit && (
                <button onClick={() => { editor?.chain().focus().unsetLink().run(); setLinkModal(null) }}
                  style={{ padding: '6px 14px', borderRadius: 6, border: '1px solid var(--border, #333)', background: 'none', color: 'var(--danger, #ef4444)', cursor: 'pointer', fontSize: 12 }}>
                  {t('toolbar.link.remove')}
                </button>
              )}
              <button onClick={() => setLinkModal(null)}
                style={{ padding: '6px 14px', borderRadius: 6, border: '1px solid var(--border, #333)', background: 'none', color: 'var(--text-primary, #fff)', cursor: 'pointer', fontSize: 12 }}>
                {t('common.cancel')}
              </button>
              <button onClick={submitLink} disabled={linkModal.mode === 'slide' && !slides.some(s => s.id && s.id === linkModal.slideId)}
                style={{ padding: '6px 14px', borderRadius: 6, border: 'none', background: 'var(--accent, #1e60ff)', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                {linkModal.isEdit ? t('toolbar.link.update') : t('common.insert')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
