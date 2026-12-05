import { useState, useEffect, useCallback, useRef } from 'react'
import { Search, Replace, X, ChevronUp, ChevronDown, CaseSensitive } from 'lucide-react'
import { useT } from '../i18n'
import { textFields, getAtPath, setTextField } from '../utils/textFields'

// What Find and Replace searches: every element's prose (utils/textFields.js),
// as plain strings, short labels and text boxes' HTML (only its visible text);
// and code blocks' code, as it always has. DSL sources (Markdown, charts,
// scores) are left alone, so a replacement can't break their syntax.
const SEARCHED = new Set(['plain', 'label', 'html'])

export function searchFields(el) {
  const out = textFields(el).filter(f => SEARCHED.has(f.kind))
  if (el?.type === 'code' && typeof el.content === 'string' && el.content) out.push({ path: ['content'], kind: 'plain', value: el.content })
  return out
}

function stripHtml(html) {
  const doc = new DOMParser().parseFromString(html || '', 'text/html')
  return doc.body.textContent || ''
}

const termRegex = (term, matchCase, global) =>
  new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), (global ? 'g' : '') + (matchCase ? '' : 'i'))

// `text` with the occurrence of `term` numbered `nth` (or every one, for
// nth null) replaced
function replaceText(text, term, replacement, matchCase, nth) {
  let i = -1
  return text.replace(termRegex(term, matchCase, true), m => (nth == null || ++i === nth ? replacement : m))
}

// The same in HTML's text nodes, counting occurrences across them in order
function replaceInHtml(html, term, replacement, matchCase, nth) {
  const doc = new DOMParser().parseFromString(html || '', 'text/html')
  let seen = 0
  function walk(node) {
    if (node.nodeType === 3) {
      const text = node.textContent
      const count = (text.match(termRegex(term, matchCase, true)) || []).length
      if (nth == null) node.textContent = replaceText(text, term, replacement, matchCase, null)
      else if (nth >= seen && nth < seen + count) node.textContent = replaceText(text, term, replacement, matchCase, nth - seen)
      seen += count
    } else {
      node.childNodes.forEach(walk)
    }
  }
  walk(doc.body)
  return doc.body.innerHTML
}

// Every occurrence of `term`: { slideIndex, elementId, elementType, path, kind, nth, pos }
export function findMatches(presentation, term, matchCase) {
  const matches = []
  if (!term || !presentation) return matches
  const needle = matchCase ? term : term.toLowerCase()
  ;(presentation.slides || []).forEach((slide, si) => {
    (slide.elements || []).forEach(el => {
      for (const f of searchFields(el)) {
        const text = f.kind === 'html' ? stripHtml(f.value) : f.value
        const compare = matchCase ? text : text.toLowerCase()
        let pos = 0, nth = 0
        while ((pos = compare.indexOf(needle, pos)) !== -1) {
          matches.push({ slideIndex: si, elementId: el.id, elementType: el.type, path: f.path, kind: f.kind, nth: nth++, pos })
          pos += needle.length
        }
      }
    })
  })
  return matches
}

function replaceField(el, field, term, replacement, matchCase, nth) {
  const value = getAtPath(el, field.path)
  if (typeof value !== 'string') return el
  const next = field.kind === 'html'
    ? replaceInHtml(value, term, replacement, matchCase, nth)
    : replaceText(value, term, replacement, matchCase, nth)
  return next === value ? el : setTextField(el, field.path, next)
}

// The slides with one match replaced
export function replaceMatch(presentation, match, term, replacement, matchCase) {
  return presentation.slides.map((slide, si) => si !== match.slideIndex ? slide : {
    ...slide,
    elements: (slide.elements || []).map(el => el.id !== match.elementId ? el : replaceField(el, match, term, replacement, matchCase, match.nth)),
  })
}

