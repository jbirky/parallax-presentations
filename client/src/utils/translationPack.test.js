// @vitest-environment happy-dom
// Copying a deck's texts for an AI chat, reading its reply back, and the
// checks translations go through (shared with the server's set_translations)
import { describe, it, expect } from 'vitest'
import { translationPack, segmentIdOf, readPastedTranslations, applyPastedTranslations, cleanPastedHtml } from './translationPack'
import { checkedTranslation, checkedDsl } from './translationChecks'
import { translationSegments, translationStatus } from './translations'

const deck = () => ({
  title: 'Stars', lang: 'en', languages: ['es'],
  slides: [
    { id: 'slide-aaaaaa-1', notes: 'Say hello', elements: [
      { id: 'el-bbbbbb-1', type: 'text', content: '<p style="text-align:center">Mass <span data-math-latex="m">m</span> <sup data-cite="kepler">[1]</sup></p>' },
      { id: 'el-cccccc-2', type: 'chart', source: 'title: Sales\nYear, A, B\n2020, 1, 2' },
      { id: 'el-dddddd-3', type: 'poll', question: 'Which?', options: ['Red', 'Blue'] },
    ] },
  ],
})

describe('translationPack', () => {
  it('writes a prompt and one JSON line per text, with ids as the server writes them', () => {
    const d = deck()
    const segs = translationSegments(d, 'es')
    const text = translationPack(d, segs, { code: 'en', name: 'English' }, { code: 'es', name: 'Spanish' })
    expect(text).toMatch(/from English \(en\) into Spanish \(es\)/)
    const rows = text.split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l))
    expect(rows.map(r => r.id)).toEqual(['deck:title', 'sslide-:notes', 'sslide-.el-bbb:content', 'sslide-.el-ccc:source', 'sslide-.el-ddd:question', 'sslide-.el-ddd:options.0', 'sslide-.el-ddd:options.1'])
    expect(rows[2]).toMatchObject({ kind: 'html', type: 'text', source: d.slides[0].elements[0].content })
    expect(rows[1]).toMatchObject({ of: 'slide' })
  })
})

describe('readPastedTranslations', () => {
  it('reads JSON lines in code fences, and a JSON list, and names lines that do not read', () => {
    const reply = 'Here you go:\n```json\n{"id": "a", "text": "Uno"}\n{"id": "b", "text": "Dos"},\n{oops}\n```'
    expect(readPastedTranslations(reply)).toEqual({ items: [{ id: 'a', text: 'Uno', line: 3 }, { id: 'b', text: 'Dos', line: 4 }], bad: [5] })
    expect(readPastedTranslations('[{"id":"a","text":"x"}]').items).toEqual([{ id: 'a', text: 'x', line: 1 }])
  })
})

describe('applyPastedTranslations', () => {
  it('round-trips a pack: writes drafts and refuses what does not check', () => {
    const d = deck()
    const idOf = segmentIdOf(d)
    const segs = translationSegments(d, 'es')
    const id = key => idOf(segs.find(s => s.pathKey === key))
    const lines = [
      { id: 'deck:title', text: 'Estrellas' },
      { id: id('notes'), text: 'Di hola' },
      { id: id('content'), text: '<p>Masa <span data-math-latex="m">m</span> <sup data-cite="kepler">[1]</sup><img src="x" onerror="alert(1)"></p>' },
      { id: id('source'), text: 'title: Ventas\nAño, A\n2020, 1' },
      { id: id('question'), text: '  ' },
      { id: id('options.0'), text: 'Rojo' },
      { id: 'sNOPE:notes', text: 'x' },
    ].map(o => JSON.stringify(o)).join('\n')
    const { deck: out, written, refused } = applyPastedTranslations(d, 'es', '```\n' + lines + '\n```')
    expect(written).toBe(4)
    expect(refused.map(r => r.id)).toEqual(['sNOPE:notes', id('source'), id('question')])
    expect(refused[1].reason).toMatch(/reads as 1 series .* where the source has 2 series/)
    expect(refused[2].reason).toMatch(/empty/)
    const after = translationSegments(out, 'es')
    expect(translationStatus(out, 'es')).toMatchObject({ draft: 4 })
    const content = after.find(s => s.pathKey === 'content').translation
    // The source's block style is carried over; handlers are dropped
    expect(content).toMatch(/^<p style="text-align:center">Masa/)
    expect(content).not.toMatch(/onerror/)
  })

  it('refuses a text box that drops its math or citation', () => {
    const d = deck()
    const { refused } = applyPastedTranslations(d, 'es', JSON.stringify({ id: 'sslide-.el-bbb:content', text: '<p>Masa</p>' }))
    expect(refused[0].reason).toMatch(/0 math spans .* where the source has 1/)
  })
})

describe('translationChecks', () => {
  it('checks each kind as set_translations does', () => {
    expect(checkedTranslation({ path: ['label'], kind: 'label', value: 'Mass' }, ' Masa ', 'graph')).toBe('Masa')
    expect(() => checkedTranslation({ path: ['label'], kind: 'plain', value: 'Mass' }, '', 'graph')).toThrow(/empty/)
    expect(() => checkedDsl('gantt', ['source'], 'gantt\n section A\n Task :a1, 2024-01-01, 3d', 'nope nope')).toThrow()
    expect(checkedDsl('markdown', ['content'], '# Hi', '# Hola')).toBe('# Hola')
  })
})

describe('cleanPastedHtml', () => {
  it('drops scripts, handlers and script URLs', () => {
    expect(cleanPastedHtml('<p onclick="x()">a<script>bad()</script><a href="javascript:x()">b</a></p>')).toBe('<p>a<a>b</a></p>')
  })
})
