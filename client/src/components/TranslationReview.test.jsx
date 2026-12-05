// @vitest-environment happy-dom
// The review table of a translation: filters, editing in place, Confirm,
// Confirm all drafts, jumping to a slide, the browser's translator and the
// copy-and-paste round trip with an AI chat
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import TranslationReview from './TranslationReview'
import { textHash, translationSegments, translationStatus } from '../utils/translations'
import { translateHtml } from '../utils/browserTranslate'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const tr = (t, src, d) => (d ? { t, s: textHash(src), d: true } : { t, s: textHash(src) })
const BODY = '<p>Mass <span data-math-latex="m"></span> of a <strong>star</strong></p>'
const deck = () => ({
  title: 'Stars', lang: 'en', languages: ['es'],
  slides: [
    { id: 's1', notes: 'Say hello', elements: [
      { id: 'e1', type: 'text', content: BODY, i18n: { es: { content: tr('<p>Masa <span data-math-latex="m"></span> de una <strong>estrella</strong></p>', BODY, true) } } },
      { id: 'e2', type: 'shape', text: 'Box', i18n: { es: { text: tr('Caja vieja', 'Old box') } } },
    ] },
    { id: 's2', elements: [
      { id: 'e3', type: 'chart', source: 'title: Sales\nYear, A, B\n2020, 1, 2' },
      { id: 'e4', type: 'poll', question: 'Which?', options: ['Red', 'Blue'], i18n: { es: { question: tr('¿Cuál?', 'Which?', true) } } },
    ] },
  ],
})

let root, el, current, onJump
function Harness({ initial }) {
  const [d, setD] = useState(initial)
  current = d
  // As the editor's setDeck: the updater runs at once
  const onChange = u => { const next = u(current); current = next; setD(next) }
  return <TranslationReview deck={d} lang="es" onChange={onChange} onJump={onJump} onClose={() => {}} />
}
async function open(initial = deck()) {
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
  await act(async () => root.render(<Harness initial={initial} />))
}
const rows = () => [...el.querySelectorAll('tbody tr')]
const row = pathEnd => rows().find(r => r.dataset.segment.endsWith(pathEnd))
const button = (label, scope = el) => [...scope.querySelectorAll('button')].find(b => b.textContent.trim() === label)
const choose = async (select, value) => act(async () => { select.value = value; select.dispatchEvent(new Event('change', { bubbles: true })) })
const type = async (textarea, value) => act(async () => {
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(textarea, value)
  textarea.dispatchEvent(new Event('input', { bubbles: true }))
})
const blur = async node => act(async () => { node.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); node.dispatchEvent(new FocusEvent('blur')) })
const status = key => translationSegments(current, 'es').find(s => s.pathKey === key)

beforeEach(() => { onJump = vi.fn() })
afterEach(() => { act(() => root.unmount()); el.remove(); vi.unstubAllGlobals() })

describe('the review table', () => {
  it('lists every text in slide order with its slide, element, source and status, and filters them', async () => {
    await open()
    expect(rows().map(r => r.dataset.status)).toEqual(['missing', 'missing', 'draft', 'stale', 'missing', 'draft', 'missing', 'missing'])
    expect(row(':content').textContent).toContain('Mass $m$ of a star')
    expect(row(':content').children[1].textContent).toBe('Text')
    expect(row('deck:title').children[0].textContent).toBe('Deck')
    expect(el.textContent).toContain('8 of 8 texts')
    await choose(el.querySelector('select[aria-label=Status]'), 'draft')
    expect(rows().map(r => r.dataset.segment)).toEqual([expect.stringMatching(/:content$/), expect.stringMatching(/:question$/)])
    await choose(el.querySelector('select[aria-label=Status]'), 'all')
    await choose(el.querySelector('select[aria-label=Slide]'), '1')
    expect(rows().every(r => /^ss2/.test(r.dataset.segment))).toBe(true)
    expect(rows()).toHaveLength(4)
  })

  it('writes a text edited in place as a reviewed translation, and refuses one that does not check', async () => {
    await open()
    const box = row(':text').querySelector('textarea')
    expect(box.value).toBe('Caja vieja')
    await type(box, 'Caja')
    await blur(box)
    expect(status('text')).toMatchObject({ status: 'current', translation: 'Caja' })
    const chart = row(':source').querySelector('textarea')
    await type(chart, 'nope, not a chart\n\n\n')
    await blur(chart)
    expect(row(':source').querySelector('[role=alert]')?.textContent).toMatch(/^Not saved: /)
    expect(status('source').status).toBe('missing')
  })

  it('edits a text box in place, its math kept', async () => {
    await open()
    const edit = row(':content').querySelector('[contenteditable=true]')
    expect(edit.querySelector('[data-math-latex]').textContent).toBe('$m$')
    edit.querySelector('strong').textContent = 'estrella enana'
    await act(async () => edit.dispatchEvent(new Event('input', { bubbles: true })))
    await blur(edit)
    expect(status('content')).toMatchObject({ status: 'current' })
    expect(status('content').translation).toMatch(/^<p>Masa <span data-math-latex="m"[^>]*><\/span> de una <strong>estrella enana<\/strong><\/p>$/)
  })

  it('confirms a row, and all drafts at once', async () => {
    await open()
    await act(async () => button('Confirm', row(':text')).click())
    expect(status('text').status).toBe('current')
    await act(async () => button('Confirm all drafts (2)').click())
    expect(translationStatus(current, 'es')).toMatchObject({ draft: 0, stale: 0, current: 3 })
    expect(button('Confirm all drafts (0)')).toBeUndefined()
  })

  it('jumps to a row’s slide and element', async () => {
    await open()
    await act(async () => row(':question').children[2].click())
    expect(onJump).toHaveBeenCalledWith('s2', 'e4')
    await act(async () => button('2', row(':options.0')).click())
    expect(onJump).toHaveBeenLastCalledWith('s2', 'e4')
  })
})

