// Translations stored on each element, slide and deck, and the deck as it
// reads in another language
import { describe, it, expect } from 'vitest'
import {
  textHash, localizeDeck, translationSegments, translationStatus, setTranslation, confirmTranslation,
  setTranslationBox, addLanguage, removeLanguage, pickDeckLang, requestLanguages, deckLanguages,
  swapSourceLanguage, segmentRef, pinnedLang, nativeLanguageName, machineOnly, deckLanguageMenu,
} from './translations'

const h = textHash
const tr = (t, src, extra = {}) => ({ t, s: h(src), ...extra })

function makeDeck() {
  return {
    title: 'Stars',
    lang: 'en',
    languages: ['es', 'fr'],
    sequenceSections: ['Intro', { label: 'Results' }],
    i18n: { es: { title: tr('Estrellas', 'Stars'), 'sequenceSections.1.label': tr('Resultados', 'Results') } },
    slides: [
      {
        id: 's1',
        notes: 'Say hello',
        outlineNotes: [{ id: 'o1', text: 'Opening' }],
        i18n: { es: { notes: tr('Di hola', 'Say hello'), 'outlineNotes.0.text': tr('Apertura', 'Opening') } },
        elements: [
          {
            id: 'e1', type: 'text', x: 10, y: 20, width: 300, height: 80, content: '<p>Hello <span data-math-latex="x">x</span></p>',
            i18n: { es: { content: tr('<p>Hola <span data-math-latex="x">x</span></p>', '<p>Hello <span data-math-latex="x">x</span></p>'), _box: { width: 360, height: 90 } } },
          },
          { id: 'e2', type: 'chart', source: 'title: Sales\nA: 1', i18n: { es: { source: tr('title: Ventas\nA: 1', 'title: Sales\nA: 1') } } },
          { id: 'e3', type: 'table', data: [['Name', 'Mass'], ['Sun', '1']], i18n: { es: { 'data.0.0': tr('Nombre', 'Name'), 'data.0.1': tr('Masa', 'Mass', { d: true }) } } },
          { id: 'e4', type: 'code', code: 'print(1)' },
        ],
      },
      {
        id: 's2',
        elements: [
          {
            id: 't1', type: 'timeline',
            items: [{ label: 'Birth' }, { label: 'Main sequence' }, { label: 'Death' }],
            i18n: { es: { 'items.0.label': tr('Nacimiento', 'Birth'), 'items.1.label': tr('Secuencia principal', 'Main sequence'), 'items.2.label': tr('Muerte', 'Death') } },
          },
        ],
      },
    ],
  }
}

const freeze = o => { if (o && typeof o === 'object') { Object.values(o).forEach(freeze); Object.freeze(o) } return o }

describe('textHash', () => {
  it('is a stable 8-digit hex fingerprint', () => {
    expect(h('Stars')).toMatch(/^[0-9a-f]{8}$/)
    expect(h('Stars')).toBe(h('Stars'))
    expect(h('Stars')).not.toBe(h('stars'))
    expect(h('')).toBe('811c9dc5')
  })
})

