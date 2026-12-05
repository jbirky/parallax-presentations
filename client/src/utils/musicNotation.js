// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Music notation elements (toolbar: Science → Music notation): a melody, a
// scale, a chord progression or a piano score, engraved on staves, revealed
// a measure or a line at a time, and played. Made in MusicEditorModal.
//
// The source is ABC notation, the plain-text format of folk-tune
// collections, which AI agents already write:
//
//   T:Twinkle, Twinkle
//   M:4/4
//   L:1/4
//   K:C
//   C C G G | A A G2 | F F E E | D D C2 |]
//   w: Twin-kle twin-kle lit-tle star, how I won-der what you are
//
// Read: the header (T: C: M: L: Q: K: V:), notes with accidentals, octaves
// and lengths, broken rhythm (> <), rests (z x Z), chords [CEG], ties,
// slurs, tuplets, bar lines, repeats and first and second endings, chord
// symbols ("Am7"), annotations ("^text"), decorations (staccato, accent,
// tenuto, fermata, trill, dynamics, crescendo and diminuendo), lyrics (w:),
// clefs (treble, bass, alto, tenor, treble-8), key and meter changes, and
// voices (V:), each a staff, braced as a grand staff when treble sits over
// bass. Grace notes, voice overlays (&) and other decorations are read and
// left out.
//
// Everything is drawn here, glyphs included, so the score looks the same on
// the canvas, in thumbnails, decks, PDF pages and PPTX. Steps reveal it a
// measure or a line at a time through diagramCore's parts (data-fx-at), so a
// deck needs only diagramDeckScript for them; playing it is musicRuntime,
// which the editor and decks share.

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const n1 = v => String(Math.round(v * 100) / 100)

export const MUSIC_FIELDS = ['source', 'theme', 'reveal', 'stepStart', 'dimPast', 'noteNames', 'player']
const LIMITS = { source: 20000, events: 2500, voices: 8 }
const FONT = 'Helvetica, Arial, sans-serif'
const SERIF = "'Times New Roman', Times, Georgia, serif"

export function musicModel(el) {
  const start = Math.round(Number(el?.stepStart))
  return {
    source: String(el?.source ?? ''),
    theme: el?.theme === 'light' ? 'light' : 'dark',
    reveal: el?.reveal === 'measure' || el?.reveal === 'line' ? el.reveal : 'none',
    stepStart: start >= 1 && start <= 1000 ? start : 1,
    dimPast: !!el?.dimPast,
    noteNames: el?.noteNames === 'letters' || el?.noteNames === 'solfege' ? el.noteNames : 'none',
    player: el?.player !== false,
  }
}

const COLORS = {
  dark: { ink: '#e8ecf3', muted: 'rgba(232,236,243,0.66)', hl: '#ffb454', names: '#8fc1ff' },
  light: { ink: '#1d1d1f', muted: 'rgba(29,29,31,0.62)', hl: '#d9692c', names: '#2f6fdb' },
}

// ---------- Time: ticks, 1920 to a whole note

const WHOLE = 1920
const LETTERS = 'CDEFGAB'
const SEMIS = [0, 2, 4, 5, 7, 9, 11]
const SHARPS = 'FCGDAEB'
const MODES = { '': 0, maj: 0, major: 0, ion: 0, ionian: 0, m: -3, min: -3, minor: -3, aeo: -3, aeolian: -3, dor: -2, dorian: -2, phr: -4, phrygian: -4, lyd: 1, lydian: 1, mix: -1, mixolydian: -1, loc: -5, locrian: -5 }
// Each clef: the diatonic step (octave × 7 + letter) on its bottom line, and
// the lowest staff position its key signature's sharps and flats sit at
const CLEFS = {
  treble: { bottom: 30, sharps: 3, flats: 1 },
  bass: { bottom: 18, sharps: 1, flats: -1 },
  alto: { bottom: 24, sharps: 2, flats: 0 },
  tenor: { bottom: 22, sharps: 1, flats: 2 },
}

class AbcError extends Error {
  constructor(message, line) { super(message); this.line = line }
}
const fail = (message, line) => { throw new AbcError(line ? `Line ${line}: ${message}` : message, line) }

