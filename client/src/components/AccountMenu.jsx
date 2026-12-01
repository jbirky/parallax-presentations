// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The dashboard's account menu, whoever signs people in (auth/): the
// avatar, then who is signed in, the dashboard's own items, Account and
// Sign out. Account opens the provider's own dialog (Clerk's) or, with
// Better Auth, onOpenAccount (AccountModal).
//
// A menu button (aria-haspopup): arrows, Home and End move between items,
// Escape closes it and puts focus back on the avatar.

import { useEffect, useRef, useState } from 'react'
import { LogOut, UserCircle } from 'lucide-react'
import { useAuthActions, useSession } from '../auth'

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
export default function AccountMenu({ items = [], onOpenAccount }) {
  const { user } = useSession()
  const { signOut, openAccount } = useAuthActions()
  const [open, setOpen] = useState(false)
  const buttonRef = useRef(null)
  const menuRef = useRef(null)

  const entries = [
    ...items,
    { separator: true },
    { label: 'Account', icon: <UserCircle size={14} />, onClick: () => (openAccount ? openAccount() : onOpenAccount?.()) },
    { label: 'Sign out', icon: <LogOut size={14} />, onClick: () => signOut() },
  ]

  const buttons = () => [...(menuRef.current?.querySelectorAll('[role="menuitem"]') || [])]
  const close = (refocus = true) => {
    setOpen(false)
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
    close(false)
    entry.onClick?.()
  }

  return (
    <div className="account-menu">
      <button ref={buttonRef} type="button" className="account-avatar" aria-haspopup="menu" aria-expanded={open}
        aria-label={user?.name ? `Account menu for ${user.name}` : 'Account menu'}
        onClick={() => setOpen(o => !o)}
        onKeyDown={e => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); setOpen(true) } }}>
        <Avatar user={user} />
      </button>
      {open && (
        <div ref={menuRef} className="menu-dropdown" role="menu" aria-label="Account" onKeyDown={onMenuKey}>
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
              <div key={entry.label} className="menu-row" role="none">
                <button type="button" role="menuitem" tabIndex={-1} onClick={() => choose(entry)}>
                  <span className="menu-label" style={{ gap: 10 }}>
                    <span style={{ display: 'inline-flex', width: 16, justifyContent: 'center' }}>{entry.icon}</span>
                    {entry.label}
                  </span>
                </button>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}
