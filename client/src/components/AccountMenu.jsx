// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The dashboard's account menu, whoever signs people in (auth/): the
// avatar, then who is signed in, the dashboard's own items, Account and
// Sign out. Account opens the provider's own dialog (Clerk's) or, with
// Better Auth, onOpenAccount (AccountModal).
//
// A menu button (aria-haspopup): arrows, Home and End move between items,
// Escape closes it and puts focus back on the avatar. Language opens the
// languages in place, each in its own name; choosing one switches at once
// and saves it to the account (onLanguage).

import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, ChevronRight, Languages, LogOut, UserCircle } from 'lucide-react'
import { useAuthActions, useSession } from '../auth'
import { LANGUAGES, useI18n } from '../i18n'
import { track } from '../utils/analytics'

export function initialsOf(user) {
  const from = (user?.name || user?.email || '?').trim()
  const words = from.split(/[\s@._-]+/).filter(Boolean)
  return ((words[0]?.[0] || '?') + (words.length > 1 ? words[1][0] : '')).toUpperCase()
}

export function Avatar({ user }) {
  const [broken, setBroken] = useState(false)
  if (user?.image && !broken) return <img src={user.image} alt="" referrerPolicy="no-referrer" onError={() => setBroken(true)} />
  return <span aria-hidden="true">{initialsOf(user)}</span>
}

// items: [{ label, icon, onClick }], shown between who is signed in and Account
export default function AccountMenu({ items = [], onOpenAccount, onLanguage }) {
  const { user } = useSession()
  const { signOut, openAccount } = useAuthActions()
  const { locale, setLocale, t } = useI18n()
  const [open, setOpen] = useState(false)
  const [languages, setLanguages] = useState(false)
  const current = LANGUAGES.find(l => l.code === locale) || LANGUAGES.find(l => l.code === 'en')
  const buttonRef = useRef(null)
  const menuRef = useRef(null)

  const entries = [
    ...items,
    { separator: true },
    { id: 'language', label: t('account.menu.language'), icon: <Languages size={14} />, keepOpen: true, onClick: () => setLanguages(v => !v) },
    { label: t('account.menu.account'), icon: <UserCircle size={14} />, onClick: () => (openAccount ? openAccount() : onOpenAccount?.()) },
    { label: t('account.menu.signOut'), icon: <LogOut size={14} />, onClick: () => signOut() },
  ]

  const buttons = () => [...(menuRef.current?.querySelectorAll('[role="menuitem"], [role="menuitemradio"]') || [])]
  const close = (refocus = true) => {
    setOpen(false)
    setLanguages(false)
    if (refocus) buttonRef.current?.focus()
  }

  // Focus the first item on opening; a click elsewhere closes the menu
  useEffect(() => {
    if (!open) return
    buttons()[0]?.focus()
    const away = e => {
      if (!menuRef.current?.contains(e.target) && !buttonRef.current?.contains(e.target)) close(false)
    }
    document.addEventListener('mousedown', away)
    return () => document.removeEventListener('mousedown', away)
  }, [open])

  const onMenuKey = e => {
    const all = buttons()
    const at = all.indexOf(document.activeElement)
    const move = to => { e.preventDefault(); all[(to + all.length) % all.length]?.focus() }
    if (e.key === 'ArrowDown') move(at + 1)
    else if (e.key === 'ArrowUp') move(at - 1)
    else if (e.key === 'Home') move(0)
    else if (e.key === 'End') move(all.length - 1)
    else if (e.key === 'Escape') { e.preventDefault(); close() }
    else if (e.key === 'Tab') close(false)
  }

  const choose = entry => {
    if (!entry.keepOpen) close(false)
    entry.onClick?.()
  }

  const pickLanguage = code => {
    close(false)
    if (code === locale) return
    track('language', { to: code, from: 'account' })
    setLocale(code)
    onLanguage?.(code)?.catch?.(() => {})
  }

  return (
    <div className="account-menu">
      <button ref={buttonRef} type="button" className="account-avatar" aria-haspopup="menu" aria-expanded={open}
        aria-label={user?.name ? t('account.menu.forName', { name: user.name }) : t('account.menu.label')}
        onClick={() => setOpen(o => !o)}
        onKeyDown={e => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); setOpen(true) } }}>
        <Avatar user={user} />
      </button>
      {open && (
        <div ref={menuRef} className="menu-dropdown" role="menu" aria-label={t('account.menu.account')} onKeyDown={onMenuKey}>
          {user && (
            <div className="account-menu-who" role="presentation">
              {user.name && <strong>{user.name}</strong>}
              {user.email}
            </div>
          )}
          <div className="menu-separator" role="separator" />
          {entries.map((entry, i) => entry.separator
            ? <div key={`sep-${i}`} className="menu-separator" role="separator" />
            : (
              <div key={entry.id || entry.label} role="none">
                <div className="menu-row" role="none">
                  <button type="button" role="menuitem" tabIndex={-1} onClick={() => choose(entry)}
                    {...(entry.id === 'language' ? { 'aria-haspopup': 'true', 'aria-expanded': languages } : {})}>
                    <span className="menu-label" style={{ gap: 10 }}>
                      <span style={{ display: 'inline-flex', width: 16, justifyContent: 'center' }}>{entry.icon}</span>
                      {entry.label}
                    </span>
                    {entry.id === 'language' && (
                      <span className="account-menu-lang" lang={current.code}>
                        {current.name}
                        {languages ? <ChevronDown size={12} aria-hidden="true" /> : <ChevronRight size={12} aria-hidden="true" />}
                      </span>
                    )}
                  </button>
                </div>
                {entry.id === 'language' && languages && (
                  <div role="group" aria-label={t('account.menu.language')} className="account-menu-langs">
                    {LANGUAGES.map(l => (
                      <div key={l.code} className="menu-row" role="none">
                        <button type="button" role="menuitemradio" aria-checked={l.code === locale} tabIndex={-1} lang={l.code} onClick={() => pickLanguage(l.code)}>
                          <span className="menu-label" style={{ gap: 10 }}>
                            <span style={{ display: 'inline-flex', width: 16, justifyContent: 'center' }}>{l.code === locale && <Check size={13} aria-hidden="true" />}</span>
                            {l.name}
                            {l.beta && <span className="lang-picker-beta">{t('common.beta')}</span>}
                          </span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
        </div>
      )}
    </div>
  )
}
