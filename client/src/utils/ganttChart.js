// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Gantt chart elements (toolbar: Science → Gantt chart): tasks on a time
// axis, in sections, with milestones, dependencies, progress and markers
// such as today. Made in GanttEditorModal.
//
// The source is Mermaid's gantt syntax, so charts can be pasted from
// Markdown and AI agents already know it:
//
//   title Observing campaign
//   dateFormat YYYY-MM-DD
//   section Proposal
//   Write proposal   :done, prop, 2027-01-04, 3w
//   Submit           :milestone, after prop, 0d
//
// with additions: `dateFormat number` for charts in plain units (month 1, 2,
// …, as grant timelines are), `units` and `group` to name them (Month,
// grouped by 12 into Year 1, Year 2), a trailing `40%` for progress, and
// `marker` (and `today`) lines. Mermaid's other settings are read and left
// alone.
//
// Steps reveal the chart a task or a section at a time: each task's row is a
// diagramCore part (data-fx-at), so a deck needs only diagramDeckScript.

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const n1 = v => String(Math.round(v * 10) / 10)

export const GANTT_FIELDS = ['source', 'theme', 'labels', 'arrows', 'reveal', 'stepStart', 'dimPast']
const LIMITS = { source: 20000, tasks: 150, markers: 12 }
const FONT = 'Helvetica, Arial, sans-serif'
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAY = 86400000

// ---------- Dates, as days since 1970-01-01 (UTC, so no time zones or DST)

const dayOf = (y, m, d) => Date.UTC(y, m - 1, d) / DAY
const ymd = day => { const t = new Date(Math.round(day) * DAY); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), wd: t.getUTCDay() } }
function addMonths(day, n) {
  const whole = Math.floor(n), { y, m, d } = ymd(day)
  const base = Math.min(d, new Date(Date.UTC(y, m - 1 + whole + 1, 0)).getUTCDate())
  const out = dayOf(y, m + whole, base) + (day - Math.floor(day))
  return n === whole ? out : out + (n - whole) * 30.44
}

// A date format (YYYY, MM, DD, in any order with separators) as a reader
function dateReader(format) {
  const f = String(format || 'YYYY-MM-DD').trim()
  if (/^(number|x|plain|units?)$/i.test(f)) return null
  const order = []
  const src = f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/YYYY|MM|DD|M|D/g, t => { order.push(t[0]); return t.length === 4 ? '(\\d{4})' : '(\\d{1,2})' })
  if (!order.includes('Y')) return undefined
  const full = new RegExp('^' + src + '$'), noDay = order.includes('D') ? null : full
  return text => {
    const s = String(text).trim()
    let m = full.exec(s)
    // Also YYYY-MM-DD and YYYY-MM, whatever the format says
    const iso = /^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/.exec(s)
    if (!m && !iso) return null
    let y, mo, d
    if (m) { const v = {}; order.forEach((k, i) => { v[k] = +m[i + 1] }); y = v.Y; mo = v.M || 1; d = v.D || 1 }
    else { y = +iso[1]; mo = +iso[2]; d = iso[3] ? +iso[3] : 1 }
    if (noDay && !m) d = d || 1
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null
    const day = dayOf(y, mo, d)
    return ymd(day).d === d ? day : null
  }
}

// A duration: 3d, 2w, 1.5mo, 1y (dates), or a number of units (plain)
function readDuration(text, dated) {
  const m = /^(\d+(?:\.\d+)?)\s*(ms|s|m|h|d|w|mo|months?|M|y|years?|days?|weeks?)?$/.exec(String(text).trim())
  if (!m) return null
  const v = +m[1], u = m[2] || (dated ? 'd' : '')
  if (!dated) return { v, months: 0 }
  if (u === 'ms' || u === 's' || u === 'm' || u === 'h') return { v: v * { ms: 1 / DAY, s: 1 / 86400, m: 1 / 1440, h: 1 / 24 }[u], months: 0 }
  if (u === 'd' || /^days?$/.test(u)) return { v, months: 0 }
  if (u === 'w' || /^weeks?$/.test(u)) return { v: 7 * v, months: 0 }
  if (u === 'mo' || u === 'M' || /^months?$/.test(u)) return { v: 0, months: v }
  return { v: 0, months: 12 * v }
}

const TAGS = new Set(['done', 'active', 'crit', 'milestone'])
// Mermaid's keywords are lowercase, so a task called Today or Section is still a task
const IGNORED = /^(gantt|axisFormat|tickInterval|excludes|includes|weekday|weekend|displayMode|click|accTitle|accDescr|topAxis)\b/

// ---------- Reading the source: { tasks, sections, markers, … } or { error, line }