describe('localizeDeck', () => {
  it('overlays every kind of field, slide notes, outline notes and the deck title', () => {
    const out = localizeDeck(makeDeck(), 'es')
    expect(out.lang).toBe('es')
    expect(out.title).toBe('Estrellas')
    expect(out.sequenceSections).toEqual(['Intro', { label: 'Resultados' }])
    expect(out.slides[0].notes).toBe('Di hola')
    expect(out.slides[0].outlineNotes[0]).toEqual({ id: 'o1', text: 'Apertura' })
    const [text, chart, table] = out.slides[0].elements
    expect(text.content).toBe('<p>Hola <span data-math-latex="x">x</span></p>')
    expect(chart.source).toBe('title: Ventas\nA: 1')
    expect(table.data).toEqual([['Nombre', 'Masa'], ['Sun', '1']])
    expect(out.slides[1].elements[0].items.map(i => i.label)).toEqual(['Nacimiento', 'Secuencia principal', 'Muerte'])
  })

  it("applies an element's box in that language", () => {
    const text = localizeDeck(makeDeck(), 'es').slides[0].elements[0]
    expect([text.x, text.y, text.width, text.height]).toEqual([10, 20, 360, 90])
  })

  it('still shows a stale translation', () => {
    const deck = makeDeck()
    deck.slides[0].notes = 'Say hello to everyone'
    expect(localizeDeck(deck, 'es').slides[0].notes).toBe('Di hola')
    expect(translationSegments(deck, 'es').find(s => s.pathKey === 'notes').status).toBe('stale')
  })

  it('finds a translation whose item moved when one before it was removed or added', () => {
    const removed = makeDeck()
    removed.slides[1].elements[0].items.splice(0, 1) // Main sequence, Death
    expect(localizeDeck(removed, 'es').slides[1].elements[0].items.map(i => i.label)).toEqual(['Secuencia principal', 'Muerte'])
    expect(translationSegments(removed, 'es').filter(s => s.elementId === 't1').map(s => s.status)).toEqual(['current', 'current'])

    const added = makeDeck()
    added.slides[1].elements[0].items.unshift({ label: 'Cloud' }) // Cloud, Birth, Main sequence, Death
    const labels = localizeDeck(added, 'es').slides[1].elements[0].items.map(i => i.label)
    // Cloud has no translation of its own: Birth's stale one at its path shows
    expect(labels).toEqual(['Nacimiento', 'Nacimiento', 'Secuencia principal', 'Muerte'])
    expect(translationSegments(added, 'es').filter(s => s.elementId === 't1').map(s => s.status)).toEqual(['stale', 'current', 'current', 'current'])
  })

  it('leaves the deck as it is for no language, its own, or one it lacks', () => {
    const deck = makeDeck()
    expect(localizeDeck(deck, '')).toBe(deck)
    expect(localizeDeck(deck, null)).toBe(deck)
    expect(localizeDeck(deck, 'en')).toBe(deck)
    expect(localizeDeck(deck, 'de')).toBe(deck)
    expect(localizeDeck(removeLanguage(deck, 'es'), 'es').title).toBe('Stars')
  })

  it('shows a language with no translations yet in the source text, under its own lang', () => {
    const out = localizeDeck(makeDeck(), 'FR')
    expect(out.lang).toBe('fr')
    expect(out.title).toBe('Stars')
  })

  it('never changes the deck, and shares what it leaves alone', () => {
    const deck = freeze(makeDeck())
    const out = localizeDeck(deck, 'es')
    expect(out).not.toBe(deck)
    expect(out.slides[0].elements[3]).toBe(deck.slides[0].elements[3])
    expect(deck.title).toBe('Stars')
  })
})

describe('translationSegments and translationStatus', () => {
  it('lists every text in slide order with its status', () => {
    const segs = translationSegments(makeDeck(), 'es')
    expect(segs.slice(0, 3).map(s => [s.scope, s.pathKey, s.status])).toEqual([
      ['deck', 'title', 'current'], ['deck', 'sequenceSections.0', 'missing'], ['deck', 'sequenceSections.1.label', 'current'],
    ])
    const mass = segs.find(s => s.elementId === 'e3' && s.pathKey === 'data.0.1')
    expect(mass).toMatchObject({ slideId: 's1', scope: 'element', kind: 'plain', source: 'Mass', translation: 'Masa', status: 'draft' })
    expect(segs.find(s => s.pathKey === 'data.1.0')).toMatchObject({ source: 'Sun', status: 'missing' })
    expect(segs.find(s => s.pathKey === 'data.1.0').translation).toBeUndefined()
    expect(segs.at(-1)).toMatchObject({ slideId: 's2', elementId: 't1', pathKey: 'items.2.label' })
  })

  it('counts them', () => {
    expect(translationStatus(makeDeck(), 'es')).toEqual({ total: 14, missing: 3, current: 10, stale: 0, draft: 1 })
    expect(translationStatus(makeDeck(), 'fr')).toMatchObject({ total: 14, missing: 14 })
    expect(translationStatus(makeDeck(), 'de').total).toBe(0)
  })
})

