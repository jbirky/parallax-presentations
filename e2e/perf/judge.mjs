// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// What makes a measurement a failure (cross-platform testing, phase 4): over
// its budget, or 20% worse than its rolling baseline. A metric's key is
// <project>/<deck>/<metric>, and its budget is in budgets.json. Smaller is
// better for every metric.

export const BASELINE_RUNS = 14
export const MIN_BASELINE = 5
const WORSE = 0.2

const measured = values => values.filter(v => typeof v === 'number' && Number.isFinite(v)).sort((a, b) => a - b)

export function median(values) {
  const v = measured(values)
  if (!v.length) return null
  const mid = v.length >> 1
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2
}

export function percentile(values, p) {
  const v = measured(values)
  return v.length ? v[Math.max(0, Math.ceil(p / 100 * v.length) - 1)] : null
}

// What past runs had for this metric, oldest first
const earlier = (history, key) => history.map(run => run.metrics[key]).filter(v => v !== undefined && v !== null)

export function baseline(history, key) {
  const values = earlier(history, key).slice(-BASELINE_RUNS)
  return values.length < MIN_BASELINE ? null : median(values)
}

// A metric's budget, or the closest override of it: one for this project's
// deck, else for the project, else for the deck. An override of null is no
// budget (the baseline still holds).
function limits(key, budgets) {
  const [project, deck, metric] = key.split('/')
  const rule = budgets.metrics[metric]
  if (!rule) throw new Error(`No budget names the metric "${metric}" (${key})`)
  const scope = [`${project}/${deck}`, project, deck].find(s => budgets.overrides?.[s]?.[metric] !== undefined)
  let budget = scope ? budgets.overrides[scope][metric] : rule.budget ?? null
  // The same metrics with the CPU throttled get twice the budget, unless one
  // was named for the throttled project
  if (budget !== null && project.endsWith('-slow') && !scope?.startsWith(project)) budget *= 2
  return { metric, rule, budget }
}

export function judge(current, history, budgets) {
  return Object.entries(current).map(([key, value]) => {
    const { metric, rule, budget } = limits(key, budgets)
    const base = rule.against === 'previous' ? earlier(history, key).at(-1) ?? null : baseline(history, key)
    // Worse by the share, and by more than the floor: a small number's share
    // is noise
    const worse = base !== null && value > base * (1 + (rule.worse ?? WORSE)) && value - base > rule.floor
    const status = budget !== null && value > budget ? 'over-budget' : worse ? 'worse' : 'ok'
    return { key, metric, value, budget, baseline: base, status }
  })
}
