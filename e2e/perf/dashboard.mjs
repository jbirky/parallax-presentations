// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The performance history as one page that needs no server and no network:
// what failed, each metric of each deck over time with a line a browser, and
// the last run's values in a table.

const RUNS_SHOWN = 90

export function dashboard(history, rows, budgets) {
  const data = { runs: history.slice(-RUNS_SHOWN), rows, metrics: budgets.metrics }
  // Inside a script element, so nothing in the data may close it
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Parallax performance</title>
<style>${CSS}</style>
</head>
<body>
<main>
<h1>Parallax performance</h1>
<p id="summary"></p>
<div id="failures"></div>
<div id="legend" class="legend"></div>
<div id="charts"></div>
<h2>The last run</h2>
<div class="scroll"><table id="table"></table></div>
</main>
<div id="tip" hidden></div>
<script type="application/json" id="data">${json}</script>
<script>(${page.toString()})()</script>
</body>
</html>
`
}

// Reference categorical palette, slots 1 to 4, checked for color blindness on
// both surfaces; the table below carries the values for those who can't use it
const CSS = `
:root { color-scheme: light; --page: #f9f9f9; --surface: #ffffff; --ink: #191919; --ink-2: #666666; --grid: #e7e7e7; --axis: #c2c2c2;
  --chromium: #257de0; --chromium-slow: #f47230; --firefox: #00b894; --webkit: #f2a600; --node: #257de0; --critical: #dc3c3d; }
@media (prefers-color-scheme: dark) {
  :root { color-scheme: dark; --page: #0b0b0b; --surface: #191919; --ink: #efefef; --ink-2: #9c9c9c; --grid: #303030; --axis: #474747;
    --chromium: #338ced; --chromium-slow: #e76624; --firefox: #00a888; --webkit: #d28e05; --node: #338ced; }
}
body { margin: 0; background: var(--page); color: var(--ink); font: 14px/1.45 system-ui, sans-serif; }
main { max-width: 1020px; margin: 0 auto; padding: 24px 16px 48px; }
h1 { font-size: 22px; margin: 0 0 4px; } h2 { font-size: 16px; margin: 32px 0 8px; }
p { margin: 0 0 12px; color: var(--ink-2); }
.legend { display: flex; flex-wrap: wrap; gap: 16px; position: sticky; top: 0; background: var(--page); padding: 8px 0; z-index: 1; }
.legend span::before { content: ''; display: inline-block; width: 14px; height: 3px; border-radius: 2px; margin-right: 6px; vertical-align: middle; background: var(--c); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px; }
figure { margin: 0; background: var(--surface); border-radius: 8px; padding: 10px 8px 4px; }
figcaption { font-size: 13px; padding-left: 4px; }
svg { display: block; width: 100%; height: auto; }
svg text { fill: var(--ink-2); font-size: 11px; font-variant-numeric: tabular-nums; }
.gridline { stroke: var(--grid); } .axis { stroke: var(--axis); }
.budget { stroke: var(--ink-2); stroke-dasharray: 4 3; }
.label { paint-order: stroke; stroke: var(--surface); stroke-width: 3px; }
.series { fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.dot { stroke: var(--surface); stroke-width: 2; }
#tip { position: fixed; pointer-events: none; background: var(--surface); border: 1px solid var(--axis); border-radius: 6px; padding: 6px 9px; font-size: 12px; white-space: nowrap; z-index: 2; }
#tip div::before { content: ''; display: inline-block; width: 10px; height: 3px; margin-right: 6px; vertical-align: middle; background: var(--c, transparent); }
.scroll { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; background: var(--surface); font-size: 13px; }
th, td { text-align: left; padding: 4px 10px; border-bottom: 1px solid var(--grid); }
td.n, th.n { text-align: right; font-variant-numeric: tabular-nums; }
.bad::before { content: '✕ '; color: var(--critical); font-weight: 700; }
`

// Runs in the page. Everything from the data goes in as text, never markup.
function page() {
  const { runs, rows, metrics } = JSON.parse(document.getElementById('data').textContent)
  const ORDER = ['chromium', 'chromium-slow', 'firefox', 'webkit', 'node']
  const NAMES = { chromium: 'Chromium', 'chromium-slow': 'Chromium, CPU 4x slower', firefox: 'Firefox', webkit: 'WebKit', node: 'Build' }
  const STATUS = { ok: 'ok', 'over-budget': 'over budget', worse: 'worse than usual' }
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props)
    node.append(...children)
    return node
  }
  const svg = (tag, attrs = {}, text) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v)
    if (text !== undefined) node.textContent = text
    return node
  }
  const show = v => v === null || v === undefined ? '—' : String(Math.round(v * 1000) / 1000)
  const when = run => new Date(run.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

  const latest = runs.at(-1)
  const failed = rows.filter(r => r.status !== 'ok')
  const summary = document.getElementById('summary')
  summary.textContent = latest ? `Last run ${new Date(latest.at).toLocaleString()}${latest.sha ? ` at ${latest.sha}` : ''}: ` : ''
  summary.append(el('span', { className: failed.length ? 'bad' : '', textContent: failed.length ? `${failed.length} of ${rows.length} metrics failing` : `all ${rows.length} metrics pass` }))

  const rowsOf = (list, table) => {
    const head = el('tr', {}, ...['Metric', 'Deck', 'Browser', 'Value', 'Usual', 'Budget', 'Status'].map((h, i) => el('th', { textContent: h, className: i > 2 && i < 6 ? 'n' : '' })))
    table.append(head, ...list.map(r => {
      const [project, deck] = r.key.split('/')
      const unit = metrics[r.metric].unit
      return el('tr', {},
        el('td', { textContent: metrics[r.metric].label + (unit ? ` (${unit})` : '') }),
        el('td', { textContent: deck }), el('td', { textContent: NAMES[project] || project }),
        ...[r.value, r.baseline, r.budget].map(v => el('td', { className: 'n', textContent: show(v) })),
        el('td', {}, el('span', { className: r.status === 'ok' ? '' : 'bad', textContent: STATUS[r.status] })))
    }))
    return table
  }
  if (failed.length) document.getElementById('failures').append(el('div', { className: 'scroll' }, rowsOf(failed, el('table'))))
  rowsOf(rows, document.getElementById('table'))

  // Every series there has been: "<project>/<deck>/<metric>"
  const keys = [...new Set(runs.flatMap(r => Object.keys(r.metrics)))]
  const projects = ORDER.filter(p => keys.some(k => k.startsWith(`${p}/`)))
  document.getElementById('legend').append(...projects.filter(p => p !== 'node').map(p => {
    const item = el('span', { textContent: NAMES[p] })
    item.style.setProperty('--c', `var(--${p})`)
    return item
  }))

  const tip = document.getElementById('tip')
  const W = 320, H = 150, L = 44, R = 10, T = 10, B = 20
  function chart(metric, deck) {
    const series = projects.map(p => ({ p, values: runs.map(r => r.metrics[`${p}/${deck}/${metric}`] ?? null) })).filter(s => s.values.some(v => v !== null))
    // Budgets of the last run, one line for each distinct one
    const budgets = [...new Set(rows.filter(r => r.metric === metric && r.key.split('/')[1] === deck && r.budget !== null).map(r => r.budget))]
    const top = Math.max(...series.flatMap(s => s.values.filter(v => v !== null)), 0)
    // A budget far above the values would flatten them: it's left to the table.
    // Where every value is 0, the budget is what gives the chart its scale.
    const drawn = budgets.filter(b => !top || b <= top * 10)
    // Gridlines at round numbers: 1, 2 or 5 times a power of ten apart
    const target = (Math.max(top, ...drawn) || 1) * 1.05
    const power = 10 ** Math.floor(Math.log10(target / 2.5))
    const step = [5, 2.5, 2, 1].map(n => n * power).find(n => n <= target / 2.5)
    const count = Math.ceil(target / step)
    const max = step * count
    const x = i => runs.length < 2 ? (L + W - R) / 2 : L + i * (W - L - R) / (runs.length - 1)
    const y = v => H - B - v / max * (H - T - B)
    const root = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `${metrics[metric].label}, ${deck}` })
    for (const v of Array.from({ length: count + 1 }, (_, i) => i * step)) {
      root.append(svg('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: v ? 'gridline' : 'axis' }))
      root.append(svg('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end' }, String(Number(v.toPrecision(3)))))
    }
    for (const b of drawn) root.append(svg('line', { x1: L, x2: W - R, y1: y(b), y2: y(b), class: 'budget' }))
    root.append(svg('text', { x: L, y: H - 5 }, when(runs[0])))
    if (runs.length > 1) root.append(svg('text', { x: W - R, y: H - 5, 'text-anchor': 'end' }, when(latest)))
    const cross = svg('line', { y1: T, y2: H - B, class: 'axis', visibility: 'hidden' })
    root.append(cross)
    for (const { p, values } of series) {
      let d = '', pen = 'M'
      values.forEach((v, i) => {
        if (v === null) { pen = 'M'; return }
        d += `${pen}${x(i).toFixed(1)} ${y(v).toFixed(1)}`
        pen = 'L'
      })
      root.append(svg('path', { d, class: 'series', style: `stroke: var(--${p})` }))
      // The latest point, and every point while there are few
      values.forEach((v, i) => {
        if (v !== null && (runs.length <= 14 || i === values.length - 1)) root.append(svg('circle', { cx: x(i), cy: y(v), r: 4, class: 'dot', style: `fill: var(--${p})` }))
      })
    }
    for (const b of drawn) root.append(svg('text', { x: W - R, y: y(b) - 3, 'text-anchor': 'end', class: 'label' }, `budget ${b}`))
    root.addEventListener('pointermove', e => {
      const box = root.getBoundingClientRect()
      const at = (e.clientX - box.left) / box.width * W
      const i = runs.length < 2 ? 0 : Math.max(0, Math.min(runs.length - 1, Math.round((at - L) / (W - L - R) * (runs.length - 1))))
      cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible')
      tip.replaceChildren(el('strong', { textContent: `${new Date(runs[i].at).toLocaleString()} ${runs[i].sha || ''}` }), ...series.map(s => {
        const line = el('div', { textContent: `${NAMES[s.p]}: ${show(s.values[i])} ${s.values[i] === null ? '' : metrics[metric].unit}` })
        line.style.setProperty('--c', `var(--${s.p})`)
        return line
      }))
      tip.hidden = false
      tip.style.left = `${Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8)}px`
      tip.style.top = `${Math.min(e.clientY + 14, innerHeight - tip.offsetHeight - 8)}px`
    })
    root.addEventListener('pointerleave', () => { tip.hidden = true; cross.setAttribute('visibility', 'hidden') })
    return el('figure', {}, el('figcaption', { textContent: deck }), root)
  }

  const charts = document.getElementById('charts')
  if (!latest) return
  for (const [metric, { label, unit }] of Object.entries(metrics)) {
    const decks = [...new Set(keys.filter(k => k.endsWith(`/${metric}`)).map(k => k.split('/')[1]))].sort()
    if (!decks.length) continue
    charts.append(el('h2', { textContent: label + (unit ? ` (${unit})` : '') }), el('div', { className: 'grid' }, ...decks.map(d => chart(metric, d))))
  }
}