describe('translating with the browser', () => {
  it('is hidden, with a line saying why, where the browser has no translator', async () => {
    await open()
    expect(button('Translate with your browser')).toBeUndefined()
    expect(el.querySelector('.translator-note').textContent).toMatch(/no built-in translator/)
  })

  it('translates missing texts as drafts with a mocked Translator, keeping math and tags, skipping little languages', async () => {
    const translate = vi.fn(async text => `[${text}]`)
    const create = vi.fn(async ({ monitor }) => {
      const target = new EventTarget()
      monitor(target)
      target.dispatchEvent(Object.assign(new Event('downloadprogress'), { loaded: 0.5 }))
      return { translate, destroy: vi.fn() }
    })
    vi.stubGlobal('Translator', { availability: vi.fn(async () => 'downloadable'), create })
    await open()
    expect(el.querySelector('.translator-note')).toBeNull()
    await act(async () => button('Translate with your browser').click())
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ sourceLanguage: 'en', targetLanguage: 'es' }))
    // Missing: title, notes, options and the chart's source (skipped)
    expect(status('title')).toMatchObject({ status: 'draft', translation: '[Stars]' })
    expect(status('notes')).toMatchObject({ status: 'draft', translation: '[Say hello]' })
    expect(status('options.1').translation).toBe('[Blue]')
    expect(status('source').status).toBe('missing')
    expect(status('text').status).toBe('stale')
    expect(el.querySelector('.translation-notice').textContent).toMatch(/Translated as drafts: 4\. Skipped.*1 texts in charts/)
  })

  it('translates a text box’s text nodes only', async () => {
    const out = await translateHtml('<p>Mass <span data-math-latex="m"></span> of a <strong>star</strong> <sup data-cite="k">[1]</sup></p>', async s => s.toUpperCase())
    expect(out).toBe('<p>MASS <span data-math-latex="m"></span> OF A <strong>STAR</strong> <sup data-cite="k">[1]</sup></p>')
  })
})

describe('an AI chat', () => {
  it('copies a prompt with the texts to translate, and reads the pasted reply back as drafts, listing refusals', async () => {
    let copied = ''
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText: vi.fn(async text => { copied = text }) } })
    await open()
    await act(async () => button('Copy for an AI chat').click())
    const lines = copied.split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l))
    // Missing and out of date ones
    expect(lines.map(l => l.source)).toEqual(['Stars', 'Say hello', 'Box', 'title: Sales\nYear, A, B\n2020, 1, 2', 'Red', 'Blue'])
    expect(el.querySelector('.translation-notice').textContent).toMatch(/Copied 6 texts/)
    const reply = '```json\n' + [
      { id: lines[0].id, text: 'Estrellas' },
      { id: lines[2].id, text: 'Caja' },
      { id: lines[3].id, text: 'not a chart\n\n\n' },
      { id: 'nope:title', text: 'x' },
    ].map(x => JSON.stringify(x)).join('\n') + '\n```'
    await act(async () => button('Paste translations').click())
    await type(el.querySelector('#translation-paste'), reply)
    await act(async () => button('Add as drafts').click())
    expect(status('title')).toMatchObject({ status: 'draft', translation: 'Estrellas' })
    expect(status('text')).toMatchObject({ status: 'draft', translation: 'Caja' })
    expect(el.querySelector('.translation-notice').textContent).toMatch(/Translations added as drafts: 2\.Refused \(2\):/)
    const refused = [...el.querySelectorAll('.translation-refused li')].map(li => li.textContent)
    expect(refused[0]).toBe('nope:title: no text in the presentation has this id.')
    expect(refused[1]).toMatch(/:source: /)
  })
})
