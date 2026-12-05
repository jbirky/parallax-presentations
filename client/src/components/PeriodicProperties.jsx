// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The properties panel's section for a periodic table: what it shows, how
// it's colored, the element its card shows at rest, and its steps (each
// highlights part of the table, pins an element, draws a trend's arrows or
// recolors it). A change that reshapes the table keeps the element's width.

import { useEffect, useState } from 'react'
import { PT, periodicResize } from '../utils/periodicTable'
import { useT } from '../i18n'

const label = { fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }
const select = { padding: '4px 6px', width: '100%' }
const check = { display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }
const small = { fontSize: 11, padding: '3px 6px' }

// Option labels are catalog keys (elements.periodic.*), but the trends' (data)
const P = 'elements.periodic.'
const SHOWS = ['all', 'periods-1-4', 'main-group', 'periods-1-3', 'element'].map(v => [v, P + 'show.' + v])
const CARDS = [['gap', P + 'card.gap'], ['side', P + 'card.side'], ['none', 'common.none']]
const COLORS = ['category', 'block', 'state'].map(v => [v, P + 'colorBy.' + v])
const HEAT = ['en', 'ie', 'ea', 'radius', 'mp', 'bp', 'density', 'mass', 'year']
const TILE_TEXT = [['auto', P + 'tileText.auto'], ['name', 'common.name'], ['mass', P + 'tileText.mass'], ['valence', P + 'tileText.valence'], ['none', P + 'tileText.none']]
const VIEWS = ['boxes', 'shells', 'clouds', 'none'].map(v => [v, P + 'view.' + v])
const GROUP3 = ['gap', 'la', 'lu'].map(v => [v, P + 'group3.' + v])
const TRENDS = Object.entries(PT.TRENDS).map(([k, t]) => [k, t.label])
const HL_KINDS = [['', P + 'hl.none'], ...['group', 'period', 'block', 'category', 'state', 'z'].map(v => [v, P + 'hl.' + v])]

function TrendOptions() {
  const t = useT()
  return <><option value="">{t('common.none')}</option>{TRENDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</>
}

function ColorOptions({ inherit }) {
  const tr = useT()
  return (
    <>
      {inherit && <option value="">{tr(P + 'asAtRest')}</option>}
      {COLORS.map(([v, t]) => <option key={v} value={v}>{tr(t)}</option>)}
      <optgroup label={tr(P + 'heatMap')}>
        {HEAT.map(k => <option key={k} value={k}>{PT.PROPS[k].label}</option>)}
      </optgroup>
    </>
  )
}

// Text kept as typed until it's committed (on Enter or leaving the field),
// then shown as it was understood
function CommitInput({ value, onCommit, placeholder, title, style }) {
  const [text, setText] = useState(value)
  useEffect(() => setText(value), [value])
  const commit = () => { if (text !== value) onCommit(text) }
  return (
    <input className="prop-input" value={text} placeholder={placeholder} title={title}
      onChange={e => setText(e.target.value)} onBlur={commit}
      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); commit(); e.currentTarget.blur() } }}
      style={{ padding: '4px 6px', ...style }} />
  )
}

// An element by symbol or number, shown as both
function ElementInput({ value, onChange, placeholder, allowNone = true }) {
  const t = useT()
  const e = value ? PT.EL[value] : null
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
      <CommitInput value={e ? e.sym : ''} placeholder={placeholder ?? t(P + 'elementPlaceholder')} style={{ width: 70 }}
        title={t(P + 'elementTitle')}
        onCommit={t => { const z = PT.zOf(t); if (z || (allowNone && !t.trim())) onChange(z || null) }} />
      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{e ? `${e.name}, ${e.z}` : t('common.none')}</span>
    </div>
  )
}

