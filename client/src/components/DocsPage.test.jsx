// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import DocsPage, { docsHref, docsSlug, docsTarget, docsRedirect, markWords } from './DocsPage'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const response = (body, type) => Promise.resolve({ ok: true, headers: { get: () => type }, text: () => Promise.resolve(body), json: () => Promise.resolve(JSON.parse(body)) })

const SIDEBAR = {
  groups: [{ text: 'Start here', items: [{ text: 'Introduction', link: 'guide/getting-started' }] }, { text: 'Text and math', items: [{ text: 'LaTeX and math', link: 'tutorials/using-latex' }] }],
  redirects: { 'features/latex': 'tutorials/using-latex' },
}

// The docs page opened on `initialPage`, with the server answering `answer`
// for anything but the sidebar; resolves to what was fetched and the page
async function open(initialPage, answer) {
  const fetch = vi.fn(url => url === '/api/docs/sidebar'
    ? response(JSON.stringify(SIDEBAR), 'application/json')
    : answer())
  vi.stubGlobal('fetch', fetch)
  const el = document.createElement('div')
  document.body.appendChild(el)
  await act(async () => { createRoot(el).render(<DocsPage initialPage={initialPage} />) })
  await act(async () => {})
  return { urls: fetch.mock.calls.map(c => c[0]), el }
}

afterEach(() => {
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
  document.body.innerHTML = ''
})