export function parseGantt(source) {
  const text = String(source ?? '')
  if (text.length > LIMITS.source) return { error: `That's ${text.length.toLocaleString('en-US')} characters; a chart can have up to ${LIMITS.source.toLocaleString('en-US')}.` }
  const out = { title: '', dated: true, units: '', group: null, sections: [], tasks: [], markers: [], inclusive: false, todayMarker: true }
  let read = dateReader('YYYY-MM-DD'), section = null
  const raw = []
  const lines = text.split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim(), at = i + 1
    if (!line || line.startsWith('%%') || line.startsWith('#') || line.startsWith('//')) continue
    const fail = msg => ({ error: `Line ${at}: ${msg}`, line: at })
    let m
    if ((m = /^title\s+(.*)$/.exec(line))) { out.title = m[1].trim().slice(0, 160); continue }
    if ((m = /^dateFormat\s+(.*)$/i.exec(line))) {
      const r = dateReader(m[1])
      if (r === undefined) return fail(`“${m[1].trim()}” isn't a date format I can read: use YYYY-MM-DD (or DD/MM/YYYY and the like), or number for plain units.`)
      read = r; out.dated = !!r
      continue
    }
    if ((m = /^units\s+(.*)$/.exec(line))) { out.units = m[1].trim().slice(0, 30); continue }
    if ((m = /^group\s+(\d+(?:\.\d+)?)\s+(.+)$/.exec(line))) { out.group = { every: +m[1], name: m[2].trim().slice(0, 30) }; continue }
    if (/^inclusiveEndDates\b/i.test(line)) { out.inclusive = true; continue }
    if ((m = /^todayMarker\s+(.*)$/i.exec(line))) { out.todayMarker = !/^off$/i.test(m[1].trim()); continue }
    if ((m = /^(today|marker)\s+(\S+)(?:\s+(.*))?$/.exec(line))) {
      if (out.markers.length >= LIMITS.markers) return fail(`up to ${LIMITS.markers} markers.`)
      out.markers.push({ when: m[2], label: (m[3] || (m[1].toLowerCase() === 'today' ? 'Today' : '')).slice(0, 40), today: m[1].toLowerCase() === 'today', line: at })
      continue
    }
    if ((m = /^section(?:\s+(.*))?$/.exec(line))) { section = { name: (m[1] || '').trim().slice(0, 80), index: out.sections.length }; out.sections.push(section); continue }
    if (IGNORED.test(line)) continue
    // The last colon, so a name can have one (Phase A: concept), as times have none
    if ((m = /^(.+?)\s*:\s*([^:]*)$/.exec(line))) {
      if (raw.length >= LIMITS.tasks) return fail(`a chart can have up to ${LIMITS.tasks} tasks.`)
      if (!section) { section = { name: '', index: 0 }; out.sections.push(section) }
      raw.push({ name: m[1].trim().slice(0, 120), meta: m[2].split(',').map(s => s.trim()).filter(Boolean), section: section.index, line: at })
      continue
    }
    return fail(`“${line.length > 40 ? line.slice(0, 39) + '…' : line}” isn't a task (Name : start, duration), a section or a setting.`)
  }
  if (!raw.length) return { error: 'No tasks yet: write one a line, like  Write proposal :a1, 2027-01-04, 3w' }

  // Each task's tags, id, progress, and what its start and end say
  const ids = new Map()
  for (const [k, r] of raw.entries()) {
    const t = { name: r.name, section: r.section, line: r.line, index: k, tags: new Set(), id: '', progress: null, after: [] }
    let meta = r.meta.slice()
    while (meta.length && TAGS.has(meta[0].toLowerCase())) t.tags.add(meta.shift().toLowerCase())
    const pct = meta.length && /^(\d+(?:\.\d+)?)\s*%$/.exec(meta[meta.length - 1])
    if (pct) { t.progress = Math.min(100, +pct[1]); meta.pop() }
    if (meta.length > 3) return { error: `Line ${r.line}: too many parts after the colon; write tags, then an id, a start and an end or duration.`, line: r.line }
    if (meta.length === 3) [t.id, t.start, t.end] = meta
    else if (meta.length === 2) [t.start, t.end] = meta
    else if (meta.length === 1) t.end = meta[0]
    else if (!t.tags.has('milestone')) return { error: `Line ${r.line}: ${r.name} needs a duration or an end, like :2w or :2027-01-04, 2027-02-01.`, line: r.line }
    if (t.id) {
      if (!/^[A-Za-z_][\w-]*$/.test(t.id)) return { error: `Line ${r.line}: “${t.id}” can't be an id; use letters, digits, - and _.`, line: r.line }
      if (ids.has(t.id)) return { error: `Line ${r.line}: the id ${t.id} is already line ${ids.get(t.id).line}'s.`, line: r.line }
      ids.set(t.id, t)
    }
    out.tasks.push(t)
  }

  // Their times, in order, as `after` and `until` may point ahead
  const state = new Map()
  const resolve = (t, chain = []) => {
    if (state.get(t) === 'done') return null
    if (state.get(t) === 'busy') return { error: `Line ${t.line}: ${[...chain, t].map(x => x.id || x.name).join(' → ')} go round in a circle.`, line: t.line }
    state.set(t, 'busy')
    const err = msg => ({ error: `Line ${t.line}: ${msg}`, line: t.line })
    const refs = (list, word) => {
      const found = []
      for (const id of list) {
        const u = ids.get(id)
        if (!u) return err(`there's no task with the id ${id} for ${word}.`)
        const e = resolve(u, [...chain, t])
        if (e) return e
        found.push(u)
      }
      return found
    }
    // Start: a date, after ids, or the end of the task before
    let m
    if (t.start == null) {
      const prev = out.tasks[t.index - 1]
      if (!prev) return err(`the first task needs a start, like :2027-01-04, 3w${out.dated ? '' : ' (or :0, 3)'}.`)
      const e = resolve(prev, [...chain, t]); if (e) return e
      t.s = prev.e
    } else if ((m = /^after\s+(.+)$/i.exec(t.start))) {
      const found = refs(m[1].trim().split(/\s+/), 'after')
      if (found.error) return found
      t.after = found
      t.s = Math.max(...found.map(u => u.e))
    } else {
      const v = out.dated ? read(t.start) : Number(t.start)
      if (v == null || !Number.isFinite(v)) return err(out.dated ? `“${t.start}” isn't a date in the chart's format.` : `“${t.start}” isn't a number (the chart counts in plain units).`)
      t.s = v
    }
    // End: a date, a duration, or until ids
    if (t.end == null) t.e = t.s
    else if ((m = /^until\s+(.+)$/i.exec(t.end))) {
      const found = refs(m[1].trim().split(/\s+/), 'until')
      if (found.error) return found
      t.e = Math.min(...found.map(u => u.s))
    } else {
      const v = out.dated ? read(t.end) : null
      if (v != null) t.e = v + (out.inclusive ? 1 : 0)
      else {
        const d = readDuration(t.end, out.dated)
        if (!d) return err(`“${t.end}” isn't ${out.dated ? 'a date or a duration (3d, 2w, 1mo)' : 'a number of units'}.`)
        t.e = (d.months ? addMonths(t.s, d.months) : t.s) + d.v
      }
    }
    if (t.e < t.s) return err(`${t.name} ends before it starts.`)
    if (t.tags.has('milestone')) t.e = t.s
    state.set(t, 'done')
    return null
  }
  for (const t of out.tasks) { const e = resolve(t); if (e) return e }
  for (const mk of out.markers) {
    const v = out.dated ? read(mk.when) : Number(mk.when)
    if (v == null || !Number.isFinite(v)) return { error: `Line ${mk.line}: “${mk.when}” isn't ${out.dated ? 'a date in the chart\'s format' : 'a number'}.`, line: mk.line }
    mk.at = v
  }
  if (!out.todayMarker) out.markers = out.markers.filter(mk => !mk.today)
  const span = Math.max(...out.tasks.map(t => t.e)) - Math.min(...out.tasks.map(t => t.s))
  if (out.dated && span > 366 * 60) return { error: `The tasks span ${Math.round(span / 365.25)} years; a chart can show up to 60.` }
  if (!out.dated && span > 2000) return { error: 'The tasks span more than 2,000 units; a chart can show up to that.' }
  return out
}