function readKey(text, line) {
  const s = String(text || '').trim()
  const out = { fifths: 0, clef: null, octave: 0, name: s }
  const keep = []
  for (const tok of s.split(/\s+/).filter(Boolean)) {
    const c = tok.match(/^(?:clef=)?(treble|bass|alto|tenor|perc|none)(-8|\+8)?$/i) || tok.match(/^clef=([GFC])(-8|\+8)?$/i)
    if (c && (keep.length || !/^none$/i.test(tok))) {
      const name = c[1].toLowerCase()
      out.clef = name === 'g' || name === 'perc' || name === 'none' ? 'treble' : name === 'f' ? 'bass' : name === 'c' ? 'alto' : name
      out.octave = c[2] === '-8' ? -1 : c[2] === '+8' ? 1 : 0
      continue
    }
    if (/^[a-z]+=/i.test(tok)) continue // middle=, transpose=, stafflines= …
    keep.push(tok)
  }
  const rest = keep.join(' ')
  if (!rest || /^none$/i.test(rest)) return out
  if (/^HP$/i.test(rest)) { out.fifths = 2; return out }
  const m = rest.match(/^([A-G])([#b]?)\s*([A-Za-z]*)$/)
  if (!m) fail(`“${s}” isn’t a key: write K:G, K:Bb, K:F#m or K:D dor, say`, line)
  const tonic = m[1] + m[2]
  const mode = m[3].toLowerCase()
  const modeKey = mode in MODES ? mode : mode.slice(0, 3)
  if (!(modeKey in MODES)) fail(`“${m[3]}” isn’t a mode: use m, dor, phr, lyd, mix or loc`, line)
  // The major key with the same signature as this tonic in this mode
  const tonicFifths = { C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, 'F#': 6, 'C#': 7, F: -1, Bb: -2, Eb: -3, Ab: -4, Db: -5, Gb: -6, Cb: -7, 'G#': 8, 'D#': 9, 'A#': 10, Fb: -8 }[tonic]
  if (tonicFifths === undefined) fail(`“${tonic}” isn’t a key note`, line)
  const fifths = tonicFifths + MODES[modeKey]
  if (fifths > 7 || fifths < -7) fail(`${s} would need more than seven sharps or flats`, line)
  out.fifths = fifths
  return out
}

function readMeter(text, line) {
  const s = String(text || '').trim()
  if (!s || /^none$/i.test(s)) return { num: 0, den: 0, sym: null, ticks: 0 }
  if (s === 'C') return { num: 4, den: 4, sym: 'C', ticks: WHOLE }
  if (s === 'C|') return { num: 2, den: 2, sym: 'C|', ticks: WHOLE }
  const m = s.match(/^\(?([\d+]+)\)?\s*\/\s*(\d+)$/)
  if (!m) fail(`“${s}” isn’t a meter: write M:3/4, M:6/8, M:C or M:C|`, line)
  const num = m[1].split('+').reduce((a, b) => a + (+b || 0), 0), den = +m[2]
  if (!num || ![1, 2, 4, 8, 16, 32].includes(den) || num > 32) fail(`“${s}” isn’t a meter`, line)
  return { num, den, sym: null, text: m[1], ticks: WHOLE * num / den }
}

function readFraction(text, line, what) {
  const m = String(text || '').trim().match(/^(\d+)\s*\/\s*(\d+)$/)
  if (!m || !+m[1] || !+m[2]) fail(`“${text}” isn’t a note length for ${what}: write 1/8, say`, line)
  return WHOLE * +m[1] / +m[2]
}

function readTempo(text, line) {
  const s = String(text || '').trim()
  const label = (s.match(/"([^"]*)"/) || [])[1] || ''
  const body = s.replace(/"[^"]*"/g, '').trim()
  let m = body.match(/(\d+)\s*\/\s*(\d+)\s*=\s*(\d+)/)
  if (m) return { beat: WHOLE * +m[1] / +m[2], bpm: Math.max(20, Math.min(400, +m[3])), label, shown: true }
  m = body.match(/^(\d+)$/)
  if (m) return { beat: WHOLE / 4, bpm: Math.max(20, Math.min(400, +m[1])), label, shown: true }
  if (label) return { beat: WHOLE / 4, bpm: 100, label, shown: false }
  fail(`“${s}” isn’t a tempo: write Q:1/4=120`, line)
}

function voiceProps(text) {
  const s = String(text || '').trim()
  const id = (s.match(/^\S+/) || ['1'])[0]
  const name = (s.match(/\b(?:name|nm)\s*=\s*"([^"]*)"/) || s.match(/\b(?:name|nm)\s*=\s*(\S+)/) || [])[1]
  const short = (s.match(/\b(?:subname|snm)\s*=\s*"([^"]*)"/) || s.match(/\b(?:subname|snm)\s*=\s*(\S+)/) || [])[1]
  const clefM = s.replace(/"[^"]*"/g, '').match(/(?:^|\s)(?:clef\s*=\s*)?(treble|bass|alto|tenor)(-8|\+8)?(?=\s|$)/i)
  return { id, name, short, clef: clefM ? clefM[1].toLowerCase() : null, octave: clefM ? (clefM[2] === '-8' ? -1 : clefM[2] === '+8' ? 1 : 0) : null }
}

const DECOS = {
  '.': 'staccato', H: 'fermata', L: 'accent', M: 'mordent', P: 'mordent', T: 'trill', u: 'upbow', v: 'downbow', S: 'segno', O: 'coda', '~': 'roll',
}
const DECO_ALIAS = { emphasis: 'accent', '>': 'accent', 'invertedfermata': 'fermata', 'tr': 'trill', '<(': 'crescendo(', '<)': 'crescendo)', '>(': 'diminuendo(', '>)': 'diminuendo)' }
const DYNAMICS = new Set(['pppp', 'ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff', 'ffff', 'sfz', 'sf', 'fp', 'sfp', 'rfz'])

// A note's or rest's written value from its length in ticks: a plain value
// with dots, or null when it would need a tie
function noteValue(ticks) {
  for (const base of [WHOLE * 2, WHOLE, 960, 480, 240, 120, 60, 30]) {
    if (ticks === base) return { base, dots: 0 }
    if (ticks === base * 1.5) return { base, dots: 1 }
    if (ticks === base * 1.75) return { base, dots: 2 }
  }
  return null
}

// ---------- Reading the source

// The source as { title, subtitle, composer, tempo, meter, key, voices:
// [{ id, name, clef, lines: [{ items, lyrics, src }] }], score }, or { error, line }
export function parseMusic(source) {
  try { return readAbc(source) } catch (e) {
    if (e instanceof AbcError) return { error: e.message, line: e.line }
    throw e
  }
}

function readAbc(source) {
  const text = String(source ?? '')
  if (text.length > LIMITS.source) fail(`The source is longer than ${LIMITS.source.toLocaleString('en-US')} characters`)
  const rawLines = text.split(/\r?\n/)
  const out = { title: '', subtitle: '', composer: '', tempo: null, meter: { num: 4, den: 4, sym: null, ticks: WHOLE }, key: { fifths: 0, clef: null, octave: 0 }, unit: null, voices: [], braces: null, events: 0 }
  const voiceById = new Map()
  let inBody = false
  let unit = null, meter = null, key = null
  let cur = null // the voice being written
  let lastLine = null // its last music line, for w:
  let pending = '' // a line continued with a backslash
  let pendingAt = 0
  const getVoice = (id, props = {}) => {
    let v = voiceById.get(id)
    if (!v) {
      if (voiceById.size >= LIMITS.voices) fail(`A score can have at most ${LIMITS.voices} voices`)
      v = { id, name: '', short: '', clef: null, octave: 0, lines: [], key: null, meter: null, unit: null }
      voiceById.set(id, v); out.voices.push(v)
    }
    if (props.name) v.name = props.name
    if (props.short) v.short = props.short
    if (props.clef) { v.clef = props.clef; v.octave = props.octave || 0 }
    return v
  }
  const state = v => ({ unit: v.unit ?? unit, meter: v.meter ?? meter, key: v.key ?? key })

  for (let i = 0; i < rawLines.length; i++) {
    const lineNo = i + 1
    let raw = rawLines[i]
    if (/^\s*%%/.test(raw)) {
      const d = raw.trim().match(/^%%\s*(score|staves)\s+(.*)$/)
      if (d) out.braces = d[2]
      continue
    }
    raw = raw.replace(/(^|[^\\])%.*$/, '$1')
    if (!raw.trim()) { continue }
    const field = raw.match(/^\s*([A-Za-z]):(.*)$/)
    if (field && !pending) {
      const [, f, valueRaw] = field
      const value = valueRaw.trim()
      if (f === 'w' || f === 'W') {
        if (f === 'w') {
          if (!lastLine) fail('Lyrics (w:) need a line of music above them', lineNo)
          lastLine.lyrics = (lastLine.lyrics ? lastLine.lyrics + ' ' : '') + value
        }
        continue
      }
      if (!inBody) {
        if (f === 'T') { if (!out.title) out.title = value; else if (!out.subtitle) out.subtitle = value }
        else if (f === 'C') out.composer = out.composer ? out.composer + ', ' + value : value
        else if (f === 'M') meter = readMeter(value, lineNo)
        else if (f === 'L') unit = readFraction(value, lineNo, 'L:')
        else if (f === 'Q') out.tempo = readTempo(value, lineNo)
        else if (f === 'V') { const p = voiceProps(value); getVoice(p.id, p) }
        else if (f === 'K') {
          key = readKey(value, lineNo)
          inBody = true
        }
        continue
      }
      // In the body: a change from here on, or a voice to write in
      if (f === 'V') {
        const p = voiceProps(value)
        cur = getVoice(p.id, p)
        lastLine = null
        continue
      }
      if (!cur) cur = getVoice('1')
      if (f === 'K') { pushChange(cur, { k: 'key', key: readKey(value, lineNo) }, lineNo); continue }
      if (f === 'M') { pushChange(cur, { k: 'meter', meter: readMeter(value, lineNo) }, lineNo); continue }
      if (f === 'L') { cur.unit = readFraction(value, lineNo, 'L:'); continue }
      if (f === 'Q') { if (!out.tempo) out.tempo = readTempo(value, lineNo); continue }
      if (f === 'T' && !out.title) out.title = value
      continue
    }
    if (!inBody) {
      // Music before K: — take the header as finished
      if (!/^\s*[A-Za-z]:/.test(raw)) { inBody = true; key = key || { fifths: 0, clef: null, octave: 0 } }
      else continue
    }
    // A line of music, maybe starting [V:id]
    let body = raw
    const inlineV = body.match(/^\s*\[V:\s*([^\]]*)\]/)
    if (inlineV && !pending) {
      const p = voiceProps(inlineV[1])
      cur = getVoice(p.id, p)
      body = body.slice(inlineV[0].length)
    }
    if (!cur) cur = getVoice(out.voices[0]?.id || '1')
    if (/\\\s*$/.test(body)) {
      if (!pending) pendingAt = lineNo
      pending += body.replace(/\\\s*$/, ' ')
      continue
    }
    const at = pending ? pendingAt : lineNo
    body = pending + body
    pending = ''
    if (!body.trim()) continue
    const st = state(cur)
    const parsed = readMusicLine(body, at, cur, st, out)
    if (cur.pendingChanges) { parsed.items.unshift(...cur.pendingChanges); cur.pendingChanges = null }
    lastLine = { items: parsed.items, lyrics: '', at }
    cur.lines.push(lastLine)
  }
  if (!inBody && !out.voices.length) fail('There’s no music yet: after the header and K:, write notes such as C D E F | G2 G2 |')
  out.meter = meter || out.meter
  out.unit = unit
  out.key = key || out.key
  out.voices = out.voices.filter(v => v.lines.length)
  if (!out.voices.length) fail('There’s no music yet: after K:, write notes such as C D E F | G2 G2 |')
  for (const v of out.voices) if (!v.clef) { v.clef = out.key.clef || 'treble'; v.octave = out.key.octave || 0 }
  return out
}

function pushChange(voice, change, line) {
  change.line = line
  if (change.k === 'key') voice.key = change.key
  if (change.k === 'meter') voice.meter = change.meter
  ;(voice.pendingChanges = voice.pendingChanges || []).push(change)
}

// One line of music into items: notes and chords { k: 'note', notes, dur,
// written, … }, rests { k: 'rest' }, bars { k: 'bar', type, ending }, and
// key and meter changes
function readMusicLine(body, line, voice, st, out) {
  const items = []
  let unit = st.unit ?? (st.meter && st.meter.ticks && st.meter.ticks < WHOLE * 0.75 ? WHOLE / 16 : WHOLE / 8)
  let i = 0
  let gap = true // whitespace before the next note: a beam breaks there
  let decos = [], chordSym = null, annots = [], slurs = 0
  let tuplet = null // { p, q, left }
  let broken = 0 // the next note's length × this, from > or <
  let last = null // the last note or rest, for ties, slurs and > <
  const s = body
  const take = () => { const d = { decos, chordSym, annots, slurs }; decos = []; chordSym = null; annots = []; slurs = 0; return d }
  const readLength = () => {
    let m = s.slice(i).match(/^(\d*)(\/+)?(\d*)/)
    let num = 1, den = 1
    if (m && m[0]) {
      if (m[1]) num = +m[1]
      if (m[2]) {
        if (m[3]) den = +m[3]
        else den = Math.pow(2, m[2].length)
        if (m[2].length > 1 && m[3]) den = +m[3] * Math.pow(2, m[2].length - 1)
      }
      i += m[0].length
    }
    if (!num || !den) fail(`“${m[0]}” isn’t a note length`, line)
    return num / den
  }
  const readPitch = () => {
    let acc = null
    const am = s.slice(i).match(/^(\^\^|\^|__|_|=)/)
    if (am) { acc = { '^^': 2, '^': 1, '__': -2, '_': -1, '=': 0 }[am[1]]; i += am[1].length }
    const c = s[i]
    if (!c || !/[A-Ga-g]/.test(c)) fail(`an accidental needs a note after it`, line)
    i++
    let octave = c === c.toUpperCase() ? 4 : 5
    while (s[i] === ',' || s[i] === "'") { octave += s[i] === "'" ? 1 : -1; i++ }
    const letter = LETTERS.indexOf(c.toUpperCase())
    return { step: octave * 7 + letter, acc, letter, octave }
  }
  const tupletScale = () => {
    if (!tuplet) return 1
    const f = tuplet.q / tuplet.p
    tuplet.left--
    const t = tuplet
    if (tuplet.left <= 0) tuplet = null
    return { f, t }
  }
  const addEvent = (ev, mult) => {
    // Broken rhythm, then a tuplet's share
    if (broken) { mult *= broken; broken = 0 }
    let written = unit * mult
    let dur = written
    const tp = tupletScale()
    if (tp !== 1) { dur = written * tp.f; ev.tuplet = tp.t; if (!tp.t.first) tp.t.first = ev; tp.t.last = ev }
    ev.written = Math.round(written)
    ev.dur = Math.round(dur)
    if (ev.dur <= 0) fail('a note is too short to write', line)
    ev.gap = gap
    gap = false
    Object.assign(ev, take())
    items.push(ev)
    out.events++
    if (out.events > LIMITS.events) fail(`A score can have at most ${LIMITS.events.toLocaleString('en-US')} notes and rests`, line)
    last = ev
    return ev
  }
  while (i < s.length) {
    const c = s[i]
    if (c === ' ' || c === '\t') { gap = true; i++; continue }
    if (c === '`' || c === '$' || c === '*' || c === '\\') { i++; continue }
    if (c === 'y') { gap = true; i++; continue }
    if (c === '"') {
      const j = s.indexOf('"', i + 1)
      if (j < 0) fail('a quoted chord symbol or annotation is never closed', line)
      const t = s.slice(i + 1, j)
      if (/^[\^_<>@]/.test(t)) annots.push({ where: t[0] === '_' ? 'below' : 'above', text: t.slice(1) })
      else if (t.trim()) chordSym = t.trim()
      i = j + 1
      continue
    }
    if (c === '!' || (c === '+' && s.indexOf('+', i + 1) > i)) {
      const j = s.indexOf(c, i + 1)
      if (j < 0) fail(`a decoration that starts with ${c} is never closed`, line)
      const name = s.slice(i + 1, j).trim()
      decos.push(DECO_ALIAS[name] || name)
      i = j + 1
      continue
    }
    if (DECOS[c]) { decos.push(DECOS[c]); i++; continue }
    if (c === '{') {
      const j = s.indexOf('}', i)
      if (j < 0) fail('grace notes in { are never closed', line)
      i = j + 1
      continue
    }
    if (c === '(') {
      const tm = s.slice(i).match(/^\((\d)(?::(\d)?)?(?::(\d))?/)
      if (tm) {
        const p = +tm[1]
        if (p < 2) fail(`(${p} isn’t a tuplet`, line)
        const compound = st.meter && st.meter.den === 8 && st.meter.num % 3 === 0 && st.meter.num > 3
        const q = tm[2] ? +tm[2] : ({ 2: 3, 3: 2, 4: 3, 6: 2, 8: 3 }[p] || (compound ? 3 : 2))
        const r = tm[3] ? +tm[3] : p
        tuplet = { p, q, left: r, n: p }
        i += tm[0].length
        continue
      }
      slurs++
      i++
      continue
    }
    if (c === ')') {
      if (last) last.slurEnd = (last.slurEnd || 0) + 1
      i++
      continue
    }
    if (c === '-') { if (last && last.k === 'note') last.tie = true; i++; continue }
    if (c === '>' || c === '<') {
      let n = 0
      while (s[i] === c) { n++; i++ }
      const f = [0, 0.5, 0.25, 0.125][n] || 0.125
      if (!last || last.k === 'bar') fail(`${c} needs a note before it`, line)
      // The note before is lengthened (>) or shortened (<), the next the other way
      const before = c === '>' ? 2 - f : f, after = c === '>' ? f : 2 - f
      const scale = ev => { ev.written = Math.round(ev.written * before); ev.dur = Math.round(ev.dur * before) }
      scale(last)
      broken = after
      continue
    }
    if (c === '&') fail('voice overlays (&) can’t be drawn yet: write the second voice under V: of its own', line)
    if (c === '[' && /^\[[A-Za-z]:/.test(s.slice(i))) {
      const j = s.indexOf(']', i)
      if (j < 0) fail('an inline field [K:…] is never closed', line)
      const f = s[i + 1], v = s.slice(i + 3, j)
      if (f === 'K') items.push({ k: 'key', key: readKey(v, line) })
      else if (f === 'M') items.push({ k: 'meter', meter: readMeter(v, line) })
      else if (f === 'L') unit = readFraction(v, line, 'L:')
      i = j + 1
      continue
    }
    // Bars, repeats and endings
    if (c === '|' || c === ':' || (c === '[' && (s[i + 1] === '|' || /\d/.test(s[i + 1] || '')))) {
      if (c === '[' && /\d/.test(s[i + 1])) {
        // [1 starts an ending: on the bar before it
        const m = s.slice(i).match(/^\[(\d+(?:[,-]\d+)*)/)
        i += m[0].length
        const prev = items[items.length - 1]
        if (prev && prev.k === 'bar') prev.ending = m[1]
        else items.push({ k: 'bar', type: '', ending: m[1] })
        gap = true
        continue
      }
      const m = s.slice(i).match(/^(:*\[?\|+\]?:*|:+)/)
      let type = m[0]
      i += type.length
      const em = s.slice(i).match(/^\s?(\d+(?:[,-]\d+)*)/)
      let ending = null
      if (em && /[|\]]$/.test(type.replace(/:+$/, ''))) { ending = em[1]; i += em[0].length }
      const norm = type.startsWith(':') && type.endsWith(':') ? '::'
        : type.startsWith(':') ? ':|' : type.endsWith(':') ? '|:'
          : type === '||' ? '||' : type === '|]' || type === '||]' ? '|]' : type === '[|' ? '[|' : '|'
      items.push({ k: 'bar', type: norm, ending })
      last = null
      gap = true
      continue
    }
    if (c === '[') {
      // A chord
      i++
      const notes = []
      let mult = null
      let tieAll = false
      while (i < s.length && s[i] !== ']') {
        if (s[i] === ' ') { i++; continue }
        if (s[i] === '-') { if (notes.length) notes[notes.length - 1].tie = true; i++; continue }
        if (s[i] === '!' || s[i] === '.' ) { if (s[i] === '!') { const j = s.indexOf('!', i + 1); decos.push(s.slice(i + 1, j)); i = j + 1 } else { decos.push('staccato'); i++ } continue }
        const p = readPitch()
        const len = readLength()
        if (mult === null) mult = len
        notes.push(p)
      }
      if (s[i] !== ']') fail('a chord in [ is never closed', line)
      i++
      if (!notes.length) fail('a chord needs notes', line)
      mult = (mult ?? 1) * readLength()
      if (s[i] === '-') { tieAll = true; i++ }
      const ev = addEvent({ k: 'note', notes }, mult)
      if (tieAll || notes.every(n => n.tie)) ev.tie = true
      continue
    }
    if (/[\^_=A-Ga-g]/.test(c)) {
      const p = readPitch()
      const mult = readLength()
      addEvent({ k: 'note', notes: [p] }, mult)
      continue
    }
    if (c === 'z' || c === 'x') {
      i++
      const mult = readLength()
      addEvent({ k: 'rest', invisible: c === 'x' }, mult)
      continue
    }
    if (c === 'Z' || c === 'X') {
      i++
      const m = s.slice(i).match(/^\d+/)
      const n = m ? +m[0] : 1
      if (m) i += m[0].length
      if (n > 64) fail('a multi-measure rest can be at most 64 measures', line)
      for (let k = 0; k < n; k++) {
        if (k > 0) items.push({ k: 'bar', type: '|' })
        items.push({ k: 'rest', bar: true, invisible: c === 'X', written: 0, dur: 0, gap: true, decos: [], annots: [] })
      }
      last = null
      continue
    }
    if (c === ']') { i++; continue }
    fail(`“${c}” isn’t part of ABC notation`, line)
  }
  // Decorations left at the line's end belong to its last note (a hairpin's end, say)
  if (decos.length && last && last.k !== 'bar') last.decos = [...(last.decos || []), ...decos]
  return { items }
}

// ---------- Measures and pitches

// The parsed score as measures: per voice, per line, a list of
// { events, open, close, ending, changes } with each event's onset (ticks
// from the measure's start), its MIDI notes and its written value
export function scoreOf(p) {
  const voices = p.voices.map(v => {
    let key = p.key.fifths, meter = p.meter
    const clef = v.clef in CLEFS ? v.clef : 'treble'
    const lines = []
    let clefNow = clef, octaveNow = v.octave || 0
    for (const line of v.lines) {
      const measures = []
      // A clef named in a K: at the line's start: this line's and after
      for (const it of line.items) {
        if (it.k !== 'key' && it.k !== 'meter') break
        if (it.k === 'key' && it.key.clef) { clefNow = it.key.clef in CLEFS ? it.key.clef : 'treble'; octaveNow = it.key.octave || 0 }
      }
      let m = null
      const fresh = () => ({ events: [], open: null, close: null, ending: null, changes: [], key, meter, t: 0, line: line.at })
      m = fresh()
      let alter = {}
      for (const it of line.items) {
        if (it.k === 'key') {
          key = it.key.fifths
          m.key = key
          m.changes.push({ k: 'key', fifths: key })
          continue
        }
        if (it.k === 'meter') {
          meter = it.meter
          m.meter = meter
          m.changes.push({ k: 'meter', meter })
          continue
        }
        if (it.k === 'bar') {
          if (!m.events.length) {
            // A bar before any notes: the measure's opening bar
            if (measures.length && !m.changes.length) {
              const prev = measures[measures.length - 1]
              // Two bars in a row: the second wins as the close (e.g. |] after |)
              if (it.type !== '|' || !prev.close) prev.close = mergeBars(prev.close, it.type)
              if (it.ending) m.ending = it.ending
              if (it.type === '::' || it.type === '|:') m.open = '|:'
              continue
            }
            m.open = it.type === '::' ? '|:' : it.type === ':|' ? null : it.type
            if (it.ending) m.ending = it.ending
            continue
          }
          m.close = it.type === '::' ? ':|' : it.type
          measures.push(m)
          m = fresh()
          alter = {}
          if (it.type === '::' || it.type === '|:') m.open = '|:'
          if (it.ending) m.ending = it.ending
          continue
        }
        const ev = { ...it, t: m.t }
        if (it.k === 'note') {
          ev.midis = it.notes.map(n => {
            const k = n.step
            if (n.acc !== null) alter[k] = n.acc
            const a = alter[k] ?? keyAlter(key, n.letter)
            return 12 * (Math.floor(n.step / 7) + 1) + SEMIS[n.letter] + a + 12 * octaveNow
          })
        }
        m.events.push(ev)
        m.t += it.dur
      }
      if (m.events.length || m.changes.length) measures.push(m)
      lines.push({ measures, lyrics: line.lyrics, at: line.at, clef: clefNow, octave: octaveNow })
    }
    return { id: v.id, name: v.name, short: v.short, clef, octave: v.octave || 0, lines }
  })
  // Bar rests fill their measure
  for (const v of voices) for (const line of v.lines) for (const m of line.measures) {
    const bar = m.events.find(e => e.bar)
    if (bar) { const len = m.meter.ticks || WHOLE; bar.dur = len; m.t = len }
  }
  return voices
}

function mergeBars(a, b) {
  if (!a || a === '|') return b
  if (a === ':|' && b === '|:') return '::'
  return b === '|' ? a : b
}

function keyAlter(fifths, letter) {
  const name = LETTERS[letter]
  if (fifths > 0) return SHARPS.indexOf(name) < fifths ? 1 : 0
  if (fifths < 0) return SHARPS.split('').reverse().join('').indexOf(name) < -fifths ? -1 : 0
  return 0
}

// ---------- Glyphs, in staff spaces with y down, drawn at (x, y) scaled by sp

// A path in staff spaces, absolute commands only, moved to (x, y) and scaled by k
function P(d, x, y, k) {
  const tokens = d.match(/[MLCSQTHVAZ]|-?\d*\.?\d+/g) || []
  let out = '', cmd = '', args = []
  const flush = () => {
    if (!cmd) return
    if (cmd === 'Z') { out += 'Z'; return }
    const nums = args.map(Number)
    const parts = []
    if (cmd === 'H') nums.forEach(v => parts.push(n1(x + v * k)))
    else if (cmd === 'V') nums.forEach(v => parts.push(n1(y + v * k)))
    else if (cmd === 'A') for (let i = 0; i + 6 < nums.length + 1; i += 7) parts.push(n1(nums[i] * k), n1(nums[i + 1] * k), nums[i + 2], nums[i + 3], nums[i + 4], n1(x + nums[i + 5] * k), n1(y + nums[i + 6] * k))
    else for (let i = 0; i + 1 < nums.length; i += 2) parts.push(n1(x + nums[i] * k), n1(y + nums[i + 1] * k))
    out += cmd + parts.join(' ')
  }
  for (const t of tokens) {
    if (/[A-Z]/.test(t)) { flush(); cmd = t; args = [] } else args.push(t)
  }
  flush()
  return out
}

// A G clef: origin at its left on the G line
const G_CLEF = 'M1.47 0.28 C1.07 0.42 0.83 0.06 0.95 -0.28 C1.07 -0.62 1.52 -0.72 1.86 -0.5 C2.32 -0.2 2.33 0.52 1.88 0.9 C1.38 1.32 0.52 1.24 0.16 0.66 C-0.24 0.02 0.06 -0.84 0.78 -1.42 C1.18 -1.74 1.5 -2.1 1.64 -2.62 C1.8 -3.2 1.74 -3.86 1.5 -4.2 C1.4 -4.34 1.3 -4.3 1.16 -4.16 C0.78 -3.76 0.66 -3.02 0.86 -2.24 L1.62 1.8 C1.7 2.24 1.5 2.62 1.04 2.66 C0.66 2.7 0.42 2.44 0.46 2.16 ' +
  'L0.62 2.16 C0.62 2.38 0.84 2.52 1.06 2.48 C1.36 2.42 1.48 2.12 1.42 1.8 L0.64 -2.24 C0.44 -3.1 0.62 -3.96 1.12 -4.46 C1.36 -4.7 1.56 -4.62 1.7 -4.36 C2.02 -3.76 2.0 -3.02 1.82 -2.48 C1.62 -1.94 1.24 -1.56 0.92 -1.28 C0.36 -0.8 0.18 -0.14 0.46 0.42 C0.74 0.98 1.42 1.04 1.8 0.72 C2.12 0.44 2.06 -0.06 1.76 -0.26 C1.48 -0.44 1.12 -0.32 1.08 -0.06 C1.04 0.16 1.2 0.24 1.47 0.28 Z'
// An F clef: origin at its left on the F line
const F_CLEF = 'M0.08 0 C0.04 -0.62 0.56 -1.02 1.18 -1.02 C2.04 -1.02 2.6 -0.44 2.6 0.36 C2.6 1.5 1.62 2.4 0.18 3.0 L0.12 2.88 C1.26 2.28 1.98 1.4 1.98 0.36 C1.98 -0.36 1.66 -0.84 1.12 -0.84 C0.76 -0.84 0.5 -0.66 0.44 -0.42 C0.86 -0.62 1.0 -0.1 0.74 0.16 C0.52 0.38 0.12 0.32 0.08 0 Z'
// A C clef: origin at its left on the C line
const C_CLEF = 'M0 -2 H0.46 V2 H0 Z M0.66 -2 H0.82 V-0.08 C1.0 -0.2 1.14 -0.46 1.22 -0.8 C1.3 -0.4 1.5 -0.24 1.76 -0.24 C2.12 -0.24 2.22 -0.76 2.22 -1.24 C2.22 -1.7 2.04 -1.86 1.8 -1.86 C1.62 -1.86 1.5 -1.78 1.48 -1.68 C1.7 -1.68 1.82 -1.52 1.78 -1.32 C1.74 -1.08 1.44 -1.02 1.3 -1.2 C1.14 -1.44 1.32 -2.02 1.86 -2.02 C2.46 -2.02 2.84 -1.66 2.84 -1.22 C2.84 -0.56 2.32 -0.1 1.72 -0.1 C1.5 -0.1 1.36 -0.14 1.26 -0.2 L1.12 0 L1.26 0.2 C1.36 0.14 1.5 0.1 1.72 0.1 C2.32 0.1 2.84 0.56 2.84 1.22 C2.84 1.66 2.46 2.02 1.86 2.02 C1.32 2.02 1.14 1.44 1.3 1.2 C1.44 1.02 1.74 1.08 1.78 1.32 C1.82 1.52 1.7 1.68 1.48 1.68 C1.5 1.78 1.62 1.86 1.8 1.86 C2.04 1.86 2.22 1.7 2.22 1.24 C2.22 0.76 2.12 0.24 1.76 0.24 C1.5 0.24 1.3 0.4 1.22 0.8 C1.14 0.46 1.0 0.2 0.82 0.08 V2 H0.66 Z'
const SHARP = 'M-0.32 -1.2 H-0.2 V1.34 H-0.32 Z M0.2 -1.34 H0.32 V1.2 H0.2 Z M-0.56 -0.3 L0.56 -0.62 V-0.26 L-0.56 0.06 Z M-0.56 0.62 L0.56 0.3 V0.66 L-0.56 0.98 Z'
const FLAT = 'M-0.38 -1.9 H-0.26 V0.06 C-0.06 -0.26 0.26 -0.4 0.46 -0.24 C0.7 -0.04 0.56 0.36 0.2 0.62 L-0.38 1.04 Z M-0.26 0.82 L0.08 0.54 C0.34 0.32 0.4 0.04 0.28 -0.06 C0.14 -0.18 -0.12 -0.02 -0.26 0.24 Z'
const NATURAL = 'M-0.34 -1.36 H-0.22 V0.52 H-0.34 Z M0.22 -0.52 H0.34 V1.36 H0.22 Z M-0.34 -0.26 L0.34 -0.46 V-0.14 L-0.34 0.06 Z M-0.34 0.46 L0.34 0.26 V0.58 L-0.34 0.78 Z'
const DOUBLE_SHARP = 'M-0.44 -0.44 L-0.14 -0.44 L0 -0.18 L0.14 -0.44 L0.44 -0.44 L0.44 -0.14 L0.18 0 L0.44 0.14 L0.44 0.44 L0.14 0.44 L0 0.18 L-0.14 0.44 L-0.44 0.44 L-0.44 0.14 L-0.18 0 L-0.44 -0.14 Z'
const QUARTER_REST = 'M0.12 -1.46 L0.84 -0.56 C0.5 -0.28 0.34 0.1 0.66 0.5 L0.94 0.84 C0.62 0.68 0.22 0.72 0.26 1.08 C0.28 1.3 0.42 1.46 0.52 1.54 C0.2 1.44 -0.1 1.14 -0.02 0.8 C0.04 0.5 0.34 0.42 0.6 0.48 L0.04 -0.18 C0.38 -0.46 0.5 -0.8 0.22 -1.18 Z'
const REST_HOOK = 'M0.82 -0.62 C0.6 -0.3 0.3 -0.2 0.06 -0.24 C0.1 -0.04 0.26 0.02 0.4 0.0 C0.58 -0.02 0.72 -0.16 0.8 -0.32 Z'
const FLAG_UP = 'M0 0 C0.06 0.62 0.48 0.92 0.8 1.34 C1.16 1.8 1.2 2.42 0.92 2.96 C1.06 2.4 0.94 1.94 0.6 1.62 C0.38 1.42 0.16 1.3 0 1.24 Z'
const FERMATA = 'M-0.9 0 C-0.86 -0.62 -0.44 -0.98 0 -0.98 C0.44 -0.98 0.86 -0.62 0.9 0 L0.8 0 C0.72 -0.44 0.4 -0.7 0 -0.7 C-0.4 -0.7 -0.72 -0.44 -0.8 0 Z'

function ellipse(cx, cy, rx, ry, rot) {
  const a = rot * Math.PI / 180, ux = Math.cos(a) * rx, uy = Math.sin(a) * rx
  return `M${n1(cx - ux)} ${n1(cy - uy)}A${n1(rx)} ${n1(ry)} ${rot} 1 0 ${n1(cx + ux)} ${n1(cy + uy)}A${n1(rx)} ${n1(ry)} ${rot} 1 0 ${n1(cx - ux)} ${n1(cy - uy)}Z`
}

// ---------- Layout, in the score's own px

const SP = 10 // a staff space
const MAXW = 900, PAD = 8
const HEAD_RX = 0.6, STEM_W = 0.12

const textW = (s, fs) => [...String(s)].reduce((w, c) => w + (/[ilj.,:;'|!]/.test(c) ? 0.3 : /[mwMW@]/.test(c) ? 0.85 : /[A-Z0-9#]/.test(c) ? 0.64 : 0.54), 0) * fs

function springFor(gap) {
  return SP * Math.max(1.5, 1.9 + 1.1 * Math.log2(Math.max(30, gap) / 120))
}

// Lyrics: one per note (not rests, not the far ends of ties), from a w: line
function syllables(text) {
  const out = []
  const s = String(text || '')
  const re = /(\|)|(\*)|(_)|(-)|([^\s|*_-]+)/g
  let m, prevHyphen = false
  while ((m = re.exec(s))) {
    if (m[1]) { out.push({ bar: true }); continue }
    if (m[2]) { out.push({ text: '' }); continue }
    if (m[3]) { out.push({ hold: true }); continue }
    if (m[4]) {
      // A hyphen after a syllable joins it to the next; a second one skips a note
      if (prevHyphen) out.push({ text: '' })
      if (out.length) out[out.length - 1].hyphen = true
      prevHyphen = true
      continue
    }
    out.push({ text: m[5].replace(/~/g, ' ').replace(/\\-/g, '-') })
    prevHyphen = false
    continue
  }
  return out
}

function assignLyrics(line) {
  if (!line.lyrics) return
  const syl = syllables(line.lyrics)
  let k = 0
  const notes = []
  line.measures.forEach((m, mi) => m.events.forEach(e => { if (e.k === 'note') notes.push({ e, mi }) }))
  let tiedFrom = false
  for (let n = 0; n < notes.length && k < syl.length; n++) {
    const { e, mi } = notes[n]
    if (tiedFrom) { tiedFrom = e.tie; continue }
    tiedFrom = !!e.tie
    let s = syl[k]
    if (s.bar) {
      // Skip to the next measure's first note
      k++
      if (n > 0 && notes[n - 1].mi === mi) { while (n < notes.length && notes[n].mi === mi) n++; n--; continue }
      s = syl[k]
      if (!s) break
    }
    if (s.hold) { k++; continue }
    if (s.text) e.lyric = { text: s.text, hyphen: !!s.hyphen }
    k++
  }
}

const SOLFEGE = ['do', 're', 'mi', 'fa', 'sol', 'la', 'ti']

// The whole score laid out: systems of staves, each measure's notes placed
export function layoutMusic(el) {
  const m = musicModel(el)
  const p = parseMusic(m.source)
  if (p.error) return { error: p.error, line: p.line }
  const voices = scoreOf(p)
  for (const v of voices) for (const line of v.lines) assignLyrics(line)
  const nSystems = Math.max(...voices.map(v => v.lines.length))
  const nameW = Math.max(0, ...voices.map(v => v.name ? textW(v.name, 12) + 10 : 0))
  const multi = voices.length > 1
  const brace = voices.length === 2 && voices[0].clef !== 'bass' && voices[1].clef === 'bass' || (multi && /\{/.test(p.braces || ''))
  const lead = PAD + (multi ? SP * 1.4 : 0)

  // Each system's measures, aligned across voices
  const systems = []
  let measureNo = 0
  const firstMeasureLen = voices[0].lines[0]?.measures[0]?.t || 0
  const pickup = p.meter.ticks && firstMeasureLen && firstMeasureLen < p.meter.ticks && voices[0].lines[0].measures.length > 1
  if (!pickup) measureNo = 1
  let key = p.key.fifths, meter = p.meter
  for (let si = 0; si < nSystems; si++) {
    const staves = voices.map(v => v.lines[si] || { measures: [] })
    const nM = Math.max(...staves.map(s => s.measures.length))
    // A key or meter change at the system's start goes in its header
    let meterChanged = false
    for (const st of staves) {
      const first = st.measures[0]
      if (!first || !first.changes.length) continue
      for (const ch of first.changes) { if (ch.k === 'key') key = ch.fifths; if (ch.k === 'meter') { meter = ch.meter; meterChanged = true } }
      first.changes = []
    }
    const sys = { index: si, staves, measures: [], firstNo: measureNo, key, meter, showMeter: (si === 0 || meterChanged) && !!meter.ticks, nameW: si === 0 ? nameW : 0 }
    // The header: clef, key, meter
    const x0 = lead + sys.nameW
    const clefW = SP * 3.7
    const keyW = Math.abs(key) ? SP * (Math.abs(key) * 1.0 + 0.6) : 0
    const meterW = sys.showMeter ? SP * 2.8 : 0
    sys.x0 = x0
    sys.headerW = clefW + keyW + meterW + SP * 0.6
    for (let j = 0; j < nM; j++) {
      const ms = staves.map(s => s.measures[j] || null)
      const ref = ms.find(Boolean)
      const len = Math.max(...ms.map(mm => (mm ? mm.t : 0)))
      // Changes of key or meter inside the system come before the measure's notes
      const changes = ref.changes || []
      let changeW = 0
      for (const ch of changes) {
        if (ch.k === 'key') { changeW += SP * (Math.max(Math.abs(ch.fifths), Math.abs(key)) * 1.0 + 0.8); }
        if (ch.k === 'meter' && ch.meter.ticks) changeW += SP * 2.8
      }
      // Onsets across voices, each with the space it needs
      const onsets = [...new Set(ms.flatMap(mm => (mm ? mm.events.map(e => e.t) : [])))].sort((a, b) => a - b)
      const cols = onsets.map((t, k) => {
        const next = k + 1 < onsets.length ? onsets[k + 1] : Math.max(len, t + 1)
        let acc = 0, text = 0, lyric = 0, dots = 0
        for (const mm of ms) {
          if (!mm) continue
          for (const e of mm.events) {
            if (e.t !== t) continue
            if (e.k === 'note') {
              const nAcc = e.notes.filter(n => n.acc !== null).length
              acc = Math.max(acc, nAcc ? Math.min(3, nAcc) : 0)
              const v = noteValue(e.written)
              if (v?.dots) dots = Math.max(dots, v.dots)
            }
            if (e.chordSym) text = Math.max(text, textW(e.chordSym, 14) + SP * 0.8)
            if (e.lyric) lyric = Math.max(lyric, textW(e.lyric.text, 13) + SP * (e.lyric.hyphen ? 1.4 : 0.8))
            if (m.noteNames !== 'none' && e.k === 'note') lyric = Math.max(lyric, textW(m.noteNames === 'solfege' ? 'sol' : 'C#', 12) + SP * 0.8)
            for (const a of e.annots || []) text = Math.max(text, textW(a.text, 13) + SP * 0.8)
          }
        }
        const bar = ms.some(mm => mm && mm.events.some(e => e.t === t && e.bar))
        return { t, spring: bar ? SP * 7 : springFor(next - t), acc, text, lyric, dots }
      })
      const pad = SP * 1.1
      const accW = c => (c.acc ? SP * (0.9 + 0.95 * (c.acc - 1)) + SP * 0.35 : 0)
      // The bar line at the measure's end, and an opening repeat
      const close = ms.map(mm => mm?.close).find(Boolean) || null
      const open = ms.map(mm => mm?.open).find(Boolean) || null
      const closeW = close === ':|' || close === '::' ? SP * 1.6 : close === '|]' ? SP * 1.2 : close === '||' ? SP * 0.8 : SP * 0.4
      const openW = open === '|:' ? SP * 1.6 : open === '[|' ? SP * 1.0 : 0
      const meas = { j, ms, len, onsets: cols, changes, changeW, pad, openW, closeW, close, open, ending: ms.map(mm => mm?.ending).find(Boolean) || null, no: measureNo, step: 0, accW }
      for (const ch of changes) { if (ch.k === 'key') key = ch.fifths; if (ch.k === 'meter') meter = ch.meter }
      sys.measures.push(meas)
      measureNo++
    }
    systems.push(sys)
  }

  // Widths: fixed parts and springs
  const natural = sys => {
    let fixed = sys.x0 + sys.headerW + PAD, spring = 0
    for (const mm of sys.measures) {
      fixed += mm.changeW + mm.pad + mm.openW + mm.closeW
      mm.onsets.forEach((c, k) => {
        const nx = mm.onsets[k + 1]
        fixed += mm.accW(c) * (k === 0 ? 1 : 0)
        const need = Math.max(c.text, nx ? (c.lyric + nx.lyric) / 2 : c.lyric, (nx ? mm.accW(nx) : 0) + SP * 1.7 + (c.dots ? SP * 0.5 * c.dots + SP * 0.3 : 0))
        c.need = need
        spring += Math.max(c.spring, need)
      })
    }
    return { fixed, spring }
  }
  const widths = systems.map(natural)
  const tightest = Math.max(...widths.map(w => w.fixed + w.spring * 0.65))
  const widest = Math.max(...widths.map(w => w.fixed + w.spring))
  const W = Math.max(220, tightest > MAXW ? tightest : Math.min(MAXW, widest))

  // Place each system's measures and onsets
  systems.forEach((sys, si) => {
    const { fixed, spring } = widths[si]
    const isLast = si === systems.length - 1
    const target = W - fixed
    let scale = spring > 0 ? target / spring : 1
    if (isLast && systems.length > 1 && fixed + spring < W * 0.7) scale = 1
    if (systems.length === 1 && fixed + spring <= W) scale = Math.max(1, target / spring)
    let x = sys.x0 + sys.headerW
    for (const mm of sys.measures) {
      mm.x0 = x
      x += mm.changeW
      mm.changeX = mm.x0
      x += mm.openW + mm.pad
      mm.onsets.forEach((c, k) => {
        if (k === 0) x += mm.accW(c)
        c.x = x
        x += Math.max(c.need, c.spring * scale)
      })
      x += mm.closeW
      mm.x1 = x
    }
    sys.x1 = sys.measures.length ? x : W - PAD
    sys.width = W
  })

  // Steps
  const steps = { count: 0 }
  if (m.reveal !== 'none') {
    let n = 0
    for (const sys of systems) {
      if (m.reveal === 'line') { n++; sys.measures.forEach(mm => { mm.step = n }) ; sys.step = n }
      else { sys.measures.forEach(mm => { n++; mm.step = n }); sys.step = sys.measures[0]?.step || n }
    }
    steps.count = n
  }
  return { m, p, voices, systems, W, brace, multi, steps: steps.count, pickup }
}

export function musicBox(el) {
  const L = layoutMusic(el)
  if (L.error) return { w: 520, h: 140 }
  try { return { w: L.W, h: drawMusic(L, el, {}).H } } catch (e) { if (e instanceof AbcError) return { w: 520, h: 140 }; throw e }
}

const idOf = el => 'mu' + String(el?.id || 'x').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40)

// ---------- Drawing

function drawMusic(L, el, opts) {
  const { m, p, systems, W } = L
  const C = COLORS[m.theme]
  const ink = C.ink
  const at = opts.deck ? null : opts.step != null ? Math.max(0, Math.min(L.steps, opts.step)) : null
  const shown = s => at == null || s <= at
  const part = (s, inner) => (!inner ? '' : opts.deck && s > 0 ? `<g class="pxfx-part" data-fx-at="${s}">${inner}</g>` : shown(s) ? inner : '')
  const text = (x, y, s, { fs = 13, fill = ink, anchor = 'start', weight = 'normal', style = 'normal', family = FONT } = {}) =>
    `<text x="${n1(x)}" y="${n1(y)}" font-family="${esc(family)}" font-size="${fs}" font-weight="${weight}"${style !== 'normal' ? ` font-style="${style}"` : ''} text-anchor="${anchor}" fill="${fill}">${esc(s)}</text>`
  const path = (d, extra = '') => `<path d="${d}"${extra}/>`
  const glyph = (d, x, y, k = SP, extra = '') => path(P(d, x, y, k), extra)
  let out = ''
  let y = PAD
  // Title, subtitle, composer, tempo
  if (p.title) { y += 22; out += text(W / 2, y, p.title, { fs: 20, weight: '700', anchor: 'middle' }) }
  if (p.subtitle) { y += 18; out += text(W / 2, y, p.subtitle, { fs: 14, anchor: 'middle', fill: C.muted }) }
  if (p.composer) { y += 16; out += text(W - PAD, y, p.composer, { fs: 12.5, anchor: 'end', fill: C.muted }) }
  const tempoShown = p.tempo && (p.tempo.shown || p.tempo.label)
  if (tempoShown) y += 6
  y += 8
  const events = [] // every note and chord, in order, for playing
  const noteIx = new Map()

  systems.forEach((sys, si) => {
    // Each staff drawn at y 0 = its top line; its extent kept to stack them
    const staffSvgs = []
    sys.staves.forEach((line, vi) => {
      const voice = { ...L.voices[vi], clef: line.clef || L.voices[vi].clef, octave: line.octave ?? L.voices[vi].octave }
      const clef = CLEFS[voice.clef] || CLEFS.treble
      const posOf = step => step - clef.bottom
      const yOf = pos => (8 - pos) * SP / 2
      let top = 0, bottom = 4 * SP
      const ext = (y0, y1 = y0) => { top = Math.min(top, y0, y1); bottom = Math.max(bottom, y0, y1) }
      const byStep = new Map()
      const add = (s, svg) => { if (!svg) return; byStep.set(s, (byStep.get(s) || '') + svg) }
      let base = ''
      // Staff lines across the system
      for (let k = 0; k < 5; k++) base += `<line x1="${n1(sys.x0)}" y1="${k * SP}" x2="${n1(sys.x1)}" y2="${k * SP}" stroke="${ink}" stroke-width="1"/>`
      // Header: clef, key, meter
      let hx = sys.x0 + SP * 0.5
      if (voice.clef === 'treble') base += glyph(G_CLEF, hx, yOf(2), SP, ` fill="${ink}"`)
      else if (voice.clef === 'bass') {
        base += glyph(F_CLEF, hx, yOf(6), SP, ` fill="${ink}"`)
        base += `<circle cx="${n1(hx + SP * 2.9)}" cy="${n1(yOf(6) - SP * 0.5)}" r="${n1(SP * 0.17)}" fill="${ink}"/><circle cx="${n1(hx + SP * 2.9)}" cy="${n1(yOf(6) + SP * 0.5)}" r="${n1(SP * 0.17)}" fill="${ink}"/>`
      } else base += glyph(C_CLEF, hx, yOf(voice.clef === 'tenor' ? 6 : 4), SP, ` fill="${ink}"`)
      if (voice.octave) base += text(hx + SP * 1.2, voice.octave < 0 ? yOf(-1) + SP * 2.4 : yOf(9) - SP * 1.6, '8', { fs: 10, family: SERIF, style: 'italic', anchor: 'middle' })
      if (voice.clef === 'treble') ext(yOf(2) - SP * 4.6, yOf(2) + SP * 2.8)
      hx += SP * 3.7
      const keySig = (fifths, x, cancel = 0) => {
        let s = ''
        const n = Math.abs(fifths)
        const sharp = fifths > 0
        if (cancel && Math.sign(cancel) !== Math.sign(fifths) || (cancel && Math.abs(cancel) > n)) {
          // Naturals for the accidentals that go
          const cn = Math.abs(cancel), cs = cancel > 0
          const from = Math.sign(cancel) === Math.sign(fifths) ? n : 0
          for (let k = from; k < cn; k++) {
            const letter = LETTERS.indexOf(cs ? SHARPS[k] : SHARPS[6 - k])
            const lo = cs ? clef.sharps : clef.flats
            let pos = ((letter - clef.bottom) % 7 + 7) % 7
            while (pos < lo) pos += 7
            while (pos > lo + 6) pos -= 7
            s += glyph(NATURAL, x + SP * 0.4, yOf(pos), SP, ` fill="${ink}"`)
            x += SP * 0.9
          }
        }
        for (let k = 0; k < n; k++) {
          const letter = LETTERS.indexOf(sharp ? SHARPS[k] : SHARPS[6 - k])
          const lo = sharp ? clef.sharps : clef.flats
          let pos = ((letter - clef.bottom) % 7 + 7) % 7
          while (pos < lo) pos += 7
          while (pos > lo + 6) pos -= 7
          s += glyph(sharp ? SHARP : FLAT, x + SP * 0.45, yOf(pos), SP, ` fill="${ink}"`)
          x += SP * 1.0
        }
        return s
      }
      const meterSig = (mt, x) => {
        if (!mt.ticks) return ''
        const cx = x + SP * 1.1
        if (mt.sym === 'C' || mt.sym === 'C|') {
          let s = path(`M${n1(cx + SP * 0.75)} ${n1(SP * 1.25)}C${n1(cx + SP * 0.55)} ${n1(SP * 0.95)} ${n1(cx + SP * 0.25)} ${n1(SP * 0.9)} ${n1(cx)} ${n1(SP * 0.9)}C${n1(cx - SP * 0.7)} ${n1(SP * 0.9)} ${n1(cx - SP * 1.0)} ${n1(SP * 1.5)} ${n1(cx - SP * 1.0)} ${n1(SP * 2)}C${n1(cx - SP * 1.0)} ${n1(SP * 2.6)} ${n1(cx - SP * 0.6)} ${n1(SP * 3.1)} ${n1(cx)} ${n1(SP * 3.1)}C${n1(cx + SP * 0.4)} ${n1(SP * 3.1)} ${n1(cx + SP * 0.7)} ${n1(SP * 2.9)} ${n1(cx + SP * 0.85)} ${n1(SP * 2.6)}`, ` fill="none" stroke="${ink}" stroke-width="${n1(SP * 0.38)}"`)
          if (mt.sym === 'C|') s += `<rect x="${n1(cx - SP * 0.07)}" y="${n1(SP * 0.2)}" width="${n1(SP * 0.14)}" height="${n1(SP * 3.6)}" fill="${ink}"/>`
          return s
        }
        const num = String(mt.text || mt.num), den = String(mt.den)
        return text(cx, SP * 1.84, num, { fs: SP * 2.85, weight: '700', family: SERIF, anchor: 'middle' }) + text(cx, SP * 3.84, den, { fs: SP * 2.85, weight: '700', family: SERIF, anchor: 'middle' })
      }
      base += keySig(sys.key, hx)
      hx += Math.abs(sys.key) ? SP * (Math.abs(sys.key) * 1.0 + 0.6) : 0
      if (sys.showMeter) base += meterSig(sys.meter, hx)
      // Measure numbers at each system's start, after the first
      if (vi === 0 && si > 0 && sys.measures.length) base += text(sys.x0 + SP * 0.2, -SP * 1.2, String(sys.firstNo), { fs: 10.5, fill: C.muted, style: 'italic' })

      // The measures
      let keyNow = sys.key
      const placed = [] // notes as drawn: for ties, slurs, beams and lyrics
      sys.measures.forEach((mm, mi) => {
        const meas = mm.ms[vi]
        const step = mm.step
        let g = ''
        // Key and meter changes
        let cx = mm.changeX + SP * 0.3
        for (const ch of mm.changes) {
          if (ch.k === 'key') { g += keySig(ch.fifths, cx, keyNow); cx += SP * (Math.max(Math.abs(ch.fifths), Math.abs(keyNow)) * 1.0 + 0.8); keyNow = ch.fifths }
          if (ch.k === 'meter' && ch.meter.ticks) { g += meterSig(ch.meter, cx - SP * 0.2); cx += SP * 2.8 }
        }
        // Bar lines
        const barAt = (x, type) => {
          let s = ''
          const thin = (bx) => `<rect x="${n1(bx - 0.6)}" y="0" width="1.2" height="${4 * SP}" fill="${ink}"/>`
          const thick = (bx) => `<rect x="${n1(bx - SP * 0.25)}" y="0" width="${n1(SP * 0.5)}" height="${4 * SP}" fill="${ink}"/>`
          const dots = (bx) => `<circle cx="${n1(bx)}" cy="${n1(SP * 1.5)}" r="${n1(SP * 0.2)}" fill="${ink}"/><circle cx="${n1(bx)}" cy="${n1(SP * 2.5)}" r="${n1(SP * 0.2)}" fill="${ink}"/>`
          if (type === '||') s += thin(x - SP * 0.4) + thin(x)
          else if (type === '|]') s += thin(x - SP * 0.75) + thick(x - SP * 0.25)
          else if (type === ':|' || type === '::') s += dots(x - SP * 1.35) + thin(x - SP * 0.85) + thick(x - SP * 0.25)
          else s += thin(x)
          return s
        }
        const lastInSystem = mi === sys.measures.length - 1
        if (mm.close) g += barAt(mm.x1, mm.close)
        else if (lastInSystem) g += barAt(mm.x1, '|')
        else g += barAt(mm.x1, '|')
        if (mm.open === '|:') {
          const ox = mm.x0 + mm.changeW
          g += `<rect x="${n1(ox)}" y="0" width="${n1(SP * 0.5)}" height="${4 * SP}" fill="${ink}"/><rect x="${n1(ox + SP * 0.8)}" y="0" width="1.2" height="${4 * SP}" fill="${ink}"/>` +
            `<circle cx="${n1(ox + SP * 1.35)}" cy="${n1(SP * 1.5)}" r="${n1(SP * 0.2)}" fill="${ink}"/><circle cx="${n1(ox + SP * 1.35)}" cy="${n1(SP * 2.5)}" r="${n1(SP * 0.2)}" fill="${ink}"/>`
        } else if (mm.open === '[|') {
          const ox = mm.x0 + mm.changeW
          g += `<rect x="${n1(ox)}" y="0" width="${n1(SP * 0.5)}" height="${4 * SP}" fill="${ink}"/><rect x="${n1(ox + SP * 0.8)}" y="0" width="1.2" height="${4 * SP}" fill="${ink}"/>`
        }
        if (!meas) { add(step, g); return }
        const colX = t => (mm.onsets.find(c => c.t === t) || mm.onsets[0]).x
        // Notes and rests
        for (const e of meas.events) {
          const x = colX(e.t)
          if (e.k === 'rest') {
            if (e.invisible) { placed.push({ e, x, rest: true, mi, step }); continue }
            if (e.bar) {
              const bx = (mm.x0 + mm.changeW + mm.openW + mm.x1 - mm.closeW) / 2
              g += `<rect x="${n1(bx - SP * 0.6)}" y="${n1(SP * 1)}" width="${n1(SP * 1.2)}" height="${n1(SP * 0.5)}" fill="${ink}"/>`
              placed.push({ e, x: bx, rest: true, mi, step })
              continue
            }
            const v = noteValue(e.written)
            if (!v) fail(`a rest ${e.written}/${WHOLE} of a whole note long can’t be written as one rest`, mm.ms[vi]?.line)
            g += restGlyph(v.base, x, ink, glyph)
            for (let d = 0; d < v.dots; d++) g += `<circle cx="${n1(x + SP * (1.2 + 0.5 * d))}" cy="${n1(SP * 1.5)}" r="${n1(SP * 0.16)}" fill="${ink}"/>`
            placed.push({ e, x, rest: true, mi, step })
            continue
          }
          const v = noteValue(e.written)
          if (!v) fail(`a note ${fracText(e.written)} of a whole note long can’t be written as one note: tie two notes, as in C3/2-C/2 or A2-A/2`, meas.line)
          const heads = e.notes.map((n, k) => ({ pos: posOf(n.step), acc: n.acc, k, midi: e.midis[k], letter: n.letter, n }))
          placed.push({ e, x, heads, v, mi, step, meas: mm })
        }
        add(step, g)
      })

      // Beams: notes shorter than a quarter, written together without a space
      const groups = []
      let grp = null
      placed.forEach(pl => {
        const beamable = !pl.rest && pl.v && pl.v.base <= 240
        const joins = grp && beamable && !pl.e.gap && pl.mi === grp[grp.length - 1].mi
        if (joins) grp.push(pl)
        else {
          if (grp && grp.length > 1) groups.push(grp)
          grp = beamable ? [pl] : null
        }
        if (!beamable) { if (grp && grp.length > 1) groups.push(grp); grp = null }
      })
      if (grp && grp.length > 1) groups.push(grp)
      for (const gr of groups) for (const pl of gr) pl.group = gr

      // Stem directions
      // Stems up when the note farthest from the middle line is below it
      const upOf = heads => {
        const hi = Math.max(...heads.map(h => h.pos)), lo = Math.min(...heads.map(h => h.pos))
        return 4 - lo > hi - 4
      }
      for (const pl of placed) {
        if (pl.rest) continue
        if (pl.group) {
          if (pl.group.up === undefined) {
            pl.group.up = upOf(pl.group.flatMap(q => q.heads))
          }
          pl.up = pl.group.up
        } else pl.up = upOf(pl.heads)
        if (pl.v.base >= WHOLE) pl.up = upOf(pl.heads)
      }

      // Draw each note: heads, accidentals, ledgers, dots, stems, flags
      for (const pl of placed) {
        if (pl.rest) continue
        const { x, heads, v, up } = pl
        const hollow = v.base >= 960, whole = v.base >= WHOLE
        const rx = whole ? SP * 0.78 : SP * HEAD_RX
        // Seconds: one head of the pair on the other side of the stem
        const sorted = [...heads].sort((a, b) => (up ? a.pos - b.pos : b.pos - a.pos))
        let prev = null
        for (const h of sorted) {
          h.dx = 0
          if (prev && Math.abs(h.pos - prev.pos) === 1 && !prev.dx) h.dx = (up ? 1 : -1) * rx * 1.9
          prev = h
        }
        let heads_ = '', ledg = '', accs = ''
        const lw = rx * 1.55
        const ledgerSet = new Set()
        for (const h of heads) {
          const hx = x + h.dx
          if (h.pos <= -2) for (let lp = -2; lp >= h.pos; lp -= 2) ledgerSet.add(lp + ':' + Math.round(hx))
          if (h.pos >= 10) for (let lp = 10; lp <= h.pos; lp += 2) ledgerSet.add(lp + ':' + Math.round(hx))
          const cy = yOf(h.pos)
          if (whole) heads_ += `<path d="${ellipse(hx, cy, SP * 0.78, SP * 0.5, 0)} ${ellipse(hx, cy, SP * 0.42, SP * 0.3, -48)}" fill-rule="evenodd"/>`
          else if (hollow) heads_ += `<path d="${ellipse(hx, cy, SP * 0.62, SP * 0.44, -22)} ${ellipse(hx, cy, SP * 0.52, SP * 0.2, -32)}" fill-rule="evenodd"/>`
          else heads_ += `<path d="${ellipse(hx, cy, SP * 0.6, SP * 0.42, -22)}"/>`
          ext(cy - SP * 0.6, cy + SP * 0.6)
        }
        for (const key of ledgerSet) {
          const [lp, lx] = key.split(':').map(Number)
          ledg += `<line x1="${n1(lx - lw)}" y1="${n1(yOf(lp))}" x2="${n1(lx + lw)}" y2="${n1(yOf(lp))}" stroke="${ink}" stroke-width="1.2"/>`
        }
        // Accidentals, in columns so they don't overlap
        const withAcc = [...heads].filter(h => h.acc !== null).sort((a, b) => b.pos - a.pos)
        const colsUsed = []
        for (const h of withAcc) {
          let col = 0
          while ((colsUsed[col] || []).some(pp => Math.abs(pp - h.pos) < 6)) col++
          ;(colsUsed[col] = colsUsed[col] || []).push(h.pos)
          const leftHead = Math.min(0, ...heads.map(q => q.dx))
          const ax = x + leftHead - rx - SP * 0.55 - col * SP * 0.95
          const d = h.acc === 1 ? SHARP : h.acc === -1 ? FLAT : h.acc === 0 ? NATURAL : h.acc === 2 ? DOUBLE_SHARP : null
          if (d) accs += glyph(d, ax, yOf(h.pos), SP)
          if (h.acc === -2) accs += glyph(FLAT, ax - SP * 0.3, yOf(h.pos), SP) + glyph(FLAT, ax + SP * 0.35, yOf(h.pos), SP)
        }
        // Dots, in the space above a note on a line
        let dots = ''
        const dotX = x + Math.max(0, ...heads.map(h => h.dx)) + rx + SP * 0.45
        for (const h of heads) {
          const dy = yOf(h.pos % 2 === 0 ? h.pos + 1 : h.pos)
          for (let d = 0; d < v.dots; d++) dots += `<circle cx="${n1(dotX + d * SP * 0.5)}" cy="${n1(dy)}" r="${n1(SP * 0.17)}"/>`
        }
        // The stem, from the far head past the near one
        const hiPos = Math.max(...heads.map(h => h.pos)), loPos = Math.min(...heads.map(h => h.pos))
        pl.stemX = up ? x + SP * 0.56 : x - SP * 0.56
        pl.stemFrom = up ? yOf(loPos) : yOf(hiPos)
        const flags = v.base <= 240 ? Math.round(Math.log2(240 / v.base)) + 1 : 0
        pl.flags = flags
        let stemEnd = up ? yOf(hiPos) - SP * 3.5 : yOf(loPos) + SP * 3.5
        if (flags > 1) stemEnd += (up ? -1 : 1) * SP * 0.75 * (flags - 1)
        // Reach the middle line from far away
        if (up && stemEnd > yOf(4)) stemEnd = yOf(4)
        if (!up && stemEnd < yOf(4)) stemEnd = yOf(4)
        pl.stemEnd = stemEnd
        pl.whole = whole
        pl.headTop = yOf(hiPos) - SP * 0.5
        pl.headBottom = yOf(loPos) + SP * 0.5
        pl.svg = { heads_, ledg, accs, dots }
      }

      // Beams: a straight line over the group, sloped as the notes are
      for (const gr of groups) {
        const up = gr.up
        const first = gr[0], lastN = gr[gr.length - 1]
        const ends = gr.map(q => (up ? yOf(Math.max(...q.heads.map(h => h.pos))) : yOf(Math.min(...q.heads.map(h => h.pos)))))
        const dx = lastN.stemX - first.stemX || 1
        let slope = (ends[ends.length - 1] - ends[0]) / dx
        slope = Math.max(-0.22, Math.min(0.22, slope))
        if (gr.length > 2) {
          // Inner notes beyond both ends: flat
          const inner = ends.slice(1, -1)
          if (up ? Math.min(...inner) < Math.min(ends[0], ends[ends.length - 1]) : Math.max(...inner) > Math.max(ends[0], ends[ends.length - 1])) slope = 0
        }
        const levels = Math.max(...gr.map(q => q.flags))
        const minStem = SP * 3.25 + SP * 0.75 * (levels - 1)
        let b0 = up ? Infinity : -Infinity
        gr.forEach((q, k) => {
          const need = up ? ends[k] - minStem : ends[k] + minStem
          const off = slope * (q.stemX - first.stemX)
          b0 = up ? Math.min(b0, need - off) : Math.max(b0, need - off)
        })
        // Not far from the middle line when every note is
        const beamY = x => b0 + slope * (x - first.stemX)
        gr.forEach(q => { q.stemEnd = beamY(q.stemX) })
        const thick = SP * 0.5, sep = SP * 0.75
        let beams = ''
        for (let lv = 1; lv <= levels; lv++) {
          const off = (lv - 1) * sep * (up ? 1 : -1)
          let k = 0
          while (k < gr.length) {
            if (gr[k].flags < lv) { k++; continue }
            let e2 = k
            while (e2 + 1 < gr.length && gr[e2 + 1].flags >= lv) e2++
            let xa = gr[k].stemX, xb = gr[e2].stemX
            if (e2 === k) {
              // A beamlet, toward the note it belongs with
              if (k === gr.length - 1 || (k > 0 && gr[k - 1].flags < lv && k > 0)) { xb = xa; xa = xa - SP * 1.1 } else xb = xa + SP * 1.1
            }
            const ya = beamY(xa) + off, yb = beamY(xb) + off
            const t = up ? thick : -thick
            beams += `<path d="M${n1(xa - (up ? 0.6 : 0.6))} ${n1(ya)}L${n1(xb + 0.6)} ${n1(yb)}L${n1(xb + 0.6)} ${n1(yb + t)}L${n1(xa - 0.6)} ${n1(ya + t)}Z"/>`
            k = e2 + 1
          }
        }
        gr.beamSvg = beams
        gr.forEach(q => ext(q.stemEnd))
      }

      // Each note's drawing, in its measure's part
      placed.forEach(pl => {
        if (pl.rest) return
        const { svg } = pl
        let stem = ''
        if (!pl.whole) {
          const y0 = Math.min(pl.stemFrom, pl.stemEnd), y1 = Math.max(pl.stemFrom, pl.stemEnd)
          stem = `<rect x="${n1(pl.stemX - SP * STEM_W / 2)}" y="${n1(y0)}" width="${n1(SP * STEM_W)}" height="${n1(y1 - y0)}"/>`
          ext(pl.stemEnd)
          if (!pl.group && pl.flags) {
            for (let f = 0; f < pl.flags; f++) {
              const fy = pl.stemEnd + (pl.up ? 1 : -1) * f * SP * 0.8
              stem += pl.up
                ? glyph(FLAG_UP, pl.stemX - SP * STEM_W / 2, fy, SP)
                : `<g transform="translate(${n1(pl.stemX - SP * STEM_W / 2)} ${n1(fy)}) scale(1 -1)">${glyph(FLAG_UP, 0, 0, SP)}</g>`
            }
          }
        }
        const k = events.length
        noteIx.set(pl, k)
        events.push({ pl, si, vi })
        const html = `<g data-mn="${k}" fill="${ink}">${svg.heads_}${svg.accs}${svg.dots}</g><g fill="${ink}">${svg.ledg}${stem}</g>`
        add(pl.step, html)
      })
      for (const gr of groups) add(gr[gr.length - 1].step, `<g fill="${ink}">${gr.beamSvg}</g>`)

      // Ties and slurs: curves away from the stems
      const curve = (xa, ya, xb, yb, above, h) => {
        const dir = above ? -1 : 1
        const mx1 = xa + (xb - xa) * 0.25, mx2 = xa + (xb - xa) * 0.75
        const t = SP * 0.22
        return `<path d="M${n1(xa)} ${n1(ya)}C${n1(mx1)} ${n1(ya + dir * h)} ${n1(mx2)} ${n1(yb + dir * h)} ${n1(xb)} ${n1(yb)}C${n1(mx2)} ${n1(yb + dir * (h - t))} ${n1(mx1)} ${n1(ya + dir * (h - t))} ${n1(xa)} ${n1(ya)}Z" fill="${ink}"/>`
      }
      const notesOnly = placed.filter(q => !q.rest)
      notesOnly.forEach((pl, k) => {
        if (!pl.e.tie) return
        const next = notesOnly[k + 1]
        const above = !pl.up
        for (const h of pl.heads) {
          const nh = next && next.heads.find(q => q.midi === h.midi)
          const ya = yOf(h.pos) + (above ? -SP * 0.55 : SP * 0.55)
          const xa = pl.x + SP * 0.7
          const xb = nh ? next.x - SP * 0.7 : Math.min(sys.x1 - SP * 0.4, xa + SP * 3)
          const len = xb - xa
          add(nh ? next.step : pl.step, curve(xa, ya, xb, ya, above, Math.min(SP * 1.2, SP * 0.5 + len * 0.06)))
          ext(ya + (above ? -SP : SP))
        }
      })
      // Slurs: from a note with ( to the one with )
      const open = []
      for (const pl of placed) {
        for (let s = 0; s < (pl.e.slurs || 0); s++) open.push(pl)
        for (let s = 0; s < (pl.e.slurEnd || 0); s++) {
          const from = open.pop()
          if (!from || from === pl || from.rest || pl.rest) continue
          const span = notesOnly.slice(notesOnly.indexOf(from), notesOnly.indexOf(pl) + 1)
          const above = !(from.up && pl.up) && !span.every(q => q.up)
          const edgeY = q => (above ? (q.up ? Math.min(q.stemEnd, q.headTop) : q.headTop) : (q.up ? q.headBottom : Math.max(q.stemEnd, q.headBottom)))
          // From the stem's tip when the curve is on the stem's side
          const endY = q => (above ? (q.up ? Math.min(q.headTop, q.stemEnd) - SP * 0.4 : q.headTop - SP * 0.3) : (q.up ? q.headBottom + SP * 0.3 : Math.max(q.headBottom, q.stemEnd) + SP * 0.4))
          const ya = endY(from), yb = endY(pl)
          const xa = from.x + (above === from.up ? (from.up ? SP * 0.56 : -SP * 0.56) : 0) , xb = pl.x + (above === pl.up ? (pl.up ? SP * 0.56 : -SP * 0.56) : 0)
          // High enough to clear the notes between
          let h = Math.min(SP * 2, SP * 0.7 + (xb - xa) * 0.05)
          for (const q of span.slice(1, -1)) {
            const tt = (q.x - xa) / ((xb - xa) || 1)
            const lineY = ya + (yb - ya) * tt + (above ? -1 : 1) * h * 0.75
            const e2 = edgeY(q) + (above ? -SP * 0.5 : SP * 0.5)
            if (above ? e2 < lineY : e2 > lineY) h += Math.abs(e2 - lineY) / 0.75
          }
          add(pl.step, curve(xa, ya, xb, yb, above, h))
          ext(Math.min(ya, yb) - (above ? h : 0), Math.max(ya, yb) + (above ? 0 : h))
        }
      }
      // Tuplets: the number, with a bracket when its notes aren't beamed together
      const tuplets = new Set(placed.filter(q => q.e.tuplet).map(q => q.e.tuplet))
      for (const t of tuplets) {
        const span = placed.filter(q => q.e.tuplet === t)
        if (!span.length) continue
        const notes = span.filter(q => !q.rest)
        const up = notes.length ? notes.filter(q => q.up).length >= notes.length / 2 : true
        const xa = span[0].x - SP * 0.6, xb = span[span.length - 1].x + SP * 0.6
        const edge = up ? Math.min(...span.map(q => (q.rest ? 0 : Math.min(q.stemEnd, q.headTop))), 0) - SP * 1.0 : Math.max(...span.map(q => (q.rest ? 4 * SP : Math.max(q.stemEnd, q.headBottom))), 4 * SP) + SP * 1.0
        const beamed = notes.length === span.length && notes[0].group && notes.every(q => q.group === notes[0].group)
        let s = text((xa + xb) / 2, edge + (up ? 0 : SP * 1.0), String(t.n), { fs: 12, style: 'italic', weight: '700', family: SERIF, anchor: 'middle' })
        if (!beamed) {
          const by = edge - (up ? SP * 0.45 : -SP * 0.45) + (up ? 0 : SP * 0)
          const mid = (xa + xb) / 2, gap = SP * 0.8
          const hook = up ? SP * 0.5 : -SP * 0.5
          s += `<path d="M${n1(xa)} ${n1(by + hook)}V${n1(by)}H${n1(mid - gap)}M${n1(mid + gap)} ${n1(by)}H${n1(xb)}V${n1(by + hook)}" fill="none" stroke="${ink}" stroke-width="1"/>`
        }
        add(span[span.length - 1].step, s)
        ext(edge - SP * 1.2, edge + SP * 1.2)
      }

      // Decorations, chord symbols, annotations and dynamics
      const above = [], below = []
      const hairpins = []
      let openHair = null
      for (const pl of placed) {
        const e = pl.e
        const x = pl.x
        let s = ''
        for (const d0 of e.decos || []) {
          const d = String(d0)
          if (pl.rest && d !== 'fermata' && !DYNAMICS.has(d)) continue
          const noteSide = pl.rest ? null : pl.up ? 'below' : 'above'
          const yNear = pl.rest ? 0 : noteSide === 'above' ? pl.headTop - SP * 0.45 : pl.headBottom + SP * 0.45
          if (d === 'staccato') { s += `<circle cx="${n1(x)}" cy="${n1(yNear + (noteSide === 'above' ? -SP * 0.15 : SP * 0.15))}" r="${n1(SP * 0.2)}" fill="${ink}"/>`; ext(yNear - SP, yNear + SP) }
          else if (d === 'accent') {
            const ay = yNear + (noteSide === 'above' ? -SP * 0.6 : SP * 0.6)
            s += `<path d="M${n1(x - SP * 0.65)} ${n1(ay - SP * 0.35)}L${n1(x + SP * 0.65)} ${n1(ay)}L${n1(x - SP * 0.65)} ${n1(ay + SP * 0.35)}" fill="none" stroke="${ink}" stroke-width="1.3"/>`
            ext(ay - SP, ay + SP)
          } else if (d === 'tenuto') {
            const ty = yNear + (noteSide === 'above' ? -SP * 0.2 : SP * 0.2)
            s += `<rect x="${n1(x - SP * 0.6)}" y="${n1(ty - 0.7)}" width="${n1(SP * 1.2)}" height="1.4" fill="${ink}"/>`
          } else if (d === 'marcato') {
            const my = yNear + (noteSide === 'above' ? -SP * 0.4 : SP * 0.4)
            s += `<path d="M${n1(x - SP * 0.5)} ${n1(my + SP * 0.4)}L${n1(x)} ${n1(my - SP * 0.5)}L${n1(x + SP * 0.5)} ${n1(my + SP * 0.4)}" fill="none" stroke="${ink}" stroke-width="1.6"/>`
          } else if (d === 'fermata' || d === 'trill' || d === 'mordent' || d === 'upbow' || d === 'downbow' || d === 'segno' || d === 'coda') above.push({ pl, x, d })
          else if (DYNAMICS.has(d)) below.push({ pl, x, d })
          else if (d === 'crescendo(' || d === 'diminuendo(') openHair = { from: pl, kind: d[0] }
          else if ((d === 'crescendo)' || d === 'diminuendo)') && openHair) { hairpins.push({ ...openHair, to: pl }); openHair = null }
        }
        if (s) add(pl.step, s)
      }
      // Staff-wide rows: above (chord symbols, annotations, ornaments), below (dynamics, names, lyrics)
      const noteTops = placed.map(q => (q.rest ? 0 : Math.min(q.headTop, q.up ? q.stemEnd : q.headTop)))
      const noteBottoms = placed.map(q => (q.rest ? 4 * SP : Math.max(q.headBottom, q.up ? q.headBottom : q.stemEnd)))
      const topY = Math.min(0, ...noteTops) - SP * 0.6
      const ornY = Math.min(-SP * 1.2, topY) - SP * 0.2
      for (const o of above) {
        const oy = Math.min(-SP * 1.0, (o.pl.rest ? 0 : Math.min(o.pl.headTop, o.pl.up ? o.pl.stemEnd : o.pl.headTop)) - SP * 0.8)
        let s = ''
        if (o.d === 'fermata') s = glyph(FERMATA, o.x, oy, SP * 1.0, ` fill="${ink}"`) + `<circle cx="${n1(o.x)}" cy="${n1(oy - SP * 0.25)}" r="${n1(SP * 0.16)}" fill="${ink}"/>`
        else if (o.d === 'trill') s = text(o.x, oy, 'tr', { fs: 15, weight: '700', style: 'italic', family: SERIF, anchor: 'middle' })
        else if (o.d === 'mordent') s = `<path d="M${n1(o.x - SP * 0.9)} ${n1(oy - SP * 0.1)}l${SP * 0.45} ${-SP * 0.45} ${SP * 0.45} ${SP * 0.45} ${SP * 0.45} ${-SP * 0.45} ${SP * 0.45} ${SP * 0.45}" fill="none" stroke="${ink}" stroke-width="1.6"/>`
        else if (o.d === 'downbow') s = `<path d="M${n1(o.x - SP * 0.6)} ${n1(oy)}V${n1(oy - SP * 0.9)}H${n1(o.x + SP * 0.6)}V${n1(oy)}" fill="none" stroke="${ink}" stroke-width="1.4"/>`
        else if (o.d === 'upbow') s = `<path d="M${n1(o.x - SP * 0.45)} ${n1(oy - SP * 1)}L${n1(o.x)} ${n1(oy)}L${n1(o.x + SP * 0.45)} ${n1(oy - SP * 1)}" fill="none" stroke="${ink}" stroke-width="1.3"/>`
        else s = text(o.x, oy, o.d === 'segno' ? '𝄋' : 'Ø', { fs: 14, anchor: 'middle' })
        add(o.pl.step, s)
        ext(oy - SP * 1.4)
      }
      const symY = Math.min(ornY - (above.length ? SP * 1.6 : 0), -SP * 1.8)
      let anyAbove = false
      for (const pl of placed) {
        const e = pl.e
        if (e.chordSym) { add(pl.step, text(pl.x - SP * 0.5, symY, e.chordSym, { fs: 14, weight: '600' })); anyAbove = true }
        for (const a of e.annots || []) {
          if (a.where === 'above') { add(pl.step, text(pl.x - SP * 0.5, symY - (e.chordSym ? SP * 1.6 : 0), a.text, { fs: 13, style: 'italic' })); anyAbove = true; ext(symY - SP * 3) }
        }
      }
      if (anyAbove) ext(symY - SP * 1.6)
      const lowY = Math.max(4 * SP, ...noteBottoms) + SP * 0.6
      let rowY = Math.max(lowY, 4 * SP + SP * 1.4)
      if (below.length || hairpins.length) {
        const dy = rowY + SP * 1.6
        for (const b of below) add(b.pl.step, text(b.x, dy, b.d, { fs: 17, weight: '700', style: 'italic', family: SERIF, anchor: 'middle' }))
        for (const hp of hairpins) {
          const endsOnDynamic = (hp.to.e.decos || []).some(d => DYNAMICS.has(String(d)))
          const xa = hp.from.x - SP * 0.2 + ((hp.from.e.decos || []).some(d => DYNAMICS.has(String(d))) ? SP * 1.4 : 0)
          const xb = Math.max(hp.to.x - (endsOnDynamic ? SP * 1.4 : 0), xa + SP * 2)
          const hy = dy - SP * 0.5, op = SP * 0.6
          const d = hp.kind === 'c' ? `M${n1(xb)} ${n1(hy - op)}L${n1(xa)} ${n1(hy)}L${n1(xb)} ${n1(hy + op)}` : `M${n1(xa)} ${n1(hy - op)}L${n1(xb)} ${n1(hy)}L${n1(xa)} ${n1(hy + op)}`
          add(hp.to.step, `<path d="${d}" fill="none" stroke="${ink}" stroke-width="1.2"/>`)
        }
        rowY = dy + SP * 0.6
        ext(rowY)
      }
      for (const pl of placed) {
        for (const a of pl.e.annots || []) if (a.where === 'below') { add(pl.step, text(pl.x - SP * 0.5, rowY + SP * 1.4, a.text, { fs: 13, style: 'italic' })); ext(rowY + SP * 1.8) }
      }
      if (placed.some(q => (q.e.annots || []).some(a => a.where === 'below'))) rowY += SP * 1.8
      if (m.noteNames !== 'none') {
        const ny = rowY + SP * 1.4
        for (const pl of placed) {
          if (pl.rest) continue
          const nm = [...pl.heads].sort((a, b) => b.pos - a.pos).map(h => {
            const letter = LETTERS[h.letter]
            const pc = ((h.midi % 12) + 12) % 12
            const natural = SEMIS[h.letter]
            const diff = ((pc - natural + 18) % 12) - 6
            const accTxt = diff === 1 ? '♯' : diff === -1 ? '♭' : diff === 2 ? '𝄪' : diff === -2 ? '𝄫' : ''
            return m.noteNames === 'solfege' ? SOLFEGE[h.letter] + accTxt : letter + accTxt
          })
          nm.forEach((t, k) => add(pl.step, text(pl.x, ny + k * 13, t, { fs: 12, weight: '600', fill: C.names, anchor: 'middle' })))
        }
        const most = Math.max(1, ...placed.filter(q => !q.rest).map(q => q.heads.length))
        rowY = ny + (most - 1) * 13 + SP * 0.4
        ext(rowY)
      }
      if (placed.some(q => q.e.lyric)) {
        const ly = rowY + SP * 1.5
        const withLyric = placed.filter(q => q.e.lyric)
        withLyric.forEach((pl, k) => {
          const w = textW(pl.e.lyric.text, 13)
          add(pl.step, text(pl.x, ly, pl.e.lyric.text, { fs: 13, anchor: 'middle' }))
          if (pl.e.lyric.hyphen && withLyric[k + 1]) {
            const nx = withLyric[k + 1]
            const a = pl.x + w / 2 + 2, b = nx.x - textW(nx.e.lyric.text, 13) / 2 - 2
            if (b - a > 4) add(nx.step, `<rect x="${n1((a + b) / 2 - 3)}" y="${n1(ly - 4.5)}" width="6" height="1.2" fill="${ink}"/>`)
          }
        })
        rowY = ly + SP * 0.5
        ext(rowY)
      }
      // Endings over the top staff
      if (vi === 0) {
        sys.measures.forEach((mm, mi) => {
          if (!mm.ending) return
          // The ending runs to the measure that closes it
          let last = mi
          while (last + 1 < sys.measures.length && !sys.measures[last].close?.match(/:\||\|\]|\|\|/) && !sys.measures[last + 1].ending) last++
          const xa = mm.x0 + mm.changeW + SP * 0.2, xb = sys.measures[last].x1 - SP * 0.4
          const ey = Math.min(topY, -SP * 1.4, anyAbove ? symY - SP * 1.4 : 0) - SP * 1.4
          const closed = sys.measures[last].close === ':|' || sys.measures[last].close === '::'
          add(mm.step, `<path d="M${n1(xa)} ${n1(ey + SP * 1.5)}V${n1(ey)}H${n1(xb)}${closed ? `V${n1(ey + SP * 1.5)}` : ''}" fill="none" stroke="${ink}" stroke-width="1.1"/>` + text(xa + SP * 0.4, ey + SP * 1.25, mm.ending + '.', { fs: 12 }))
          ext(ey - SP * 0.3)
        })
      }
      let body = base
      for (const [s, g] of [...byStep.entries()].sort((a, b) => a[0] - b[0])) body += part(s, g)
      staffSvgs.push({ body, top, bottom })
    })
    // Stack the staves
    const gapStaff = SP * 2.2
    let sy = y + Math.max(0, -staffSvgs[0].top) + (si === 0 && tempoShown ? SP * 1.4 : SP * 0.4)
    if (si === 0 && tempoShown) {
      const tx = sys.x0 + SP * 0.4, ty = sy + staffSvgs[0].top - SP * 0.9
      let s = ''
      if (p.tempo.label) s += text(tx, ty, p.tempo.label, { fs: 13, weight: '700' })
      if (p.tempo.shown) {
        const lx = tx + (p.tempo.label ? textW(p.tempo.label, 13) + 10 : 0)
        const v = noteValue(Math.round(p.tempo.beat)) || { base: 480, dots: 0 }
        const k = 0.75
        const hx = lx + SP * 0.6 * k, hy = ty - SP * 0.35
        s += `<g fill="${ink}"><path d="${v.base >= 960 ? `${ellipse(hx, hy, SP * 0.62 * k, SP * 0.44 * k, -22)} ${ellipse(hx, hy, SP * 0.5 * k, SP * 0.2 * k, -32)}` : ellipse(hx, hy, SP * 0.6 * k, SP * 0.42 * k, -22)}" fill-rule="evenodd"/>` +
          (v.base < WHOLE ? `<rect x="${n1(hx + SP * 0.48 * k)}" y="${n1(hy - SP * 3 * k)}" width="1.1" height="${n1(SP * 3 * k)}"/>` : '') +
          (v.base <= 240 ? glyph(FLAG_UP, hx + SP * 0.48 * k + 0.5, hy - SP * 3 * k, SP * k) : '') +
          (v.dots ? `<circle cx="${n1(hx + SP * 1.1)}" cy="${n1(hy)}" r="1.4"/>` : '') + '</g>'
        s += text(lx + SP * (v.dots ? 2.0 : 1.5), ty, `= ${p.tempo.bpm}`, { fs: 13 })
      }
      out += s
    }
    const tops = []
    staffSvgs.forEach((st, k) => {
      if (k > 0) sy += Math.max(SP * 4, staffSvgs[k - 1].bottom - 4 * SP + gapStaff + Math.max(0, -st.top)) + 4 * SP - 4 * SP
      if (k > 0) sy += 0
      tops.push(sy)
      out += `<g transform="translate(0 ${n1(sy)})">${st.body}</g>`
      if (k < staffSvgs.length - 1) sy += 4 * SP
    })
    // Voice names, brace or bracket, and bar lines through the staves
    if (sys.nameW) sys.staves.forEach((_, k) => { const v = L.voices[k]; if (v.name) out += text(sys.x0 - SP * 1.6 - (L.multi ? SP * 0 : 0), tops[k] + SP * 2.4, v.name, { fs: 12, anchor: 'end' }) })
    if (L.multi) {
      const ya = tops[0], yb = tops[tops.length - 1] + 4 * SP
      out += `<rect x="${n1(sys.x0 - 0.6)}" y="${n1(ya)}" width="1.2" height="${n1(yb - ya)}" fill="${ink}"/>`
      if (L.brace) out += braceSvg(sys.x0 - SP * 0.5, ya, yb, ink)
      else out += `<rect x="${n1(sys.x0 - SP * 0.95)}" y="${n1(ya - SP * 0.3)}" width="${n1(SP * 0.45)}" height="${n1(yb - ya + SP * 0.6)}" fill="${ink}"/>` +
        `<path d="M${n1(sys.x0 - SP * 0.95)} ${n1(ya - SP * 0.3)}C${n1(sys.x0)} ${n1(ya - SP * 0.4)} ${n1(sys.x0 + SP * 0.3)} ${n1(ya - SP * 0.8)} ${n1(sys.x0 + SP * 0.6)} ${n1(ya - SP * 1.3)}C${n1(sys.x0 + SP * 0.2)} ${n1(ya - SP * 0.6)} ${n1(sys.x0 - SP * 0.2)} ${n1(ya + SP * 0.15)} ${n1(sys.x0 - SP * 0.95)} ${n1(ya + SP * 0.15)}Z` +
        `M${n1(sys.x0 - SP * 0.95)} ${n1(yb + SP * 0.3)}C${n1(sys.x0)} ${n1(yb + SP * 0.4)} ${n1(sys.x0 + SP * 0.3)} ${n1(yb + SP * 0.8)} ${n1(sys.x0 + SP * 0.6)} ${n1(yb + SP * 1.3)}C${n1(sys.x0 + SP * 0.2)} ${n1(yb + SP * 0.6)} ${n1(sys.x0 - SP * 0.2)} ${n1(yb - SP * 0.15)} ${n1(sys.x0 - SP * 0.95)} ${n1(yb - SP * 0.15)}Z" fill="${ink}"/>`
      if (L.brace) {
        // Bar lines through the gap between a grand staff's staves
        for (let k = 0; k + 1 < tops.length; k++) {
          const ga = tops[k] + 4 * SP, gb = tops[k + 1]
          sys.measures.forEach(mm => {
            const xs = mm.close === '||' ? [mm.x1 - SP * 0.4, mm.x1] : mm.close === '|]' ? [mm.x1 - SP * 0.75] : mm.close === ':|' || mm.close === '::' ? [mm.x1 - SP * 0.85] : [mm.x1]
            let s = xs.map(bx => `<rect x="${n1(bx - 0.6)}" y="${n1(ga)}" width="1.2" height="${n1(gb - ga)}" fill="${ink}"/>`).join('')
            if (mm.close === '|]' || mm.close === ':|' || mm.close === '::') s += `<rect x="${n1(mm.x1 - SP * 0.5)}" y="${n1(ga)}" width="${n1(SP * 0.5)}" height="${n1(gb - ga)}" fill="${ink}"/>`
            out += part(mm.step, s)
          })
        }
      }
    }
    y = sy + 4 * SP + staffSvgs[staffSvgs.length - 1].bottom - 4 * SP + SP * 2.2
  })
  const H = y - SP * 2.2 + PAD + SP * 0.6
  return { svg: out, H, events, noteIx }
}

function braceSvg(x, ya, yb, ink) {
  const h = yb - ya, m = (ya + yb) / 2, w = SP * 1.1
  const xl = x - w
  return `<path d="M${n1(x)} ${n1(ya)}C${n1(xl - w * 0.2)} ${n1(ya + h * 0.12)} ${n1(x + w * 0.1)} ${n1(m - h * 0.18)} ${n1(xl)} ${n1(m)}C${n1(x + w * 0.1)} ${n1(m + h * 0.18)} ${n1(xl - w * 0.2)} ${n1(yb - h * 0.12)} ${n1(x)} ${n1(yb)}` +
    `C${n1(xl + w * 0.35)} ${n1(yb - h * 0.12)} ${n1(x + w * 0.55)} ${n1(m + h * 0.16)} ${n1(xl)} ${n1(m)}C${n1(x + w * 0.55)} ${n1(m - h * 0.16)} ${n1(xl + w * 0.35)} ${n1(ya + h * 0.12)} ${n1(x)} ${n1(ya)}Z" fill="${ink}"/>`
}

function restGlyph(base, x, ink, glyph) {
  if (base >= WHOLE * 2) return `<rect x="${n1(x - SP * 0.5)}" y="${n1(SP * 1)}" width="${n1(SP * 1)}" height="${n1(SP * 1)}" fill="${ink}"/>`
  if (base === WHOLE) return `<rect x="${n1(x - SP * 0.6)}" y="${n1(SP * 1)}" width="${n1(SP * 1.2)}" height="${n1(SP * 0.5)}" fill="${ink}"/>`
  if (base === 960) return `<rect x="${n1(x - SP * 0.6)}" y="${n1(SP * 1.5)}" width="${n1(SP * 1.2)}" height="${n1(SP * 0.5)}" fill="${ink}"/>`
  if (base === 480) return glyph(QUARTER_REST, x - SP * 0.45, SP * 2, SP, ` fill="${ink}"`)
  // Eighths and shorter: a hook per flag, down a slanted stem
  const hooks = Math.round(Math.log2(240 / base)) + 1
  const topY = SP * 1.5 - (hooks > 2 ? SP : 0)
  const x0 = x - SP * 0.3
  let s = ''
  const slope = 0.28
  const bottomY = topY + SP * (1.0 * hooks + 1.0)
  s += `<path d="M${n1(x0 + SP * 0.82)} ${n1(topY - SP * 0.62)}L${n1(x0 + SP * 0.82 - slope * (bottomY - topY + SP * 0.62))} ${n1(bottomY)}" stroke="${ink}" stroke-width="${n1(SP * 0.13)}" stroke-linecap="round"/>`
  for (let k = 0; k < hooks; k++) {
    const hy = topY + k * SP, hx = x0 - slope * k * SP
    s += `<circle cx="${n1(hx + SP * 0.24)}" cy="${n1(hy - SP * 0.28)}" r="${n1(SP * 0.24)}" fill="${ink}"/>` + glyph(REST_HOOK, hx, hy, SP, ` fill="${ink}"`)
  }
  return s
}

function fracText(ticks) {
  const g = (a, b) => (b ? g(b, a % b) : a)
  const d = g(ticks, WHOLE)
  return `${ticks / d}/${WHOLE / d}`
}

// The element as an <svg> filling its box. opts: deck (every measure a part,
// shown by diagramCore's step script), step (as at that step; default all),
// standalone (with a size, for an image)
export function musicSvg(el, opts = {}) {
  const L = layoutMusic(el)
  const theme = el?.theme === 'light' ? 'light' : 'dark', C = COLORS[theme]
  const sizeAttr = (w, h) => (opts.standalone ? ` width="${n1(w)}" height="${n1(h)}"` : '')
  const errorBox = message => {
    const w = 520, h = 140, warn = theme === 'dark' ? '#f5a524' : '#b45309'
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"${sizeAttr(w, h)} style="width:100%;height:100%;display:block;overflow:visible">` +
      `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="8" fill="none" stroke="${warn}" stroke-dasharray="6 4"/>` +
      `<text x="${w / 2}" y="${h / 2 - 6}" text-anchor="middle" font-family="${FONT}" font-size="15" font-weight="600" fill="${warn}">Music notation</text>` +
      `<text x="${w / 2}" y="${h / 2 + 16}" text-anchor="middle" font-family="${FONT}" font-size="12" fill="${C.ink}">${esc(message.length > 76 ? message.slice(0, 75) + '…' : message)}</text></svg>`
  }
  if (L.error) return errorBox(L.error)
  let D
  try { D = drawMusic(L, el, opts) } catch (e) {
    if (e instanceof AbcError) return errorBox(e.message)
    throw e
  }
  const prefix = idOf(el) + (opts.deck ? '' : opts.step != null ? 's' + opts.step : 'c')
  return `<svg xmlns="http://www.w3.org/2000/svg" data-mu="${esc(prefix)}" viewBox="0 0 ${n1(L.W)} ${n1(D.H)}" preserveAspectRatio="xMidYMid meet"${sizeAttr(L.W, D.H)} style="width:100%;height:100%;display:block;overflow:visible;--pxmu-hl:${C.hl}">${D.svg}</svg>`
}

// A drawing problem the reader can't see (a note that needs a tie): the
// editor shows it as it shows the reader's
export function musicProblem(el) {
  const L = layoutMusic(el)
  if (L.error) return L.error
  try { drawMusic(L, el, {}) } catch (e) { if (e instanceof AbcError) return e.message; throw e }
  return null
}

// ---------- Playing

// What to play: { bpm (quarter notes a minute), events: [[start, length,
// [midi…], note index]] } in quarter notes, through repeats and endings, with
// tied notes held
export function musicSchedule(el) {
  const L = layoutMusic(el)
  if (L.error) return { bpm: 100, events: [] }
  let D
  try { D = drawMusic(L, el, {}) } catch { return { bpm: 100, events: [] } }
  const tempo = L.p.tempo
  const bpm = tempo ? tempo.bpm * (tempo.beat / 480) : 100
  // Every measure in order, across systems
  const flat = []
  L.systems.forEach((sys, si) => sys.measures.forEach((mm, mi) => flat.push({ sys, si, mm, mi })))
  const order = []
  let i = 0, repStart = 0, guard = 0
  const done = new Set()
  let pass = 1
  const endingHas = (ending, n) => String(ending).split(',').some(r => { const [a, b] = r.split('-').map(Number); return b ? n >= a && n <= b : n === a })
  // Which ending each measure is in, carried until the ending closes
  let inEnding = null
  for (const f of flat) {
    if (f.mm.ending) inEnding = f.mm.ending
    f.ending = inEnding
    if (f.mm.close && /:\||\|\]|\|\|/.test(f.mm.close)) inEnding = null
    if (f.mm.close === '::') inEnding = null
  }
  while (i < flat.length && guard++ < 10000) {
    const f = flat[i]
    if (f.mm.open === '|:' && !(pass > 1 && i === repStart)) { if (pass === 1 || i !== repStart) { repStart = i } }
    if (f.ending && !endingHas(f.ending, pass)) { i++; continue }
    order.push(i)
    if ((f.mm.close === ':|' || f.mm.close === '::') && !done.has(i)) {
      done.add(i); pass = 2; i = repStart; continue
    }
    if (f.mm.close === ':|' || f.mm.close === '::') pass = 1
    i++
  }
  const ixOf = new Map([...D.noteIx.entries()].map(([pl, k]) => [pl.e, k]))
  const events = []
  let t = 0
  const held = new Map() // midi → its event, while tied
  for (const k of order) {
    const { mm } = flat[k]
    for (let vi = 0; vi < mm.ms.length; vi++) {
      const meas = mm.ms[vi]
      if (!meas) continue
      for (const e of meas.events) {
        if (e.k !== 'note') continue
        const start = t + e.t / 480, len = e.dur / 480
        const ix = ixOf.get(e)
        const fresh = []
        for (const midi of e.midis) {
          const h = held.get(vi + ':' + midi)
          if (h && Math.abs(h[0] + h[1] - start) < 1e-6) { h[1] += len; if (!e.tie) held.delete(vi + ':' + midi) }
          else fresh.push(midi)
        }
        if (fresh.length) {
          const ev = [start, len, fresh, ix ?? -1]
          events.push(ev)
          if (e.tie) for (const midi of fresh) held.set(vi + ':' + midi, ev)
        }
      }
    }
    t += Math.max(mm.len, 0) / 480
  }
  events.sort((a, b) => a[0] - b[0])
  return { bpm, events: events.map(ev => [Math.round(ev[0] * 1000) / 1000, Math.round(ev[1] * 1000) / 1000, ev[2], ev[3]]) }
}

// Plays a schedule, lighting each note as it sounds. Shared by the editor
// and decks (which run it from its source, so it uses nothing else and no
// backslashes). root: the score's element; returns { stop }
export function musicRuntime() {
  var ctx = null
  var current = null
  function stop() {
    if (!current) return
    var c = current
    current = null
    c.timers.forEach(function(t) { clearTimeout(t) })
    c.nodes.forEach(function(n) { try { n.stop() } catch (e) {} })
    c.root.querySelectorAll('.pxmu-on').forEach(function(n) { n.classList.remove('pxmu-on') })
    if (c.onEnd) c.onEnd()
  }
  function play(root, sched, onEnd) {
    stop()
    var AC = window.AudioContext || window.webkitAudioContext
    if (!AC || !sched || !sched.events || !sched.events.length) { if (onEnd) onEnd(); return }
    if (!ctx) ctx = new AC()
    if (ctx.state === 'suspended') ctx.resume()
    var spb = 60 / (sched.bpm || 100)
    var t0 = ctx.currentTime + 0.08
    var c = { root: root, timers: [], nodes: [], onEnd: onEnd }
    current = c
    var master = ctx.createGain()
    master.gain.value = 0.22
    master.connect(ctx.destination)
    var end = 0
    sched.events.forEach(function(ev) {
      var start = t0 + ev[0] * spb, len = Math.max(0.08, ev[1] * spb)
      var voices = ev[2].length
      ev[2].forEach(function(midi) {
        var f = 440 * Math.pow(2, (midi - 69) / 12)
        var g = ctx.createGain()
        var peak = 0.9 / Math.sqrt(voices)
        g.gain.setValueAtTime(0.0001, start)
        g.gain.exponentialRampToValueAtTime(peak, start + 0.012)
        g.gain.exponentialRampToValueAtTime(peak * 0.45, start + Math.min(0.25, len * 0.6))
        g.gain.setValueAtTime(peak * 0.45, start + len * 0.92)
        g.gain.exponentialRampToValueAtTime(0.0001, start + len + 0.12)
        g.connect(master)
        var o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain()
        o1.type = 'triangle'; o1.frequency.value = f
        o2.type = 'sine'; o2.frequency.value = f * 2
        g2.gain.value = 0.25
        o1.connect(g); o2.connect(g2); g2.connect(g)
        o1.start(start); o2.start(start)
        o1.stop(start + len + 0.15); o2.stop(start + len + 0.15)
        c.nodes.push(o1, o2)
      })
      end = Math.max(end, ev[0] * spb + len)
      if (ev[3] >= 0) {
        var node = root.querySelector('[data-mn="' + ev[3] + '"]')
        if (node) {
          c.timers.push(setTimeout(function() { if (current === c) node.classList.add('pxmu-on') }, (start - ctx.currentTime) * 1000))
          c.timers.push(setTimeout(function() { node.classList.remove('pxmu-on') }, (start - ctx.currentTime + len * 0.95) * 1000))
        }
      }
    })
    c.timers.push(setTimeout(function() { if (current === c) stop() }, (end + 0.3) * 1000 + 80))
  }
  return { play: play, stop: stop, playing: function() { return !!current } }
}

export const MUSIC_CSS = '[data-mn]{transition:fill .08s}[data-mn].pxmu-on{fill:var(--pxmu-hl)}' +
  '.pxmu-btn{position:absolute;top:2px;right:2px;width:30px;height:30px;border-radius:50%;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;background:rgba(127,127,127,.28);color:inherit;opacity:.55;transition:opacity .15s;padding:0;z-index:2}' +
  '.pxmu-btn:hover,.pxmu-btn:focus-visible{opacity:1}.pxmu-btn svg{width:13px;height:13px;fill:currentColor}'

const PLAY_ICON = '<svg viewBox="0 0 12 12"><path d="M2.5 1.5v9l8-4.5z"/></svg>'
const STOP_ICON = '<svg viewBox="0 0 12 12"><rect x="2" y="2" width="8" height="8" rx="1"/></svg>'

// In a deck: a play button on each score that has one; words: its labels in
// the viewer's language ({ play, stop }), which it carries for the deck script
export function musicDeckButton(el, words = {}) {
  if (!musicModel(el).player) return ''
  const sched = musicSchedule(el)
  if (!sched.events.length) return ''
  const color = musicModel(el).theme === 'light' ? '#1d1d1f' : '#e8ecf3'
  const play = words.play || 'Play', stop = words.stop || 'Stop'
  return `<button type="button" class="pxmu-btn" aria-label="${esc(play)}" data-mu-play="${esc(JSON.stringify(sched))}" data-mu-play-label="${esc(play)}" data-mu-stop-label="${esc(stop)}" style="color:${color}">${PLAY_ICON}</button>`
}

let deckScript = null
export function musicDeckScript() {
  if (!deckScript) deckScript = `
    (function() {
      var player = (${musicRuntime.toString()})();
      var css = document.createElement('style');
      css.textContent = ${JSON.stringify(MUSIC_CSS)};
      document.head.appendChild(css);
      var PLAY = ${JSON.stringify(PLAY_ICON)}, STOP = ${JSON.stringify(STOP_ICON)};
      var playingBtn = null;
      function reset() { if (playingBtn) { playingBtn.innerHTML = PLAY; playingBtn.setAttribute('aria-label', playingBtn.getAttribute('data-mu-play-label') || 'Play'); playingBtn = null; } }
      document.querySelectorAll('[data-mu-play]').forEach(function(btn) {
        if (btn.closest('[inert]')) return;
        ['pointerdown', 'mousedown', 'touchstart'].forEach(function(n) { btn.addEventListener(n, function(e) { e.stopPropagation(); }); });
        btn.addEventListener('click', function(e) {
          e.stopPropagation();
          e.preventDefault();
          if (playingBtn === btn) { player.stop(); return; }
          player.stop();
          var sched;
          try { sched = JSON.parse(btn.getAttribute('data-mu-play')); } catch (err) { return; }
          playingBtn = btn;
          btn.innerHTML = STOP;
          btn.setAttribute('aria-label', btn.getAttribute('data-mu-stop-label') || 'Stop');
          player.play(btn.parentNode, sched, reset);
        });
        btn.addEventListener('keydown', function(e) { e.stopPropagation(); });
      });
      if (window.Reveal) Reveal.on('slidechanged', function() { player.stop(); });
    })();
`
  return deckScript
}

// ---------- Steps

export function musicStepCount(el) {
  if (musicModel(el).reveal === 'none') return 0
  const L = layoutMusic(el)
  return L.error ? 0 : L.steps
}
// The score's steps: [[slide step, score step]]
export function musicSteps(el) {
  if (el?.type !== 'music') return []
  const n = musicStepCount(el), start = musicModel(el).stepStart
  return Array.from({ length: n }, (_, i) => [start + i, i + 1]).filter(([s]) => s <= 1000)
}
export function musicStepAt(el, slideStep) {
  let at = 0
  for (const [n, s] of musicSteps(el)) if (n <= slideStep) at = s
  return at
}
export function musicStepMarkers(slide) {
  let html = ''
  for (const el of slide?.elements || []) {
    const id = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
    for (const [n, s] of musicSteps(el)) html += `<span class="fragment" data-fragment-index="${n}" data-fx-step="${id}" data-fx-step-at="${s}" aria-hidden="true" style="position:absolute;"></span>`
  }
  return html
}
export function hasMusic(presentation) {
  return (presentation?.slides || []).some(s => (s.elements || []).some(el => el.type === 'music'))
}

// ---------- Starting points

export const MUSIC_TEMPLATES = [
  {
    key: 'melody', name: 'A melody with lyrics', source: `T:Twinkle, Twinkle, Little Star
M:4/4
L:1/4
Q:1/4=100
K:C
C C G G | A A G2 | F F E E | D D C2 |
w: Twin-kle, twin-kle, lit-tle star, how I won-der what you are!
G G F F | E E D2 | G G F F | E E D2 |
w: Up a-bove the world so high, like a dia-mond in the sky.`,
  },
  {
    key: 'scale', name: 'A major scale, up and down', source: `T:C major scale
M:4/4
L:1/4
Q:1/4=96
K:C
C D E F | G A B c | c B A G | F E D C |]`,
  },
  {
    key: 'chords', name: 'A chord progression (I–IV–V–I)', source: `T:I – IV – V – I in C major
M:4/4
L:1/2
Q:1/4=80
K:C
"C"[CEG]2 | "F"[CFA]2 | "G"[B,DG]2 | "C"[CEGc]2 |]
w: I IV V I`,
  },
  {
    key: 'piano', name: 'Piano, on a grand staff', source: `T:Minuet in G
C:attributed to J. S. Bach
M:3/4
L:1/8
Q:1/4=112
K:G
V:RH clef=treble
V:LH clef=bass
[V:RH] d2 GA Bc | d2 G2 G2 | e2 cd ef | g2 G2 G2 |
[V:LH] [G,,B,,D,]4 A,,2 | B,,6 | C,6 | B,,6 |
[V:RH] c2 dc BA | B2 cB AG | F2 GA BG | A6 |]
[V:LH] C,6 | B,,6 | A,,4 G,,2 | D,4 D,,2 |]`,
  },
  {
    key: 'rhythm', name: 'Note values and rests', source: `T:Note values
M:4/4
L:1/4
K:C clef=treble
B4 | B2 B2 | B B B B | B/B/ B/B/ B/B/ B/B/ |
B/4B/4B/4B/4 B/4B/4B/4B/4 B/4B/4B/4B/4 B/4B/4B/4B/4 | (3B/B/B/ (3B/B/B/ B3/2 B/ B |
z4 | z2 z2 | z z z z | z/z/ z/z/ z/z/ z/z/ |]`,
  },
  {
    key: 'expression', name: 'Dynamics and articulation', source: `T:Expression
M:3/4
L:1/8
Q:"Andante" 1/4=76
K:D
!p! (FA d2) .c.B | !<(! (A2 G2) F2 !<)! | !f! !accent!e2 !tenuto!d2 !tenuto!c2 | !>(! (B4 A2) !>)! |
"^rit." !mp! (d2 c2 B2) | !fermata!d6 |]`,
  },
  {
    key: 'folk', name: 'A folk tune with repeats', source: `T:Over the Hills
M:6/8
L:1/8
Q:3/8=96
K:G
|: D | "G"GAB "C"c2 B | "G"B2 A G2 D | "G"GAB "D"A2 G |1 "D"F3 D2 :|2 "D"F3 "G"G2 ||
|: d | "G"d2 B "C"c2 A | "G"B2 G "D"A2 F | "G"GAB "C"cBA |1 "D"G3 F2 :|2 "G"G3 G2 |]`,
  },
]

export function defaultMusic(dark = true) {
  return { source: MUSIC_TEMPLATES[0].source, theme: dark ? 'dark' : 'light', reveal: 'none', stepStart: 1, dimPast: false, noteNames: 'none', player: true }
}
