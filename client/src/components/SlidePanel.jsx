// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { useState, useRef, useEffect, useMemo, useCallback, useSyncExternalStore } from 'react'
import ContextMenu from './ContextMenu'
import SlideThumbnail, { THUMB_W } from './SlideThumbnail'
import { Plus, Copy, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Trash2, ChevronDown } from 'lucide-react'
import { withShortcut, matchesShortcut, SHORTCUTS, useShortcuts } from '../utils/shortcuts'
import { subscribeSnapshots, getSnapshotVersion } from '../utils/embedSnapshots'
import { subscribeGraphData, graphDataVersion } from '../utils/graphData'
import { useT } from '../i18n'

// Group flat slides array by column, returning sorted column data
function buildColumns(slides) {
  const is2D = slides.some(s => s.column !== undefined)
  if (!is2D) {
    // 1D mode: each slide is its own "column" of one
    return slides.map((slide, i) => ({ colNum: i, items: [{ slide, flatIndex: i }] }))
  }
  const colMap = {}
  slides.forEach((slide, i) => {
    const c = slide.column ?? 0
    if (!colMap[c]) colMap[c] = []
    colMap[c].push({ slide, flatIndex: i })
  })
  const sortedKeys = Object.keys(colMap).map(Number).sort((a, b) => a - b)
  return sortedKeys.map(k => ({ colNum: k, items: colMap[k] }))
}

// Who else is on a slide, when editing live: a dot in each person's color
function PresenceDots({ people }) {
  const t = useT()
  if (!people?.length) return null
  const names = people.map(p => p.self ? t('panels.slidePanel.youOtherTab') : p.name).join(', ')
  return (
    <div role="img" aria-label={t('panels.slidePanel.here', { names })} title={names}
      style={{ position: 'absolute', bottom: 4, right: 4, zIndex: 11, display: 'flex', gap: 2, pointerEvents: 'auto' }}>
      {people.slice(0, 4).map(p => (
        <span key={p.userId} style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, boxShadow: '0 0 0 1.5px rgba(0,0,0,0.6)' }} />
      ))}
    </div>
  )
}