// A highlight: one kind (groups, a category…) and which
function HighlightPicker({ value, onChange }) {
  const tr = useT()
  const first = PT.parseHighlight(value)[0]
  const kind = first?.kind || ''
  const vals = first?.vals || []
  const set = (k, v) => onChange(k ? PT.cleanHighlight(`${k}:${v}`) : '')
  const pickKind = k => {
    const start = { group: '1', period: '2', block: 'p', category: 'Halogen', state: 'Gas', z: 'C,N,O' }[k]
    set(k, start)
  }
  let field = null
  if (kind === 'block') field = (
    <select className="prop-input" value={vals[0]} onChange={e => set(kind, e.target.value)} style={select}>
      {['s', 'p', 'd', 'f'].map(b => <option key={b} value={b}>{tr(P + 'blockOption', { block: b })}</option>)}
    </select>
  )
  else if (kind === 'category') field = (
    <select className="prop-input" value={vals[0]} onChange={e => set(kind, e.target.value)} style={select}>
      {PT.CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
    </select>
  )
  else if (kind === 'state') field = (
    <select className="prop-input" value={vals[0]} onChange={e => set(kind, e.target.value)} style={select}>
      {PT.STATES.map(c => <option key={c} value={c}>{c}</option>)}
    </select>
  )
  else if (kind) field = (
    <CommitInput
      value={kind === 'z' ? vals.map(z => PT.EL[z].sym).join(', ') : vals.join(', ')}
      placeholder={kind === 'z' ? 'C, N, O' : kind === 'group' ? '1, 2' : '3'}
      title={tr(kind === 'z' ? P + 'symbolsTitle' : kind === 'group' ? P + 'groupsTitle' : P + 'periodsTitle')}
      onCommit={t => set(kind, t)} style={{ width: '100%' }} />
  )
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
      <select className="prop-input" value={kind} onChange={e => pickKind(e.target.value)} style={select}>
        {HL_KINDS.map(([v, t]) => <option key={v} value={v}>{tr(t)}</option>)}
      </select>
      {field || <span />}
    </div>
  )
}

function StepEditor({ step, index, count, slideStep, onChange, onMove, onRemove }) {
  const t = useT()
  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 6, padding: 8, display: 'grid', gap: 6 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', flex: 1 }}>
          {t(P + 'step', { n: index + 1 })} <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>{t(P + 'slideStep', { n: slideStep })}</span>
        </div>
        <button className="btn btn-secondary" style={small} disabled={index === 0} onClick={() => onMove(-1)} title={t(P + 'earlier')}>↑</button>
        <button className="btn btn-secondary" style={small} disabled={index === count - 1} onClick={() => onMove(1)} title={t(P + 'later')}>↓</button>
        <button className="btn btn-secondary" style={small} onClick={onRemove} title={t(P + 'removeStep')}>✕</button>
      </div>
      <div>
        <div style={label}>{t(P + 'highlight')}</div>
        <HighlightPicker value={step.highlight} onChange={highlight => onChange({ highlight })} />
      </div>
      <div>
        <div style={label} title={t(P + 'pinTitle')}>{t(P + 'pin')}</div>
        <ElementInput value={step.pin} onChange={pin => onChange({ pin })} placeholder={t('common.none')} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        <div>
          <div style={label}>{t(P + 'trendArrows')}</div>
          <select className="prop-input" value={step.arrow} onChange={e => onChange({ arrow: e.target.value })} style={select}>
            <TrendOptions />
          </select>
        </div>
        <div>
          <div style={label}>{t(P + 'colorByLabel')}</div>
          <select className="prop-input" value={step.colorBy} onChange={e => onChange({ colorBy: e.target.value })} style={select}>
            <ColorOptions inherit />
          </select>
        </div>
      </div>
    </div>
  )
}

