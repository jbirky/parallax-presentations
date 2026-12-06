// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Above the slide while editing a translation: what can be changed there
// (words and box sizes; the slides themselves only in the source language),
// and, for the element selected, whether its translation is a machine's
// draft, out of date or missing, with Confirm and the source text to compare.
import { useState } from 'react'
import { Check } from 'lucide-react'
import { useI18n } from '../i18n'
import { languageName } from './DeckLanguageSelect'
import { htmlText } from './TranslationReview'

const pill = { padding: '2px 10px', borderRadius: 12, border: '1px solid var(--border)', fontSize: 12, cursor: 'pointer', background: 'var(--bg-card)', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }

// segments: the selected element's (translationSegments'), or []
export default function TranslationBanner({ lang, source, segments = [], onSwitchToSource, onConfirm, onReview }) {
  const { t, locale } = useI18n()
  const [showSource, setShowSource] = useState(false)
  const name = code => languageName(code, locale)
  const sourceName = source ? name(source) : t('translate.switch.sourceUnnamed')
  const draft = segments.filter(s => s.status === 'draft')
  const stale = segments.filter(s => s.status === 'stale')
  const missing = segments.filter(s => s.status === 'missing')
  const toConfirm = [...draft, ...stale]
  return (
    <div className="translation-banner" role="status" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 8, padding: '4px 12px', borderRadius: 14, background: 'color-mix(in srgb, var(--accent) 14%, var(--bg-card))', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
        <span>{t('translate.banner.editing', { lang: name(lang), source: sourceName })}</span>
        <button type="button" style={pill} onClick={onSwitchToSource}>{t('translate.banner.switchBack', { source: sourceName })}</button>
        <button type="button" style={pill} onClick={onReview}>{t('translate.switch.review')}</button>
      </div>
      {segments.length > 0 && (draft.length > 0 || stale.length > 0 || missing.length > 0) && (
        <div className="translation-badges" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 6 }}>
          {draft.length > 0 && <span className="translation-badge" data-status="draft" style={{ ...pill, cursor: 'default', color: '#f59e0b', borderColor: '#f59e0b' }}>{t('translate.banner.draft')}</span>}
          {stale.length > 0 && <span className="translation-badge" data-status="stale" style={{ ...pill, cursor: 'default', color: '#ef4444', borderColor: '#ef4444' }}>{t('translate.banner.stale', { source: sourceName })}</span>}
          {missing.length > 0 && <span className="translation-badge" data-status="missing" style={{ ...pill, cursor: 'default' }}>{t('translate.banner.missing', { source: sourceName })}</span>}
          {toConfirm.length > 0 && (
            <button type="button" style={{ ...pill, background: 'var(--accent)', color: '#fff', border: 'none' }} onClick={() => onConfirm(toConfirm)}>
              <Check size={12} aria-hidden /> {t('translate.banner.confirm')}
            </button>
          )}
          {stale.length > 0 && (
            <button type="button" style={pill} aria-pressed={showSource} onClick={() => setShowSource(v => !v)}>
              {showSource ? t('translate.banner.hideSource', { source: sourceName }) : t('translate.banner.showSource', { source: sourceName })}
            </button>
          )}
        </div>
      )}
      {showSource && stale.length > 0 && (
        <div className="translation-source-text" lang={source || undefined} style={{ maxWidth: 640, padding: '6px 10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
          {stale.map(s => (s.kind === 'html' ? htmlText(s.source) : s.source)).join('\n')}
        </div>
      )}
    </div>
  )
}
