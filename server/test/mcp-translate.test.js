// Translating a presentation through MCP (mcp/translate.js): segment ids,
// get_translatable's pages, set_translations' checks, update_deck's
// languages, and check_deck in a translation. Needs no database.

const { describe, it, before } = require('node:test')
const assert = require('node:assert/strict')
const markdown = require('../mcp/markdown')
const { runEdits, EditError } = require('../mcp/edits')
const translate = require('../mcp/translate')
const review = require('../mcp/review')
const shared = require('../mcp/shared')
const format = require('../mcp/format')

const CHART = 'Year\tSales\tCost\n2020\t1\t2\n2021\t3\t4'
const deck = () => ({
  title: 'Filters',
  lang: 'en',
  slides: [
    { id: '7f3a9c21-0000-4000-8000-000000000001', notes: 'Welcome everyone', elements: [
      { id: 'aa11bb22-0000-4000-8000-000000000001', type: 'text', x: 60, y: 40, width: 840, height: 100, content: '<h2 style="text-align:center">RC filters</h2>' },
    ] },
    { id: '7f3a9c21-0000-4000-8000-000000000002', elements: [
      { id: 'aa11bb22-0000-4000-8000-000000000002', type: 'text', x: 40, y: 120, width: 420, height: 160, content: '<p>The cutoff is <span data-math-latex="f_c = 1/2\\pi RC" data-math-display="false"></span><sup data-cite="smith2020">[1]</sup></p>' },
      { id: 'cc33', type: 'chart', x: 480, y: 120, width: 400, height: 300, source: CHART },
      { id: 'dd44', type: 'timeline', items: [{ label: 'Start' }, { label: 'End', description: 'The end' }] },
    ] },
  ],
})
const write = (d, input, opts = {}) => runEdits(d, [{ op: 'set_translations', ...input }], { internal: true, ...opts }).lines.join('\n')
const segs = (d, input) => translate.getTranslatable(d, input).split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l))
const idOf = (d, lang, pred) => segs(d, { lang, status: ['missing', 'stale', 'draft', 'current'] }).find(pred).id

