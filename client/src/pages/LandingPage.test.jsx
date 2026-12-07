// @vitest-environment happy-dom
// @vitest-environment-options {"settings": {"disableIframePageLoading": true}}
import { describe, it, expect, vi, afterEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

const guest = { enabled: true }
const server = { list: null }
vi.mock('../utils/api', () => ({ api: { getGuestConfig: vi.fn(async () => guest), getLandingExamples: vi.fn(async () => server.list) } }))
vi.mock('../components/DocsPage', () => ({ default: () => <div className="docs-stub">Docs</div> }))
vi.mock('../utils/analytics', () => ({ startAnalytics: vi.fn(), track: vi.fn() }))
import { startAnalytics, track } from '../utils/analytics'
import LandingPage, { HERO_WORDS } from './LandingPage'
import { EXAMPLES } from '../examples/catalog'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let root, el
afterEach(() => { act(() => root.unmount()); el.remove(); window.location.hash = '' })

async function mount(props = {}) {
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
  await act(async () => root.render(<LandingPage onSignIn={() => {}} {...props} />))
  return el
}
const cards = () => [...el.querySelectorAll('.lp-card h3')].map(h => h.textContent)
const button = text => [...el.querySelectorAll('button')].find(b => b.textContent.startsWith(text))

describe('the landing page', () => {
  it('opens with a live deck, no buttons above it, and a way in without an account below', async () => {
    await mount()
    expect(el.querySelector('.lp-hero iframe').getAttribute('src')).toBe('/examples/hero/deck?lang=en')
    expect(el.querySelector('.lp-hero .lp-ctas')).toBeNull()
    expect(el.querySelector('.lp-cta .lp-ctas a').getAttribute('href')).toBe('/try')
    expect(el.querySelector('.lp-fine').textContent).toContain('Parallax Presentations LLC')
    expect(el.querySelector('.lp-support a').getAttribute('href')).toBe('mailto:support@parallax-presentations.com')
  })

  it('on a phone, shows the hero deck’s first slide as a link to it, with no deck loaded', async () => {
    const before = window.matchMedia
    window.matchMedia = q => ({ matches: q === '(max-width: 600px)', addEventListener() {}, removeEventListener() {} })
    try {
      await mount()
      const poster = el.querySelector('.lp-hero-poster')
      expect(poster.getAttribute('href')).toBe('/examples/hero')
      expect(poster.querySelector('img').getAttribute('src')).toBe('/examples/thumbs/hero.jpg')
      expect(el.querySelector('.lp-hero iframe')).toBeNull()
      expect(el.querySelector('.lp-hint')).toBeNull()
      // If the picture won't load, the deck after all
      await act(async () => poster.querySelector('img').dispatchEvent(new Event('error')))
      expect(el.querySelector('.lp-hero iframe').getAttribute('src')).toBe('/examples/hero/deck?lang=en')
    } finally { window.matchMedia = before }
  })

  it('swaps the title’s subject in a loop, the old one leaving as the new one comes in', async () => {
    vi.useFakeTimers()
    try {
      await mount()
      const word = () => el.querySelector('.lp-hero h1 .lp-rotate-cur').textContent
      expect(word()).toBe('Bayesian statistics')
      await act(async () => { vi.advanceTimersByTime(2400) })
      expect(word()).toBe('quantum mechanics')
      expect(el.querySelector('.lp-rotate-out').textContent).toBe('Bayesian statistics')
      expect(el.querySelector('.lp-rotate-out').getAttribute('aria-hidden')).toBe('true')
      await act(async () => { vi.advanceTimersByTime(2400 * (HERO_WORDS.length - 1)) })
      expect(word()).toBe('Bayesian statistics')
    } finally { vi.useRealTimers() }
  })

  it('moves the title’s last words’ red and blue copies with the pointer', async () => {
    await mount()
    const words = el.querySelector('.lp-hero h1 .lp-parallax')
    expect(words.textContent).toBe('Bayesian statistics.')
    expect(el.querySelector('.lp-hero h1').textContent).toBe('Create interactive slides\u00a0forBayesian statistics.')
    await act(async () => {
      window.dispatchEvent(new PointerEvent('pointermove', { clientX: 400, clientY: 300, pointerType: 'mouse' }))
      await new Promise(r => setTimeout(r, 100))
    })
    expect(Number(words.style.getPropertyValue('--px'))).toBeGreaterThan(0)
    expect(Number(words.style.getPropertyValue('--py'))).toBeGreaterThan(0)
    // The closing title's fringed words move too; the sections' titles are plain
    const moving = [...el.querySelectorAll('.lp-parallax')]
    expect(moving.map(w => w.textContent)).toEqual(['Bayesian statistics.', 'your perspective'])
    expect(el.querySelector('#lp-features').textContent).toBe('Slides that work like your research')
    for (const w of moving) expect(w.style.getPropertyValue('--px')).not.toBe('')
    // And the closing mark's red and blue P's (the clip path's red P too), the red twice as far
    const eyes = [...el.querySelectorAll('.lp-cta-mark [data-eye]')]
    expect(eyes.map(p => p.dataset.eye)).toEqual(['red', 'red', 'blue', 'blue'])
    const shift = p => p.getAttribute('transform').match(/translate\((\S+) (\S+)\)/).slice(1).map(Number)
    const [[rx, ry], [bx, by]] = [shift(eyes[0]), shift(eyes[2])]
    expect(rx).toBeLessThan(-6)
    expect(ry).toBeLessThan(0)
    expect(bx).toBeLessThan(6)
    expect(-6 - rx).toBeCloseTo(2 * (6 - bx), 1)
    expect(shift(eyes[1])).toEqual([rx, ry])
    // The nav and footer marks hold still
    expect(el.querySelector('.lp-nav [data-eye="red"]').getAttribute('transform')).toBe('translate(-6 0)')
  })

  it('shows the examples by field, six to a page', async () => {
    await mount()
    expect([...el.querySelectorAll('a.lp-card')].map(a => a.getAttribute('href'))).toEqual(EXAMPLES.slice(0, 6).map(e => `/examples/${e.slug}`))
    const pages = Math.ceil(EXAMPLES.length / 6)
    expect(el.querySelectorAll('.lp-pager [aria-label^="Examples page"]')).toHaveLength(pages)
    expect(el.querySelector('[aria-label="Previous examples"]').disabled).toBe(true)
    await act(async () => el.querySelector('[aria-label="Next examples"]').click())
    expect(cards()).toEqual(EXAMPLES.slice(6, 12).map(e => e.title))
    expect(el.querySelector('[aria-label="Examples page 2"]').getAttribute('aria-current')).toBe('page')
    await act(async () => el.querySelector(`[aria-label="Examples page ${pages}"]`).click())
    expect(cards()).toEqual(EXAMPLES.slice((pages - 1) * 6).map(e => e.title))
    // A filter starts again from its first page
    await act(async () => button('Physics').click())
    expect(cards()).toEqual(EXAMPLES.filter(e => e.field === 'Physics').slice(0, 6).map(e => e.title))
    expect(button('Physics').getAttribute('aria-pressed')).toBe('true')
    await act(async () => button('All').click())
    expect(cards()).toEqual(EXAMPLES.slice(0, 6).map(e => e.title))
  })

  // The site's own pages link to the home tab's sections (services/site-pages.js)
  it('scrolls to a section an address names', async () => {
    const seen = []
    const was = Element.prototype.scrollIntoView
    Element.prototype.scrollIntoView = function () { seen.push(this.id) }
    try {
      window.location.hash = '#workflow'
      await mount()
      expect(seen).toEqual(['workflow'])
    } finally { Element.prototype.scrollIntoView = was }
  })

  it('opens an example live, steps to the next, and into the editor with it', async () => {
    await mount()
    await act(async () => el.querySelectorAll('.lp-card')[1].click())
    const viewer = el.querySelector('.lp-viewer')
    expect(viewer.querySelector('iframe').getAttribute('src')).toBe(`/examples/${EXAMPLES[1].slug}/deck?lang=en`)
    expect([...viewer.querySelectorAll('a')].some(a => a.getAttribute('href') === `/examples/${EXAMPLES[1].slug}`)).toBe(true)
    expect(viewer.querySelector('a.lp-btn').getAttribute('href')).toBe(`/try?example=${EXAMPLES[1].slug}`)
    await act(async () => viewer.querySelector('[aria-label="Next example"]').click())
    expect(viewer.querySelector('h3').textContent).toBe(EXAMPLES[2].title)
    await act(async () => viewer.querySelector('[aria-label="Previous example"]').click())
    await act(async () => viewer.querySelector('[aria-label="Previous example"]').click())
    await act(async () => viewer.querySelector('[aria-label="Previous example"]').click())
    expect(viewer.querySelector('h3').textContent).toBe(EXAMPLES[EXAMPLES.length - 1].title)
    await act(async () => viewer.querySelector('[aria-label="Close"]').click())
    expect(viewer.querySelector('iframe')).toBeNull()
  })

  it('asks for a sign-in instead, where there’s no guest mode', async () => {
    guest.enabled = false
    try {
      const onSignIn = vi.fn()
      await mount({ onSignIn })
      await act(async () => button('Get started free').click())
      await act(async () => el.querySelector('.lp-card').click())
      await act(async () => button('Sign in to make your own').click())
      expect(onSignIn).toHaveBeenCalledTimes(2)
    } finally { guest.enabled = true }
  })

  it('shows the examples as the server lists them, with a placeholder for one without a thumbnail', async () => {
    server.list = {
      hero: 'my-talk',
      examples: [
        { slug: 'my-talk', field: 'Biology', title: 'Cell division', desc: 'Mitosis, step by step', tags: ['Diagram'], thumbnail: null, background: { type: 'color', color: '#123456' } },
        { slug: 'venn', field: 'Mathematics', title: 'Venn diagrams', desc: 'De Morgan', tags: [], thumbnail: '/examples/thumbs/venn.jpg' },
      ],
    }
    try {
      await mount()
      expect(el.querySelector('.lp-hero iframe').getAttribute('src')).toBe('/examples/my-talk/deck?lang=en')
      expect(cards()).toEqual(['Cell division', 'Venn diagrams'])
      expect([...el.querySelectorAll('.lp-filters button')].map(b => b.firstChild.textContent)).toEqual(['All', 'Mathematics', 'Biology'])
      const thumb = el.querySelector('.lp-card .lp-thumb')
      expect(thumb.querySelector('img')).toBeNull()
      expect(thumb.querySelector('.lp-thumb-title').textContent).toBe('Cell division')
      expect(thumb.getAttribute('style')).toContain('#123456')
    } finally { server.list = null }
  })

  it('switches between light and dark from the nav', async () => {
    const onToggleTheme = vi.fn()
    await mount({ theme: 'dark', onToggleTheme })
    const toggle = el.querySelector('.lp-theme')
    expect(toggle.getAttribute('aria-label')).toBe('Switch to light theme')
    await act(async () => toggle.click())
    expect(onToggleTheme).toHaveBeenCalledTimes(1)
    expect(track).toHaveBeenCalledWith('theme', { to: 'light' })
    act(() => root.unmount())
    await mount({ theme: 'light', onToggleTheme })
    expect(el.querySelector('.lp-theme').getAttribute('aria-label')).toBe('Switch to dark theme')
  })

  it('has no theme toggle when nothing can change the theme', async () => {
    await mount()
    expect(el.querySelector('.lp-theme')).toBeNull()
  })

  it('has no Templates tab until there are templates', async () => {
    await mount()
    expect(button('Templates')).toBeUndefined()
  })

  it('lists the templates on their own tab, each opening its own page', async () => {
    const template = (slug, title, field) => ({ slug, title, field, desc: `${title}, ready to fill in`, tags: ['Outline'], thumbnail: null, background: { type: 'color', color: '#202040' } })
    server.list = { hero: 'hero', examples: [], templates: [{ ...template('journal-club', 'Journal club', 'Talks'), theme: 'Preprint' }, template('lecture', 'Lecture', 'Teaching')] }
    try {
      await mount()
      await act(async () => button('Templates').click())
      expect(window.location.hash).toBe('#templates')
      expect(el.querySelector('#lp-templates').textContent).toBe('Templates')
      expect(el.querySelector('.lp-hero')).toBeNull()
      expect(cards()).toEqual(['Journal club', 'Lecture'])
      await act(async () => button('Teaching').click())
      expect(cards()).toEqual(['Lecture'])
      await act(async () => button('All').click())

      // Each card is a link to the template's own page, which Use this template is on,
      // its picture labeled with its theme
      const links = [...el.querySelectorAll('a.lp-card')]
      expect(links.map(a => a.querySelector('.lp-thumb span').textContent)).toEqual(['Preprint', 'Preview'])
      expect(links[0].getAttribute('aria-label')).toBe('Journal club, Talks, in the Preprint theme: open the template')
      expect(links.map(a => a.getAttribute('href'))).toEqual(['/templates/journal-club', '/templates/lecture'])
      links[1].addEventListener('click', e => e.preventDefault())
      await act(async () => links[1].click())
      expect(track).toHaveBeenCalledWith('open-template', { template: 'lecture', from: 'card' })
      expect(el.querySelectorAll('.lp-viewer')).toHaveLength(1)
    } finally { server.list = null }
  })

  it('opens the Templates tab from its link, and says when there are none yet', async () => {
    window.location.hash = '#templates'
    await mount()
    expect(el.querySelector('#lp-templates')).not.toBeNull()
    expect(el.querySelector('.lp-empty').textContent).toMatch(/No templates yet/)
  })

  it('counts what visitors open and click', async () => {
    track.mockClear()
    await mount()
    expect(startAnalytics).toHaveBeenCalled()
    await act(async () => el.querySelector('.lp-ctas a').click())
    expect(track).toHaveBeenLastCalledWith('try', { from: 'cta' })
    await act(async () => button('Chemistry').click())
    expect(track).toHaveBeenLastCalledWith('filter', { field: 'Chemistry' })
    await act(async () => el.querySelector('.lp-card').click())
    expect(track).toHaveBeenLastCalledWith('open-example', { example: 'chemistry', from: 'card' })
    await act(async () => el.querySelector('.lp-viewer a.lp-btn').click())
    expect(track).toHaveBeenLastCalledWith('example-to-editor', { example: 'chemistry' })
    await act(async () => el.querySelector('[aria-label="Next example"]').click())
    expect(track).toHaveBeenLastCalledWith('open-example', { example: 'chemistry', from: 'viewer' })
  })

  it('opens the tutorials, and a tutorial, from the address', async () => {
    window.location.hash = '#tutorials'
    await mount()
    expect(el.querySelector('#lp-tutorials').textContent).toBe('Tutorials')
    expect(el.querySelectorAll('.lp-tut-card').length).toBeGreaterThan(0)
    expect([...el.querySelectorAll('.lp-links button')].find(b => b.textContent === 'Tutorials').getAttribute('aria-current')).toBe('page')
    await act(async () => { window.location.hash = '#tutorials/first-talk'; window.dispatchEvent(new HashChangeEvent('hashchange')) })
    expect(el.querySelector('#lp-tutorials').textContent).toBe('Your first talk')
    expect(el.querySelectorAll('.lp-tut-step').length).toBeGreaterThan(1)
    await act(async () => { window.location.hash = '#tutorials'; window.dispatchEvent(new HashChangeEvent('hashchange')) })
    expect(el.querySelector('.lp-tut-step')).toBeNull()
  })

  it('leads to the tutorials from the nav, the steps of a talk and the footer', async () => {
    track.mockClear()
    await mount()
    await act(async () => [...el.querySelectorAll('.lp-workflow-more button')][0].click())
    expect(window.location.hash).toBe('#tutorials')
    expect(track).toHaveBeenLastCalledWith('tutorials', { from: 'workflow' })
    expect(el.querySelector('.lp-tut-card')).not.toBeNull()
    await act(async () => [...el.querySelectorAll('.lp-links button')].find(b => b.textContent === 'Docs').click())
    await act(async () => [...el.querySelectorAll('.lp-links button')].find(b => b.textContent === 'Tutorials').click())
    expect(track).toHaveBeenLastCalledWith('tutorials', { from: 'nav' })
    expect(window.location.hash).toBe('#tutorials')
  })

  it('opens the Install tab at #install, and from the footer', async () => {
    track.mockClear()
    window.location.hash = '#install'
    await mount()
    expect(el.querySelector('#lp-install')).not.toBeNull()
    expect(el.querySelector('#features')).toBeNull()
    await act(async () => [...el.querySelectorAll('.lp-links button')].find(b => b.textContent === 'Docs').click())
    expect(el.querySelector('#lp-install')).toBeNull()
    await act(async () => [...el.querySelectorAll('.lp-links button')].find(b => b.textContent === 'Install').click())
    expect(track).toHaveBeenLastCalledWith('install', { from: 'nav' })
    expect(el.querySelector('#lp-install')).not.toBeNull()
    await act(async () => el.querySelector('.lp-nav .lp-logo').click())
    await act(async () => [...el.querySelectorAll('.lp-footer button')].find(b => b.textContent === 'Install').click())
    expect(track).toHaveBeenLastCalledWith('install', { from: 'footer' })
    expect(window.location.hash).toBe('#install')
    expect(el.querySelector('#lp-install')).not.toBeNull()
    window.location.hash = ''
  })

  it('has Sections, Templates, Plugins, Tutorials, Install, Docs, Support and GitHub in the nav, and a section comes home from another tab', async () => {
    track.mockClear()
    await mount()
    expect(el.querySelector('.lp-links > .lp-menu')).not.toBeNull()
    const links = [...el.querySelectorAll('.lp-links > button:not(.lp-theme):not(.lp-signin), .lp-links > a')].map(b => b.textContent || b.getAttribute('aria-label'))
    expect(links.filter(t => t !== 'Templates')).toEqual(['Plugins', 'Tutorials', 'Install', 'Docs', 'Support', 'GitHub'])
    // GitHub is its mark, named for screen readers
    const github = el.querySelector('.lp-links > a.lp-icon-link')
    expect(github.textContent).toBe('')
    expect(github.querySelector('svg')).not.toBeNull()
    // A section from the Sections menu scrolls to it, from the docs too
    await act(async () => [...el.querySelectorAll('.lp-links button')].find(b => b.textContent === 'Docs').click())
    expect(el.querySelector('#start')).toBeNull()
    await act(async () => el.querySelector('.lp-menu > button').click())
    await act(async () => [...el.querySelectorAll('.lp-menu-list button')].find(b => b.textContent === 'Sign up, self host, or download').click())
    expect(track).toHaveBeenLastCalledWith('section', { id: 'start', from: 'nav' })
    expect(el.querySelector('#start')).not.toBeNull()
    expect(window.location.hash).toBe('')
  })

  it('opens the docs in place, and comes back to a section', async () => {
    await mount()
    await act(async () => [...el.querySelectorAll('.lp-links button')].find(b => b.textContent === 'Docs').click())
    expect(el.querySelector('.docs-stub')).not.toBeNull()
    expect(window.location.hash).toBe('#docs')
    await act(async () => el.querySelector('.lp-logo').click())
    expect(el.querySelector('.docs-stub')).toBeNull()
    expect(el.querySelector('#examples')).not.toBeNull()
  })
})

describe('what sets Parallax apart', () => {
  const tabs = () => [...el.querySelectorAll('.lp-show-tabs [role="tab"]')]
  const selected = () => tabs().find(t => t.getAttribute('aria-selected') === 'true')?.textContent
  const showcaseDecks = () => [...el.querySelectorAll('.lp-feature iframe')].map(f => f.getAttribute('src'))

  it('opens a feature, with only its own deck', async () => {
    track.mockClear()
    await mount()
    // The hero has no feature chips; the showcase's tabs open each one
    expect(el.querySelector('.lp-hero .lp-chips')).toBeNull()
    expect(selected()).toMatch(/^Interactive embeds/)
    expect(showcaseDecks()).toEqual(['/examples/showcase-code/deck'])
    await act(async () => tabs().find(t => t.textContent.startsWith('BibTeX citations')).click())
    expect(track).toHaveBeenLastCalledWith('feature', { feature: 'cite' })
    expect(selected()).toMatch(/^BibTeX citations/)
    expect(showcaseDecks()).toEqual(['/examples/showcase-cite/deck'])
    expect(el.querySelector('.lp-feature').textContent).toContain('@article{rubin1970')
    // A guest can open it in the editor
    expect([...el.querySelectorAll('.lp-panel-links a')].map(a => a.getAttribute('href'))).toContain('/try?example=showcase-cite')
  })

  it('moves between features with the arrow keys', async () => {
    await mount()
    expect(tabs().map(t => t.querySelector('b').firstChild.textContent)).toEqual(['Interactive embeds', 'Live data', 'Layered figures', 'Work collaboratively', 'AI collaborators', 'Live links and polls', 'GitHub', 'Plugins', 'BibTeX citations', 'Translations'])
    await act(async () => tabs()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })))
    expect(selected()).toMatch(/^Live data/)
    await act(async () => tabs()[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })))
    await act(async () => tabs()[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })))
    expect(selected()).toMatch(/^Work collaboratively/)
    await act(async () => tabs()[3].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })))
    expect(selected()).toMatch(/^AI collaborators/)
    // The JSXGraph plot an AI made, live
    expect(showcaseDecks()).toEqual(['/examples/showcase-ai/deck'])
    expect(el.querySelector('.lp-chat').textContent).toContain('JSXGraph')
    await act(async () => tabs()[4].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true })))
    expect(selected()).toMatch(/^Translations/)
    await act(async () => tabs().at(-1).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })))
    expect(selected()).toMatch(/^Interactive embeds/)
  })

  it('shows editing together and Live Present in screenshots of the real editor', async () => {
    await mount()
    const open = async name => act(async () => tabs().find(t => t.textContent.startsWith(name)).click())
    const shots = () => [...el.querySelectorAll('.lp-feature .lp-proof-shot img')].map(i => i.getAttribute('src'))
    await open('Work collaboratively')
    expect(selected()).toMatch(/^Work collaboratively/)
    expect(shots()).toEqual(['/landing/collab.webp'])
    expect(el.querySelector('.lp-feature a[href="#tutorials/collaborators"]')).toBeTruthy()
    await open('Live links and polls')
    expect(shots()).toEqual(['/tutorials/live-polls/phones.webp', '/tutorials/live-polls/votes.webp'])
    expect(el.querySelector('.lp-feature').textContent).toContain('QR code')
    expect(el.querySelector('.lp-feature a[href="#docs/tutorials/live-polls"]')).toBeTruthy()
  })

  it('keeps the live data’s query behind Show code', async () => {
    await mount()
    await act(async () => tabs().find(t => t.textContent.startsWith('Live data')).click())
    expect(showcaseDecks()).toEqual(['/examples/exoplanets/deck'])
    expect(el.querySelector('.lp-feature pre')).toBeNull()
    await act(async () => el.querySelector('.lp-code-toggle').click())
    expect(el.querySelector('#lp-code-data pre').textContent).toContain('from   pscomppars')
    expect(el.querySelector('#lp-code-data').textContent).toContain('NASA Exoplanet Archive')
  })

  it('opens on the interactive sketch, its code hidden until asked for', async () => {
    await mount()
    expect(selected()).toMatch(/^Interactive embeds/)
    const toggle = () => el.querySelector('.lp-code-toggle')
    expect(toggle().textContent).toBe('Show code')
    expect(toggle().getAttribute('aria-expanded')).toBe('false')
    expect(el.querySelector('.lp-feature pre')).toBeNull()
    await act(async () => toggle().click())
    expect(toggle().textContent).toBe('Hide code')
    expect(el.querySelector('#lp-code-code pre').textContent).toContain('requestAnimationFrame(frame)')
    expect(showcaseDecks()).toEqual(['/examples/showcase-code/deck'])
    await act(async () => toggle().click())
    expect(el.querySelector('.lp-feature pre')).toBeNull()
  })

  it('shows one slide in six languages, switched from over the deck', async () => {
    await mount()
    await act(async () => tabs().find(t => t.textContent.startsWith('Translations')).click())
    expect(showcaseDecks()).toEqual(['/examples/showcase-translate/deck?lang=en'])
    const langs = () => [...el.querySelectorAll('.lp-langs button')]
    expect(langs().map(b => b.textContent)).toEqual(['English', 'Español', 'Français', 'Deutsch', '日本語', '中文'])
    await act(async () => langs()[4].click())
    expect(showcaseDecks()).toEqual(['/examples/showcase-translate/deck?lang=ja'])
    expect(langs()[4].getAttribute('aria-pressed')).toBe('true')
    expect(el.querySelector('.lp-review')).toBeNull()
  })

  it('shows a matplotlib figure brought in a layer at a time', async () => {
    await mount()
    await act(async () => tabs().find(t => t.textContent.startsWith('Layered figures')).click())
    expect(showcaseDecks()).toEqual(['/examples/showcase-figure/deck'])
    // The script and the steps behind Show code
    expect(el.querySelector('.lp-feature pre')).toBeNull()
    await act(async () => el.querySelector('.lp-code-toggle').click())
    expect(el.querySelector('#lp-code-figures').textContent).toContain('Edit figure layers…')
    expect(el.querySelector('#lp-code-figures').textContent).toContain("fig.savefig('decay.svg', transparent=True)")
  })

  it('never promises a DOI, while publishing to Zenodo is turned off', async () => {
    await mount()
    for (const tab of tabs()) {
      await act(async () => tab.click())
      expect(el.querySelector('.lp-feature').textContent).not.toMatch(/DOI|Zenodo/)
    }
    expect(el.querySelector('#workflow').textContent).not.toMatch(/DOI|Zenodo/)
  })

  it('shows the plans and what they cost, marking what isn’t built yet', async () => {
    const onSignIn = vi.fn()
    await mount({ onSignIn })
    const plans = [...el.querySelectorAll('.lp-plan')]
    expect(plans.map(p => p.querySelector('h3').textContent)).toEqual(['Free', 'Pro', 'Team', 'Institution'])
    expect(plans.map(p => p.querySelector('.lp-price').textContent)).toEqual(['$0', '$10', '$12', 'Custom'])
    expect(plans.map(p => p.querySelector('.lp-price-unit')?.textContent ?? null)).toEqual([null, '/month', '/seat/month', null])
    expect(el.querySelector('.lp-price-note')).toBe(null)
    expect(plans.map(p => p.querySelector('.lp-price-student')?.textContent ?? null)).toEqual([null, 'Students and educators: $5/month', null, null])
    // Billed yearly, a month costs less
    const [monthly, yearly] = el.querySelectorAll('.lp-billing [role=radio]')
    expect([monthly.textContent, monthly.getAttribute('aria-checked'), yearly.textContent]).toEqual(['Billed monthly', 'true', 'Billed yearly'])
    await act(async () => yearly.click())
    expect(yearly.getAttribute('aria-checked')).toBe('true')
    expect(plans.map(p => p.querySelector('.lp-price').textContent)).toEqual(['$0', '$8', '$10', 'Custom'])
    expect(plans[1].querySelector('.lp-price-student').textContent).toBe('Students and educators: $4/month')
    await act(async () => monthly.click())
    expect(plans[1].classList.contains('lead')).toBe(true)
    expect(el.querySelectorAll('.lp-plan .lp-soon')).toHaveLength(0)
    const items = plans.map(p => [...p.querySelectorAll('li')].map(li => li.querySelector('span').textContent.trim()))
    expect(items[0][0]).toBe('5 presentations')
    // Each item has an info button, described by what it means
    for (const li of el.querySelectorAll('.lp-plan li')) {
      const info = li.querySelector('button.lp-plan-info')
      expect(info.getAttribute('aria-label')).toBe('Details')
      expect(document.getElementById(info.getAttribute('aria-describedby')).textContent.length).toBeGreaterThan(20)
    }
    const info = plans[0].querySelector('button.lp-plan-info')
    await act(async () => info.click())
    expect(info.getAttribute('aria-expanded')).toBe('true')
    expect(info.closest('li').classList.contains('open')).toBe(true)
    await act(async () => info.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))
    expect(info.getAttribute('aria-expanded')).toBe('false')
    expect(items[0]).toContain('1 collaborator per deck')
    expect(items[1]).toContain('Unlimited collaborators')
    expect(items[2]).toEqual(expect.arrayContaining(['Unlimited presentations', 'Unlimited collaborators']))
    expect(items.flat().join(' ')).not.toMatch(/badge|password links|view counts/)
    // Pro and Team can't be bought yet: they say so in words, with no button
    const ctas = plans.map(p => p.querySelector('.lp-plan-row .lp-btn'))
    expect(ctas.map(b => b?.textContent ?? null)).toEqual(['Start free', null, null, 'Talk to us'])
    expect(plans.map(p => p.querySelector('.lp-plan-soon')?.textContent ?? null)).toEqual([null, 'Coming soon', 'Coming soon', null])
    expect(onSignIn).not.toHaveBeenCalled()
    await act(async () => ctas[0].click())
    expect(onSignIn).toHaveBeenCalledTimes(1)
    expect(track).toHaveBeenCalledWith('sign-in', { from: 'plan-free' })
    expect(plans[3].querySelector('a.lp-btn').getAttribute('href')).toMatch(/^mailto:support@parallax-presentations\.com\?subject=/)
    expect(el.querySelector('.lp-selfhost a').getAttribute('href')).toBe('#docs/guide/installation')
    // Questions about paying are on the support page
    expect(el.querySelector('.lp-faq a').getAttribute('href')).toBe('/support#questions-about-paying')
    // The desktop app's box, below it, opens the Install tab
    expect(el.querySelector('#install')).toBeNull()
    await act(async () => el.querySelector('.lp-selfhost + .lp-selfhost button').click())
    expect(track).toHaveBeenLastCalledWith('install', { from: 'plans' })
    expect(window.location.hash).toBe('#install')
    expect(el.querySelector('#lp-install').textContent).toContain('Install Parallax on')
    expect(el.querySelector('.lp-install-tabs')).not.toBeNull()
    expect(el.querySelector('#start')).toBeNull()
  })

  it('shows the ways to connect an AI agent, and leads to the tutorial', async () => {
    await mount()
    const ways = [...el.querySelectorAll('#ai .lp-agent')]
    // The plugin for Claude is on the Install tab, not here
    expect(ways.map(w => w.querySelector('h3').textContent)).toEqual(['Your account’s MCP server', 'One presentation, in a chat'])
    // The server's address is this site's, as the hosted site and dev differ
    expect(ways[0].querySelector('pre').textContent).toBe(`${window.location.origin}/mcp`)
    expect(ways.map(w => w.querySelector('a').getAttribute('href'))).toEqual(['#docs/tutorials/ai-access', '#docs/tutorials/ai-collaborators'])
    expect(el.querySelector('.lp-agents-more a').getAttribute('href')).toBe('#docs/tutorials/ai-agents')
    // Not a tab of its own
    expect([...el.querySelectorAll('.lp-links button')].map(b => b.textContent)).not.toContain('AI agents')
    // Install the plugin opens the Install tab, where the plugin's card is
    await act(async () => el.querySelector('.lp-agents-more button').click())
    expect(track).toHaveBeenLastCalledWith('install', { from: 'ai' })
    expect(window.location.hash).toBe('#install')
    const plugin = el.querySelector('.lp-install-page .lp-agent')
    expect(plugin.querySelector('h3').textContent).toBe('The Parallax plugin')
    expect(plugin.querySelector('pre').textContent).toContain('/plugin install parallax@parallax-agent')
    expect(plugin.querySelector('a').getAttribute('href')).toBe('https://github.com/jbirky/parallax-agent')
    expect(plugin.querySelector('a').getAttribute('target')).toBe('_blank')
    // And its AI agents link goes back to the section
    await act(async () => el.querySelector('.lp-install-plugin button').click())
    expect(el.querySelector('#ai')).not.toBeNull()
    expect(window.location.hash).toBe('')
  })

  it('lists the site’s pages in the footer’s Product column, those the nav leaves out too', async () => {
    await mount()
    const product = [...el.querySelectorAll('.lp-footer-cols > div')].find(d => d.querySelector('h4')?.textContent === 'Product')
    expect([...product.querySelectorAll('li')].map(li => li.textContent)).toEqual(['Plugins', 'Tutorials', 'Install', 'Docs', 'Pricing', 'Support'])
    expect(product.querySelector('a').getAttribute('href')).toBe('/plugins')
  })

  it('compares Parallax with the tools people use, as a matrix', async () => {
    await mount()
    const heads = [...el.querySelectorAll('.lp-mx thead th')].map(th => th.textContent)
    expect(heads.slice(1)).toEqual(['Parallax', 'PowerPoint', 'Google Slides', 'Keynote', 'Canva', 'Gamma', 'Beautiful.ai', 'Prezi', 'Pitch', 'Slides.com', 'LaTeX Beamer', 'reveal.js'])
    // Every feature at once, in bracketed groups
    expect([...el.querySelectorAll('.lp-mx-grp')].map(th => th.textContent)).toEqual(['Editing', 'AI', 'Research content', 'Extending', 'Ownership and access'])
    expect(el.querySelectorAll('.lp-mx-row')).toHaveLength(15)
    expect(el.querySelector('.lp-mx-grp').getAttribute('rowspan')).toBe('3')
    // A square a cell, its answer in its label, a dot for a longer one
    const bib = [...el.querySelectorAll('.lp-mx tbody tr')].find(tr => tr.querySelector('.lp-mx-row')?.textContent === 'Citations from BibTeX')
    const cells = [...bib.querySelectorAll('td[data-r]')]
    expect(cells.map(td => td.dataset.mark).join('')).toBe('ynnnnnnnnnyn')
    expect(cells[0].getAttribute('aria-label')).toBe('Parallax, Citations from BibTeX: Yes. From BibTeX or Zotero')
    expect(cells[0].className).toBe('has')
    expect(cells[1].getAttribute('aria-label')).toBe('PowerPoint, Citations from BibTeX: No')
    // Hovering a cell shows its answer; a tap keeps it until a tap elsewhere
    expect(document.querySelector('.lp-mx-tip')).toBeNull()
    await act(async () => cells[0].dispatchEvent(new MouseEvent('mouseover', { bubbles: true })))
    expect(document.querySelector('.lp-mx-tip').textContent).toBe('YesParallax · Citations from BibTeXFrom BibTeX or Zotero')
    await act(async () => cells[0].dispatchEvent(new MouseEvent('mouseout', { bubbles: true })))
    expect(document.querySelector('.lp-mx-tip')).toBeNull()
    await act(async () => cells[1].click())
    expect(cells[1].className).toBe('on')
    expect(document.querySelector('.lp-mx-tip').textContent).toBe('NoPowerPoint · Citations from BibTeX')
    await act(async () => document.body.click())
    expect(document.querySelector('.lp-mx-tip')).toBeNull()
    // Each tool's count of yes and partly
    expect(el.querySelector('.lp-mx tfoot td').textContent).toBe('15+0')
    // What it imports and exports, under the table rather than a row of it
    expect(el.querySelector('#compare tbody').textContent).not.toMatch(/Export to PowerPoint/)
    expect([...el.querySelectorAll('.lp-formats dt')].map(dt => dt.textContent)).toEqual(['Imports', 'Exports'])
    expect(el.querySelector('.lp-formats').textContent).toMatch(/LaTeX Beamer \(\.tex\)/)
  })
})

