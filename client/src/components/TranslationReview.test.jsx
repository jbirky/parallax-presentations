// @vitest-environment happy-dom
// The review table of a translation: filters, editing in place, Confirm,
// Confirm all drafts, jumping to a slide, the browser's translator and the
// copy-and-paste round trip with an AI chat, DeepL and Google under the
// person's keys, and Ask Claude
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import TranslationReview, { askClaudeUrl } from './TranslationReview'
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
function Harness({ initial, extra }) {
  const [d, setD] = useState(initial)
  current = d
  // As the editor's setDeck: the updater runs at once
  const onChange = u => { const next = u(current); current = next; setD(next) }
  return <TranslationReview deck={d} lang="es" onChange={onChange} onJump={onJump} onClose={() => {}} {...extra} />
}
async function open(initial = deck(), extra = {}) {
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
  await act(async () => root.render(<Harness initial={initial} extra={extra} />))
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

  it('translates missing and out-of-date texts as drafts with a mocked Translator, keeping math and tags, skipping little languages', async () => {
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
    // Missing and out of date: title, notes, the box, options and the chart's source (skipped)
    expect(status('title')).toMatchObject({ status: 'draft', translation: '[Stars]' })
    expect(status('notes')).toMatchObject({ status: 'draft', translation: '[Say hello]' })
    expect(status('options.1').translation).toBe('[Blue]')
    expect(status('source').status).toBe('missing')
    expect(status('text')).toMatchObject({ status: 'draft', translation: '[Box]' })
    expect(el.querySelector('.translation-notice').textContent).toMatch(/Translated as drafts: 5\. Skipped.*1 texts in charts/)
    expect(el.textContent).not.toContain('Out-of-date texts too')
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

describe('translation services', () => {
  const services = (over = {}) => ({
    getConfig: vi.fn(async () => ({ deepl: true, google: false })),
    setKey: vi.fn(async (provider, key) => ({ deepl: provider === 'deepl' ? !!key : true, google: provider === 'google' ? !!key : false })),
    translate: vi.fn(async ({ texts }) => texts.map(t => `ES ${t}`)),
    aiConnected: vi.fn(async () => false),
    ...over,
  })

  it('offers no service buttons without services, as for a guest', async () => {
    await open()
    expect(button('Translate with DeepL')).toBeUndefined()
    expect(button('Translation services')).toBeUndefined()
    expect(button('Ask Claude to translate')).toBeUndefined()
  })

  it('translates the missing and out-of-date texts with DeepL in one request, as drafts, skipping a chart’s source', async () => {
    const svc = services()
    await open(deck(), { services: svc, deckId: 'd1' })
    expect(button('Translate with Google')).toBeUndefined()
    await act(async () => button('Translate with DeepL').click())
    expect(svc.translate).toHaveBeenCalledTimes(1)
    const { provider, source, target, texts } = svc.translate.mock.calls[0][0]
    expect({ provider, source, target }).toEqual({ provider: 'deepl', source: 'en', target: 'es' })
    expect(texts).toEqual(['Stars', 'Say hello', 'Box', 'Red', 'Blue'])
    expect(status('title')).toMatchObject({ status: 'draft', translation: 'ES Stars' })
    expect(status('notes')).toMatchObject({ status: 'draft', translation: 'ES Say hello' })
    expect(el.querySelector('.translation-notice').textContent).toMatch(/Translated as drafts: 5\..*Skipped.*: 1 texts/)
  })

  it('keeps what was translated when the service stops, and says why', async () => {
    const svc = services({ translate: vi.fn(async () => { throw new Error('Your DeepL quota is used up for now.') }) })
    await open(deck(), { services: svc, deckId: 'd1' })
    await act(async () => button('Translate with DeepL').click())
    const notice = el.querySelector('.translation-notice')
    expect(notice.textContent).toMatch(/Stopped: Your DeepL quota is used up for now\./)
    expect(notice.querySelector('.translation-refused')).toBeNull()
    expect(status('title').status).toBe('missing')
  })

  it('saves a key, checked by the server, and removes it', async () => {
    const svc = services({ getConfig: vi.fn(async () => ({ deepl: false, google: false })) })
    await open(deck(), { services: svc, deckId: 'd1' })
    expect(button('Translate with Google')).toBeUndefined()
    await act(async () => button('Translation services').click())
    const google = el.querySelector('[data-provider=google]')
    const input = google.querySelector('input[type=password]')
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, ' AIza-key ')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await act(async () => button('Save', google).click())
    expect(svc.setKey).toHaveBeenCalledWith('google', 'AIza-key')
    expect(button('Translate with Google')).toBeDefined()
    expect(el.querySelector('[data-provider=google]').textContent).toContain('Key saved')
    await act(async () => button('Remove', el.querySelector('[data-provider=google]')).click())
    expect(svc.setKey).toHaveBeenLastCalledWith('google', '')
    expect(button('Translate with Google')).toBeUndefined()
  })

  it('shows why a key was refused', async () => {
    const svc = services({ getConfig: vi.fn(async () => ({ deepl: false, google: false })), setKey: vi.fn(async () => { throw new Error('DeepL refused the key.') }) })
    await open(deck(), { services: svc, deckId: 'd1' })
    await act(async () => button('Translation services').click())
    const deepl = el.querySelector('[data-provider=deepl]')
    const input = deepl.querySelector('input')
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'bad')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await act(async () => button('Save', deepl).click())
    expect(deepl.querySelector('[role=alert]').textContent).toBe('DeepL refused the key.')
  })

  it('hides Ask Claude for now, even with an AI app connected, and does not ask whether one is', async () => {
    const aiConnected = vi.fn(async () => true)
    await open(deck(), { services: services({ aiConnected }), deckId: 'd1' })
    expect(button('Ask Claude to translate')).toBeUndefined()
    expect(aiConnected).not.toHaveBeenCalled()
    const url = new URL(askClaudeUrl('Translate “Stars”'))
    expect(url.origin + url.pathname).toBe('https://claude.ai/new')
    expect(url.searchParams.get('q')).toBe('Translate “Stars”')
  })

  it('links How to use to the docs page on translating, in a new tab', async () => {
    await open()
    const link = el.querySelector('a.translation-howto')
    expect(link.textContent.trim()).toBe('How to use')
    expect(link.getAttribute('href')).toBe('/#docs/tutorials/translating')
    expect(link.getAttribute('target')).toBe('_blank')
  })
})
