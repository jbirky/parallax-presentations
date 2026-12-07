// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The landing page's comparison as a matrix: features down the side in
// bracketed groups, tools across the top at an angle, one square a cell for
// yes, partly or no. A cell's longer answer shows in a tip on hover, focus
// or a tap; a dot marks the cells that have one.

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useT } from '../../i18n'

// Each group's rows, and each row's marks for the tools in the order the
// catalog lists them (landing.compare.tools): y (yes), p (partly) or n (no).
// The names, and each cell's longer answer, are the catalog's
// (landing.compare.groups, landing.compare.rows)
export const COMPARISON = [
  ['editing', [['visual', 'yyyyyyyyyynn'], ['collab', 'yyyyyyyyyppn'], ['translate', 'ypnpppnnnnnn']]],
  ['ai', [['ai', 'yyypyyyyynpp'], ['byo', 'ynnnnnnnnnpp']]],
  ['research', [['latex', 'yppypynnnyyy'], ['data', 'yppnppppynnp'], ['cite', 'ynnnnnnnnnyn'], ['interactive', 'ynnnnnnnnpnp']]],
  ['extending', [['plugins', 'yyynynnnnpyy'], ['embed', 'ynnnpppppyny']]],
  ['ownership', [['platforms', 'ypypyyyyyyyy'], ['offline', 'yyyypnnpppyy'], ['git', 'ynnnnnnnnnpp'], ['open', 'ynnnnnnnnnyy']]],
]
const ROWS = COMPARISON.flatMap(([, rows]) => rows)
const WORDS = { y: 'common.yes', p: 'common.partly', n: 'common.no' }

export default function CompareMatrix() {
  const t = useT()
  const tools = t('landing.compare.tools')
  const names = Array.isArray(tools) ? tools : []
  const more = id => { const m = t(`landing.compare.rows.${id}.more`); return Array.isArray(m) ? m : [] }
  // The cell whose tip shows ([row, column]), and whether a tap pinned it
  const [cell, setCell] = useState(null)
  const [pinned, setPinned] = useState(false)
  const tip = useRef(null)
  const table = useRef(null)

  // The tip over its cell, inside the window
  const place = () => {
    const el = tip.current
    const sq = cell && table.current?.querySelector(`[data-r="${cell[0]}"][data-c="${cell[1]}"] .lp-mx-sq`)
    if (!el || !sq) return
    const b = sq.getBoundingClientRect()
    const vw = document.documentElement.clientWidth
    const x = Math.max(8, Math.min(b.left + b.width / 2 - el.offsetWidth / 2, vw - el.offsetWidth - 8))
    const y = b.top - el.offsetHeight - 10 < 8 ? b.bottom + 10 : b.top - el.offsetHeight - 10
    el.style.left = `${x}px`
    el.style.top = `${y}px`
  }
  useLayoutEffect(place)
  useEffect(() => {
    if (!cell) return undefined
    const away = e => { if (!e.target.closest?.('.lp-mx td[data-r]')) { setCell(null); setPinned(false) } }
    const key = e => { if (e.key === 'Escape') { setCell(null); setPinned(false) } }
    const scroll = () => { if (pinned) place(); else setCell(null) }
    document.addEventListener('click', away)
    document.addEventListener('keydown', key)
    window.addEventListener('scroll', scroll, { passive: true })
    return () => {
      document.removeEventListener('click', away)
      document.removeEventListener('keydown', key)
      window.removeEventListener('scroll', scroll)
    }
  })

  // Arrow keys move between cells
  const move = (e, r, c) => {
    const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key]
    if (!d) return
    const next = table.current?.querySelector(`[data-r="${r + d[0]}"][data-c="${c + d[1]}"]`)
    if (next) { e.preventDefault(); next.focus() }
  }

  const yes = names.map((_, i) => ROWS.filter(([, m]) => m[i] === 'y').length)
  const partly = names.map((_, i) => ROWS.filter(([, m]) => m[i] === 'p').length)
  const shown = cell && ROWS[cell[0]]
  const shownMark = shown?.[1][cell[1]]
  const shownMore = shown ? more(shown[0])[cell[1]] : ''

  let r = -1
  return (
    <>
      <ul className="lp-mx-legend">
        {['y', 'p', 'n'].map(k => <li key={k}><i className={`lp-mx-sw ${k}`} aria-hidden="true" />{t(WORDS[k])}</li>)}
        <li className="lp-mx-hint">{t('landing.compare.hint')}</li>
      </ul>
      <div className="lp-mx-wrap">
        <table className="lp-mx" ref={table}>
          <thead>
            <tr>
              <th scope="col" colSpan={2} />
              {names.map((name, i) => <th scope="col" key={name} className={i === 0 ? 'us' : undefined}><span>{name}</span></th>)}
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map(([group, rows], gi) => (
              <Fragment key={group}>
                {gi > 0 && <tr className="lp-mx-gap" aria-hidden="true"><td colSpan={names.length + 2} /></tr>}
                {rows.map(([id, marks], ri) => {
                  r += 1
                  const row = r
                  const name = t(`landing.compare.rows.${id}.name`)
                  const longer = more(id)
                  return (
                    <tr key={id}>
                      {ri === 0 && (
                        <th scope="rowgroup" rowSpan={rows.length} className="lp-mx-grp">
                          <div className="lp-mx-bk"><span>{t(`landing.compare.groups.${group}`)}</span></div>
                        </th>
                      )}
                      <th scope="row" className="lp-mx-row">{name}</th>
                      {[...marks].map((mark, c) => {
                        const text = longer[c] || ''
                        const on = cell && cell[0] === row && cell[1] === c
                        return (
                          <td
                            key={c}
                            tabIndex={0}
                            data-r={row}
                            data-c={c}
                            data-mark={mark}
                            className={[text && 'has', on && pinned && 'on'].filter(Boolean).join(' ') || undefined}
                            aria-label={`${names[c] ?? ''}, ${name}: ${t(WORDS[mark])}${text ? `. ${text}` : ''}`}
                            onMouseEnter={() => { if (!pinned) setCell([row, c]) }}
                            onMouseLeave={() => { if (!pinned) setCell(null) }}
                            onFocus={() => { if (!pinned) setCell([row, c]) }}
                            onBlur={() => { if (!pinned) setCell(null) }}
                            onClick={() => { if (on && pinned) { setCell(null); setPinned(false) } else { setCell([row, c]); setPinned(true) } }}
                            onKeyDown={e => move(e, row, c)}
                          >
                            <i className={`lp-mx-sq ${mark}`} />
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </Fragment>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={2}>{t('landing.compare.tally')}</th>
              {names.map((name, i) => <td key={name}><b>{yes[i]}</b>+{partly[i]}</td>)}
            </tr>
          </tfoot>
        </table>
      </div>
      {shown && (
        <div className="lp-mx-tip" ref={tip} role="tooltip">
          <div className="lp-mx-tip-h"><i className={`lp-mx-sw ${shownMark}`} aria-hidden="true" />{t(WORDS[shownMark])}</div>
          <div className="lp-mx-tip-f">{names[cell[1]]} · {t(`landing.compare.rows.${shown[0]}.name`)}</div>
          {shownMore && <div className="lp-mx-tip-m">{shownMore}</div>}
        </div>
      )}
    </>
  )
}
