// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The GitHub panel's picture (FeatureShowcase.jsx): a talk's commit history
// drawn as git log --graph draws it, newest at the top, its commits arriving
// one by one, oldest first, then again after a pause. The main line is the
// pushes from Parallax; a second line is a branch made on GitHub from an
// earlier version (Parallax pushes to the repository's default branch).
// With reduced motion, the whole history shows at once.

import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n'

const ROW = 30
const MID = ROW / 2
const LANE = [12, 30]
const WIDTH = 42
const STEP_MS = 700
const HOLD_MS = 4200

// Top to bottom, newest first. step: the order commits arrive in (1 is the
// first push); lane 0 is main. segs: the lines in the row's slice of the
// graph, each with the step it's drawn at (the later of its two commits')
const ROWS = [
  { step: 6, lane: 1, sha: '9c41e2b', date: '2026-11-12', ref: 'branch', segs: [{ d: `M${LANE[1]} ${MID}V${ROW}`, step: 6, branch: true }] },
  { step: 5, lane: 0, sha: 'e07ad35', date: '2026-11-10', ref: 'main', segs: [{ d: `M${LANE[0]} ${MID}V${ROW}`, step: 5 }, { d: `M${LANE[1]} 0V${ROW}`, step: 6, branch: true }] },
  { step: 4, lane: 1, sha: '5b2f9d0', date: '2026-11-08', segs: [{ d: `M${LANE[1]} 0V${MID}`, step: 6, branch: true }, { d: `M${LANE[1]} ${MID}C${LANE[1]} ${ROW - 4} ${LANE[0]} ${MID + 4} ${LANE[0]} ${ROW}`, step: 4, branch: true }, { d: `M${LANE[0]} 0V${ROW}`, step: 5 }] },
  { step: 3, lane: 0, sha: 'a8c16f4', date: '2026-11-06', segs: [{ d: `M${LANE[0]} 0V${MID}`, step: 4 }, { d: `M${LANE[0]} ${MID}V${ROW}`, step: 3 }] },
  { step: 2, lane: 0, sha: '3fd0b97', date: '2026-11-04', segs: [{ d: `M${LANE[0]} 0V${MID}`, step: 3 }, { d: `M${LANE[0]} ${MID}V${ROW}`, step: 2 }] },
  { step: 1, lane: 0, sha: '71e5c0a', date: '2026-11-02', segs: [{ d: `M${LANE[0]} 0V${MID}`, step: 2 }] },
]
const STEPS = ROWS.length

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export default function GitGraph({ words }) {
  const { locale } = useI18n()
  const [shown, setShown] = useState(() => (reducedMotion() ? STEPS : 0))

  useEffect(() => {
    if (reducedMotion()) return undefined
    const timer = setTimeout(() => setShown(n => (n >= STEPS ? 0 : n + 1)), shown >= STEPS ? HOLD_MS : shown === 0 ? STEP_MS / 2 : STEP_MS)
    return () => clearTimeout(timer)
  }, [shown])

  const day = new Intl.DateTimeFormat(locale || 'en', { month: 'short', day: 'numeric', timeZone: 'UTC' })
  // Oldest first in the words, as the commits were made
  const message = step => words.commits[step - 1]

  return (
    <div className="lp-git" role="img" aria-label={words.label}>
      <div className="lp-repo-bar"><span>you/talks</span><span>git log --graph</span></div>
      <ol className="lp-git-log">
        {ROWS.map(row => (
          <li key={row.sha} className={row.step <= shown ? 'on' : undefined} data-step={row.step} data-lane={row.lane}>
            <svg width={WIDTH} height={ROW} viewBox={`0 0 ${WIDTH} ${ROW}`} aria-hidden="true">
              {row.segs.map((s, i) => (
                <path key={i} d={s.d} pathLength="1" className={`lp-git-edge${s.branch ? ' branch' : ''}${s.step <= shown ? ' on' : ''}`} />
              ))}
              <circle cx={LANE[row.lane]} cy={MID} r="5" className={`lp-git-dot${row.lane ? ' branch' : ''}`} />
            </svg>
            <code className="lp-git-sha">{row.sha}</code>
            <span className="lp-git-msg">
              {row.ref && <span className={`lp-git-ref${row.ref === 'branch' ? ' branch' : ''}`}>{row.ref === 'main' ? 'main' : words.branch}</span>}
              {message(row.step)}
            </span>
            <time className="lp-git-date" dateTime={row.date}>{day.format(new Date(`${row.date}T12:00:00Z`))}</time>
          </li>
        ))}
      </ol>
    </div>
  )
}
