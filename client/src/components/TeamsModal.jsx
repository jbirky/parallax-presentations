// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { useCallback, useEffect, useState } from 'react'
import { X, ArrowLeft, Copy, Link, LogOut, UserMinus, Crown, CreditCard, Plus, Send } from 'lucide-react'
import { api } from '../utils/api'
import { priceText } from '../utils/plans'
import { useI18n, useT } from '../i18n'

// A role's name (owner, admin, member, viewer) in the language showing
export const roleLabel = (t, role) => t(`teams.roles.${role}`)
// The statuses with a note (teams.status.<status>)
const STATUS_NOTES = ['past_due', 'lapsed']

export const teamJoinUrl = token => `${window.location.origin}/teams/join/${token}`

const muted = { fontSize: 12, color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }
const sectionTitle = { fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', margin: 0, textTransform: 'uppercase', letterSpacing: 0.4 }
const small = { padding: '5px 10px', fontSize: 12 }

function expiryLabel(t, locale, iso) {
  if (!iso) return t('teams.detail.neverExpires')
  return t('teams.detail.expires', { date: new Date(iso).toLocaleDateString(locale, { month: 'short', day: 'numeric' }) })
}

// Sends the browser to Stripe's page at `url`
export function goTo(url) {
  window.location.assign(url)
}

// The plan teams are bought on and its prices, from api.getPlans; null
// while loading, false when there's none for sale
function useTeamPlan() {
  const [plan, setPlan] = useState(null)
  useEffect(() => {
    api.getPlans().then(r => setPlan(r?.teamPlans?.[0] || false)).catch(() => setPlan(false))
  }, [])
  return plan
}

// The plan's prices to choose from, each per seat and for `seats`
function PriceChoice({ plan, priceId, onChange, seats }) {
  const t = useT()
  return (
    <fieldset style={{ border: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
      <legend style={{ ...muted, marginBottom: 6 }}>{t('teams.price.billed')}</legend>
      {plan.prices.map(p => (
        <label key={p.priceId} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
          <input type="radio" name="team-price" checked={priceId === p.priceId} onChange={() => onChange(p.priceId)} />
          <span>{p.amountCents == null ? priceText(p) : t(p.interval === 'year' ? 'teams.price.yearly' : 'teams.price.monthly', { price: priceText(p, { perSeat: true }) })}</span>
          {seats > 0 && p.amountCents != null && <span style={{ color: 'var(--text-muted)' }}>{t('teams.price.forSeats', { price: priceText(p, { seats }), seats })}</span>}
        </label>
      ))}
    </fieldset>
  )
}

// Buying a team: its name, its seats and how it's billed, then Stripe's checkout
function CreateTeam({ onCancel }) {
  const t = useT()
  const plan = useTeamPlan()
  const [name, setName] = useState('')
  const [seats, setSeats] = useState(null)
  const [priceId, setPriceId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const fewest = plan ? plan.minSeats || 1 : 1
  const shownSeats = seats ?? fewest
  const chosen = priceId || plan?.prices?.[0]?.priceId

  if (plan === null) return <p style={muted}>{t('teams.loading')}</p>
  if (!plan) return <p style={muted}>{t('teams.notForSale')}</p>

  async function buy(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      goTo((await api.createTeamCheckout({ name: name.trim(), seats: Number(shownSeats), priceId: chosen })).url)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={buy} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h3 style={{ margin: 0, fontSize: 16 }}>{t('teams.create.title')}</h3>
      <p style={muted}>{t('teams.create.intro', { plan: plan.name })}</p>
      <div className="form-group" style={{ margin: 0 }}>
        <label htmlFor="team-name">{t('teams.create.name')}</label>
        <input id="team-name" className="form-input" required maxLength={60} value={name} onChange={e => setName(e.target.value)} placeholder={t('teams.create.namePlaceholder')} />
      </div>
      <div className="form-group" style={{ margin: 0 }}>
        <label htmlFor="team-seats">{t('teams.create.seats', { count: fewest })}</label>
        <input id="team-seats" className="form-input" type="number" min={fewest} max={1000} required value={shownSeats}
          onChange={e => setSeats(e.target.value)} style={{ width: 120 }} />
      </div>
      <PriceChoice plan={plan} priceId={chosen} onChange={setPriceId} seats={Number(shownSeats)} />
      {error && <p role="alert" style={{ ...muted, color: 'var(--danger)' }}>{error}</p>}
      <div className="modal-footer" style={{ marginTop: 0 }}>
        {onCancel && <button type="button" className="btn btn-secondary" onClick={onCancel}>{t('teams.cancel')}</button>}
        <button type="submit" className="btn btn-primary" disabled={busy || !name.trim() || Number(shownSeats) < fewest}>
          <CreditCard size={14} /> {busy ? t('teams.create.opening') : t('teams.continueToPayment')}
        </button>
      </div>
    </form>
  )
}

// A team's billing, for its owner: its seats and Stripe's billing page, or
// paying for a team an admin of the site made
function TeamBilling({ team, onChanged }) {
  const t = useT()
  const [seats, setSeats] = useState(team.seats)
  const [paying, setPaying] = useState(false)
  const [priceId, setPriceId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const plan = useTeamPlan()

  const act = async fn => {
    setBusy(true)
    setError('')
    try { await fn() } catch (err) { setError(err.message) }
    setBusy(false)
  }
  const portal = () => act(async () => goTo((await api.teamBillingPortal(team.id)).url))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <h4 style={sectionTitle}>{t('teams.billing.title')}</h4>
      {team.subscribed ? (
        <>
          <form style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }} onSubmit={e => {
            e.preventDefault()
            act(async () => { await api.setTeamSeats(team.id, Number(seats)); await onChanged() })
          }}>
            <label htmlFor="team-paid-seats" style={{ fontSize: 13 }}>{t('teams.billing.seatsPaid')}</label>
            <input id="team-paid-seats" className="form-input" type="number" min={Math.max(team.minSeats || 1, team.seatsUsed)} max={1000}
              value={seats} onChange={e => setSeats(e.target.value)} style={{ width: 90, fontSize: 13, padding: '5px 8px' }} />
            {Number(seats) !== team.seats && <button className="btn btn-primary" type="submit" disabled={busy} style={small}>{t('teams.billing.changeSeats')}</button>}
            <button className="btn btn-secondary" type="button" disabled={busy} onClick={portal} style={small}><CreditCard size={13} /> {t('teams.billing.manage')}</button>
          </form>
          <p style={muted}>
            {Number(seats) !== team.seats
              ? t('teams.billing.difference')
              : t('teams.billing.portalNote')}
          </p>
          {team.status === 'past_due' && (
            <button className="btn btn-primary" type="button" disabled={busy} onClick={portal} style={{ alignSelf: 'flex-start', ...small }}>{t('teams.billing.updatePayment')}</button>
          )}
        </>
      ) : paying ? (
        plan === null ? <p style={muted}>{t('teams.loading')}</p> : !plan ? <p style={muted}>{t('teams.notForSale')}</p> : (
          <form style={{ display: 'flex', flexDirection: 'column', gap: 10 }} onSubmit={e => {
            e.preventDefault()
            act(async () => goTo((await api.teamBillingCheckout(team.id, { priceId: priceId || plan.prices[0].priceId, seats: Number(seats) })).url))
          }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <label htmlFor="team-buy-seats" style={{ fontSize: 13 }}>{t('teams.billing.seats')}</label>
              <input id="team-buy-seats" className="form-input" type="number" min={Math.max(plan.minSeats || 1, team.seatsUsed)} max={1000}
                value={seats} onChange={e => setSeats(e.target.value)} style={{ width: 90, fontSize: 13, padding: '5px 8px' }} />
            </div>
            <PriceChoice plan={plan} priceId={priceId || plan.prices[0].priceId} onChange={setPriceId} seats={Number(seats)} />
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-primary" type="submit" disabled={busy} style={small}><CreditCard size={13} /> {t('teams.continueToPayment')}</button>
              <button className="btn btn-ghost" type="button" onClick={() => setPaying(false)} style={small}>{t('teams.cancel')}</button>
            </div>
          </form>
        )
      ) : (
        <>
          <p style={muted}>{team.status === 'lapsed' ? t('teams.billing.lapsed') : t('teams.billing.notStripe')}</p>
          <button className="btn btn-secondary" type="button" onClick={() => setPaying(true)} style={{ alignSelf: 'flex-start', ...small }}><CreditCard size={13} /> {t('teams.billing.pay')}</button>
        </>
      )}
      {error && <p role="alert" style={{ ...muted, color: 'var(--danger)' }}>{error}</p>}
    </div>
  )
}

function Avatar({ person }) {
  const name = person.name || person.email || '?'
  return person.avatarUrl
    ? <img src={person.avatarUrl} alt="" width={28} height={28} style={{ borderRadius: '50%', flexShrink: 0 }} />
    : <span aria-hidden style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--bg-secondary)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, flexShrink: 0 }}>{name[0].toUpperCase()}</span>
}

