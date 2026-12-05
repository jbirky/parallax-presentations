// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The optional questions an account is asked from a note at the top of the
// dashboard, until they've answered one, and from "About you" in the account
// menu (server/services/signup-survey.js, which also holds the questions and
// their choices). Every question can be left out, but saving needs at least
// one answer; closing without saving changes nothing.

import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { api } from '../utils/api'
import { useI18n } from '../i18n'

// The answers as the server keeps them, from the form's state
function toBody(questions, picked, other) {
  const body = {}
  for (const q of questions) {
    if (q.kind === 'many') {
      body[q.id] = [...(picked[q.id] || [])]
      body.reasonOther = (picked[q.id] || []).includes('other') ? other[q.id] || '' : ''
    } else {
      body[q.id] = picked[q.id] || null
      body[`${q.id}Other`] = picked[q.id] === 'other' ? other[q.id] || '' : ''
    }
  }
  return body
}

// The form's state from saved answers
function fromAnswers(questions, answers) {
  const picked = {}
  const other = {}
  if (!answers || answers.skipped && !answers.field && !answers.careerStage && !(answers.reasons || []).length && !answers.heardFrom) return { picked, other }
  for (const q of questions) {
    if (q.kind === 'many') {
      picked[q.id] = answers[q.id] || []
      other[q.id] = answers.reasonOther || ''
    } else {
      picked[q.id] = answers[q.id] || null
      other[q.id] = answers[`${q.id}Other`] || ''
    }
  }
  return { picked, other }
}

// firstTime: opened from the dashboard's note, before they've answered,
// rather than from the account menu to change their answers
export default function SignupSurvey({ firstTime = false, onClose }) {
  const { t, locale } = useI18n()
  // The questions and choices come from the server, in English; another
  // language says them from its catalog by id, or in English if it lacks one
  const say = (key, english) => {
    if (locale === 'en') return english
    const words = t(key)
    return words === key ? english : words
  }
  const [questions, setQuestions] = useState(null)
  const [picked, setPicked] = useState({})
  const [other, setOther] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  // News and offers by email: only ever ticked by them (server/services/marketing.js)
  const [news, setNews] = useState(false)
  const dialog = useRef(null)

  useEffect(() => {
    let live = true
    api.getSurvey().then(data => {
      if (!live) return
      setQuestions(data.questions)
      const state = fromAnswers(data.questions, data.answers)
      setPicked(state.picked)
      setOther(state.other)
    }, err => { if (live) setError(err.message) })
    return () => { live = false }
  }, [])

  useEffect(() => { if (questions) dialog.current?.querySelector('input')?.focus() }, [questions])

  const pass = () => onClose(false)
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') pass() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const choose = (q, id, on) => setPicked(p => {
    if (q.kind !== 'many') return { ...p, [q.id]: on ? id : null }
    const list = new Set(p[q.id] || [])
    if (on) list.add(id)
    else list.delete(id)
    return { ...p, [q.id]: [...list] }
  })
  const isPicked = (q, id) => (q.kind === 'many' ? (picked[q.id] || []).includes(id) : picked[q.id] === id)
  const answeredAny = (questions || []).some(q => (q.kind === 'many' ? (picked[q.id] || []).length > 0 : !!picked[q.id]))

  const save = async e => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (answeredAny) await api.saveSurvey(toBody(questions, picked, other))
      if (news) await api.setEmailPreferences(true)
      onClose(answeredAny)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={pass}>
      <div className="modal signup-survey" role="dialog" aria-modal="true" aria-labelledby="signup-survey-title" ref={dialog} onClick={e => e.stopPropagation()}>
        <div className="signup-survey-head">
          <h2 id="signup-survey-title">{firstTime ? t('account.survey.titleFirst') : t('account.survey.title')}</h2>
          <button type="button" className="btn-icon" onClick={pass} aria-label={t('account.survey.close')}><X size={16} /></button>
        </div>
        <p className="signup-survey-intro">
          {firstTime
            ? t('account.survey.introFirst')
            : t('account.survey.intro')}
        </p>
        {error && <p className="signup-survey-error" role="alert">{error}</p>}
        {!questions ? (
          !error && <p className="signup-survey-intro">{t('account.survey.loading')}</p>
        ) : (
          <form onSubmit={save}>
            {questions.map(q => (
              <fieldset key={q.id} className="signup-survey-question">
                <legend>{say(`account.survey.questions.${q.id}`, q.label)}{q.kind === 'many' && <span className="signup-survey-hint"> {t('account.survey.pickAny')}</span>}</legend>
                <div className="signup-survey-choices">
                  {q.choices.map(([id, label]) => (
                    <label key={id} className={isPicked(q, id) ? 'picked' : undefined}>
                      <input type={q.kind === 'many' ? 'checkbox' : 'radio'} name={q.id} value={id} checked={isPicked(q, id)}
                        onChange={e => choose(q, id, e.target.checked)} />
                      {say(`account.survey.choices.${q.id}.${id}`, label)}
                    </label>
                  ))}
                </div>
                {isPicked(q, 'other') && (
                  <input className="form-input signup-survey-other" value={other[q.id] || ''} maxLength={200}
                    onChange={e => setOther(o => ({ ...o, [q.id]: e.target.value }))}
                    placeholder={t('account.survey.otherPlaceholder')} aria-label={t('account.survey.otherLabel', { question: say(`account.survey.questions.${q.id}`, q.label) })} />
                )}
              </fieldset>
            ))}
            <label className="signup-survey-news">
              <input type="checkbox" checked={news} onChange={e => setNews(e.target.checked)} />
              <span>{t('account.survey.news')}</span>
            </label>
            <div className="signup-survey-actions">
              <button type="button" className="btn btn-secondary" onClick={pass} disabled={busy}>{firstTime ? t('account.survey.notNow') : t('account.survey.cancel')}</button>
              <button type="submit" className="btn btn-primary" disabled={busy || (!answeredAny && !news)} title={answeredAny || news ? undefined : t('account.survey.pickOne')}>{busy ? t('account.survey.saving') : t('account.survey.save')}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
