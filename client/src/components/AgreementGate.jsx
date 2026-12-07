// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Before anything else on the hosted site, a signed-in account agrees to the
// terms of service and privacy policy (server/services/agreements.js): the
// first time, and again after a document changes in a way they must agree to.
// Until then the page under it isn't drawn at all, so an invite isn't
// accepted, a template isn't copied and an AI app isn't let in first. If the
// check itself fails (the network, the server), the app goes on rather than
// lock anyone out; it asks again on the next load.

import { useEffect, useState } from 'react'
import { api } from '../utils/api'
import { useAuthActions } from '../auth'
import { useI18n } from '../i18n'

export default function AgreementGate({ children }) {
  const [pending, setPending] = useState(null)

  useEffect(() => {
    let live = true
    api.getAgreements().then(r => { if (live) setPending(r.pending || []) }, () => { if (live) setPending([]) })
    return () => { live = false }
  }, [])

  if (pending === null) return null
  if (!pending.length) return children
  return <AgreementDialog pending={pending} onDone={setPending} />
}

// pending: [{ id, title, path, version, updated }]; onDone(stillPending)
export function AgreementDialog({ pending, onDone }) {
  const { t, locale } = useI18n()
  const { signOut } = useAuthActions()
  const [agreed, setAgreed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const updated = pending.some(d => d.updated)
  // A document's name in the reader's language, or the server's English
  const nameOf = d => {
    const words = t(`account.agreements.docs.${d.id}`)
    return words === `account.agreements.docs.${d.id}` ? d.title : words
  }
  const dateOf = version => {
    const [y, m, day] = version.split('-').map(Number)
    try { return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }) }
    catch { return version }
  }

  const agree = async e => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const r = await api.acceptAgreements(Object.fromEntries(pending.map(d => [d.id, d.version])))
      onDone(r.pending || [])
    } catch (err) {
      if (err.code === 'agreement_changed') {
        // Ask again, with the new versions
        setError(t('account.agreements.changed'))
        setAgreed(false)
        api.getAgreements().then(r => onDone(r.pending || []), () => {})
      } else {
        setError(err.message)
      }
      setBusy(false)
    }
  }

  const download = async () => {
    try {
      const { url } = await api.startAccountExport()
      window.location.href = url
    } catch (err) { setError(err.message) }
  }

  return (
    <div className="agreement-page">
      <form className="modal agreement-dialog" role="dialog" aria-modal="true" aria-labelledby="agreement-title" onSubmit={agree}>
        <h2 id="agreement-title">{updated ? t('account.agreements.titleUpdated') : t('account.agreements.titleNew')}</h2>
        <p className="agreement-intro">{updated ? t('account.agreements.introUpdated') : t('account.agreements.introNew')}</p>
        <ul className="agreement-docs">
          {pending.map(d => (
            <li key={d.id}>
              <a href={d.path} target="_blank" rel="noopener noreferrer">{nameOf(d)}</a>
              {d.updated && <span className="agreement-date">{t('account.agreements.updatedOn', { date: dateOf(d.version) })}</span>}
            </li>
          ))}
        </ul>
        <label className="agreement-check">
          <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} />
          <span>{t('account.agreements.agree')}</span>
        </label>
        {error && <p className="agreement-error" role="alert">{error}</p>}
        <div className="agreement-actions">
          <button type="button" className="btn btn-secondary" onClick={() => signOut()} disabled={busy}>{t('account.agreements.signOut')}</button>
          <button type="submit" className="btn btn-primary" disabled={!agreed || busy}>{busy ? t('account.agreements.saving') : t('account.agreements.continue')}</button>
        </div>
        <p className="agreement-decline">
          {updated ? t('account.agreements.declineUpdated') : t('account.agreements.decline')}
          {updated && <> <button type="button" className="agreement-link" onClick={download}>{t('account.agreements.download')}</button></>}
        </p>
      </form>
    </div>
  )
}
