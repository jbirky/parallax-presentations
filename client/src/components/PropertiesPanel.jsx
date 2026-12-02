// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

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
import { geometrySteps, geometryTikz } from '../utils/geometryDiagram'
import { SHAPES } from '../utils/shapeUtils'
import { TEXT3D_DEFAULTS, TEXT3D_PRESETS, TEXT3D_LIMITS, TEXT3D_EXTRUDED_DEPTH } from '../utils/text3d'

const EASING_NAMES = { ease: 'Smooth', 'ease-in-out': 'Ease in and out', 'ease-out': 'Ease out', 'ease-in': 'Ease in', linear: 'Steady', spring: 'Spring' }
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

const CODE_LANGUAGES = [
  { id: 'plaintext', label: 'Plain Text' },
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
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Text</div>
        <input ref={inputRef} className="prop-input" placeholder="e.g. Smith et al. (2023)"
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
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Link (optional)</div>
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
  const cited = element.citationKey && (element.citationText || element.citationLink)
    ? bibliography.find(e => e.key === element.citationKey) : null
  return (
    <div style={{ marginTop: 8, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600 }}>Citation</div>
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
            Cites {cited.title || cited.key}
          </span>
          <button className="btn btn-ghost" style={{ padding: '0 4px', fontSize: 12, lineHeight: 1 }}
            title="Stop citing it, unless the text names it" aria-label="Stop citing it"
            onClick={() => onUpdate({ citationKey: null })}>×</button>
        </div>
      )}
      {(element.citationText || element.citationLink) && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Color</div>
            <input type="color" value={element.citationColor || '#808080'}
              onChange={e => onUpdate({ citationColor: e.target.value })}
              style={{ width: '100%', height: 24, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer' }} />
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Display</div>
            <select className="prop-input" value={element.citationMode || 'caption'}
              onChange={e => onUpdate({ citationMode: e.target.value })}
              style={{ padding: '4px 6px' }}>
              <option value="caption">Caption bar</option>
              <option value="side">Side reference</option>
            </select>
          </div>
          {(element.citationMode || 'caption') === 'caption' && (
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Align</div>
              <select className="prop-input" value={element.citationAlign || 'left'}
                onChange={e => onUpdate({ citationAlign: e.target.value })}
                style={{ padding: '4px 6px' }}>
                <option value="left">Left</option>
                <option value="right">Right</option>
              </select>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Copies a TikZ diagram's code, for pasting into a LaTeX document
function CopyTikzButton({ tikz, label = 'Copy TikZ' }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(tikz || '')
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch (err) {
      alert('Couldn’t copy: ' + err.message)
    }
  }
  return (
    <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 12 }} onClick={copy} disabled={!tikz}>
      {copied ? 'Copied' : label}
    </button>
  )
}

// A text path's or 3D text's font
function FontFamilySelect({ value, onChange, globalFont }) {
  return (
    <select className="prop-input" value={value || ''} onChange={e => onChange(e.target.value || null)}>
      <option value="">↺ Use Global ({deckFont(globalFont).split(',')[0].replace(/'/g, '')})</option>
      <option value="sans-serif">Default Sans</option>
      <optgroup label="Sans-serif">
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
      <optgroup label="Rounded">
        <option value="Comfortaa, sans-serif">Comfortaa</option>
        <option value="Nunito, sans-serif">Nunito</option>
        <option value="'Nunito Sans', sans-serif">Nunito Sans</option>
        <option value="Quicksand, sans-serif">Quicksand</option>
        <option value="Dosis, sans-serif">Dosis</option>
        <option value="'M PLUS Rounded 1c', sans-serif">M PLUS Rounded 1c</option>
        <option value="Jura, sans-serif">Jura</option>
      </optgroup>
      <optgroup label="Condensed">
        <option value="'Barlow Condensed', sans-serif">Barlow Condensed</option>
        <option value="'Asap Condensed', sans-serif">Asap Condensed</option>
        <option value="'Roboto Condensed', sans-serif">Roboto Condensed</option>
      </optgroup>
      <optgroup label="Serif">
        <option value="Georgia, serif">Georgia</option>
        <option value="'Times New Roman', serif">Times New Roman</option>
        <option value="'Playfair Display', serif">Playfair Display</option>
        <option value="Merriweather, serif">Merriweather</option>
        <option value="'STIX Two Text', serif">STIX Two Text</option>
        <option value="'EB Garamond', Georgia, serif">EB Garamond</option>
        <option value="'Computer Modern Serif', serif">Computer Modern</option>
        <option value="'Latin Modern Roman', serif">Latin Modern Roman</option>
      </optgroup>
      <optgroup label="Monospace">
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
      <optgroup label="Display">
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

// What the inspector calls an element, at the top of its tabs
const ELEMENT_NAMES = {
  text: 'Text box', textpath: 'Text path', text3d: '3D text', kinetic: 'Kinetic text', image: 'Image', shape: 'Shape',
  table: 'Table', video: 'Video', audio: 'Audio', model: '3D model', icon: 'Icon', callout: 'Callout', drawing: 'Drawing',
  html: 'HTML embed', d3: 'D3 embed', p5: 'p5.js sketch', code: 'Code', latex: 'LaTeX', markdown: 'Markdown',
  equation: 'Interactive equation', timeline: 'Timeline', graph: 'Graph', tikz: 'TikZ diagram', diagram: 'Diagram',
  feynman: 'Feynman diagram', circuit: 'Circuit diagram', logic: 'Logic diagram', freebody: 'Free-body diagram',
  venn: 'Venn diagram', timing: 'Timing diagram', gantt: 'Gantt chart', chart: 'Chart', music: 'Music notation', imageviewer: 'Image viewer', raydiagram: 'Ray diagram', geometry: 'Geometry construction', molecule: 'Molecule',
  periodic: 'Periodic table', harmonics: 'Spherical harmonics', poll: 'Poll',
}
export function elementName(el) {
  if (el?.type === 'graph' && el.dims === 3) return '3D graph'
  return ELEMENT_NAMES[el?.type] || (el?.type ? el.type.charAt(0).toUpperCase() + el.type.slice(1) : 'Element')
}

export default function PropertiesPanel({ slide, selectedElement, pluginInfo = null, onUpdatePlugin, onUpdateSlide, onUpdateElement, onUpdateWithGroup, onSelectElement, onDeleteElement, onBringForward, onSendBackward, onEditHtml, onEditCode, onEditLatex, onEditTikz, onEditGraph, onEditEquation, onEditFeynman, onEditCircuit, onEditLogic, onEditFreebody, onEditVenn, onEditTiming, onEditGantt, onEditChart, onEditMusic, onEditViewer, onEditOptics, onEditGeometry, onEditMolecule, onGraphPoll, onCiteElement, onEditP5, presentation, onUpdatePresentation, selectedElementIds, onDeleteSelectedElements, isTemplate = false, activeMathNode, onUpdateMathNode, onCloseMathNode, onPreviewSlide, currentSlideIndex, recordingState = null, onRecordState, tab: tabProp, onTabChange, theme = 'black', themeColors = null }) {
  // The inspector's tab, Format, Animate or Slide, as in Keynote; the editor
  // can choose it (Slide › Transition… opens Animate)
  const [ownTab, setOwnTab] = useState('format')
  const tab = tabProp || ownTab
  const chooseTab = t => { setOwnTab(t); onTabChange?.(t) }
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
      alert('Upload failed: ' + err.message)
    } finally {
      setVideoUploading(false)
    }
  }

  async function handleModelUpload(file) {
    if (!file || !presentation?.id) return
    if (!isModelFile(file.name)) { alert('3D models can be STL or GLB files.'); return }
    setModelUploading(true)
    try {
      const result = await api.uploadFileToPresentation(presentation.id, file)
      if (result.url) onUpdateElement({ src: result.url, name: file.name })
    } catch (err) {
      alert('Upload failed: ' + err.message)
    } finally {
      setModelUploading(false)
    }
  }

  if (!slide) {
    return (
      <div className="properties-panel">
        <div className="prop-section">
          <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>No slide selected</p>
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
            title={`Preview slide ${(currentSlideIndex ?? 0) + 1} in a new window`}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5,3 19,12 5,21"/></svg>
            Preview Slide {(currentSlideIndex ?? 0) + 1}
          </button>
        </div>
      )}

      {/* ── Inline Math Node Editor ────────────────────────────────────────── */}
      {activeMathNode && (
        <div className="prop-section" style={{ borderBottom: '2px solid var(--accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h3 style={{ margin: 0 }}>Inline Math</h3>
            <button
              onClick={onCloseMathNode}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px 4px', fontSize: 14, lineHeight: 1 }}
              title="Close math editor"
            >✕</button>
          </div>

          {/* Live KaTeX preview */}
          <div
            style={{ background: '#0a0a14', border: '1px solid var(--border)', borderRadius: 6, padding: '10px 12px', marginBottom: 10, minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', overflow: 'auto', fontSize: 16 }}
            dangerouslySetInnerHTML={{ __html: mathPreviewHtml }}
          />

          {/* LaTeX source */}
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>LaTeX source</div>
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
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Display mode (centered block)</span>
          </label>

          {/* Font size + color */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Font size (px)</div>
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
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Color</div>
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
      <div className="inspector-tabs" role="tablist" aria-label="Inspector">
        {[['format', 'Format'], ['animate', 'Animate'], ['slide', 'Slide']].map(([id, label]) => (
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
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>📌 {selectedElementIds.length} elements selected</span>
              <button className="btn btn-danger" style={{ fontSize: 11, padding: '3px 8px' }} onClick={onDeleteSelectedElements}>Delete All</button>
            </div>
          )}

          {selectedElement.type === 'text' && <h4 className="prop-subhead">Text</h4>}
          {/* Text spacing controls */}
          {selectedElement.type === 'text' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Line Height</div>
                <input className="prop-input" type="number" min={0.1} max={4} step={0.1}
                  value={selectedElement.lineHeight ?? 1.4}
                  onChange={e => onUpdateElement({ lineHeight: Number(e.target.value) })}
                />
              </div>
              <div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Letter (px)</div>
                <input className="prop-input" type="number" min={-20} max={100} step={0.5}
                  value={selectedElement.letterSpacing ?? 0}
                  onChange={e => onUpdateElement({ letterSpacing: Number(e.target.value) })}
                />
              </div>
              <div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Word (px)</div>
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
                Edit Content…
              </button>
              <button
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center', fontSize: 12, marginBottom: 6 }}
                onClick={() => onEditHtml('code')}
              >
                Edit HTML / D3 Code
              </button>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Its words and numbers are a form: double-click the element to open it</p>
            </div>
          ) : (
            <div style={{ marginBottom: 10 }}>
              <button
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center', fontSize: 12, marginBottom: 6 }}
                onClick={() => onEditHtml('code')}
              >
                Edit HTML / D3 Code
              </button>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Double-click element to open code editor</p>
            </div>
          ))}

          {/* An embed's steps: clicks of the slide its script hears (utils/embedRuntime.js) */}
          {selectedElement.type === 'html' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }} title="Clicks of the slide its script hears with parallax.onStep">
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Steps</div>
                <input className="prop-input" type="number" min={0} max={MAX_EMBED_STEPS} step={1} aria-label="Steps"
                  value={htmlEmbedModel(selectedElement).steps}
                  onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 0 && n <= MAX_EMBED_STEPS) onUpdateElement({ steps: n }) }}
                  style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
              </div>
              {htmlEmbedModel(selectedElement).steps > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>First step at slide step</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1} aria-label="First step at slide step"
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
                Edit p5.js Sketch
              </button>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Double-click element to open sketch editor</p>
            </div>
          )}

          {/* Feynman diagram */}
          {selectedElement.type === 'feynman' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditFeynman?.()}>
                Edit Diagram…
              </button>
              <CopyTikzButton tikz={feynmanTikz(selectedElement)} label="Copy TikZ-Feynman" />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Lines</div>
                <input type="color" value={selectedElement.color || '#ffffff'} title="Line and label color"
                  onChange={e => onUpdateElement({ color: e.target.value })}
                  style={{ width: 28, height: 22, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
              </div>
              {feynmanSteps(selectedElement).length > 0 && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>First step at slide step</div>
                    <input className="prop-input" type="number" min={1} max={1000} step={1}
                      value={selectedElement.stepStart || 1}
                      onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                      style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <input type="checkbox" checked={selectedElement.dimPast !== false} onChange={e => onUpdateElement({ dimPast: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                    Fade earlier steps
                  </label>
                </>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>The canvas shows the whole diagram. Double-click to edit it.</p>
            </div>
          )}

          {/* Circuit diagram */}
          {selectedElement.type === 'circuit' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditCircuit?.()}>
                Edit Circuit…
              </button>
              <CopyTikzButton tikz={circuitTikz(selectedElement)} label="Copy CircuiTikZ" />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Lines</div>
                <input type="color" value={selectedElement.color || '#ffffff'} title="Line and label color"
                  onChange={e => onUpdateElement({ color: e.target.value })}
                  style={{ width: 28, height: 22, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
                <select className="prop-input" value={selectedElement.symbols === 'iec' ? 'iec' : 'us'} onChange={e => onUpdateElement({ symbols: e.target.value })} style={{ flex: 1, fontSize: 11 }} aria-label="Symbols">
                  <option value="us">US symbols</option>
                  <option value="iec">IEC symbols</option>
                </select>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <input type="checkbox" checked={selectedElement.flow !== false} onChange={e => onUpdateElement({ flow: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                Show the current, and lamps lit
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <input type="checkbox" checked={selectedElement.readings !== false} onChange={e => onUpdateElement({ readings: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                Show meter readings
              </label>
              {circuitSteps(selectedElement).length > 0 && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>First step at slide step</div>
                    <input className="prop-input" type="number" min={1} max={1000} step={1}
                      value={selectedElement.stepStart || 1}
                      onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                      style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <input type="checkbox" checked={!!selectedElement.dimPast} onChange={e => onUpdateElement({ dimPast: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                    Fade earlier steps
                  </label>
                </>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>The canvas shows the circuit as it ends; the current moves when presenting. Double-click to edit it.</p>
            </div>
          )}

          {/* Logic diagram */}
          {selectedElement.type === 'logic' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditLogic?.()}>
                Edit Logic Diagram…
              </button>
              <CopyTikzButton tikz={logicTikz(selectedElement)} label="Copy CircuiTikZ" />
              <CopyTikzButton tikz={logicTableLatex(selectedElement).startsWith('%') ? '' : logicTableLatex(selectedElement)} label="Copy truth table" />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Lines</div>
                <input type="color" value={selectedElement.color || '#ffffff'} title="Line and label color"
                  onChange={e => onUpdateElement({ color: e.target.value })}
                  style={{ width: 28, height: 22, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
                <select className="prop-input" value={selectedElement.symbols === 'iec' ? 'iec' : 'us'} onChange={e => onUpdateElement({ symbols: e.target.value })} style={{ flex: 1, fontSize: 11 }} aria-label="Symbols">
                  <option value="us">US symbols</option>
                  <option value="iec">IEC symbols</option>
                </select>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <input type="checkbox" checked={selectedElement.values !== false} onChange={e => onUpdateElement({ values: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                Color wires by signal
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <input type="checkbox" checked={!!selectedElement.table} onChange={e => onUpdateElement({ table: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                Show the truth table
              </label>
              {logicSteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>First step at slide step</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>The canvas shows the diagram as the slide starts. Double-click to edit it.</p>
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
                Edit Free-Body Diagram…
              </button>
              <CopyTikzButton tikz={freebodyTikz(selectedElement)} label="Copy TikZ" />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Lines</div>
                <input type="color" value={selectedElement.color || '#ffffff'} title="Line and label color"
                  onChange={e => onUpdateElement({ color: e.target.value })}
                  style={{ width: 28, height: 22, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <input type="checkbox" checked={!!selectedElement.values} onChange={e => onUpdateElement({ values: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                Write values on the labels
              </label>
              {freebodySteps(selectedElement).length > 0 && (
                <>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <input type="checkbox" checked={!!selectedElement.dimPast} onChange={e => onUpdateElement({ dimPast: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                    Dim earlier steps
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>First step at slide step</div>
                    <input className="prop-input" type="number" min={1} max={1000} step={1}
                      value={selectedElement.stepStart || 1}
                      onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                      style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                  </div>
                </>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>The canvas shows every force. Double-click to edit it.</p>
            </div>
          )}

          {/* Timing diagram */}
          {selectedElement.type === 'timing' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditTiming?.()}>
                Edit Timing Diagram…
              </button>
              <CopyTikzButton tikz={selectedElement.source || ''} label="Copy WaveJSON" />
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Colors</div>
                <select className="prop-input" value={selectedElement.theme === 'light' ? 'light' : 'dark'} onChange={e => onUpdateElement({ theme: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="dark">For a dark slide</option>
                  <option value="light">For a light slide</option>
                </select>
              </div>
              {timingSteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>First step at slide step</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>The canvas shows every cycle. Double-click to edit it.</p>
            </div>
          )}

          {/* Poll */}
          {selectedElement.type === 'poll' && <PollSettings element={selectedElement} onUpdate={onUpdateElement} onGraphAnswers={onGraphPoll} slides={presentation?.slides} />}

          {/* Gantt chart */}
          {selectedElement.type === 'gantt' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditGantt?.()}>
                Edit Gantt Chart…
              </button>
              <CopyTikzButton tikz={ganttMermaid(selectedElement.source)} label="Copy Mermaid" />
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Colors</div>
                <select className="prop-input" value={selectedElement.theme === 'light' ? 'light' : 'dark'} onChange={e => onUpdateElement({ theme: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="dark">For a dark slide</option>
                  <option value="light">For a light slide</option>
                </select>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Build</div>
                <select className="prop-input" value={selectedElement.reveal || 'none'} onChange={e => onUpdateElement({ reveal: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="none">All at once</option>
                  <option value="task">A task a step</option>
                  <option value="section">A section a step</option>
                </select>
              </div>
              {ganttSteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>First step at slide step</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>The canvas shows every task. Double-click to edit it.</p>
            </div>
          )}

          {/* Bar, line, waterfall or pie chart */}
          {selectedElement.type === 'chart' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditChart?.()}>
                Edit {(CHART_NAMES[selectedElement.kind] || CHART_NAMES.bar).replace(/ chart$/, ' Chart')}…
              </button>
              <CopyTikzButton tikz={chartCsv(selectedElement.source)} label="Copy CSV" />
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Colors</div>
                <select className="prop-input" value={selectedElement.theme === 'light' ? 'light' : 'dark'} onChange={e => onUpdateElement({ theme: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="dark">For a dark slide</option>
                  <option value="light">For a light slide</option>
                </select>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Build</div>
                <select className="prop-input" value={selectedElement.reveal || 'none'} onChange={e => onUpdateElement({ reveal: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="none">All at once</option>
                  <option value="item">{selectedElement.kind === 'pie' ? 'A slice a step' : selectedElement.kind === 'line' ? 'A point a step' : selectedElement.kind === 'waterfall' ? 'A bar a step' : 'A category a step'}</option>
                  {(selectedElement.kind === 'bar' || selectedElement.kind === 'line' || !selectedElement.kind) && <option value="series">{selectedElement.kind === 'line' ? 'A line a step' : 'A series a step'}</option>}
                </select>
              </div>
              {chartSteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>First step at slide step</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>The canvas shows the whole chart. Double-click to edit its data.</p>
            </div>
          )}

          {/* Music notation */}
          {selectedElement.type === 'music' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditMusic?.()}>
                Edit Score…
              </button>
              <CopyTikzButton tikz={selectedElement.source || ''} label="Copy ABC" />
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Colors</div>
                <select className="prop-input" value={selectedElement.theme === 'light' ? 'light' : 'dark'} onChange={e => onUpdateElement({ theme: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="dark">For a dark slide</option>
                  <option value="light">For a light slide</option>
                </select>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Note names</div>
                <select className="prop-input" value={selectedElement.noteNames || 'none'} onChange={e => onUpdateElement({ noteNames: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="none">None</option>
                  <option value="letters">Letters (C D E)</option>
                  <option value="solfege">Solfège (do re mi)</option>
                </select>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Build</div>
                <select className="prop-input" value={selectedElement.reveal || 'none'} onChange={e => onUpdateElement({ reveal: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="none">All at once</option>
                  <option value="measure">A measure a step</option>
                  <option value="line">A line a step</option>
                </select>
              </div>
              {musicSteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>First step at slide step</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                <input type="checkbox" checked={selectedElement.player !== false} onChange={e => onUpdateElement({ player: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> Play button when presenting
              </label>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>The canvas shows the whole score. Double-click to edit or play it.</p>
            </div>
          )}

          {/* Image viewer */}
          {selectedElement.type === 'imageviewer' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditViewer?.()}>
                Edit Image Viewer…
              </button>
              {viewerSteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>First view at slide step</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
                {VIEWER_MODES.find(([id]) => id === selectedElement.mode)?.[1] || 'Zoom'}{viewerSteps(selectedElement).length > 0 ? `, ${viewerSteps(selectedElement).length} ${viewerSteps(selectedElement).length === 1 ? 'view' : 'views'} at steps` : ''}. The canvas shows where it starts. Double-click to edit it.
              </p>
            </div>
          )}

          {/* Ray diagram */}
          {selectedElement.type === 'raydiagram' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditOptics?.()}>
                Edit Ray Diagram…
              </button>
              <CopyTikzButton tikz={opticsTikz(selectedElement)} />
              {opticsSteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>First step at slide step</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>The canvas shows every ray. Double-click to edit it.</p>
            </div>
          )}

          {/* Geometry construction */}
          {selectedElement.type === 'geometry' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditGeometry?.()}>
                Edit Geometry…
              </button>
              <CopyTikzButton tikz={geometryTikz(selectedElement)} label="Copy tkz-euclide" />
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Colors</div>
                <select className="prop-input" value={selectedElement.theme === 'light' ? 'light' : 'dark'} onChange={e => onUpdateElement({ theme: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                  <option value="dark">For a dark slide</option>
                  <option value="light">For a light slide</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={!!selectedElement.axes} onChange={e => onUpdateElement({ axes: e.target.checked })} /> Axes
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={!!selectedElement.grid} onChange={e => onUpdateElement({ grid: e.target.checked })} /> Grid
                </label>
              </div>
              {geometrySteps(selectedElement).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>First step at slide step</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>The canvas shows the whole construction. Presented, anyone can drag its blue and green points; it's back as saved when the slide is shown again. Double-click to edit it.</p>
            </div>
          )}

          {/* Venn diagram */}
          {selectedElement.type === 'venn' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditVenn?.()}>
                Edit Venn Diagram…
              </button>
              <CopyTikzButton tikz={vennTikz(selectedElement)} label="Copy TikZ" />
              <CopyTikzButton tikz={vennExprTex(selectedElement)} label="Copy expression" />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Lines</div>
                <input type="color" value={selectedElement.color || '#ffffff'} title="Line and label color"
                  onChange={e => onUpdateElement({ color: e.target.value })}
                  style={{ width: 28, height: 22, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
              </div>
              {vennSteps(selectedElement).length > 0 && (
                <>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <input type="checkbox" checked={!!selectedElement.dimPast} onChange={e => onUpdateElement({ dimPast: e.target.checked })} style={{ accentColor: 'var(--accent)' }} />
                    Dim earlier steps
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>First step at slide step</div>
                    <input className="prop-input" type="number" min={1} max={1000} step={1}
                      value={selectedElement.stepStart || 1}
                      onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                      style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                  </div>
                </>
              )}
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>The canvas shows the last step. Double-click to edit it.</p>
            </div>
          )}

          {/* TikZ diagram */}
          {selectedElement.type === 'tikz' && (
            <div style={{ marginBottom: 10, display: 'grid', gap: 6 }}>
              <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 12 }} onClick={onEditTikz}>
                Edit TikZ diagram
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
                Edit LaTeX / TikZ
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Size</div>
                  <input className="prop-input" type="number" min={8} max={80} step={1}
                    value={selectedElement.fontSize || 20}
                    onChange={e => onUpdateElement({ fontSize: Number(e.target.value) || 20 })}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Color</div>
                  <input type="color" value={selectedElement.textColor || '#ffffff'}
                    onChange={e => onUpdateElement({ textColor: e.target.value })}
                    style={{ width: 28, height: 22, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
                </div>
              </div>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Double-click element to open editor</p>
            </div>
          )}

          {/* Text Path options */}
          {selectedElement.type === 'textpath' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Text Content</div>
              <textarea
                value={selectedElement.content || ''}
                onChange={e => onUpdateElement({ content: e.target.value })}
                style={{ width: '100%', minHeight: 48, background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '6px 8px', borderRadius: 4, fontSize: 12, resize: 'vertical', boxSizing: 'border-box', marginBottom: 8 }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Angle (°)</div>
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
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Font Size</div>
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
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Font Family</div>
                <FontFamilySelect value={selectedElement.fontFamily} onChange={fontFamily => onUpdateElement({ fontFamily })} globalFont={deckTextFont(presentation?.globalFont, presentation?.theme)} />
              </div>
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Color</div>
                <input type="color" value={selectedElement.color || '#ffffff'}
                  onChange={e => onUpdateElement({ color: e.target.value })}
                  style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, padding: 2, background: 'none', cursor: 'pointer' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Line Height</div>
                  <input className="prop-input" type="number" min={0.1} max={4} step={0.1}
                    value={selectedElement.lineHeight ?? 1.35}
                    onChange={e => onUpdateElement({ lineHeight: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Letter (px)</div>
                  <input className="prop-input" type="number" min={-20} max={100} step={0.5}
                    value={selectedElement.letterSpacing || 0}
                    onChange={e => onUpdateElement({ letterSpacing: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Word (px)</div>
                  <input className="prop-input" type="number" min={-10} max={200} step={0.5}
                    value={selectedElement.wordSpacing || 0}
                    onChange={e => onUpdateElement({ wordSpacing: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Weight</div>
                  <select className="prop-input" value={selectedElement.fontWeight || 'normal'} onChange={e => onUpdateElement({ fontWeight: e.target.value })}>
                    <option value="100">Thin</option>
                    <option value="300">Light</option>
                    <option value="normal">Normal</option>
                    <option value="500">Medium</option>
                    <option value="700">Bold</option>
                    <option value="900">Black</option>
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Style</div>
                  <select className="prop-input" value={selectedElement.fontStyle || 'normal'} onChange={e => onUpdateElement({ fontStyle: e.target.value })}>
                    <option value="normal">Normal</option>
                    <option value="italic">Italic</option>
                    <option value="oblique">Oblique</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Alignment</div>
                  <select className="prop-input" value={selectedElement.textAnchor || 'start'} onChange={e => onUpdateElement({ textAnchor: e.target.value })}>
                    <option value="start">Start</option>
                    <option value="middle">Middle</option>
                    <option value="end">End</option>
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Offset (%)</div>
                  <input className="prop-input" type="number" min={0} max={100}
                    value={selectedElement.startOffset || 0}
                    onChange={e => onUpdateElement({ startOffset: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
                  />
                </div>
              </div>
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Path Shape</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
                  {[
                    { value: undefined, label: 'Line' },
                    { value: 'arc', label: 'Arc' },
                    { value: 'circle', label: 'Circle' },
                    { value: 'wave', label: 'Wave' },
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
                    Angle controls arc sweep. Resize height to adjust vertical space.
                  </div>
                )}
                {selectedElement.pathShape === 'circle' && (
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
                    Text follows an elliptical path. Width/height control the ellipse.
                  </div>
                )}
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer', marginBottom: 8 }}>
                <input type="checkbox" checked={selectedElement.showPath !== false}
                  onChange={e => onUpdateElement({ showPath: e.target.checked })}
                  style={{ accentColor: 'var(--accent)' }}
                />
                Show path guide line
              </label>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Path Position</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, marginBottom: 4 }}>
                  {[
                    { value: 'bottom', label: 'Base' },
                    { value: 'left',   label: 'Mid' },
                    { value: 'top',    label: 'Cap' },
                    { value: 'right',  label: 'Below' },
                    { value: 'leftedge',  label: '← Left' },
                    { value: 'rightedge', label: 'Right →' },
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
                    Resize element height to control path length. Text flows top → bottom along the edge.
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
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Text Content</div>
              <textarea
                id="text3d-content"
                value={selectedElement.content || ''}
                onChange={e => onUpdateElement({ content: e.target.value })}
                style={{ width: '100%', minHeight: 48, background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '6px 8px', borderRadius: 4, fontSize: 12, resize: 'vertical', boxSizing: 'border-box', marginBottom: 8 }}
              />
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Style</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginBottom: 8 }}>
                <button style={choice(!extruded)} onClick={() => onUpdateElement({ depth: 0 })}>Flat</button>
                <button style={choice(extruded)} onClick={() => { if (!extruded) onUpdateElement({ depth: TEXT3D_EXTRUDED_DEPTH }) }}>Extruded</button>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Angle</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, marginBottom: 4 }}>
                {TEXT3D_PRESETS.map(({ id, label, ...angle }) => (
                  <button key={id} onClick={() => onUpdateElement(angle)} style={choice(presetOn(angle))}>{label}</button>
                ))}
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 8 }}>Or double-click the text on the slide and drag it to tilt</div>
              {extruded && slider('depth', 'Depth', 'px', 1, 1)}
              {slider('rotateY', 'Turn', '°')}
              {slider('rotateX', 'Lean', '°')}
              {slider('perspective', 'Perspective', 'px', 10)}
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: -2, marginBottom: 8 }}>A lower perspective looks closer and more dramatic</div>
              <div style={{ display: 'grid', gridTemplateColumns: extruded ? '1fr 1fr' : '1fr', gap: 8, marginBottom: extruded ? 6 : 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{extruded ? 'Face' : 'Color'}</div>
                  <input type="color" value={val('color')}
                    onChange={e => onUpdateElement({ color: e.target.value })}
                    style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, padding: 2, background: 'none', cursor: 'pointer' }} />
                </div>
                {extruded && (
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Sides</div>
                    <input type="color" value={val('sideColor')}
                      onChange={e => onUpdateElement({ sideColor: e.target.value })}
                      style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, padding: 2, background: 'none', cursor: 'pointer' }} />
                  </div>
                )}
              </div>
              {extruded && (
                <div style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Side shading: {Math.round(val('sideShade') * 100)}%</div>
                  <input type="range" min={0} max={100} value={Math.round(val('sideShade') * 100)}
                    onChange={e => onUpdateElement({ sideShade: Number(e.target.value) / 100 })}
                    style={{ width: '100%', accentColor: 'var(--accent)' }} />
                </div>
              )}
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Font Family</div>
                <FontFamilySelect value={selectedElement.fontFamily} onChange={fontFamily => onUpdateElement({ fontFamily })} globalFont={deckTextFont(presentation?.globalFont, presentation?.theme)} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Size</div>
                  <input className="prop-input" type="number" min={TEXT3D_LIMITS.fontSize[0]} max={TEXT3D_LIMITS.fontSize[1]}
                    value={val('fontSize')}
                    onChange={e => onUpdateElement({ fontSize: Number(e.target.value) || TEXT3D_DEFAULTS.fontSize })} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Weight</div>
                  <select className="prop-input" value={String(val('fontWeight'))} onChange={e => onUpdateElement({ fontWeight: e.target.value })}>
                    <option value="100">Thin</option>
                    <option value="300">Light</option>
                    <option value="400">Normal</option>
                    <option value="500">Medium</option>
                    <option value="700">Bold</option>
                    <option value="800">Extra Bold</option>
                    <option value="900">Black</option>
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Style</div>
                  <select className="prop-input" value={val('fontStyle')} onChange={e => onUpdateElement({ fontStyle: e.target.value })}>
                    <option value="normal">Normal</option>
                    <option value="italic">Italic</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Letter (px)</div>
                  <input className="prop-input" type="number" min={TEXT3D_LIMITS.letterSpacing[0]} max={TEXT3D_LIMITS.letterSpacing[1]} step={0.5}
                    value={val('letterSpacing')}
                    onChange={e => onUpdateElement({ letterSpacing: Number(e.target.value) })} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Line Height</div>
                  <input className="prop-input" type="number" min={TEXT3D_LIMITS.lineHeight[0]} max={TEXT3D_LIMITS.lineHeight[1]} step={0.1}
                    value={val('lineHeight')}
                    onChange={e => onUpdateElement({ lineHeight: Number(e.target.value) })} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Align</div>
                  <select className="prop-input" value={val('textAlign')} onChange={e => onUpdateElement({ textAlign: e.target.value })}>
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>
              </div>
            </div>
            )
          })()}

          {/* Markdown options */}
          {selectedElement.type === 'markdown' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Markdown Content</div>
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
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Number</div>
                  <input className="prop-input" type="number" min="1" max="99"
                    value={selectedElement.calloutNumber || 1}
                    onChange={e => onUpdateElement({ calloutNumber: Number(e.target.value) })} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Font Size</div>
                  <input className="prop-input" type="number" min="8" max="48"
                    value={selectedElement.fontSize || 16}
                    onChange={e => onUpdateElement({ fontSize: Number(e.target.value) })} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>BG Color</div>
                  <input type="color" style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)', cursor: 'pointer' }}
                    value={selectedElement.calloutColor || '#ef4444'}
                    onChange={e => onUpdateElement({ calloutColor: e.target.value })} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Text Color</div>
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
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Color</div>
                  <input type="color" style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)', cursor: 'pointer' }}
                    value={selectedElement.iconColor || '#ffffff'}
                    onChange={e => onUpdateElement({ iconColor: e.target.value })} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Stroke</div>
                  <input className="prop-input" type="number" min="0.5" max="4" step="0.5"
                    value={selectedElement.iconStrokeWidth || 2}
                    onChange={e => onUpdateElement({ iconStrokeWidth: Number(e.target.value) })} />
                </div>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Icon: {selectedElement.iconName || 'Star'}</div>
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
                Edit Code
              </button>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Language</div>
                  <select className="prop-input" style={{ padding: '4px 6px' }}
                    value={selectedElement.language || 'plaintext'}
                    onChange={e => onUpdateElement({ language: e.target.value })}
                  >
                    {CODE_LANGUAGES.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Font Size</div>
                  <input className="prop-input" type="number" min="8" max="32" step="1"
                    value={selectedElement.fontSize || 14}
                    onChange={e => onUpdateElement({ fontSize: Math.max(8, Math.min(32, Number(e.target.value) || 14)) })}
                  />
                </div>
              </div>
              <div style={{ marginTop: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Round Corners: {selectedElement.borderRadius || 0}px</div>
                <input type="range" min="0" max="50" value={selectedElement.borderRadius || 0}
                  onChange={e => onUpdateElement({ borderRadius: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--accent)' }} />
              </div>
            </div>
          )}

          {/* Image-specific options */}
          {selectedElement.type === 'image' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Object Fit</div>
              <select className="prop-input" value={selectedElement.objectFit || 'contain'} onChange={e => onUpdateElement({ objectFit: e.target.value })} style={{ padding: '4px 6px', marginBottom: 10 }}>
                {['contain', 'cover', 'fill', 'none'].map(v => <option key={v} value={v}>{v}</option>)}
              </select>
              <div style={{ marginBottom: 6 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Brightness: {selectedElement.filterBrightness ?? 100}%</div>
                <input type="range" min="0" max="200" value={selectedElement.filterBrightness ?? 100}
                  onChange={e => onUpdateElement({ filterBrightness: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--accent)' }} />
              </div>
              <div style={{ marginBottom: 6 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Contrast: {selectedElement.filterContrast ?? 100}%</div>
                <input type="range" min="0" max="200" value={selectedElement.filterContrast ?? 100}
                  onChange={e => onUpdateElement({ filterContrast: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--accent)' }} />
              </div>
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Grayscale: {selectedElement.filterGrayscale ?? 0}%</div>
                <input type="range" min="0" max="100" value={selectedElement.filterGrayscale ?? 0}
                  onChange={e => onUpdateElement({ filterGrayscale: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--accent)' }} />
              </div>
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Round Corners: {selectedElement.borderRadius || 0}px</div>
                <input type="range" min="0" max="100" value={selectedElement.borderRadius || 0}
                  onChange={e => onUpdateElement({ borderRadius: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--accent)' }} />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)', cursor: 'pointer', marginBottom: 8 }}>
                <input type="checkbox" checked={!!selectedElement.clickToExpand}
                  onChange={e => onUpdateElement({ clickToExpand: e.target.checked })}
                  style={{ accentColor: 'var(--accent)' }} />
                Click to expand in present mode
              </label>
              <div style={{ marginBottom: 4 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Pop-up text (present mode)</div>
                <textarea className="prop-input" rows={2} placeholder="Click to show this text..."
                  value={selectedElement.popupText || ''}
                  onChange={e => onUpdateElement({ popupText: e.target.value || null })}
                  style={{ width: '100%', resize: 'vertical', fontSize: 11, padding: '4px 6px', fontFamily: 'inherit' }} />
              </div>
              {selectedElement.popupText && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 4 }}>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Position</div>
                    <select className="prop-input" value={selectedElement.popupPosition || 'below'}
                      onChange={e => onUpdateElement({ popupPosition: e.target.value })}
                      style={{ padding: '4px 6px' }}>
                      <option value="below">Below</option>
                      <option value="center">Centered</option>
                      <option value="side">Side</option>
                    </select>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Font size</div>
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
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Fill</div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <input type="color"
                        style={{ flex: 1, height: 28, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)', cursor: selectedElement.fill === 'none' ? 'not-allowed' : 'pointer', opacity: selectedElement.fill === 'none' ? 0.35 : 1 }}
                        value={selectedElement.fill === 'none' || !selectedElement.fill ? '#6366f1' : selectedElement.fill}
                        disabled={selectedElement.fill === 'none'}
                        onChange={e => onUpdateElement({ fill: e.target.value })}
                      />
                      <button
                        title="Transparent fill"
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
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{selectedElement.shape === 'line' ? 'Color' : 'Stroke'}</div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <input type="color"
                      style={{ flex: 1, height: 28, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)', cursor: selectedElement.stroke === 'none' ? 'not-allowed' : 'pointer', opacity: selectedElement.stroke === 'none' ? 0.35 : 1 }}
                      value={selectedElement.stroke === 'none' || !selectedElement.stroke ? '#ffffff' : selectedElement.stroke}
                      disabled={selectedElement.stroke === 'none'}
                      onChange={e => onUpdateElement({ stroke: e.target.value })}
                    />
                    <button
                      title="Transparent stroke"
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
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Stroke Width: {selectedElement.strokeWidth || 0}px</div>
                <input type="range" min="0" max="20" value={selectedElement.strokeWidth || 0}
                  onChange={e => onUpdateElement({ strokeWidth: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--accent)' }}
                />
              </div>
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Stroke Style</div>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[
                    { value: 'solid',  label: '—',   title: 'Solid' },
                    { value: 'dashed', label: '- -',  title: 'Dashed' },
                    { value: 'dotted', label: '···', title: 'Dotted' },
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
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Opacity: {Math.round((selectedElement.opacity ?? 1) * 100)}%</div>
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
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Center X</div>
                        <input className="prop-input" type="number" step={1}
                          value={selectedElement.starCx != null ? selectedElement.starCx : Math.round(w/2)}
                          onChange={e => onUpdateElement({ starCx: Number(e.target.value) })} />
                      </div>
                      <div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Center Y</div>
                        <input className="prop-input" type="number" step={1}
                          value={selectedElement.starCy != null ? selectedElement.starCy : Math.round(h/2)}
                          onChange={e => onUpdateElement({ starCy: Number(e.target.value) })} />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Outer R</div>
                        <input className="prop-input" type="number" step={1} min={1}
                          value={selectedElement.starOuterR != null ? selectedElement.starOuterR : Math.round(defOuter)}
                          onChange={e => onUpdateElement({ starOuterR: Number(e.target.value) })} />
                      </div>
                      <div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Inner R</div>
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
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Corner Radius: {selectedElement.borderRadius || 0}px</div>
                  <input type="range" min="0" max="100" value={selectedElement.borderRadius || 0}
                    onChange={e => onUpdateElement({ borderRadius: Number(e.target.value) })}
                    style={{ width: '100%', accentColor: 'var(--accent)' }}
                  />
                </div>
              )}
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Label Text</div>
                <input className="prop-input" type="text"
                  value={selectedElement.text || ''}
                  onChange={e => onUpdateElement({ text: e.target.value })}
                  placeholder="Text inside shape"
                />
              </div>
              {selectedElement.text && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Text Size</div>
                    <input className="prop-input" type="number" min="8" max="144"
                      value={selectedElement.fontSize || 16}
                      onChange={e => onUpdateElement({ fontSize: Number(e.target.value) })}
                      style={{ padding: '4px 6px' }}
                    />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Text Color</div>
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
                      <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Reflow text to shape boundary</span>
                    </label>
                  )}
                  {selectedElement.textReflow && (
                    <div style={{ gridColumn: 'span 2' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 3 }}>Padding (px)</div>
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
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Tick Spacing</div>
                <select className="prop-input" value={spacing} onChange={e => onUpdateElement({ tickSpacing: e.target.value })} style={{ padding: '4px 6px' }}>
                  <option value="auto">Auto</option>
                  <option value="day">1 Day</option>
                  <option value="month">1 Month</option>
                  <option value="year">1 Year</option>
                  <option value="10year">10 Years</option>
                  <option value="100year">100 Years</option>
                  <option value="1000year">1000 Years</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Start{useYearMode ? ' (year)' : ''}</div>
                  {useYearMode ? (
                    <input className="prop-input" type="number" value={startYear} onChange={e => onUpdateElement({ startDate: String(parseInt(e.target.value) || 0) })} style={{ width: '100%', padding: '4px 6px' }} />
                  ) : (
                    <input className="prop-input" type="date" value={selectedElement.startDate || ''} onChange={e => onUpdateElement({ startDate: e.target.value })} />
                  )}
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>End{useYearMode ? ' (year)' : ''}</div>
                  {useYearMode ? (
                    <input className="prop-input" type="number" value={endYear} onChange={e => onUpdateElement({ endDate: String(parseInt(e.target.value) || 0) })} style={{ width: '100%', padding: '4px 6px' }} />
                  ) : (
                    <input className="prop-input" type="date" value={selectedElement.endDate || ''} onChange={e => onUpdateElement({ endDate: e.target.value })} />
                  )}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Line</div>
                  <input type="color" value={selectedElement.lineColor || '#6366f1'} onChange={e => onUpdateElement({ lineColor: e.target.value })} style={{ width: '100%', height: 24, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer' }} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Dots</div>
                  <input type="color" value={selectedElement.dotColor || selectedElement.lineColor || '#6366f1'} onChange={e => onUpdateElement({ dotColor: e.target.value })} style={{ width: '100%', height: 24, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer' }} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Text</div>
                  <input type="color" value={selectedElement.textColor || '#ffffff'} onChange={e => onUpdateElement({ textColor: e.target.value })} style={{ width: '100%', height: 24, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer' }} />
                </div>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Font Size</div>
              <input className="prop-input" type="number" min={8} max={24} value={selectedElement.fontSize || 11} onChange={e => onUpdateElement({ fontSize: Number(e.target.value) })} style={{ width: 60, marginBottom: 8 }} />
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Events</div>
              {(selectedElement.items || []).map((item, idx) => (
                <div key={item.id} style={{ background: 'var(--bg-hover)', borderRadius: 6, padding: '6px 8px', marginBottom: 6, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>#{idx + 1}</span>
                    <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                      <select style={{ fontSize: 10, padding: '1px 4px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 3, color: 'var(--text-secondary)', cursor: 'pointer' }}
                        value={item.side || 'top'} onChange={e => { const items = [...selectedElement.items]; items[idx] = { ...items[idx], side: e.target.value }; onUpdateElement({ items }) }}>
                        <option value="top">Top</option><option value="bottom">Bottom</option>
                      </select>
                      <input type="number" title="Connector offset" value={item.connectorLength ?? 0}
                        onChange={e => { const items = [...selectedElement.items]; items[idx] = { ...items[idx], connectorLength: Number(e.target.value) || 0 }; onUpdateElement({ items }) }}
                        style={{ width: 36, fontSize: 10, padding: '1px 3px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 3, color: 'var(--text-secondary)', textAlign: 'center' }} />
                      <button onClick={() => { const items = selectedElement.items.filter((_, i) => i !== idx); onUpdateElement({ items }) }}
                        style={{ background: 'none', border: 'none', color: 'var(--danger, #ef4444)', cursor: 'pointer', fontSize: 13, lineHeight: 1, padding: '0 2px' }}>×</button>
                    </div>
                  </div>
                  {useYearMode ? (
                    <input className="prop-input" type="number" value={parseInt(item.date) || 0} onChange={e => { const items = [...selectedElement.items]; items[idx] = { ...items[idx], date: String(parseInt(e.target.value) || 0) }; onUpdateElement({ items }) }} placeholder="Year" style={{ marginBottom: 3, fontSize: 11 }} />
                  ) : (
                    <input className="prop-input" type="date" value={item.date || ''} onChange={e => { const items = [...selectedElement.items]; items[idx] = { ...items[idx], date: e.target.value }; onUpdateElement({ items }) }} style={{ marginBottom: 3, fontSize: 11 }} />
                  )}
                  <input className="prop-input" type="text" value={item.label || ''} placeholder="Label" onChange={e => { const items = [...selectedElement.items]; items[idx] = { ...items[idx], label: e.target.value }; onUpdateElement({ items }) }} style={{ marginBottom: 3, fontSize: 11 }} />
                  <input className="prop-input" type="text" value={item.description || ''} placeholder="Description (optional)" onChange={e => { const items = [...selectedElement.items]; items[idx] = { ...items[idx], description: e.target.value }; onUpdateElement({ items }) }} style={{ marginBottom: 3, fontSize: 11 }} />
                  <input className="prop-input" type="text" value={item.image || ''} placeholder="Image URL (optional)" onChange={e => { const items = [...selectedElement.items]; items[idx] = { ...items[idx], image: e.target.value }; onUpdateElement({ items }) }} style={{ marginBottom: 3, fontSize: 11 }} />
                  <textarea className="prop-input" value={item.detailedDescription || ''} placeholder="Detailed description (shown on expand)" onChange={e => { const items = [...selectedElement.items]; items[idx] = { ...items[idx], detailedDescription: e.target.value }; onUpdateElement({ items }) }} rows={2} style={{ fontSize: 11, resize: 'vertical', fontFamily: 'inherit' }} />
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
                + Add Event
              </button>
            </div>
          )})()}

          {/* Video options */}
          {selectedElement.type === 'video' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Source URL</div>
              <input className="prop-input" type="text"
                value={selectedElement.src || ''}
                onChange={e => onUpdateElement({ src: e.target.value })}
                placeholder="Video URL or upload below"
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
                {videoUploading ? 'Uploading…' : '↑ Upload MP4 / Video File'}
              </button>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Poster Image URL</div>
              <input className="prop-input" type="text"
                value={selectedElement.poster || ''}
                onChange={e => onUpdateElement({ poster: e.target.value })}
                placeholder="Thumbnail URL (optional)"
                style={{ marginBottom: 8 }}
              />
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Object Fit</div>
              <select className="prop-input" value={selectedElement.objectFit || 'contain'} onChange={e => onUpdateElement({ objectFit: e.target.value })} style={{ padding: '4px 6px', marginBottom: 8 }}>
                {['contain', 'cover', 'fill', 'none'].map(v => <option key={v} value={v}>{v}</option>)}
              </select>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Start Time (s)</div>
                  <input className="prop-input" type="number" min={0} step={0.1}
                    value={selectedElement.startTime ?? ''}
                    onChange={e => onUpdateElement({ startTime: e.target.value === '' ? null : Number(e.target.value) })}
                    placeholder="0"
                    style={{ width: '100%' }}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>End Time (s)</div>
                  <input className="prop-input" type="number" min={0} step={0.1}
                    value={selectedElement.endTime ?? ''}
                    onChange={e => onUpdateElement({ endTime: e.target.value === '' ? null : Number(e.target.value) })}
                    placeholder="end"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3, marginTop: 8 }}>Playback Speed</div>
              <select className="prop-input" value={selectedElement.playbackRate || 1} onChange={e => onUpdateElement({ playbackRate: Number(e.target.value) })} style={{ padding: '4px 6px', marginBottom: 8 }}>
                {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3].map(v => <option key={v} value={v}>{v}x</option>)}
              </select>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {[
                  ['controls', 'Show controls'],
                  ['autoplay', 'Autoplay'],
                  ['loop', 'Loop'],
                  ['muted', 'Muted'],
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
                Edit Graph…
              </button>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {[
                  ['showSliders', 'Sliders on the slide', true],
                  ['lockView', 'Lock panning and zooming', false],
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
                When presenting: drag to move around, scroll to zoom, hover a curve to read its values.
              </div>
            </div>
          )}

          {selectedElement.type === 'equation' && (
            <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '6px 8px' }} onClick={() => onEditEquation?.()}>
                Edit Equation…
              </button>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Labels</div>
                <div role="group" aria-label="Label style" style={{ display: 'flex', gap: 2, padding: 2, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-hover)' }}>
                  {[['callout', 'Callout'], ['brace', 'Brace'], ['sentence', 'Sentence']].map(([v, label]) => {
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
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>When presenting</div>
                <select className="prop-input" value={selectedElement.interaction || 'steps'} onChange={e => onUpdateElement({ interaction: e.target.value })} style={{ width: '100%', fontSize: 11 }}>
                  <option value="steps">One term per step</option>
                  <option value="hover">Term under the pointer</option>
                  <option value="both">Both</option>
                </select>
              </div>
              {selectedElement.interaction !== 'hover' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>First term at step</div>
                  <input className="prop-input" type="number" min={1} max={1000} step={1}
                    value={selectedElement.stepStart || 1}
                    onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) onUpdateElement({ stepStart: n }) }}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Size</div>
                  <input className="prop-input" type="number" min={8} max={200} step={1}
                    value={selectedElement.fontSize || 44}
                    onChange={e => onUpdateElement({ fontSize: Number(e.target.value) || 44 })}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Labels</div>
                  <input className="prop-input" type="number" min={6} max={120} step={1}
                    value={selectedElement.labelSize || 18}
                    onChange={e => onUpdateElement({ labelSize: Number(e.target.value) || 18 })}
                    style={{ width: 50, padding: '2px 4px', fontSize: 11 }} />
                </div>
                <input type="color" value={selectedElement.textColor || '#ffffff'} title="Text color"
                  onChange={e => onUpdateElement({ textColor: e.target.value })}
                  style={{ width: 28, height: 22, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', padding: 0 }} />
              </div>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>The canvas shows every term labeled. Double-click to edit the terms.</p>
            </div>
          )}

          {selectedElement.type === 'model' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Model File</div>
              <div title={selectedElement.src || ''} style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {selectedElement.name || (selectedElement.src ? selectedElement.src.split('/').pop() : 'None')}
              </div>
              <input ref={modelFileRef} type="file" accept=".stl,.glb"
                style={{ display: 'none' }}
                onChange={e => { if (e.target.files[0]) handleModelUpload(e.target.files[0]); e.target.value = '' }}
              />
              <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 11, padding: '5px 8px', marginBottom: 8, opacity: modelUploading ? 0.6 : 1 }}
                disabled={modelUploading}
                onClick={() => modelFileRef.current?.click()}
              >
                {modelUploading ? 'Uploading…' : '↑ Replace STL / GLB File'}
              </button>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>View</div>
                  <select className="prop-input" value={selectedElement.view || MODEL_DEFAULTS.view} onChange={e => onUpdateElement({ view: e.target.value })} style={{ padding: '4px 6px', width: '100%' }}>
                    {MODEL_VIEWS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Up Axis</div>
                  <select className="prop-input" value={selectedElement.upAxis || 'auto'} onChange={e => onUpdateElement({ upAxis: e.target.value === 'auto' ? undefined : e.target.value })} style={{ padding: '4px 6px', width: '100%' }}
                    title="Auto: Z for STL, Y for GLB">
                    <option value="auto">Auto</option>
                    <option value="y">Y</option>
                    <option value="z">Z</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }} title="STL files without colors of their own">Color (STL)</div>
                  <input type="color" value={selectedElement.color || MODEL_DEFAULTS.color}
                    onChange={e => onUpdateElement({ color: e.target.value })}
                    style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, padding: 2, background: 'none', cursor: 'pointer' }}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Background</div>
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
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Transparent background</span>
                </label>
                {[
                  ['autoRotate', 'Rotate on its own'],
                  ['edges', 'Show edges'],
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
                Drag to turn it, scroll to zoom, right-drag to pan: on the canvas once it's selected, and when presenting.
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
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Source URL</div>
              <input className="prop-input" type="text"
                value={selectedElement.src || ''}
                onChange={e => onUpdateElement({ src: e.target.value })}
                placeholder="Audio URL"
                style={{ marginBottom: 8 }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {[
                  ['autoplay', 'Autoplay'],
                  ['loop', 'Loop'],
                  ['muted', 'Muted'],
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
                  }}>+ Row</button>
                <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '4px 6px', justifyContent: 'center' }}
                  onClick={() => {
                    const data = (selectedElement.data || [['']])
                    if (data.length > 1) onUpdateElement({ data: data.slice(0, -1) })
                  }}>- Row</button>
                <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '4px 6px', justifyContent: 'center' }}
                  onClick={() => {
                    const data = (selectedElement.data || [['']])
                    onUpdateElement({ data: data.map(row => [...row, '']) })
                  }}>+ Col</button>
                <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '4px 6px', justifyContent: 'center' }}
                  onClick={() => {
                    const data = (selectedElement.data || [['']])
                    if ((data[0] || []).length > 1) onUpdateElement({ data: data.map(row => row.slice(0, -1)) })
                  }}>- Col</button>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', marginBottom: 8 }}>
                <input type="checkbox" checked={selectedElement.headerRow || false}
                  onChange={e => onUpdateElement({ headerRow: e.target.checked })}
                  style={{ accentColor: 'var(--accent)' }} />
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Header row</span>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Header BG</div>
                  <input type="color" style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)', cursor: 'pointer' }}
                    value={selectedElement.headerBgColor || '#6366f1'}
                    onChange={e => onUpdateElement({ headerBgColor: e.target.value })} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Text Color</div>
                  <input type="color" style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)', cursor: 'pointer' }}
                    value={selectedElement.textColor || '#ffffff'}
                    onChange={e => onUpdateElement({ textColor: e.target.value })} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Border</div>
                  <input type="color" style={{ width: '100%', height: 28, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)', cursor: 'pointer' }}
                    value={selectedElement.borderColor || '#555555'}
                    onChange={e => onUpdateElement({ borderColor: e.target.value })} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Font Size</div>
                  <input className="prop-input" type="number" min="8" max="32"
                    value={selectedElement.fontSize || 14}
                    onChange={e => onUpdateElement({ fontSize: Number(e.target.value) })} />
                </div>
              </div>
              {/* Table cell editor */}
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Edit Cells</div>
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
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>Drawing</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>
                  <input type="checkbox"
                    checked={selectedElement.smooth !== false}
                    onChange={e => onUpdateElement({ smooth: e.target.checked })}
                    style={{ accentColor: 'var(--accent)' }}
                  />
                  Auto-smooth
                </label>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {(selectedElement.paths || []).length} stroke{(selectedElement.paths || []).length !== 1 ? 's' : ''}
                </span>
              </div>
              <button
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center', fontSize: 11, padding: '4px 8px', color: '#f87171', borderColor: 'rgba(248,113,113,0.4)' }}
                onClick={() => onUpdateElement({ paths: [] })}
              >
                Clear all strokes
              </button>
            </div>
          )}

          {/* A community plugin's element: which plugin, at which version, and a newer one when there is */}
          {pluginInfo && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{pluginInfo.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: pluginInfo.update ? 6 : 0 }}>
                Version {pluginInfo.version}
                {pluginInfo.slug && <>{' · '}<a href={`/plugins/${encodeURIComponent(pluginInfo.slug)}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>Its page</a></>}
              </div>
              {pluginInfo.update && (
                <>
                  {pluginInfo.update.unavailable && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>This version isn’t available any more.</div>}
                  <button className="btn btn-secondary" onClick={() => onUpdatePlugin?.(pluginInfo.update)} style={{ fontSize: 12, padding: '4px 10px' }}>
                    {pluginInfo.update.unavailable ? `Use ${pluginInfo.update.to} in this deck` : `Update this deck to ${pluginInfo.update.to}`}
                  </button>
                </>
              )}
            </div>
          )}

          {(selectedElement.type === 'text' || (selectedElement.type !== 'html' && selectedElement.type !== 'code')) && <h4 className="prop-subhead">Box</h4>}
          {/* Text box sizing mode */}
          {selectedElement.type === 'text' && (
            <div role="radiogroup" aria-label="Fit" style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
              {[['fixed', 'Fixed size'], ['shrink', 'Shrink text'], ['auto', 'Grow box']].map(([mode, label]) => (
                <button
                  key={mode}
                  role="radio"
                  aria-checked={(selectedElement.sizeMode || 'fixed') === mode}
                  title={{ auto: 'The box grows to fit its text', shrink: 'The text gets smaller to fit the box', fixed: 'The box and its text keep their size' }[mode]}
                  onClick={() => onUpdateElement({ sizeMode: mode })}
                  style={{
                    flex: 1, padding: '4px 0', fontSize: 11, borderRadius: 4, cursor: 'pointer',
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
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Drop Shadow</div>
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
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Blur</div>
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

          <h4 className="prop-subhead">Arrange</h4>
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
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Rot</div>
              <input className="prop-input" type="number" step="1" value={Math.round(selectedElement.rotation || 0)} onChange={e => onUpdateElement({ rotation: Number(e.target.value) % 360 })} title="Rotation angle in degrees" />
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>W</div>
              <input className="prop-input" type="number" value={Math.round(selectedElement.width)} onChange={e => onUpdateElement({ width: Number(e.target.value) })} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>H</div>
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
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{selectedElement.locked ? '🔒' : '🔓'} Lock element</span>
          </label>

          {/* The point of the element that snaps to the grid and guides */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }} title="The point of the element that snaps to the grid and guides">Anchor point</span>
            <div role="radiogroup" aria-label="Anchor point" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 16px)', gap: 2 }}>
              {SNAP_REF_OPTIONS.map(opt => {
                const on = (selectedElement.snapRef || 'ul') === opt.id
                return (
                  <button key={opt.id} type="button" role="radio" aria-checked={on} aria-label={opt.label} title={opt.label}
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
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Pin while scrolling</span>
                </label>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                  Stays on the screen while the rest of the slide scrolls past, so it sits within the first screen.
                </div>
              </div>
            )
          })()}

          {/* Layer buttons, not while recording a state */}
          {!recordingState && (
          <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
            <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '5px 8px', justifyContent: 'center' }} onClick={onBringForward}>↑ Forward</button>
            <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '5px 8px', justifyContent: 'center' }} onClick={onSendBackward}>↓ Backward</button>
          </div>
          )}

          {/* Delete */}
          <button className="btn btn-danger" style={{ width: '100%', justifyContent: 'center', fontSize: 12 }} onClick={onDeleteElement}>
            Delete
          </button>
        </div>
      )}

      {/* Format with nothing selected: the slide */}
      {tab === 'format' && !selectedElement && (
        <div className="prop-section">
          <h3>Slide {(currentSlideIndex ?? 0) + 1}</h3>
          <p className="prop-hint">Select something on the slide to format it.</p>
          <h4 className="prop-subhead">Background</h4>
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
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Entry animation, as the slide opens</div>
            <select
              className="prop-input"
              style={{ padding: '4px 6px', marginBottom: 6, width: '100%' }}
              value={selectedElement.animationEnter || 'none'}
              onChange={e => onUpdateElement({ animationEnter: e.target.value })}
            >
              <option value="none">None</option>
              <optgroup label="Fade">
                <option value="fadeIn">Fade In</option>
                <option value="fadeUp">Fade Up ↑</option>
                <option value="fadeDown">Fade Down ↓</option>
                <option value="fadeLeft">Fade Left ←</option>
                <option value="fadeRight">Fade Right →</option>
              </optgroup>
              <optgroup label="Zoom">
                <option value="zoomIn">Zoom In</option>
                <option value="zoomOut">Zoom Out</option>
              </optgroup>
              <optgroup label="Slide">
                <option value="slideUp">Slide Up ↑</option>
                <option value="slideDown">Slide Down ↓</option>
                <option value="slideLeft">Slide Left ←</option>
                <option value="slideRight">Slide Right →</option>
              </optgroup>
              <optgroup label="Flip">
                <option value="flipX">Flip X</option>
                <option value="flipY">Flip Y</option>
              </optgroup>
            </select>
            {selectedElement.animationEnter && selectedElement.animationEnter !== 'none' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Delay (ms)</div>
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
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Duration (ms)</div>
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
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Appear on click</span>
            </label>
            {selectedElement.fragment && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Order</div>
                  <input className="prop-input" type="number" min="1" max="20"
                    value={selectedElement.fragmentIndex ?? 1}
                    onChange={e => onUpdateElement({ fragmentIndex: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Animation</div>
                  <select className="prop-input" style={{ padding: '4px 6px' }}
                    value={selectedElement.fragmentAnimation || 'fade-in'}
                    onChange={e => onUpdateElement({ fragmentAnimation: e.target.value })}
                  >
                    <optgroup label="Fade">
                      <option value="fade-in">Fade In</option>
                      <option value="fade-out">Fade Out</option>
                      <option value="fade-up">Fade Up</option>
                      <option value="fade-down">Fade Down</option>
                      <option value="fade-left">Fade Left</option>
                      <option value="fade-right">Fade Right</option>
                    </optgroup>
                    <optgroup label="Zoom / Scale">
                      <option value="grow">Grow</option>
                      <option value="shrink">Shrink</option>
                      <option value="zoom-in">Zoom In</option>
                    </optgroup>
                    <optgroup label="Slide">
                      <option value="slide-up">Slide Up</option>
                      <option value="slide-down">Slide Down</option>
                      <option value="slide-left">Slide Left</option>
                      <option value="slide-right">Slide Right</option>
                    </optgroup>
                    <optgroup label="Flip">
                      <option value="flip-up">Flip Up</option>
                      <option value="flip-down">Flip Down</option>
                    </optgroup>
                    <optgroup label="Highlight">
                      <option value="highlight-red">Highlight Red</option>
                      <option value="highlight-green">Highlight Green</option>
                      <option value="highlight-blue">Highlight Blue</option>
                      <option value="highlight-current-red">Current Red</option>
                      <option value="highlight-current-green">Current Green</option>
                      <option value="highlight-current-blue">Current Blue</option>
                    </optgroup>
                    <optgroup label="Other">
                      <option value="strike">Strike Through</option>
                      <option value="semi-fade-out">Semi Fade Out</option>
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
              entries.push({ key: e.groupId, ids: members.map(m => m.id), label: `Group: ${labels.get(named.id)}` })
            }
            const hiddenAtStart = entry => entry.ids.every(id => elements.find(e => e.id === id)?.startHidden)
            const shownByAnAction = elements.some(e =>
              (e.clickAction?.type === 'visibility' && ['show', 'toggle'].some(k => (e.clickAction[k] || []).includes(el.id)))
              || (e.hoverAction?.type === 'visibility' && (e.hoverAction.show || []).includes(el.id)))

            // Each entry with a choice of what `act` does to it: — or one of `keys`
            const CHOICES = { show: 'Show', hide: 'Hide', toggle: 'Toggle' }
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
                <div role="group" aria-label={`What ${name} shows or hides`} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {list.map(entry => (
                    <div key={entry.key} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button onClick={() => onSelectElement?.(entry.ids[0])} title="Select it"
                        style={{ all: 'unset', flex: 1, minWidth: 0, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {entry.label}{entry.ids.includes(el.id) ? ' (this)' : ''}
                        {hiddenAtStart(entry) && <span style={{ color: 'var(--text-muted)' }}> · hidden at start</span>}
                      </button>
                      <select className="prop-input" value={stateOf(entry)} onChange={e => setState(entry, e.target.value)}
                        aria-label={`${entry.label}: on ${name}`} style={{ width: 84, flexShrink: 0, padding: '2px 4px', fontSize: 11 }}>
                        <option value="none">—</option>
                        {keys.map(k => <option key={k} value={k}>{CHOICES[k]}</option>)}
                      </select>
                    </div>
                  ))}
                  {stated.length > 0 && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>States</div>}
                  {stated.map(e => {
                    const value = setValue(e.id)
                    const known = ['', 'set:', 'cycle:', ...e.states.flatMap(st => [`set:${st.id}`, `toggle:${st.id}`])]
                    return (
                    <div key={`st-${e.id}`} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button onClick={() => onSelectElement?.(e.id)} title="Select it"
                        style={{ all: 'unset', flex: 1, minWidth: 0, fontSize: 11, color: 'var(--text-secondary)', cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {labels.get(e.id)}{e.id === el.id ? ' (this)' : ''}
                      </button>
                      <select className="prop-input" value={value} onChange={ev => changeSet(e.id, ev.target.value)}
                        aria-label={`${labels.get(e.id)}: state on ${name}`} style={{ width: 118, flexShrink: 0, padding: '2px 4px', fontSize: 11 }}>
                        <option value="">—</option>
                        <option value="set:">Default</option>
                        {e.states.map(st => <option key={st.id} value={`set:${st.id}`}>{st.name || 'State'}</option>)}
                        {modes.includes('toggle') && e.states.map(st => <option key={`t-${st.id}`} value={`toggle:${st.id}`}>Toggle {st.name || 'State'}</option>)}
                        {modes.includes('cycle') && e.states.length > 1 && <option value="cycle:">Next state</option>}
                        {!known.includes(value) && <option value={value}>State was deleted</option>}
                      </select>
                    </div>
                    )
                  })}
                  {list.length || stated.length ? <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Click a name to select it.</div>
                    : <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Nothing else is on this slide yet.</div>}
                </div>
              )
            }
            const rowLabel = text => <span style={{ fontSize: 11, color: 'var(--text-muted)', width: 54, flexShrink: 0 }}>{text}</span>

            return (
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Interactions</div>
                {!canAct ? (
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '0 0 6px' }}>
                    This element takes its own clicks and hovers, but a click or hover on something else can still show or hide it.
                  </p>
                ) : (<>
                  {imageClick ? (<>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>{rowLabel('On click')}</div>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '0 0 6px' }}>
                      This image expands or shows its pop-up text when clicked. Turn those off above to give it another click action.
                    </p>
                  </>) : (<>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                      {rowLabel('On click')}
                      <select className="prop-input" value={action?.type || 'none'} onChange={e => setType(e.target.value)}
                        aria-label="On click" style={{ flex: 1, minWidth: 0, padding: '4px 6px' }}>
                        <option value="none">Nothing</option>
                        <option value="slide">Go to slide</option>
                        <option value="next">Next slide</option>
                        <option value="prev">Previous slide</option>
                        <option value="visibility">Show, hide or change elements</option>
                        <option value="url">Open web page</option>
                      </select>
                    </div>
                    {action?.type === 'slide' && (
                      <select className="prop-input" value={missing ? '' : action.slideId}
                        onChange={e => setAction({ type: 'slide', slideId: e.target.value })}
                        aria-label="Slide to go to" style={{ padding: '4px 6px' }}>
                        {missing && <option value="">{action.slideId ? 'Slide was deleted' : 'Choose a slide'}</option>}
                        {slides.map((s, i) => s.id && <option key={s.id} value={s.id}>{slideLabel(s, i)}</option>)}
                      </select>
                    )}
                    {action?.type === 'visibility' && targetList(action, ['show', 'hide', 'toggle'], setAction, 'click', entries, ['set', 'toggle', 'cycle'])}
                    {action?.type === 'url' && (<>
                      <input className="prop-input" type="url" placeholder="https://…" value={action.url || ''}
                        onChange={e => setAction({ ...action, url: e.target.value })}
                        aria-label="Web address" aria-invalid={badUrl} />
                      <div style={{ fontSize: 11, color: badUrl ? 'var(--danger)' : 'var(--text-muted)', marginTop: 3 }}>
                        Opens https://, http:// and mailto: addresses.
                      </div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)', cursor: 'pointer', marginTop: 6 }}>
                        <input type="checkbox" checked={action.newTab !== false}
                          onChange={e => setAction({ ...action, newTab: e.target.checked })}
                          style={{ accentColor: 'var(--accent)' }} />
                        Open in a new tab
                      </label>
                    </>)}
                    {action && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>Hover style</span>
                        <select className="prop-input" value={el.hoverEffect || 'brighten'}
                          onChange={e => onUpdateWithGroup({ hoverEffect: e.target.value === 'brighten' ? null : e.target.value })}
                          aria-label="Hover style" style={{ padding: '2px 6px', fontSize: 11 }}>
                          <option value="brighten">Brighten</option>
                          <option value="lift">Lift</option>
                          <option value="grow">Grow</option>
                          <option value="none">Nothing</option>
                        </select>
                      </div>
                    )}
                  </>)}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '10px 0 6px' }}>
                    {rowLabel('On hover')}
                    <select className="prop-input" value={hover?.type === 'visibility' ? 'visibility' : 'none'} onChange={e => setHoverType(e.target.value)}
                      aria-label="On hover" style={{ flex: 1, minWidth: 0, padding: '4px 6px' }}>
                      <option value="none">Nothing</option>
                      <option value="visibility">Show, hide or change elements</option>
                    </select>
                  </div>
                  {hover?.type === 'visibility' && (<>
                    {targetList(hover, ['show', 'hide'], setHover, 'hover', entries.filter(entry => !entry.ids.includes(el.id)), ['set'])}
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                      Undone when the pointer moves off it and what it shows. On touch screens a tap turns it on and off{action ? ', unless it has a click action' : ''}.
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
                        {rowLabel('States')}
                        <div role="group" aria-label="States" style={{ display: 'flex', gap: 4, flexWrap: 'wrap', flex: 1 }}>
                          <button aria-pressed={!current} onClick={() => onRecordState?.(null)} style={chip(!current)}>Default</button>
                          {states.map(st => (
                            <button key={st.id} aria-pressed={current?.id === st.id} onClick={() => onRecordState?.(st.id)} style={chip(current?.id === st.id)}>{st.name || 'State'}</button>
                          ))}
                          {states.length < MAX_STATES && <button onClick={addState} title="Add a state and record how the element looks in it" style={chip(false)}>+ State</button>}
                        </div>
                      </div>
                      {current ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6, padding: 8, borderRadius: 6, background: 'rgba(217,70,239,0.08)', border: '1px solid rgba(217,70,239,0.35)' }}>
                          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                            Recording: move, resize, turn or recolor the element{el.type === 'shape' ? ', or change its shape,' : ''} to change this state. Default or Esc stops.
                          </div>
                          <input className="prop-input" aria-label="State name" value={current.name || ''} onChange={e => patchState({ name: e.target.value })} />
                          <div style={row}>
                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Takes</span>
                            <input className="prop-input" type="number" min={0} max={10000} step={50} aria-label="Duration in milliseconds" value={current.duration ?? DEFAULT_STATE_DURATION}
                              onChange={e => patchState({ duration: Math.max(0, Math.min(10000, Number(e.target.value) || 0)) })} style={{ width: 70 }} />
                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>ms</span>
                            <select className="prop-input" aria-label="Easing" value={current.easing || 'ease'} onChange={e => patchState({ easing: e.target.value })} style={{ flex: 1, minWidth: 0, padding: '2px 4px', fontSize: 11 }}>
                              {Object.keys(STATE_EASINGS).map(k => <option key={k} value={k}>{EASING_NAMES[k]}</option>)}
                            </select>
                          </div>
                          <div style={{ ...row, flexWrap: 'wrap', fontSize: 11, color: 'var(--text-muted)' }}>
                            <label style={{ ...row, cursor: 'pointer' }}>
                              <input type="checkbox" checked={!!el.flipX} onChange={e => onUpdateElement({ flipX: e.target.checked })} style={{ accentColor: '#d946ef' }} /> Flip across
                            </label>
                            <label style={{ ...row, cursor: 'pointer' }}>
                              <input type="checkbox" checked={!!el.flipY} onChange={e => onUpdateElement({ flipY: e.target.checked })} style={{ accentColor: '#d946ef' }} /> Flip over
                            </label>
                            <label style={row}>
                              Scale <input className="prop-input" type="number" min={0.1} max={10} step={0.1} aria-label="Scale" value={el.scale ?? 1}
                                onChange={e => onUpdateElement({ scale: Math.max(0.1, Math.min(10, Number(e.target.value) || 1)) })} style={{ width: 56 }} />
                            </label>
                          </div>
                          {el.type === 'shape' && CLOSED_SHAPES.includes(slide.elements?.find(e => e.id === el.id)?.shape || 'rect') && (
                            <label style={{ ...row, fontSize: 11, color: 'var(--text-muted)' }}>
                              Shape
                              <select className="prop-input" aria-label="Shape in this state" value={el.shape || 'rect'} onChange={e => onUpdateElement({ shape: e.target.value })}
                                style={{ flex: 1, minWidth: 0, padding: '2px 4px', fontSize: 11 }}>
                                {SHAPES.filter(sh => CLOSED_SHAPES.includes(sh.id)).map(sh => <option key={sh.id} value={sh.id}>{sh.icon} {sh.name}</option>)}
                              </select>
                            </label>
                          )}
                          {el.type !== 'shape' && (
                            <label style={{ ...row, fontSize: 11, color: 'var(--text-muted)' }}>
                              Opacity
                              <input type="range" min={0} max={1} step={0.05} aria-label="Opacity in this state" value={el.opacity ?? 1}
                                onChange={e => onUpdateElement({ opacity: Number(e.target.value) })} style={{ flex: 1, accentColor: '#d946ef' }} />
                            </label>
                          )}
                          <label style={{ ...row, fontSize: 11, color: 'var(--text-muted)', cursor: 'pointer' }}>
                            <input type="checkbox" checked={current.zIndex != null} onChange={e => onUpdateElement({ zIndex: e.target.checked ? 9000 : null })} style={{ accentColor: '#d946ef' }} />
                            In front of everything
                          </label>
                          <div style={row}>
                            <button className="btn btn-secondary" onClick={clearState} style={{ flex: 1, fontSize: 11, padding: '4px 6px', justifyContent: 'center' }}>Clear changes</button>
                            <button className="btn btn-danger" onClick={deleteState} style={{ flex: 1, fontSize: 11, padding: '4px 6px', justifyContent: 'center' }}>Delete state</button>
                          </div>
                        </div>
                      ) : states.length > 0 ? (
                        <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '6px 0 0' }}>
                          Choose a state to record how the element looks in it. A click or hover puts it in a state (see On click and On hover).
                        </p>
                      ) : null}
                      {states.length > 0 && (
                        <div style={{ ...row, marginTop: 6 }}>
                          {rowLabel('Starts as')}
                          <select className="prop-input" aria-label="Starts as" value={states.some(st => st.id === el.initialState) ? el.initialState : ''}
                            onChange={e => onUpdateElement({ initialState: e.target.value || null })} style={{ flex: 1, minWidth: 0, padding: '2px 4px', fontSize: 11 }}>
                            <option value="">Default</option>
                            {states.map(st => <option key={st.id} value={st.id}>{st.name || 'State'}</option>)}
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
                                <span style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>At step</span>
                                <input className="prop-input" type="number" min={1} max={1000} aria-label={`Step ${step}`} value={step}
                                  onChange={e => moveStep(step, Math.round(Number(e.target.value)))} style={{ width: 52 }} />
                                <select className="prop-input" aria-label={`State at step ${step}`} value={states.some(st => st.id === state) ? state : ''}
                                  onChange={e => setSteps({ ...byStep, [step]: e.target.value || null })} style={{ flex: 1, minWidth: 0, padding: '2px 4px', fontSize: 11 }}>
                                  <option value="">Default</option>
                                  {states.map(st => <option key={st.id} value={st.id}>{st.name || 'State'}</option>)}
                                </select>
                                <button onClick={() => { const next = { ...byStep }; delete next[step]; setSteps(next) }} title="Remove this step" aria-label={`Remove step ${step}`}
                                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 14, padding: '0 2px' }}>×</button>
                              </div>
                            ))}
                            <button onClick={() => setSteps({ ...byStep, [nextStep]: states[0].id })} title="Change state when the slide steps on, with → or a clicker" style={chip(false)}>+ Step</button>
                            {steps.length > 0 && (
                              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '4px 0 0' }}>
                                Steps count with the slide's fragments: step 1 is the first press of → or a clicker. Going back undoes them.
                              </p>
                            )}
                          </div>
                        )
                      })()}
                      {states.some(st => st.flipX || st.flipY) && (
                        <label style={{ ...row, fontSize: 11, color: 'var(--text-muted)', cursor: 'pointer', marginTop: 6 }}>
                          <input type="checkbox" checked={!!el.backfaceHidden} onChange={e => onUpdateElement({ backfaceHidden: e.target.checked || null })} style={{ accentColor: 'var(--accent)' }} />
                          Can't be seen while turned over (for flip cards)
                        </label>
                      )}
                      {zoomed && (
                        <button className="btn btn-secondary" onClick={() => { onUpdateElement({ states: zoomed.states }); onUpdateWithGroup({ clickAction: zoomed.clickAction }) }}
                          title="Add a Zoomed state, and a click that toggles it" style={{ width: '100%', fontSize: 11, padding: '4px 6px', justifyContent: 'center', marginTop: 6 }}>
                          Zoom in when clicked
                        </button>
                      )}
                    </div>
                  )
                })()}
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)', cursor: 'pointer', marginTop: 8 }}>
                  <input type="checkbox" checked={!!el.startHidden}
                    onChange={e => onUpdateWithGroup({ startHidden: e.target.checked || null })}
                    style={{ accentColor: 'var(--accent)' }} />
                  Hidden until a click or hover shows it
                </label>
                {el.startHidden && !shownByAnAction && (
                  <div style={{ fontSize: 11, color: 'var(--danger)', marginTop: 3 }}>Nothing on this slide shows it yet.</div>
                )}
                {(action || hover || el.startHidden) && el.groupId && (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>Applies to the whole group.</div>
                )}
                {(action || hover || el.startHidden || el.states?.length > 0) && (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>Works when presenting, in exported HTML and on share links.</div>
                )}
              </div>
            )
          })()}
        </div>
      )}
      {tab === 'animate' && !selectedElement && (
        <div className="prop-section">
          <p className="prop-hint" style={{ margin: 0 }}>Select something on the slide to animate it. How the slide itself comes in is below.</p>
        </div>
      )}
      {tab === 'animate' && (<>
        {/* Auto-Animate & Transition */}
        <div className="prop-section">
          <SectionHead k="transition">Transition</SectionHead>
          {!collapsed.transition && (<>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', marginBottom: 8, userSelect: 'none' }}>
            <input type="checkbox" checked={slide.autoAnimate || false}
              onChange={e => onUpdateSlide({ autoAnimate: e.target.checked })}
              style={{ accentColor: 'var(--accent)' }} />
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Auto-animate from previous slide</span>
          </label>
          {slide.autoAnimate && (
            <div style={{ marginBottom: 10, padding: '6px 8px', background: 'rgba(99,102,241,0.08)', borderRadius: 6, border: '1px solid rgba(99,102,241,0.2)' }}>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 6 }}>
                Elements with the same ID on adjacent slides will morph between positions. Duplicate a slide, rearrange elements, and enable this to see morphing transitions.
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Duration (s)</div>
                  <input className="prop-input" type="number" min="0.1" max="5" step="0.1"
                    value={slide.autoAnimateDuration || 1}
                    onChange={e => onUpdateSlide({ autoAnimateDuration: Math.max(0.1, Math.min(5, Number(e.target.value) || 1)) })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Easing</div>
                  <select className="prop-input" value={slide.autoAnimateEasing || 'ease'}
                    onChange={e => onUpdateSlide({ autoAnimateEasing: e.target.value })}
                  >
                    <option value="ease">Ease</option>
                    <option value="ease-in">Ease In</option>
                    <option value="ease-out">Ease Out</option>
                    <option value="ease-in-out">Ease In-Out</option>
                    <option value="linear">Linear</option>
                    <option value="cubic-bezier(0.25, 0.46, 0.45, 0.94)">Smooth</option>
                    <option value="cubic-bezier(0.68, -0.55, 0.27, 1.55)">Spring</option>
                  </select>
                </div>
              </div>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Slide transition</div>
              <select className="prop-input" value={slide.transition || ''}
                onChange={e => onUpdateSlide({ transition: e.target.value || null })}
              >
                <option value="">Default</option>
                <option value="none">None</option>
                <option value="fade">Fade</option>
                <option value="slide">Slide</option>
                <option value="convex">Convex</option>
                <option value="concave">Concave</option>
                <option value="zoom">Zoom</option>
                <option value="differential-rotation">Differential Rotation</option>
              </select>
            </div>
            <div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Speed</div>
              <select className="prop-input" value={slide.transitionSpeed || ''}
                onChange={e => onUpdateSlide({ transitionSpeed: e.target.value || null })}
              >
                <option value="">Default</option>
                <option value="fast">Fast</option>
                <option value="slow">Slow</option>
              </select>
            </div>
          </div>
          </>)}
        </div>
      </>)}

      {/* Slide: its background and footer, then the rest folded away */}
      {tab === 'slide' && (<>
        <div className="prop-section">
          <h3>Background</h3>
          <BackgroundEditor slide={slide} onUpdateSlide={onUpdateSlide} theme={theme} colors={themeColors} />
        </div>
        {/* Slide Section + Footer Style */}
        <div className="prop-section">
          <SectionHead k="footer">Footer</SectionHead>
          {!collapsed.footer && (<>

          {/* Show footer on this slide */}
          {(presentation?.showFooter || presentation?.showPageNumbers) && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', marginBottom: 8, userSelect: 'none' }}>
              <input type="checkbox" checked={slide.showSlideFooter !== false}
                onChange={e => onUpdateSlide({ showSlideFooter: e.target.checked })}
                style={{ accentColor: 'var(--accent)' }} />
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Show footer on this slide</span>
            </label>
          )}

          {/* Per-slide page number toggle */}
          {presentation?.showPageNumbers && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', marginBottom: 8, userSelect: 'none' }}>
              <input type="checkbox" checked={slide.showPageNumber !== false}
                onChange={e => onUpdateSlide({ showPageNumber: e.target.checked })}
                style={{ accentColor: 'var(--accent)' }} />
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Show page number on this slide</span>
            </label>
          )}

          {/* Basic mode: section name input */}
          {(presentation?.footerMode || 'basic') === 'basic' && (
            <input
              className="prop-input"
              type="text"
              value={slide.section || ''}
              onChange={e => onUpdateSlide({ section: e.target.value })}
              placeholder="Section name (shown in footer)"
              style={{ marginBottom: 10 }}
            />
          )}

          {/* Sequence mode: pick active section for this slide */}
          {presentation?.footerMode === 'sequence' && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Active Section</div>
              {(presentation.sequenceSections || []).length === 0 ? (
                <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>No sections defined. Add them in Footer Style below.</p>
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
                    None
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
                        {secLabel || `Section ${i + 1}`}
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
          <SectionHead k="advanced">Advanced</SectionHead>
          {collapsed.advanced && <p className="prop-hint" style={{ margin: 0 }}>Slide group, scrolling, present grid, layout grid and axis lines.</p>}
        </div>
        {!collapsed.advanced && (<>
          {/* Slide Grouping */}
          <div className="prop-section">
            <SectionHead k="slideGroup">Slide Group</SectionHead>
            {!collapsed.slideGroup && (<>
            {(() => {
              const slides = presentation?.slides || []
              const idx = slides.indexOf(slide)
              const groupId = slide.slideGroup
              const groupSlides = groupId ? slides.map((s, i) => ({ s, i })).filter(({ s }) => s.slideGroup === groupId) : []
              const isGrouped = !!groupId && groupSlides.length > 1
              const isFirst = isGrouped && groupSlides[0].i === idx
              const posLabel = isGrouped ? `${groupSlides.findIndex(g => g.i === idx) + 1} of ${groupSlides.length}` : null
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
                        Slide {posLabel} in group ({groupSlides.length} slides share page number)
                      </div>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '4px 8px', justifyContent: 'center' }} onClick={ungroupThis}>Remove from group</button>
                        <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '4px 8px', justifyContent: 'center' }} onClick={ungroup}>Ungroup all</button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>Group with adjacent slides to share the same page number.</div>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {canGroupPrev && (
                          <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '4px 8px', justifyContent: 'center' }} onClick={() => groupWith(idx - 1)}>
                            Group with prev
                          </button>
                        )}
                        {canGroupNext && (
                          <button className="btn btn-secondary" style={{ flex: 1, fontSize: 11, padding: '4px 8px', justifyContent: 'center' }} onClick={() => groupWith(idx + 1)}>
                            Group with next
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
            <SectionHead k="scroll">Scrolling</SectionHead>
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
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 6 }}>Scroll</div>
                <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                  {[[null, 'Off'], ['y', '\u2193 Down'], ['x', '\u2192 Sideways']].map(([to, label]) => (
                    <button
                      key={label}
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
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 6 }}>Canvas {axis === 'x' ? 'width' : 'height'}</div>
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
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{axis === 'x' ? 'Width' : 'Height'} (px)</div>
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
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Screens</div>
                      <input className="prop-input" type="text" readOnly value={+screens.toFixed(2)} />
                    </div>
                  </div>
                </>)}
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                  {axis === 'y'
                    ? 'Presenting shows one screen at a time. Scroll down with the mouse wheel, trackpad or a finger; the arrow keys change slides as usual. PDF and PowerPoint export give a page per screen.'
                    : axis === 'x'
                      ? 'Presenting shows one screen at a time. Scroll across with the mouse wheel, trackpad or a finger; the arrow keys change slides as usual. PDF and PowerPoint export give a page per screen.'
                      : 'Make the canvas taller or wider than the screen to scroll through this slide while presenting.'}
                </div>
                {offCanvas > 0 && (
                  <div style={{ fontSize: 10, color: 'var(--danger)', marginTop: 6 }}>
                    {offCanvas === 1 ? '1 element is' : `${offCanvas} elements are`} off the canvas, so {offCanvas === 1 ? 'it doesn\u2019t' : 'they don\u2019t'} show.
                  </div>
                )}
              </>)
            })()}
          </div>

          {/* Present Grid per-slide override */}
          <div className="prop-section">
            <SectionHead k="presentGrid">Present Grid</SectionHead>
            {!collapsed.presentGrid && (<>
            <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
              {[['default', 'Default'], ['show', 'Show'], ['hide', 'Hide']].map(([val, label]) => {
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
              Default: grid {presentation?.showPresentGrid ? 'on' : 'off'} (controlled by top bar)
            </div>
            </>)}
          </div>

          {/* Layout Grid */}
          <div className="prop-section">
            <SectionHead k="layoutGrid">Layout Grid</SectionHead>
            {!collapsed.layoutGrid && (<>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', marginBottom: 8, userSelect: 'none' }}>
              <input type="checkbox" checked={slide.layoutGrid?.enabled || false}
                onChange={e => onUpdateSlide({ layoutGrid: { columns: 3, rows: 0, gutter: 20, marginX: 40, marginY: 40, snap: true, ...(slide.layoutGrid || {}), enabled: e.target.checked } })}
                style={{ accentColor: 'var(--accent)' }} />
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Show layout grid</span>
            </label>
            {slide.layoutGrid?.enabled && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Columns</div>
                  <input className="prop-input" type="number" min="1" max="12"
                    value={slide.layoutGrid?.columns ?? 3}
                    onChange={e => onUpdateSlide({ layoutGrid: { ...slide.layoutGrid, columns: Math.max(1, Math.min(12, Number(e.target.value) || 3)) } })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Rows</div>
                  <input className="prop-input" type="number" min="0" max="12"
                    value={slide.layoutGrid?.rows ?? 0}
                    onChange={e => onUpdateSlide({ layoutGrid: { ...slide.layoutGrid, rows: Math.max(0, Math.min(12, Number(e.target.value) || 0)) } })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Gutter (px)</div>
                  <input className="prop-input" type="number" min="0" max="100"
                    value={slide.layoutGrid?.gutter ?? 20}
                    onChange={e => onUpdateSlide({ layoutGrid: { ...slide.layoutGrid, gutter: Math.max(0, Math.min(100, Number(e.target.value) || 0)) } })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Margin X (px)</div>
                  <input className="prop-input" type="number" min="0" max="200"
                    value={slide.layoutGrid?.marginX ?? 40}
                    onChange={e => onUpdateSlide({ layoutGrid: { ...slide.layoutGrid, marginX: Math.max(0, Number(e.target.value) || 0) } })}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Margin Y (px)</div>
                  <input className="prop-input" type="number" min="0" max="200"
                    value={slide.layoutGrid?.marginY ?? 40}
                    onChange={e => onUpdateSlide({ layoutGrid: { ...slide.layoutGrid, marginY: Math.max(0, Number(e.target.value) || 0) } })}
                  />
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', gridColumn: 'span 2' }}>
                  <input type="checkbox" checked={slide.layoutGrid?.snap !== false}
                    onChange={e => onUpdateSlide({ layoutGrid: { ...slide.layoutGrid, snap: e.target.checked } })}
                    style={{ accentColor: 'var(--accent)' }} />
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Snap to columns/rows</span>
                </label>
                {/* Ratio presets */}
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 3 }}>Presets</div>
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
            <SectionHead k="axisLines">Axis Lines</SectionHead>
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
                  <option value="x">V</option>
                  <option value="y">H</option>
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
                  <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>Snap</span>
                </label>
                <button
                  onClick={() => {
                    const updated = (slide.axisLines || []).filter((_, j) => j !== i)
                    onUpdateSlide({ axisLines: updated })
                  }}
                  title="Remove axis line"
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
            >+ Add Axis Line</button>
            </>)}
          </div>

          {/* Custom CSS — template editor only */}
          {isTemplate && presentation && onUpdatePresentation && (
            <div className="prop-section">
              <SectionHead k="customCss">Custom CSS</SectionHead>
              {!collapsed.customCss && (<>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
                CSS applied to all slides in presentations created from this template, when they're presented or exported.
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