// ---------- The element's settings, checked

export function ganttModel(el) {
  const start = Math.round(Number(el?.stepStart))
  return {
    source: String(el?.source ?? ''),
    theme: el?.theme === 'light' ? 'light' : 'dark',
    labels: el?.labels === 'bar' ? 'bar' : 'left',
    arrows: el?.arrows !== false,
    reveal: el?.reveal === 'task' || el?.reveal === 'section' ? el.reveal : 'none',
    stepStart: start >= 1 && start <= 1000 ? start : 1,
    dimPast: !!el?.dimPast,
  }
}

const COLORS = {
  dark: { ink: '#e8ecf3', muted: 'rgba(232,236,243,0.62)', grid: 'rgba(255,255,255,0.13)', crit: '#ff6b6b', marker: '#ffb454', onBar: '#10131a',
    palette: ['#6ea8fe', '#f59f62', '#63d1a4', '#c79bff', '#f783ac', '#5fd3e6', '#e9c46a'] },
  light: { ink: '#222222', muted: 'rgba(34,34,34,0.6)', grid: 'rgba(0,0,0,0.12)', crit: '#d93838', marker: '#c2410c', onBar: '#ffffff',
    palette: ['#2f6fdb', '#d9692c', '#1f9e74', '#8a55d6', '#d6457f', '#1597ad', '#a87a05'] },
}