describe('setTranslation and confirmTranslation', () => {
  it('stores a translation stamped with the source it was made from', () => {
    const deck = freeze(makeDeck())
    const next = setTranslation(deck, { elementId: 'e3', path: ['data', 1, 0] }, 'es', 'Sol', { draft: true })
    expect(next.slides[0].elements[2].i18n.es['data.1.0']).toEqual({ t: 'Sol', s: h('Sun'), d: true })
    expect(next.slides[1]).toBe(deck.slides[1])
    const fr = setTranslation(deck, { scope: 'slide', slideId: 's1', pathKey: 'notes' }, 'fr', 'Dis bonjour')
    expect(fr.slides[0].i18n.fr.notes).toEqual({ t: 'Dis bonjour', s: h('Say hello') })
    const title = setTranslation(deck, { scope: 'deck', pathKey: 'title' }, 'fr', 'Étoiles')
    expect(localizeDeck(title, 'fr').title).toBe('Étoiles')
  })

  it('removes a translation given no text, and refuses unknown languages and paths', () => {
    const next = setTranslation(makeDeck(), { elementId: 'e2', pathKey: 'source' }, 'es', '')
    expect(next.slides[0].elements[1].i18n).toBeUndefined()
    expect(() => setTranslation(makeDeck(), { elementId: 'e2', pathKey: 'source' }, 'de', 'x')).toThrow()
    expect(() => setTranslation(makeDeck(), { elementId: 'e2', pathKey: 'nope' }, 'es', 'x')).toThrow()
    expect(() => setTranslation(makeDeck(), { elementId: 'zz', pathKey: 'source' }, 'es', 'x')).toThrow()
  })

  it('confirms a stale translation without changing its text, and reviews a draft', () => {
    const deck = makeDeck()
    deck.slides[0].notes = 'Say hello!'
    const next = confirmTranslation(deck, { slideId: 's1', scope: 'slide', pathKey: 'notes' }, 'es')
    expect(next.slides[0].i18n.es.notes).toEqual({ t: 'Di hola', s: h('Say hello!') })
    const reviewed = confirmTranslation(deck, { elementId: 'e3', pathKey: 'data.0.1' }, 'es')
    expect(reviewed.slides[0].elements[2].i18n.es['data.0.1']).toEqual({ t: 'Masa', s: h('Mass') })
    expect(() => confirmTranslation(deck, { elementId: 'e3', pathKey: 'data.1.0' }, 'es')).toThrow()
  })

  it('sets and clears a box', () => {
    const next = setTranslationBox(makeDeck(), { elementId: 'e2' }, 'fr', { x: 5, y: 6, width: 'no' })
    expect(next.slides[0].elements[1].i18n.fr._box).toEqual({ x: 5, y: 6 })
    expect(localizeDeck(next, 'fr').slides[0].elements[1].x).toBe(5)
    const cleared = setTranslationBox(next, { elementId: 'e2' }, 'fr', null)
    expect(cleared.slides[0].elements[1].i18n.fr).toBeUndefined()
  })
})

describe('addLanguage and removeLanguage', () => {
  it("adds a language once, never the deck's own", () => {
    const deck = makeDeck()
    expect(addLanguage(deck, 'pt-br').languages).toEqual(['es', 'fr', 'pt-BR'])
    expect(addLanguage(deck, 'es')).toBe(deck)
    expect(addLanguage(deck, 'en')).toBe(deck)
    expect(addLanguage(deck, 'not a tag')).toBe(deck)
    expect(addLanguage({ title: 'x' }, 'de').languages).toEqual(['de'])
    expect(deckLanguages({ lang: 'en', languages: ['en', 'es', 'ES', 'bad tag'] })).toEqual(['es'])
  })

  it("removes a language and every translation into it", () => {
    const deck = freeze(makeDeck())
    const out = removeLanguage(deck, 'es')
    expect(out.languages).toEqual(['fr'])
    expect(out.i18n).toBeUndefined()
    expect(out.slides[0].i18n).toBeUndefined()
    expect(out.slides[0].elements.every(el => !el.i18n)).toBe(true)
    expect(out.slides[0].elements[3]).toBe(deck.slides[0].elements[3])
    expect(JSON.stringify(out)).not.toContain('"es"')
  })
})

