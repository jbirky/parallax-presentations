// /admin › Plans › Promotions (server/services/promotions.js): plans given
// for a set time, invite rewards, and Stripe promotion codes
import { useState, useEffect } from 'react'
import { api } from '../utils/api'
import * as ui from './adminStyles'

const field = { ...ui.input, minWidth: 0, boxSizing: 'border-box' }
const small = { padding: '5px 12px', fontSize: 12 }
const day = at => (at ? new Date(at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—')
const PRESETS = [[30, '1 month'], [90, '3 months'], [180, '6 months'], [365, '1 year']]

// "50% off for 3 months", "$5.00 off once"
export function discountText(c) {
  if (!c) return '—'
  const off = c.percentOff != null ? `${c.percentOff}% off` : `$${(c.amountOffCents / 100).toFixed(2)} off`
  if (c.duration === 'forever') return `${off}, every payment`
  if (c.duration === 'repeating') return `${off} for ${c.durationMonths} month${c.durationMonths === 1 ? '' : 's'}`
  return `${off} once`
}

function Table({ head, children, minWidth = 560 }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth }}>
        <thead><tr>{head.map(h => <th key={h} style={ui.th}>{h}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

function GrantForm({ plans, maxDays, onDone }) {
  const [email, setEmail] = useState('')
  const [plan, setPlan] = useState(plans.includes('pro') ? 'pro' : plans[0] || '')
  const [days, setDays] = useState(30)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const submit = async e => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.grantPlan({ email, plan, days: Number(days), note })
      setEmail('')
      setNote('')
      await onDone()
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  return (
    <form onSubmit={submit} aria-label="Give a plan for a set time" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', margin: '0 0 10px' }}>
      <input style={{ ...field, flex: '2 1 200px' }} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="their@email.edu" aria-label="Account email" required />
      <select style={{ ...field, flex: '0 1 auto' }} value={plan} onChange={e => setPlan(e.target.value)} aria-label="Plan">
        {plans.map(p => <option key={p} value={p}>{p}</option>)}
      </select>
      <select style={{ ...field, flex: '0 1 auto' }} value={PRESETS.some(([d]) => d === Number(days)) ? days : 'custom'}
        onChange={e => setDays(e.target.value === 'custom' ? 14 : Number(e.target.value))} aria-label="For how long">
        {PRESETS.map(([d, label]) => <option key={d} value={d}>{label}</option>)}
        <option value="custom">Days…</option>
      </select>
      {!PRESETS.some(([d]) => d === Number(days)) && (
        <input style={{ ...field, width: 70 }} type="number" min={1} max={maxDays} value={days} onChange={e => setDays(e.target.value)} aria-label="Days" />
      )}
      <input style={{ ...field, flex: '2 1 180px' }} value={note} onChange={e => setNote(e.target.value)} placeholder="Why (optional): workshop, beta tester…" aria-label="Note" maxLength={200} />
      <button className="btn btn-secondary" type="submit" disabled={busy} style={small}>Give</button>
      {error && <p role="alert" style={{ ...ui.error, fontSize: 12, margin: 0, flexBasis: '100%' }}>{error}</p>}
    </form>
  )
}

function CodeForm({ onDone }) {
  const [code, setCode] = useState('')
  const [kind, setKind] = useState('percent')
  const [amount, setAmount] = useState('')
  const [duration, setDuration] = useState('once')
  const [months, setMonths] = useState(3)
  const [uses, setUses] = useState('')
  const [expires, setExpires] = useState('')
  const [firstTime, setFirstTime] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const submit = async e => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.createPromotionCode({
        code,
        ...(kind === 'percent' ? { percentOff: Number(amount) } : { amountOffCents: Math.round(Number(amount) * 100) }),
        duration, durationMonths: duration === 'repeating' ? Number(months) : undefined,
        maxRedemptions: uses ? Number(uses) : undefined,
        expiresAt: expires ? new Date(`${expires}T23:59:59`).toISOString() : undefined,
        firstTimeOnly: firstTime,
      })
      setCode('')
      setAmount('')
      setUses('')
      setExpires('')
      await onDone()
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  return (
    <form onSubmit={submit} aria-label="Make a promotion code" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', margin: '0 0 10px' }}>
      <input style={{ ...field, flex: '1 1 130px', textTransform: 'uppercase' }} value={code} onChange={e => setCode(e.target.value)} placeholder="LAUNCH50" aria-label="Code" required pattern="[A-Za-z0-9\-]{3,40}" />
      <input style={{ ...field, width: 80 }} type="number" min={0.01} step="any" max={kind === 'percent' ? 100 : undefined} value={amount} onChange={e => setAmount(e.target.value)} placeholder={kind === 'percent' ? '50' : '5.00'} aria-label="Amount off" required />
      <select style={field} value={kind} onChange={e => setKind(e.target.value)} aria-label="Percent or dollars">
        <option value="percent">% off</option>
        <option value="amount">$ off</option>
      </select>
      <select style={field} value={duration} onChange={e => setDuration(e.target.value)} aria-label="How long">
        <option value="once">once</option>
        <option value="repeating">for months…</option>
        <option value="forever">forever</option>
      </select>
      {duration === 'repeating' && (
        <input style={{ ...field, width: 60 }} type="number" min={1} max={36} value={months} onChange={e => setMonths(e.target.value)} aria-label="Months" />
      )}
      <input style={{ ...field, width: 90 }} type="number" min={1} value={uses} onChange={e => setUses(e.target.value)} placeholder="Uses (any)" aria-label="Most uses" />
      <input style={field} type="date" value={expires} onChange={e => setExpires(e.target.value)} aria-label="Last day" title="Last day it works (optional)" />
      <label style={{ fontSize: 12, display: 'inline-flex', gap: 4, alignItems: 'center' }}>
        <input type="checkbox" checked={firstTime} onChange={e => setFirstTime(e.target.checked)} /> First payment only
      </label>
      <button className="btn btn-secondary" type="submit" disabled={busy} style={small}>Make code</button>
      {error && <p role="alert" style={{ ...ui.error, fontSize: 12, margin: 0, flexBasis: '100%' }}>{error}</p>}
    </form>
  )
}

export default function AdminPromotions() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const load = () => api.getPromotions().then(d => { setData(d); setError('') }, err => setError(err.message))
  useEffect(() => { load() }, [])
  const end = async row => {
    if (!confirm(`End ${row.email}’s ${row.plan} now? They go back to Free.`)) return
    try { await api.endGrant(row.userId); await load() } catch (err) { setError(err.message) }
  }
  const toggle = async c => {
    if (c.active && !confirm(`Turn off ${c.code}? Nobody can use it after this.`)) return
    try { await api.setPromotionCodeActive(c.id, !c.active); await load() } catch (err) { setError(err.message) }
  }

  return (
    <div className="admin-promotions">
      <h3 style={{ ...ui.h3, margin: '26px 0 4px' }}>Promotions</h3>
      {error && <p role="alert" style={{ ...ui.error, fontSize: 12 }}>{error}</p>}
      {!data ? (!error && <p style={ui.sub}>Loading…</p>) : (<>
        <h4 style={{ fontSize: 13, margin: '14px 0 4px' }}>Plans for a set time</h4>
        <p style={ui.sub}>
          Give an account a plan for a while; it goes back to Free at the end (its presentations past Free’s limit become read-only, nothing is deleted).
          This replaces whatever it had, but not a Stripe subscription. Invite rewards show here too.
        </p>
        <GrantForm plans={data.plans} maxDays={data.maxGrantDays} onDone={load} />
        {data.temporary.length === 0 ? <p style={ui.sub}>Nobody is on a plan for a set time.</p> : (
          <Table head={['Account', 'Plan', 'Until', 'Why', '']}>
            {data.temporary.map(r => (
              <tr key={r.userId}>
                <td style={ui.td}>{r.name ? <>{r.name}<br /><span style={{ color: 'var(--text-muted)' }}>{r.email}</span></> : r.email}</td>
                <td style={ui.td}><span style={ui.chip}>{r.plan}</span></td>
                <td style={ui.td}>{day(r.until)}</td>
                <td style={{ ...ui.td, color: 'var(--text-secondary)' }}>
                  {[r.note, r.grantedBy && `by ${r.grantedBy}`, r.rewards > 0 && `${r.rewards} invite reward${r.rewards === 1 ? '' : 's'}`].filter(Boolean).join(' · ') || '—'}
                </td>
                <td style={{ ...ui.td, textAlign: 'right' }}>
                  <button className="btn btn-secondary" style={small} onClick={() => end(r)}>End now</button>
                </td>
              </tr>
            ))}
          </Table>
        )}

        <h4 style={{ fontSize: 13, margin: '22px 0 4px' }}>Invite rewards</h4>
        <p style={ui.sub}>
          {data.rewardDays > 0
            ? `A newcomer who joins through an invite link gets ${data.rewardDays} days of Pro, and so does its owner (PARALLAX_INVITE_REWARD_DAYS).`
            : 'Switched off (PARALLAX_INVITE_REWARD_DAYS=0).'}
          {' '}{data.totals.rewards} so far, from {data.totals.inviters} inviter{data.totals.inviters === 1 ? '' : 's'}; {data.totals.applied} applied
          (the rest went to accounts that already had a paid or permanent plan).
        </p>
        {data.rewards.length > 0 && (
          <Table head={['When', 'Inviter', 'Newcomer', 'Presentation', 'Inviter’s Pro until', 'Newcomer’s Pro until']} minWidth={720}>
            {data.rewards.map(r => (
              <tr key={`${r.invitee}-${r.createdAt}`}>
                <td style={ui.td}>{day(r.createdAt)}</td>
                <td style={ui.td}>{r.inviter}</td>
                <td style={ui.td}>{r.invitee}</td>
                <td style={ui.td}>{r.deck || '—'}</td>
                <td style={ui.td}>{r.grantedUntil ? day(r.grantedUntil) : <span style={{ color: 'var(--text-muted)' }}>not applied</span>}</td>
                <td style={ui.td}>{r.inviteeUntil ? day(r.inviteeUntil) : <span style={{ color: 'var(--text-muted)' }}>not applied</span>}</td>
              </tr>
            ))}
          </Table>
        )}

        {data.email && (<>
          <h4 style={{ fontSize: 13, margin: '22px 0 4px' }}>News email</h4>
          <p style={ui.sub} data-testid="news-email">
            {data.email.optedIn} {data.email.optedIn === 1 ? 'person has' : 'people have'} said yes to news and offers by email.{' '}
            {data.email.sync
              ? `Their choices are copied to Resend’s contacts${data.email.segment ? ' (RESEND_SEGMENT_ID)' : ''}${data.email.pending ? `; ${data.email.pending} waiting to go` : ''}. Write and send campaigns as Broadcasts in Resend, with {{{RESEND_UNSUBSCRIBE_URL}}} in each.`
              : `Copying to Resend is off (PARALLAX_MARKETING_SYNC=on and RESEND_API_KEY turn it on)${data.email.pending ? `; ${data.email.pending} choice${data.email.pending === 1 ? '' : 's'} will go then` : ''}.`}
            {' '}{data.email.webhook ? 'Unsubscribes and spam complaints come back through the webhook.' : 'Set RESEND_WEBHOOK_SECRET so unsubscribes in Resend come back here.'}
          </p>
        </>)}

        <h4 style={{ fontSize: 13, margin: '22px 0 4px' }}>Promotion codes</h4>
        {!data.billing ? (
          <p style={ui.sub}>Billing is switched off (PARALLAX_BILLING), so there’s no checkout to type a code at. Codes are made here once it’s on.</p>
        ) : (<>
          <p style={ui.sub}>
            Each code is a Stripe coupon and one code for it, typed on the checkout page for Pro or Team.
            A checkout with the education price can’t take a code too.
          </p>
          <CodeForm onDone={load} />
          {data.codesError && <p role="alert" style={{ ...ui.error, fontSize: 12 }}>Stripe: {data.codesError}</p>}
          {data.codes?.length === 0 && <p style={ui.sub}>No promotion codes yet.</p>}
          {data.codes?.length > 0 && (
            <Table head={['Code', 'Discount', 'Used', 'Ends', '']} minWidth={600}>
              {data.codes.map(c => (
                <tr key={c.id} style={c.active ? undefined : { opacity: 0.55 }}>
                  <td style={{ ...ui.td, fontFamily: 'var(--font-mono, monospace)' }}>{c.code}</td>
                  <td style={ui.td}>{discountText(c.coupon)}{c.firstTimeOnly && <span style={{ color: 'var(--text-muted)' }}> · first payment only</span>}</td>
                  <td style={ui.td}>{c.timesRedeemed}{c.maxRedemptions ? ` / ${c.maxRedemptions}` : ''}</td>
                  <td style={ui.td}>{c.expiresAt ? day(c.expiresAt) : '—'}</td>
                  <td style={{ ...ui.td, textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={small} onClick={() => toggle(c)}>{c.active ? 'Turn off' : 'Turn on'}</button>
                  </td>
                </tr>
              ))}
            </Table>
          )}
        </>)}
      </>)}
    </div>
  )
}
