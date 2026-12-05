// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The getting-started checklist's card, above the slide list
// (utils/gettingStarted.js). A step not done yet is a button that does it,
// or shows where it's done.

import { useState } from 'react'
import { Check, ChevronDown, ChevronRight, X } from 'lucide-react'
import { STEPS, useChecklist, dismissChecklist } from '../utils/gettingStarted'
import { useT } from '../i18n'

export default function GettingStarted({ onStep }) {
  const state = useChecklist()
  const t = useT()
  const [open, setOpen] = useState(true)
  const done = STEPS.filter(s => state.done[s.id]).length
  const all = done === STEPS.length
  return (
    <section className="getting-started" aria-labelledby="getting-started-title">
      <div className="getting-started-head">
        <button type="button" className="getting-started-toggle" aria-expanded={open} onClick={() => setOpen(v => !v)}>
          {open ? <ChevronDown size={13} aria-hidden="true" /> : <ChevronRight size={13} aria-hidden="true" />}
          <span id="getting-started-title">{t('panels.gettingStarted.title')}</span>
          <span className="getting-started-count">{t('panels.gettingStarted.count', { done, total: STEPS.length })}</span>
        </button>
        <button type="button" className="btn-icon" style={{ width: 22, height: 22 }} title={t('panels.gettingStarted.closeTitle')} aria-label={t('panels.gettingStarted.close')} onClick={dismissChecklist}>
          <X size={13} />
        </button>
      </div>
      <div className="getting-started-bar" aria-hidden="true"><span style={{ width: `${(done / STEPS.length) * 100}%` }} /></div>
      {open && (all
        ? <p className="getting-started-done">{t('panels.gettingStarted.allSet')}</p>
        : (
          <ul>
            {STEPS.map(step => {
              const ticked = !!state.done[step.id]
              // The words are panels.gettingStarted.steps.<id> (step.label: English)
              const label = t(`panels.gettingStarted.steps.${step.id}`)
              return (
                <li key={step.id}>
                  <button type="button" className={ticked ? 'ticked' : undefined} disabled={ticked} onClick={() => onStep?.(step.id)}
                    aria-label={ticked ? t('panels.gettingStarted.stepDone', { step: label }) : label}>
                    <span className="getting-started-check" aria-hidden="true">{ticked && <Check size={10} />}</span>
                    {label}
                  </button>
                </li>
              )
            })}
          </ul>
        ))}
    </section>
  )
}
