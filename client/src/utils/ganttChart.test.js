import { describe, it, expect, vi } from 'vitest'
import { Window } from 'happy-dom'

// generateHTML reads window.location.origin
if (!globalThis.window) globalThis.window = {}
if (!globalThis.window.location) globalThis.window.location = { origin: 'http://localhost:3000' }
import {
  GANTT_TEMPLATES, GANTT_FIELDS, parseGantt, ganttModel, layoutGantt, ganttSvg, ganttBox, ganttSteps, ganttStepAt,
  ganttStepMarkers, hasGantt, ganttMermaid, defaultGantt,
} from './ganttChart'
import { applyDiagramStep, DIAGRAM_CSS } from './diagramCore'
import { generateRevealHTML, exportPDF } from './generateHTML'

const day = s => Date.UTC(...s.split('-').map((v, i) => (i === 1 ? v - 1 : +v))) / 86400000
const el = (over = {}) => ({ id: 'gt-1', type: 'gantt', x: 10, y: 20, width: 800, height: 400, ...defaultGantt(true), ...over })
const byName = (p, name) => p.tasks.find(t => t.name === name)

describe('reading the source', () => {
  it('reads Mermaid’s task forms', () => {
    const p = parseGantt(`gantt
title Plan
dateFormat YYYY-MM-DD
section One
A :a1, 2027-01-04, 2027-01-18
B :b, after a1, 2w
C :3d
section Two
D :done, crit, d, 2027-01-10, 1mo
E :milestone, after d b, 0d
F :2027-03-01, 1w, 40%`)
    expect(p.error).toBeUndefined()
    expect(p.title).toBe('Plan')
    expect(p.sections.map(s => s.name)).toEqual(['One', 'Two'])
    const A = byName(p, 'A'), B = byName(p, 'B'), C = byName(p, 'C'), D = byName(p, 'D'), E = byName(p, 'E'), F = byName(p, 'F')
    expect([A.s, A.e]).toEqual([day('2027-01-04'), day('2027-01-18')])
    expect([B.s, B.e]).toEqual([A.e, A.e + 14])
    expect([C.s, C.e]).toEqual([B.e, B.e + 3])
    expect([...D.tags]).toEqual(['done', 'crit'])
    expect(D.e).toBe(day('2027-02-10'))
    expect(E.s).toBe(Math.max(D.e, B.e))
    expect(E.e).toBe(E.s)
    expect(E.after.map(t => t.name)).toEqual(['D', 'B'])
    expect(F.progress).toBe(40)
  })

  it('reads other date formats, inclusive ends and until', () => {
    const p = parseGantt('dateFormat DD/MM/YYYY\ninclusiveEndDates\nA :a, 04/01/2027, 06/01/2027\nB :b, 2027-02-01, 2027-02-01\nC :2027-01-01, until b')
    expect(p.error).toBeUndefined()
    expect(byName(p, 'A').e - byName(p, 'A').s).toBe(3)
    expect(byName(p, 'C').e).toBe(day('2027-02-01'))
    expect(parseGantt('dateFormat YYYY-MM\nA :2027-03, 2mo').tasks[0].e).toBe(day('2027-05-01'))
  })

  it('counts plain units, and names and groups them', () => {
    const p = parseGantt('dateFormat number\nunits Month\ngroup 12 Year\nA :a, 0, 9\nB :after a, 4\ntoday 7')
    expect(p.dated).toBe(false)
    expect(p.units).toBe('Month')
    expect(p.group).toEqual({ every: 12, name: 'Year' })
    expect([byName(p, 'B').s, byName(p, 'B').e]).toEqual([9, 13])
    expect(p.markers[0]).toMatchObject({ at: 7, label: 'Today' })
  })

  it('lets a name have a colon, and tasks be called Today or Section', () => {
    const p = parseGantt('Phase A: concept :a, 2027-01-01, 1w\nToday briefing :1d\nSection review :1d')
    expect(p.tasks.map(t => t.name)).toEqual(['Phase A: concept', 'Today briefing', 'Section review'])
    expect(p.markers).toEqual([])
  })

  it('says what’s wrong, and on which line', () => {
    expect(parseGantt('').error).toMatch(/No tasks yet/)
    expect(parseGantt('A :2w').error).toMatch(/^Line 1: the first task needs a start/)
    expect(parseGantt('A :a, 2027-01-01, 1w\nB :after zz, 1w')).toMatchObject({ line: 2, error: expect.stringMatching(/no task with the id zz/) })
    expect(parseGantt('A :a, after b, 1w\nB :b, after a, 1w').error).toMatch(/go round in a circle/)
    expect(parseGantt('A :a, 2027-13-01, 1w').error).toMatch(/isn't a date/)
    expect(parseGantt('A :a, 2027-01-01, soon').error).toMatch(/isn't a date or a duration/)
    expect(parseGantt('A :a, 2027-02-01, 2027-01-01').error).toMatch(/ends before it starts/)
    expect(parseGantt('A :a, 2027-01-01, 1w\nB :a, 2027-01-01, 1w').error).toMatch(/already line 1's/)
    expect(parseGantt('just words').error).toMatch(/^Line 1: .* isn't a task/)
    expect(parseGantt(`A :2027-01-01, 1d\n${'B :1d\n'.repeat(150)}`).error).toMatch(/up to 150 tasks/)
  })

  it('reads every template', () => {
    for (const t of GANTT_TEMPLATES) {
      const p = parseGantt(t.source)
      expect(p.error, t.key).toBeUndefined()
      expect(p.tasks.length).toBeGreaterThan(4)
    }
  })
})

describe('drawing', () => {
  it('draws a bar per task, a diamond per milestone, arrows and markers', () => {
    const svg = ganttSvg(el())
    const p = parseGantt(defaultGantt().source)
    expect(svg).toContain('A year of observing')
    expect((svg.match(/class="pxgt-pop"/g) || []).length).toBe(p.tasks.filter(t => t.tags.has('milestone')).length)
    expect((svg.match(/class="pxgt-grow"/g) || []).length).toBe(p.tasks.filter(t => !t.tags.has('milestone')).length)
    expect(svg).toContain('>Today</text>')
    expect(svg).toMatch(/Jan 2027/)
    expect(ganttSvg(el({ arrows: false }))).not.toContain('l-6 -3.5v7z')
    expect(svg).toContain('l-6 -3.5v7z')
  })

  it('escapes names, and survives the canvas’s cleaning', () => {
    const svg = ganttSvg(el({ source: 'title <b>&\nx <script> :2027-01-01, 1w' }))
    expect(svg).toContain('&lt;b&gt;&amp;')
    expect(svg).not.toContain('<script')
  })

  it('picks an axis for the span', () => {
    const at = src => ganttSvg(el({ source: src }))
    expect(at('A :2027-01-04, 10d')).toMatch(/>Jan 2027</)
    expect(at('A :2027-01-04, 20w')).toMatch(/>Mar 2027</)
    expect(at('A :2027-01-04, 3y')).toMatch(/>2028</)
    expect(at('A :2027-01-04, 1y')).toMatch(/>Feb</)
    expect(at('A :2020-01-04, 8y')).toMatch(/>Q3</)
    expect(at('A :2000-01-01, 40y')).toMatch(/>2020</)
    const plain = at('dateFormat number\nunits Month\ngroup 12 Year\nA :0, 30')
    expect(plain).toMatch(/>Year 3</)
    expect(plain).toMatch(/>Month</)
  })

  it('puts names on the bars when asked, and makes room after the last', () => {
    const L = layoutGantt(el({ labels: 'bar' }))
    expect(L.labelW).toBe(0)
    expect(L.plotX).toBe(10)
    const left = layoutGantt(el())
    expect(left.labelW).toBeGreaterThan(80)
  })

  it('keeps a box the size of what it draws', () => {
    const box = ganttBox(el())
    expect(box.w).toBe(900)
    expect(ganttSvg(el(), { standalone: true })).toContain(`viewBox="0 0 900 ${box.h}"`)
    expect(ganttBox(el({ source: 'nonsense' }))).toEqual({ w: 520, h: 140 })
    expect(ganttSvg(el({ source: 'nonsense' }))).toContain('Gantt chart')
  })

  it('copies out as Mermaid without what Mermaid doesn’t read', () => {
    const out = ganttMermaid('dateFormat YYYY-MM-DD\nA :a, 2027-01-01, 1w, 40%\ntoday 2027-01-03\nunits Month')
    expect(out).toBe('gantt\n  dateFormat YYYY-MM-DD\n  A :a, 2027-01-01, 1w\n')
  })

  it('checks its fields', () => {
    expect(ganttModel({ theme: 'x', labels: 'x', reveal: 'x', stepStart: 0, arrows: 0 })).toEqual({ source: '', theme: 'dark', labels: 'left', arrows: true, reveal: 'none', stepStart: 1, dimPast: false })
    expect(Object.keys(ganttModel({})).sort()).toEqual([...GANTT_FIELDS].sort())
  })
})

describe('steps', () => {
  const src = 'section One\nA :a, 2027-01-01, 1w\nB :b, after a, 1w\nsection Two\nC :c, after b, 1w'
  it('steps a task or a section at a time', () => {
    expect(ganttSteps(el({ source: src }))).toEqual([])
    expect(ganttSteps(el({ source: src, reveal: 'task' }))).toEqual([[1, 1], [2, 2], [3, 3]])
    expect(ganttSteps(el({ source: src, reveal: 'section', stepStart: 4 }))).toEqual([[4, 1], [5, 2]])
    expect(ganttStepAt(el({ source: src, reveal: 'task', stepStart: 2 }), 3)).toBe(2)
    expect(ganttStepMarkers({ elements: [el({ source: src, reveal: 'section' })] })).toContain('data-fx-step="gt-1" data-fx-step-at="2"')
  })

  it('shows each task’s row from its step', () => {
    const win = new Window()
    win.document.body.innerHTML = `<style>${DIAGRAM_CSS}</style><div id="d">${ganttSvg(el({ source: src, reveal: 'task' }), { deck: 'gt-1' })}</div>`
    const root = win.document.getElementById('d')
    const shown = () => [...root.querySelectorAll('.pxfx-part')].filter(p => !p.classList.contains('pxfx-off')).length
    applyDiagramStep(root, 0, false, false)
    expect(shown()).toBe(0)
    applyDiagramStep(root, 1, true, false)
    expect(shown()).toBe(2) // section One's header and A
    applyDiagramStep(root, 2, true, false)
    expect(shown()).toBe(4) // B and its arrow
    applyDiagramStep(root, 3, true, false)
    expect(shown()).toBe(7)
  })

  it('draws a step for a page', () => {
    const one = ganttSvg(el({ source: src, reveal: 'task' }), { step: 1 })
    expect(one).toContain('>A</text>')
    expect(one).not.toContain('>B</text>')
  })

  it('goes in a deck, with the steps’ script', () => {
    const stepped = el({ source: src, reveal: 'task', dimPast: true })
    expect(hasGantt({ slides: [{ elements: [stepped] }] })).toBe(true)
    const html = generateRevealHTML({ title: 'T', slides: [{ id: 's1', elements: [stepped] }] })
    expect(html).toContain('data-fx="gt-1" data-fx-dim="1"')
    expect(html).toContain('data-fx-step="gt-1" data-fx-step-at="3"')
    expect(html).toContain("querySelectorAll('[data-fx]')")
  })

  it('prints a page per step', async () => {
    let blob = null
    vi.spyOn(URL, 'createObjectURL').mockImplementation(b => { blob = b; return 'blob:x' })
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    globalThis.window.open = vi.fn()
    vi.useFakeTimers()
    try {
      exportPDF({ id: 'p', title: 'T', slides: [{ id: 's1', elements: [el({ source: src, reveal: 'section' })] }] })
      const html = JSON.parse((await blob.text()).match(/frame\.srcdoc = (".*");/)[1])
      expect([...html.matchAll(/data-gt-at-page="([^"]+)"/g)].map(m => m[1])).toEqual(['0', '1', '2'])
    } finally {
      vi.useRealTimers()
      vi.restoreAllMocks()
    }
  })
})
