// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { useState, useRef, useMemo } from 'react'
import { SNAP_REF_OPTIONS } from '../utils/snapRef'
import katex from 'katex'
import { api } from '../utils/api'
import { supportsClickAction, safeActionUrl, slideLabel, elementLabels, MAX_STATES, STATE_EASINGS, DEFAULT_STATE_DURATION, newStateId, withClickToZoom } from '../utils/clickActions'
import { CLOSED_SHAPES } from '../utils/shapeGeometry'
import { feynmanTikz, feynmanSteps } from '../utils/feynmanDiagram'
import { htmlEmbedModel, MAX_EMBED_STEPS } from '../utils/embedRuntime'
import { circuitTikz, circuitSteps } from '../utils/circuitDiagram'
import { logicTikz, logicSteps, logicTableLatex } from '../utils/logicDiagram'
import { freebodyTikz, freebodySteps } from '../utils/freebodyDiagram'
import { vennTikz, vennSteps, vennExprTex } from '../utils/vennDiagram'
import { timingSteps } from '../utils/timingDiagram'
import { ganttSteps, ganttMermaid } from '../utils/ganttChart'
import { chartSteps, chartCsv, CHART_NAMES } from '../utils/chartData'
import { musicSteps } from '../utils/musicNotation'
import { viewerSteps, VIEWER_MODES } from '../utils/imageViewer'
import PollSettings from './PollSettings'
import { opticsSteps, opticsTikz } from '../utils/opticsDiagram'
import { neuralNetSteps } from '../utils/neuralNet'
import { geometrySteps, geometryTikz } from '../utils/geometryDiagram'
import { SHAPES } from '../utils/shapeUtils'
import { TEXT3D_DEFAULTS, TEXT3D_PRESETS, TEXT3D_LIMITS, TEXT3D_EXTRUDED_DEPTH } from '../utils/text3d'

// Keys of properties.easing.*
const EASING_NAMES = { ease: 'smooth', 'ease-in-out': 'easeInOut', 'ease-out': 'easeOut', 'ease-in': 'easeIn', linear: 'steady', spring: 'spring' }
import { parseAuthors, formatAuthorsShort } from '../utils/bibtexParser'
import { getCanvasHeight, getCanvasWidth, scrollAxis, isScrolling, isPinned, MAX_SCREENS } from '../utils/scrollingSlides'
import { MODEL_DEFAULTS, MODEL_VIEWS, isModelFile } from '../utils/modelViewer'
import MoleculeProperties, { CitePubChem } from './MoleculeProperties'
import PeriodicProperties from './PeriodicProperties'
import HarmonicsProperties from './HarmonicsProperties'
import BackgroundEditor from './BackgroundEditor'
import { deckFont } from '../utils/deckFont'
import { deckTextFont } from '../utils/themes'
import { hasEmbedContent } from '../utils/embedContent'
import { useT, tActive } from '../i18n'

const CODE_LANGUAGES = [
  { id: 'plaintext', label: 'Plain Text' }, // shown as properties.code.plainText
  { id: 'javascript', label: 'JavaScript' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'python', label: 'Python' },
  { id: 'java', label: 'Java' },
  { id: 'c', label: 'C' },
  { id: 'cpp', label: 'C++' },
  { id: 'csharp', label: 'C#' },
  { id: 'go', label: 'Go' },
  { id: 'rust', label: 'Rust' },
  { id: 'php', label: 'PHP' },
  { id: 'ruby', label: 'Ruby' },
  { id: 'swift', label: 'Swift' },
  { id: 'kotlin', label: 'Kotlin' },
  { id: 'r', label: 'R' },
  { id: 'scala', label: 'Scala' },
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
  { id: 'json', label: 'JSON' },
  { id: 'yaml', label: 'YAML' },
  { id: 'bash', label: 'Bash/Shell' },
  { id: 'sql', label: 'SQL' },
  { id: 'markdown', label: 'Markdown' },
  { id: 'latex', label: 'LaTeX' },
]

