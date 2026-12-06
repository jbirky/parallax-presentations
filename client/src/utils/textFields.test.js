// The registry of every translatable text field, type by type
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { TEXT_FIELDS, textFields, getAtPath, setAtPath, setTextField, slideTextFields, deckTextFields } from './textFields'
import { ELEMENT_DOCS } from './elementDocs'

const here = path.dirname(fileURLToPath(import.meta.url))
const fields = el => textFields(el).map(f => [f.path.join('.'), f.kind])

describe('TEXT_FIELDS', () => {
  it('has an entry for every element type, and none for types that are gone', () => {
    const types = Object.keys(ELEMENT_DOCS)
    expect(types.length).toBeGreaterThan(30)
    expect(types.filter(t => !TEXT_FIELDS[t])).toEqual([])
    expect(Object.keys(TEXT_FIELDS).filter(t => !ELEMENT_DOCS[t])).toEqual([])
  })

  it('covers every type the deck generator draws', () => {
    const source = fs.readFileSync(path.join(here, 'generateHTML.js'), 'utf8')
    const drawn = new Set([...source.matchAll(/el\.type === '([a-z0-9]+)'/g)].map(m => m[1]))
    expect([...drawn].filter(t => !TEXT_FIELDS[t])).toEqual([])
  })

  it('gives plugin, unknown and text-free types nothing', () => {
    expect(textFields({ type: 'plugin:pendulum', content: 'Hello' })).toEqual([])
    expect(textFields({ type: 'nope', content: 'Hello' })).toEqual([])
    expect(textFields({ type: 'code', content: 'print("hi")' })).toEqual([])
    expect(textFields({ type: 'latex', content: '\\alpha' })).toEqual([])
    expect(textFields({ type: 'html', content: '<b>hi</b>' })).toEqual([])
    expect(textFields({ type: 'constructor' })).toEqual([])
    expect(textFields(null)).toEqual([])
  })
})

describe('textFields', () => {
  it('reads text boxes as HTML and leaves out empty fields', () => {
    expect(textFields({ type: 'text', content: '<p>Hi</p>' })).toEqual([{ path: ['content'], kind: 'html', value: '<p>Hi</p>' }])
    expect(textFields({ type: 'text', content: '  ' })).toEqual([])
    expect(fields({ type: 'shape', text: 'Box' })).toEqual([['text', 'plain']])
    expect(fields({ type: 'shape', text: '' })).toEqual([])
  })

  it('reads each text-bearing type', () => {
    const cases = [
      [{ type: 'textpath', content: 'Along' }, [['content', 'plain']]],
      [{ type: 'text3d', content: '3D' }, [['content', 'plain']]],
      [{ type: 'markdown', content: '# Hi' }, [['content', 'dsl']]],
      [{ type: 'image', alt: 'A cat', popupText: 'More', citationText: 'Credit: me', src: 'x.png' }, [['alt', 'plain'], ['popupText', 'plain'], ['citationText', 'plain']]],
      [{ type: 'table', data: [['A', ''], ['b', 'c']] }, [['data.0.0', 'plain'], ['data.1.0', 'plain'], ['data.1.1', 'plain']]],
      [{ type: 'equation', latex: 'E=mc^2', terms: [{ id: 't', label: 'energy', note: 'all of it' }], sentence: 'The [energy](t)' },
        [['terms.0.label', 'label'], ['terms.0.note', 'plain'], ['sentence', 'dsl']]],
      [{ type: 'timeline', items: [{ label: 'One', description: 'first', image: 'x.png' }, { label: 'Two', detailedDescription: 'more' }] },
        [['items.0.label', 'plain'], ['items.1.label', 'plain'], ['items.0.description', 'plain'], ['items.1.detailedDescription', 'plain']]],
      [{ type: 'poll', question: 'Which?', options: ['Yes', '', 'No'], lowLabel: 'low', highLabel: 'high', prefix: '$', suffix: 'kg' },
        [['question', 'plain'], ['options.0', 'label'], ['options.2', 'label'], ['lowLabel', 'label'], ['highLabel', 'label'], ['prefix', 'plain'], ['suffix', 'plain']]],
      [{ type: 'graph', xLabel: 'time', yLabel: '$v$', expressions: [{ text: 'y=x' }, { text: '(1,2)', label: 'peak' }] },
        [['xLabel', 'label'], ['yLabel', 'label'], ['expressions.1.label', 'label']]],
      [{ type: 'circuit', vertices: [{ id: 'a', label: 'A' }], edges: [{ label: 'R_1', value: '10k' }], captions: { 2: 'Then', 1: 'First' } },
        [['vertices.0.label', 'label'], ['edges.0.label', 'label'], ['captions.1', 'plain'], ['captions.2', 'plain']]],
      [{ type: 'feynman', vertices: [{ label: 'x' }], edges: [{ label: 'e^-' }] }, [['vertices.0.label', 'label'], ['edges.0.label', 'label']]],
      [{ type: 'logic', parts: [{ kind: 'and', label: 'G1' }], captions: { 1: 'An AND gate' } }, [['parts.0.label', 'label'], ['captions.1', 'plain']]],
      [{ type: 'freebody', body: { label: 'm' }, forces: [{ label: 'F_g' }], net: { label: 'F' } },
        [['body.label', 'label'], ['forces.0.label', 'label'], ['net.label', 'label']]],
      [{ type: 'venn', sets: [{ id: 'A', label: 'Cats' }], universe: { label: 'Pets' }, regions: { label: 'roman' }, captions: { 1: 'Both' } },
        [['sets.0.label', 'label'], ['universe.label', 'label'], ['captions.1', 'plain']]],
      [{ type: 'raydiagram', parts: [{ label: 'Lens' }], sources: [{ label: 'O' }], image: { label: 'I' } },
        [['parts.0.label', 'label'], ['sources.0.label', 'label'], ['image.label', 'label']]],
      [{ type: 'imageviewer', alt: 'Before', alt2: 'After', label: 'Then', label2: 'Now', views: [{ caption: 'Zoomed' }, {}] },
        [['alt', 'plain'], ['alt2', 'plain'], ['label', 'plain'], ['label2', 'plain'], ['views.0.caption', 'plain']]],
      [{ type: 'chart', source: 'A, 1' }, [['source', 'dsl']]],
      [{ type: 'gantt', source: 'Task: 1-3' }, [['source', 'dsl']]],
      [{ type: 'timing', source: '{}', steps: [{ to: 1, caption: 'Clock' }] }, [['source', 'dsl'], ['steps.0.caption', 'plain']]],
      [{ type: 'music', source: 'X:1' }, [['source', 'dsl']]],
      [{ type: 'geometry', script: 'A = (0, 0)', steps: [{ to: 1, caption: 'A point' }] }, [['script', 'dsl'], ['steps.0.caption', 'plain']]],
      [{ type: 'molecule', citationText: 'PDB 1ABC' }, [['citationText', 'plain']]],
    ]
    for (const [el, want] of cases) expect([el.type, fields(el)]).toEqual([el.type, want])
  })

  it('gives each field its value', () => {
    const el = { type: 'timeline', items: [{ label: 'One' }, { label: 'Two' }] }
    for (const f of textFields(el)) expect(getAtPath(el, f.path)).toBe(f.value)
  })
})