describe('Practice Talk to try', () => {
  // It's the Rehearse step's demo, under the steps of a talk
  const mountRehearse = async () => { await mount(); await act(async () => el.querySelector('#lp-step-rehearse').click()) }
  const hud = () => el.querySelector('.lp-pr-hud')?.textContent
  const click = text => act(async () => [...el.querySelectorAll('.lp-practice button')].find(b => b.textContent.includes(text)).click())
  const advance = ms => act(async () => { vi.advanceTimersByTime(ms) })
  afterEach(() => vi.useRealTimers())

  it('times each slide against its plan, and plans the next run from this one', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'performance'] })
    await mountRehearse()
    await click('Start practicing')
    expect(hud()).toContain('Slide 1')
    expect(hud()).toContain('of 0:30')
    // 20 seconds of talk a second
    await advance(1000)
    expect(hud()).toMatch(/Slide 10:20of 0:30/)
    // The sample run spends 28 seconds on the title, then moves on
    await advance(500)
    expect(hud()).toContain('Slide 2')
    expect(hud()).toContain('On pace')
    // 2:00 planned for slide 2; spend 2:20 on it (the sample run would stay 2:30), then go on
    await advance(7000)
    await click('Next slide')
    expect(hud()).toContain('Slide 3')
    expect(el.querySelector('.lp-pr-pace').textContent).toMatch(/^0:\d\d behind plan$/)
    await click('Finish')
    const rows = [...el.querySelectorAll('.lp-pr-table tbody tr')].map(tr => [...tr.querySelectorAll('td')].slice(0, 5).map(td => td.textContent))
    expect(rows.map(r => r[1])).toEqual(['Why galaxies spin too fast', 'Missing mass, twice', 'How much is missing', 'What a halo predicts', 'What’s next'])
    expect(rows[3][3]).toBe('skipped')
    expect(rows[1][4]).toMatch(/^\+0:\d\d$/)
    expect(el.querySelector('.lp-pr-sum .over, .lp-pr-sum .under')).not.toBeNull()
    // The outline shows each slide's time, red where it ran over
    const outline = () => [...el.querySelectorAll('.lp-pr-outline li')].map(li => [li.querySelector('.m').textContent, li.querySelector('.pt').textContent, li.querySelector('.pt').className])
    expect(outline()[1][2]).toContain('over')
    expect(outline()[4][1]).toBe('')
    await click('Plan from this run')
    // To the half minute; the skipped slides keep their plan
    expect(outline().map(r => r[0])).toEqual(['0.5 min', '2.5 min', expect.stringMatching(/min$/), '2.5 min', '1 min'])
  })

  it('pauses', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'performance'] })
    await mountRehearse()
    await click('Start practicing')
    await advance(500)
    await click('Pause')
    const at = hud()
    await advance(3000)
    expect(hud()).toBe(at.replace('Pause', 'Resume'))
  })
})