// ---------- The time axis: the domain rounded out to whole cells, and two
// rows of labels (months over days, years over months, …)

function niceStep(raw) {
  const p = 10 ** Math.floor(Math.log10(raw)), f = raw / p
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p
}

function dateAxis(lo, hi, plotW) {
  const span = Math.max(1, hi - lo)
  const top = [], bottom = [], grid = []
  const monthStart = (y, m) => dayOf(y, m, 1)
  let a, b
  const months = (from, to, cb) => { const { y, m } = ymd(from); for (let k = 0, s = monthStart(y, m); s < to; k++, s = monthStart(y, m + k)) { const d = ymd(s); cb(s, monthStart(y, m + k + 1), d.y, d.m - 1) } }
  const years = (from, to, cb) => { for (let y = ymd(from).y; dayOf(y, 1, 1) < to; y++) cb(dayOf(y, 1, 1), dayOf(y + 1, 1, 1), y) }
  if (span <= 50) {
    a = Math.floor(lo); b = Math.ceil(hi)
    const every = niceStep(Math.max(1, (b - a) / (plotW / 26)))
    for (let d = a; d < b; d++) { grid.push(d); if ((ymd(d).d - 1) % every === 0) bottom.push({ s: d, e: d + every, text: String(ymd(d).d), tick: every > 1 }) }
    months(a, b, (s, e, y, m) => top.push({ s, e, text: `${MONTHS[m]} ${y}` }))
  } else if (span <= 300) {
    a = Math.floor(lo) - ((ymd(lo).wd + 6) % 7); b = Math.ceil(hi); b += (7 - ((b - a) % 7)) % 7 // Mondays
    const every = Math.max(1, Math.ceil(((b - a) / 7) / (plotW / 30)))
    for (let d = a, k = 0; d < b; d += 7, k++) { grid.push(d); if (k % every === 0) bottom.push({ s: d, e: d + 7 * every, text: String(ymd(d).d), tick: every > 1 }) }
    months(a, b, (s, e, y, m) => top.push({ s, e, text: `${MONTHS[m]} ${y}` }))
  } else if (span <= 1600) {
    const l = ymd(lo), h = ymd(Math.ceil(hi) - 1e-9)
    a = monthStart(l.y, l.m); b = monthStart(h.y, h.m + 1)
    const n = Math.round((b - a) / 30.44), cell = plotW / n
    months(a, b, (s, e, y, m) => { grid.push(s); bottom.push({ s, e, text: cell >= 30 ? MONTHS[m] : cell >= 11 ? MONTHS[m][0] : '' }) })
    years(a, b, (s, e, y) => top.push({ s, e, text: String(y) }))
  } else {
    a = dayOf(ymd(lo).y, 1, 1); b = dayOf(ymd(Math.ceil(hi) - 1e-9).y + 1, 1, 1)
    const n = Math.round((b - a) / 365.25), cell = plotW / n
    if (cell >= 64) {
      years(a, b, (s, e, y) => { top.push({ s, e, text: String(y) }); for (let q = 0; q < 4; q++) { const qs = dayOf(y, 1 + 3 * q, 1); grid.push(qs); bottom.push({ s: qs, e: dayOf(y, 4 + 3 * q, 1), text: `Q${q + 1}` }) } })
    } else {
      const every = niceStep(Math.max(1, n / (plotW / 44)))
      years(a, b, (s, e, y) => { grid.push(s); if (y % every === 0) bottom.push({ s, e: every > 1 ? dayOf(y + every, 1, 1) : e, text: String(y), tick: every > 1 }) })
    }
  }
  return { lo: a, hi: b, top, bottom, grid }
}

function plainAxis(lo, hi, plotW, group) {
  const a = Math.floor(lo), b = Math.max(a + 1, Math.ceil(hi))
  const n = b - a, cell = plotW / n
  const every = cell >= 18 ? 1 : niceStep(18 / cell)
  const bottom = [], grid = [], top = []
  for (let k = a; k < b; k++) {
    grid.push(k)
    if ((k + 1) % every === 0 || every === 1) bottom.push({ s: k, e: k + every, text: String(k + 1), tick: every > 1 })
  }
  if (group && group.every > 0) {
    const g = group.every
    for (let s = Math.floor(a / g) * g, i = Math.floor(a / g) + 1; s < b; s += g, i++) top.push({ s: Math.max(a, s), e: Math.min(b, s + g), text: `${group.name} ${i}` })
  }
  return { lo: a, hi: b, top, bottom, grid, major: group && group.every > 0 ? top.map(t => t.s) : [] }
}

// ---------- Layout, in the chart's own px

const W = 900, PAD = 10, ROW = 28, BAR = 16, SEC = 24, HEAD = 20, TITLE = 30, FS = 13