export default function PeriodicProperties({ element, onUpdateElement }) {
  const s = PT.normalize(element)
  const set = changes => onUpdateElement(periodicResize(element, changes))
  const steps = s.steps
  const setSteps = next => set({ steps: next })
  const table = s.show !== 'element'
  const t = useT()

  return (
    <div style={{ marginBottom: 10, display: 'grid', gap: 8 }}>
      <div>
        <div style={label}>{t(P + 'showLabel')}</div>
        <select className="prop-input" value={s.show} onChange={e => set({ show: e.target.value })} style={select}>
          {SHOWS.map(([v, k]) => <option key={v} value={v}>{t(k)}</option>)}
        </select>
      </div>
      {table && (
        <div>
          <div style={label} title={t(P + 'cardTitle')}>{t(P + 'cardLabel')}</div>
          <select className="prop-input" value={s.card} onChange={e => set({ card: e.target.value })} style={select}>
            {CARDS.map(([v, k]) => <option key={v} value={v}>{t(k)}</option>)}
          </select>
        </div>
      )}
      <div>
        <div style={label} title={t(P + 'restTitle')}>{t(P + 'rest')}</div>
        <ElementInput value={s.restingElement} onChange={z => set({ restingElement: z })} />
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, lineHeight: 1.4 }}>{t(P + 'doubleClick')}</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        <div>
          <div style={label}>{t(P + 'colorByLabel')}</div>
          <select className="prop-input" value={s.colorBy} onChange={e => set({ colorBy: e.target.value })} style={select}>
            <ColorOptions />
          </select>
        </div>
        <div>
          <div style={label}>{t(P + 'electronsAs')}</div>
          <select className="prop-input" value={s.orbitalView} onChange={e => set({ orbitalView: e.target.value })} style={select}>
            {VIEWS.map(([v, k]) => <option key={v} value={v}>{t(k)}</option>)}
          </select>
        </div>
      </div>
      {table && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <div>
            <div style={label}>{t(P + 'tilesShow')}</div>
            <select className="prop-input" value={s.tileLabel} onChange={e => set({ tileLabel: e.target.value })} style={select}>
              {TILE_TEXT.map(([v, k]) => <option key={v} value={v}>{t(k)}</option>)}
            </select>
          </div>
          <div>
            <div style={label} title={t(P + 'group3Title')}>{t(P + 'group3Label')}</div>
            <select className="prop-input" value={s.group3} onChange={e => set({ group3: e.target.value })} style={select}>
              {GROUP3.map(([v, k]) => <option key={v} value={v}>{t(k)}</option>)}
            </select>
          </div>
        </div>
      )}
      <div>
        <div style={label}>{t(P + 'colors')}</div>
        <select className="prop-input" value={s.theme} onChange={e => set({ theme: e.target.value })} style={select}>
          <option value="dark">{t(P + 'dark')}</option>
          <option value="light">{t(P + 'light')}</option>
        </select>
      </div>
      <div style={{ display: 'grid', gap: 4 }}>
        {s.orbitalView === 'boxes' && (
          <label style={check}><input type="checkbox" checked={s.showCore} onChange={e => set({ showCore: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> {t(P + 'showCore')}</label>
        )}
        {table && <label style={check}><input type="checkbox" checked={s.labels} onChange={e => set({ labels: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> {t(P + 'labels')}</label>}
        {table && <label style={check}><input type="checkbox" checked={s.legend} onChange={e => set({ legend: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> {t(P + 'legend')}</label>}
        <label style={check}><input type="checkbox" checked={s.source} onChange={e => set({ source: e.target.checked })} style={{ accentColor: 'var(--accent)' }} /> {t(P + 'source')}</label>
      </div>

      {table && (
        <>
          <div>
            <div style={label}>{t(P + 'highlightRest')}</div>
            <HighlightPicker value={s.highlight} onChange={highlight => set({ highlight })} />
          </div>
          <div>
            <div style={label} title={t(P + 'arrowsTitle')}>{t(P + 'arrowsRest')}</div>
            <select className="prop-input" value={s.arrow} onChange={e => set({ arrow: e.target.value })} style={select}>
              <TrendOptions />
            </select>
          </div>

          <div style={{ ...label, marginTop: 4, marginBottom: 0, fontWeight: 600, color: 'var(--text-secondary)' }}>{t(P + 'steps')}</div>
          {steps.map((step, i) => (
            <StepEditor key={i} step={step} index={i} count={steps.length} slideStep={s.stepStart + i}
              onChange={changes => setSteps(steps.map((st, j) => (j === i ? { ...st, ...changes } : st)))}
              onMove={d => { const next = steps.slice(); next.splice(i + d, 0, next.splice(i, 1)[0]); setSteps(next) }}
              onRemove={() => setSteps(steps.filter((_, j) => j !== i))} />
          ))}
          <button className="btn btn-secondary" style={{ justifyContent: 'center', fontSize: 11, padding: '5px 8px' }}
            disabled={steps.length >= 60}
            onClick={() => setSteps([...steps, steps.length ? { ...steps[steps.length - 1], pin: null } : { highlight: '', pin: null, arrow: '', colorBy: '' }])}>
            {t(P + 'addStep')}
          </button>
          {steps.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t(P + 'firstStep')}</div>
              <input className="prop-input" type="number" min={1} max={1000} step={1} value={s.stepStart}
                onChange={e => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 1000) set({ stepStart: n }) }}
                style={{ width: 56, padding: '2px 4px', fontSize: 11 }} />
            </div>
          )}
        </>
      )}
      <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4 }}>
        {t(P + 'note', { key: 'Esc' })}
      </div>
    </div>
  )
}
