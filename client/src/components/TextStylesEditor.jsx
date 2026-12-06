// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The Themes panel's Text tab: how big every slide's body text and headings
// are, and the fonts they're in (deck.textStyles, utils/textStyles.js; body
// text's font is the deck's font, deck.globalFont). Changes show on the
// slide beside it as they're made.

import { useEffect, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import DeckFontOptions from './DeckFontOptions'
import { deckFont, deckFontName } from '../utils/deckFont'
import { themeOf, themeBackgroundStyle, deckTextFont, deckTextStyles } from '../utils/themes'
import { textSizes, withTextStyles, cleanTextStyles, MIN_SIZE, MAX_SIZE, HEADING_WEIGHTS } from '../utils/textStyles'
import { useT } from '../i18n'

// Each size's name and hint: panels.textStyles.sizes.<key>.label and .hint
const SIZES = ['h1Size', 'h2Size', 'h3Size', 'bodySize']

// The weights' names are panels.textStyles.weights.<weight>

// A size in px: typed freely, applied once it's a size that can be used
function SizeField({ id, value, custom, onChange, onReset, label }) {
  const t = useT()
  const shown = String(Math.round(value))
  const [draft, setDraft] = useState(shown)
  useEffect(() => setDraft(shown), [shown])
  const apply = text => {
    setDraft(text)
    const n = Number(text)
    if (text !== '' && Number.isFinite(n) && n >= MIN_SIZE && n <= MAX_SIZE) onChange(n)
  }
  return (
    <div className="text-style-size">
      <input id={id} className="prop-input" type="number" min={MIN_SIZE} max={MAX_SIZE} step="1" inputMode="numeric"
        value={draft} onChange={e => apply(e.target.value)} onBlur={() => setDraft(shown)} />
      <span className="text-style-unit">px</span>
      <button type="button" className="btn-icon" onClick={onReset} disabled={!custom}
        title={custom ? t('panels.textStyles.backToDefault', { name: label }) : t('panels.textStyles.defaultSize')} aria-label={t('panels.textStyles.resetSize', { name: label })}
        style={{ visibility: custom ? 'visible' : 'hidden' }}>
        <RotateCcw size={12} />
      </button>
    </div>
  )
}

// The styles as a small slide: each one in its size and font, in the theme's colors
function Specimen({ theme, sizes, bodyFont, headingFont, weight }) {
  const t = useT()
  const th = themeOf(theme)
  // A third of the slide's size, so body text can be read
  const scale = 0.3
  const heading = (size, text) => (
    <div style={{ fontSize: size * scale, fontFamily: headingFont, fontWeight: weight, color: th.heading, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{text}</div>
  )
  return (
    <div className="text-style-specimen" style={{ ...themeBackgroundStyle(theme) }} aria-hidden="true">
      {heading(sizes.h1Size, t('panels.textStyles.specimen.h1'))}
      {heading(sizes.h2Size, t('panels.textStyles.specimen.h2'))}
      {heading(sizes.h3Size, t('panels.textStyles.specimen.h3'))}
      <div style={{ fontSize: sizes.bodySize * scale, fontFamily: bodyFont, color: th.text, lineHeight: 1.4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t('panels.textStyles.specimen.body')}</div>
    </div>
  )
}

export default function TextStylesEditor({ textStyles, font, theme, onChange, onFont }) {
  const t = useT()
  const clean = cleanTextStyles(textStyles) || {}
  // What's shown: the deck's own styles, or else its theme's
  const sizes = textSizes(deckTextStyles(clean, theme))
  const set = patch => onChange(withTextStyles(clean, patch))
  // The deck's font, or its theme's (utils/themes.js)
  const bodyFont = deckFont(deckTextFont(font, theme))
  // The theme's heading font and weight, until the deck has its own
  const th = themeOf(theme)
  const defaultWeight = th.textStyles?.headingWeight || 700
  const themeHeadingFont = th.textStyles?.headingFont
  const headingFont = clean.headingFont || themeHeadingFont || bodyFont
  const weight = clean.headingWeight || defaultWeight
  const anyCustom = Object.keys(clean).length > 0

  return (
    <div className="text-styles">
      <p className="prop-hint">
        {t('panels.textStyles.intro')}
      </p>
      <Specimen theme={theme} sizes={sizes} bodyFont={bodyFont} headingFont={headingFont} weight={weight} />

      <h4 className="text-styles-heading">{t('panels.textStyles.sizesHeading')}</h4>
      {SIZES.map(key => [key, t('panels.textStyles.sizes.' + key + '.label'), t('panels.textStyles.sizes.' + key + '.hint')]).map(([key, label, hint]) => (
        <div key={key} className="text-style-row">
          <label htmlFor={`text-style-${key}`}>
            <span>{label}</span>
            <span className="text-style-hint">{hint}</span>
          </label>
          <SizeField id={`text-style-${key}`} label={label} value={sizes[key]} custom={clean[key] != null}
            onChange={n => set({ [key]: n })} onReset={() => set({ [key]: null })} />
        </div>
      ))}

      <h4 className="text-styles-heading">{t('panels.textStyles.fontsHeading')}</h4>
      <label className="text-style-field">
        <span>{t('panels.textStyles.bodyText')}</span>
        <select className="prop-input" value={font || ''} onChange={e => onFont(e.target.value || null)}>
          <option value="">{t('panels.textStyles.defaultFont', { font: deckFontName(deckTextFont('', theme)) })}</option>
          <DeckFontOptions />
        </select>
      </label>
      <label className="text-style-field">
        <span>{t('panels.textStyles.headings')}</span>
        <select className="prop-input" value={clean.headingFont || ''} onChange={e => set({ headingFont: e.target.value || null })}>
          <option value="">{themeHeadingFont ? t('panels.textStyles.defaultFont', { font: deckFontName(themeHeadingFont) }) : t('panels.textStyles.sameAsBody')}</option>
          <DeckFontOptions />
        </select>
      </label>
      <label className="text-style-field">
        <span>{t('panels.textStyles.headingWeight')}</span>
        <select className="prop-input" value={weight} onChange={e => set({ headingWeight: Number(e.target.value) })}>
          {HEADING_WEIGHTS.map(w => <option key={w} value={w}>{w === defaultWeight ? t('panels.textStyles.weightDefault', { name: t(`panels.textStyles.weights.${w}`) }) : t(`panels.textStyles.weights.${w}`)}</option>)}
        </select>
      </label>

      <button type="button" className="btn btn-secondary text-styles-reset" disabled={!anyCustom} onClick={() => onChange(null)}>
        <RotateCcw size={13} /> {t('panels.textStyles.reset')}
      </button>
    </div>
  )
}