describe('setTextField', () => {
  it('returns a new element with the text changed, sharing the rest', () => {
    const el = { type: 'timeline', items: [{ label: 'One', date: '2020' }, { label: 'Two' }], style: { a: 1 } }
    const frozen = JSON.stringify(el)
    const next = setTextField(el, ['items', 1, 'label'], 'Zwei')
    expect(JSON.stringify(el)).toBe(frozen)
    expect(next).not.toBe(el)
    expect(next.items[1].label).toBe('Zwei')
    expect(Array.isArray(next.items)).toBe(true)
    expect(next.items[0]).toBe(el.items[0])
    expect(next.style).toBe(el.style)
    expect(textFields(next).map(f => f.value)).toEqual(['One', 'Zwei'])
  })

  it('round-trips every field', () => {
    const el = { type: 'poll', question: 'Q', options: ['a', 'b'], lowLabel: 'lo' }
    let next = el
    for (const f of textFields(el)) next = setTextField(next, f.path, f.value.toUpperCase())
    expect(textFields(next).map(f => f.value)).toEqual(['Q', 'A', 'B', 'LO'])
    for (const f of textFields(next)) next = setTextField(next, f.path, getAtPath(el, f.path))
    expect(next).toEqual(el)
  })

  it('makes the steps a path needs', () => {
    expect(setAtPath({}, ['a', 0, 'b'], 'x')).toEqual({ a: [{ b: 'x' }] })
    const o = { a: 'same' }
    expect(setAtPath(o, ['a'], 'same')).toBe(o)
  })
})

describe('slide and deck fields', () => {
  it('reads a slide’s notes, outline notes and section', () => {
    const slide = { notes: 'Say hi', outlineNotes: [{ text: 'Point', level: 0 }, { text: '' }], section: 'Intro', elements: [] }
    expect(slideTextFields(slide).map(f => [f.path.join('.'), f.kind, f.value])).toEqual([
      ['notes', 'plain', 'Say hi'], ['outlineNotes.0.text', 'plain', 'Point'], ['section', 'plain', 'Intro'],
    ])
    expect(slideTextFields({})).toEqual([])
  })

  it('reads a deck’s title and sequence sections', () => {
    const deck = { title: 'Talk', sequenceSections: ['One', { label: 'Two' }, ''] }
    expect(deckTextFields(deck).map(f => [f.path.join('.'), f.value])).toEqual([
      ['title', 'Talk'], ['sequenceSections.0', 'One'], ['sequenceSections.1.label', 'Two'],
    ])
  })
})
