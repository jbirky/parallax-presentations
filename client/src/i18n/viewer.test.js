// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { readFileSync } from 'fs'
import { join as joinPath } from 'path'
import en from './locales/en/viewer.json'
import { viewerWords, VIEWER_LANGUAGES } from './viewer'
import { pollMarkup, pollModel, pollDeckScript, pollDeckHtml } from '../utils/pollElement'

const source = readFileSync(joinPath(__dirname, '../utils/pollElement.js'), 'utf8')
const EN = viewerWords('en')

describe('the viewer’s words', () => {
  it('are flat, English for a language there is none of', () => {
    expect(VIEWER_LANGUAGES).toContain('en')
    expect(EN['controls.fullscreen']).toBe(en.controls.fullscreen)
    expect(EN['poll.answers.one']).toBe('{n} answer')
    expect(viewerWords('xx')).toEqual(EN)
    expect(viewerWords('en-US')).toEqual(EN)
    expect(viewerWords()).toEqual(EN)
    expect(Object.values(EN).every(v => typeof v === 'string')).toBe(true)
    expect(EN._lang).toBe('en')
  })

  it('give each poll word in pollElement.js the English en/viewer.json has, and every poll word there is used', () => {
    const pairs = [...source.matchAll(/\bw\('([\w.]+)',\s*'((?:[^'\\]|\\.)*)'\)/g)].map(m => [m[1], m[2]])
    expect(pairs.length).toBeGreaterThan(40)
    for (const [key, english] of pairs) expect([key, EN[key]]).toEqual([key, english])
    // Counts: pl('poll.orders', n, one, other)
    const plurals = [...source.matchAll(/\bpl\('([\w.]+)',[^,]+,\s*'((?:[^'\\]|\\.)*)',\s*'((?:[^'\\]|\\.)*)'\)/g)]
    expect(plurals.length).toBe(4)
    for (const [, key, one, other] of plurals) expect([key, EN[`${key}.one`], EN[`${key}.other`]]).toEqual([key, one, other])
    for (const key of Object.keys(EN).filter(k => k.startsWith('poll.'))) expect(source, key).toContain(`'${key.replace(/\.(one|other)$/, '')}'`)
  })
})

describe('a poll in another language', () => {
  const wording = {
    'poll.votingOpen': 'La votación está {state}', 'poll.votingOpenWord': 'abierta',
    'poll.answers.one': '{n} respuesta', 'poll.answers.other': '{n} respuestas',
    'poll.scanOrGo': 'Escanea, o ve a', 'poll.answerOnPhone': 'Responde en tu teléfono: {link}',
  }
  const model = pollModel({ question: 'Fruit?', options: ['Apple', 'Pear'] })
  const join = { url: 'https://x.test/j/abc', shown: 'x.test/j/abc', code: 'abc' }

  it('says Parallax’s words in it, the question and options as written', () => {
    const html = pollMarkup(model, { state: 'open', voters: 3, join, wording })
    expect(html).toContain('La votación está <span class="pp-poll-open" style="color:#1f9d63">abierta</span>')
    expect(html).toContain('3 respuestas')
    expect(pollMarkup(model, { state: 'open', voters: 1, join, wording })).toContain('1 respuesta')
    expect(html).toContain('Escanea, o ve a')
    expect(html).toContain('Fruit?')
    expect(html).toContain('Apple')
    expect(pollMarkup(model, { state: 'static', viewerUrl: 'https://x.test/j/abc', wording })).toContain('Responde en tu teléfono: <a href=')
  })

  it('is English without words, and the same with English ones', () => {
    const view = { state: 'closed', voters: 2, counts: [1, 1], join }
    expect(pollMarkup(model, { ...view, wording: EN })).toBe(pollMarkup(model, view))
    expect(pollDeckHtml({ id: 'p', type: 'poll', ...model }, { join }, EN)).toBe(pollDeckHtml({ id: 'p', type: 'poll', ...model }, { join }))
  })

  it('carries only the poll words into the deck’s script', () => {
    const deck = { slides: [{ id: 's1', elements: [{ id: 'p1', type: 'poll', question: 'Q?', options: ['a', 'b'] }] }] }
    const code = pollDeckScript(deck, { join }, [], { ...EN, 'poll.votingOpenWord': 'abierta' })
    expect(code).toContain('"poll.votingOpenWord":"abierta"')
    expect(code).not.toContain('controls.fullscreen')
    expect(pollDeckScript(deck, { join })).not.toContain('"words"')
  })
})

describe('a deck’s chrome in another language', () => {
  afterEach(() => { vi.doUnmock('./viewer'); vi.resetModules() })
  const deck = { title: '', theme: 'black', slides: [{ id: 's1', elements: [] }] }

  it('is English for a language Parallax has no words in', async () => {
    const { generateRevealHTML } = await import('../utils/generateHTML')
    expect(generateRevealHTML(deck, { locale: 'xx' })).toBe(generateRevealHTML(deck))
  })

  it('uses the language’s words', async () => {
    vi.resetModules()
    vi.doMock('./viewer', () => ({
      VIEWER_LANGUAGES: ['en', 'es'],
      viewerWords: locale => (locale === 'es'
        ? { ...EN, 'controls.fullscreen': 'Pantalla completa', 'controls.overviewTitle': 'Vista general (G)', 'controls.slides': 'Diapositivas', 'deck.untitled': 'Presentación', 'controls.noSection': '(Sin sección)' }
        : EN),
    }))
    const { generateRevealHTML } = await import('../utils/generateHTML')
    const html = generateRevealHTML(deck, { locale: 'es' })
    expect(html).toContain('&#x26F6; Pantalla completa</button>')
    expect(html).toContain('title="Vista general (G)"')
    expect(html).toContain('<span>Diapositivas</span>')
    expect(html).toContain('<title>Presentación</title>')
    expect(html).toContain("s.section || '(Sin sección)'")
    expect(generateRevealHTML(deck)).toContain('&#x26F6; Fullscreen</button>')
  })
})
