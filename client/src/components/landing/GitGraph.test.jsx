// @vitest-environment happy-dom
// The GitHub panel's commit graph: newest at the top, commits arriving
// oldest first and starting over after a pause, all at once with reduced
// motion
import { describe, it, expect, vi, afterEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import GitGraph from './GitGraph'
import en from '../../i18n/locales/en/landing.json'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
const words = en.showcase.git.graph
let root, el
async function open() {
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
  await act(async () => root.render(<GitGraph words={words} />))
}
const shown = () => [...el.querySelectorAll('.lp-git-log li.on')].map(li => Number(li.dataset.step))
afterEach(() => { act(() => root.unmount()); el.remove(); vi.useRealTimers(); vi.unstubAllGlobals() })

describe('the commit graph', () => {
  it('lists the commits newest first, with main and the branch marked', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    await open()
    const rows = [...el.querySelectorAll('.lp-git-log li')]
    expect(rows.map(r => r.querySelector('.lp-git-msg').textContent)).toEqual([
      'colloquiumDrop the derivation slides', 'mainAdd the Andromeda data', 'A 15-minute cut for the colloquium',
      'Fix the citation on slide 4', 'Add the rotation curve slide', 'First version',
    ])
    expect(rows.map(r => r.dataset.lane)).toEqual(['1', '0', '1', '0', '0', '0'])
    expect(el.querySelector('.lp-git').getAttribute('aria-label')).toBe(words.label)
  })

  it('shows the whole history at once with reduced motion', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    await open()
    expect(shown()).toEqual([6, 5, 4, 3, 2, 1])
    expect(el.querySelectorAll('.lp-git-edge:not(.on)')).toHaveLength(0)
  })

  it('adds commits oldest first, draws each line once both its commits are there, then starts over', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    await open()
    expect(shown()).toEqual([])
    const tick = async ms => act(async () => vi.advanceTimersByTime(ms))
    await tick(350)
    expect(shown()).toEqual([1])
    for (let i = 0; i < 3; i++) await tick(700)
    expect(shown()).toEqual([4, 3, 2, 1])
    // The branch's line from commit 4 to 6 waits for 6
    expect(el.querySelectorAll('.lp-git-edge.branch.on')).toHaveLength(1)
    for (let i = 0; i < 2; i++) await tick(700)
    expect(shown()).toEqual([6, 5, 4, 3, 2, 1])
    expect(el.querySelectorAll('.lp-git-edge:not(.on)')).toHaveLength(0)
    await tick(4200)
    expect(shown()).toEqual([])
  })
})