export default function SlidePanel({ slides, currentIndex, onSelect, selectedIds = [], onToggleSelect, onMoveMultiple, onAdd, onAddColumn, onDelete, onDuplicate, onMove, onMoveInColumn, onMoveToColumn, slideW = 960, slideH = 540, referencesSlideIndex = -1, referencesCount = 0, presence = null, globalFont = '', citationLabels = {}, viewSwitch = null, onNewSlideAfter, onDeleteMultiple, onBackground, onChangeLayout, theme = 'black', textStyles = null, themeColors = null, notice = null }) {
  useShortcuts()
  const t = useT()
  // A graph's thumbnail waits for its data lines' rows (graphData.js)
  useSyncExternalStore(subscribeGraphData, graphDataVersion)
  const [dragOverInfo, setDragOverInfo] = useState(null) // { flatIndex, colNum }
  const dragSrcRef = useRef(null)
  const listRef = useRef(null)
  const itemRefs = useRef([])
  // The right-click menu on a slide: { index, x, y }
  const [menu, setMenu] = useState(null)
  const closeMenu = useCallback(() => setMenu(null), [])

  const columns = useMemo(() => buildColumns(slides), [slides])
  const is2D = slides.some(s => s.column !== undefined)

  // Redraw thumbnails as embed snapshots arrive
  useSyncExternalStore(subscribeSnapshots, getSnapshotVersion, getSnapshotVersion)

  // The parent tracks the multi-selection by slide id; map it back to indices.
  const selectedIndices = useMemo(() => {
    if (!selectedIds.length) return []
    const ids = new Set(selectedIds)
    return slides.reduce((acc, s, i) => (ids.has(s.id) ? (acc.push(i), acc) : acc), [])
  }, [slides, selectedIds])
  const isMultiSelect = selectedIndices.length > 1

  // Ctrl/Cmd+click toggles a slide in or out of the selection; a plain click
  // collapses back to one.
  function handleItemClick(e, index) {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault()
      onToggleSelect?.(index)
    } else {
      onSelect(index)
    }
  }

  // Dragging a slide that is part of the selection drags the whole group;
  // dragging anything else behaves as a plain single-slide drag.
  function handleDragStart(index, colNum) {
    const group = isMultiSelect && selectedIndices.includes(index) ? selectedIndices : null
    dragSrcRef.current = { flatIndex: index, colNum, indices: group }
  }

  function handleDrop(index, colNum) {
    const src = dragSrcRef.current
    dragSrcRef.current = null
    setDragOverInfo(null)
    if (!src) return
    if (src.indices) {
      if (src.indices.includes(index)) return
      if (colNum === undefined || src.colNum === colNum) onMoveMultiple?.(src.indices, index)
      else src.indices.forEach(i => onMoveToColumn(i, colNum))
      return
    }
    if (src.flatIndex === index) return
    if (colNum === undefined || src.colNum === colNum) onMove(src.flatIndex, index)
    else onMoveToColumn(src.flatIndex, colNum)
  }

  useEffect(() => {
    itemRefs.current[currentIndex]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [currentIndex])

  function openMenu(e, index) {
    e.preventDefault()
    if (!(isMultiSelect && selectedIndices.includes(index)) && index !== currentIndex) onSelect(index)
    setMenu({ index, x: e.clientX, y: e.clientY })
  }

  const slideMenu = menu && slides[menu.index] && (() => {
    const { index } = menu
    const many = isMultiSelect && selectedIndices.includes(index)
    return (
      <ContextMenu x={menu.x} y={menu.y} onClose={closeMenu} label={t('panels.slidePanel.slide')} items={[
        onNewSlideAfter && { label: t('panels.slidePanel.newSlide'), shortcut: SHORTCUTS.newSlide, action: () => onNewSlideAfter(index) },
        { label: t('panels.slidePanel.duplicateSlide'), shortcut: SHORTCUTS.duplicate, action: () => onDuplicate(index) },
        many
          ? { label: t('panels.slidePanel.deleteSlides', { count: selectedIndices.length }), shortcut: 'Delete', action: () => onDeleteMultiple?.(selectedIndices), disabled: !onDeleteMultiple || selectedIndices.length >= slides.length }
          : { label: t('panels.slidePanel.deleteSlide'), shortcut: 'Delete', action: () => onDelete(index), disabled: slides.length <= 1 },
        '-',
        onChangeLayout && { label: t('panels.slidePanel.changeLayout'), action: () => onChangeLayout(index) },
        onBackground && { label: t('panels.slidePanel.background'), action: () => onBackground(index) },
        // Moving to the ends of a deck of columns isn't one place
        !is2D && '-',
        !is2D && { label: t('panels.slidePanel.moveToStart'), action: () => onMove(index, 0), disabled: index === 0 },
        !is2D && { label: t('panels.slidePanel.moveToEnd'), action: () => onMove(index, slides.length - 1), disabled: index === slides.length - 1 },
      ]} />
    )
  })()

  const currentColNum = slides[currentIndex]?.column ?? (is2D ? 0 : currentIndex)
  const currentColIdx = columns.findIndex(c => c.colNum === currentColNum)

  // Delete, Ctrl+D and Enter act on the slide the list has selected
  function deleteSelected() {
    if (isMultiSelect && onDeleteMultiple) onDeleteMultiple(selectedIndices)
    else if (slides.length > 1) onDelete(currentIndex)
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape' && isMultiSelect) {
      e.preventDefault()
      onSelect(currentIndex)
      return
    }
    if (currentIndex >= slides.length) return
    if ((e.key === 'Delete' || e.key === 'Backspace') && !e.ctrlKey && !e.metaKey) {
      e.preventDefault()
      deleteSelected()
      return
    }
    if (matchesShortcut(e, SHORTCUTS.duplicate)) {
      e.preventDefault()
      onDuplicate(currentIndex)
      return
    }
    if (e.key === 'Enter' && onNewSlideAfter) {
      e.preventDefault()
      onNewSlideAfter(currentIndex)
      return
    }
    if (is2D) {
      const currentCol = columns[currentColIdx]
      const rowIdx = currentCol ? currentCol.items.findIndex(it => it.flatIndex === currentIndex) : -1
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        if (currentCol && rowIdx < currentCol.items.length - 1)
          onSelect(currentCol.items[rowIdx + 1].flatIndex)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        if (currentCol && rowIdx > 0)
          onSelect(currentCol.items[rowIdx - 1].flatIndex)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        if (currentColIdx < columns.length - 1)
          onSelect(columns[currentColIdx + 1].items[0].flatIndex)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        if (currentColIdx > 0)
          onSelect(columns[currentColIdx - 1].items[0].flatIndex)
      }
    } else {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        if (currentIndex < slides.length - 1) onSelect(currentIndex + 1)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        if (currentIndex > 0) onSelect(currentIndex - 1)
      }
    }
  }

  // New slide, at the top of the list: after the current slide, in the
  // layout that follows its own (Ctrl+M); ▾ picks a layout
  const newSlideBar = colNum => (
    <div className="new-slide-bar">
      <button className="add-slide-btn" onClick={() => (onNewSlideAfter ? onNewSlideAfter(currentIndex) : onAdd(colNum))} title={withShortcut(t('panels.slidePanel.newSlideAfter'), SHORTCUTS.newSlide)}>
        <Plus size={14} />
        {t('panels.slidePanel.newSlide')}
      </button>
      <button className="add-slide-btn new-slide-layouts" onClick={() => onAdd(colNum)} title={t('panels.slidePanel.newSlideFromLayout')} aria-label={t('panels.slidePanel.newSlideFromLayout')}>
        <ChevronDown size={13} />
      </button>
    </div>
  )

  if (!is2D) {
    // ── 1D layout (original) ──────────────────────────────────────────────────
    return (
      <div className="slide-panel">
        {slideMenu}
        <div className="slide-panel-header">
          {viewSwitch || <span>{t('panels.slidePanel.slides')}</span>}
          <span style={{ color: isMultiSelect ? 'var(--accent)' : 'var(--text-muted)', fontSize: 11 }}>
            {isMultiSelect ? t('panels.slidePanel.selected', { count: selectedIndices.length }) : slides.length}
          </span>
        </div>
        {notice}
        {newSlideBar(null)}

        <div
          className="slide-list"
          ref={listRef}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          style={{ outline: 'none' }}
        >
          {slides.map((slide, index) => {
            const gid = slide.slideGroup
            const prevSameGroup = gid && index > 0 && slides[index - 1].slideGroup === gid
            const nextSameGroup = gid && index < slides.length - 1 && slides[index + 1].slideGroup === gid
            const isGrouped = prevSameGroup || nextSameGroup
            return (
            <div
              key={slide.id || index}
              ref={el => { itemRefs.current[index] = el }}
              className={`slide-item ${index === currentIndex ? 'active' : ''} ${selectedIndices.includes(index) && isMultiSelect ? 'multi-selected' : ''}`}
              style={{
                ...(dragOverInfo?.flatIndex === index ? { outline: '2px solid var(--accent)', outlineOffset: '-2px' } : undefined),
                ...(isGrouped ? { marginTop: prevSameGroup ? 1 : undefined, marginBottom: nextSameGroup ? 1 : undefined } : undefined),
              }}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={e => {
                e.preventDefault()
                // No drop marker on the slides being dragged
                if (dragSrcRef.current?.indices?.includes(index)) return
                setDragOverInfo({ flatIndex: index })
              }}
              onDragLeave={() => setDragOverInfo(null)}
              onDrop={e => { e.preventDefault(); handleDrop(index) }}
              onDragEnd={() => { setDragOverInfo(null); dragSrcRef.current = null }}
              onClick={e => { handleItemClick(e, index); listRef.current?.focus() }}
              onContextMenu={e => openMenu(e, index)}
            >
              {isGrouped && (
                <div style={{ position: 'absolute', left: 0, top: prevSameGroup ? -1 : '50%', bottom: nextSameGroup ? -1 : '50%', width: 3, background: 'var(--accent)', borderRadius: prevSameGroup && nextSameGroup ? 0 : prevSameGroup ? '0 0 2px 2px' : '2px 2px 0 0', zIndex: 15 }} />
              )}
              <span className="slide-number">{index + 1}</span>
              <SlideThumbnail slide={slide} slideW={slideW} slideH={slideH} globalFont={globalFont} citationLabels={citationLabels} theme={theme} textStyles={textStyles} themeColors={themeColors} />
              <PresenceDots people={presence?.get(slide.id)} />
              {slide.autoAnimate && (
                <div style={{ position: 'absolute', top: 2, right: 2, fontSize: 7, color: '#fff', background: 'rgba(99,102,241,0.85)', padding: '1px 4px', borderRadius: 2, zIndex: 10, fontWeight: 600 }}>M</div>
              )}
              {slide.section && (
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, fontSize: 8, color: 'rgba(255,255,255,0.6)', background: 'rgba(0,0,0,0.55)', padding: '2px 5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', zIndex: 10 }}>
                  {slide.section}
                </div>
              )}
              <button className="slide-copy-btn" title={t('panels.slidePanel.duplicateSlide')} onClick={e => { e.stopPropagation(); onDuplicate(index) }}><Copy size={10} /></button>
              <div className="slide-actions">
                <button className="slide-action-btn" title={t('panels.slidePanel.moveUp')} onClick={e => { e.stopPropagation(); onMove(index, index - 1) }} disabled={index === 0}><ArrowUp size={10} /></button>
                <button className="slide-action-btn" title={t('panels.slidePanel.moveDown')} onClick={e => { e.stopPropagation(); onMove(index, index + 1) }} disabled={index === slides.length - 1}><ArrowDown size={10} /></button>
                <button className="slide-action-btn" title={t('common.delete')} onClick={e => { e.stopPropagation(); if (slides.length > 1) onDelete(index) }} style={{ color: slides.length > 1 ? 'white' : 'rgba(255,255,255,0.3)' }}><Trash2 size={10} /></button>
              </div>
              {onNewSlideAfter && (
                <button className="slide-gap-add" title={t('panels.slidePanel.newSlideHere')} aria-label={t('panels.slidePanel.newSlideAfterN', { n: index + 1 })}
                  draggable={false} onClick={e => { e.stopPropagation(); onNewSlideAfter(index) }}>
                  <Plus size={11} />
                </button>
              )}
            </div>
            )
          })}
          {referencesSlideIndex >= 0 && (
            <div
              className={`slide-thumbnail ${currentIndex === referencesSlideIndex ? 'active' : ''}`}
              onClick={() => onSelect(referencesSlideIndex)}
              style={{ opacity: 0.7, cursor: 'pointer', position: 'relative' }}
            >
              <div className="slide-thumb-number" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ fontSize: 9, background: 'var(--accent)', color: 'white', borderRadius: 3, padding: '0 4px', lineHeight: '14px', fontWeight: 600 }}>{t('panels.slidePanel.refBadge')}</span>
              </div>
              <div style={{ width: THUMB_W, height: Math.round(THUMB_W * slideH / slideW), background: '#111122', borderRadius: 4, overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: '6px 8px' }}>
                <div style={{ fontSize: 7, fontWeight: 700, color: 'rgba(255,255,255,0.8)', marginBottom: 3 }}>{t('panels.slidePanel.references')}</div>
                {Array.from({ length: Math.min(referencesCount, 5) }, (_, i) => (
                  <div key={i} style={{ height: 3, background: 'rgba(255,255,255,0.15)', borderRadius: 1, marginBottom: 2, width: `${80 - i * 8}%` }} />
                ))}
                {referencesCount > 5 && <div style={{ fontSize: 5, color: 'rgba(255,255,255,0.3)' }}>{t('panels.slidePanel.moreRefs', { count: referencesCount - 5 })}</div>}
              </div>
            </div>
          )}
        </div>

      </div>
    )
  }

  // ── 2D layout ──────────────────────────────────────────────────────────────
  return (
    <div className="slide-panel" style={{ width: Math.min(columns.length * (THUMB_W + 28) + 20, 480), maxWidth: '45vw', minWidth: 200 }}>
      {slideMenu}
      <div className="slide-panel-header">
        {viewSwitch || <span>{t('panels.slidePanel.slides')}</span>}
        <span style={{ color: isMultiSelect ? 'var(--accent)' : 'var(--text-muted)', fontSize: 11 }}>
          {isMultiSelect ? t('panels.slidePanel.selected', { count: selectedIndices.length }) : t('panels.slidePanel.columnsCount', { columns: columns.length, slides: slides.length })}
        </span>
      </div>
      {notice}
      {newSlideBar(currentColNum)}

      <div
        style={{ flex: 1, display: 'flex', flexDirection: 'row', gap: 4, overflowX: 'auto', overflowY: 'hidden', padding: '6px 4px', outline: 'none' }}
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        {columns.map(({ colNum, items }, colDisplayIdx) => (
          <div
            key={colNum}
            style={{ minWidth: THUMB_W + 20, maxWidth: THUMB_W + 20, display: 'flex', flexDirection: 'column', flexShrink: 0 }}
          >
            {/* Column header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 4px', marginBottom: 4, borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
                {t('panels.slidePanel.column', { n: colDisplayIdx + 1 })}
              </span>
              <div style={{ display: 'flex', gap: 1 }}>
                {colDisplayIdx > 0 && (
                  <button
                    className="slide-action-btn"
                    title={t('panels.slidePanel.moveColumnLeft')}
                    style={{ background: 'transparent', padding: 2, opacity: 0.7 }}
                    onClick={() => {
                      const prevCol = columns[colDisplayIdx - 1]
                      // Swap column numbers of the two columns
                      const tempNum = prevCol.colNum
                      const updates = new Map()
                      items.forEach(({ flatIndex }) => updates.set(flatIndex, colNum === 0 ? tempNum : colNum - 1))
                      prevCol.items.forEach(({ flatIndex }) => updates.set(flatIndex, colDisplayIdx))
                      // Use onMoveToColumn for each
                      items.forEach(({ flatIndex }) => onMoveToColumn(flatIndex, prevCol.colNum))
                      prevCol.items.forEach(({ flatIndex }) => onMoveToColumn(flatIndex, colNum))
                    }}
                  >
                    <ArrowLeft size={9} />
                  </button>
                )}
                {colDisplayIdx < columns.length - 1 && (
                  <button
                    className="slide-action-btn"
                    title={t('panels.slidePanel.moveColumnRight')}
                    style={{ background: 'transparent', padding: 2, opacity: 0.7 }}
                    onClick={() => {
                      const nextCol = columns[colDisplayIdx + 1]
                      items.forEach(({ flatIndex }) => onMoveToColumn(flatIndex, nextCol.colNum))
                      nextCol.items.forEach(({ flatIndex }) => onMoveToColumn(flatIndex, colNum))
                    }}
                  >
                    <ArrowRight size={9} />
                  </button>
                )}
              </div>
            </div>

            {/* Slides in this column */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 5 }}>
              {items.map(({ slide, flatIndex }, rowIdx) => (
                <div
                  key={slide.id || flatIndex}
                  ref={el => { itemRefs.current[flatIndex] = el }}
                  className={`slide-item ${flatIndex === currentIndex ? 'active' : ''} ${selectedIndices.includes(flatIndex) && isMultiSelect ? 'multi-selected' : ''}`}
                  style={dragOverInfo?.flatIndex === flatIndex ? { outline: '2px solid var(--accent)', outlineOffset: '-2px' } : undefined}
                  draggable
                  onDragStart={() => handleDragStart(flatIndex, colNum)}
                  onDragOver={e => {
                    e.preventDefault()
                    // No drop marker on the slides being dragged
                    if (dragSrcRef.current?.indices?.includes(flatIndex)) return
                    setDragOverInfo({ flatIndex, colNum })
                  }}
                  onDragLeave={() => setDragOverInfo(null)}
                  onDrop={e => { e.preventDefault(); handleDrop(flatIndex, colNum) }}
                  onDragEnd={() => { setDragOverInfo(null); dragSrcRef.current = null }}
                  onClick={e => handleItemClick(e, flatIndex)}
                  onContextMenu={e => openMenu(e, flatIndex)}
                >
                  <span className="slide-number">{flatIndex + 1}</span>
                  <SlideThumbnail slide={slide} slideW={slideW} slideH={slideH} globalFont={globalFont} citationLabels={citationLabels} theme={theme} textStyles={textStyles} themeColors={themeColors} />
                  <PresenceDots people={presence?.get(slide.id)} />
                  {slide.autoAnimate && (
                    <div style={{ position: 'absolute', top: 2, right: 2, fontSize: 7, color: '#fff', background: 'rgba(99,102,241,0.85)', padding: '1px 4px', borderRadius: 2, zIndex: 10, fontWeight: 600 }}>M</div>
                  )}
                  {slide.section && (
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, fontSize: 8, color: 'rgba(255,255,255,0.6)', background: 'rgba(0,0,0,0.55)', padding: '2px 5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', zIndex: 10 }}>
                      {slide.section}
                    </div>
                  )}
                  <button className="slide-copy-btn" title={t('panels.slidePanel.duplicateSlide')} onClick={e => { e.stopPropagation(); onDuplicate(flatIndex) }}><Copy size={9} /></button>

                  <div className="slide-actions" style={{ flexWrap: 'wrap', maxWidth: 76 }}>
                    <button className="slide-action-btn" title={t('panels.slidePanel.moveUpInColumn')} onClick={e => { e.stopPropagation(); onMoveInColumn(flatIndex, -1) }} disabled={rowIdx === 0}><ArrowUp size={9} /></button>
                    <button className="slide-action-btn" title={t('panels.slidePanel.moveDownInColumn')} onClick={e => { e.stopPropagation(); onMoveInColumn(flatIndex, 1) }} disabled={rowIdx === items.length - 1}><ArrowDown size={9} /></button>
                    {colDisplayIdx > 0 && (
                      <button className="slide-action-btn" title={t('panels.slidePanel.moveToPrevColumn')} onClick={e => { e.stopPropagation(); onMoveToColumn(flatIndex, columns[colDisplayIdx - 1].colNum) }}><ArrowLeft size={9} /></button>
                    )}
                    {colDisplayIdx < columns.length - 1 && (
                      <button className="slide-action-btn" title={t('panels.slidePanel.moveToNextColumn')} onClick={e => { e.stopPropagation(); onMoveToColumn(flatIndex, columns[colDisplayIdx + 1].colNum) }}><ArrowRight size={9} /></button>
                    )}
                    <button className="slide-action-btn" title={t('common.delete')} onClick={e => { e.stopPropagation(); if (slides.length > 1) onDelete(flatIndex) }} style={{ color: slides.length > 1 ? 'white' : 'rgba(255,255,255,0.3)' }}><Trash2 size={9} /></button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add slide to this column */}
            <button
              className="add-slide-btn"
              style={{ marginTop: 4, fontSize: 10, padding: '5px 4px' }}
              onClick={() => onAdd(colNum)}
            >
              <Plus size={10} />
              {t('common.add')}
            </button>
          </div>
        ))}

        {/* Add new column */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', paddingTop: 28, flexShrink: 0 }}>
          <button
            className="add-slide-btn"
            style={{ fontSize: 10, padding: '6px 5px', width: 38, flexDirection: 'column', gap: 2 }}
            onClick={onAddColumn}
            title={t('panels.slidePanel.addColumn')}
          >
            <Plus size={10} />
            <span style={{ writingMode: 'vertical-lr', transform: 'rotate(180deg)', fontSize: 9 }}>{t('panels.slidePanel.col')}</span>
          </button>
        </div>
      </div>

    </div>
  )
}
