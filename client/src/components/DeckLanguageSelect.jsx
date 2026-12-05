// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Deck settings' "Language of the content": deck.lang, the language the
// slides are written in (utils/deckLang.js), from a list of common languages
// named in the interface language, plus the deck's own if it isn't listed
import { useMemo } from 'react'
import { useI18n } from '../i18n'
import { COMMON_LANGS, cleanLang } from '../utils/deckLang'

// Each code with its name in `locale`, sorted by name
export function languageOptions(locale, current) {
  let names = null
  try { names = new Intl.DisplayNames([locale === 'en' ? 'en-US' : locale, 'en'], { type: 'language' }) } catch { /* no Intl.DisplayNames */ }
  const name = code => { try { return names?.of(code) || code } catch { return code } }
  const codes = [...COMMON_LANGS]
  const own = cleanLang(current)
  if (own && !codes.includes(own)) codes.push(own)
  return codes.map(code => ({ code, name: name(code) })).sort((a, b) => a.name.localeCompare(b.name, locale))
}

// A language code's name in `locale` ('es' → "Spanish"), or the code
export function languageName(code, locale) {
  if (!code) return ''
  try { return new Intl.DisplayNames([locale === 'en' ? 'en-US' : locale, 'en'], { type: 'language' }).of(code) || code } catch { return code }
}

export default function DeckLanguageSelect({ value, onChange }) {
  const { t, locale } = useI18n()
  const options = useMemo(() => languageOptions(locale, value), [locale, value])
  return (
    <div>
      <label htmlFor="deck-lang" style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>{t('editor.settings.contentLanguage')}</label>
      <select id="deck-lang" className="prop-input" value={cleanLang(value) || ''}
        onChange={e => onChange(e.target.value || null)}
        style={{ width: '100%', padding: '6px 8px' }}>
        <option value="">{t('editor.settings.contentLanguageNotSet')}</option>
        {options.map(o => <option key={o.code} value={o.code}>{o.name}</option>)}
      </select>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{t('editor.settings.contentLanguageHelp')}</div>
    </div>
  )
}
