// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The language menu: a globe and the language showing, opening a list of
// the others, each in its own name (i18n/index.jsx LANGUAGES), never a flag.
// A drafted language not yet reviewed says beta. Choosing one switches at
// once and is remembered (localStorage; the account too, when signed in:
// onPick). Arrows move through the list, Escape or a click elsewhere closes
// it. `up` opens it above the button, as at the foot of a page.

import { useEffect, useRef, useState } from 'react'
import { Languages, ChevronDown } from 'lucide-react'
import { LANGUAGES, useI18n } from '../i18n'
import { track } from '../utils/analytics'

export default function LanguagePicker({ className = '', from, up = false, onPick }) {
  const { locale, setLocale, t } = useI18n()
  const [open, setOpen] = useState(false)
  const wrap = useRef(null)
  const button = useRef(null)
  const current = LANGUAGES.find(l => l.code === locale) || LANGUAGES.find(l => l.code === 'en')
  const items = () => [...(wrap.current?.querySelectorAll('[role="menuitemradio"]') || [])]
  const focusItem = i => { const list = items(); list[(i + list.length) % list.length]?.focus() }

  useEffect(() => {
    if (!open) return
    const away = e => { if (!wrap.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open])

  const openAt = () => {
    setOpen(true)
    requestAnimationFrame(() => focusItem(Math.max(0, LANGUAGES.indexOf(current))))
  }
  const close = (refocus = true) => { setOpen(false); if (refocus) button.current?.focus() }
  const choose = code => {
    close()
    if (code === locale) return
    track('language', { to: code, ...(from ? { from } : {}) })
    setLocale(code)
    onPick?.(code)
  }
  const onButtonKey = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openAt() }
  }
  const onMenuKey = e => {
    const at = items().indexOf(document.activeElement)
    if (e.key === 'ArrowDown') { e.preventDefault(); focusItem(at + 1) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); focusItem(at - 1) }
    else if (e.key === 'Home') { e.preventDefault(); focusItem(0) }
    else if (e.key === 'End') { e.preventDefault(); focusItem(-1) }
    else if (e.key === 'Escape') { e.preventDefault(); close() }
    else if (e.key === 'Tab') close(false)
  }

  return (
    <div className={`lang-picker${up ? ' up' : ''} ${className}`.trim()} ref={wrap}>
      <button type="button" ref={button} aria-haspopup="menu" aria-expanded={open}
        aria-label={`${t('common.language')}: ${current.name}`} title={t('common.language')}
        onClick={() => (open ? close(false) : openAt())} onKeyDown={onButtonKey}>
        <Languages size={16} aria-hidden="true" />
        <span className="lang-picker-name" lang={current.code}>{current.name}</span>
        <ChevronDown className="lang-picker-chevron" size={14} aria-hidden="true" />
      </button>
      {open && (
        <div className="lang-picker-list" role="menu" aria-label={t('common.language')} onKeyDown={onMenuKey}>
          {LANGUAGES.map(l => (
            <button key={l.code} type="button" role="menuitemradio" aria-checked={l.code === locale} tabIndex={-1}
              lang={l.code} onClick={() => choose(l.code)}>
              {l.name}
              {l.beta && <span className="lang-picker-beta">{t('common.beta')}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
