// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { useState } from 'react'
import { X, Link, Copy, RefreshCw, LogOut, UserMinus } from 'lucide-react'
import { api } from '../utils/api'
import { useT } from '../i18n'

const muted = { fontSize: 12, color: '#a0a0b0', margin: 0, lineHeight: 1.5 }
const inputStyle = { flex: 1, minWidth: 0, padding: '8px 12px', borderRadius: 6, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 13, boxSizing: 'border-box' }

export const inviteUrl = token => `${window.location.origin}/invite/${token}`

// Who edits the presentation. The owner turns the invite link on or off, makes
// a new one, and removes editors; an editor can leave. `access` is what
// api.getCollaborators returned; onChange gets it back after a change.
export default function EditorsModal({ presentationId, access, onChange, onClose, onLeft }) {
  const t = useT()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const owner = access.role === 'owner'
  const ownerPerson = access.people.find(p => p.role === 'owner')
  // Someone reaching it through a team, rather than its invite link: they
  // leave the team, not the presentation
  const throughTeam = !!access.teamRole
  const nameOf = p => p.name || p.email

  const act = async (fn) => {
    setBusy(true)
    setError('')
    try { await fn() } catch (err) { setError(err.message) }
    setBusy(false)
  }
  const refresh = async () => onChange(await api.getCollaborators(presentationId))
  const copy = () => {
    navigator.clipboard.writeText(inviteUrl(access.inviteToken)).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div role="dialog" aria-labelledby="editors-title" style={{ background: '#1e1e2e', borderRadius: 12, padding: 24, width: 440, maxWidth: '90vw', boxShadow: '0 8px 32px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 id="editors-title" style={{ margin: 0, fontSize: 16, color: '#e0e0e0' }}>{t('dialogs.editors.title')}</h3>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 4 }} aria-label={t('common.close')}><X size={16} /></button>
        </div>

        {owner ? (
          <>
            <p style={muted}>{t(access.teamId ? 'dialogs.editors.ownerTeam' : 'dialogs.editors.ownerSolo')}</p>
            {access.inviteRewardDays > 0 && (
              <p style={{ ...muted, color: '#c4b5fd' }} data-testid="invite-reward">
                {access.inviteRewardDays === 30 ? t('dialogs.editors.rewardMonth') : t('dialogs.editors.rewardDays', { count: access.inviteRewardDays })}
              </p>
            )}
            {access.inviteToken ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input readOnly value={inviteUrl(access.inviteToken)} style={inputStyle} onFocus={e => e.target.select()} aria-label={t('dialogs.editors.inviteLink')} />
                  <button className="btn btn-secondary" onClick={copy} style={{ flexShrink: 0 }}>
                    <Copy size={13} /> {copied ? t('common.copied') : t('common.copy')}
                  </button>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary" disabled={busy} title={t('dialogs.editors.newLinkTitle')}
                    onClick={() => act(async () => { await api.turnOnInvite(presentationId); await refresh() })}>
                    <RefreshCw size={13} /> {t('dialogs.editors.newLink')}
                  </button>
                  <button className="btn btn-secondary" disabled={busy}
                    onClick={() => act(async () => { await api.turnOffInvite(presentationId); await refresh() })}>
                    {t('dialogs.editors.turnOff')}
                  </button>
                </div>
                <p style={muted}>{t('dialogs.editors.stay')}</p>
              </div>
            ) : (
              <button className="btn btn-primary" disabled={busy} style={{ justifyContent: 'center' }}
                onClick={() => act(async () => { await api.turnOnInvite(presentationId); await refresh() })}>
                <Link size={14} /> {t('dialogs.editors.turnOn')}
              </button>
            )}
          </>
        ) : access.role === 'viewer' ? (
          <p style={muted}>{t('dialogs.editors.viewer')}</p>
        ) : throughTeam ? (
          <p style={muted}>{ownerPerson ? t('dialogs.editors.teamMemberBy', { name: nameOf(ownerPerson) }) : t('dialogs.editors.teamMember')}</p>
        ) : (
          <p style={muted}>{ownerPerson ? t('dialogs.editors.editorBy', { name: nameOf(ownerPerson) }) : t('dialogs.editors.editor')}</p>
        )}

        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {access.people.map(p => (
            <li key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0' }}>
              {p.avatarUrl
                ? <img src={p.avatarUrl} alt="" width={28} height={28} style={{ borderRadius: '50%', flexShrink: 0 }} />
                : <span aria-hidden style={{ width: 28, height: 28, borderRadius: '50%', background: '#3a3a52', color: '#e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, flexShrink: 0 }}>{(nameOf(p) || '?')[0].toUpperCase()}</span>}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, color: '#e0e0e0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.id === access.you ? t('dialogs.editors.you', { name: nameOf(p) }) : nameOf(p)}
                </div>
                {p.name && <div style={{ fontSize: 11, color: '#a0a0b0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.email}</div>}
              </div>
              <span style={{ fontSize: 11, color: '#a0a0b0' }}>{p.role === 'owner' ? t('dialogs.editors.owner') : t('dialogs.editors.editorRole')}</span>
              {owner && p.role !== 'owner' && (
                <button className="btn btn-ghost" disabled={busy} title={t('dialogs.editors.remove', { name: nameOf(p) })} aria-label={t('dialogs.editors.remove', { name: nameOf(p) })} style={{ padding: 4, color: 'var(--danger)' }}
                  onClick={() => {
                    if (!confirm(t('dialogs.editors.removeConfirm', { name: nameOf(p) }))) return
                    act(async () => { await api.removeCollaborator(presentationId, p.id); await refresh() })
                  }}>
                  <UserMinus size={14} />
                </button>
              )}
            </li>
          ))}
        </ul>
        {owner && access.people.length === 1 && <p style={muted}>{t('dialogs.editors.noOneElse')}</p>}
        {/* Its plan allows no more editors: the invite link takes no one new */}
        {owner && Number.isInteger(access.collaborators?.limit) && access.people.filter(p => p.role !== 'owner').length >= access.collaborators.limit && (
          <p className="editors-full" style={{ ...muted, color: 'var(--text-secondary)' }}>{t('dialogs.editors.full', { count: access.collaborators.limit, plan: access.collaborators.plan })}</p>
        )}

        {!owner && !throughTeam && (
          <button className="btn btn-danger" disabled={busy} style={{ justifyContent: 'center' }}
            onClick={() => {
              if (!confirm(t('dialogs.editors.leaveConfirm'))) return
              act(async () => { await api.removeCollaborator(presentationId, access.you); onLeft() })
            }}>
            <LogOut size={14} /> {t('dialogs.editors.leave')}
          </button>
        )}
        {error && <p role="alert" style={{ ...muted, color: '#f87171' }}>{error}</p>}
      </div>
    </div>
  )
}