describe('pickDeckLang and requestLanguages', () => {
  const deck = { lang: 'en', languages: ['es', 'pt-BR', 'zh-Hant'] }
  it('takes an explicit language the deck has, else the viewer’s, else the source', () => {
    expect(pickDeckLang(deck, { explicit: 'es' })).toBe('es')
    expect(pickDeckLang(deck, { explicit: 'en', preferred: ['es'] })).toBe('en')
    expect(pickDeckLang(deck, { explicit: 'de', preferred: ['de', 'es'] })).toBe('es')
    expect(pickDeckLang(deck, { preferred: ['pt'] })).toBe('pt-BR')
    expect(pickDeckLang(deck, { preferred: ['es-MX'] })).toBe('es')
    expect(pickDeckLang(deck, { preferred: ['zh-TW'] })).toBe('zh-Hant')
    expect(pickDeckLang(deck, { preferred: ['en-GB', 'es'] })).toBe('en')
    expect(pickDeckLang(deck, { preferred: ['ja'] })).toBe('en')
    expect(pickDeckLang({ lang: 'pt' , languages: ['en'] }, { preferred: ['pt-BR'] })).toBe('pt')
    expect(pickDeckLang({ title: 'x' }, { preferred: ['es'] })).toBe(null)
  })

  it('puts the viewer’s last pick, then the author’s pinned language, before the viewer’s languages', () => {
    expect(pickDeckLang(deck, { remembered: 'pt-BR', preferred: ['es'] })).toBe('pt-BR')
    expect(pickDeckLang(deck, { explicit: 'es', remembered: 'pt-BR' })).toBe('es')
    expect(pickDeckLang({ ...deck, shareLang: 'zh-Hant' }, { preferred: ['es'] })).toBe('zh-Hant')
    expect(pickDeckLang({ ...deck, shareLang: 'zh-Hant' }, { remembered: 'es' })).toBe('es')
    // A language the deck doesn't have counts for nothing
    expect(pickDeckLang({ ...deck, shareLang: 'de' }, { remembered: 'ja', preferred: ['es'] })).toBe('es')
  })

  it('reads ?lang=, the cookie, then Accept-Language by weight', () => {
    expect(requestLanguages({ lang: 'fr' }, { cookie: 'a=1; parallax_locale=de', 'accept-language': 'es;q=0.5, pt-BR, *;q=0.1' }))
      .toEqual(['fr', 'de', 'pt-BR', 'es'])
    expect(requestLanguages({}, {})).toEqual([])
  })
})

describe('swapSourceLanguage', () => {
  // makeDeck without its draft, whose mark a swap doesn't keep
  const reviewed = () => {
    const deck = makeDeck()
    deck.slides[0].elements[2].i18n.es['data.0.1'] = tr('Masa', 'Mass')
    return deck
  }

  it('makes a translation the text, keeping the old text as a translation into the old source', () => {
    const deck = freeze(reviewed())
    const out = swapSourceLanguage(deck, 'es')
    expect(out.lang).toBe('es')
    expect(out.languages).toEqual(['en', 'fr'])
    expect(out.title).toBe('Estrellas')
    expect(out.sequenceSections).toEqual(['Intro', { label: 'Resultados' }])
    const [e1, e2, e3, e4] = out.slides[0].elements
    expect(e1.content).toBe('<p>Hola <span data-math-latex="x">x</span></p>')
    // Its Spanish box is its box; its old one, English's
    expect([e1.x, e1.y, e1.width, e1.height]).toEqual([10, 20, 360, 90])
    expect(e1.i18n).toEqual({ en: { content: tr('<p>Hello <span data-math-latex="x">x</span></p>', '<p>Hola <span data-math-latex="x">x</span></p>'), _box: { width: 300, height: 80 } } })
    expect(e2.source).toBe('title: Ventas\nA: 1')
    // A cell with no Spanish keeps its text, and is missing in English
    expect(e3.data).toEqual([['Nombre', 'Masa'], ['Sun', '1']])
    expect(e4).toBe(deck.slides[0].elements[3])
    expect(out.slides[0].notes).toBe('Di hola')
    expect(translationStatus(out, 'en')).toMatchObject({ missing: 3, stale: 0, draft: 0 })
    expect(translationSegments(out, 'en').filter(s => s.status === 'missing').map(s => s.source)).toEqual(['Intro', 'Sun', '1'])
    // French was made from the English text: stale where it changed
    expect(deckLanguages(out)).toEqual(['en', 'fr'])
  })

  it('swapped back, restores the deck', () => {
    const deck = freeze(reviewed())
    expect(swapSourceLanguage(swapSourceLanguage(deck, 'es'), 'en')).toEqual(deck)
  })

  it('leaves the deck for a language it has not, and needs a source language', () => {
    const deck = freeze(reviewed())
    expect(swapSourceLanguage(deck, 'de')).toBe(deck)
    expect(swapSourceLanguage(deck, 'en')).toBe(deck)
    expect(() => swapSourceLanguage({ ...deck, lang: undefined }, 'es')).toThrow(/no language/)
  })

  it('drops a draft mark, as the translation is now the text', () => {
    const out = swapSourceLanguage(makeDeck(), 'es')
    expect(out.slides[0].elements[2].data[0][1]).toBe('Masa')
    expect(translationStatus(out, 'en').draft).toBe(0)
  })
})