const textW = (s, fs = FS) => [...String(s)].reduce((w, c) => w + (/[ilj.,:;'|!]/.test(c) ? 0.3 : /[mwMW@]/.test(c) ? 0.85 : /[A-Z0-9]/.test(c) ? 0.64 : 0.54), 0) * fs

export function layoutGantt(el) {
  const m = ganttModel(el)
  const p = parseGantt(m.source)
  if (p.error) return { error: p.error, line: p.line }
  const left = m.labels === 'left'
  const labelW = left ? Math.min(W * 0.38, Math.max(80, ...p.tasks.map(t => textW(t.name) + 14))) : 0
  const plotX = PAD + labelW, plotW = W - PAD - plotX
  const lo = Math.min(...p.tasks.map(t => t.s), ...p.markers.map(mk => mk.at)), hi0 = Math.max(...p.tasks.map(t => t.e), ...p.markers.map(mk => mk.at))
  const hi = hi0 > lo ? hi0 : lo + (p.dated ? 7 : 1)
  // Room after the last task for a label beside its bar
  let axis = p.dated ? dateAxis(lo, hi, plotW) : plainAxis(lo, hi, plotW, p.group)
  if (!left) {
    for (let k = 0; k < 3; k++) {
      const x = v => plotX + (v - axis.lo) / (axis.hi - axis.lo) * plotW
      const over = Math.max(0, ...p.tasks.map(t => x(t.e) + (t.tags.has('milestone') ? 10 : 6) + textW(t.name) - (W - PAD)))
      if (over <= 0) break
      const extra = over / plotW * (axis.hi - axis.lo) * 1.1
      axis = p.dated ? dateAxis(lo, hi + extra, plotW) : plainAxis(lo, hi + extra, plotW, p.group)
    }
  }
  const X = v => plotX + (v - axis.lo) / (axis.hi - axis.lo) * plotW
  let y = PAD + (p.title ? TITLE : 0)
  const headTop = y, hasTop = axis.top.length > 0
  y += HEAD * (hasTop ? 2 : 1) + 4
  const rows = [], bodyTop = y
  // Which step each part appears at
  let step = 0
  for (const sec of p.sections) {
    const tasks = p.tasks.filter(t => t.section === sec.index)
    if (!tasks.length) continue
    if (m.reveal === 'section') step++
    const color = COLORS[m.theme].palette[sec.index % COLORS[m.theme].palette.length]
    const first = m.reveal === 'task' ? step + 1 : step
    if (sec.name) { rows.push({ kind: 'section', name: sec.name, y, h: SEC, color, at: first, band: tasks.length }); y += SEC }
    for (const t of tasks) {
      if (m.reveal === 'task') step++
      rows.push({ kind: 'task', t, y, h: ROW, color, at: m.reveal === 'none' ? 0 : step })
      t.row = rows[rows.length - 1]
      y += ROW
    }
  }
  const bodyBottom = y
  return { m, p, W, H: y + PAD + (p.markers.some(mk => mk.label) ? 16 : 0), plotX, plotW, labelW, headTop, hasTop, bodyTop, bodyBottom, axis, X, rows, steps: m.reveal === 'none' ? 0 : step }
}

export function ganttBox(el) {
  const L = layoutGantt(el)
  return L.error ? { w: 520, h: 140 } : { w: L.W, h: L.H }
}

const idOf = el => 'gt' + String(el?.id || 'x').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40)

// The element as an <svg> filling its box. opts: deck (every row a part, shown
// by diagramCore's step script), step (as at that step; default all),
// standalone (with a size, for an image)
export function ganttSvg(el, opts = {}) {
  const L = layoutGantt(el)
  const theme = el?.theme === 'light' ? 'light' : 'dark', C = COLORS[theme]
  const sizeAttr = (w, h) => (opts.standalone ? ` width="${n1(w)}" height="${n1(h)}"` : '')
  if (L.error) {
    const w = 520, h = 140, warn = theme === 'dark' ? '#f5a524' : '#b45309'
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"${sizeAttr(w, h)} style="width:100%;height:100%;display:block;overflow:visible">` +
      `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="8" fill="none" stroke="${warn}" stroke-dasharray="6 4"/>` +
      `<text x="${w / 2}" y="${h / 2 - 6}" text-anchor="middle" font-family="${FONT}" font-size="15" font-weight="600" fill="${warn}">Gantt chart</text>` +
      `<text x="${w / 2}" y="${h / 2 + 16}" text-anchor="middle" font-family="${FONT}" font-size="12" fill="${C.ink}">${esc(L.error.length > 76 ? L.error.slice(0, 75) + '…' : L.error)}</text></svg>`
  }
  const { m, p, X, axis, rows } = L
  const prefix = idOf(el) + (opts.deck ? '' : opts.step != null ? 's' + opts.step : 'c')
  const at = opts.deck ? null : opts.step != null ? Math.max(0, Math.min(L.steps, opts.step)) : null
  const shown = r => at == null || r.at <= at
  const part = (r, inner) => (opts.deck && r.at > 0 ? `<g class="pxfx-part" data-fx-at="${r.at}">${inner}</g>` : shown(r) ? inner : '')
  const text = (x, y, s, { fs = FS, fill = C.ink, anchor = 'start', weight = 'normal', extra = '' } = {}) =>
    `<text x="${n1(x)}" y="${n1(y)}" font-family="${FONT}" font-size="${fs}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}"${extra}>${esc(s)}</text>`
  let out = ''
  // Title and the axis's labels
  if (p.title) out += text(L.W / 2, L.headTop - TITLE + 19, p.title, { fs: 17, weight: '600', anchor: 'middle' })
  const rowY = k => L.headTop + HEAD * k
  const bandRow = (cells, k, fs, weight) => cells.map(c => {
    const x0 = Math.max(L.plotX, X(c.s)), x1 = Math.min(L.plotX + L.plotW, X(c.e))
    if (x1 - x0 < 4 || !c.text || textW(c.text, fs) > x1 - x0 + 6) return ''
    // Every few cells, a label at the start of the one it names; else in the middle of its cell
    const fill = k === 0 && L.hasTop ? C.ink : C.muted
    return c.tick ? text(X(c.s) + 3, rowY(k) + HEAD - 6, c.text, { fs, fill, weight }) : text((x0 + x1) / 2, rowY(k) + HEAD - 6, c.text, { fs, anchor: 'middle', fill, weight })
  }).join('')
  if (L.hasTop) {
    out += bandRow(axis.top, 0, 12, '600')
    out += axis.top.slice(1).map(c => `<line x1="${n1(X(c.s))}" y1="${n1(rowY(0) + 3)}" x2="${n1(X(c.s))}" y2="${n1(rowY(1))}" stroke="${C.grid}"/>`).join('')
  }
  const tickRow = L.hasTop ? 1 : 0
  out += bandRow(axis.bottom, tickRow, 11, 'normal')
  if (!p.dated && p.units && L.labelW) out += text(L.plotX - 8, rowY(tickRow) + HEAD - 6, p.units, { fs: 11, fill: C.muted, anchor: 'end' })
  out += `<line x1="${n1(L.plotX)}" y1="${n1(L.bodyTop - 2)}" x2="${n1(L.plotX + L.plotW)}" y2="${n1(L.bodyTop - 2)}" stroke="${C.grid}" stroke-width="1.2"/>`
  // Grid: a line per cell, heavier where the top row changes
  const majors = new Set((axis.major || axis.top.map(c => c.s)).map(v => Math.round(v * 1000)))
  const tooDense = axis.grid.length > L.plotW / 6
  out += axis.grid.concat([axis.hi]).map(v => {
    const major = majors.has(Math.round(v * 1000)) || v === axis.lo || v === axis.hi
    if (tooDense && !major) return ''
    return `<line x1="${n1(X(v))}" y1="${n1(L.bodyTop - 2)}" x2="${n1(X(v))}" y2="${n1(L.bodyBottom)}" stroke="${C.grid}"${major ? ' stroke-width="1.2"' : ' stroke-opacity="0.6"'}/>`
  }).join('')
  // Rows
  for (const r of rows) {
    if (r.kind === 'section') {
      const band = `<rect x="${n1(PAD)}" y="${n1(r.y + 2)}" width="${n1(L.W - 2 * PAD)}" height="${n1(r.h - 4)}" rx="4" fill="${r.color}" fill-opacity="0.13"/>` +
        `<rect x="${n1(PAD)}" y="${n1(r.y + 2)}" width="4" height="${n1(r.h - 4)}" rx="2" fill="${r.color}"/>` +
        text(PAD + 12, r.y + r.h / 2 + 4.5, r.name, { fs: 12.5, weight: '700', fill: r.color, extra: ' letter-spacing="0.04em"' })
      out += part(r, band)
      continue
    }
    const t = r.t, cy = r.y + r.h / 2, x0 = X(t.s), x1 = X(t.e)
    const color = t.tags.has('crit') ? C.crit : r.color
    let g = ''
    const fade = ' class="pxgt-fade"'
    if (L.labelW) g += text(PAD + 4, cy + 4.5, t.name, { fill: t.tags.has('done') ? C.muted : C.ink })
    if (t.tags.has('milestone')) {
      const s = 7.5
      g += `<path class="pxgt-pop" d="M${n1(x0)} ${n1(cy - s)}L${n1(x0 + s)} ${n1(cy)}L${n1(x0)} ${n1(cy + s)}L${n1(x0 - s)} ${n1(cy)}Z" fill="${color}"${t.tags.has('done') ? ' fill-opacity="0.55"' : ''}/>`
      if (!L.labelW) g += text(x0 + s + 5, cy + 4.5, t.name, { extra: fade })
    } else {
      const w = Math.max(2, x1 - x0), yb = cy - BAR / 2
      const done = t.tags.has('done'), active = t.tags.has('active')
      const pr = t.progress != null ? t.progress / 100 : null
      let bar = `<rect x="${n1(x0)}" y="${n1(yb)}" width="${n1(w)}" height="${BAR}" rx="3.5" fill="${color}" fill-opacity="${pr != null ? 0.32 : done ? 0.5 : 1}"/>`
      if (pr) bar += `<rect x="${n1(x0)}" y="${n1(yb)}" width="${n1(Math.max(2, w * pr))}" height="${BAR}" rx="3.5" fill="${color}"/>`
      if (active) bar += `<rect x="${n1(x0 - 1.5)}" y="${n1(yb - 1.5)}" width="${n1(w + 3)}" height="${BAR + 3}" rx="4.5" fill="none" stroke="${C.ink}" stroke-width="1.5"/>`
      g += `<g class="pxgt-grow">${bar}</g>`
      if (!L.labelW) {
        const tw = textW(t.name)
        g += tw + 12 <= w && !done && pr == null
          ? text(x0 + 6, cy + 4.5, t.name, { fill: C.onBar, weight: '600', extra: fade })
          : text(x1 + 6, cy + 4.5, t.name, { fill: done ? C.muted : C.ink, extra: fade })
      }
    }
    out += part(r, g)
  }
  // Dependencies: an elbow from the end of each task it waits for
  if (m.arrows) {
    for (const r of rows) {
      if (r.kind !== 'task' || !r.t.after.length) continue
      const t = r.t, ty = r.y + r.h / 2, tx = X(t.s) - (t.tags.has('milestone') ? 8 : 0)
      for (const u of t.after) {
        const ur = u.row, uy = ur.y + ur.h / 2, ux = X(u.e) + (u.tags.has('milestone') ? 8 : 0)
        const down = ty > uy ? 1 : -1, ex = Math.max(ux + 6, Math.min(tx - 6, ux + 10))
        const d = ex <= tx - 4
          ? `M${n1(ux)} ${n1(uy)}H${n1(ex)}V${n1(ty)}H${n1(tx - 1)}`
          : `M${n1(ux)} ${n1(uy)}H${n1(ux + 6)}V${n1(uy + down * (ur.h / 2))}H${n1(tx - 10)}V${n1(ty)}H${n1(tx - 1)}`
        const head = `M${n1(tx - 1)} ${n1(ty)}l-6 -3.5v7z`
        const arrow = `<g class="pxgt-fade"><path d="${d}" fill="none" stroke="${C.muted}" stroke-width="1.2"/><path d="${head}" fill="${C.muted}"/></g>`
        out += part({ at: Math.max(r.at, ur.at) }, arrow)
      }
    }
  }
  // Markers, over everything
  for (const mk of p.markers) {
    const x = X(mk.at)
    out += `<line x1="${n1(x)}" y1="${n1(L.bodyTop - 6)}" x2="${n1(x)}" y2="${n1(L.bodyBottom)}" stroke="${C.marker}" stroke-width="1.6" stroke-dasharray="5 3"/>`
    if (mk.label) {
      const tw = textW(mk.label, 11) + 10, lx = Math.max(PAD, Math.min(L.W - PAD - tw, x - tw / 2))
      out += `<rect x="${n1(lx)}" y="${n1(L.bodyBottom + 2)}" width="${n1(tw)}" height="16" rx="8" fill="${C.marker}"/>` + text(lx + tw / 2, L.bodyBottom + 14, mk.label, { fs: 11, weight: '600', fill: C.onBar, anchor: 'middle' })
    }
  }
  const H = L.H
  return `<svg xmlns="http://www.w3.org/2000/svg" data-gt="${esc(prefix)}" viewBox="0 0 ${n1(L.W)} ${n1(H)}" preserveAspectRatio="xMidYMid meet"${sizeAttr(L.W, H)} style="width:100%;height:100%;display:block;overflow:visible">${out}</svg>`
}

// ---------- Steps

export function ganttStepCount(el) {
  if (ganttModel(el).reveal === 'none') return 0
  const L = layoutGantt(el)
  return L.error ? 0 : L.steps
}
// The chart's steps: [[slide step, chart step]]
export function ganttSteps(el) {
  if (el?.type !== 'gantt') return []
  const n = ganttStepCount(el), start = ganttModel(el).stepStart
  return Array.from({ length: n }, (_, i) => [start + i, i + 1]).filter(([s]) => s <= 1000)
}
export function ganttStepAt(el, slideStep) {
  let at = 0
  for (const [n, s] of ganttSteps(el)) if (n <= slideStep) at = s
  return at
}
export function ganttStepMarkers(slide) {
  let html = ''
  for (const el of slide?.elements || []) {
    const id = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
    for (const [n, s] of ganttSteps(el)) html += `<span class="fragment" data-fragment-index="${n}" data-fx-step="${id}" data-fx-step-at="${s}" aria-hidden="true" style="position:absolute;"></span>`
  }
  return html
}
export function hasGantt(presentation) {
  return (presentation?.slides || []).some(s => (s.elements || []).some(el => el.type === 'gantt'))
}

// The source as Mermaid draws it: without the lines and progress only
// Parallax reads, and with Mermaid's opening line
export function ganttMermaid(source) {
  const lines = String(source ?? '').split(/\r?\n/)
    .filter(l => !/^\s*(units|group|marker|today)\b/.test(l))
    .map(l => l.replace(/,\s*\d+(?:\.\d+)?\s*%\s*$/, ''))
  return 'gantt\n' + lines.map(l => (l.trim() ? '  ' + l.trim() : '')).join('\n').replace(/\n+$/, '') + '\n'
}

// ---------- Starting points

export const GANTT_TEMPLATES = [
  {
    key: 'research', name: 'Research project (a year)', source: `title A year of observing
dateFormat YYYY-MM-DD
section Proposal
Write proposal       :done, prop, 2027-01-04, 6w
Panel review         :done, review, after prop, 8w
Time awarded         :milestone, awarded, after review, 0d
section Observations
Observing run 1      :active, run1, 2027-04-12, 3w
Observing run 2      :run2, 2027-07-05, 3w
section Analysis
Data reduction       :crit, reduce, after run1, 10w, 40%
Modeling             :model, after reduce, 8w
section Paper
Draft                :draft, after model run2, 6w
Submit               :milestone, after draft, 0d
today 2027-05-17`,
  },
  {
    key: 'grant', name: 'Three-year grant (by month)', source: `title Project timeline
dateFormat number
units Month
group 12 Year
section Aim 1: Instrument
Design and build     :build, 0, 9
Commissioning        :comm, after build, 4
section Aim 2: Survey
Survey operations    :survey, after comm, 15
Data releases        :milestone, 20, 0
Final data release   :milestone, after survey, 0
section Aim 3: Science
Pipeline development :pipe, 3, 14
Analysis and papers  :crit, after pipe, 19
section Training
Student mentoring    :0, 36`,
  },
  {
    key: 'thesis', name: 'PhD thesis', source: `title PhD timeline
dateFormat YYYY-MM
section Coursework
Core courses         :done, courses, 2025-09, 2027-05
Qualifying exam      :milestone, done, quals, 2027-05, 0d
section Research
Project 1            :done, p1, 2026-01, 18mo
Project 2            :active, p2, after p1, 15mo, 60%
Project 3            :p3, after p2, 12mo
section Writing
Paper 1              :done, after p1, 4mo
Paper 2              :after p2, 4mo
Thesis               :crit, thesis, 2029-10, 7mo
Defense              :milestone, after thesis, 0d`,
  },
  {
    key: 'release', name: 'Software release (weeks)', source: `title Version 2.0
dateFormat YYYY-MM-DD
section Design
Requirements         :done, req, 2027-03-01, 1w
API design           :done, api, after req, 2w
section Build
Core library         :crit, active, core, after api, 3w
Command-line tool    :cli, after api, 2w
Documentation        :docs, after cli, 2w
section Release
Beta                 :milestone, beta, after core, 0d
User testing         :crit, test, after beta, 2w
Release 2.0          :milestone, after test docs, 0d
today 2027-04-05`,
  },
  {
    key: 'mission', name: 'Space mission phases', source: `title Mission lifecycle
dateFormat YYYY-MM-DD
section Formulation
Phase A: concept     :done, a, 2024-01-01, 18mo
Phase B: preliminary design :done, b, after a, 2y
section Implementation
Phase C: final design and build :active, c, after b, 30mo
Phase D: integration and launch :crit, d, after c, 18mo
Launch               :milestone, launch, after d, 0d
section Operations
Phase E: science operations :e, after launch, 5y
today 2027-03-01`,
  },
  {
    key: 'semester', name: 'Course semester (by week)', source: `title Fall semester
dateFormat number
units Week
section Lectures
Mechanics            :mech, 0, 5
Waves                :waves, after mech, 3
Thermodynamics       :thermo, after waves, 4
Review               :after thermo, 2
section Assessments
Midterm              :crit, milestone, 7, 0
Project              :proj, 6, 7
Final exam           :crit, milestone, 14, 0`,
  },
]

export function defaultGantt(dark = true) {
  return { source: GANTT_TEMPLATES[0].source, theme: dark ? 'dark' : 'light', labels: 'left', arrows: true, reveal: 'none', stepStart: 1, dimPast: false }
}
