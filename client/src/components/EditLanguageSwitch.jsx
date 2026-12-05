// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The editor header's editing language, shown when the deck has
// translations: its source language, or one of them, to see and edit the
// slides in (utils/translationEdits.js). Beside it, how many texts in the
// language shown need a look (drafts and out of date ones), which opens the
// review table.
import { useMemo } from 'react'
import { Languages } from 'lucide-react'
import { useI18n } from '../i18n'
import { cleanLang } from '../utils/deckLang'
import { deckLanguages, translationStatus } from '../utils/translations'
import { languageName } from './DeckLanguageSelect'

export default function EditLanguageSwitch({ deck, value, onChange, onReview }) {
  const { t, locale } = useI18n()
  const langs = deckLanguages(deck)
  const source = cleanLang(deck.lang)
  const counts = useMemo(() => (value ? translationStatus(deck, value) : null), [deck, value])
  if (!langs.length) return null
  const name = code => languageName(code, locale)
  const attention = counts ? counts.draft + counts.stale : 0
  return (
    <div className="edit-language-switch" style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
      <Languages size={14} aria-hidden style={{ color: value ? 'var(--accent)' : 'var(--text-muted)' }} />
      <select aria-label={t('translate.switch.label')} value={value || ''} onChange={e => onChange(e.target.value || null)}
        className="prop-input" style={{ padding: '2px 4px', fontSize: 12, maxWidth: 150, borderColor: value ? 'var(--accent)' : undefined }}>
        <option value="">{source ? t('translate.switch.source', { lang: name(source) }) : t('translate.switch.sourceUnnamed')}</option>
        {langs.map(code => <option key={code} value={code}>{name(code)}</option>)}
      </select>
      {value && (
        <button type="button" className="translation-attention" onClick={() => onReview(value)}
          title={attention ? t('translate.switch.attentionTitle', { draft: counts.draft, stale: counts.stale, lang: name(value) }) : t('translate.switch.review')}
          style={{ padding: '2px 8px', borderRadius: 10, border: '1px solid var(--border)', fontSize: 11, cursor: 'pointer', background: attention ? 'rgba(245,158,11,0.15)' : 'var(--bg-card)', color: attention ? '#f59e0b' : 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
          {attention ? t('translate.switch.attention', { count: attention }) : t('translate.switch.review')}
        </button>
      )}
    </div>
  )
}