describe('translation segment ids', () => {
  it('are short, and name the same text back', () => {
    const d = shared.addLanguage(deck(), 'es')
    const refs = translate.refMaps(d)
    for (const seg of shared.translationSegments(d, 'es')) {
      const id = translate.segmentId(seg, refs)
      const at = translate.parseSegmentId(d, id)
      assert.equal(at.scope, seg.scope)
      assert.equal(at.pathKey, seg.pathKey)
      if (seg.slideId) assert.equal(at.slide.id, seg.slideId)
      if (seg.elementId) assert.equal(at.element.id, seg.elementId)
    }
    const ids = shared.translationSegments(d, 'es').map(seg => translate.segmentId(seg, refs))
    assert.deepEqual(ids.slice(0, 4), ['deck:title', 's7f3a9c21-0000-4000-8000-000000000001:notes', 's7f3a9c21-0000-4000-8000-000000000001.aa11bb:content', 's7f3a9c21-0000-4000-8000-000000000002.aa11bb:content'])
    assert.ok(ids.includes('s7f3a9c21-0000-4000-8000-000000000002.dd44:items.1.description'))
  })

  it('take the shortest prefix that names one slide, or the index', () => {
    const d = { slides: [{ id: 'abcdef12', elements: [] }, { id: 'abcdef34', elements: [] }, { id: 's1', elements: [] }, { id: 's10', elements: [] }, { id: 'a.b', elements: [] }] }
    const refs = translate.refMaps(d)
    assert.deepEqual(d.slides.map(s => refs.slide(s.id)), ['abcdef1', 'abcdef3', 's1', 's10', '~4'])
    assert.equal(translate.parseSegmentId(d, 'sabcdef3:notes').slide.id, 'abcdef34')
    assert.equal(translate.parseSegmentId(d, 's~4:notes').slide.id, 'a.b')
    assert.throws(() => translate.parseSegmentId(d, 'sabc:notes'), /No slide matches/)
    assert.throws(() => translate.parseSegmentId(d, 'nonsense'), /isn't a segment id/)
  })
})

describe('get_translatable', () => {
  before(() => markdown.ready())

  it('gives texts in slide order as JSON lines, text boxes as Markdown', () => {
    const d = shared.addLanguage(deck(), 'es')
    const text = translate.getTranslatable(d, { lang: 'es' })
    assert.match(text, /^Translating "Filters" from en into es: 8 of 8 texts missing or stale\./)
    assert.match(text, /Keep \$…\$ math, \[@key\] citations/)
    assert.match(text, /dsl texts here: chart, a chart's data table/)
    assert.match(text, /## The presentation\n\{"id":"deck:title"/)
    assert.match(text, /\n## Slide 2\n/)
    const rows = segs(d, { lang: 'es' })
    const body = rows.find(r => r.type === 'text' && /cutoff/.test(r.source))
    assert.equal(body.source, 'The cutoff is $f_c = 1/2\\pi RC$[@smith2020]')
    assert.equal(body.kind, 'html')
    assert.equal(rows.find(r => r.type === 'chart').source, CHART)
    assert.equal(rows[0].of, 'presentation')
  })

  it('pages with a cursor, and filters by status and slides', () => {
    let d = shared.addLanguage(deck(), 'es')
    const first = translate.getTranslatable(d, { lang: 'es', limit: 3 })
    const ids = segs(d, { lang: 'es', limit: 3 }).map(r => r.id)
    assert.equal(ids.length, 3)
    const cursor = /cursor "([^"]+)"/.exec(first)[1]
    assert.equal(cursor, ids[2])
    const next = segs(d, { lang: 'es', limit: 3, cursor }).map(r => r.id)
    assert.equal(next.length, 3)
    assert.ok(!next.some(id => ids.includes(id)))
    assert.throws(() => translate.getTranslatable(d, { lang: 'es', cursor: 'deck:gone' }), /no longer names/)

    assert.deepEqual(segs(d, { lang: 'es', slides: '1' }).map(r => r.id), ['s7f3a9c21-0000-4000-8000-000000000001:notes', 's7f3a9c21-0000-4000-8000-000000000001.aa11bb:content'])
    assert.equal(segs(d, { lang: 'es', slides: [2] }).length, 5)
    assert.equal(segs(d, { lang: 'es', slides: '1-2' }).length, 7)

    write(d, { lang: 'es', items: [{ id: 'deck:title', text: 'Filtros' }] })
    assert.equal(segs(d, { lang: 'es' }).length, 7)
    assert.deepEqual(segs(d, { lang: 'es', status: ['draft'] }).map(r => [r.id, r.translation]), [['deck:title', 'Filtros']])
    // A source changed since: stale, with the old translation
    d.title = 'RC filters'
    assert.deepEqual(segs(d, { lang: 'es', status: ['stale'] }).map(r => [r.status, r.source, r.translation]), [['stale', 'RC filters', 'Filtros']])
    assert.throws(() => translate.getTranslatable(d, { lang: 'es', status: ['done'] }), /status takes/)
    assert.throws(() => translate.getTranslatable(d, { lang: 'de' }), /isn't translated into "de"/)
    assert.throws(() => translate.getTranslatable(d, { lang: 'en' }), /is the language the presentation is written in/)
  })
})

describe('set_translations', () => {
  before(() => markdown.ready())

  it('adds the language and writes drafts, text boxes from Markdown with their block styles', () => {
    const d = deck()
    const title = idOf(shared.addLanguage(deck(), 'es'), 'es', r => r.source === '## RC filters')
    const said = write(d, { lang: 'es', items: [{ id: title, text: '## Filtros RC' }, { id: 'deck:title', text: '  Filtros  ' }] })
    assert.match(said, /^Wrote 2 translations into es as drafts/)
    assert.match(said, /Added es to the presentation's languages\./)
    assert.match(said, /Left in es: 6 missing, 0 stale, 2 drafts to review, 0 current, of 8\./)
    assert.deepEqual(d.languages, ['es'])
    const entry = d.slides[0].elements[0].i18n.es.content
    assert.equal(entry.t, '<h2 style="text-align:center">Filtros RC</h2>')
    assert.equal(entry.d, true)
    assert.equal(entry.s, shared.textHash('<h2 style="text-align:center">RC filters</h2>'))
    assert.deepEqual(d.i18n, { es: { title: { t: 'Filtros', s: shared.textHash('Filters'), d: true } } })
    // draft: false writes reviewed ones
    write(d, { lang: 'es', items: [{ id: 'deck:title', text: 'Filtros' }], draft: false })
    assert.equal(d.i18n.es.title.d, undefined)
  })

  it('refuses math and citations that differ from the source, and writes the rest', () => {
    const d = shared.addLanguage(deck(), 'es')
    const body = idOf(d, 'es', r => /cutoff/.test(r.source))
    const said = write(d, { lang: 'es', items: [
      { id: body, text: 'La frecuencia de corte es [@smith2020]' },
      { id: 'deck:title', text: 'Filtros' },
    ] })
    assert.match(said, /Refused 1 item[\s\S]*it has 0 math spans \(\$…\$\) where the source has 1/)
    assert.equal(d.slides[1].elements[0].i18n, undefined)
    assert.throws(() => write(d, { lang: 'es', items: [{ id: body, text: 'La frecuencia de corte es $f_c = 1/2\\pi RC$ [@jones]' }] }),
      err => err instanceof EditError && /cites \[@jones\] where the source cites \[@smith2020\]/.test(err.message))
    write(d, { lang: 'es', items: [{ id: body, text: 'La frecuencia de corte es $f_c = 1/2\\pi RC$ [@smith2020]' }] })
    assert.match(d.slides[1].elements[0].i18n.es.content.t, /^<p>La frecuencia de corte es <span data-math-latex="f_c = 1\/2\\pi RC"[^>]*><\/span> <sup data-cite="smith2020"/)
  })

  it('re-reads little languages, refusing a source that no longer reads the same', () => {
    const d = shared.addLanguage(deck(), 'es')
    const chart = idOf(d, 'es', r => r.type === 'chart')
    assert.throws(() => write(d, { lang: 'es', items: [{ id: chart, text: 'Año\tVentas\n2020\t1\n2021\t3' }] }), /reads as 1 series and 2 categories where the source has 2 series and 2 categories/)
    assert.throws(() => write(d, { lang: 'es', items: [{ id: chart, text: 'Año' }] }), /no longer reads/)
    write(d, { lang: 'es', items: [{ id: chart, text: 'Año\tVentas\tCoste\n2020\t1\t2\n2021\t3\t4' }] })
    assert.match(d.slides[1].elements[1].i18n.es.source.t, /^Año\tVentas/)

    const geo = { lang: 'en', languages: ['es'], slides: [{ id: 'g', elements: [{ id: 'geo1', type: 'geometry', script: 'A = Point(0, 0) {label="Start"}\nB = Point(1, 0)' }] }] }
    assert.throws(() => write(geo, { lang: 'es', items: [{ id: 'sg.geo1:script', text: 'Inicio = Point(0, 0)\nB = Point(1, 0)' }] }), /reads as the objects Inicio = Point/)
    write(geo, { lang: 'es', items: [{ id: 'sg.geo1:script', text: 'A = Point(0, 0) {label="Inicio"}\nB = Point(1, 0)' }] })
  })

  it('refuses empty labels, the source language and codes that are not languages', () => {
    const d = shared.addLanguage(deck(), 'es')
    const label = idOf(d, 'es', r => r.source === 'Start')
    assert.throws(() => write(d, { lang: 'es', items: [{ id: label, text: '   ' }] }), /text is empty/)
    assert.throws(() => write(d, { lang: 'en', items: [{ id: label, text: 'x' }] }), /en is the language the presentation is written in/)
    assert.throws(() => write(d, { lang: 'not a code', items: [{ id: label, text: 'x' }] }), /isn't a BCP 47 language code/)
    assert.throws(() => runEdits(d, [{ op: 'set_translations', lang: 'es', items: [{ id: label, text: 'x' }] }]), /must be one of/)
  })

  it('confirms and removes translations, and sets a box in the language', () => {
    const d = shared.addLanguage(deck(), 'es')
    write(d, { lang: 'es', items: [{ id: 'deck:title', text: 'Filtros' }] })
    d.title = 'RC filters'
    const said = write(d, { lang: 'es', items: [{ id: 'deck:title', confirm: true }] })
    assert.match(said, /^Confirmed 1\./)
    assert.deepEqual(d.i18n.es.title, { t: 'Filtros', s: shared.textHash('RC filters') })
    const body = idOf(d, 'es', r => /cutoff/.test(r.source))
    assert.throws(() => write(d, { lang: 'es', items: [{ id: body, confirm: true }] }), /no translation to confirm/)
    const element = body.split(':')[0]
    assert.match(write(d, { lang: 'es', items: [{ id: element, box: { width: 600, height: 200 } }] }), /^Set 1 box in es\./)
    assert.deepEqual(d.slides[1].elements[0].i18n.es._box, { width: 600, height: 200 })
    assert.equal(shared.localizeDeck(d, 'es').slides[1].elements[0].width, 600)
    assert.throws(() => write(d, { lang: 'es', items: [{ id: 'deck:title', box: { width: 10 } }] }), /only an element has a box/)
    assert.match(write(d, { lang: 'es', items: [{ id: 'deck:title', remove: true }] }), /^Removed 1\./)
    assert.equal(d.i18n, undefined)
  })

  it('leaves alone elements people are editing', () => {
    const d = shared.addLanguage(deck(), 'es')
    const body = idOf(d, 'es', r => /cutoff/.test(r.source))
    const held = new Map([['aa11bb22-0000-4000-8000-000000000002', 'u1']])
    const said = write(d, { lang: 'es', items: [{ id: body, text: 'x $a$ [@smith2020]' }, { id: 'deck:title', text: 'Filtros' }] }, { held })
    assert.match(said, /someone is editing this element/)
    assert.equal(d.slides[1].elements[0].i18n, undefined)
    assert.ok(d.i18n.es.title)
  })
})

describe("update_deck's languages", () => {
  it('adds languages, and removes them with their translations', () => {
    const d = deck()
    assert.match(runEdits(d, [{ op: 'update_deck', languages: ['es', 'fr'] }]).lines[0], /languages: added es, fr/)
    write(d, { lang: 'fr', items: [{ id: 'deck:title', text: 'Filtres' }] })
    const said = runEdits(d, [{ op: 'update_deck', languages: ['es'] }]).lines[0]
    assert.match(said, /languages: removed fr, with their translations/)
    assert.deepEqual(d.languages, ['es'])
    assert.equal(d.i18n, undefined)
    assert.throws(() => runEdits(d, [{ op: 'update_deck', languages: ['en'] }]), /en is the language the presentation is written in/)
    assert.throws(() => runEdits(d, [{ op: 'update_deck', languages: ['??'] }]), /isn't a BCP 47/)
  })
})

describe("update_deck's shareLang", () => {
  it('pins links to its own language or a translation, and unpins them', () => {
    const d = deck()
    assert.throws(() => runEdits(d, [{ op: 'update_deck', shareLang: 'es' }]), /doesn't read in es: shareLang takes en/)
    // A language added in the same change can be pinned
    assert.match(runEdits(d, [{ op: 'update_deck', languages: ['es'], shareLang: 'es' }]).lines[0], /languages: added es, links to open in es/)
    assert.equal(d.shareLang, 'es')
    assert.match(format.deckOutline(d), /links open in es/)
    assert.match(runEdits(d, [{ op: 'update_deck', shareLang: 'en' }]).lines[0], /links to open in en/)
    assert.match(runEdits(d, [{ op: 'update_deck', shareLang: '' }]).lines[0], /links open in the viewer's language/)
    assert.equal(d.shareLang, undefined)
    assert.throws(() => runEdits(d, [{ op: 'update_deck', shareLang: '??' }]), /BCP 47/)
  })

  it('unpins links when the language they opened in is removed', () => {
    const d = deck()
    runEdits(d, [{ op: 'update_deck', languages: ['es', 'fr'], shareLang: 'fr' }])
    assert.match(runEdits(d, [{ op: 'update_deck', languages: ['es'] }]).lines[0], /removed fr[\s\S]*links open in the viewer's language/)
    assert.equal(d.shareLang, undefined)
    assert.equal(shared.removeLanguage({ lang: 'en', languages: ['es'], shareLang: 'es' }, 'es').shareLang, undefined)
    assert.equal(shared.removeLanguage({ lang: 'en', languages: ['es', 'fr'], shareLang: 'fr' }, 'es').shareLang, 'fr')
  })
})

describe('check_deck in a translation', () => {
  before(() => markdown.ready())

  it('reports text boxes whose translation likely no longer fits', () => {
    const d = shared.addLanguage(deck(), 'de')
    d.slides[1].elements[0].sizeMode = 'shrink'
    const body = idOf(d, 'de', r => /cutoff/.test(r.source))
    const title = idOf(d, 'de', r => r.source === '## RC filters')
    write(d, { lang: 'de', items: [
      { id: body, text: 'Die Grenzfrequenz, bei der die Ausgangsleistung auf die Hälfte der Eingangsleistung abgefallen ist, beträgt nach der bekannten Formel für Tiefpassfilter erster Ordnung $f_c = 1/2\\pi RC$ [@smith2020], wie in zahlreichen Lehrbüchern beschrieben.' },
      { id: title, text: '## RC-Filter' },
    ] })
    const report = review.checkDeck(shared.localizeDeck(d, 'de'), { source: d, lang: 'de' })
    assert.match(report, /found on 2 slides in de\./)
    assert.match(report, /In de, of 8 texts: 6 missing/)
    assert.match(report, /## Slide 2[\s\S]*`aa11bb22-0000-4000-8000-000000000002` in de: its text is about \d+% taller than the source's, so it would shrink to about \d+% of its size/)
    assert.doesNotMatch(report, /`aa11bb22-0000-4000-8000-000000000001` in de/)
    // A box of its own in German makes room
    write(d, { lang: 'de', items: [{ id: body.split(':')[0], box: { width: 880, height: 400 } }] })
    assert.doesNotMatch(review.checkDeck(shared.localizeDeck(d, 'de'), { source: d, lang: 'de' }), /in de: its text/)
    // A box that doesn't shrink runs past its bottom
    const fixed = shared.addLanguage(deck(), 'de')
    write(fixed, { lang: 'de', items: [{ id: body, text: 'Die Grenzfrequenz, bei der die Ausgangsleistung auf die Hälfte der Eingangsleistung abgefallen ist, beträgt nach der bekannten Formel für Tiefpassfilter erster Ordnung $f_c = 1/2\\pi RC$ [@smith2020], wie in zahlreichen Lehrbüchern beschrieben.' }] })
    assert.match(review.checkDeck(shared.localizeDeck(fixed, 'de'), { source: fixed, lang: 'de' }), /would run about \d+ px past the bottom of its box/)
  })

  it('reports tables whose translated cells wrap past the bottom of their box, and shapes whose label runs past their sides', () => {
    const d = shared.addLanguage(deck(), 'es')
    d.slides[1].elements.push(
      { id: 'tb55', type: 'table', x: 40, y: 300, width: 420, height: 120, fontSize: 14, cellPadding: 8, data: [['Filter', 'Cutoff', 'Use'], ['RC', '1 kHz', 'Audio'], ['RL', '10 kHz', 'Power'], ['LC', '1 MHz', 'Radio']] },
      { id: 'sh66', type: 'shape', shape: 'rect', x: 500, y: 440, width: 140, height: 60, fontSize: 16, text: 'Input' },
    )
    // Fits as it is
    assert.doesNotMatch(review.checkDeck(shared.localizeDeck(d, 'es'), { source: d, lang: 'es' }), /Table `tb55`|Shape `sh66`/)
    const cell = (r, c) => idOf(d, 'es', x => x.id.endsWith(`:data.${r}.${c}`))
    write(d, { lang: 'es', items: [
      { id: cell(0, 0), text: 'Tipo de filtro pasivo de primer orden' },
      { id: cell(0, 1), text: 'Frecuencia de corte aproximada en hercios' },
      { id: cell(0, 2), text: 'Aplicación habitual en la práctica de laboratorio' },
      { id: cell(1, 2), text: 'Ecualización de señales de audio en mezcladoras analógicas' },
      { id: cell(2, 2), text: 'Fuentes de alimentación conmutadas y reguladores de potencia' },
      { id: cell(3, 2), text: 'Sintonización de receptores y transmisores de radiofrecuencia' },
      { id: idOf(d, 'es', x => x.id.endsWith('sh66:text')), text: 'Señal de entrada del circuito' },
    ] })
    const report = review.checkDeck(shared.localizeDeck(d, 'es'), { source: d, lang: 'es' })
    assert.match(report, /## Slide 2[\s\S]*- Table `tb55` in es: its rows are about \d+% taller than the source's as the cells wrap, and would run about \d+ px past the bottom of its box\. Shorten the wording, or give it a bigger box in es/)
    assert.match(report, /- Shape `sh66` in es: its label is about \d+ px wide, in a shape 140 px wide, so about \d+ px of it would be cut off at its sides/)
    // Bigger boxes in Spanish make room
    const tableId = cell(0, 0).split(':')[0]
    const shapeId = idOf(d, 'es', x => x.id.endsWith('sh66:text')).split(':')[0]
    write(d, { lang: 'es', items: [{ id: tableId, box: { height: 420 } }, { id: shapeId, box: { width: 300 } }] })
    assert.doesNotMatch(review.checkDeck(shared.localizeDeck(d, 'es'), { source: d, lang: 'es' }), /Table `tb55`|Shape `sh66`/)
  })

  it('estimates a table taller as its cells wrap', () => {
    const el = { data: [['Short', 'Row']], fontSize: 14 }
    const wrapped = { data: [['A much longer cell that has to wrap onto several lines', 'Row']], fontSize: 14 }
    assert.ok(review.tableHeight(wrapped, 200) > review.tableHeight(el, 200))
    assert.equal(Math.round(review.tableHeight(el, 600)), Math.round(1 + 14 * 1.25 + 16 + 1))
  })

  it('counts wide scripts as wider', () => {
    const sizes = shared.textSizes(null)
    assert.ok(review.textHeight('<p>電気回路のカットオフ周波数について説明します電気回路のカットオフ周波数</p>', 400, sizes, 42) > review.textHeight('<p>About the cutoff of circuits, briefly</p>', 400, sizes, 42))
  })
})

describe('list_languages', () => {
  before(() => markdown.ready())
  it('says what the deck is written in and how far each translation is', () => {
    const d = deck()
    assert.match(translate.listLanguages(d), /is written in en\.\n\nIt has no translations yet/)
    write(d, { lang: 'es', items: [{ id: 'deck:title', text: 'Filtros' }] })
    assert.match(translate.listLanguages(d), /- es: 8 texts: 0 current, 1 draft \(machine translations not yet reviewed\), 7 missing/)
    assert.match(translate.listLanguages(d), /\?lang=<code> to the share link/)
  })
})