describe('the steps of a talk', () => {
  const tabs = () => [...el.querySelectorAll('.lp-steps [role="tab"]')]

  it('shows a demo for the step picked, and #practice opens Rehearse', async () => {
    await mount()
    expect(el.querySelector('#workflow').textContent).not.toContain('Parallax follows a talk the whole way')
    expect(tabs().map(t => t.querySelector('b').textContent)).toEqual(['Plan', 'Build', 'Rehearse', 'Present', 'Share'])
    expect(tabs()[0].getAttribute('aria-selected')).toBe('true')
    expect(el.querySelector('#lp-step-panel h3').textContent).toBe('Plan the talk before you build it')
    for (const [i, title] of [[1, 'A visual editor that speaks LaTeX'], [3, 'Present with your notes, a pen, and a link for the room'], [4, 'Share it as a link, a file, or a site'], [2, 'Time every slide against your plan']]) {
      await act(async () => tabs()[i].click())
      expect(el.querySelector('#lp-step-panel h3').textContent).toBe(title)
      expect(tabs()[i].getAttribute('aria-selected')).toBe('true')
    }
    expect(track).toHaveBeenCalledWith('workflow-step', { step: 'share' })
    // Arrow keys move between the steps
    await act(async () => tabs()[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })))
    expect(tabs()[3].getAttribute('aria-selected')).toBe('true')
  })

  it('opens on Practice Talk when the address names it', async () => {
    window.location.hash = '#practice'
    await mount()
    expect(el.querySelector('#lp-step-rehearse').getAttribute('aria-selected')).toBe('true')
    expect(el.querySelector('#practice')).not.toBeNull()
  })
})
