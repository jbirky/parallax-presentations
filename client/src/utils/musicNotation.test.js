import { describe, it, expect, vi } from 'vitest'
import { Window } from 'happy-dom'

// generateHTML reads window.location.origin
if (!globalThis.window) globalThis.window = {}
if (!globalThis.window.location) globalThis.window.location = { origin: 'http://localhost:3000' }
import {
  MUSIC_TEMPLATES, MUSIC_FIELDS, parseMusic, scoreOf, musicModel, layoutMusic, musicSvg, musicBox, musicSteps, musicStepAt,
  musicStepMarkers, hasMusic, musicSchedule, musicProblem, musicDeckButton, musicDeckScript, musicRuntime, defaultMusic,
} from './musicNotation'
import { applyDiagramStep } from './diagramCore'
import { generateRevealHTML, exportPDF } from './generateHTML'

const el = (over = {}) => ({ id: 'mu-1', type: 'music', x: 10, y: 20, width: 800, height: 300, ...defaultMusic(true), ...over })
const abc = body => `M:4/4\nL:1/4\nK:C\n${body}`
const midis = source => scoreOf(parseMusic(source))[0].lines.flatMap(l => l.measures.flatMap(m => m.events.filter(e => e.k === 'note').map(e => e.midis)))

describe('reading ABC', () => {
  it('reads the header', () => {
    const p = parseMusic('X:1\nT:Air\nT:for flute\nC:Anon.\nM:6/8\nL:1/8\nQ:"Allegro" 3/8=80\nK:Bb\nB2 c d2 e |]')
    expect([p.title, p.subtitle, p.composer]).toEqual(['Air', 'for flute', 'Anon.'])
    expect(p.meter).toMatchObject({ num: 6, den: 8 })
    expect(p.tempo).toMatchObject({ bpm: 80, label: 'Allegro', beat: 720 })
    expect(p.key.fifths).toBe(-2)
  })

  it('reads keys in every mode, with clefs', () => {
    const key = k => parseMusic(`K:${k}\nC`).key
    expect([key('G').fifths, key('F#m').fifths, key('D dor').fifths, key('Eb').fifths, key('A mix').fifths, key('none').fifths]).toEqual([1, 3, 0, -3, 2, 0])
    expect(key('C clef=bass')).toMatchObject({ fifths: 0, clef: 'bass' })
    expect(key('Bb alto')).toMatchObject({ fifths: -2, clef: 'alto' })
    expect(key('G treble-8')).toMatchObject({ fifths: 1, clef: 'treble', octave: -1 })
    expect(parseMusic('K:H#\nC').error).toMatch(/isn’t a key/)
    expect(parseMusic('K:Cb lyd\nC').fifths).toBeUndefined()
  })

  it('gives notes their pitches: octaves, accidentals through the measure, and the key', () => {
    expect(midis(abc("C, C c c' | ^F F =F _B"))).toEqual([[48], [60], [72], [84], [66], [66], [65], [70]])
    // F is sharp in G major until a natural, and again in the next measure
    expect(midis(`K:G\nF =F F | F`)).toEqual([[66], [65], [65], [66]])
    expect(midis(abc('[CEG]2 [_EG_B]2'))).toEqual([[60, 64, 67], [63, 67, 70]])
    expect(midis('K:C treble-8\nc')).toEqual([[60]])
  })

  it('reads lengths, broken rhythm and tuplets', () => {
    const evs = scoreOf(parseMusic(abc('A2 A/ A3/2 A/4 A// A>B (3ABc z')))[0].lines[0].measures[0].events
    expect(evs.map(e => e.dur)).toEqual([960, 240, 720, 120, 120, 720, 240, 320, 320, 320, 480])
    expect(evs.map(e => e.written).slice(7, 10)).toEqual([480, 480, 480])
    expect(evs[7].tuplet).toMatchObject({ n: 3 })
  })

  it('reads bars, repeats and endings into measures', () => {
    const line = scoreOf(parseMusic(abc('|: C D E F |1 G A B c :|2 G2 c2 |]')))[0].lines[0]
    expect(line.measures.map(m => [m.open, m.close, m.ending])).toEqual([['|:', '|', null], [null, ':|', '1'], [null, '|]', '2']])
  })

  it('reads chord symbols, annotations, decorations, ties and slurs', () => {
    const evs = scoreOf(parseMusic(abc('"Am7"!p!.A "^rit."!fermata!B- B (cd)')))[0].lines[0].measures[0].events
    expect(evs[0]).toMatchObject({ chordSym: 'Am7', decos: ['p', 'staccato'] })
    expect(evs[1]).toMatchObject({ annots: [{ where: 'above', text: 'rit.' }], decos: ['fermata'], tie: true })
    expect([evs[3].slurs, evs[4].slurEnd]).toEqual([1, 1])
  })

  it('reads voices into staves, with clefs and names', () => {
    const p = parseMusic(MUSIC_TEMPLATES.find(t => t.key === 'piano').source)
    expect(p.voices.map(v => [v.id, v.clef, v.lines.length])).toEqual([['RH', 'treble', 2], ['LH', 'bass', 2]])
    const satb = parseMusic('K:C\nV:S name="Soprano"\nc d\nV:B clef=bass name="Bass"\nC, D,')
    expect(satb.voices.map(v => [v.name, v.clef])).toEqual([['Soprano', 'treble'], ['Bass', 'bass']])
  })

  it('says what’s wrong, and on which line', () => {
    expect(parseMusic('K:C\nC D & E').error).toMatch(/^Line 2: voice overlays/)
    expect(parseMusic('K:C\nC "Am D').error).toMatch(/^Line 2: a quoted chord symbol/)
    expect(parseMusic('M:5/7\nK:C\nC').error).toMatch(/^Line 1: “5\/7” isn’t a meter/)
    expect(parseMusic('K:C\n[CEG').error).toMatch(/a chord in \[ is never closed/)
    expect(parseMusic('T:Nothing').error).toMatch(/no music yet/)
    expect(parseMusic('K:C\nC # D').error).toMatch(/“#” isn’t part of ABC notation/)
    // A length no one note can have
    expect(musicProblem(el({ source: abc('C5/4') }))).toMatch(/can’t be written as one note: tie two notes/)
  })

  it('reads every template', () => {
    for (const t of MUSIC_TEMPLATES) {
      expect(parseMusic(t.source).error, t.key).toBeUndefined()
      expect(musicProblem(el({ source: t.source })), t.key).toBeNull()
    }
  })
})

describe('drawing the score', () => {
  it('fills its box and draws staves, clefs, notes, beams and lyrics', () => {
    const svg = musicSvg(el())
    expect(svg).toMatch(/^<svg [^>]*viewBox="0 0 [\d.]+ [\d.]+"[^>]*style="width:100%;height:100%/)
    expect(svg).toContain('Twinkle, Twinkle, Little Star')
    expect(svg).toContain('>Twin<')
    expect((svg.match(/data-mn="/g) || []).length).toBe(28)
    expect(svg).not.toContain('NaN')
  })

  it('lays out lines of music as systems, the same width', () => {
    const L = layoutMusic(el())
    expect(L.systems.length).toBe(2)
    expect(L.systems.map(s => s.measures.length)).toEqual([4, 4])
    expect(Math.abs(L.systems[0].x1 - L.systems[1].x1)).toBeLessThan(1)
    expect(L.W).toBeLessThanOrEqual(900)
  })

  it('aligns notes across staves by time', () => {
    const L = layoutMusic(el({ source: 'K:C\nV:1\nV:2 clef=bass\n[V:1] C/D/E/F/ G2 |\n[V:2] C,2 G,2 |' }))
    const onsets = L.systems[0].measures[0].onsets.map(c => c.t)
    expect(onsets).toEqual([0, 120, 240, 360, 480])
    expect(L.brace).toBe(true)
  })

  it('names notes under the staff, in letters or solfège', () => {
    expect(musicSvg(el({ source: abc('C ^F _B c'), noteNames: 'letters' }))).toMatch(/>C<[\s\S]*>F♯<[\s\S]*>B♭</)
    expect(musicSvg(el({ source: abc('C D E'), noteNames: 'solfege' }))).toMatch(/>do<[\s\S]*>re<[\s\S]*>mi</)
  })

  it('draws for a light slide, and as a standalone image', () => {
    expect(musicSvg(el({ theme: 'light' }))).toContain('#1d1d1f')
    expect(musicSvg(el(), { standalone: true })).toMatch(/^<svg [^>]*width="[\d.]+" height="[\d.]+"/)
  })

  it('shows what’s wrong in its box', () => {
    const svg = musicSvg(el({ source: 'K:C\nC & D' }))
    expect(svg).toContain('Music notation')
    expect(svg).toContain('voice overlays')
    expect(musicBox(el({ source: 'K:C\nC & D' }))).toEqual({ w: 520, h: 140 })
  })

  it('sizes its box to the score', () => {
    const one = musicBox(el({ source: abc('C D E F |]') })), two = musicBox(el())
    expect(one.w).toBeLessThan(two.w)
    expect(two.h).toBeGreaterThan(one.h)
  })
})

describe('steps', () => {
  it('reveals a measure or a line a step', () => {
    expect(musicSteps(el())).toEqual([])
    expect(musicSteps(el({ reveal: 'measure' })).length).toBe(8)
    expect(musicSteps(el({ reveal: 'line', stepStart: 3 }))).toEqual([[3, 1], [4, 2]])
    expect(musicStepAt(el({ reveal: 'line', stepStart: 3 }), 3)).toBe(1)
  })

  it('draws a step’s parts in a deck, and only those shown on a PDF page', () => {
    const deck = musicSvg(el({ reveal: 'line' }), { deck: 'x' })
    expect((deck.match(/data-fx-at="1"/g) || []).length).toBeGreaterThan(0)
    expect((deck.match(/data-fx-at="2"/g) || []).length).toBeGreaterThan(0)
    const page1 = musicSvg(el({ reveal: 'line' }), { step: 1 })
    expect(page1).toContain('>Twin<')
    expect(page1).not.toContain('>Up<')
    const doc = new Window().document
    doc.body.innerHTML = deck
    applyDiagramStep(doc.body, 1, false, false)
    expect(doc.body.querySelectorAll('.pxfx-part.pxfx-off').length).toBeGreaterThan(0)
    expect(musicStepMarkers({ elements: [el({ reveal: 'measure' })] })).toMatch(/data-fx-step="mu-1" data-fx-step-at="8"/)
  })
})

describe('playing', () => {
  it('schedules notes at the tempo, holding ties', () => {
    const s = musicSchedule(el({ source: 'L:1/4\nQ:1/4=120\nK:C\nC D- D E |' }))
    expect(s.bpm).toBe(120)
    expect(s.events.map(e => e.slice(0, 3))).toEqual([[0, 1, [60]], [1, 2, [62]], [3, 1, [64]]])
    // A dotted-quarter beat counts as one and a half quarters
    expect(musicSchedule(el({ source: 'L:1/8\nQ:3/8=80\nK:C\nC' })).bpm).toBe(120)
  })

  it('plays repeats and endings as written', () => {
    const s = musicSchedule(el({ source: abc('|: C4 |1 D4 :|2 E4 |] F4 |]') }))
    expect(s.events.map(e => e[2][0])).toEqual([60, 62, 60, 64, 65])
  })

  it('lights each note it plays', () => {
    const s = musicSchedule(el())
    expect(s.events.every(e => e[3] >= 0)).toBe(true)
    expect(new Set(s.events.map(e => e[3])).size).toBe(28)
  })

  it('stops quietly where there is no sound', () => {
    let ended = false
    const player = musicRuntime()
    const root = new Window().document.body
    globalThis.window.AudioContext = undefined
    player.play(root, musicSchedule(el()), () => { ended = true })
    expect(ended).toBe(true)
    expect(player.playing()).toBe(false)
  })

  it('gives a deck a play button and the script for it, with no backslashes in the script', () => {
    expect(musicDeckButton(el())).toMatch(/^<button type="button" class="pxmu-btn" aria-label="Play" data-mu-play="/)
    expect(musicDeckButton(el({ player: false }))).toBe('')
    // Its labels, in the viewer's language
    expect(musicDeckButton(el(), { play: 'Reproducir', stop: 'Detener' })).toContain('aria-label="Reproducir" data-mu-play=')
    expect(musicDeckButton(el(), { play: 'Reproducir', stop: 'Detener' })).toContain('data-mu-stop-label="Detener"')
    // It runs from its source, inside the deck's script
    expect(musicRuntime.toString()).not.toContain('\\')
    expect(musicDeckScript()).toContain('pxmu-on')
  })
})

describe('in a deck and a PDF', () => {
  const deck = (over = {}) => ({ title: 'T', theme: 'black', slides: [{ id: 's1', elements: [el(over)] }] })

  it('adds the score, its steps and its scripts', () => {
    const html = generateRevealHTML(deck({ reveal: 'measure' }))
    expect(html).toContain('data-fx="mu-1"')
    expect(html).toContain('class="pxmu-btn"')
    expect(html).toContain('data-fx-step="mu-1"')
    expect(html).toContain('pxmu-on')
    expect(hasMusic(deck())).toBe(true)
  })

  it('prints a page per step', async () => {
    let blob = null
    vi.spyOn(URL, 'createObjectURL').mockImplementation(b => { blob = b; return 'blob:x' })
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    globalThis.window.open = vi.fn()
    vi.useFakeTimers()
    try {
      exportPDF({ id: 'p', title: 'T', slides: [{ id: 's1', elements: [el({ reveal: 'line' })] }] })
      const html = JSON.parse((await blob.text()).match(/frame\.srcdoc = (".*");/)[1])
      expect([...html.matchAll(/data-mu-at-page="([^"]+)"/g)].map(m => m[1])).toEqual(['0', '1', '2'])
    } finally {
      vi.useRealTimers()
      vi.restoreAllMocks()
    }
  })

  it('keeps its fields', () => {
    expect(Object.keys(musicModel({}))).toEqual(MUSIC_FIELDS)
  })
})