describe('segmentRef', () => {
  it('names a segment for setTranslation', () => {
    const deck = makeDeck()
    const seg = translationSegments(deck, 'fr').find(s => s.elementId === 'e3')
    const out = setTranslation(deck, segmentRef(seg), 'fr', 'Nom')
    expect(out.slides[0].elements[2].i18n.fr['data.0.0'].t).toBe('Nom')
  })
})

describe('the viewer’s language menu', () => {
  it('unpins links when the language they opened in is removed', () => {
    expect(removeLanguage({ lang: 'en', languages: ['es'], shareLang: 'es' }, 'es')).toEqual({ lang: 'en', languages: [] })
    expect(removeLanguage({ lang: 'en', languages: ['es', 'fr'], shareLang: 'fr' }, 'es').shareLang).toBe('fr')
  })

  it('pins links to the deck’s own language or a translation, else to nothing', () => {
    expect(pinnedLang({ lang: 'en', languages: ['es'], shareLang: 'es' })).toBe('es')
    expect(pinnedLang({ lang: 'en', languages: ['es'], shareLang: 'en' })).toBe('en')
    expect(pinnedLang({ lang: 'en', languages: ['es'], shareLang: 'fr' })).toBe(null)
    expect(pinnedLang({ lang: 'en', languages: ['es'] })).toBe(null)
  })

  it('names each language in itself', () => {
    expect(nativeLanguageName('es')).toBe('Español')
    expect(nativeLanguageName('ja')).toBe('日本語')
    expect(nativeLanguageName('')).toBe('')
  })

  it('says a language is machine translated only when every translation is an unreviewed draft', () => {
    const deck = makeDeck()
    expect(machineOnly(deck, 'es')).toBe(false)
    expect(machineOnly(deck, 'fr')).toBe(false)
    const drafts = { lang: 'en', languages: ['de'], title: 'Stars', slides: [], i18n: { de: { title: tr('Sterne', 'Stars', { d: true }) } } }
    expect(machineOnly(drafts, 'de')).toBe(true)
  })

  it('lists the deck’s own language first, then its translations, with links when asked', () => {
    const menu = deckLanguageMenu(makeDeck(), code => `/share/abc?lang=${code}`)
    expect(menu.map(i => i.code)).toEqual(['en', 'es', 'fr'])
    expect(menu[0]).toEqual({ code: 'en', name: 'English', machine: false, href: '/share/abc?lang=en' })
    expect(deckLanguageMenu(makeDeck())[1]).not.toHaveProperty('href')
    expect(deckLanguageMenu({ lang: 'en', slides: [] })).toEqual([])
    expect(deckLanguageMenu({ languages: ['es'], slides: [] })).toEqual([])
  })
})