function CitationAutocomplete({ bibliography, citationText, citationLink, onUpdate }) {
  const [query, setQuery] = useState(citationText)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedKey, setSelectedKey] = useState(null)
  const inputRef = useRef(null)
  const t = useT()

  // Text set from outside (Cite PubChem, undo) shows here. The last value is
  // kept in state, not a ref: a ref written in a render React throws away
  // stays written, and the field never caught up.
  const [prevText, setPrevText] = useState(citationText)
  if (citationText !== prevText) {
    setPrevText(citationText)
    if (citationText !== query) setQuery(citationText)
  }

  const suggestions = useMemo(() => {
    if (!query || !bibliography.length) return []
    const q = query.toLowerCase()
    return bibliography.filter(entry => {
      const authors = parseAuthors(entry.author)
      const authorStr = formatAuthorsShort(authors).toLowerCase()
      const fullAuthors = (entry.author || '').toLowerCase()
      const title = (entry.title || '').toLowerCase()
      const year = entry.year || ''
      const key = entry.key.toLowerCase()
      return authorStr.includes(q) || fullAuthors.includes(q) || title.includes(q) || year.includes(q) || key.includes(q)
    }).slice(0, 6)
  }, [query, bibliography])

  function selectEntry(entry) {
    const authors = parseAuthors(entry.author)
    const text = `${formatAuthorsShort(authors)}${entry.year ? ` (${entry.year})` : ''}`
    setQuery(text)
    setSelectedKey(entry.key)
    setShowSuggestions(false)
    const updates = { citationText: text, citationKey: entry.key }
    if (entry.doi) updates.citationLink = `https://doi.org/${entry.doi}`
    else if (entry.url) updates.citationLink = entry.url
    onUpdate(updates)
  }

  function handleInputChange(val) {
    setQuery(val)
    setSelectedKey(null)
    setShowSuggestions(val.length > 0)
    onUpdate(val ? { citationText: val } : { citationText: null, citationKey: null })
  }

  function handleBlur() {
    setTimeout(() => setShowSuggestions(false), 150)
  }

  return (
    <>
      <div style={{ marginBottom: 4, position: 'relative' }}>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{t('common.text')}</div>
        <input ref={inputRef} className="prop-input" placeholder={t('properties.citation.textPlaceholder')}
          value={query}
          onChange={e => handleInputChange(e.target.value)}
          onFocus={() => { if (query && suggestions.length) setShowSuggestions(true) }}
          onBlur={handleBlur}
          style={{ width: '100%', fontSize: 11, padding: '4px 6px', boxSizing: 'border-box' }} />
        {showSuggestions && suggestions.length > 0 && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: '100%', zIndex: 100, background: 'var(--bg-panel)', border: '1px solid var(--border)', borderRadius: 6, boxShadow: '0 4px 16px rgba(0,0,0,0.3)', maxHeight: 200, overflowY: 'auto', marginTop: 2 }}>
            {suggestions.map(entry => {
              const authors = parseAuthors(entry.author)
              return (
                <div key={entry.key}
                  onMouseDown={e => { e.preventDefault(); selectEntry(entry) }}
                  style={{ padding: '6px 8px', cursor: 'pointer', borderBottom: '1px solid var(--border)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <div style={{ fontSize: 11, color: 'var(--text-primary)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {formatAuthorsShort(authors)}{entry.year ? ` (${entry.year})` : ''}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {entry.title}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
      <div style={{ marginBottom: 4 }}>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.citation.link')}</div>
        <input className="prop-input" placeholder="https://..."
          value={citationLink}
          onChange={e => onUpdate({ citationLink: e.target.value || null })}
          style={{ width: '100%', fontSize: 11, padding: '4px 6px', boxSizing: 'border-box' }} />
      </div>
    </>
  )
}

// An image's or molecule's citation: a caption under it or a side reference,
// citing the library entry it was picked from (citationKey) as well as what
// its text names. children go above it: a molecule's Cite PubChem.
function CitationFields({ element, bibliography, onUpdate, children }) {
  const t = useT()
  const cited = element.citationKey && (element.citationText || element.citationLink)
    ? bibliography.find(e => e.key === element.citationKey) : null
  return (
    <div style={{ marginTop: 8, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600 }}>{t('properties.citation.title')}</div>
      {children}
      <CitationAutocomplete
        bibliography={bibliography}
        citationText={element.citationText || ''}
        citationLink={element.citationLink || ''}
        onUpdate={onUpdate}
      />
      {cited && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
          <span title={cited.title || cited.key} style={{ flex: 1, minWidth: 0, fontSize: 10, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {t('properties.citation.cites', { title: cited.title || cited.key })}
          </span>
          <button className="btn btn-ghost" style={{ padding: '0 4px', fontSize: 12, lineHeight: 1 }}
            title={t('properties.citation.stopTitle')} aria-label={t('properties.citation.stop')}
            onClick={() => onUpdate({ citationKey: null })}>×</button>
        </div>
      )}
      {(element.citationText || element.citationLink) && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{t('common.color')}</div>
            <input type="color" value={element.citationColor || '#808080'}
              onChange={e => onUpdate({ citationColor: e.target.value })}
              style={{ width: '100%', height: 24, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer' }} />
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.citation.display')}</div>
            <select className="prop-input" value={element.citationMode || 'caption'}
              onChange={e => onUpdate({ citationMode: e.target.value })}
              style={{ padding: '4px 6px' }}>
              <option value="caption">{t('properties.citation.caption')}</option>
              <option value="side">{t('properties.citation.side')}</option>
            </select>
          </div>
          {(element.citationMode || 'caption') === 'caption' && (
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.citation.align')}</div>
              <select className="prop-input" value={element.citationAlign || 'left'}
                onChange={e => onUpdate({ citationAlign: e.target.value })}
                style={{ padding: '4px 6px' }}>
                <option value="left">{t('common.left')}</option>
                <option value="right">{t('common.right')}</option>
              </select>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Copies a TikZ diagram's code, for pasting into a LaTeX document
function CopyTikzButton({ tikz, label }) {
  const t = useT()
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(tikz || '')
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch (err) {
      alert(t('properties.copy.failed', { message: err.message }))
    }
  }
  return (
    <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 12 }} onClick={copy} disabled={!tikz}>
      {copied ? t('common.copied') : (label || t('properties.copy.as', { format: 'TikZ' }))}
    </button>
  )
}

// A text path's or 3D text's font
function FontFamilySelect({ value, onChange, globalFont }) {
  const t = useT()
  return (
    <select className="prop-input" value={value || ''} onChange={e => onChange(e.target.value || null)}>
      <option value="">{t('properties.font.useGlobal', { font: deckFont(globalFont).split(',')[0].replace(/'/g, '') })}</option>
      <option value="sans-serif">{t('properties.font.defaultSans')}</option>
      <optgroup label={t('properties.font.group.sansSerif')}>
        <option value="Arial, sans-serif">Arial</option>
        <option value="'Helvetica Neue', sans-serif">Helvetica</option>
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
        <option value="'Didact Gothic', sans-serif">Didact Gothic</option>
        <option value="Questrial, sans-serif">Questrial</option>
        <option value="Barlow, sans-serif">Barlow</option>
        <option value="'Libre Franklin', sans-serif">Libre Franklin</option>
        <option value="'Bricolage Grotesque', sans-serif">Bricolage Grotesque</option>
        <option value="Lexend, sans-serif">Lexend</option>
        <option value="Archivo, sans-serif">Archivo</option>
        <option value="Saira, sans-serif">Saira</option>
      </optgroup>
      <optgroup label={t('properties.font.group.rounded')}>
        <option value="Comfortaa, sans-serif">Comfortaa</option>
        <option value="Nunito, sans-serif">Nunito</option>
        <option value="'Nunito Sans', sans-serif">Nunito Sans</option>
        <option value="Quicksand, sans-serif">Quicksand</option>
        <option value="Dosis, sans-serif">Dosis</option>
        <option value="'M PLUS Rounded 1c', sans-serif">M PLUS Rounded 1c</option>
        <option value="Jura, sans-serif">Jura</option>
      </optgroup>
      <optgroup label={t('properties.font.group.condensed')}>
        <option value="'Barlow Condensed', sans-serif">Barlow Condensed</option>
        <option value="'Asap Condensed', sans-serif">Asap Condensed</option>
        <option value="'Roboto Condensed', sans-serif">Roboto Condensed</option>
      </optgroup>
      <optgroup label={t('properties.font.group.serif')}>
        <option value="Georgia, serif">Georgia</option>
        <option value="'Times New Roman', serif">Times New Roman</option>
        <option value="'Playfair Display', serif">Playfair Display</option>
        <option value="Merriweather, serif">Merriweather</option>
        <option value="'STIX Two Text', serif">STIX Two Text</option>
        <option value="'EB Garamond', Georgia, serif">EB Garamond</option>
        <option value="'Computer Modern Serif', serif">Computer Modern</option>
        <option value="'Latin Modern Roman', serif">Latin Modern Roman</option>
      </optgroup>
      <optgroup label={t('properties.font.group.monospace')}>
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
      <optgroup label={t('properties.font.group.display')}>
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
  )
}

// What the inspector calls an element, at the top of its tabs: the element
// types properties.element.* names (in the language showing)
export function elementName(el) {
  if (el?.type === 'graph' && el.dims === 3) return tActive('properties.element.graph3d')
  const key = `properties.element.${el?.type}`
  const name = el?.type && /^\w+$/.test(el.type) ? tActive(key) : key
  if (name !== key) return name
  return el?.type ? el.type.charAt(0).toUpperCase() + el.type.slice(1) : tActive('properties.element.generic')
}

export default function PropertiesPanel({ slide, selectedElement, pluginInfo = null, onUpdatePlugin, onUpdateSlide, onUpdateElement, onUpdateWithGroup, onSelectElement, onDeleteElement, onBringForward, onSendBackward, onEditHtml, onEditCode, onEditLatex, onEditTikz, onEditGraph, onEditEquation, onEditFeynman, onEditCircuit, onEditLogic, onEditFreebody, onEditVenn, onEditTiming, onEditGantt, onEditChart, onEditMusic, onEditViewer, onEditOptics, onEditNeuralNet, onEditGeometry, onEditMolecule, onGraphPoll, onCiteElement, onEditP5, presentation, onUpdatePresentation, selectedElementIds, onDeleteSelectedElements, isTemplate = false, activeMathNode, onUpdateMathNode, onCloseMathNode, onPreviewSlide, currentSlideIndex, recordingState = null, onRecordState, tab: tabProp, onTabChange, theme = 'black', themeColors = null }) {
  // The inspector's tab, Format, Animate or Slide, as in Keynote; the editor
  // can choose it (Slide › Transition… opens Animate)
  const [ownTab, setOwnTab] = useState('format')
  const tab = tabProp || ownTab
  const chooseTab = id => { setOwnTab(id); onTabChange?.(id) }
  const t = useT()
  const [videoUploading, setVideoUploading] = useState(false)
  const [collapsed, setCollapsed] = useState({ advanced: true, slideGroup: true, transition: false, scroll: true, presentGrid: true, layoutGrid: true, axisLines: true, footer: false, customCss: true })
  const SectionHead = ({ k, children }) => (
    <h3 onClick={() => setCollapsed(p => ({ ...p, [k]: !p[k] }))} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', userSelect: 'none' }}>
      {children} <span style={{ fontSize: 10, opacity: 0.5 }}>{collapsed[k] ? '▸' : '▾'}</span>
    </h3>
  )
  const videoFileRef = useRef(null)
  const modelFileRef = useRef(null)
  const [modelUploading, setModelUploading] = useState(false)

  async function handleVideoUpload(file) {
    if (!file || !presentation?.id) return
    setVideoUploading(true)
    try {
      const result = await api.uploadFileToPresentation(presentation.id, file)
      if (result.url) onUpdateElement({ src: result.url })
    } catch (err) {
      alert(t('properties.uploadFailed', { message: err.message }))
    } finally {
      setVideoUploading(false)
    }
  }

  async function handleModelUpload(file) {
    if (!file || !presentation?.id) return
    if (!isModelFile(file.name)) { alert(t('properties.model.wrongFile')); return }
    setModelUploading(true)
    try {
      const result = await api.uploadFileToPresentation(presentation.id, file)
      if (result.url) onUpdateElement({ src: result.url, name: file.name })
    } catch (err) {
      alert(t('properties.uploadFailed', { message: err.message }))
    } finally {
      setModelUploading(false)
    }
  }

  if (!slide) {
    return (
      <div className="properties-panel">
        <div className="prop-section">
          <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>{t('properties.noSlide')}</p>
        </div>
      </div>
    )
  }

  // Render KaTeX preview HTML safely
  const mathPreviewHtml = activeMathNode ? (() => {
    try {
      return katex.renderToString(activeMathNode.latex || '', {
        displayMode: activeMathNode.display || false,
        throwOnError: false,
      })
    } catch (e) {
      return `<span style="color:#f87171;font-size:11px">${e.message}</span>`
    }
  })() : ''

  return (
    <div className="properties-panel">

      {/* ── Preview Slide ─────────────────────────────────────────────────── */}
      {onPreviewSlide && (
        <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)' }}>
          <button
            onClick={onPreviewSlide}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '6px 0', background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)', cursor: 'pointer', fontSize: 12, fontWeight: 500 }}
            title={t('properties.preview.title', { n: (currentSlideIndex ?? 0) + 1 })}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5,3 19,12 5,21"/></svg>
            {t('properties.preview.button', { n: (currentSlideIndex ?? 0) + 1 })}
          </button>
        </div>
      )}

      {/* ── Inline Math Node Editor ────────────────────────────────────────── */}
      {activeMathNode && (
        <div className="prop-section" style={{ borderBottom: '2px solid var(--accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h3 style={{ margin: 0 }}>{t('properties.math.title')}</h3>
            <button
              onClick={onCloseMathNode}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px 4px', fontSize: 14, lineHeight: 1 }}
              title={t('properties.math.close')}
            >✕</button>
          </div>

          {/* Live KaTeX preview */}
          <div
            style={{ background: '#0a0a14', border: '1px solid var(--border)', borderRadius: 6, padding: '10px 12px', marginBottom: 10, minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', overflow: 'auto', fontSize: 16 }}
            dangerouslySetInnerHTML={{ __html: mathPreviewHtml }}
          />

          {/* LaTeX source */}
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.math.source')}</div>
          <textarea
            value={activeMathNode.latex || ''}
            onChange={e => onUpdateMathNode({ latex: e.target.value })}
            style={{ width: '100%', minHeight: 80, background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '6px 8px', borderRadius: 4, fontSize: 12, fontFamily: "'Fira Code', 'JetBrains Mono', monospace", resize: 'vertical', boxSizing: 'border-box', marginBottom: 8, lineHeight: 1.5 }}
            spellCheck={false}
            placeholder="\frac{a}{b}"
            autoFocus
          />

          {/* Display mode toggle */}
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, cursor: 'pointer', userSelect: 'none' }}>
            <input
              type="checkbox"
              checked={activeMathNode.display || false}
              onChange={e => onUpdateMathNode({ display: e.target.checked })}
              style={{ accentColor: 'var(--accent)' }}
            />
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t('properties.math.display')}</span>
          </label>

          {/* Font size + color */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.math.fontSize')}</div>
              <input
                className="prop-input"
                type="number"
                placeholder="–"
                min={6}
                max={200}
                value={activeMathNode.fontSize ? parseInt(activeMathNode.fontSize, 10) || '' : ''}
                onChange={e => onUpdateMathNode({ fontSize: e.target.value ? `${e.target.value}px` : null })}
              />
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('common.color')}</div>
              <div style={{ display: 'flex', gap: 4 }}>
                <input
                  type="color"
                  value={/^#[0-9a-f]{6}$/i.test(activeMathNode.color || '') ? activeMathNode.color : '#ffffff'}
                  onChange={e => onUpdateMathNode({ color: e.target.value })}
                  style={{ width: 30, height: 28, borderRadius: 4, border: '1px solid var(--border)', cursor: 'pointer', padding: 1, flexShrink: 0, background: 'none' }}
                />
                <input
                  className="prop-input"
                  type="text"
                  placeholder="inherit"
                  value={activeMathNode.color || ''}
                  onChange={e => onUpdateMathNode({ color: e.target.value || null })}
                  style={{ fontSize: 11 }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Format, Animate and Slide, as in Keynote */}
      <div className="inspector-tabs" role="tablist" aria-label={t('properties.tabs.label')}>
        {[['format', t('properties.tabs.format')], ['animate', t('properties.tabs.animate')], ['slide', t('properties.tabs.slide')]].map(([id, label]) => (
          <button key={id} type="button" role="tab" id={`inspector-tab-${id}`} aria-selected={tab === id} aria-controls="inspector-panel"
            className={tab === id ? 'active' : undefined} onClick={() => chooseTab(id)}>
            {label}
          </button>
        ))}
      </div>
      <div id="inspector-panel" role="tabpanel" aria-labelledby={`inspector-tab-${tab}`}>

      {/* Format: what's selected. Text, Box, then Arrange */}
      {tab === 'format' && selectedElement && (
        <div className="prop-section">
          <h3>{elementName(selectedElement)}</h3>

          {selectedElementIds && selectedElementIds.length > 1 && (
            <div style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: 6, padding: '8px 10px', marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>📌 {t('properties.multi.selected', { count: selectedElementIds.length })}</span>
              <button className="btn btn-danger" style={{ fontSize: 11, padding: '3px 8px' }} onClick={onDeleteSelectedElements}>{t('properties.multi.deleteAll')}</button>
            </div>
          )}

          {selectedElement.type === 'text' && <h4 className="prop-subhead">{t('common.text')}</h4>}
          {/* Text spacing controls */}
          {selectedElement.type === 'text' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.text.lineHeight')}</div>
                <input className="prop-input" type="number" min={0.1} max={4} step={0.1}
                  value={selectedElement.lineHeight ?? 1.4}
                  onChange={e => onUpdateElement({ lineHeight: Number(e.target.value) })}
                />
              </div>
              <div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.text.letterSpacing')}</div>
                <input className="prop-input" type="number" min={-20} max={100} step={0.5}
                  value={selectedElement.letterSpacing ?? 0}
                  onChange={e => onUpdateElement({ letterSpacing: Number(e.target.value) })}
                />
              </div>
              <div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.text.wordSpacing')}</div>
                <input className="prop-input" type="number" min={-10} max={200} step={0.5}
                  value={selectedElement.wordSpacing ?? 0}
                  onChange={e => onUpdateElement({ wordSpacing: Number(e.target.value) })}
                />
              </div>
            </div>
          )}

          {/* HTML embed options */}
          {selectedElement.type === 'html' && (hasEmbedContent(selectedElement.content) ? (
            <div style={{ marginBottom: 10 }}>
              <button
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', fontSize: 12, marginBottom: 6 }}
                onClick={() => onEditHtml('content')}
              >
                {t('properties.html.editContent')}
              </button>
              <button
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center', fontSize: 12, marginBottom: 6 }}
                onClick={() => onEditHtml('code')}
              >
                {t('properties.html.editCode')}
              </button>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.html.formHint')}</p>
            </div>
          ) : (
            <div style={{ marginBottom: 10 }}>
              <button
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center', fontSize: 12, marginBottom: 6 }}
                onClick={() => onEditHtml('code')}
              >
                {t('properties.html.editCode')}
              </button>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.html.codeHint')}</p>
            </div>
          ))}

          {/* An embed's steps: clicks of the slide its script hears (utils/embedRuntime.js) */}
          {selectedElement.type === 'html' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }} title={t('properties.html.stepsTitle')}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.html.steps')}</div>
                <input className="prop-input" type="number" min={0} max={MAX_EMBED_STEPS} step={1} aria-label={t('properties.html.steps')}
                  value={htmlEmbedModel(selectedElement).steps}
                  onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 0 && n <= MAX_EMBED_STEPS) onUpdateElement({ steps: n }) }}
                  style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
              </div>
              {htmlEmbedModel(selectedElement).steps > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.steps.firstStep')}</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1} aria-label={t('properties.steps.firstStep')}
                    value={htmlEmbedModel(selectedElement).stepStart}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
            </div>
          )}

          {selectedElement.type === 'p5' && (
            <div style={{ marginBottom: 10 }}>
              <button
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center', fontSize: 12, marginBottom: 6 }}
                onClick={onEditP5}
              >
                {t('properties.p5.edit')}
              </button>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.p5.hint')}</p>
            </div>
          )}

          {/* Feynman diagram */}
          {selectedElement.type === 'feynman' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditFeynman?.()}>
                {t('properties.feynman.edit')}
              </button>
              <CopyTikzButton tikz={feynmanTikz(selectedElement)} label={t('properties.copy.as', { format: 'TikZ-Feynman' })} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.diagram.lines')}</div>
                <input type="color" value={selectedElement.color || '#ffffff'} title={t('properties.diagram.lineColor')}
                  onChange={e => onUpdateElement({ color: e.target.value })}
                  style={{ width: 28, height: 22, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
              </div>
              {feynmanSteps(selectedElement).length > 0 && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.steps.firstStep')}</div>
                    <input className="prop-input" type="number" min={1} max={1000} step={1}
                      value={selectedElement.stepStart || 1}
                      onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                      style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <input type="checkbox" checked={selectedElement.dimPast !== false} onChange={e => onUpdateElement({ dimPast: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                    {t('properties.steps.fadeEarlier')}
                  </label>
                </>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>{t('properties.feynman.hint')}</p>
            </div>
          )}

          {/* Circuit diagram */}
          {selectedElement.type === 'circuit' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditCircuit?.()}>
                {t('properties.circuit.edit')}
              </button>
              <CopyTikzButton tikz={circuitTikz(selectedElement)} label={t('properties.copy.as', { format: 'CircuiTikZ' })} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.diagram.lines')}</div>
                <input type="color" value={selectedElement.color || '#ffffff'} title={t('properties.diagram.lineColor')}
                  onChange={e => onUpdateElement({ color: e.target.value })}
                  style={{ width: 28, height: 22, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
                <select className="prop-input" value={selectedElement.symbols === 'iec' ? 'iec' : 'us'} onChange={e => onUpdateElement({ symbols: e.target.value })} style={{ flex: 1, fontSize: 11 }} aria-label={t('properties.diagram.symbols')}>
                  <option value="us">{t('properties.diagram.usSymbols')}</option>
                  <option value="iec">{t('properties.diagram.iecSymbols')}</option>
                </select>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <input type="checkbox" checked={selectedElement.flow !== false} onChange={e => onUpdateElement({ flow: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                {t('properties.circuit.flow')}
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <input type="checkbox" checked={selectedElement.readings !== false} onChange={e => onUpdateElement({ readings: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                {t('properties.circuit.readings')}
              </label>
              {circuitSteps(selectedElement).length > 0 && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.steps.firstStep')}</div>
                    <input className="prop-input" type="number" min={1} max={1000} step={1}
                      value={selectedElement.stepStart || 1}
                      onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                      style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <input type="checkbox" checked={!!selectedElement.dimPast} onChange={e => onUpdateElement({ dimPast: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                    {t('properties.steps.fadeEarlier')}
                  </label>
                </>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>{t('properties.circuit.hint')}</p>
            </div>
          )}

          {/* Logic diagram */}
          {selectedElement.type === 'logic' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditLogic?.()}>
                {t('properties.logic.edit')}
              </button>
              <CopyTikzButton tikz={logicTikz(selectedElement)} label={t('properties.copy.as', { format: 'CircuiTikZ' })} />
              <CopyTikzButton tikz={logicTableLatex(selectedElement).startsWith('%') ? '' : logicTableLatex(selectedElement)} label={t('properties.copy.truthTable')} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.diagram.lines')}</div>
                <input type="color" value={selectedElement.color || '#ffffff'} title={t('properties.diagram.lineColor')}
                  onChange={e => onUpdateElement({ color: e.target.value })}
                  style={{ width: 28, height: 22, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
                <select className="prop-input" value={selectedElement.symbols === 'iec' ? 'iec' : 'us'} onChange={e => onUpdateElement({ symbols: e.target.value })} style={{ flex: 1, fontSize: 11 }} aria-label={t('properties.diagram.symbols')}>
                  <option value="us">{t('properties.diagram.usSymbols')}</option>
                  <option value="iec">{t('properties.diagram.iecSymbols')}</option>
                </select>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <input type="checkbox" checked={selectedElement.values !== false} onChange={e => onUpdateElement({ values: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                {t('properties.logic.values')}
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <input type="checkbox" checked={!!selectedElement.table} onChange={e => onUpdateElement({ table: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                {t('properties.logic.table')}
              </label>
              {logicSteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.steps.firstStep')}</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>{t('properties.logic.hint')}</p>
            </div>
          )}

          {/* Free-body diagram */}
          {selectedElement.type === 'periodic' && (
            <PeriodicProperties element={selectedElement} onUpdateElement={onUpdateElement} />
          )}

          {selectedElement.type === 'harmonics' && (
            <HarmonicsProperties key={selectedElement.id} element={selectedElement} onUpdateElement={onUpdateElement} />
          )}

          {selectedElement.type === 'freebody' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditFreebody?.()}>
                {t('properties.freebody.edit')}
              </button>
              <CopyTikzButton tikz={freebodyTikz(selectedElement)} label={t('properties.copy.as', { format: 'TikZ' })} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.diagram.lines')}</div>
                <input type="color" value={selectedElement.color || '#ffffff'} title={t('properties.diagram.lineColor')}
                  onChange={e => onUpdateElement({ color: e.target.value })}
                  style={{ width: 28, height: 22, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <input type="checkbox" checked={!!selectedElement.values} onChange={e => onUpdateElement({ values: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                {t('properties.freebody.values')}
              </label>
              {freebodySteps(selectedElement).length > 0 && (
                <>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <input type="checkbox" checked={!!selectedElement.dimPast} onChange={e => onUpdateElement({ dimPast: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                    {t('properties.steps.dimEarlier')}
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.steps.firstStep')}</div>
                    <input className="prop-input" type="number" min={1} max={1000} step={1}
                      value={selectedElement.stepStart || 1}
                      onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                      style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                  </div>
                </>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>{t('properties.freebody.hint')}</p>
            </div>
          )}

          {/* Timing diagram */}
          {selectedElement.type === 'timing' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditTiming?.()}>
                {t('properties.timing.edit')}
              </button>
              <CopyTikzButton tikz={selectedElement.source || ''} label={t('properties.copy.as', { format: 'WaveJSON' })} />
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.diagram.colors')}</div>
                <select className="prop-input" value={selectedElement.theme === 'light' ? 'light' : 'dark'} onChange={e => onUpdateElement({ theme: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="dark">{t('properties.diagram.forDark')}</option>
                  <option value="light">{t('properties.diagram.forLight')}</option>
                </select>
              </div>
              {timingSteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.steps.firstStep')}</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>{t('properties.timing.hint')}</p>
            </div>
          )}

          {/* Poll */}
          {selectedElement.type === 'poll' && <PollSettings element={selectedElement} onUpdate={onUpdateElement} onGraphAnswers={onGraphPoll} slides={presentation?.slides} />}

          {/* Gantt chart */}
          {selectedElement.type === 'gantt' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditGantt?.()}>
                {t('properties.gantt.edit')}
              </button>
              <CopyTikzButton tikz={ganttMermaid(selectedElement.source)} label={t('properties.copy.as', { format: 'Mermaid' })} />
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.diagram.colors')}</div>
                <select className="prop-input" value={selectedElement.theme === 'light' ? 'light' : 'dark'} onChange={e => onUpdateElement({ theme: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="dark">{t('properties.diagram.forDark')}</option>
                  <option value="light">{t('properties.diagram.forLight')}</option>
                </select>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.diagram.build')}</div>
                <select className="prop-input" value={selectedElement.reveal || 'none'} onChange={e => onUpdateElement({ reveal: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="none">{t('properties.diagram.allAtOnce')}</option>
                  <option value="task">{t('properties.gantt.byTask')}</option>
                  <option value="section">{t('properties.gantt.bySection')}</option>
                </select>
              </div>
              {ganttSteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.steps.firstStep')}</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>{t('properties.gantt.hint')}</p>
            </div>
          )}

          {/* Bar, line, waterfall or pie chart */}
          {selectedElement.type === 'chart' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditChart?.()}>
                {t(`properties.chart.edit.${CHART_NAMES[selectedElement.kind] ? selectedElement.kind : 'bar'}`)}
              </button>
              <CopyTikzButton tikz={chartCsv(selectedElement.source)} label={t('properties.copy.as', { format: 'CSV' })} />
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.diagram.colors')}</div>
                <select className="prop-input" value={selectedElement.theme === 'light' ? 'light' : 'dark'} onChange={e => onUpdateElement({ theme: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="dark">{t('properties.diagram.forDark')}</option>
                  <option value="light">{t('properties.diagram.forLight')}</option>
                </select>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.diagram.build')}</div>
                <select className="prop-input" value={selectedElement.reveal || 'none'} onChange={e => onUpdateElement({ reveal: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="none">{t('properties.diagram.allAtOnce')}</option>
                  <option value="item">{t(selectedElement.kind === 'pie' ? 'properties.chart.bySlice' : selectedElement.kind === 'line' ? 'properties.chart.byPoint' : selectedElement.kind === 'waterfall' ? 'properties.chart.byBar' : 'properties.chart.byCategory')}</option>
                  {(selectedElement.kind === 'bar' || selectedElement.kind === 'line' || !selectedElement.kind) && <option value="series">{t(selectedElement.kind === 'line' ? 'properties.chart.byLine' : 'properties.chart.bySeries')}</option>}
                </select>
              </div>
              {chartSteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.steps.firstStep')}</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>{t('properties.chart.hint')}</p>
            </div>
          )}

          {/* Music notation */}
          {selectedElement.type === 'music' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditMusic?.()}>
                {t('properties.music.edit')}
              </button>
              <CopyTikzButton tikz={selectedElement.source || ''} label={t('properties.copy.as', { format: 'ABC' })} />
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.diagram.colors')}</div>
                <select className="prop-input" value={selectedElement.theme === 'light' ? 'light' : 'dark'} onChange={e => onUpdateElement({ theme: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="dark">{t('properties.diagram.forDark')}</option>
                  <option value="light">{t('properties.diagram.forLight')}</option>
                </select>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.music.noteNames')}</div>
                <select className="prop-input" value={selectedElement.noteNames || 'none'} onChange={e => onUpdateElement({ noteNames: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="none">{t('common.none')}</option>
                  <option value="letters">{t('properties.music.letters')}</option>
                  <option value="solfege">{t('properties.music.solfege')}</option>
                </select>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.diagram.build')}</div>
                <select className="prop-input" value={selectedElement.reveal || 'none'} onChange={e => onUpdateElement({ reveal: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="none">{t('properties.diagram.allAtOnce')}</option>
                  <option value="measure">{t('properties.music.byMeasure')}</option>
                  <option value="line">{t('properties.music.byLine')}</option>
                </select>
              </div>
              {musicSteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.steps.firstStep')}</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                <input type="checkbox" checked={selectedElement.player !== false} onChange={e => onUpdateElement({ player: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> {t('properties.music.player')}
              </label>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>{t('properties.music.hint')}</p>
            </div>
          )}

          {/* Image viewer */}
          {selectedElement.type === 'imageviewer' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditViewer?.()}>
                {t('properties.viewer.edit')}
              </button>
              {viewerSteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.steps.firstView')}</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
                {t(viewerSteps(selectedElement).length > 0 ? 'properties.viewer.hintSteps' : 'properties.viewer.hint', {
                  mode: t(`properties.viewer.mode.${VIEWER_MODES.some(([id]) => id === selectedElement.mode) ? selectedElement.mode : 'zoom'}`),
                  count: viewerSteps(selectedElement).length,
                })}
              </p>
            </div>
          )}

          {/* Ray diagram */}
          {selectedElement.type === 'raydiagram' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditOptics?.()}>
                {t('properties.ray.edit')}
              </button>
              <CopyTikzButton tikz={opticsTikz(selectedElement)} />
              {opticsSteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.steps.firstStep')}</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>{t('properties.ray.hint')}</p>
            </div>
          )}

          {/* Neural network */}
          {selectedElement.type === 'neuralnet' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditNeuralNet?.()}>
                {t('properties.neuralnet.edit')}
              </button>
              {neuralNetSteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.steps.firstStep')}</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>{t('properties.neuralnet.hint')}</p>
            </div>
          )}

          {/* Geometry construction */}
          {selectedElement.type === 'geometry' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditGeometry?.()}>
                {t('properties.geometry.edit')}
              </button>
              <CopyTikzButton tikz={geometryTikz(selectedElement)} label={t('properties.copy.as', { format: 'tkz-euclide' })} />
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.diagram.colors')}</div>
                <select className="prop-input" value={selectedElement.theme === 'light' ? 'light' : 'dark'} onChange={e => onUpdateElement({ theme: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="dark">{t('properties.diagram.forDark')}</option>
                  <option value="light">{t('properties.diagram.forLight')}</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={!!selectedElement.axes} onChange={e => onUpdateElement({ axes: e.target.checked })} /> {t('properties.geometry.axes')}
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={!!selectedElement.grid} onChange={e => onUpdateElement({ grid: e.target.checked })} /> {t('properties.geometry.grid')}
                </label>
              </div>
              {geometrySteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.steps.firstStep')}</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>{t('properties.geometry.hint')}</p>
            </div>
          )}

          {/* Venn diagram */}
          {selectedElement.type === 'venn' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditVenn?.()}>
                {t('properties.venn.edit')}
              </button>
              <CopyTikzButton tikz={vennTikz(selectedElement)} label={t('properties.copy.as', { format: 'TikZ' })} />
              <CopyTikzButton tikz={vennExprTex(selectedElement)} label={t('properties.copy.expression')} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.diagram.lines')}</div>
                <input type="color" value={selectedElement.color || '#ffffff'} title={t('properties.diagram.lineColor')}
                  onChange={e => onUpdateElement({ color: e.target.value })}
                  style={{ width: 28, height: 22, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
              </div>
              {vennSteps(selectedElement).length > 0 && (
                <>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <input type="checkbox" checked={!!selectedElement.dimPast} onChange={e => onUpdateElement({ dimPast: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                    {t('properties.steps.dimEarlier')}
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.steps.firstStep')}</div>
                    <input className="prop-input" type="number" min={1} max={1000} step={1}
                      value={selectedElement.stepStart || 1}
                      onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                      style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                  </div>
                </>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>{t('properties.venn.hint')}</p>
            </div>
          )}

          {/* TikZ diagram */}
          {selectedElement.type === 'tikz' && (
            <div style={{ marginBottom: 10, display: 'grid', gap: 6 }}>
              <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 12 }} onClick={onEditTikz}>
                {t('properties.tikz.edit')}
              </button>
              <CopyTikzButton tikz={selectedElement.tikz} />
            </div>
          )}

          {/* LaTeX / TikZ options */}
          {selectedElement.type === 'latex' && (
            <div style={{ marginBottom: 10 }}>
              <button
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center', fontSize: 12, marginBottom: 6 }}
                onClick={onEditLatex}
              >
                {t('properties.latex.edit')}
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('common.size')}</div>
                  <input className="prop-input" type="number" min={8} max={80} step={1}
                    value={selectedElement.fontSize || 20}
                    onChange={e => onUpdateElement({ fontSize: Number(e.target.value) || 20 })}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('common.color')}</div>
                  <input type="color" value={selectedElement.textColor || '#ffffff'}
                    onChange={e => onUpdateElement({ textColor: e.target.value })}
                    style={{ width: 28, height: 22, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
                </div>
              </div>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.latex.hint')}</p>
            </div>
          )}

          {/* Text Path options */}
          {selectedElement.type === 'textpath' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.textpath.content')}</div>
              <textarea
                value={selectedElement.content || ''}
                onChange={e => onUpdateElement({ content: e.target.value })}
                style={{ width: '100%', minHeight: 48, background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '6px 8px', borderRadius: 4, fontSize: 12, resize: 'vertical', boxSizing: 'border-box', marginBottom: 8 }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.textpath.angle')}</div>
                  <input className="prop-input" type="number" min={-85} max={85} step={1}
                    value={selectedElement.angle ?? 15}
                    onChange={e => {
                      const angle = Math.max(-85, Math.min(85, Number(e.target.value) || 0))
                      const fs = selectedElement.fontSize || 64
                      const w = selectedElement.width || 500
                      const dy = Math.abs(w * Math.tan((angle * Math.PI) / 180))
                      onUpdateElement({ angle, height: Math.ceil(dy + fs * 2.4) })
                    }}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.text.fontSize')}</div>
                  <input className="prop-input" type="number" min={8} max={300}
                    value={selectedElement.fontSize || 64}
                    onChange={e => {
                      const fontSize = Math.max(8, Number(e.target.value) || 64)
                      const angle = selectedElement.angle ?? 0
                      const w = selectedElement.width || 500
                      const dy = Math.abs(w * Math.tan((angle * Math.PI) / 180))
                      onUpdateElement({ fontSize, height: Math.ceil(dy + fontSize * 2.4) })
                    }}
                  />
                </div>
              </div>
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.text.fontFamily')}</div>
                <FontFamilySelect value={selectedElement.fontFamily} onChange={fontFamily => onUpdateElement({ fontFamily })} globalFont={deckTextFont(presentation?.globalFont, presentation?.theme)} />
              </div>
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('common.color')}</div>
                <input type="color" value={selectedElement.color || '#ffffff'}
                  onChange={e => onUpdateElement({ color: e.target.value })}
                  style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, padding: 2, background: 'none', cursor: 'pointer' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.text.lineHeight')}</div>
                  <input className="prop-input" type="number" min={0.1} max={4} step={0.1}
                    value={selectedElement.lineHeight ?? 1.35}
                    onChange={e => onUpdateElement({ lineHeight: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.text.letterSpacing')}</div>
                  <input className="prop-input" type="number" min={-20} max={100} step={0.5}
                    value={selectedElement.letterSpacing || 0}
                    onChange={e => onUpdateElement({ letterSpacing: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.text.wordSpacing')}</div>
                  <input className="prop-input" type="number" min={-10} max={200} step={0.5}
                    value={selectedElement.wordSpacing || 0}
                    onChange={e => onUpdateElement({ wordSpacing: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.text.weight')}</div>
                  <select className="prop-input" value={selectedElement.fontWeight || 'normal'} onChange={e => onUpdateElement({ fontWeight: e.target.value })}>
                    <option value="100">{t('properties.text.weights.thin')}</option>
                    <option value="300">{t('properties.text.weights.light')}</option>
                    <option value="normal">{t('properties.text.weights.normal')}</option>
                    <option value="500">{t('properties.text.weights.medium')}</option>
                    <option value="700">{t('properties.text.weights.bold')}</option>
                    <option value="900">{t('properties.text.weights.black')}</option>
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.text.style')}</div>
                  <select className="prop-input" value={selectedElement.fontStyle || 'normal'} onChange={e => onUpdateElement({ fontStyle: e.target.value })}>
                    <option value="normal">{t('properties.text.styles.normal')}</option>
                    <option value="italic">{t('properties.text.styles.italic')}</option>
                    <option value="oblique">{t('properties.text.styles.oblique')}</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.textpath.alignment')}</div>
                  <select className="prop-input" value={selectedElement.textAnchor || 'start'} onChange={e => onUpdateElement({ textAnchor: e.target.value })}>
                    <option value="start">{t('properties.textpath.anchor.start')}</option>
                    <option value="middle">{t('properties.textpath.anchor.middle')}</option>
                    <option value="end">{t('properties.textpath.anchor.end')}</option>
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.textpath.offset')}</div>
                  <input className="prop-input" type="number" min={0} max={100}
                    value={selectedElement.startOffset || 0}
                    onChange={e => onUpdateElement({ startOffset: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
                  />
                </div>
              </div>
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.textpath.pathShape')}</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
                  {[
                    { value: undefined, label: t('properties.textpath.shape.line') },
                    { value: 'arc', label: t('properties.textpath.shape.arc') },
                    { value: 'circle', label: t('properties.textpath.shape.circle') },
                    { value: 'wave', label: t('properties.textpath.shape.wave') },
                  ].map(opt => (
                    <button key={opt.value || 'line'}
                      onClick={() => onUpdateElement({ pathShape: opt.value || null })}
                      style={{
                        padding: '4px 0', fontSize: 10, borderRadius: 4, cursor: 'pointer', border: '1px solid var(--border)',
                        background: (selectedElement.pathShape || undefined) === opt.value ? 'var(--accent)' : 'var(--bg-hover)',
                        color: (selectedElement.pathShape || undefined) === opt.value ? '#fff' : 'var(--text-secondary)',
                      }}
                    >{opt.label}</button>
                  ))}
                </div>
                {selectedElement.pathShape === 'arc' && (
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
                    {t('properties.textpath.arcHint')}
                  </div>
                )}
                {selectedElement.pathShape === 'circle' && (
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
                    {t('properties.textpath.circleHint')}
                  </div>
                )}
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer', marginBottom: 8 }}>
                <input type="checkbox" checked={selectedElement.showPath !== false}
                  onChange={e => onUpdateElement({ showPath: e.target.checked })}
                  style={{ accentColor: 'var(--accent)' }}
                />
                {t('properties.textpath.showPath')}
              </label>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.textpath.pathPosition')}</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, marginBottom: 4 }}>
                  {[
                    { value: 'bottom', label: t('properties.textpath.side.base') },
                    { value: 'left',   label: t('properties.textpath.side.mid') },
                    { value: 'top',    label: t('properties.textpath.side.cap') },
                    { value: 'right',  label: t('properties.textpath.side.below') },
                    { value: 'leftedge',  label: t('properties.textpath.side.leftEdge') },
                    { value: 'rightedge', label: t('properties.textpath.side.rightEdge') },
                  ].map(opt => (
                    <button key={opt.value}
                      onClick={() => onUpdateElement({ pathSide: opt.value })}
                      style={{
                        padding: '4px 0', fontSize: 11, borderRadius: 4, cursor: 'pointer', border: '1px solid var(--border)',
                        background: (selectedElement.pathSide || 'bottom') === opt.value ? 'var(--accent)' : 'var(--bg-hover)',
                        color: (selectedElement.pathSide || 'bottom') === opt.value ? '#fff' : 'var(--text-secondary)',
                      }}
                    >{opt.label}</button>
                  ))}
                </div>
                {(selectedElement.pathSide === 'leftedge' || selectedElement.pathSide === 'rightedge') && (
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.4 }}>
                    {t('properties.textpath.edgeHint')}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3D Text options */}
          {selectedElement.type === 'text3d' && (() => {
            const val = key => selectedElement[key] ?? TEXT3D_DEFAULTS[key]
            const slider = (key, label, unit, step = 1, min = TEXT3D_LIMITS[key][0]) => (
              <div style={{ marginBottom: 6 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{label}: {val(key)}{unit}</div>
                <input type="range" min={min} max={TEXT3D_LIMITS[key][1]} step={step} value={val(key)}
                  onChange={e => onUpdateElement({ [key]: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--accent)' }} />
              </div>
            )
            const presetOn = p => ['rotateX', 'rotateY', 'perspective'].every(k => val(k) === p[k])
            const extruded = val('depth') > 0
            const choice = on => ({
              padding: '4px 0', fontSize: 10, borderRadius: 4, cursor: 'pointer', border: '1px solid var(--border)',
              background: on ? 'var(--accent)' : 'var(--bg-hover)', color: on ? '#fff' : 'var(--text-secondary)',
            })
            return (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.textpath.content')}</div>
              <textarea
                id="text3d-content"
                value={selectedElement.content || ''}
                onChange={e => onUpdateElement({ content: e.target.value })}
                style={{ width: '100%', minHeight: 48, background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '6px 8px', borderRadius: 4, fontSize: 12, resize: 'vertical', boxSizing: 'border-box', marginBottom: 8 }}
              />
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.text.style')}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginBottom: 8 }}>
                <button style={choice(!extruded)} onClick={() => onUpdateElement({ depth: 0 })}>{t('properties.text3d.flat')}</button>
                <button style={choice(extruded)} onClick={() => { if (!extruded) onUpdateElement({ depth: TEXT3D_EXTRUDED_DEPTH }) }}>{t('properties.text3d.extruded')}</button>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.text3d.angle')}</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, marginBottom: 4 }}>
                {TEXT3D_PRESETS.map(({ id, label, ...angle }) => (
                  <button key={id} onClick={() => onUpdateElement(angle)} style={choice(presetOn(angle))}>{t(`properties.text3d.preset.${id}`)}</button>
                ))}
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 8 }}>{t('properties.text3d.dragHint')}</div>
              {extruded && slider('depth', t('properties.text3d.depth'), 'px', 1, 1)}
              {slider('rotateY', t('properties.text3d.turn'), '°')}
              {slider('rotateX', t('properties.text3d.lean'), '°')}
              {slider('perspective', t('properties.text3d.perspective'), 'px', 10)}
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: -2, marginBottom: 8 }}>{t('properties.text3d.perspectiveHint')}</div>
              <div style={{ display: 'grid', gridTemplateColumns: extruded ? '1fr 1fr' : '1fr', gap: 8, marginBottom: extruded ? 6 : 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{extruded ? t('properties.text3d.face') : t('common.color')}</div>
                  <input type="color" value={val('color')}
                    onChange={e => onUpdateElement({ color: e.target.value })}
                    style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, padding: 2, background: 'none', cursor: 'pointer' }} />
                </div>
                {extruded && (
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.text3d.sides')}</div>
                    <input type="color" value={val('sideColor')}
                      onChange={e => onUpdateElement({ sideColor: e.target.value })}
                      style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, padding: 2, background: 'none', cursor: 'pointer' }} />
                  </div>
                )}
              </div>
              {extruded && (
                <div style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.text3d.sideShade', { n: Math.round(val('sideShade') * 100) })}</div>
                  <input type="range" min={0} max={100} value={Math.round(val('sideShade') * 100)}
                    onChange={e => onUpdateElement({ sideShade: Number(e.target.value) / 100 })}
                    style={{ width: '100%', accentColor: 'var(--accent)' }} />
                </div>
              )}
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.text.fontFamily')}</div>
                <FontFamilySelect value={selectedElement.fontFamily} onChange={fontFamily => onUpdateElement({ fontFamily })} globalFont={deckTextFont(presentation?.globalFont, presentation?.theme)} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('common.size')}</div>
                  <input className="prop-input" type="number" min={TEXT3D_LIMITS.fontSize[0]} max={TEXT3D_LIMITS.fontSize[1]}
                    value={val('fontSize')}
                    onChange={e => onUpdateElement({ fontSize: Number(e.target.value) || TEXT3D_DEFAULTS.fontSize })} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.text.weight')}</div>
                  <select className="prop-input" value={String(val('fontWeight'))} onChange={e => onUpdateElement({ fontWeight: e.target.value })}>
                    <option value="100">{t('properties.text.weights.thin')}</option>
                    <option value="300">{t('properties.text.weights.light')}</option>
                    <option value="400">{t('properties.text.weights.normal')}</option>
                    <option value="500">{t('properties.text.weights.medium')}</option>
                    <option value="700">{t('properties.text.weights.bold')}</option>
                    <option value="800">{t('properties.text.weights.extraBold')}</option>
                    <option value="900">{t('properties.text.weights.black')}</option>
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.text.style')}</div>
                  <select className="prop-input" value={val('fontStyle')} onChange={e => onUpdateElement({ fontStyle: e.target.value })}>
                    <option value="normal">{t('properties.text.styles.normal')}</option>
                    <option value="italic">{t('properties.text.styles.italic')}</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.text.letterSpacing')}</div>
                  <input className="prop-input" type="number" min={TEXT3D_LIMITS.letterSpacing[0]} max={TEXT3D_LIMITS.letterSpacing[1]} step={0.5}
                    value={val('letterSpacing')}
                    onChange={e => onUpdateElement({ letterSpacing: Number(e.target.value) })} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.text.lineHeight')}</div>
                  <input className="prop-input" type="number" min={TEXT3D_LIMITS.lineHeight[0]} max={TEXT3D_LIMITS.lineHeight[1]} step={0.1}
                    value={val('lineHeight')}
                    onChange={e => onUpdateElement({ lineHeight: Number(e.target.value) })} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.text.align')}</div>
                  <select className="prop-input" value={val('textAlign')} onChange={e => onUpdateElement({ textAlign: e.target.value })}>
                    <option value="left">{t('common.left')}</option>
                    <option value="center">{t('common.center')}</option>
                    <option value="right">{t('common.right')}</option>
                  </select>
                </div>
              </div>
            </div>
            )
          })()}

          {/* Markdown options */}
          {selectedElement.type === 'markdown' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.markdown.content')}</div>
              <textarea
                value={selectedElement.content || ''}
                onChange={e => onUpdateElement({ content: e.target.value })}
                style={{ width: '100%', minHeight: 120, background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '6px 8px', borderRadius: 4, fontSize: 11, fontFamily: 'monospace', resize: 'vertical', boxSizing: 'border-box' }}
                spellCheck={false}
              />
            </div>
          )}

          {/* Callout options */}
          {selectedElement.type === 'callout' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.callout.number')}</div>
                  <input className="prop-input" type="number" min="1" max="99"
                    value={selectedElement.calloutNumber || 1}
                    onChange={e => onUpdateElement({ calloutNumber: Number(e.target.value) })} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.text.fontSize')}</div>
                  <input className="prop-input" type="number" min="8" max="48"
                    value={selectedElement.fontSize || 16}
                    onChange={e => onUpdateElement({ fontSize: Number(e.target.value) })} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.callout.bgColor')}</div>
                  <input type="color" style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)', cursor: 'pointer' }}
                    value={selectedElement.calloutColor || '#ef4444'}
                    onChange={e => onUpdateElement({ calloutColor: e.target.value })} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.text.textColor')}</div>
                  <input type="color" style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)', cursor: 'pointer' }}
                    value={selectedElement.calloutTextColor || '#ffffff'}
                    onChange={e => onUpdateElement({ calloutTextColor: e.target.value })} />
                </div>
              </div>
            </div>
          )}

          {/* Icon options */}
          {selectedElement.type === 'icon' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('common.color')}</div>
                  <input type="color" style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)', cursor: 'pointer' }}
                    value={selectedElement.iconColor || '#ffffff'}
                    onChange={e => onUpdateElement({ iconColor: e.target.value })} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.shape.stroke')}</div>
                  <input className="prop-input" type="number" min="0.5" max="4" step="0.5"
                    value={selectedElement.iconStrokeWidth || 2}
                    onChange={e => onUpdateElement({ iconStrokeWidth: Number(e.target.value) })} />
                </div>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.icon.name', { name: selectedElement.iconName || 'Star' })}</div>
            </div>
          )}

          {/* Code block options */}
          {selectedElement.type === 'code' && (
            <div style={{ marginBottom: 10 }}>
              <button
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center', fontSize: 12, marginBottom: 8 }}
                onClick={onEditCode}
              >
                {t('properties.code.edit')}
              </button>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.code.language')}</div>
                  <select className="prop-input" style={{ padding: '4px 6px' }}
                    value={selectedElement.language || 'plaintext'}
                    onChange={e => onUpdateElement({ language: e.target.value })}
                  >
                    {CODE_LANGUAGES.map(l => <option key={l.id} value={l.id}>{l.id === 'plaintext' ? t('properties.code.plainText') : l.label}</option>)}
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.text.fontSize')}</div>
                  <input className="prop-input" type="number" min="8" max="32" step="1"
                    value={selectedElement.fontSize || 14}
                    onChange={e => onUpdateElement({ fontSize: Math.max(8, Math.min(32, Number(e.target.value) || 14)) })}
                  />
                </div>
              </div>
              <div style={{ marginTop: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.roundCorners', { n: selectedElement.borderRadius || 0 })}</div>
                <input type="range" min="0" max="50" value={selectedElement.borderRadius || 0}
                  onChange={e => onUpdateElement({ borderRadius: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--accent)' }} />
              </div>
            </div>
          )}

          {/* Image-specific options */}
          {selectedElement.type === 'image' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.image.objectFit')}</div>
              <select className="prop-input" value={selectedElement.objectFit || 'contain'} onChange={e => onUpdateElement({ objectFit: e.target.value })} style={{ padding: '4px 6px', marginBottom: 10 }}>
                {['contain', 'cover', 'fill', 'none'].map(v => <option key={v} value={v}>{t(`properties.image.fit.${v}`)}</option>)}
              </select>
              <div style={{ marginBottom: 6 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.image.brightness', { n: selectedElement.filterBrightness ?? 100 })}</div>
                <input type="range" min="0" max="200" value={selectedElement.filterBrightness ?? 100}
                  onChange={e => onUpdateElement({ filterBrightness: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--accent)' }} />
              </div>
              <div style={{ marginBottom: 6 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.image.contrast', { n: selectedElement.filterContrast ?? 100 })}</div>
                <input type="range" min="0" max="200" value={selectedElement.filterContrast ?? 100}
                  onChange={e => onUpdateElement({ filterContrast: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--accent)' }} />
              </div>
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.image.grayscale', { n: selectedElement.filterGrayscale ?? 0 })}</div>
                <input type="range" min="0" max="100" value={selectedElement.filterGrayscale ?? 0}
                  onChange={e => onUpdateElement({ filterGrayscale: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--accent)' }} />
              </div>
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.roundCorners', { n: selectedElement.borderRadius || 0 })}</div>
                <input type="range" min="0" max="100" value={selectedElement.borderRadius || 0}
                  onChange={e => onUpdateElement({ borderRadius: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--accent)' }} />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)', cursor: 'pointer', marginBottom: 8 }}>
                <input type="checkbox" checked={!!selectedElement.clickToExpand}
                  onChange={e => onUpdateElement({ clickToExpand: e.target.checked })}
                  style={{ accentColor: 'var(--accent)' }} />
                {t('properties.image.clickToExpand')}
              </label>
              <div style={{ marginBottom: 4 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.image.popup')}</div>
                <textarea className="prop-input" rows={2} placeholder={t('properties.image.popupPlaceholder')}
                  value={selectedElement.popupText || ''}
                  onChange={e => onUpdateElement({ popupText: e.target.value || null })}
                  style={{ width: '100%', resize: 'vertical', fontSize: 11, padding: '4px 6px', fontFamily: 'inherit' }} />
              </div>
              {selectedElement.popupText && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 4 }}>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.image.popupPosition')}</div>
                    <select className="prop-input" value={selectedElement.popupPosition || 'below'}
                      onChange={e => onUpdateElement({ popupPosition: e.target.value })}
                      style={{ padding: '4px 6px' }}>
                      <option value="below">{t('properties.image.popupBelow')}</option>
                      <option value="center">{t('properties.image.popupCenter')}</option>
                      <option value="side">{t('properties.image.popupSide')}</option>
                    </select>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.image.popupFontSize')}</div>
                    <input type="number" className="prop-input" min="8" max="48" step="1"
                      value={selectedElement.popupFontSize || 15}
                      onChange={e => onUpdateElement({ popupFontSize: Number(e.target.value) || 15 })}
                      style={{ padding: '4px 6px', width: '100%' }} />
                  </div>
                </div>
              )}
              <CitationFields element={selectedElement} bibliography={presentation?.bibliography || []} onUpdate={onUpdateElement} />
            </div>
          )}

          {/* Shape-specific options */}
          {selectedElement?.type === 'shape' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
                {selectedElement.shape !== 'line' && (
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.shape.fill')}</div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <input type="color"
                        style={{ flex: 1, height: 28, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)', cursor: selectedElement.fill === 'none' ? 'not-allowed' : 'pointer', opacity: selectedElement.fill === 'none' ? 0.35 : 1 }}
                        value={selectedElement.fill === 'none' || !selectedElement.fill ? '#6366f1' : selectedElement.fill}
                        disabled={selectedElement.fill === 'none'}
                        onChange={e => onUpdateElement({ fill: e.target.value })}
                      />
                      <button
                        title={t('properties.shape.transparentFill')}
                        onClick={() => onUpdateElement({ fill: selectedElement.fill === 'none' ? '#6366f1' : 'none' })}
                        style={{
                          width: 28, height: 28, flexShrink: 0, borderRadius: 4, cursor: 'pointer',
                          border: selectedElement.fill === 'none' ? '2px solid var(--accent)' : '1px solid var(--border)',
                          backgroundImage: 'linear-gradient(45deg,#666 25%,transparent 25%),linear-gradient(-45deg,#666 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#666 75%),linear-gradient(-45deg,transparent 75%,#666 75%)',
                          backgroundSize: '6px 6px', backgroundPosition: '0 0,0 3px,3px -3px,-3px 0', backgroundColor: '#fff',
                        }}
                      />
                    </div>
                  </div>
                )}
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{selectedElement.shape === 'line' ? t('common.color') : t('properties.shape.stroke')}</div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <input type="color"
                      style={{ flex: 1, height: 28, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)', cursor: selectedElement.stroke === 'none' ? 'not-allowed' : 'pointer', opacity: selectedElement.stroke === 'none' ? 0.35 : 1 }}
                      value={selectedElement.stroke === 'none' || !selectedElement.stroke ? '#ffffff' : selectedElement.stroke}
                      disabled={selectedElement.stroke === 'none'}
                      onChange={e => onUpdateElement({ stroke: e.target.value })}
                    />
                    <button
                      title={t('properties.shape.transparentStroke')}
                      onClick={() => onUpdateElement({ stroke: selectedElement.stroke === 'none' ? '#ffffff' : 'none' })}
                      style={{
                        width: 28, height: 28, flexShrink: 0, borderRadius: 4, cursor: 'pointer',
                        border: selectedElement.stroke === 'none' ? '2px solid var(--accent)' : '1px solid var(--border)',
                        backgroundImage: 'linear-gradient(45deg,#666 25%,transparent 25%),linear-gradient(-45deg,#666 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#666 75%),linear-gradient(-45deg,transparent 75%,#666 75%)',
                        backgroundSize: '6px 6px', backgroundPosition: '0 0,0 3px,3px -3px,-3px 0', backgroundColor: '#fff',
                      }}
                    />
                  </div>
                </div>
              </div>
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.shape.strokeWidth', { n: selectedElement.strokeWidth || 0 })}</div>
                <input type="range" min="0" max="20" value={selectedElement.strokeWidth || 0}
                  onChange={e => onUpdateElement({ strokeWidth: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--accent)' }}
                />
              </div>
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.shape.strokeStyle')}</div>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[
                    { value: 'solid',  label: '—',   title: t('properties.shape.solid') },
                    { value: 'dashed', label: '- -',  title: t('properties.shape.dashed') },
                    { value: 'dotted', label: '···', title: t('properties.shape.dotted') },
                  ].map(({ value, label, title }) => (
                    <button key={value} title={title}
                      onClick={() => onUpdateElement({ strokeDasharray: value === 'solid' ? undefined : value })}
                      style={{
                        flex: 1, padding: '4px 0', fontSize: 13, borderRadius: 4, cursor: 'pointer',
                        background: (selectedElement.strokeDasharray || 'solid') === value ? 'var(--accent)' : 'var(--bg-hover)',
                        color: 'white', border: '1px solid var(--border)', fontFamily: 'monospace',
                      }}
                    >{label}</button>
                  ))}
                </div>
              </div>
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.opacityPct', { n: Math.round((selectedElement.opacity ?? 1) * 100) })}</div>
                <input type="range" min="0" max="100" value={Math.round((selectedElement.opacity ?? 1) * 100)}
                  onChange={e => onUpdateElement({ opacity: Number(e.target.value) / 100 })}
                  style={{ width: '100%', accentColor: 'var(--accent)' }}
                />
              </div>
              {selectedElement.shape === 'star' && (() => {
                const w = selectedElement.width || 100
                const h = selectedElement.height || 100
                const sw = selectedElement.strokeWidth || 0
                const defOuter = Math.min(w,h)/2 - sw
                const defInner = defOuter * 0.4
                return (
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 6 }}>
                      <div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.shape.centerX')}</div>
                        <input className="prop-input" type="number" step={1}
                          value={selectedElement.starCx != null ? selectedElement.starCx : Math.round(w/2)}
                          onChange={e => onUpdateElement({ starCx: Number(e.target.value) })} />
                      </div>
                      <div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.shape.centerY')}</div>
                        <input className="prop-input" type="number" step={1}
                          value={selectedElement.starCy != null ? selectedElement.starCy : Math.round(h/2)}
                          onChange={e => onUpdateElement({ starCy: Number(e.target.value) })} />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.shape.outerR')}</div>
                        <input className="prop-input" type="number" step={1} min={1}
                          value={selectedElement.starOuterR != null ? selectedElement.starOuterR : Math.round(defOuter)}
                          onChange={e => onUpdateElement({ starOuterR: Number(e.target.value) })} />
                      </div>
                      <div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.shape.innerR')}</div>
                        <input className="prop-input" type="number" step={1} min={1}
                          value={selectedElement.starInnerR != null ? selectedElement.starInnerR : Math.round(defInner)}
                          onChange={e => onUpdateElement({ starInnerR: Number(e.target.value) })} />
                      </div>
                    </div>
                  </div>
                )
              })()}
              {(selectedElement.shape === 'rect' || selectedElement.shape === 'rounded-rect') && (
                <div style={{ marginBottom: 10 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.cornerRadius', { n: selectedElement.borderRadius || 0 })}</div>
                  <input type="range" min="0" max="100" value={selectedElement.borderRadius || 0}
                    onChange={e => onUpdateElement({ borderRadius: Number(e.target.value) })}
                    style={{ width: '100%', accentColor: 'var(--accent)' }}
                  />
                </div>
              )}
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.shape.label')}</div>
                <input className="prop-input" type="text"
                  value={selectedElement.text || ''}
                  onChange={e => onUpdateElement({ text: e.target.value })}
                  placeholder={t('properties.shape.labelPlaceholder')}
                />
              </div>
              {selectedElement.text && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.shape.textSize')}</div>
                    <input className="prop-input" type="number" min="8" max="144"
                      value={selectedElement.fontSize || 16}
                      onChange={e => onUpdateElement({ fontSize: Number(e.target.value) })}
                      style={{ padding: '4px 6px' }}
                    />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.text.textColor')}</div>
                    <input type="color" style={{ width: '100%', height: 32, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)', cursor: 'pointer' }}
                      value={selectedElement.textColor || '#ffffff'}
                      onChange={e => onUpdateElement({ textColor: e.target.value })}
                    />
                  </div>
                  {['circle', 'diamond', 'triangle', 'rect', 'rounded-rect'].includes(selectedElement.shape) && (
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', gridColumn: 'span 2' }}>
                      <input type="checkbox" checked={selectedElement.textReflow || false}
                        onChange={e => onUpdateElement({ textReflow: e.target.checked })}
                        style={{ accentColor: 'var(--accent)' }} />
                      <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{t('properties.shape.reflow')}</span>
                    </label>
                  )}
                  {selectedElement.textReflow && (
                    <div style={{ gridColumn: 'span 2' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.paddingPx')}</div>
                      <input className="prop-input" type="number" min="0" max="100"
                        value={selectedElement.textReflowPadding || 12}
                        onChange={e => onUpdateElement({ textReflowPadding: Math.max(0, Number(e.target.value) || 0) })}
                      />
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* Timeline options */}
          {selectedElement.type === 'timeline' && (() => {
            const spacing = selectedElement.tickSpacing || 'auto'
            const yearStep = spacing === '1000year' ? 1000 : spacing === '100year' ? 100 : spacing === '10year' ? 10 : spacing === 'year' ? 1 : 0
            const useYearMode = yearStep >= 1
            const parseYear = (v) => { const n = parseInt(v); return isNaN(n) ? 0 : n }
            const startYear = parseYear(selectedElement.startDate)
            const endYear = parseYear(selectedElement.endDate)
            return (
            <div style={{ marginBottom: 10 }}>
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.timeline.tickSpacing')}</div>
                <select className="prop-input" value={spacing} onChange={e => onUpdateElement({ tickSpacing: e.target.value })} style={{ padding: '4px 6px' }}>
                  <option value="auto">{t('common.auto')}</option>
                  <option value="day">{t('properties.timeline.day')}</option>
                  <option value="month">{t('properties.timeline.month')}</option>
                  <option value="year">{t('properties.timeline.years', { count: 1 })}</option>
                  <option value="10year">{t('properties.timeline.years', { count: 10 })}</option>
                  <option value="100year">{t('properties.timeline.years', { count: 100 })}</option>
                  <option value="1000year">{t('properties.timeline.years', { count: 1000 })}</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t(useYearMode ? 'properties.timeline.startYear' : 'properties.timeline.start')}</div>
                  {useYearMode ? (
                    <input className="prop-input" type="number" value={startYear} onChange={e => onUpdateElement({ startDate: String(parseInt(e.target.value) || 0) })} style={{ width: '100%', padding: '4px 6px' }} />
                  ) : (
                    <input className="prop-input" type="date" value={selectedElement.startDate || ''} onChange={e => onUpdateElement({ startDate: e.target.value })} />
                  )}
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t(useYearMode ? 'properties.timeline.endYear' : 'properties.timeline.end')}</div>
                  {useYearMode ? (
                    <input className="prop-input" type="number" value={endYear} onChange={e => onUpdateElement({ endDate: String(parseInt(e.target.value) || 0) })} style={{ width: '100%', padding: '4px 6px' }} />
                  ) : (
                    <input className="prop-input" type="date" value={selectedElement.endDate || ''} onChange={e => onUpdateElement({ endDate: e.target.value })} />
                  )}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.timeline.line')}</div>
                  <input type="color" value={selectedElement.lineColor || '#6366f1'} onChange={e => onUpdateElement({ lineColor: e.target.value })} style={{ width: '100%', height: 24, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer' }} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.timeline.dots')}</div>
                  <input type="color" value={selectedElement.dotColor || selectedElement.lineColor || '#6366f1'} onChange={e => onUpdateElement({ dotColor: e.target.value })} style={{ width: '100%', height: 24, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer' }} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('common.text')}</div>
                  <input type="color" value={selectedElement.textColor || '#ffffff'} onChange={e => onUpdateElement({ textColor: e.target.value })} style={{ width: '100%', height: 24, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer' }} />
                </div>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.text.fontSize')}</div>
              <input className="prop-input" type="number" min={8} max={24} value={selectedElement.fontSize || 11} onChange={e => onUpdateElement({ fontSize: Number(e.target.value) })} style={{ width: 60, marginBottom: 8 }} />
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.timeline.events')}</div>
              {(selectedElement.items || []).map((item, idx) => (
                <div key={item.id} style={{ background: 'var(--bg-hover)', borderRadius: 6, padding: '6px 8px', marginBottom: 6, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>#{idx + 1}</span>
                    <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                      <select style={{ fontSize: 10, padding: '1px 4px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 3, color: 'var(--text-secondary)', cursor: 'pointer' }}
                        value={item.side || 'top'} onChange={e => { const items = [...selectedElement.items]; items[idx] = { ...items[idx], side: e.target.value }; onUpdateElement({ items }) }}>
                        <option value="top">{t('common.top')}</option><option value="bottom">{t('common.bottom')}</option>
                      </select>
                      <input type="number" title={t('properties.timeline.connector')} value={item.connectorLength ?? 0}
                        onChange={e => { const items = [...selectedElement.items]; items[idx] = { ...items[idx], connectorLength: Number(e.target.value) || 0 }; onUpdateElement({ items }) }}
                        style={{ width: 36, fontSize: 10, padding: '1px 3px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 3, color: 'var(--text-secondary)', textAlign: 'center' }} />
                      <button onClick={() => { const items = selectedElement.items.filter((_, i) => i !== idx); onUpdateElement({ items }) }}
                        aria-label={t('properties.timeline.removeEvent')}
                        style={{ background: 'none', border: 'none', color: 'var(--danger, #ef4444)', cursor: 'pointer', fontSize: 13, lineHeight: 1, padding: '0 2px' }}>×</button>
                    </div>
                  </div>
                  {useYearMode ? (
                    <input className="prop-input" type="number" value={parseInt(item.date) || 0} onChange={e => { const items = [...selectedElement.items]; items[idx] = { ...items[idx], date: String(parseInt(e.target.value) || 0) }; onUpdateElement({ items }) }} placeholder={t('properties.timeline.year')} style={{ marginBottom: 3, fontSize: 11 }} />
                  ) : (
                    <input className="prop-input" type="date" value={item.date || ''} onChange={e => { const items = [...selectedElement.items]; items[idx] = { ...items[idx], date: e.target.value }; onUpdateElement({ items }) }} style={{ marginBottom: 3, fontSize: 11 }} />
                  )}
                  <input className="prop-input" type="text" value={item.label || ''} placeholder={t('properties.timeline.label')} onChange={e => { const items = [...selectedElement.items]; items[idx] = { ...items[idx], label: e.target.value }; onUpdateElement({ items }) }} style={{ marginBottom: 3, fontSize: 11 }} />
                  <input className="prop-input" type="text" value={item.description || ''} placeholder={t('properties.timeline.description')} onChange={e => { const items = [...selectedElement.items]; items[idx] = { ...items[idx], description: e.target.value }; onUpdateElement({ items }) }} style={{ marginBottom: 3, fontSize: 11 }} />
                  <input className="prop-input" type="text" value={item.image || ''} placeholder={t('properties.timeline.imageUrl')} onChange={e => { const items = [...selectedElement.items]; items[idx] = { ...items[idx], image: e.target.value }; onUpdateElement({ items }) }} style={{ marginBottom: 3, fontSize: 11 }} />
                  <textarea className="prop-input" value={item.detailedDescription || ''} placeholder={t('properties.timeline.details')} onChange={e => { const items = [...selectedElement.items]; items[idx] = { ...items[idx], detailedDescription: e.target.value }; onUpdateElement({ items }) }} rows={2} style={{ fontSize: 11, resize: 'vertical', fontFamily: 'inherit' }} />
                </div>
              ))}
              <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 11, padding: '5px 8px' }}
                onClick={() => {
                  const items = [...(selectedElement.items || [])]
                  let midDate
                  if (useYearMode) {
                    midDate = String(Math.round((startYear + endYear) / 2))
                  } else {
                    const mid = new Date((new Date(selectedElement.startDate).getTime() + new Date(selectedElement.endDate).getTime()) / 2)
                    midDate = mid.toISOString().split('T')[0]
                  }
                  items.push({ id: crypto.randomUUID(), date: midDate, label: 'New Event', description: '', image: '', side: items.length % 2 === 0 ? 'top' : 'bottom' })
                  onUpdateElement({ items })
                }}>
                {t('properties.timeline.addEvent')}
              </button>
            </div>
          )})()}

          {/* Video options */}
          {selectedElement.type === 'video' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.media.sourceUrl')}</div>
              <input className="prop-input" type="text"
                value={selectedElement.src || ''}
                onChange={e => onUpdateElement({ src: e.target.value })}
                placeholder={t('properties.video.urlPlaceholder')}
                style={{ marginBottom: 6 }}
              />
              <input ref={videoFileRef} type="file" accept="video/mp4,video/webm,video/ogg,video/*"
                style={{ display: 'none' }}
                onChange={e => { if (e.target.files[0]) handleVideoUpload(e.target.files[0]); e.target.value = '' }}
              />
              <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 11, padding: '5px 8px', marginBottom: 8, opacity: videoUploading ? 0.6 : 1 }}
                disabled={videoUploading}
                onClick={() => videoFileRef.current?.click()}
              >
                {videoUploading ? t('properties.media.uploading') : t('properties.video.upload')}
              </button>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.video.poster')}</div>
              <input className="prop-input" type="text"
                value={selectedElement.poster || ''}
                onChange={e => onUpdateElement({ poster: e.target.value })}
                placeholder={t('properties.video.posterPlaceholder')}
                style={{ marginBottom: 8 }}
              />
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.image.objectFit')}</div>
              <select className="prop-input" value={selectedElement.objectFit || 'contain'} onChange={e => onUpdateElement({ objectFit: e.target.value })} style={{ padding: '4px 6px', marginBottom: 8 }}>
                {['contain', 'cover', 'fill', 'none'].map(v => <option key={v} value={v}>{t(`properties.image.fit.${v}`)}</option>)}
              </select>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.video.startTime')}</div>
                  <input className="prop-input" type="number" min={0} step={0.1}
                    value={selectedElement.startTime ?? ''}
                    onChange={e => onUpdateElement({ startTime: e.target.value === '' ? null : Number(e.target.value) })}
                    placeholder="0"
                    style={{ width: '100%' }}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.video.endTime')}</div>
                  <input className="prop-input" type="number" min={0} step={0.1}
                    value={selectedElement.endTime ?? ''}
                    onChange={e => onUpdateElement({ endTime: e.target.value === '' ? null : Number(e.target.value) })}
                    placeholder={t('properties.video.endPlaceholder')}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3, marginTop: 8 }}>{t('properties.video.speed')}</div>
              <select className="prop-input" value={selectedElement.playbackRate || 1} onChange={e => onUpdateElement({ playbackRate: Number(e.target.value) })} style={{ padding: '4px 6px', marginBottom: 8 }}>
                {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3].map(v => <option key={v} value={v}>{v}x</option>)}
              </select>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {[
                  ['controls', t('properties.media.controls')],
                  ['autoplay', t('properties.media.autoplay')],
                  ['loop', t('properties.media.loop')],
                  ['muted', t('properties.media.muted')],
                ].map(([key, label]) => (
                  <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <input type="checkbox" checked={key === 'controls' ? selectedElement[key] !== false : selectedElement[key] || false}
                      onChange={e => onUpdateElement({ [key]: e.target.checked })}
                      style={{ accentColor: 'var(--accent)' }} />
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {selectedElement.type === 'graph' && (
            <div style={{ marginBottom: 10 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px', marginBottom: 8 }} onClick={() => onEditGraph?.()}>
                {t('properties.graph.edit')}
              </button>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {[
                  ['showSliders', t('properties.graph.sliders'), true],
                  ['lockView', t('properties.graph.lockView'), false],
                ].map(([key, label, dflt]) => (
                  <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <input type="checkbox" checked={selectedElement[key] === undefined ? dflt : !!selectedElement[key]}
                      onChange={e => onUpdateElement({ [key]: e.target.checked })}
                      style={{ accentColor: 'var(--accent)' }} />
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</span>
                  </label>
                ))}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8, lineHeight: 1.4 }}>
                {t('properties.graph.hint')}
              </div>
            </div>
          )}

          {selectedElement.type === 'equation' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditEquation?.()}>
                {t('properties.equation.edit')}
              </button>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.equation.labels')}</div>
                <div role="group" aria-label={t('properties.equation.labelStyle')} style={{ display: 'flex', gap: 2, padding: 2, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-hover)' }}>
                  {[['callout', t('properties.equation.callout')], ['brace', t('properties.equation.brace')], ['sentence', t('properties.equation.sentence')]].map(([v, label]) => {
                    const on = (selectedElement.labelStyle || 'callout') === v
                    return (
                      <button key={v} type="button" aria-pressed={on} onClick={() => onUpdateElement({ labelStyle: v })}
                        style={{ flex: 1, border: 'none', borderRadius: 4, padding: '4px 6px', fontSize: 11, cursor: 'pointer', background: on ? 'var(--accent)' : 'transparent', color: on ? '#fff' : 'var(--text-secondary)' }}>
                        {label}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.equation.whenPresenting')}</div>
                <select className="prop-input" value={selectedElement.interaction || 'steps'} onChange={e => onUpdateElement({ interaction: e.target.value })} style={{ width: '100%', fontSize: 11 }}>
                  <option value="steps">{t('properties.equation.steps')}</option>
                  <option value="hover">{t('properties.equation.hover')}</option>
                  <option value="both">{t('properties.equation.both')}</option>
                </select>
              </div>
              {selectedElement.interaction !== 'hover' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.equation.firstTerm')}</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('common.size')}</div>
                  <input className="prop-input" type="number" min={8} max={200} step={1}
                    value={selectedElement.fontSize || 44}
                    onChange={e => onUpdateElement({ fontSize: Number(e.target.value) || 44 })}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.equation.labels')}</div>
                  <input className="prop-input" type="number" min={6} max={120} step={1}
                    value={selectedElement.labelSize || 18}
                    onChange={e => onUpdateElement({ labelSize: Number(e.target.value) || 18 })}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
                <input type="color" value={selectedElement.textColor || '#ffffff'} title={t('properties.text.textColorTitle')}
                  onChange={e => onUpdateElement({ textColor: e.target.value })}
                  style={{ width: 28, height: 22, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
              </div>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>{t('properties.equation.hint')}</p>
            </div>
          )}

          {selectedElement.type === 'model' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.model.file')}</div>
              <div title={selectedElement.src || ''} style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {selectedElement.name || (selectedElement.src ? selectedElement.src.split('/').pop() : t('common.none'))}
              </div>
              <input ref={modelFileRef} type="file" accept=".stl,.glb"
                style={{ display: 'none' }}
                onChange={e => { if (e.target.files[0]) handleModelUpload(e.target.files[0]); e.target.value = '' }}
              />
              <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 11, padding: '5px 8px', marginBottom: 8, opacity: modelUploading ? 0.6 : 1 }}
                disabled={modelUploading}
                onClick={() => modelFileRef.current?.click()}
              >
                {modelUploading ? t('properties.media.uploading') : t('properties.model.replace')}
              </button>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.model.view')}</div>
                  <select className="prop-input" value={selectedElement.view || MODEL_DEFAULTS.view} onChange={e => onUpdateElement({ view: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                    {MODEL_VIEWS.map(([v]) => <option key={v} value={v}>{t(`properties.model.views.${v}`)}</option>)}
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.model.upAxis')}</div>
                  <select className="prop-input" value={selectedElement.upAxis || 'auto'} onChange={e => onUpdateElement({ upAxis: e.target.value === 'auto' ? undefined : e.target.value })} style={{ padding: '4px 6px', width: '100%' }}
                    title={t('properties.model.upAxisTitle')}>
                    <option value="auto">{t('common.auto')}</option>
                    <option value="y">Y</option>
                    <option value="z">Z</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }} title={t('properties.model.colorTitle')}>{t('properties.model.color')}</div>
                  <input type="color" value={selectedElement.color || MODEL_DEFAULTS.color}
                    onChange={e => onUpdateElement({ color: e.target.value })}
                    style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, padding: 2, background: 'none', cursor: 'pointer' }}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.model.background')}</div>
                  <input type="color" value={selectedElement.background && selectedElement.background !== 'transparent' ? selectedElement.background : '#ffffff'}
                    disabled={!selectedElement.background || selectedElement.background === 'transparent'}
                    onChange={e => onUpdateElement({ background: e.target.value })}
                    style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, padding: 2, background: 'none', cursor: 'pointer', opacity: !selectedElement.background || selectedElement.background === 'transparent' ? 0.4 : 1 }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <input type="checkbox" checked={!selectedElement.background || selectedElement.background === 'transparent'}
                    onChange={e => onUpdateElement({ background: e.target.checked ? 'transparent' : '#ffffff' })}
                    style={{ accentColor: 'var(--accent)' }} />
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t('properties.model.transparent')}</span>
                </label>
                {[
                  ['autoRotate', t('properties.model.autoRotate')],
                  ['edges', t('properties.model.edges')],
                ].map(([key, label]) => (
                  <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <input type="checkbox" checked={!!selectedElement[key]}
                      onChange={e => onUpdateElement({ [key]: e.target.checked })}
                      style={{ accentColor: 'var(--accent)' }} />
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</span>
                  </label>
                ))}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8, lineHeight: 1.4 }}>
                {t('properties.model.hint')}
              </div>
            </div>
          )}

          {selectedElement.type === 'molecule' && (
            <>
              <MoleculeProperties element={selectedElement} onUpdateElement={onUpdateElement} onChangeMolecule={onEditMolecule} />
              <div style={{ marginBottom: 10 }}>
                <CitationFields element={selectedElement} bibliography={presentation?.bibliography || []} onUpdate={onUpdateElement}>
                  {selectedElement.source?.db === 'pubchem' && onCiteElement && (
                    <CitePubChem key={selectedElement.id} cid={selectedElement.source.id}
                      onCite={(entry, caption) => onCiteElement(selectedElement.id, entry, caption)} />
                  )}
                </CitationFields>
              </div>
            </>
          )}

          {/* Audio options */}
          {selectedElement.type === 'audio' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.media.sourceUrl')}</div>
              <input className="prop-input" type="text"
                value={selectedElement.src || ''}
                onChange={e => onUpdateElement({ src: e.target.value })}
                placeholder={t('properties.audio.urlPlaceholder')}
                style={{ marginBottom: 8 }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {[
                  ['autoplay', t('properties.media.autoplay')],
                  ['loop', t('properties.media.loop')],
                  ['muted', t('properties.media.muted')],
                ].map(([key, label]) => (
                  <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <input type="checkbox" checked={selectedElement[key] || false}
                      onChange={e => onUpdateElement({ [key]: e.target.checked })}
                      style={{ accentColor: 'var(--accent)' }} />
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Table options */}
          {selectedElement.type === 'table' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '4px 6px', justifyContent: 'center' }}
                  onClick={() => {
                    const data = [...(selectedElement.data || [['']])]
                    const cols = (data[0] || ['']).length
                    data.push(Array(cols).fill(''))
                    onUpdateElement({ data })
                  }}>{t('properties.table.addRow')}</button>
                <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '4px 6px', justifyContent: 'center' }}
                  onClick={() => {
                    const data = (selectedElement.data || [['']])
                    if (data.length > 1) onUpdateElement({ data: data.slice(0, -1) })
                  }}>{t('properties.table.removeRow')}</button>
                <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '4px 6px', justifyContent: 'center' }}
                  onClick={() => {
                    const data = (selectedElement.data || [['']])
                    onUpdateElement({ data: data.map(row => [...row, '']) })
                  }}>{t('properties.table.addCol')}</button>
                <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '4px 6px', justifyContent: 'center' }}
                  onClick={() => {
                    const data = (selectedElement.data || [['']])
                    if ((data[0] || []).length > 1) onUpdateElement({ data: data.map(row => row.slice(0, -1)) })
                  }}>{t('properties.table.removeCol')}</button>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', marginBottom: 8 }}>
                <input type="checkbox" checked={selectedElement.headerRow || false}
                  onChange={e => onUpdateElement({ headerRow: e.target.checked })}
                  style={{ accentColor: 'var(--accent)' }} />
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t('properties.table.headerRow')}</span>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.table.headerBg')}</div>
                  <input type="color" style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)', cursor: 'pointer' }}
                    value={selectedElement.headerBgColor || '#6366f1'}
                    onChange={e => onUpdateElement({ headerBgColor: e.target.value })} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.text.textColor')}</div>
                  <input type="color" style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)', cursor: 'pointer' }}
                    value={selectedElement.textColor || '#ffffff'}
                    onChange={e => onUpdateElement({ textColor: e.target.value })} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.table.border')}</div>
                  <input type="color" style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)', cursor: 'pointer' }}
                    value={selectedElement.borderColor || '#555555'}
                    onChange={e => onUpdateElement({ borderColor: e.target.value })} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.text.fontSize')}</div>
                  <input className="prop-input" type="number" min="8" max="32"
                    value={selectedElement.fontSize || 14}
                    onChange={e => onUpdateElement({ fontSize: Number(e.target.value) })} />
                </div>
              </div>
              {/* Table cell editor */}
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.table.editCells')}</div>
              <div style={{ maxHeight: 200, overflow: 'auto', border: '1px solid var(--border)', borderRadius: 4 }}>
                {(selectedElement.data || []).map((row, ri) => (
                  <div key={ri} style={{ display: 'flex' }}>
                    {(row || []).map((cell, ci) => (
                      <input
                        key={ci}
                        type="text"
                        value={cell || ''}
                        onChange={e => {
                          const data = (selectedElement.data || []).map(r => [...r])
                          data[ri][ci] = e.target.value
                          onUpdateElement({ data })
                        }}
                        style={{
                          flex: 1, minWidth: 0, padding: '4px 6px', border: '1px solid var(--border)',
                          background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: 11,
                          outline: 'none', borderRadius: 0,
                        }}
                        placeholder={ri === 0 ? `H${ci + 1}` : `R${ri}C${ci + 1}`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Drawing element options */}
          {selectedElement.type === 'drawing' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>{t('properties.drawing.title')}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>
                  <input type="checkbox"
                    checked={selectedElement.smooth !== false}
                    onChange={e => onUpdateElement({ smooth: e.target.checked })}
                    style={{ accentColor: 'var(--accent)' }}
                  />
                  {t('properties.drawing.smooth')}
                </label>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {t('properties.drawing.strokes', { count: (selectedElement.paths || []).length })}
                </span>
              </div>
              <button
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center', fontSize: 11, padding: '4px 8px', color: '#f87171', borderColor: 'rgba(248,113,113,0.4)' }}
                onClick={() => onUpdateElement({ paths: [] })}
              >
                {t('properties.drawing.clear')}
              </button>
            </div>
          )}

          {/* A community plugin's element: which plugin, at which version, and a newer one when there is */}
          {pluginInfo && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{pluginInfo.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: pluginInfo.update ? 6 : 0 }}>
                {t('properties.plugin.version', { version: pluginInfo.version })}
                {pluginInfo.slug && <>{' · '}<a href={`/plugins/${encodeURIComponent(pluginInfo.slug)}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>{t('properties.plugin.page')}</a></>}
              </div>
              {pluginInfo.update && (
                <>
                  {pluginInfo.update.unavailable && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>{t('properties.plugin.unavailable')}</div>}
                  <button className="btn btn-secondary" onClick={() => onUpdatePlugin?.(pluginInfo.update)} style={{ fontSize: 12, padding: '4px 10px' }}>
                    {t(pluginInfo.update.unavailable ? 'properties.plugin.use' : 'properties.plugin.update', { version: pluginInfo.update.to })}
                  </button>
                </>
              )}
            </div>
          )}

          {(selectedElement.type === 'text' || (selectedElement.type !== 'html' && selectedElement.type !== 'code')) && <h4 className="prop-subhead">{t('properties.box.title')}</h4>}
          {/* Text box sizing mode */}
          {selectedElement.type === 'text' && (
            <div role="radiogroup" aria-label={t('properties.box.fit')} style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
              {[['fixed', t('properties.box.fixed')], ['shrink', t('properties.box.shrink')], ['auto', t('properties.box.grow')]].map(([mode, label]) => (
                <button
                  key={mode}
                  role="radio"
                  aria-checked={(selectedElement.sizeMode || 'fixed') === mode}
                  title={t(`properties.box.${mode}Title`)}
                  onClick={() => onUpdateElement({ sizeMode: mode })}
                  style={{
                    flex: '1 1 0', minWidth: 0, padding: '4px 2px', fontSize: 11, lineHeight: 1.2, borderRadius: 4, cursor: 'pointer', overflowWrap: 'anywhere', hyphens: 'auto',
                    border: '1px solid var(--border)',
                    background: (selectedElement.sizeMode || 'fixed') === mode ? 'var(--accent)' : 'var(--bg-hover)',
                    color: (selectedElement.sizeMode || 'fixed') === mode ? 'white' : 'var(--text-secondary)',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {/* Drop Shadow */}
          {selectedElement.type !== 'html' && selectedElement.type !== 'code' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.box.shadow')}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 28px', gap: 6, alignItems: 'end' }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>X</div>
                  <input className="prop-input" type="number" value={selectedElement.shadowX ?? 0} onChange={e => onUpdateElement({ shadowX: Number(e.target.value) })} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Y</div>
                  <input className="prop-input" type="number" value={selectedElement.shadowY ?? 0} onChange={e => onUpdateElement({ shadowY: Number(e.target.value) })} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.box.blur')}</div>
                  <input className="prop-input" type="number" min="0" value={selectedElement.shadowBlur ?? 0} onChange={e => onUpdateElement({ shadowBlur: Number(e.target.value) })} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}></div>
                  <input type="color" style={{ width: 28, height: 28, padding: 2, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer' }}
                    value={selectedElement.shadowColor || '#000000'}
                    onChange={e => onUpdateElement({ shadowColor: e.target.value })} />
                </div>
              </div>
            </div>
          )}

          <h4 className="prop-subhead">{t('properties.arrange.title')}</h4>
          {/* Position */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 10 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>X</div>
              <input className="prop-input" type="number" value={Math.round(selectedElement.x)} onChange={e => onUpdateElement({ x: Number(e.target.value) })} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Y</div>
              <input className="prop-input" type="number" value={Math.round(selectedElement.y)} onChange={e => onUpdateElement({ y: Number(e.target.value) })} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.arrange.rot')}</div>
              <input className="prop-input" type="number" step="1" value={Math.round(selectedElement.rotation || 0)} onChange={e => onUpdateElement({ rotation: Number(e.target.value) % 360 })} title={t('properties.arrange.rotTitle')} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.arrange.w')}</div>
              <input className="prop-input" type="number" value={Math.round(selectedElement.width)} onChange={e => onUpdateElement({ width: Number(e.target.value) })} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.arrange.h')}</div>
              <input className="prop-input" type="number"
                value={Math.round(selectedElement.height)}
                onChange={e => onUpdateElement({ height: Number(e.target.value) })}
                disabled={selectedElement.type === 'text' && selectedElement.sizeMode === 'auto'}
                style={{ opacity: selectedElement.type === 'text' && selectedElement.sizeMode === 'auto' ? 0.4 : 1 }}
              />
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', marginBottom: 8, userSelect: 'none' }}>
            <input type="checkbox" checked={selectedElement.locked || false}
              onChange={e => onUpdateElement({ locked: e.target.checked })}
              style={{ accentColor: 'var(--accent)' }} />
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{selectedElement.locked ? '🔒' : '🔓'} {t('properties.arrange.lock')}</span>
          </label>

          {/* The point of the element that snaps to the grid and guides */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }} title={t('properties.arrange.anchorTitle')}>{t('properties.arrange.anchor')}</span>
            <div role="radiogroup" aria-label={t('properties.arrange.anchor')} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 16px)', gap: 2 }}>
              {SNAP_REF_OPTIONS.map(opt => {
                const on = (selectedElement.snapRef || 'ul') === opt.id
                return (
                  <button key={opt.id} type="button" role="radio" aria-checked={on} aria-label={t(`properties.arrange.anchors.${opt.id}`)} title={t(`properties.arrange.anchors.${opt.id}`)}
                    onClick={() => onUpdateElement({ snapRef: opt.id })}
                    style={{ width: 16, height: 16, padding: 0, borderRadius: 3, border: '1px solid var(--border)', background: on ? 'var(--accent)' : 'var(--bg-hover)', cursor: 'pointer' }} />
                )
              })}
            </div>
          </div>

          {/* Pinned on a scrolling slide */}
          {(() => {
            const vw = presentation?.slideWidth || 960
            const vh = presentation?.slideHeight || 540
            if (!isScrolling(slide, vw, vh)) return null
            return (
              <div style={{ marginBottom: 10 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={isPinned(selectedElement)}
                    onChange={e => {
                      if (!e.target.checked) { onUpdateElement({ scrollBehavior: undefined }); return }
                      // A pinned element's x and y are on the screen, so it has to be within the first one
                      const maxX = Math.max(0, vw - (selectedElement.width || 0))
                      const maxY = Math.max(0, vh - (selectedElement.height || 0))
                      onUpdateElement({ scrollBehavior: 'pin', x: Math.min(selectedElement.x ?? 0, maxX), y: Math.min(selectedElement.y ?? 0, maxY) })
                    }}
                    style={{ accentColor: 'var(--accent)', cursor: 'pointer' }}
                  />
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t('properties.arrange.pin')}</span>
                </label>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                  {t('properties.arrange.pinHint')}
                </div>
              </div>
            )
          })()}

          {/* Layer buttons, not while recording a state */}
          {!recordingState && (
          <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
            <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '5px 8px', justifyContent: 'center' }} onClick={onBringForward}>{t('properties.arrange.forward')}</button>
            <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '5px 8px', justifyContent: 'center' }} onClick={onSendBackward}>{t('properties.arrange.backward')}</button>
          </div>
          )}

          {/* Delete */}
          <button className="btn btn-danger" style={{ width: '100%', justifyContent: 'center', fontSize: 12 }} onClick={onDeleteElement}>
            {t('common.delete')}
          </button>
        </div>
      )}

      {/* Format with nothing selected: the slide */}
      {tab === 'format' && !selectedElement && (
        <div className="prop-section">
          <h3>{t('properties.slide.heading', { n: (currentSlideIndex ?? 0) + 1 })}</h3>
          <p className="prop-hint">{t('properties.slide.selectHint')}</p>
          <h4 className="prop-subhead">{t('properties.slide.background')}</h4>
          <BackgroundEditor slide={slide} onUpdateSlide={onUpdateSlide} theme={theme} colors={themeColors} />
        </div>
      )}

      {/* Animate: how what's selected comes in and responds, and how the
          slide comes in */}
      {tab === 'animate' && selectedElement && (
        <div className="prop-section">
          <h3>{elementName(selectedElement)}</h3>
          {/* Slide entry animation */}
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.animation.entry')}</div>
            <select
              className="prop-input"
              style={{ padding: '4px 6px', marginBottom: 6, width: '100%' }}
              value={selectedElement.animationEnter || 'none'}
              onChange={e => onUpdateElement({ animationEnter: e.target.value })}
            >
              <option value="none">{t('common.none')}</option>
              <optgroup label={t('properties.animation.group.fade')}>
                <option value="fadeIn">{t('properties.animation.fadeIn')}</option>
                <option value="fadeUp">{t('properties.animation.fadeUp')} ↑</option>
                <option value="fadeDown">{t('properties.animation.fadeDown')} ↓</option>
                <option value="fadeLeft">{t('properties.animation.fadeLeft')} ←</option>
                <option value="fadeRight">{t('properties.animation.fadeRight')} →</option>
              </optgroup>
              <optgroup label={t('properties.animation.group.zoom')}>
                <option value="zoomIn">{t('properties.animation.zoomIn')}</option>
                <option value="zoomOut">{t('properties.animation.zoomOut')}</option>
              </optgroup>
              <optgroup label={t('properties.animation.group.slide')}>
                <option value="slideUp">{t('properties.animation.slideUp')} ↑</option>
                <option value="slideDown">{t('properties.animation.slideDown')} ↓</option>
                <option value="slideLeft">{t('properties.animation.slideLeft')} ←</option>
                <option value="slideRight">{t('properties.animation.slideRight')} →</option>
              </optgroup>
              <optgroup label={t('properties.animation.group.flip')}>
                <option value="flipX">{t('properties.animation.flipX')}</option>
                <option value="flipY">{t('properties.animation.flipY')}</option>
              </optgroup>
            </select>
            {selectedElement.animationEnter && selectedElement.animationEnter !== 'none' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.animation.delay')}</div>
                  <input
                    className="prop-input"
                    type="number"
                    min={0} max={5000} step={50}
                    placeholder="0"
                    value={selectedElement.animationDelay ?? 0}
                    onChange={e => onUpdateElement({ animationDelay: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.animation.duration')}</div>
                  <input
                    className="prop-input"
                    type="number"
                    min={100} max={5000} step={50}
                    placeholder="600"
                    value={selectedElement.animationDuration ?? 600}
                    onChange={e => onUpdateElement({ animationDuration: Number(e.target.value) })}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Fragment animation */}
          <div style={{ marginBottom: 10 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={selectedElement.fragment || false}
                onChange={e => onUpdateElement({ fragment: e.target.checked, fragmentIndex: selectedElement.fragmentIndex ?? 1 })}
                style={{ accentColor: 'var(--accent)', cursor: 'pointer' }}
              />
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t('properties.animation.appearOnClick')}</span>
            </label>
            {selectedElement.fragment && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.animation.order')}</div>
                  <input className="prop-input" type="number" min="1" max="20"
                    value={selectedElement.fragmentIndex ?? 1}
                    onChange={e => onUpdateElement({ fragmentIndex: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.animation.animation')}</div>
                  <select className="prop-input" style={{ padding: '4px 6px' }}
                    value={selectedElement.fragmentAnimation || 'fade-in'}
                    onChange={e => onUpdateElement({ fragmentAnimation: e.target.value })}
                  >
                    <optgroup label={t('properties.animation.group.fade')}>
                      <option value="fade-in">{t('properties.animation.fadeIn')}</option>
                      <option value="fade-out">{t('properties.animation.fadeOut')}</option>
                      <option value="fade-up">{t('properties.animation.fadeUp')}</option>
                      <option value="fade-down">{t('properties.animation.fadeDown')}</option>
                      <option value="fade-left">{t('properties.animation.fadeLeft')}</option>
                      <option value="fade-right">{t('properties.animation.fadeRight')}</option>
                    </optgroup>
                    <optgroup label={t('properties.animation.group.zoomScale')}>
                      <option value="grow">{t('properties.animation.grow')}</option>
                      <option value="shrink">{t('properties.animation.shrink')}</option>
                      <option value="zoom-in">{t('properties.animation.zoomIn')}</option>
                    </optgroup>
                    <optgroup label={t('properties.animation.group.slide')}>
                      <option value="slide-up">{t('properties.animation.slideUp')}</option>
                      <option value="slide-down">{t('properties.animation.slideDown')}</option>
                      <option value="slide-left">{t('properties.animation.slideLeft')}</option>
                      <option value="slide-right">{t('properties.animation.slideRight')}</option>
                    </optgroup>
                    <optgroup label={t('properties.animation.group.flip')}>
                      <option value="flip-up">{t('properties.animation.flipUp')}</option>
                      <option value="flip-down">{t('properties.animation.flipDown')}</option>
                    </optgroup>
                    <optgroup label={t('properties.animation.group.highlight')}>
                      <option value="highlight-red">{t('properties.animation.highlightRed')}</option>
                      <option value="highlight-green">{t('properties.animation.highlightGreen')}</option>
                      <option value="highlight-blue">{t('properties.animation.highlightBlue')}</option>
                      <option value="highlight-current-red">{t('properties.animation.currentRed')}</option>
                      <option value="highlight-current-green">{t('properties.animation.currentGreen')}</option>
                      <option value="highlight-current-blue">{t('properties.animation.currentBlue')}</option>
                    </optgroup>
                    <optgroup label={t('properties.animation.group.other')}>
                      <option value="strike">{t('properties.animation.strike')}</option>
                      <option value="semi-fade-out">{t('properties.animation.semiFadeOut')}</option>
                    </optgroup>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Interactions when presented: what a click or hover on it does, and being shown or hidden by one */}
          {onUpdateWithGroup && (() => {
            const el = selectedElement
            const action = el.clickAction || null
            const hover = el.hoverAction || null
            const slides = presentation?.slides || []
            const elements = slide.elements || []
            const canAct = supportsClickAction(el)
            const imageClick = el.type === 'image' && (el.clickToExpand || el.popupText)
            const setAction = clickAction => onUpdateWithGroup({ clickAction })
            const setHover = hoverAction => onUpdateWithGroup({ hoverAction })
            const setType = type => setAction(
              type === 'none' ? null
                : type === 'slide' ? { type, slideId: action?.slideId || slides.find(s => s.id && s.id !== slide.id)?.id || null }
                : type === 'url' ? { type, url: action?.url || '', newTab: action?.newTab ?? true }
                : type === 'visibility' ? { type, show: action?.show || [], hide: action?.hide || [], toggle: action?.toggle || [], set: action?.set || [] }
                : { type })
            const setHoverType = type => setHover(type === 'visibility' ? { type, show: hover?.show || [], hide: hover?.hide || [], set: hover?.set || [] } : null)
            const missing = action?.type === 'slide' && !slides.some(s => s.id && s.id === action.slideId)
            const badUrl = action?.type === 'url' && !!action.url?.trim() && !safeActionUrl(action.url)

            // What a click or hover can show or hide: each group counts as one
            const labels = elementLabels(elements)
            const entries = []
            const seenGroups = new Set()
            for (const e of elements) {
              if (!e.groupId) { entries.push({ key: e.id, ids: [e.id], label: labels.get(e.id) }); continue }
              if (seenGroups.has(e.groupId)) continue
              seenGroups.add(e.groupId)
              const members = elements.filter(m => m.groupId === e.groupId)
              const named = members.find(m => m.type === 'text') || members[0]
              entries.push({ key: e.groupId, ids: members.map(m => m.id), label: t('properties.interactions.group', { name: labels.get(named.id) }) })
            }
            const hiddenAtStart = entry => entry.ids.every(id => elements.find(e => e.id === id)?.startHidden)
            const shownByAnAction = elements.some(e =>
              (e.clickAction?.type === 'visibility' && ['show', 'toggle'].some(k => (e.clickAction[k] || []).includes(el.id)))
              || (e.hoverAction?.type === 'visibility' && (e.hoverAction.show || []).includes(el.id)))

            // Each entry with a choice of what `act` does to it: — or one of `keys`
            const CHOICES = { show: t('common.show'), hide: t('common.hide'), toggle: t('properties.interactions.toggle') }
            // Each entry with a choice of what `act` does to it, and each
            // element with states with a choice of the state it puts it in
            const targetList = (act, keys, update, name, list, modes) => {
              const exists = id => elements.some(e => e.id === id)
              const stateOf = entry => keys.find(k => entry.ids.every(id => (act?.[k] || []).includes(id))) || 'none'
              const setState = (entry, state) => {
                const next = { ...act }
                for (const k of keys) next[k] = (act?.[k] || []).filter(id => !entry.ids.includes(id) && exists(id))
                if (state !== 'none') next[state] = [...next[state], ...entry.ids]
                update(next)
              }
              const stated = elements.filter(e => (e.states || []).length)
              const setValue = id => {
                const entry = (act?.set || []).find(s => s.id === id)
                return entry ? `${entry.mode || 'set'}:${entry.state || ''}` : ''
              }
              const changeSet = (id, value) => {
                const next = (act?.set || []).filter(s => s.id !== id && exists(s.id))
                if (value) { const [mode, state] = value.split(':'); next.push({ id, state, mode }) }
                update({ ...act, set: next })
              }
              return (
                <div role="group" aria-label={t('properties.interactions.targets', { name })} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {list.map(entry => (
                    <div key={entry.key} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button onClick={() => onSelectElement?.(entry.ids[0])} title={t('properties.interactions.selectIt')}
                        style={{ all: 'unset', flex: 1, minWidth: 0, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {entry.ids.includes(el.id) ? t('properties.interactions.this', { name: entry.label }) : entry.label}
                        {hiddenAtStart(entry) && <span style={{ color: 'var(--text-muted)' }}> · {t('properties.interactions.hiddenAtStart')}</span>}
                      </button>
                      <select className="prop-input" value={stateOf(entry)} onChange={e => setState(entry, e.target.value)}
                        aria-label={t('properties.interactions.onName', { label: entry.label, name })} style={{ width: 84, flexShrink: 0, padding: '2px 4px', fontSize: 11 }}>
                        <option value="none">—</option>
                        {keys.map(k => <option key={k} value={k}>{CHOICES[k]}</option>)}
                      </select>
                    </div>
                  ))}
                  {stated.length > 0 && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{t('properties.states.title')}</div>}
                  {stated.map(e => {
                    const value = setValue(e.id)
                    const known = ['', 'set:', 'cycle:', ...e.states.flatMap(st => [`set:${st.id}`, `toggle:${st.id}`])]
                    return (
                    <div key={`st-${e.id}`} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button onClick={() => onSelectElement?.(e.id)} title={t('properties.interactions.selectIt')}
                        style={{ all: 'unset', flex: 1, minWidth: 0, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {e.id === el.id ? t('properties.interactions.this', { name: labels.get(e.id) }) : labels.get(e.id)}
                      </button>
                      <select className="prop-input" value={value} onChange={ev => changeSet(e.id, ev.target.value)}
                        aria-label={t('properties.interactions.stateOnName', { label: labels.get(e.id), name })} style={{ width: 118, flexShrink: 0, padding: '2px 4px', fontSize: 11 }}>
                        <option value="">—</option>
                        <option value="set:">{t('common.default')}</option>
                        {e.states.map(st => <option key={st.id} value={`set:${st.id}`}>{st.name || t('properties.states.unnamed')}</option>)}
                        {modes.includes('toggle') && e.states.map(st => <option key={`t-${st.id}`} value={`toggle:${st.id}`}>{t('properties.states.toggle', { name: st.name || t('properties.states.unnamed') })}</option>)}
                        {modes.includes('cycle') && e.states.length > 1 && <option value="cycle:">{t('properties.states.next')}</option>}
                        {!known.includes(value) && <option value={value}>{t('properties.states.deleted')}</option>}
                      </select>
                    </div>
                    )
                  })}
                  {list.length || stated.length ? <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{t('properties.interactions.clickName')}</div>
                    : <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.interactions.empty')}</div>}
                </div>
              )
            }
            const rowLabel = text => <span style={{ fontSize: 11, color: 'var(--text-muted)', width: 54, flexShrink: 0 }}>{text}</span>

            return (
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>{t('properties.interactions.title')}</div>
                {!canAct ? (
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '0 0 6px' }}>
                    {t('properties.interactions.ownClicks')}
                  </p>
                ) : (<>
                  {imageClick ? (<>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>{rowLabel(t('properties.interactions.onClick'))}</div>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '0 0 6px' }}>
                      {t('properties.interactions.imageClick')}
                    </p>
                  </>) : (<>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                      {rowLabel(t('properties.interactions.onClick'))}
                      <select className="prop-input" value={action?.type || 'none'} onChange={e => setType(e.target.value)}
                        aria-label={t('properties.interactions.onClick')} style={{ flex: 1, minWidth: 0, padding: '4px 6px' }}>
                        <option value="none">{t('properties.interactions.nothing')}</option>
                        <option value="slide">{t('properties.interactions.goToSlide')}</option>
                        <option value="next">{t('properties.interactions.nextSlide')}</option>
                        <option value="prev">{t('properties.interactions.prevSlide')}</option>
                        <option value="visibility">{t('properties.interactions.visibility')}</option>
                        <option value="url">{t('properties.interactions.url')}</option>
                      </select>
                    </div>
                    {action?.type === 'slide' && (
                      <select className="prop-input" value={missing ? '' : action.slideId}
                        onChange={e => setAction({ type: 'slide', slideId: e.target.value })}
                        aria-label={t('properties.interactions.slideToGo')} style={{ padding: '4px 6px' }}>
                        {missing && <option value="">{action.slideId ? t('properties.interactions.slideDeleted') : t('properties.interactions.chooseSlide')}</option>}
                        {slides.map((s, i) => s.id && <option key={s.id} value={s.id}>{slideLabel(s, i)}</option>)}
                      </select>
                    )}
                    {action?.type === 'visibility' && targetList(action, ['show', 'hide', 'toggle'], setAction, t('properties.interactions.nameClick'), entries, ['set', 'toggle', 'cycle'])}
                    {action?.type === 'url' && (<>
                      <input className="prop-input" type="url" placeholder="https://…" value={action.url || ''}
                        onChange={e => setAction({ ...action, url: e.target.value })}
                        aria-label={t('properties.interactions.webAddress')} aria-invalid={badUrl} />
                      <div style={{ fontSize: 11, color: badUrl ? 'var(--danger)' : 'var(--text-muted)', marginTop: 3 }}>
                        {t('properties.interactions.urlHint')}
                      </div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)', cursor: 'pointer', marginTop: 6 }}>
                        <input type="checkbox" checked={action.newTab !== false}
                          onChange={e => setAction({ ...action, newTab: e.target.checked })}
                          style={{ accentColor: 'var(--accent)' }} />
                        {t('properties.interactions.newTab')}
                      </label>
                    </>)}
                    {action && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>{t('properties.interactions.hoverStyle')}</span>
                        <select className="prop-input" value={el.hoverEffect || 'brighten'}
                          onChange={e => onUpdateWithGroup({ hoverEffect: e.target.value === 'brighten' ? null : e.target.value })}
                          aria-label={t('properties.interactions.hoverStyle')} style={{ padding: '2px 6px', fontSize: 11 }}>
                          <option value="brighten">{t('properties.interactions.brighten')}</option>
                          <option value="lift">{t('properties.interactions.lift')}</option>
                          <option value="grow">{t('properties.interactions.grow')}</option>
                          <option value="none">{t('properties.interactions.nothing')}</option>
                        </select>
                      </div>
                    )}
                  </>)}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '10px 0 6px' }}>
                    {rowLabel(t('properties.interactions.onHover'))}
                    <select className="prop-input" value={hover?.type === 'visibility' ? 'visibility' : 'none'} onChange={e => setHoverType(e.target.value)}
                      aria-label={t('properties.interactions.onHover')} style={{ flex: 1, minWidth: 0, padding: '4px 6px' }}>
                      <option value="none">{t('properties.interactions.nothing')}</option>
                      <option value="visibility">{t('properties.interactions.visibility')}</option>
                    </select>
                  </div>
                  {hover?.type === 'visibility' && (<>
                    {targetList(hover, ['show', 'hide'], setHover, t('properties.interactions.nameHover'), entries.filter(entry => !entry.ids.includes(el.id)), ['set'])}
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                      {t(action ? 'properties.interactions.hoverHintClick' : 'properties.interactions.hoverHint')}
                    </div>
                  </>)}
                </>)}
                {/* States: looks it can be put in, each recorded by choosing it */}
                {(() => {
                  const states = el.states || []
                  const current = states.find(st => st.id === recordingState) || null
                  const setStates = next => onUpdateElement({ states: next })
                  const patchState = patch => setStates(states.map(st => st.id === current.id ? { ...st, ...patch } : st))
                  const addState = () => {
                    const st = { id: newStateId(), name: `State ${states.length + 1}`, duration: DEFAULT_STATE_DURATION, easing: 'ease' }
                    setStates([...states, st])
                    onRecordState?.(st.id)
                  }
                  const deleteState = () => {
                    onRecordState?.(null)
                    onUpdateElement({ states: states.filter(st => st.id !== current.id), ...(el.initialState === current.id ? { initialState: null } : {}) })
                  }
                  const clearState = () => setStates(states.map(st => st.id === current.id ? { id: st.id, name: st.name, duration: st.duration, easing: st.easing } : st))
                  const zoomed = !states.length && !imageClick && withClickToZoom(el, { slideW: presentation?.slideWidth || 960, slideH: presentation?.slideHeight || 540 })
                  const chip = active => ({ padding: '2px 8px', borderRadius: 10, border: '1px solid var(--border)', fontSize: 11, cursor: 'pointer', background: active ? '#d946ef' : 'var(--bg-hover)', color: active ? '#fff' : 'var(--text-secondary)' })
                  const row = { display: 'flex', alignItems: 'center', gap: 6 }
                  return (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ ...row, alignItems: 'flex-start' }}>
                        {rowLabel(t('properties.states.title'))}
                        <div role="group" aria-label={t('properties.states.title')} style={{ display: 'flex', gap: 4, flexWrap: 'wrap', flex: 1 }}>
                          <button aria-pressed={!current} onClick={() => onRecordState?.(null)} style={chip(!current)}>{t('common.default')}</button>
                          {states.map(st => (
                            <button key={st.id} aria-pressed={current?.id === st.id} onClick={() => onRecordState?.(st.id)} style={chip(current?.id === st.id)}>{st.name || t('properties.states.unnamed')}</button>
                          ))}
                          {states.length < MAX_STATES && <button onClick={addState} title={t('properties.states.addTitle')} style={chip(false)}>{t('properties.states.add')}</button>}
                        </div>
                      </div>
                      {current ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6, padding: 8, borderRadius: 6, background: 'rgba(217,70,239,0.08)', border: '1px solid rgba(217,70,239,0.35)' }}>
                          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                            {t(el.type === 'shape' ? 'properties.states.recordingShape' : 'properties.states.recording')}
                          </div>
                          <input className="prop-input" aria-label={t('properties.states.name')} value={current.name || ''} onChange={e => patchState({ name: e.target.value })} />
                          <div style={row}>
                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.states.takes')}</span>
                            <input className="prop-input" type="number" min={0} max={10000} step={50} aria-label={t('properties.states.durationLabel')} value={current.duration ?? DEFAULT_STATE_DURATION}
                              onChange={e => patchState({ duration: Math.max(0, Math.min(10000, Number(e.target.value) || 0)) })} style={{ width: 70 }} />
                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>ms</span>
                            <select className="prop-input" aria-label={t('properties.states.easing')} value={current.easing || 'ease'} onChange={e => patchState({ easing: e.target.value })} style={{ flex: 1, minWidth: 0, padding: '2px 4px', fontSize: 11 }}>
                              {Object.keys(STATE_EASINGS).map(k => <option key={k} value={k}>{t(`properties.easing.${EASING_NAMES[k]}`)}</option>)}
                            </select>
                          </div>
                          <div style={{ ...row, flexWrap: 'wrap', fontSize: 11, color: 'var(--text-muted)' }}>
                            <label style={{ ...row, cursor: 'pointer' }}>
                              <input type="checkbox" checked={!!el.flipX} onChange={e => onUpdateElement({ flipX: e.target.checked })} style={{ accentColor: '#d946ef' }} /> {t('properties.states.flipAcross')}
                            </label>
                            <label style={{ ...row, cursor: 'pointer' }}>
                              <input type="checkbox" checked={!!el.flipY} onChange={e => onUpdateElement({ flipY: e.target.checked })} style={{ accentColor: '#d946ef' }} /> {t('properties.states.flipOver')}
                            </label>
                            <label style={row}>
                              {t('properties.states.scale')} <input className="prop-input" type="number" min={0.1} max={10} step={0.1} aria-label={t('properties.states.scale')} value={el.scale ?? 1}
                                onChange={e => onUpdateElement({ scale: Math.max(0.1, Math.min(10, Number(e.target.value) || 1)) })} style={{ width: 56 }} />
                            </label>
                          </div>
                          {el.type === 'shape' && CLOSED_SHAPES.includes(slide.elements?.find(e => e.id === el.id)?.shape || 'rect') && (
                            <label style={{ ...row, fontSize: 11, color: 'var(--text-muted)' }}>
                              {t('properties.states.shape')}
                              <select className="prop-input" aria-label={t('properties.states.shapeLabel')} value={el.shape || 'rect'} onChange={e => onUpdateElement({ shape: e.target.value })}
                                style={{ flex: 1, minWidth: 0, padding: '2px 4px', fontSize: 11 }}>
                                {SHAPES.filter(sh => CLOSED_SHAPES.includes(sh.id)).map(sh => <option key={sh.id} value={sh.id}>{sh.icon} {sh.name}</option>)}
                              </select>
                            </label>
                          )}
                          {el.type !== 'shape' && (
                            <label style={{ ...row, fontSize: 11, color: 'var(--text-muted)' }}>
                              {t('common.opacity')}
                              <input type="range" min={0} max={1} step={0.05} aria-label={t('properties.states.opacityLabel')} value={el.opacity ?? 1}
                                onChange={e => onUpdateElement({ opacity: Number(e.target.value) })} style={{ flex: 1, accentColor: '#d946ef' }} />
                            </label>
                          )}
                          <label style={{ ...row, fontSize: 11, color: 'var(--text-muted)', cursor: 'pointer' }}>
                            <input type="checkbox" checked={current.zIndex != null} onChange={e => onUpdateElement({ zIndex: e.target.checked ? 9000 : null })} style={{ accentColor: '#d946ef' }} />
                            {t('properties.states.inFront')}
                          </label>
                          <div style={row}>
                            <button className="btn btn-secondary" onClick={clearState} style={{ flex: 1, fontSize: 11, padding: '4px 6px', justifyContent: 'center' }}>{t('properties.states.clear')}</button>
                            <button className="btn btn-danger" onClick={deleteState} style={{ flex: 1, fontSize: 11, padding: '4px 6px', justifyContent: 'center' }}>{t('properties.states.delete')}</button>
                          </div>
                        </div>
                      ) : states.length > 0 ? (
                        <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '6px 0 0' }}>
                          {t('properties.states.chooseHint')}
                        </p>
                      ) : null}
                      {states.length > 0 && (
                        <div style={{ ...row, marginTop: 6 }}>
                          {rowLabel(t('properties.states.startsAs'))}
                          <select className="prop-input" aria-label={t('properties.states.startsAs')} value={states.some(st => st.id === el.initialState) ? el.initialState : ''}
                            onChange={e => onUpdateElement({ initialState: e.target.value || null })} style={{ flex: 1, minWidth: 0, padding: '2px 4px', fontSize: 11 }}>
                            <option value="">{t('common.default')}</option>
                            {states.map(st => <option key={st.id} value={st.id}>{st.name || t('properties.states.unnamed')}</option>)}
                          </select>
                        </div>
                      )}
                      {states.length > 0 && (() => {
                        // Steps: at a press of → or a clicker, counted with the slide's fragments
                        const steps = Object.entries(el.stateSteps || {}).map(([k, v]) => [Number(k), v])
                          .filter(([k]) => Number.isInteger(k) && k > 0).sort((a, b) => a[0] - b[0])
                        const byStep = Object.fromEntries(steps)
                        const setSteps = next => onUpdateElement({ stateSteps: Object.keys(next).length ? next : null })
                        const used = (slide.elements || []).flatMap(e => [...(e.fragment ? [e.fragmentIndex || 1] : []), ...Object.keys(e.stateSteps || {}).map(Number)])
                        const nextStep = Math.max(0, ...used.filter(Number.isFinite)) + 1
                        const moveStep = (from, to) => {
                          if (!Number.isInteger(to) || to < 1 || to === from || byStep[to] !== undefined) return
                          const next = { ...byStep }
                          delete next[from]
                          setSteps({ ...next, [to]: byStep[from] })
                        }
                        return (
                          <div style={{ marginTop: 6 }}>
                            {steps.map(([step, state]) => (
                              <div key={step} style={{ ...row, marginBottom: 4 }}>
                                <span style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>{t('properties.states.atStep')}</span>
                                <input className="prop-input" type="number" min={1} max={1000} aria-label={t('properties.states.step', { step })} value={step}
                                  onChange={e => moveStep(step, Math.round(Number(e.target.value)))} style={{ width: 52 }} />
                                <select className="prop-input" aria-label={t('properties.states.stateAtStep', { step })} value={states.some(st => st.id === state) ? state : ''}
                                  onChange={e => setSteps({ ...byStep, [step]: e.target.value || null })} style={{ flex: 1, minWidth: 0, padding: '2px 4px', fontSize: 11 }}>
                                  <option value="">{t('common.default')}</option>
                                  {states.map(st => <option key={st.id} value={st.id}>{st.name || t('properties.states.unnamed')}</option>)}
                                </select>
                                <button onClick={() => { const next = { ...byStep }; delete next[step]; setSteps(next) }} title={t('properties.states.removeStepTitle')} aria-label={t('properties.states.removeStep', { step })}
                                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 14, padding: '0 2px' }}>×</button>
                              </div>
                            ))}
                            <button onClick={() => setSteps({ ...byStep, [nextStep]: states[0].id })} title={t('properties.states.addStepTitle')} style={chip(false)}>{t('properties.states.addStep')}</button>
                            {steps.length > 0 && (
                              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '4px 0 0' }}>
                                {t('properties.states.stepsHint')}
                              </p>
                            )}
                          </div>
                        )
                      })()}
                      {states.some(st => st.flipX || st.flipY) && (
                        <label style={{ ...row, fontSize: 11, color: 'var(--text-muted)', cursor: 'pointer', marginTop: 6 }}>
                          <input type="checkbox" checked={!!el.backfaceHidden} onChange={e => onUpdateElement({ backfaceHidden: e.target.checked || null })} style={{ accentColor: 'var(--accent)' }} />
                          {t('properties.states.backface')}
                        </label>
                      )}
                      {zoomed && (
                        <button className="btn btn-secondary" onClick={() => { onUpdateElement({ states: zoomed.states }); onUpdateWithGroup({ clickAction: zoomed.clickAction }) }}
                          title={t('properties.states.zoomTitle')} style={{ width: '100%', fontSize: 11, padding: '4px 6px', justifyContent: 'center', marginTop: 6 }}>
                          {t('properties.states.zoom')}
                        </button>
                      )}
                    </div>
                  )
                })()}
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)', cursor: 'pointer', marginTop: 8 }}>
                  <input type="checkbox" checked={!!el.startHidden}
                    onChange={e => onUpdateWithGroup({ startHidden: e.target.checked || null })}
                    style={{ accentColor: 'var(--accent)' }} />
                  {t('properties.interactions.startHidden')}
                </label>
                {el.startHidden && !shownByAnAction && (
                  <div style={{ fontSize: 11, color: 'var(--danger)', marginTop: 3 }}>{t('properties.interactions.notShown')}</div>
                )}
                {(action || hover || el.startHidden) && el.groupId && (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>{t('properties.interactions.wholeGroup')}</div>
                )}
                {(action || hover || el.startHidden || el.states?.length > 0) && (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>{t('properties.interactions.works')}</div>
                )}
              </div>
            )
          })()}
        </div>
      )}
      {tab === 'animate' && !selectedElement && (
        <div className="prop-section">
          <p className="prop-hint" style={{ margin: 0 }}>{t('properties.animation.selectHint')}</p>
        </div>
      )}
      {tab === 'animate' && (<>
        {/* Auto-Animate & Transition */}
        <div className="prop-section">
          <SectionHead k="transition">{t('properties.transition.title')}</SectionHead>
          {!collapsed.transition && (<>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', marginBottom: 8, userSelect: 'none' }}>
            <input type="checkbox" checked={slide.autoAnimate || false}
              onChange={e => onUpdateSlide({ autoAnimate: e.target.checked })}
              style={{ accentColor: 'var(--accent)' }} />
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t('properties.transition.autoAnimate')}</span>
          </label>
          {slide.autoAnimate && (
            <div style={{ marginBottom: 10, padding: '6px 8px', background: 'rgba(30,96,255,0.08)', borderRadius: 6, border: '1px solid rgba(30,96,255,0.2)' }}>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 6 }}>
                {t('properties.transition.autoAnimateHint')}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.transition.durationS')}</div>
                  <input className="prop-input" type="number" min="0.1" max="5" step="0.1"
                    value={slide.autoAnimateDuration || 1}
                    onChange={e => onUpdateSlide({ autoAnimateDuration: Math.max(0.1, Math.min(5, Number(e.target.value) || 1)) })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.states.easing')}</div>
                  <select className="prop-input" value={slide.autoAnimateEasing || 'ease'}
                    onChange={e => onUpdateSlide({ autoAnimateEasing: e.target.value })}
                  >
                    <option value="ease">{t('properties.transition.easing.ease')}</option>
                    <option value="ease-in">{t('properties.transition.easing.easeIn')}</option>
                    <option value="ease-out">{t('properties.transition.easing.easeOut')}</option>
                    <option value="ease-in-out">{t('properties.transition.easing.easeInOut')}</option>
                    <option value="linear">{t('properties.transition.easing.linear')}</option>
                    <option value="cubic-bezier(0.25, 0.46, 0.45, 0.94)">{t('properties.easing.smooth')}</option>
                    <option value="cubic-bezier(0.68, -0.55, 0.27, 1.55)">{t('properties.easing.spring')}</option>
                  </select>
                </div>
              </div>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.transition.slideTransition')}</div>
              <select className="prop-input" value={slide.transition || ''}
                onChange={e => onUpdateSlide({ transition: e.target.value || null })}
              >
                <option value="">{t('common.default')}</option>
                <option value="none">{t('common.none')}</option>
                <option value="fade">{t('properties.transition.type.fade')}</option>
                <option value="slide">{t('properties.transition.type.slide')}</option>
                <option value="convex">{t('properties.transition.type.convex')}</option>
                <option value="concave">{t('properties.transition.type.concave')}</option>
                <option value="zoom">{t('properties.transition.type.zoom')}</option>
                <option value="differential-rotation">{t('properties.transition.type.differentialRotation')}</option>
              </select>
            </div>
            <div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.transition.speed')}</div>
              <select className="prop-input" value={slide.transitionSpeed || ''}
                onChange={e => onUpdateSlide({ transitionSpeed: e.target.value || null })}
              >
                <option value="">{t('common.default')}</option>
                <option value="fast">{t('properties.transition.fast')}</option>
                <option value="slow">{t('properties.transition.slow')}</option>
              </select>
            </div>
          </div>
          </>)}
        </div>
      </>)}

      {/* Slide: its background and footer, then the rest folded away */}
      {tab === 'slide' && (<>
        <div className="prop-section">
          <h3>{t('properties.slide.background')}</h3>
          <BackgroundEditor slide={slide} onUpdateSlide={onUpdateSlide} theme={theme} colors={themeColors} />
        </div>
        {/* Slide Section + Footer Style */}
        <div className="prop-section">
          <SectionHead k="footer">{t('properties.footer.title')}</SectionHead>
          {!collapsed.footer && (<>

          {/* Show footer on this slide */}
          {(presentation?.showFooter || presentation?.showPageNumbers) && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', marginBottom: 8, userSelect: 'none' }}>
              <input type="checkbox" checked={slide.showSlideFooter !== false}
                onChange={e => onUpdateSlide({ showSlideFooter: e.target.checked })}
                style={{ accentColor: 'var(--accent)' }} />
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t('properties.footer.show')}</span>
            </label>
          )}

          {/* Per-slide page number toggle */}
          {presentation?.showPageNumbers && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', marginBottom: 8, userSelect: 'none' }}>
              <input type="checkbox" checked={slide.showPageNumber !== false}
                onChange={e => onUpdateSlide({ showPageNumber: e.target.checked })}
                style={{ accentColor: 'var(--accent)' }} />
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t('properties.footer.pageNumber')}</span>
            </label>
          )}

          {/* Basic mode: section name input */}
          {(presentation?.footerMode || 'basic') === 'basic' && (
            <input
              className="prop-input"
              type="text"
              value={slide.section || ''}
              onChange={e => onUpdateSlide({ section: e.target.value })}
              placeholder={t('properties.footer.sectionPlaceholder')}
              style={{ marginBottom: 10 }}
            />
          )}

          {/* Sequence mode: pick active section for this slide */}
          {presentation?.footerMode === 'sequence' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{t('properties.footer.activeSection')}</div>
              {(presentation.sequenceSections || []).length === 0 ? (
                <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('properties.footer.noSections')}</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <button
                    style={{
                      padding: '4px 8px', fontSize: 11, textAlign: 'left', cursor: 'pointer',
                      background: slide.activeSection == null ? 'var(--accent)' : 'var(--bg-hover)',
                      border: '1px solid var(--border)', borderRadius: 4,
                      color: slide.activeSection == null ? 'white' : 'var(--text-secondary)',
                    }}
                    onClick={() => onUpdateSlide({ activeSection: null })}
                  >
                    {t('common.none')}
                  </button>
                  {(presentation.sequenceSections || []).map((sec, i) => {
                    const secLabel = typeof sec === 'string' ? sec : (sec?.label || '')
                    return (
                      <button
                        key={i}
                        style={{
                          padding: '4px 8px', fontSize: 11, textAlign: 'left', cursor: 'pointer',
                          background: slide.activeSection === i ? 'var(--accent)' : 'var(--bg-hover)',
                          border: '1px solid var(--border)', borderRadius: 4,
                          color: slide.activeSection === i ? 'white' : 'var(--text-secondary)',
                        }}
                        onClick={() => onUpdateSlide({ activeSection: i })}
                      >
                        {secLabel || t('properties.footer.section', { n: i + 1 })}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          </>)}
        </div>
        <div className="prop-section">
          <SectionHead k="advanced">{t('properties.advanced.title')}</SectionHead>
          {collapsed.advanced && <p className="prop-hint" style={{ margin: 0 }}>{t('properties.advanced.hint')}</p>}
        </div>
        {!collapsed.advanced && (<>
          {/* Slide Grouping */}
          <div className="prop-section">
            <SectionHead k="slideGroup">{t('properties.slideGroup.title')}</SectionHead>
            {!collapsed.slideGroup && (<>
            {(() => {
              const slides = presentation?.slides || []
              const idx = slides.indexOf(slide)
              const groupId = slide.slideGroup
              const groupSlides = groupId ? slides.map((s, i) => ({ s, i })).filter(({ s }) => s.slideGroup === groupId) : []
              const isGrouped = !!groupId && groupSlides.length > 1
              const isFirst = isGrouped && groupSlides[0].i === idx
              const posInGroup = isGrouped ? groupSlides.findIndex(g => g.i === idx) + 1 : null
              const prevSlide = idx > 0 ? slides[idx - 1] : null
              const nextSlide = idx < slides.length - 1 ? slides[idx + 1] : null
              const canGroupPrev = idx > 0
              const canGroupNext = idx < slides.length - 1

              const groupWith = (otherIdx) => {
                const other = slides[otherIdx]
                const gid = slide.slideGroup || other.slideGroup || crypto.randomUUID()
                const patch = {}
                slides.forEach((s, i) => {
                  if (i === idx || i === otherIdx || (s.slideGroup && (s.slideGroup === slide.slideGroup || s.slideGroup === other.slideGroup))) {
                    patch[i] = gid
                  }
                })
                const updated = slides.map((s, i) => patch[i] !== undefined ? { ...s, slideGroup: patch[i] } : s)
                onUpdateSlide({ __replaceAllSlides: updated })
              }

              const ungroup = () => {
                const updated = slides.map(s => s.slideGroup === groupId ? { ...s, slideGroup: null } : s)
                onUpdateSlide({ __replaceAllSlides: updated })
              }

              const ungroupThis = () => {
                onUpdateSlide({ slideGroup: null })
              }

              return (
                <div>
                  {isGrouped ? (
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--text-primary)', marginBottom: 6 }}>
                        {t('properties.slideGroup.position', { n: posInGroup, total: groupSlides.length })}
                      </div>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '4px 8px', justifyContent: 'center' }} onClick={ungroupThis}>{t('properties.slideGroup.remove')}</button>
                        <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '4px 8px', justifyContent: 'center' }} onClick={ungroup}>{t('properties.slideGroup.ungroupAll')}</button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>{t('properties.slideGroup.hint')}</div>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {canGroupPrev && (
                          <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '4px 8px', justifyContent: 'center' }} onClick={() => groupWith(idx - 1)}>
                            {t('properties.slideGroup.withPrev')}
                          </button>
                        )}
                        {canGroupNext && (
                          <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '4px 8px', justifyContent: 'center' }} onClick={() => groupWith(idx + 1)}>
                            {t('properties.slideGroup.withNext')}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )
            })()}
            </>)}
          </div>

          {/* Scrolling: a canvas taller or wider than the screen */}
          <div className="prop-section">
            <SectionHead k="scroll">{t('properties.scroll.title')}</SectionHead>
            {!collapsed.scroll && (() => {
              const vw = presentation?.slideWidth || 960
              const vh = presentation?.slideHeight || 540
              const axis = scrollAxis(slide, vw, vh)
              const canvasW = getCanvasWidth(slide, vw, vh)
              const canvasH = getCanvasHeight(slide, vh)
              const screen = axis === 'x' ? vw : vh
              const length = axis === 'x' ? canvasW : canvasH
              const screens = length / screen
              // A slide scrolls one way, so a length for one clears the other's
              const setScroll = (to, px) => onUpdateSlide(to === 'x'
                ? { scrollWidth: px > vw ? Math.min(Math.round(px), vw * MAX_SCREENS) : undefined, scrollHeight: undefined }
                : { scrollHeight: px > vh ? Math.min(Math.round(px), vh * MAX_SCREENS) : undefined, scrollWidth: undefined })
              const offCanvas = (slide?.elements || []).filter(el => !isPinned(el) && ((el.x ?? 0) >= canvasW || (el.y ?? 0) >= canvasH)).length
              return (<>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 6 }}>{t('properties.scroll.scroll')}</div>
                <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                  {[[null, t('common.off')], ['y', t('properties.scroll.down')], ['x', t('properties.scroll.sideways')]].map(([to, label]) => (
                    <button
                      key={to || 'off'}
                      className={`btn ${axis === to ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ flex: 1, fontSize: 11, padding: '4px 0' }}
                      // Turning the other way keeps how many screens the canvas is
                      onClick={() => to ? setScroll(to, (axis ? screens : 2) * (to === 'x' ? vw : vh)) : setScroll('y', 0)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {axis && (<>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 6 }}>{t(axis === 'x' ? 'properties.scroll.canvasWidth' : 'properties.scroll.canvasHeight')}</div>
                  <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                    {[1.5, 2, 3].map(k => (
                      <button
                        key={k}
                        className={`btn ${Math.abs(screens - k) < 0.001 ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ flex: 1, fontSize: 11, padding: '4px 0' }}
                        onClick={() => setScroll(axis, screen * k)}
                      >
                        {`${k}\u00d7`}
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
                    <div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t(axis === 'x' ? 'properties.scroll.widthPx' : 'properties.scroll.heightPx')}</div>
                      {/* Set on Enter or leaving the field: a length typed a digit at a
                          time would turn scrolling off and on as it went */}
                      <input className="prop-input" type="number" min={screen} max={screen * MAX_SCREENS} step={20}
                        key={`${slide?.id}:${axis}:${length}`}
                        defaultValue={length}
                        onBlur={e => setScroll(axis, Number(e.target.value) || 0)}
                        onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }}
                      />
                    </div>
                    <div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.scroll.screens')}</div>
                      <input className="prop-input" type="text" readOnly value={+screens.toFixed(2)} />
                    </div>
                  </div>
                </>)}
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                  {t(axis === 'y' ? 'properties.scroll.hintDown' : axis === 'x' ? 'properties.scroll.hintAcross' : 'properties.scroll.hintOff')}
                </div>
                {offCanvas > 0 && (
                  <div style={{ fontSize: 10, color: 'var(--danger)', marginTop: 6 }}>
                    {t('properties.scroll.offCanvas', { count: offCanvas })}
                  </div>
                )}
              </>)
            })()}
          </div>

          {/* Present Grid per-slide override */}
          <div className="prop-section">
            <SectionHead k="presentGrid">{t('properties.presentGrid.title')}</SectionHead>
            {!collapsed.presentGrid && (<>
            <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
              {[['default', t('common.default')], ['show', t('common.show')], ['hide', t('common.hide')]].map(([val, label]) => {
                const current = slide.showPresentGrid == null ? 'default' : (slide.showPresentGrid ? 'show' : 'hide')
                return (
                  <button
                    key={val}
                    className={`bg-type-tab ${current === val ? 'active' : ''}`}
                    onClick={() => {
                      const newVal = val === 'default' ? null : val === 'show'
                      onUpdateSlide({ showPresentGrid: newVal })
                    }}
                    style={{ flex: 1 }}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
              {t(presentation?.showPresentGrid ? 'properties.presentGrid.defaultOn' : 'properties.presentGrid.defaultOff')}
            </div>
            </>)}
          </div>

          {/* Layout Grid */}
          <div className="prop-section">
            <SectionHead k="layoutGrid">{t('properties.layoutGrid.title')}</SectionHead>
            {!collapsed.layoutGrid && (<>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', marginBottom: 8, userSelect: 'none' }}>
              <input type="checkbox" checked={slide.layoutGrid?.enabled || false}
                onChange={e => onUpdateSlide({ layoutGrid: { columns: 3, rows: 0, gutter: 20, marginX: 40, marginY: 40, snap: true, ...(slide.layoutGrid || {}), enabled: e.target.checked } })}
                style={{ accentColor: 'var(--accent)' }} />
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t('properties.layoutGrid.show')}</span>
            </label>
            {slide.layoutGrid?.enabled && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.layoutGrid.columns')}</div>
                  <input className="prop-input" type="number" min="1" max="12"
                    value={slide.layoutGrid?.columns ?? 3}
                    onChange={e => onUpdateSlide({ layoutGrid: { ...slide.layoutGrid, columns: Math.max(1, Math.min(12, Number(e.target.value) || 3)) } })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.layoutGrid.rows')}</div>
                  <input className="prop-input" type="number" min="0" max="12"
                    value={slide.layoutGrid?.rows ?? 0}
                    onChange={e => onUpdateSlide({ layoutGrid: { ...slide.layoutGrid, rows: Math.max(0, Math.min(12, Number(e.target.value) || 0)) } })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.layoutGrid.gutter')}</div>
                  <input className="prop-input" type="number" min="0" max="100"
                    value={slide.layoutGrid?.gutter ?? 20}
                    onChange={e => onUpdateSlide({ layoutGrid: { ...slide.layoutGrid, gutter: Math.max(0, Math.min(100, Number(e.target.value) || 0)) } })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.layoutGrid.marginX')}</div>
                  <input className="prop-input" type="number" min="0" max="200"
                    value={slide.layoutGrid?.marginX ?? 40}
                    onChange={e => onUpdateSlide({ layoutGrid: { ...slide.layoutGrid, marginX: Math.max(0, Number(e.target.value) || 0) } })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{t('properties.layoutGrid.marginY')}</div>
                  <input className="prop-input" type="number" min="0" max="200"
                    value={slide.layoutGrid?.marginY ?? 40}
                    onChange={e => onUpdateSlide({ layoutGrid: { ...slide.layoutGrid, marginY: Math.max(0, Number(e.target.value) || 0) } })}
                  />
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', gridColumn: 'span 2' }}>
                  <input type="checkbox" checked={slide.layoutGrid?.snap !== false}
                    onChange={e => onUpdateSlide({ layoutGrid: { ...slide.layoutGrid, snap: e.target.checked } })}
                    style={{ accentColor: 'var(--accent)' }} />
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t('properties.layoutGrid.snap')}</span>
                </label>
                {/* Ratio presets */}
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 3 }}>{t('properties.layoutGrid.presets')}</div>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {[
                      { label: '2-col', columns: 2, gutter: 20 },
                      { label: '3-col', columns: 3, gutter: 20 },
                      { label: '4-col', columns: 4, gutter: 16 },
                      { label: '6-col', columns: 6, gutter: 12 },
                      { label: '3x3', columns: 3, rows: 3, gutter: 16 },
                      { label: '4x3', columns: 4, rows: 3, gutter: 12 },
                    ].map(preset => (
                      <button key={preset.label}
                        onClick={() => onUpdateSlide({ layoutGrid: { ...slide.layoutGrid, columns: preset.columns, rows: preset.rows ?? 0, gutter: preset.gutter } })}
                        style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text-secondary)', borderRadius: 4, padding: '2px 6px', fontSize: 10, cursor: 'pointer' }}
                      >{preset.label}</button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            </>)}
          </div>

          {/* Axis Lines */}
          <div className="prop-section">
            <SectionHead k="axisLines">{t('properties.axisLines.title')}</SectionHead>
            {!collapsed.axisLines && (<>
            {(slide.axisLines || []).map((al, i) => (
              <div key={al.id} style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                <select className="prop-input" value={al.axis}
                  onChange={e => {
                    const updated = [...(slide.axisLines || [])]
                    updated[i] = { ...al, axis: e.target.value, position: e.target.value === 'x' ? Math.round(960 / 3) : 270 }
                    onUpdateSlide({ axisLines: updated })
                  }}
                  style={{ width: 40, padding: '2px 4px', fontSize: 11 }}
                >
                  <option value="x">{t('properties.axisLines.vertical')}</option>
                  <option value="y">{t('properties.axisLines.horizontal')}</option>
                </select>
                <input className="prop-input" type="number" min="0" max={al.axis === 'x' ? 960 : 540}
                  value={al.position}
                  onChange={e => {
                    const updated = [...(slide.axisLines || [])]
                    updated[i] = { ...al, position: Math.max(0, Math.min(al.axis === 'x' ? 960 : 540, Number(e.target.value) || 0)) }
                    onUpdateSlide({ axisLines: updated })
                  }}
                  style={{ width: 48, fontSize: 11, textAlign: 'center' }}
                />
                {/* Position ratio presets */}
                <div style={{ display: 'flex', gap: 2 }}>
                  {[
                    { label: '⅓', frac: 1/3 },
                    { label: '½', frac: 1/2 },
                    { label: '⅔', frac: 2/3 },
                  ].map(({ label, frac }) => (
                    <button key={label}
                      onClick={() => {
                        const updated = [...(slide.axisLines || [])]
                        updated[i] = { ...al, position: Math.round((al.axis === 'x' ? 960 : 540) * frac) }
                        onUpdateSlide({ axisLines: updated })
                      }}
                      style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text-muted)', borderRadius: 3, padding: '1px 4px', fontSize: 10, cursor: 'pointer', lineHeight: 1.2 }}
                      title={`${Math.round(frac * 100)}%`}
                    >{label}</button>
                  ))}
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 2, cursor: 'pointer' }}>
                  <input type="checkbox" checked={al.snap !== false}
                    onChange={e => {
                      const updated = [...(slide.axisLines || [])]
                      updated[i] = { ...al, snap: e.target.checked }
                      onUpdateSlide({ axisLines: updated })
                    }}
                    style={{ accentColor: 'var(--accent)', width: 12, height: 12 }}
                  />
                  <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>{t('properties.axisLines.snap')}</span>
                </label>
                <button
                  onClick={() => {
                    const updated = (slide.axisLines || []).filter((_, j) => j !== i)
                    onUpdateSlide({ axisLines: updated })
                  }}
                  title={t('properties.axisLines.remove')}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 12, padding: '0 2px', lineHeight: 1 }}
                >&times;</button>
              </div>
            ))}
            <button
              className="btn btn-secondary"
              style={{ width: '100%', justifyContent: 'center', fontSize: 11, padding: '3px 8px', marginTop: 4 }}
              onClick={() => {
                const existing = slide.axisLines || []
                const axis = existing.length % 2 === 0 ? 'x' : 'y'
                onUpdateSlide({ axisLines: [...existing, { id: crypto.randomUUID(), axis, position: axis === 'x' ? Math.round(960 / 3) : 270, visible: true, snap: true }] })
              }}
            >{t('properties.axisLines.add')}</button>
            </>)}
          </div>

          {/* Custom CSS — template editor only */}
          {isTemplate && presentation && onUpdatePresentation && (
            <div className="prop-section">
              <SectionHead k="customCss">{t('properties.customCss.title')}</SectionHead>
              {!collapsed.customCss && (<>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
                {t('properties.customCss.hint')}
              </p>
              <textarea
                value={presentation.customCSS || ''}
                onChange={e => onUpdatePresentation({ customCSS: e.target.value })}
                placeholder={`/* Example */\n.reveal .slides section h1 {\n  color: #6366f1;\n  text-transform: uppercase;\n}`}
                spellCheck={false}
                style={{
                  width: '100%', minHeight: 140, background: '#0d0d1a', color: '#e2e8f0',
                  fontFamily: "'Fira Code','JetBrains Mono',monospace", fontSize: 11,
                  padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 6,
                  outline: 'none', resize: 'vertical', lineHeight: 1.5, tabSize: 2,
                  boxSizing: 'border-box',
                }}
                onKeyDown={e => {
                  if (e.key === 'Tab') {
                    e.preventDefault()
                    const { selectionStart: s, selectionEnd: end, value } = e.target
                    const next = value.substring(0, s) + '  ' + value.substring(end)
                    e.target.value = next
                    onUpdatePresentation({ customCSS: next })
                    requestAnimationFrame(() => { e.target.selectionStart = e.target.selectionEnd = s + 2 })
                  }
                }}
              />
              </>)}
            </div>
          )}
        </>)}
      </>)}
      </div>
    </div>
  )
}
