import { useState, useRef, useEffect } from 'react'
import { Play, X, GripVertical } from 'lucide-react'
import { stateSteps } from '../utils/clickActions'
import { tActive, useT } from '../i18n'

// The animations' names are panels.timeline.animations.<value>
const ANIMATION_TYPES = ['fade-in', 'fade-out', 'fade-up', 'fade-down', 'fade-left', 'fade-right', 'grow', 'shrink', 'zoom-in', 'slide-up', 'slide-down', 'slide-left', 'slide-right', 'flip-up', 'flip-down', 'highlight-red', 'highlight-green', 'highlight-blue', 'highlight-current-red', 'highlight-current-green', 'highlight-current-blue', 'strike', 'semi-fade-out']

const ELEMENT_COLORS = [
  '#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#8b5cf6',
  '#ef4444', '#22c55e', '#3b82f6', '#f97316', '#06b6d4',
]

const TYPE_NAMES = new Set(['image', 'html', 'video', 'graph', 'equation', 'feynman', 'circuit', 'logic', 'freebody', 'venn', 'timing', 'gantt', 'music', 'imageviewer', 'raydiagram', 'neuralnet', 'geometry', 'periodic', 'harmonics', 'audio', 'table'])

function getElementLabel(el) {
  if (el.type === 'text') {
    const doc = new DOMParser().parseFromString(el.content || '', 'text/html')
    const text = (doc.body.textContent || '').slice(0, 30)
    return text || tActive('panels.timeline.types.text')
  }
  if (el.type === 'shape') return el.shape || tActive('panels.timeline.types.shape')
  if (el.type === 'code') return tActive('panels.timeline.types.code', { language: el.language || 'text' })
  if (el.type === 'model') return el.name || tActive('panels.timeline.types.model')
  if (el.type === 'molecule') return el.name || tActive('panels.timeline.types.molecule')
  if (el.type === 'chart') return tActive('panels.timeline.types.chart.' + (['pie', 'line', 'waterfall'].includes(el.kind) ? el.kind : 'bar'))
  if (el.type === 'poll') return el.question ? tActive('panels.timeline.types.pollQuestion', { question: el.question.slice(0, 30) }) : tActive('panels.timeline.types.poll')
  // The rest by their names, panels.timeline.types.<type>
  if (TYPE_NAMES.has(el.type)) return tActive(`panels.timeline.types.${el.type}`)
  return el.type
}

export default function AnimationTimeline({ slide, onUpdateElement, onClose, onPreview }) {
  const t = useT()
  const [dragItem, setDragItem] = useState(null)

  if (!slide) return null

  const fragmentElements = (slide.elements || [])
    .filter(el => el.fragment)
    .sort((a, b) => (a.fragmentIndex || 1) - (b.fragmentIndex || 1))

  const nonFragElements = (slide.elements || [])
    .filter(el => !el.fragment)

  // Group by fragment index
  const groups = {}
  fragmentElements.forEach(el => {
    const idx = el.fragmentIndex || 1
    if (!groups[idx]) groups[idx] = []
    groups[idx].push(el)
  })
  // Elements that change state at a step (utils/clickActions.js)
  const stateChanges = Object.fromEntries(stateSteps(slide))
  const sortedIndices = [...new Set([...Object.keys(groups), ...Object.keys(stateChanges)].map(Number))].sort((a, b) => a - b)
  const maxIndex = sortedIndices.length > 0 ? Math.max(...sortedIndices) : 0

  const handleDragStart = (e, elementId, fromIndex) => {
    setDragItem({ elementId, fromIndex })
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDrop = (e, toIndex) => {
    e.preventDefault()
    if (dragItem) {
      onUpdateElement(dragItem.elementId, { fragmentIndex: toIndex })
      setDragItem(null)
    }
  }

  return (
    <div className="animation-timeline">
      <div className="timeline-header">
        <span style={{ fontWeight: 600, fontSize: 13 }}>{t('panels.timeline.title')}</span>
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
          {t('panels.timeline.animatedCount', { count: fragmentElements.length })}
        </span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
          {onPreview && (
            <button className="btn btn-secondary" style={{ fontSize: 11, padding: '3px 10px' }} onClick={onPreview}>
              <Play size={12} /> {t('common.preview')}
            </button>
          )}
          <button className="btn-icon" onClick={onClose} title={t('panels.timeline.close')}><X size={14} /></button>
        </div>
      </div>

      <div className="timeline-body">
        {/* Initial state (non-fragment elements) */}
        <div className="timeline-step">
          <div className="timeline-step-label">{t('panels.timeline.initial')}</div>
          <div className="timeline-step-elements">
            {nonFragElements.slice(0, 5).map((el, i) => (
              <div key={el.id} className="timeline-element-chip" style={{ background: 'rgba(255,255,255,0.08)', opacity: 0.5 }}>
                <span className="timeline-chip-label">{getElementLabel(el)}</span>
              </div>
            ))}
            {nonFragElements.length > 5 && (
              <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{t('panels.timeline.more', { count: nonFragElements.length - 5 })}</span>
            )}
          </div>
        </div>

        {/* Fragment steps */}
        {sortedIndices.map((idx, stepI) => (
          <div
            key={idx}
            className="timeline-step"
            onDragOver={e => e.preventDefault()}
            onDrop={e => handleDrop(e, idx)}
          >
            <div className="timeline-step-label">{t('panels.timeline.step', { n: idx })}</div>
            <div className="timeline-step-elements">
              {(groups[idx] || []).map((el, i) => (
                <div
                  key={el.id}
                  className="timeline-element-chip"
                  draggable
                  onDragStart={e => handleDragStart(e, el.id, idx)}
                  style={{ background: ELEMENT_COLORS[i % ELEMENT_COLORS.length] + '33', borderColor: ELEMENT_COLORS[i % ELEMENT_COLORS.length] }}
                >
                  <GripVertical size={10} style={{ cursor: 'grab', opacity: 0.5 }} />
                  <span className="timeline-chip-label">{getElementLabel(el)}</span>
                  <select
                    value={el.fragmentAnimation || 'fade-in'}
                    onChange={e => onUpdateElement(el.id, { fragmentAnimation: e.target.value })}
                    className="timeline-anim-select"
                    onClick={e => e.stopPropagation()}
                  >
                    {ANIMATION_TYPES.map(a => <option key={a} value={a}>{t(`panels.timeline.animations.${a}`)}</option>)}
                  </select>
                </div>
              ))}
              {(stateChanges[idx] || []).map(([id, stateId]) => {
                const el = slide.elements.find(e => e.id === id)
                const name = stateId ? el?.states?.find(st => st.id === stateId)?.name || t('panels.timeline.state') : t('common.default')
                return (
                  <div key={`st-${id}`} className="timeline-element-chip" title={t('panels.timeline.stateHint')}
                    style={{ background: 'rgba(217,70,239,0.15)', borderColor: '#d946ef' }}>
                    <span className="timeline-chip-label">◆ {el ? getElementLabel(el) : t('panels.timeline.element')} → {name}</span>
                  </div>
                )
              })}
            </div>
          </div>
        ))}

        {/* Drop zone for new step */}
        <div
          className="timeline-step timeline-drop-zone"
          onDragOver={e => e.preventDefault()}
          onDrop={e => handleDrop(e, maxIndex + 1)}
        >
          <div className="timeline-step-label" style={{ opacity: 0.4 }}>+</div>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('panels.timeline.dropNewStep')}</span>
        </div>
      </div>
    </div>
  )
}
