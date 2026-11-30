// Report a problem (ReportProblem.jsx), in the cloud version: the dialog
// sends what was written with where it happened, and a crash opens it with
// the error attached.
// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

vi.hoisted(() => vi.stubEnv('VITE_PARALLAX_MODE', 'cloud'))
globalThis.IS_REACT_ACT_ENVIRONMENT = true

const submitReport = vi.fn()
vi.mock('../utils/api', () => ({ api: { submitReport: (...a) => submitReport(...a) } }))

const { ReportProblemHost, openReportProblem, setReportPresentation, reportContext, githubIssueUrl } = await import('./ReportProblem')
const { default: ErrorBoundary } = await import('./ErrorBoundary')

// A little of Testing Library, by hand
let root, el
const render = async ui => { el = document.createElement('div'); document.body.appendChild(el); root = createRoot(el); await act(async () => root.render(ui)) }
const byLabel = re => { const l = [...el.querySelectorAll('label')].find(x => (typeof re === 'string' ? x.textContent.trim() === re : re.test(x.textContent))); return l ? el.querySelector(`#${l.htmlFor}`) : null }
const byText = re => [...el.querySelectorAll('button, h1, h2, p')].find(x => (typeof re === 'string' ? x.textContent.trim() === re : re.test(x.textContent)))
const type = (node, value) => act(async () => {
  const proto = node.tagName === 'SELECT' ? HTMLSelectElement : node.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement
  Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(node, value)
  node.dispatchEvent(new Event(node.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }))
})
const click = node => act(async () => { node.click() })
const settle = () => act(async () => { await new Promise(r => setTimeout(r, 0)) })
const alertText = () => el.querySelector('[role=alert]:not(.app-crash)')?.textContent || ''

afterEach(() => { act(() => root.unmount()); el.remove() })

beforeEach(() => {
  submitReport.mockReset()
  submitReport.mockResolvedValue({ id: 42 })
  setReportPresentation(null)
})

describe('Report a problem', () => {
  it('sends the report with the page and presentation, without the query string', async () => {
    window.history.pushState(null, '', '/dashboard/talk?token=secret')
    setReportPresentation('11111111-2222-3333-4444-555555555555')
    await render(<ReportProblemHost />)
    await act(async () => openReportProblem())
    await type(byLabel('In a few words'), 'Graph vanished')
    await type(byLabel(/What happened/), 'After undo')
    await type(byLabel('What kind of problem?'), 'presenting')
    expect(byLabel(/Your email/)).toBeNull()
    await click(byText('Send report'))
    await settle()
    expect(byText(/report #42/)).toBeTruthy()
    const sent = submitReport.mock.calls[0][0]
    expect(sent).toMatchObject({ category: 'presenting', title: 'Graph vanished', body: 'After undo' })
    expect(sent.email).toBeUndefined()
    expect(sent.context).toMatchObject({ path: '/dashboard/talk', presentationId: '11111111-2222-3333-4444-555555555555', mode: 'cloud' })
    expect(sent.error).toBeUndefined()
  })

  it('needs a title, and asks someone signed out for an email', async () => {
    await render(<ReportProblemHost signedIn={false} />)
    await act(async () => openReportProblem())
    await click(byText('Send report'))
    expect(alertText()).toMatch(/what went wrong/)
    expect(submitReport).not.toHaveBeenCalled()
    await type(byLabel('In a few words'), 'x')
    await type(byLabel(/Your email/), 'v@example.com')
    await click(byText('Send report'))
    await settle()
    expect(submitReport).toHaveBeenCalled()
    expect(submitReport.mock.calls[0][0].email).toBe('v@example.com')
  })

  it('shows the server’s reason when it refuses', async () => {
    submitReport.mockRejectedValue(new Error('That’s 5 reports this hour.'))
    await render(<ReportProblemHost />)
    await act(async () => openReportProblem())
    await type(byLabel('In a few words'), 'x')
    await click(byText('Send report'))
    await settle()
    expect(alertText()).toMatch(/5 reports/)
  })

  it('shows a crash screen whose Report button attaches the error', async () => {
    const Boom = () => { throw new Error('x is undefined') }
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    await render(<><ErrorBoundary><Boom /></ErrorBoundary><ReportProblemHost /></>)
    expect(byText('Something broke')).toBeTruthy()
    await click(byText('Report this problem'))
    expect(byText(/The error is attached/)).toBeTruthy()
    await click(byText('Send report'))
    await settle()
    expect(submitReport).toHaveBeenCalled()
    const sent = submitReport.mock.calls[0][0]
    expect(sent.title).toBe('The app stopped with an error')
    expect(sent.error.message).toBe('x is undefined')
    expect(sent.error.stack).toMatch(/x is undefined/)
    quiet.mockRestore()
  })
})

describe('the GitHub issue a self-hosted app opens', () => {
  it('fills in the title and body, cut short when long', () => {
    const url = new URL(githubIssueUrl({ category: 'export', title: 'PDF blank', body: 'b'.repeat(6000), crash: { message: 'oops', stack: 'at f' } }, { ...reportContext(), mode: 'selfhosted' }))
    expect(url.origin + url.pathname).toBe('https://github.com/jbirky/parallax-presentations/issues/new')
    expect(url.searchParams.get('title')).toBe('PDF blank')
    expect(url.searchParams.get('body')).toMatch(/\(cut short\)$/)
    expect(url.searchParams.get('body').length).toBeLessThan(4100)
  })
})