// Makes an invite link; shows its address once, since only its hash is kept.
// Where the server sends email (`emails`), a link for an email address is
// emailed there, and this says whether it went.
function NewInvite({ teamId, onMade, emails = false }) {
  const t = useT()
  const [role, setRole] = useState('member')
  const [email, setEmail] = useState('')
  const [days, setDays] = useState('30')
  const [made, setMade] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  async function make(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const to = email.trim()
      const { token, emailed, emailError } = await api.createTeamInvite(teamId, { role, email: to || null, days: days === 'never' ? null : Number(days) })
      setMade({ url: teamJoinUrl(token), to, emailed: !!emailed, emailError: emailError || '' })
      setEmail('')
      onMade()
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  const copy = () => {
    navigator.clipboard.writeText(made.url).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <form onSubmit={make} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <select className="form-select" value={role} onChange={e => setRole(e.target.value)} aria-label={t('teams.invite.role')} style={{ width: 'auto', fontSize: 13, padding: '6px 10px' }}>
          {['member', 'admin', 'viewer'].map(r => <option key={r} value={r}>{t('teams.invite.roleOption', { role: roleLabel(t, r), hint: t(`teams.roleHints.${r}`) })}</option>)}
        </select>
        <select className="form-select" value={days} onChange={e => setDays(e.target.value)} aria-label={t('teams.invite.lasts')} style={{ width: 'auto', fontSize: 13, padding: '6px 10px' }}>
          {[7, 30, 90].map(n => <option key={n} value={String(n)}>{t('teams.invite.days', { count: n })}</option>)}
          <option value="never">{t('teams.invite.never')}</option>
        </select>
        <input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)}
          placeholder={emails ? t('teams.invite.emailPlaceholder') : t('teams.invite.onlyEmailPlaceholder')}
          aria-label={emails ? t('teams.invite.emailLabel') : t('teams.invite.onlyEmailLabel')} style={{ flex: '1 1 180px', fontSize: 13, padding: '6px 10px' }} />
        <button className="btn btn-primary" type="submit" disabled={busy} style={small}>
          {emails && email.trim() ? <><Send size={13} /> {t('teams.invite.send')}</> : <><Link size={13} /> {t('teams.invite.make')}</>}
        </button>
      </form>
      {made && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <input readOnly className="form-input" value={made.url} onFocus={e => e.target.select()} aria-label={t('teams.invite.newLink')} style={{ fontSize: 13, padding: '6px 10px' }} />
            <button className="btn btn-secondary" onClick={copy} style={{ ...small, flexShrink: 0 }}><Copy size={13} /> {copied ? t('teams.invite.copied') : t('teams.invite.copy')}</button>
          </div>
          <p role="status" style={muted}>
            {made.emailed ? t('teams.invite.emailed', { email: made.to })
              : made.to ? `${made.emailError ? t('teams.invite.notEmailed', { error: made.emailError }) : ''}${t('teams.invite.copyFor', { email: made.to })}`
                : t('teams.invite.copyNow')}
          </p>
        </div>
      )}
      {error && <p role="alert" style={{ ...muted, color: 'var(--danger)' }}>{error}</p>}
    </div>
  )
}

