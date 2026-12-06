// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Deck settings' Translations, beside "Language of the content": the
// languages the deck is translated into, each with how much of it is
// current, drafted, out of date or missing, and Review, "Make this the
// source language" (translations.js's swapSourceLanguage) and Remove; and
// Add a language. `onChange` takes an updater of the deck itself (not of a
// translation's view), `onReview(lang)` opens the review table.
// `limit` is how many languages its plan translates it into (null for no
// limit; server/services/translation-limit.js), named by `planName`: at it,
// no language can be added.
import { useMemo, useState } from 'react'
import { useI18n } from '../i18n'
import { cleanLang } from '../utils/deckLang'
import { deckLanguages, translationStatus, addLanguage, removeLanguage, swapSourceLanguage } from '../utils/translations'
import { languageOptions, languageName } from './DeckLanguageSelect'

const muted = { fontSize: 11, color: 'var(--text-muted)' }
const small = { padding: '3px 8px', fontSize: 12, borderRadius: 4, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-secondary)', cursor: 'pointer' }

export default function DeckLanguages({ deck, onChange, onReview, onSwapped, limit = null, planName = '' }) {
  const { t, locale } = useI18n()
  const [adding, setAdding] = useState('')
  const source = cleanLang(deck.lang)
  const langs = deckLanguages(deck)
  const name = code => languageName(code, locale)
  const options = useMemo(() => languageOptions(locale, null).filter(o => o.code !== source && !langs.includes(o.code)), [locale, source, langs.join()])
  const full = Number.isInteger(limit) && langs.length >= limit
  const counts = useMemo(() => Object.fromEntries(langs.map(l => [l, translationStatus(deck, l)])), [deck, langs.join()])

  const add = code => {
    setAdding('')
    if (code) onChange(prev => addLanguage(prev, code))
  }
  const remove = code => {
    const c = counts[code]
    if (!confirm(t('translate.languages.confirmRemove', { lang: name(code), count: c.total - c.missing }))) return
    onChange(prev => removeLanguage(prev, code))
  }
  const makeSource = code => {
    if (!confirm(t('translate.languages.confirmMakeSource', { lang: name(code), source: name(source) }))) return
    onChange(prev => swapSourceLanguage(prev, code))
    onSwapped?.(code)
  }

  return (
    <div style={{ gridColumn: '1 / -1' }} aria-labelledby="deck-translations">
      <div id="deck-translations" style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>{t('translate.languages.heading')}</div>
      {!source && <div style={muted}>{t('translate.languages.needSource')}</div>}
      {source && langs.length === 0 && <div style={muted}>{t('translate.languages.none')}</div>}
      {langs.length > 0 && (
        <ul style={{ listStyle: 'none', margin: '0 0 8px', padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {langs.map(code => {
            const c = counts[code]
            return (
              <li key={code} data-lang={code} style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '6px 8px', border: '1px solid var(--border)', borderRadius: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                  <span lang={code} style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500, flex: 1 }}>{name(code)}</span>
                  <button type="button" style={small} onClick={() => onReview?.(code)}>{t('translate.languages.review')}</button>
                  <button type="button" style={small} disabled={!source} title={t('translate.languages.makeSourceTitle', { lang: name(code), source: name(source) })} onClick={() => makeSource(code)}>
                    {t('translate.languages.makeSource')}
                  </button>
                  <button type="button" style={{ ...small, color: 'var(--danger, #ef4444)' }} title={t('translate.languages.removeTitle', { lang: name(code) })} onClick={() => remove(code)}>
                    {t('translate.languages.remove')}
                  </button>
                </div>
                <span className="translation-counts" style={muted}>
                  {t('translate.languages.counts', { current: c.current, draft: c.draft, stale: c.stale, missing: c.missing })}
                </span>
              </li>
            )
          })}
        </ul>
      )}
      <label htmlFor="deck-add-lang" style={{ ...muted, display: 'block', marginTop: 6, marginBottom: 2 }}>{t('translate.languages.add')}</label>
      <select id="deck-add-lang" className="prop-input" value={adding} disabled={!source || full}
        onChange={e => add(e.target.value)} style={{ width: '100%', padding: '6px 8px' }}>
        <option value="">{t('translate.languages.addPlaceholder')}</option>
        {options.map(o => <option key={o.code} value={o.code}>{o.name}</option>)}
      </select>
      {full && <div className="translation-limit" style={{ ...muted, marginTop: 2, color: 'var(--text-secondary)' }}>{t('translate.languages.limit', { count: limit, plan: planName })}</div>}
      <div style={{ ...muted, marginTop: 2 }}>{t('translate.languages.help')}</div>
    </div>
  )
}

// Deck settings' "Language of the content" changed to `lang`: the updater
// to apply, or null with the message to show instead. A language the deck is
// translated into isn't hidden by becoming the source: that's what "Make
// this the source language" is for, so it's refused with a pointer to it.
export function contentLanguageChange(deck, lang, t, locale) {
  const code = cleanLang(lang)
  if (code && deckLanguages(deck).includes(code)) {
    return { refused: t('translate.languages.sourceIsTranslation', { lang: languageName(code, locale) }) }
  }
  return {
    update: prev => {
      const next = { ...prev }
      if (code) next.lang = code
      else delete next.lang
      return next
    },
  }
}
