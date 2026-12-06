// The hero deck in every language Parallax shows: each of its texts translated
// from its current English, and the galaxy chart's labels chosen by the
// language its page is given
import { describe, it, expect } from 'vitest'
import { exampleDeck } from './decks'
import { HERO_WORDS } from './heroWords'
import { translationSegments, localizeDeck } from '../utils/translations.js'
import { embedPage } from '../utils/embedRuntime'
import { LANGUAGES } from '../i18n'

const KEYS = JSON.stringify(Object.keys(HERO_WORDS.en))

describe('the hero deck’s translations', () => {
  const deck = exampleDeck('hero')
  it('is in English, translated into every other language the site shows, with the same words in each', () => {
    expect(deck.lang).toBe('en')
    expect([...deck.languages].sort()).toEqual(LANGUAGES.map(l => l.code).filter(c => c !== 'en').sort())
    for (const w of Object.values(HERO_WORDS)) {
      expect(JSON.stringify(Object.keys(w))).toBe(KEYS)
      expect(w.higgs.captions).toHaveLength(3)
      expect(w.higgs.hint).toContain('{key}')
      expect(w.euclid.hint).toContain('{key}')
      expect(Object.keys(w.chart).sort()).toEqual(Object.keys(HERO_WORDS.en.chart).sort())
    }
  })

  it('has every slide text translated from its current English, but the diagram’s letters and the construction', () => {
    for (const lang of deck.languages) {
      const segs = translationSegments(deck, lang)
      const missing = segs.filter(s => s.status === 'missing').map(s => s.source)
      expect(missing.every(s => s.length <= 1 || s === 'Parallax' || /Point\(/.test(s)), `${lang}: ${missing}`).toBe(true)
      expect(segs.filter(s => s.status === 'stale')).toEqual([])
    }
    const de = localizeDeck(deck, 'de')
    expect(de.slides[1].elements.find(el => el.type === 'text').content).toContain(HERO_WORDS.de.higgs.title)
    expect(Object.values(de.slides[1].elements.find(el => el.type === 'feynman').captions)).toEqual(expect.arrayContaining(HERO_WORDS.de.higgs.captions))
  })

  it('carries the chart’s labels for every other language, which it picks by its page’s <html lang>', () => {
    const chart = deck.slides[0].elements.find(el => el.type === 'html').content
    for (const lang of deck.languages) expect(chart).toContain(JSON.stringify(HERO_WORDS[lang].chart.distance))
    expect(embedPage('<p>x</p>', '', { lang: 'de' })).toContain("h.setAttribute('lang','de')")
    expect(embedPage('<p>x</p>', '', { lang: 'x" onload' })).not.toContain('setAttribute')
    expect(embedPage('<p>x</p>', '')).not.toContain('setAttribute')
  })
})
