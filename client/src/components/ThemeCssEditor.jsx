// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The Themes panel's CSS tab: the deck's own stylesheet (deck.themeCss),
// scoped to its slides and checked (utils/scopeCss.js), shown on the slide
// beside it as it's typed. What was left out is listed with its line.

import { useEffect, useMemo, useRef, useState } from 'react'
import { scopeThemeCss, MAX_THEME_CSS } from '../utils/scopeCss'
import { useI18n } from '../i18n'

const EXAMPLE = `/* A rule under slide titles, in the accent color */
[data-placeholder=title] h2 {
  border-bottom: 6px solid var(--px-accent);
  padding-bottom: 8px;
}

/* Square bullets */
.px-text li::marker { content: "\\25A0  "; color: var(--px-accent); }

/* Section headers on the accent color (!important: over the theme's page,
   but not a slide's own background), in white */
.px-slide[data-layout=section-header]:not([data-own-background]) { background: var(--px-accent) !important; }
.px-slide[data-layout=section-header]:not([data-own-background]) :is(h1, p) { color: #fff; }
`

// [hook, what it targets: panels.themeCss.hooks.<key>]
const HOOKS = [
  ['.px-slide', 'slide'],
  ['[data-layout=…]', 'layout'],
  ['.px-text', 'text'],
  ['[data-placeholder=…]', 'placeholder'],
  ['--px-bg, --px-text, --px-heading, --px-link, --px-accent', 'colors'],
  ['--ts-body, --ts-h1 … --ts-h3', 'sizes'],
]

export default function ThemeCssEditor({ value, onChange }) {
  const { t, locale } = useI18n()
  const [draft, setDraft] = useState(value || '')
  const typing = useRef(false)
  const timer = useRef(0)
  // Someone else's change (undo, a collaborator) shows unless it's being typed in
  useEffect(() => { if (!typing.current) setDraft(value || '') }, [value])
  useEffect(() => () => clearTimeout(timer.current), [])
  const { dropped } = useMemo(() => scopeThemeCss(draft), [draft])

  const change = text => {
    setDraft(text)
    typing.current = true
    clearTimeout(timer.current)
    timer.current = setTimeout(() => { typing.current = false; onChange(text) }, 300)
  }
  const flush = () => {
    if (!typing.current) return
    clearTimeout(timer.current)
    typing.current = false
    onChange(draft)
  }

  return (
    <div className="theme-css">
      <p className="prop-hint">
        {t('panels.themeCss.intro')}
      </p>
      <textarea className="theme-css-text" aria-label={t('panels.themeCss.label')} spellCheck={false} value={draft} maxLength={MAX_THEME_CSS}
        placeholder={EXAMPLE} onChange={e => change(e.target.value)} onBlur={flush}
        onKeyDown={e => {
          if (e.key !== 'Tab' || e.shiftKey) return
          e.preventDefault()
          const { selectionStart: start, selectionEnd: end } = e.target
          const next = draft.slice(0, start) + '  ' + draft.slice(end)
          change(next)
          requestAnimationFrame(() => { e.target.selectionStart = e.target.selectionEnd = start + 2 })
        }} />
      <div className="theme-css-meta">
        <span>{t('panels.themeCss.characters', { length: draft.length.toLocaleString(locale), max: MAX_THEME_CSS.toLocaleString(locale) })}</span>
        {!draft.trim() && <button type="button" className="theme-css-link" onClick={() => change(EXAMPLE)}>{t('panels.themeCss.example')}</button>}
      </div>
      {dropped.length > 0 && (
        <div className="theme-css-dropped" role="status">
          <strong>{t('panels.themeCss.leftOut')}</strong>
          <ul>
            {dropped.slice(0, 20).map((d, i) => <li key={i}>{d.line ? t('panels.themeCss.line', { n: d.line }) : ''}{d.reason}</li>)}
          </ul>
        </div>
      )}
      <details className="theme-css-hooks">
        <summary>{t('panels.themeCss.targets')}</summary>
        <dl>
          {HOOKS.map(([hook, what]) => <div key={hook}><dt><code>{hook}</code></dt><dd>{t('panels.themeCss.hooks.' + what)}</dd></div>)}
        </dl>
      </details>
    </div>
  )
}