describe('the docs page', () => {
  it('shows a docs page', async () => {
    const { urls, el } = await open('guide/getting-started', () => response('# Getting started', 'text/plain; charset=utf-8'))
    expect(urls).toContain('/api/docs/guide/getting-started')
    expect(el.querySelector('.docs-markdown').textContent).toContain('Getting started')
  })

  it('lists the pages in their groups, and sends a retired page’s links to where it went', async () => {
    const { urls, el } = await open('features/latex', () => response('# LaTeX and math', 'text/plain; charset=utf-8'))
    expect([...el.querySelectorAll('.docs-sidebar-heading')].map(h => h.textContent)).toEqual(['Start here', 'Text and math'])
    expect(urls).toEqual(['/api/docs/sidebar', '/api/docs/tutorials/using-latex'])
    expect(el.querySelector('.docs-sidebar-active').textContent).toBe('LaTeX and math')
    expect(docsRedirect('features/latex', SIDEBAR.redirects)).toBe('tutorials/using-latex')
    expect(docsRedirect('tutorials/graphs', SIDEBAR.redirects)).toBe('tutorials/graphs')
  })

  it('searches the docs, and opens a result at its heading', async () => {
    const found = { results: [{ link: 'tutorials/using-latex', title: 'LaTeX and math', group: 'Text and math', heading: 'Using TikZ for diagrams', snippet: 'Draw with TikZ in a block.' }] }
    const { el } = await open('guide/getting-started', () => response('# Page', 'text/plain; charset=utf-8'))
    const fetch = vi.fn(url => url.startsWith('/api/docs/search')
      ? response(JSON.stringify(found), 'application/json')
      : response('# LaTeX and math\n\n## Using TikZ for diagrams\n\nText', 'text/plain; charset=utf-8'))
    vi.stubGlobal('fetch', fetch)
    vi.useFakeTimers()
    const input = el.querySelector('.docs-search input')
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'tikz')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await act(async () => { vi.advanceTimersByTime(200) })
    vi.useRealTimers()
    await act(async () => {})
    expect(fetch.mock.calls[0][0]).toBe('/api/docs/search?q=tikz')
    // The groups give way to the results, the words marked
    expect(el.querySelector('.docs-sidebar-section')).toBeNull()
    const result = el.querySelector('.docs-search-result')
    expect(result.textContent).toBe('LaTeX and math › Using TikZ for diagramsDraw with TikZ in a block.')
    expect([...result.querySelectorAll('mark')].map(m => m.textContent)).toEqual(['TikZ', 'TikZ'])
    await act(async () => result.click())
    await act(async () => {})
    expect(fetch.mock.calls.map(c => c[0])).toContain('/api/docs/tutorials/using-latex')
    expect(el.querySelector('.docs-markdown h1').textContent).toBe('LaTeX and math')
    expect(window.location.hash).toBe('#docs/tutorials/using-latex/using-tikz-for-diagrams')
    // The results stay, to try another; clearing the search brings the groups back
    expect(el.querySelector('.docs-search-result')).not.toBeNull()
    await act(async () => el.querySelector('.docs-search-clear').click())
    expect(el.querySelector('.docs-sidebar-active').textContent).toBe('LaTeX and math')
  })

  it('marks the words searched for without reading them as HTML', () => {
    const parts = markWords('a <b>c</b> (x', '<b> (x')
    expect(parts.filter(p => typeof p !== 'string').map(p => p.props.children)).toEqual(['<b>', '(x'])
  })

  it('fetches nothing but docs pages, whatever the URL says', async () => {
    const answer = vi.fn(() => response('[{"title":"<img src=x onerror=alert(1)>"}]', 'application/json'))
    const { urls, el } = await open('../presentations', answer)
    expect(urls).toEqual(['/api/docs/sidebar'])
    expect(el.querySelector('.docs-markdown').textContent).toContain('Not Found')
  })

  it('shows only what the docs route sends as text', async () => {
    const { el } = await open('guide/x', () => response('[{"title":"<img src=x onerror=alert(1)>"}]', 'application/json'))
    expect(el.querySelector('.docs-markdown img')).toBeNull()
    expect(el.querySelector('.docs-markdown').textContent).toContain('Not Found')
  })

  it('opens links to other docs pages here, and the rest in a new tab', async () => {
    const md = '[Access](./ai-access.md) [Graphs](/tutorials/graphs) [Install](../guide/installation.md#docker) [Site](https://example.com) [Up](#top)'
    const { el } = await open('tutorials/ai-agents', () => response(md, 'text/plain; charset=utf-8'))
    const links = [...el.querySelectorAll('.docs-markdown a')].map(a => [a.textContent, a.getAttribute('href'), a.getAttribute('target')])
    expect(links).toEqual([
      ['Access', '#docs/tutorials/ai-access', null],
      ['Graphs', '#docs/tutorials/graphs', null],
      ['Install', '#docs/guide/installation/docker', null],
      ['Site', 'https://example.com', '_blank'],
      ['Up', '#docs/tutorials/ai-agents/top', null],
    ])
  })

  it('gives headings the ids VitePress gives them', async () => {
    expect(docsSlug('3D Models')).toBe('_3d-models')
    expect(docsSlug('LaTeX & TikZ')).toBe('latex-tikz')
    expect(docsSlug('HTML / D3 embed')).toBe('html-d3-embed')
    expect(docsSlug('p5.js sketches')).toBe('p5-js-sketches')
    expect(docsSlug('Schr\u00f6dinger’s `psi` **cat**')).toBe('schrodinger-s-psi-cat')
    const { el } = await open('tutorials/media', () => response('# Media\n\n## Video\n\n### From a URL\n\n## 3D Models', 'text/plain; charset=utf-8'))
    expect([...el.querySelectorAll('.docs-markdown [id]')].map(h => h.id)).toEqual(['media', 'video', 'from-a-url', '_3d-models'])
  })

  it('gives each heading a link to it, which copies the address', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    try {
      const { el } = await open('tutorials/media', () => response('# Media\n\n## Video\n\n### Steps\n\n## Audio\n\n### Steps', 'text/plain; charset=utf-8'))
      const links = [...el.querySelectorAll('.docs-anchor')]
      expect(links.map(a => a.getAttribute('href'))).toEqual([
        '#docs/tutorials/media', '#docs/tutorials/media/video', '#docs/tutorials/media/steps',
        '#docs/tutorials/media/audio', '#docs/tutorials/media/steps-1',
      ])
      // The # is drawn by CSS, so a heading's text stays its own
      expect(el.querySelector('h2').textContent).toBe('Video')
      await act(async () => links[1].click())
      expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/#docs/tutorials/media/video`)
      expect(links[1].classList.contains('copied')).toBe(true)
    } finally {
      delete navigator.clipboard
    }
  })

  it('is linked to with a / before a heading, never a second #', () => {
    const sources = import.meta.glob(['../**/*.{js,jsx}', '!../**/*.test.*'], { query: '?raw', import: 'default', eager: true })
    expect(Object.keys(sources).length).toBeGreaterThan(50)
    expect(Object.entries(sources).flatMap(([file, src]) => (src.match(/#docs\/[^'"`\s)]*#/g) || []).map(link => `${file}: ${link}`))).toEqual([])
  })

  it('puts the page opened from the sidebar in the address', async () => {
    window.location.hash = '#docs/guide/getting-started/page'
    const { el } = await open('guide/getting-started/page', () => response('# Page', 'text/plain; charset=utf-8'))
    const item = [...el.querySelectorAll('.docs-sidebar-item')].find(b => b.textContent === 'LaTeX and math')
    await act(async () => item.click())
    expect(window.location.hash).toBe('#docs/tutorials/using-latex')
  })

  it('names the page shown in a bare #docs address, with no new history entry', async () => {
    window.location.hash = '#docs'
    const entries = window.history.length
    await open(null, () => response('# Page', 'text/plain; charset=utf-8'))
    expect(window.location.hash).toBe('#docs/guide/getting-started')
    expect(window.history.length).toBe(entries)
    // The Docs link again, on the docs already
    await act(async () => { window.location.hash = '#docs'; window.dispatchEvent(new Event('hashchange')) })
    expect(window.location.hash).toBe('#docs/guide/getting-started')
  })

  it('leaves an address that isn’t the docs’ alone', async () => {
    window.location.hash = '#features'
    await open(null, () => response('# Page', 'text/plain; charset=utf-8'))
    expect(window.location.hash).toBe('#features')
  })

  it('opens a page at a heading', async () => {
    expect(docsTarget('tutorials/media/audio')).toEqual({ page: 'tutorials/media', heading: 'audio' })
    expect(docsTarget('tutorials/media')).toEqual({ page: 'tutorials/media', heading: null })
    const scrolled = []
    const scroll = Element.prototype.scrollIntoView
    Element.prototype.scrollIntoView = function () { scrolled.push(this.id) }
    try {
      const { urls } = await open('tutorials/media/audio', () => response('# Media\n\n## Video\n\n## Audio', 'text/plain; charset=utf-8'))
      expect(urls).toContain('/api/docs/tutorials/media')
      expect(scrolled).toEqual(['audio'])
    } finally {
      Element.prototype.scrollIntoView = scroll
    }
  })

  it('reads only docs sections out of a link', () => {
    expect(docsHref('./plugins.md', 'features')).toBe('#docs/features/plugins')
    expect(docsHref('/presentations/abc', 'tutorials')).toBeNull()
    expect(docsHref('name', 'tutorials')).toBeNull()
    expect(docsHref('../../etc/passwd', 'tutorials')).toBeNull()
  })
})

describe('the docs’ Markdown', () => {
  const render = async md => (await open('tutorials/x', () => response(md, 'text/plain; charset=utf-8'))).el.querySelector('.docs-markdown')

  it('reads code in one or more backticks, as text', async () => {
    const md = 'A value (`` `737 K` ``), then `a <b>` and `*not italic*`, then *italic*.\n\n## The `parallax` object\n\n| Key | Use |\n|---|---|\n| `a|b` | x |\n'
    const el = await render(md)
    expect([...el.querySelectorAll('code')].map(c => c.textContent)).toEqual(['`737 K`', 'a <b>', '*not italic*', 'parallax', 'a|b'])
    expect(el.querySelector('em').textContent).toBe('italic')
    expect(el.querySelector('h2').id).toBe('the-parallax-object')
    expect(el.querySelectorAll('td').length).toBe(2)
  })

  it('lists indented items with the rest', async () => {
    const el = await render('1. Choose it.\n2. Configure:\n   - **Labels**: on\n   - **Numbers**: off')
    expect([...el.querySelectorAll('li')].map(li => li.textContent)).toEqual(['Choose it.', 'Configure:', 'Labels: on', 'Numbers: off'])
  })
})