// The slides with every match replaced
export function replaceAll(presentation, term, replacement, matchCase) {
  return presentation.slides.map(slide => ({
    ...slide,
    elements: (slide.elements || []).map(el => searchFields(el).reduce((acc, f) => replaceField(acc, f, term, replacement, matchCase, null), el)),
  }))
}

export default function FindReplaceBar({ presentation, onUpdatePresentation, currentSlideIndex, onNavigateToSlide, onClose }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [replaceTerm, setReplaceTerm] = useState('')
  const [matchCase, setMatchCase] = useState(false)
  const [showReplace, setShowReplace] = useState(false)
  const [currentMatchIdx, setCurrentMatchIdx] = useState(0)
  const searchRef = useRef(null)
  const t = useT()

  useEffect(() => {
    searchRef.current?.focus()
  }, [])

  const matches = findMatches(presentation, searchTerm, matchCase)

  const navigateToMatch = useCallback((idx) => {
    if (matches.length === 0) return
    const wrapped = ((idx % matches.length) + matches.length) % matches.length
    setCurrentMatchIdx(wrapped)
    onNavigateToSlide(matches[wrapped].slideIndex)
  }, [matches, onNavigateToSlide])

  const handleNext = () => navigateToMatch(currentMatchIdx + 1)
  const handlePrev = () => navigateToMatch(currentMatchIdx - 1)

  const handleReplace = () => {
    if (!matches.length || !replaceTerm) return
    const match = matches[currentMatchIdx]
    if (!match) return
    onUpdatePresentation({ slides: replaceMatch(presentation, match, searchTerm, replaceTerm, matchCase) })
  }

  const handleReplaceAll = () => {
    if (!matches.length || !replaceTerm) return
    onUpdatePresentation({ slides: replaceAll(presentation, searchTerm, replaceTerm, matchCase) })
  }

  return (
    <div className="find-replace-bar">
      <div className="find-replace-row">
        <Search size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        <input
          ref={searchRef}
          type="text"
          value={searchTerm}
          onChange={e => { setSearchTerm(e.target.value); setCurrentMatchIdx(0) }}
          placeholder={t('toolbar.find.findPlaceholder')}
          className="find-input"
          onKeyDown={e => {
            if (e.key === 'Enter') { e.shiftKey ? handlePrev() : handleNext() }
            if (e.key === 'Escape') onClose?.()
          }}
        />
        <span className="find-count">{matches.length > 0 ? `${currentMatchIdx + 1}/${matches.length}` : '0'}</span>
        <button className={`btn-icon find-btn ${matchCase ? 'active' : ''}`} onClick={() => setMatchCase(v => !v)} title={t('toolbar.find.matchCase')}>
          <CaseSensitive size={14} />
        </button>
        <button className="btn-icon find-btn" onClick={handlePrev} title={t('common.previous')}><ChevronUp size={14} /></button>
        <button className="btn-icon find-btn" onClick={handleNext} title={t('common.next')}><ChevronDown size={14} /></button>
        <button className={`btn-icon find-btn ${showReplace ? 'active' : ''}`} onClick={() => setShowReplace(v => !v)} title={t('toolbar.find.toggleReplace')}>
          <Replace size={14} />
        </button>
        <button className="btn-icon find-btn" onClick={onClose} title={t('toolbar.find.closeKeys', { keys: 'Esc' })}>
          <X size={14} />
        </button>
      </div>
      {showReplace && (
        <div className="find-replace-row">
          <Replace size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            type="text"
            value={replaceTerm}
            onChange={e => setReplaceTerm(e.target.value)}
            placeholder={t('toolbar.find.replacePlaceholder')}
            className="find-input"
            onKeyDown={e => { if (e.key === 'Enter') handleReplace() }}
          />
          <button className="btn btn-secondary find-action-btn" onClick={handleReplace} disabled={!matches.length}>{t('toolbar.find.replace')}</button>
          <button className="btn btn-secondary find-action-btn" onClick={handleReplaceAll} disabled={!matches.length}>{t('common.all')}</button>
        </div>
      )}
    </div>
  )
}
