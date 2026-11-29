// Report a problem: a dialog any part of the app opens with
// openReportProblem(), from Help › Report a problem, the account menu, the
// keyboard-shortcuts sheet, or the screen a crash shows (ErrorBoundary.jsx).
// ReportProblemHost, mounted once beside the app, shows it.
//
// In the cloud version the report goes to POST /api/reports, for admins to
// read in /admin › Reports (server/services/issue-reports.js), with where it
// happened: the page, the presentation open, the browser and window size.
// Self-hosted and in the desktop app there's no one to send it to, so the
// same form opens a GitHub issue, filled in.

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { api } from '../utils/api'

const isCloud = import.meta.env.VITE_PARALLAX_MODE === 'cloud'
const GITHUB_NEW_ISSUE = 'https://github.com/jbirky/parallax-presentations/issues/new'
const OPEN_EVENT = 'parallax:report-problem'

export const CATEGORIES = [
  ['bug', 'Something doesn’t work'],
  ['presenting', 'Presenting'],
  ['export', 'Import or export'],
  ['collaboration', 'Working with others'],
  ['ai', 'AI agents'],
  ['other', 'Something else'],
]

// The presentation open in the editor, for the report's context
let currentPresentationId = null
export function setReportPresentation(id) { currentPresentationId = id || null }

// Opens the dialog; crash = { message, stack, componentStack } from a crash
export function openReportProblem({ crash = null } = {}) {
  globalThis.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: { crash } }))
}

// Where it happened. Only the path: a query string or hash can hold a token.
export function reportContext() {
  const ua = globalThis.navigator?.userAgent || ''
  return {
    path: globalThis.location?.pathname || '',
    presentationId: currentPresentationId,
    userAgent: ua,
    viewport: `${globalThis.innerWidth || 0}x${globalThis.innerHeight || 0}`,
    mode: /Electron\//.test(ua) ? 'desktop' : isCloud ? 'cloud' : 'selfhosted',
  }
}

// A new GitHub issue, filled in, for the self-hosted and desktop apps
export function githubIssueUrl({ category, title, body, expected, crash }, context = reportContext()) {
  const label = CATEGORIES.find(([id]) => id === category)?.[1] || 'Something else'
  const parts = [
    `**What happened**\n\n${body || '(not described)'}`,
    expected && `**What I expected**\n\n${expected}`,
    crash?.message && `**Error**\n\n\`\`\`\n${crash.message}\n${(crash.stack || '').split('\n').slice(0, 12).join('\n')}\n\`\`\``,
    `**Where**\n\n- Kind: ${label}\n- App: ${context.mode}\n- Browser: ${context.userAgent}\n- Window: ${context.viewport}`,
  ].filter(Boolean)
  // GitHub refuses very long addresses
  let text = parts.join('\n\n')
  if (text.length > 4000) text = `${text.slice(0, 4000)}\n\n(cut short)`
  return `${GITHUB_NEW_ISSUE}?${new URLSearchParams({ title, body: text })}`
}

export function ReportProblemDialog({ crash = null, onClose, signedIn = true }) {
  const [category, setCategory] = useState('bug')
  const [title, setTitle] = useState(crash?.message ? 'The app stopped with an error' : '')
  const [body, setBody] = useState('')
  const [expected, setExpected] = useState('')
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(null)

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    globalThis.addEventListener('keydown', onKey, true)
    return () => globalThis.removeEventListener('keydown', onKey, true)
  }, [onClose])

  const submit = async e => {
    e.preventDefault()
    if (!title.trim()) { setError('Say in a few words what went wrong.'); return }
    setError('')
    if (!isCloud) {
      globalThis.open(githubIssueUrl({ category, title: title.trim(), body, expected, crash }), '_blank', 'noopener')
      onClose()
      return
    }
    setSending(true)
    try {
      const made = await api.submitReport({
        category, title: title.trim(), body, expected, email: signedIn ? undefined : email,
        context: reportContext(), error: crash || undefined,
      })
      setSent(made)
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 10050 }}>
      <div className="modal report-problem" role="dialog" aria-labelledby="report-problem-title" onClick={e => e.stopPropagation()}
        style={{ maxWidth: 520, width: '92vw', maxHeight: 'calc(100vh - 48px)', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
          <h2 id="report-problem-title" style={{ margin: 0 }}>{sent ? 'Thanks for the report' : 'Report a problem'}</h2>
          <button type="button" className="btn-icon" onClick={onClose} title="Close" aria-label="Close"><X size={16} /></button>
        </div>
        {sent ? (
          <>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }} role="status">
              It’s report #{sent.id}. We read every one{signedIn || email ? ', and may write back by email' : ''}.
              For anything urgent, write to <a href="mailto:support@parallax-presentations.com">support@parallax-presentations.com</a>.
            </p>
            <div className="modal-footer"><button type="button" className="btn btn-primary" onClick={onClose} autoFocus>Done</button></div>
          </>
        ) : (
          <form onSubmit={submit} noValidate>
            {crash?.message && (
              <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '0 0 14px', lineHeight: 1.5 }}>
                The error is attached: <code style={{ wordBreak: 'break-word' }}>{crash.message}</code>
              </p>
            )}
            <div className="form-group">
              <label htmlFor="report-category">What kind of problem?</label>
              <select id="report-category" className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
                {CATEGORIES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="report-title">In a few words</label>
              <input id="report-title" className="form-input" value={title} maxLength={200} autoFocus={!crash}
                onChange={e => setTitle(e.target.value)} placeholder="e.g. The graph disappears after undo" />
            </div>
            <div className="form-group">
              <label htmlFor="report-body">What happened? What were you doing just before?</label>
              <textarea id="report-body" className="form-input" rows={5} maxLength={5000} value={body} autoFocus={!!crash}
                onChange={e => setBody(e.target.value)} style={{ resize: 'vertical' }} />
            </div>
            <div className="form-group">
              <label htmlFor="report-expected">What did you expect? <span style={{ color: 'var(--text-muted)' }}>(optional)</span></label>
              <textarea id="report-expected" className="form-input" rows={2} maxLength={2000} value={expected}
                onChange={e => setExpected(e.target.value)} style={{ resize: 'vertical' }} />
            </div>
            {isCloud && !signedIn && (
              <div className="form-group">
                <label htmlFor="report-email">Your email, if you’d like an answer <span style={{ color: 'var(--text-muted)' }}>(optional)</span></label>
                <input id="report-email" type="email" className="form-input" value={email} maxLength={254} onChange={e => setEmail(e.target.value)} />
              </div>
            )}
            <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
              {isCloud
                ? 'Sent with the page you’re on, the presentation open, your browser and window size. Not your slides’ content.'
                : 'Opens a new issue on GitHub, filled in with this and your browser and window size, for you to check before posting. GitHub issues are public.'}
            </p>
            {error && <p role="alert" style={{ color: 'var(--danger, #ef4444)', fontSize: 13, margin: '10px 0 0' }}>{error}</p>}
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={sending}>{sending ? 'Sending…' : isCloud ? 'Send report' : 'Open on GitHub'}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

// Mounted once, beside the app: shows the dialog when something opens it
export function ReportProblemHost({ signedIn = true }) {
  const [open, setOpen] = useState(null)
  useEffect(() => {
    const onOpen = e => setOpen({ crash: e.detail?.crash || null })
    globalThis.addEventListener(OPEN_EVENT, onOpen)
    return () => globalThis.removeEventListener(OPEN_EVENT, onOpen)
  }, [])
  if (!open) return null
  return <ReportProblemDialog crash={open.crash} signedIn={signedIn} onClose={() => setOpen(null)} />
}
