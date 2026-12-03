// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

const answers = { data: null, error: null }
vi.mock('../utils/api', () => ({
  api: {
    getPerfReports: vi.fn(async () => {
      if (answers.error) throw new Error(answers.error)
      return answers.data
    }),
  },
}))
import AdminPerformancePanel from './AdminPerformancePanel'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let root, el
afterEach(() => { act(() => root.unmount()); el.remove(); answers.data = null; answers.error = null })

async function mount() {
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
  await act(async () => root.render(<AdminPerformancePanel />))
}

const failing = [{ key: 'chromium/heavy/ttfs', value: 2100, unit: 'ms', why: 'over its budget of 2000' }]

describe('/admin › Performance', () => {
  it('says what the server needs before any report', async () => {
    answers.data = { configured: false, runs: [], latest: null }
    await mount()
    expect(el.textContent).toContain('It needs PERF_REPORT_TOKEN')
    answers.data = { configured: true, runs: [], latest: null }
    act(() => root.unmount())
    await mount()
    expect(el.textContent).toContain('No report yet')
  })

  it('shows the last run, what failed, the runs before it and its page in a sandbox', async () => {
    answers.data = {
      configured: true,
      runs: [{ at: '2026-12-04T04:31:00Z', sha: 'def5678aa', metrics: 150, failing: 1 }, { at: '2026-12-03T04:31:00Z', sha: 'abc1234', metrics: 150, failing: 0 }],
      latest: { at: '2026-12-04T04:31:00Z', sha: 'def5678aa', metrics: 150, failing, html: '<!doctype html><p>charts</p>' },
    }
    await mount()
    expect(el.textContent).toContain('1 of 150 failing')
    expect(el.textContent).toContain('chromium/heavy/ttfs: 2100 ms, over its budget of 2000')
    expect(el.textContent).toContain('Earlier runs (1)')
    expect(el.textContent).toContain('all 150 within budget')
    expect(el.querySelector('a[href$="/commit/def5678aa"]').textContent).toBe('def5678a')
    const frame = el.querySelector('iframe')
    expect(frame.getAttribute('sandbox')).toBe('allow-scripts')
    expect(frame.getAttribute('srcdoc')).toContain('charts')
  })

  it('says why it couldn’t load them', async () => {
    answers.error = 'Could not load the performance reports'
    await mount()
    expect(el.querySelector('[role="alert"]').textContent).toContain('Could not load the performance reports')
  })
})