// One team: its members, and for owners and admins, roles, removals and
// invite links
function TeamDetail({ teamId, onBack, onLeft, onRenamed }) {
  const { t, locale } = useI18n()
  const [team, setTeam] = useState(null)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const got = await api.getTeam(teamId)
      setTeam(got)
      setName(got.name)
    } catch (err) {
      setError(err.message)
    }
  }, [teamId])
  useEffect(() => { load() }, [load])

  const act = async fn => {
    setBusy(true)
    setError('')
    try { await fn() } catch (err) { setError(err.message) }
    setBusy(false)
  }

  if (!team) {
    return error ? <p role="alert" style={{ ...muted, color: 'var(--danger)' }}>{error}</p> : <p style={muted}>{t('teams.loading')}</p>
  }

  const manager = team.role === 'owner' || team.role === 'admin'
  const nameOf = p => p.name || p.email

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {onBack && (
        <button className="btn btn-ghost" onClick={onBack} style={{ ...small, alignSelf: 'flex-start' }}><ArrowLeft size={13} /> {t('teams.detail.allTeams')}</button>
      )}
      {manager ? (
        <form style={{ display: 'flex', gap: 8 }} onSubmit={e => {
          e.preventDefault()
          act(async () => { const r = await api.renameTeam(teamId, name); setTeam(prev => ({ ...prev, name: r.name })); onRenamed() })
        }}>
          <input className="form-input" value={name} onChange={e => setName(e.target.value)} aria-label={t('teams.detail.teamName')} maxLength={60} style={{ fontSize: 15, fontWeight: 600 }} />
          {name.trim() !== team.name && <button className="btn btn-secondary" type="submit" disabled={busy || !name.trim()} style={small}>{t('teams.detail.rename')}</button>}
        </form>
      ) : (
        <h3 style={{ margin: 0, fontSize: 16 }}>{team.name}</h3>
      )}
      <p style={muted}>
        {t('teams.detail.seatsUsed', { used: team.seatsUsed, seats: team.seats })} {t(`teams.detail.youAre.${team.role}`)}
        {' '}{t('teams.detail.seatRule')}
      </p>
      {STATUS_NOTES.includes(team.status) && <p role="status" style={{ ...muted, color: 'var(--text-primary)' }}>{t(`teams.status.${team.status}`)}</p>}
      {team.role === 'owner' && team.billing && (
        <TeamBilling key={`${team.seats}-${team.subscribed}-${team.status}`} team={team} onChanged={load} />
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <h4 style={sectionTitle}>{t('teams.detail.members')}</h4>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {team.members.map(p => {
            const you = p.id === team.you
            const canChange = manager && p.role !== 'owner' && !you
            return (
              <li key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0' }}>
                <Avatar person={p} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{you ? t('teams.detail.you', { name: nameOf(p) }) : nameOf(p)}</div>
                  {p.email && p.email !== p.name && <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.email}</div>}
                </div>
                {canChange ? (
                  <select className="form-select" value={p.role} disabled={busy} aria-label={t('teams.detail.roleOf', { name: nameOf(p) })}
                    style={{ width: 'auto', fontSize: 12, padding: '4px 8px' }}
                    onChange={e => { const role = e.target.value; act(async () => { await api.setTeamRole(teamId, p.id, role); await load() }) }}>
                    {['admin', 'member', 'viewer'].map(r => <option key={r} value={r}>{roleLabel(t, r)}</option>)}
                  </select>
                ) : (
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{roleLabel(t, p.role)}</span>
                )}
                {team.role === 'owner' && p.role === 'admin' && (
                  <button className="btn btn-ghost" disabled={busy} title={t('teams.detail.handTo', { name: nameOf(p) })} aria-label={t('teams.detail.handTo', { name: nameOf(p) })} style={{ padding: 4 }}
                    onClick={() => {
                      if (!confirm(t('teams.detail.handConfirm', { team: team.name, name: nameOf(p) }))) return
                      act(async () => { await api.transferTeam(teamId, p.id); await load() })
                    }}>
                    <Crown size={14} />
                  </button>
                )}
                {canChange && (
                  <button className="btn btn-ghost" disabled={busy} title={t('teams.detail.remove', { name: nameOf(p) })} aria-label={t('teams.detail.remove', { name: nameOf(p) })} style={{ padding: 4, color: 'var(--danger)' }}
                    onClick={() => {
                      if (!confirm(t('teams.detail.removeConfirm', { name: nameOf(p), team: team.name }))) return
                      act(async () => { await api.removeTeamMember(teamId, p.id); await load() })
                    }}>
                    <UserMinus size={14} />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </div>

      {manager && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h4 style={sectionTitle}>{t('teams.detail.invites')}</h4>
          <p style={muted}>{team.inviteEmails ? t('teams.detail.invitesEmail') : t('teams.detail.invitesNoEmail')}</p>
          <NewInvite teamId={teamId} onMade={load} emails={!!team.inviteEmails} />
          {team.invites.length > 0 && (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {team.invites.map(i => (
                <li key={i.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '5px 0', fontSize: 12 }}>
                  <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {t('teams.detail.link', { role: roleLabel(t, i.role), hint: i.hint })} · {i.email ? t('teams.detail.onlyEmail', { email: i.email }) : t('teams.detail.anyone')} · {expiryLabel(t, locale, i.expiresAt)}
                  </span>
                  <button className="btn btn-ghost" disabled={busy} style={{ ...small, color: 'var(--danger)' }}
                    onClick={() => act(async () => { await api.revokeTeamInvite(teamId, i.id); await load() })}>
                    {t('teams.detail.revoke')}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {team.role !== 'owner' && (
        <button className="btn btn-danger" disabled={busy} style={{ justifyContent: 'center' }}
          onClick={() => {
            if (!confirm(t('teams.detail.leaveConfirm', { team: team.name }))) return
            act(async () => { await api.removeTeamMember(teamId, team.you); onLeft() })
          }}>
          <LogOut size={14} /> {t('teams.detail.leave')}
        </button>
      )}
      {error && <p role="alert" style={{ ...muted, color: 'var(--danger)' }}>{error}</p>}
    </div>
  )
}

// The teams the signed-in person is in, from the dashboard. `teams` is what
// api.listTeams returned; onChange is called after anything that changes
// that list. Opens straight onto `initialTeamId`, or the only team.
// billing: teams can be bought here, so the list offers to create one
export default function TeamsModal({ teams, initialTeamId = null, billing = false, onChange, onClose }) {
  const t = useT()
  const [open, setOpen] = useState(initialTeamId || (teams.length === 1 ? teams[0].id : null))
  const [creating, setCreating] = useState(billing && !teams.length)
  const shown = open && teams.some(team => team.id === open) ? open : null

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" role="dialog" aria-labelledby="teams-title" style={{ width: 520, maxWidth: '92vw', maxHeight: '88vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 id="teams-title" style={{ margin: 0 }}>{t('teams.title')}</h2>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 4 }} aria-label={t('teams.close')}><X size={16} /></button>
        </div>
        {creating ? (
          <CreateTeam onCancel={teams.length ? () => setCreating(false) : null} />
        ) : shown ? (
          <TeamDetail key={shown} teamId={shown}
            onBack={teams.length > 1 || billing ? () => setOpen(null) : null}
            onRenamed={onChange}
            onLeft={() => { setOpen(null); onChange() }} />
        ) : (
          <>
            {teams.length ? (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {teams.map(team => (
                  <li key={team.id}>
                    <button className="btn btn-secondary" onClick={() => setOpen(team.id)} style={{ width: '100%', justifyContent: 'space-between', padding: '10px 12px' }}>
                      <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{team.name}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>{roleLabel(t, team.role)} · {t('teams.list.people', { count: team.memberCount })}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={muted}>{t('teams.list.none')}</p>
            )}
            {billing && (
              <button className="btn btn-primary" onClick={() => setCreating(true)} style={{ alignSelf: 'flex-start' }}>
                <Plus size={14} /> {t('teams.create.button')}

              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
