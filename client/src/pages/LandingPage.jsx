// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The landing page, for visitors who aren't signed in: what Parallax is, a
// live deck, what sets it apart (components/landing/FeatureShowcase.jsx), the
// example decks by field (as /admin arranges them, served at
// /examples/<slug>; the built-in ones in client/src/examples if the list
// can't be had), how it compares with the tools people use, how a talk comes
// together, a demo for each step (StepDemos.jsx), the elements by
// subject, the ways to connect an AI agent, the plans, and a last way in. Ink and paper bands, the mark's red
// and blue as offset shadows (index.css, Landing Page). It's dark unless
// light is chosen, with the nav's toggle or the dashboard's (theme,
// onToggleTheme; utils/theme.js). The docs
// open in place of it, at #docs; the tutorials at #tutorials and
// #tutorials/<slug> (components/landing/Tutorials.jsx); how to install the
// desktop app at #install (components/landing/InstallSteps.jsx); and the
// templates at #templates: each opens its own page (/templates/<slug>, which
// the server builds, server/services/site-pages.js), where people copy it
// into their account (/templates/<slug>/use, TemplateUsePage.jsx). What
// visitors open and click is counted (utils/analytics.js) where the server
// has analytics set up.

import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Copy, Github, Info, Menu, Moon, Sun, X } from 'lucide-react'
import DocsPage from '../components/DocsPage'
import BetaBadge from '../components/BetaBadge'
import Mark, { Wordmark } from '../components/ParallaxMark'
import usePointerDepth from '../utils/usePointerDepth'
import SlideFrame from '../components/landing/SlideFrame'
import FeatureShowcase, { FEATURES } from '../components/landing/FeatureShowcase'
import WorkflowSteps from '../components/landing/StepDemos'
import InstallSteps from '../components/landing/InstallSteps'
import { TutorialList, TutorialPage } from '../components/landing/Tutorials'
import { api } from '../utils/api'
import { startAnalytics, track } from '../utils/analytics'
import { EXAMPLES as BUILT_IN, EXAMPLE_FIELDS, HERO_EXAMPLE } from '../examples/catalog'

const GITHUB = 'https://github.com/jbirky/parallax-presentations'
const SUPPORT = 'support@parallax-presentations.com'

// Parallax beside the tools people already use: [feature, Parallax,
// PowerPoint and Google Slides, Canva, Gamma, Beamer, reveal.js], each cell [mark, words]
// with mark y (yes), p (partly) or n (no)
const COMPARISON = [
  ['Visual editor', ['y', 'Yes'], ['y', 'Yes'], ['y', 'Yes'], ['y', 'Yes, on cards it lays out for you'], ['n', 'No, you write source'], ['n', 'No, you write source']],
  ['Collaborative editing', ['y', 'Yes, live'], ['y', 'Yes, live'], ['y', 'Yes, live'], ['y', 'Yes, live'], ['p', 'Through Overleaf'], ['n', 'No']],
  ['AI collaboration', ['y', 'Claude, ChatGPT and other MCP apps build and edit slides with you, live'], ['y', 'Copilot in PowerPoint, Gemini in Slides'], ['y', 'Canva AI and Magic Studio, in the app'], ['y', 'Writes and redesigns a deck from a prompt'], ['p', 'An AI can write the LaTeX source'], ['p', 'An AI can write the code']],
  ['Bring your own AI model', ['y', 'Any MCP app: Claude, ChatGPT, or your own agent'], ['n', 'Copilot or Gemini only'], ['n', 'Canva’s own AI only'], ['n', 'Gamma’s own AI only'], ['p', 'Any AI can write the LaTeX source'], ['p', 'Any AI can write the code']],
  ['LaTeX math', ['y', 'Yes'], ['p', 'Partly, in PowerPoint’s equation editor'], ['p', 'Through an add-on app'], ['y', 'Yes, in KaTeX math blocks'], ['y', 'Yes'], ['y', 'Yes, with its math plugin']],
  ['Citations from BibTeX', ['y', 'From BibTeX or Zotero'], ['n', 'No'], ['n', 'No'], ['n', 'No'], ['y', 'Yes'], ['n', 'Not built in']],
  ['Charts from live data', ['y', 'Yes, on a schedule'], ['p', 'Partly, from linked spreadsheets'], ['p', 'From Google Sheets, imported by hand'], ['p', 'From Google Sheets, synced by hand'], ['n', 'No, fixed when compiled'], ['p', 'If you code it']],
  ['Interactive graphs and diagrams', ['y', 'Built in'], ['n', 'No'], ['n', 'No'], ['n', 'No'], ['n', 'No'], ['p', 'If you code it']],
  ['Embed HTML or JavaScript', ['y', 'Yes'], ['n', 'No'], ['p', 'Embeds from supported sites, not your own code'], ['p', 'Embeds web pages, not your own code'], ['n', 'No'], ['y', 'Yes']],
  ['Git history', ['y', 'Full GitHub integration, tracking, and publishing'], ['n', 'No'], ['n', 'No'], ['n', 'No'], ['p', 'Git, by hand'], ['p', 'Git, by hand']],
  ['Open source, runs on your server', ['y', 'Yes'], ['n', 'No'], ['n', 'No'], ['n', 'No'], ['y', 'Yes'], ['y', 'Yes']],
]
// The rows shown until the table is opened up: what sets Parallax apart most
const COMPARE_FIRST = ['Visual editor', 'LaTeX math', 'Citations from BibTeX', 'Charts from live data', 'Interactive graphs and diagrams', 'Open source, runs on your server']
const COMPARED = ['Parallax', 'PowerPoint, Google Slides', 'Canva', 'Gamma', 'LaTeX Beamer', 'reveal.js']
const MARK_WORDS = { y: 'Yes', n: 'No', p: 'Partly' }
// What Parallax reads and writes, under the comparison
const FORMATS = [
  ['Imports', ['PowerPoint (.pptx)', 'LaTeX Beamer (.tex)', 'PDF pages', 'matplotlib figures (SVG, PDF)', 'BibTeX (.bib)', 'Data (CSV, TSV, JSON)']],
  ['Exports', ['PDF', 'PowerPoint (.pptx)', 'HTML', 'Offline HTML', 'GitHub Pages']],
]

// A comparison cell: Yes, No or Partly, and when there's more to say, an info
// mark that shows it on hover or focus (a tap, on a phone)
function CompareAnswer({ mark, words }) {
  const short = MARK_WORDS[mark]
  // The longer answer, without the short one it starts with ("Yes, and from Zotero")
  const rest = String(words || '').replace(new RegExp(`^${short}(,\\s*|$)`), '')
  const more = rest ? rest.charAt(0).toUpperCase() + rest.slice(1) : null
  return (<>
    {short}
    {more && (
      <span className="lp-info" tabIndex={0} role="note" aria-label={more}>
        <Info size={14} aria-hidden="true" />
        <span className="lp-tip" aria-hidden="true">{more}</span>
      </span>
    )}
  </>)
}

// The home tab's sections an address can name, as in /#examples
const HOME_SECTIONS = ['top', 'features', 'examples', 'compare', 'workflow', 'practice', 'ai', 'start']

// The top bar's Sections menu: the home tab's sections, in page order
const SECTION_LINKS = [
  ['features', 'Features'],
  ['examples', 'Examples'],
  ['compare', 'Compared with other tools'],
  ['workflow', 'How it works'],
  ['ai', 'AI agents'],
  ['start', 'Sign up, self host, or download'],
]

// A menu button listing the home sections; choosing one scrolls to it (from
// another tab too). Opens on click, or the down arrow; the arrows move
// between items, and Escape, Tab or a click elsewhere closes it.
function SectionsMenu({ onGo }) {
  const [open, setOpen] = useState(false)
  const wrap = useRef(null)
  const button = useRef(null)
  const items = () => [...(wrap.current?.querySelectorAll('[role="menuitem"]') || [])]
  const focusItem = i => { const list = items(); list[(i + list.length) % list.length]?.focus() }

  useEffect(() => {
    if (!open) return
    const away = e => { if (!wrap.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open])

  const close = (refocus = true) => { setOpen(false); if (refocus) button.current?.focus() }
  const onButtonKey = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setOpen(true)
      const last = e.key === 'ArrowUp'
      requestAnimationFrame(() => focusItem(last ? -1 : 0))
    }
  }
  const onMenuKey = e => {
    const at = items().indexOf(document.activeElement)
    if (e.key === 'ArrowDown') { e.preventDefault(); focusItem(at + 1) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); focusItem(at - 1) }
    else if (e.key === 'Home') { e.preventDefault(); focusItem(0) }
    else if (e.key === 'End') { e.preventDefault(); focusItem(-1) }
    else if (e.key === 'Escape') { e.preventDefault(); close() }
    else if (e.key === 'Tab') close(false)
  }

  return (
    <div className="lp-menu" ref={wrap}>
      {/* On a phone, an icon alone, so the bar keeps its Sign in */}
      <button type="button" ref={button} aria-haspopup="menu" aria-expanded={open} aria-controls="lp-sections-menu" aria-label="Sections"
        onClick={() => setOpen(o => !o)} onKeyDown={onButtonKey}>
        <span className="lp-menu-label">Sections</span><ChevronDown className="lp-menu-chevron" size={14} aria-hidden="true" />
        <Menu className="lp-menu-icon" size={20} aria-hidden="true" />
      </button>
      {open && (
        <div className="lp-menu-list" id="lp-sections-menu" role="menu" aria-label="Sections" onKeyDown={onMenuKey}>
          {SECTION_LINKS.map(([id, label]) => (
            <button key={id} type="button" role="menuitem" tabIndex={-1}
              onClick={() => { setOpen(false); onGo(id) }}>
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// The built-in examples, as the server lists them
// The examples section shows three columns by two rows at a time
const EXAMPLES_PER_PAGE = 6
const BUILT_IN_LIST = { hero: HERO_EXAMPLE, examples: BUILT_IN.map(e => ({ ...e, thumbnail: `/examples/thumbs/${e.slug}.jpg` })), templates: [] }
// The filters: the usual fields first, then any others the examples have
const fieldsOf = examples => {
  const have = new Set(examples.map(e => e.field).filter(Boolean))
  return [...EXAMPLE_FIELDS.filter(f => have.has(f)), ...[...have].filter(f => !EXAMPLE_FIELDS.includes(f))]
}
const placeholderBg = bg => (bg?.type === 'color' && bg.color) || (bg?.type === 'gradient' && bg.gradient) || '#1e1e2e'

// The plans and what they cost (the pricing plan; their limits are the
// plans table's, server/services/plans.js, which /admin edits, so change
// both together). An item marked `soon` isn't built yet and says so; a plan
// marked `soon` can't be bought yet, so its button says so and does nothing.
// Pro is the lead card, in ink.
const PLANS = [
  {
    id: 'free', name: 'Free', price: '$0', note: 'For trying it, and for good', cta: 'Start free',
    items: [['5 editable presentations; older ones read-only'], ['250 MB of storage'], ['1 live dataset, updated daily'], ['1 collaborator per deck']],
  },
  {
    id: 'pro', name: 'Pro', price: '$10', lead: true, cta: 'Coming soon', soon: true,
    note: 'a month, or $8 billed yearly. Students and educators: $5, or $4 yearly',
    items: [['Unlimited presentations'], ['10 GB of storage'], ['25 live datasets, updated hourly'], ['Unlimited collaborators']],
  },
  {
    id: 'team', name: 'Team', price: '$12', note: 'a seat a month, 3 seats or more, less yearly', cta: 'Coming soon', soon: true,
    items: [['Unlimited presentations'], ['Shared folders and roles'], ['25 GB a seat, pooled'], ['100 live datasets, shared'], ['Unlimited collaborators'], ['Team themes, fonts, data and templates']],
  },
  {
    id: 'institution', name: 'Institution', price: 'Custom', note: 'An annual department or campus license', cta: 'Talk to us',
    href: `mailto:${SUPPORT}?subject=${encodeURIComponent('Parallax for an institution')}`,
    items: [['Single sign-on, domain capture', 'soon'], ['Audit log', 'soon'], ['Invoices and purchase orders'], ['Custom storage and data'], ['Support agreement']],
  },
]

// Questions about paying are on the support page (server/content/support.md)
const PAYING_QUESTIONS = '/support#questions-about-paying'

// The plugin for Claude (github.com/jbirky/parallax-agent), on the Install tab
const AGENT_PLUGIN = {
  id: 'plugin', label: 'Claude', name: 'The Parallax plugin',
  note: 'For claude.ai, Cowork and Claude Code. Sign in with your Parallax account, and Claude knows how a talk comes together: an outline with minutes first, a talk from an arXiv paper with its figures, a review of a whole deck.',
  code: '/plugin marketplace add jbirky/parallax-agent\n/plugin install parallax@parallax-agent\n/parallax:from-paper 2305.16790 12',
  link: ['The plugin on GitHub', 'https://github.com/jbirky/parallax-agent'],
}

// The other ways to connect an AI agent (#ai): what each reaches, what to
// type (given the site's address, as the hosted site and dev differ) and
// where to read more. The tutorial is docs/tutorials/ai-agents.md.
const AGENT_WAYS = [
  {
    id: 'mcp', name: 'Your account’s MCP server',
    note: 'Add it as a connector and sign in with your Parallax account. For a script, make an AI access token from your avatar menu and send it as a header.',
    code: site => `${site}/mcp`,
    link: ['AI access', '#docs/tutorials/ai-access'],
  },
  {
    id: 'link', name: 'One presentation, in a chat',
    note: 'Share › AI collaborator link… gives a chat app one presentation to work on with you, with no token.',
    code: site => `${site}/mcp/plx_…`,
    link: ['AI collaborator links', '#docs/tutorials/ai-collaborators'],
  },
]
const AGENTS_TUTORIAL = '#docs/tutorials/ai-agents'

// A command or address to paste, wrapping rather than clipped, with a copy button
function CopyCode({ text, label }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch { /* the text is shown to select */ }
  }
  return (
    <div className="lp-copycode">
      <pre><code>{text}</code></pre>
      <button type="button" onClick={copy} aria-label={copied ? 'Copied' : `Copy ${label}`} title={copied ? 'Copied' : 'Copy'}>
        {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      </button>
    </div>
  )
}

// Words whose red and blue copies sit at two depths behind the ink, so they
// shift against the pointer (usePointerDepth): the red, farthest back, most,
// the blue less, the ink not at all. The offsets are CSS (.lp-parallax).
const setDepthVars = (el, x, y) => {
  el.style.setProperty('--px', x.toFixed(3))
  el.style.setProperty('--py', y.toFixed(3))
}
export function ParallaxWords({ children }) {
  const ref = useRef(null)
  usePointerDepth(ref, setDepthVars)
  return <em ref={ref} className="lp-parallax">{children}</em>
}

// Whether a media query matches, kept up to date
function useMedia(query) {
  const get = () => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches
  const [on, setOn] = useState(get)
  useEffect(() => {
    const m = window.matchMedia?.(query)
    if (!m) return
    const change = () => setOn(m.matches)
    change()
    m.addEventListener?.('change', change)
    return () => m.removeEventListener?.('change', change)
  }, [query])
  return on
}

// The hero title's subject, swapped in a loop: the old one rises out as
// the new one rises in, and the slot's width eases to the new word's (in em,
// so it holds through a resize). Still, with reduced motion.
export const HERO_WORDS = [
  'Bayesian statistics', 'quantum mechanics', 'gene regulation', 'nonlinear dynamics',
  'gradient descent', 'Fourier transforms', 'protein folding', 'software design',
  'human biomechanics', 'plate tectonics', 'organic synthesis', 'stellar evolution',
  'clinical trials', 'data analytics',
]
export function RotatingWord({ words = HERO_WORDS, every = 2400 }) {
  const [at, setAt] = useState({ i: 0, prev: null })
  const [width, setWidth] = useState(null)
  const cur = useRef(null)
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setAt(a => ({ i: (a.i + 1) % words.length, prev: a.i })), every)
    return () => clearInterval(t)
  }, [words, every])
  // Measured again when the word's box changes, as when the web font loads
  useLayoutEffect(() => {
    const el = cur.current
    if (!el) return
    const measure = () => {
      const w = el.offsetWidth, fs = parseFloat(getComputedStyle(el).fontSize)
      if (w && fs) setWidth(w / fs)
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [at.i])
  return (
    <span className="lp-rotate" style={width ? { width: `${width}em` } : undefined}>
      {at.prev !== null && <span key={`out-${at.prev}-${at.i}`} className="lp-rotate-out" aria-hidden="true">{words[at.prev]}</span>}
      <span key={`in-${at.i}`} ref={cur} className={at.prev === null ? 'lp-rotate-cur' : 'lp-rotate-cur lp-rotate-in'}>{words[at.i]}</span>
    </span>
  )
}

// An example, live, with what it shows and a way into the editor
function ExampleViewer({ examples, at, onMove, onClose, guestEnabled, onSignIn }) {
  const ref = useRef(null)
  const example = at === null ? null : examples[at]
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (example && !dialog.open) dialog.showModal?.()
    if (!example && dialog.open) dialog.close?.()
  }, [example])
  // Closed by Escape, as well as by its buttons
  useEffect(() => {
    const dialog = ref.current
    dialog?.addEventListener('close', onClose)
    return () => dialog?.removeEventListener('close', onClose)
  }, [onClose])
  return (
    <dialog className="lp-viewer" ref={ref} aria-labelledby="lp-viewer-title"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      {example && (<>
        <div className="lp-viewer-head">
          <div className="lp-viewer-name">
            <div className="lp-label">{example.field}</div>
            <h3 id="lp-viewer-title">{example.title}</h3>
          </div>
          <div className="lp-viewer-nav">
            <button type="button" className="lp-icon" aria-label="Previous example" onClick={() => onMove(-1)}><ChevronLeft size={18} /></button>
            <button type="button" className="lp-icon" aria-label="Next example" onClick={() => onMove(1)}><ChevronRight size={18} /></button>
            <button type="button" className="lp-icon" aria-label="Close" onClick={onClose}><X size={18} /></button>
          </div>
        </div>
        <div className="lp-viewer-body">
          <div className="lp-viewer-deck"><SlideFrame key={example.slug} src={`/examples/${example.slug}/deck`} title={`${example.title}, a live Parallax deck`} /></div>
          <div className="lp-viewer-side">
            <p className="lp-viewer-desc">{example.desc}</p>
            {example.tags.length > 0 && (
              <div>
                <div className="lp-label">Made with</div>
                <div className="lp-tags">{example.tags.map(t => <span key={t}>{t}</span>)}</div>
              </div>
            )}
            <p className="lp-keys">Click the slide, then press <kbd>→</kbd> to step through it and <kbd>←</kbd> to go back.</p>
            <a className="lp-quiet" href={`/examples/${example.slug}`}>This example’s own page, to share</a>
            {guestEnabled ? (<>
              <a className="lp-btn primary" href={`/try?example=${example.slug}`} onClick={() => track('example-to-editor', { example: example.slug })}>Open in the editor</a>
              <p className="lp-small">Opens a copy you can change, with no account. It lasts until you close the tab.</p>
            </>) : (
              <button type="button" className="lp-btn primary" onClick={() => { track('sign-in', { from: 'example' }); onSignIn() }}>Sign in to make your own</button>
            )}
          </div>
        </div>
      </>)}
    </dialog>
  )
}

export default function LandingPage({ onSignIn, theme = 'dark', onToggleTheme }) {
  const [tab, setTab] = useState('home')
  const [docsPage, setDocsPage] = useState(null)
  // The tutorial open at #tutorials/<slug>; null for the list
  const [tutorial, setTutorial] = useState(null)
  const [guestEnabled, setGuestEnabled] = useState(false)
  const [field, setField] = useState('All')
  // The page of example cards showing, EXAMPLES_PER_PAGE to a page
  const [examplePage, setExamplePage] = useState(0)
  const exampleGrid = useRef(null)
  // Another page of cards, with the grid's top back in view if it was scrolled past
  const turnExamplePage = n => {
    setExamplePage(n)
    const g = exampleGrid.current
    if (g && g.getBoundingClientRect().top < 0) g.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }
  const [viewing, setViewing] = useState(null)
  const [templateField, setTemplateField] = useState('All')
  const [scrollTo, setScrollTo] = useState(null)
  const [copied, setCopied] = useState(false)
  const [catalog, setCatalog] = useState(null)
  const [compareAll, setCompareAll] = useState(false)
  // On a phone the hero's deck is too small to use: its first slide instead,
  // a link to the deck's own page (and no deck loaded behind it)
  const narrow = useMedia('(max-width: 600px)')
  const [posterFailed, setPosterFailed] = useState(false)
  const [feature, setFeature] = useState(FEATURES[0].key)
  // The step of a talk whose demo shows (StepDemos)
  const [step, setStep] = useState('plan')

  useEffect(() => {
    startAnalytics()
    api.getGuestConfig().then(config => setGuestEnabled(!!config.enabled)).catch(() => {})
    api.getLandingExamples().then(list => setCatalog(list || BUILT_IN_LIST)).catch(() => setCatalog(BUILT_IN_LIST))
  }, [])

  useEffect(() => {
    const read = () => {
      const h = window.location.hash
      if (h.startsWith('#docs')) {
        setTab('docs')
        const p = h.replace('#docs/', '').replace('#docs', '')
        if (p && p.includes('/')) setDocsPage(p)
      } else if (h === '#tutorials' || h.startsWith('#tutorials/')) {
        setTab('tutorials')
        setTutorial(h.slice('#tutorials/'.length) || null)
      } else if (h === '#install') {
        setTab('install')
      } else if (h === '#templates') {
        setTab('templates')
      } else {
        setTab('home')
        // A section named in the address (the site's own pages link to them,
        // services/site-pages.js), once the examples above it are in
        // #practice is Practice Talk's demo, the Rehearse step's
        if (h === '#practice') setStep('rehearse')
        if (HOME_SECTIONS.includes(h.slice(1))) setScrollTo({ id: h.slice(1), afterCatalog: true })
      }
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])

  const switchTab = (t) => {
    setTab(t)
    window.location.hash = t === 'home' ? '' : t
  }
  // A section of the home tab, from the docs too
  const goTo = id => {
    if (tab !== 'home') switchTab('home')
    setScrollTo({ id })
  }
  // A tutorial, or the list, opens at its top
  useEffect(() => {
    if (tab === 'tutorials' || tab === 'install') document.querySelector('.landing-scroll')?.scrollTo?.(0, 0)
  }, [tab, tutorial])
  useEffect(() => {
    if (!scrollTo || tab !== 'home' || (scrollTo.afterCatalog && !catalog)) return
    document.getElementById(scrollTo.id)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }, [scrollTo, tab, catalog])

  const examples = catalog?.examples || []
  // The hero's deck isn't one of the examples; its first slide is kept beside theirs
  // (the deck itself if the picture won't load)
  const heroExample = catalog?.hero && !posterFailed ? { slug: catalog.hero, thumbnail: examples.find(e => e.slug === catalog.hero)?.thumbnail || `/examples/thumbs/${catalog.hero}.jpg` } : null
  const shown = field === 'All' ? examples : examples.filter(e => e.field === field)
  const examplePages = Math.max(1, Math.ceil(shown.length / EXAMPLES_PER_PAGE))
  const pageAt = Math.min(examplePage, examplePages - 1)
  const pageFirst = pageAt * EXAMPLES_PER_PAGE
  const templates = catalog?.templates || []
  const templatesShown = templateField === 'All' ? templates : templates.filter(e => e.field === templateField)
  const tryIt = from => guestEnabled
    ? <a className="lp-btn primary" href="/try" onClick={() => track('try', { from })}>Try it, no account needed <ArrowRight size={16} /></a>
    : <button type="button" className="lp-btn primary" onClick={() => { track('sign-in', { from }); onSignIn() }}>Get started free <ArrowRight size={16} /></button>

  const copySupport = async () => {
    track('support', { how: 'copy' })
    try { await navigator.clipboard.writeText(SUPPORT); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* the address is shown to select */ }
  }

  return (
    <div className="landing-page">
      <nav className="lp-nav" aria-label="Main">
        <div className="lp-wrap lp-nav-row">
          <button type="button" className="lp-logo" aria-label="Parallax" onClick={() => goTo('top')}><Wordmark id="nav" wordClass="lp-word" /><BetaBadge /></button>
          <div className="lp-links">
            <SectionsMenu onGo={id => { track('section', { id, from: 'nav' }); goTo(id) }} />
            {(templates.length > 0 || tab === 'templates') && (
              <button type="button" className={tab === 'templates' ? 'on' : ''} aria-current={tab === 'templates' ? 'page' : undefined} onClick={() => { track('templates', { from: 'nav' }); switchTab('templates') }}>Templates</button>
            )}
            <a className="lp-wide" href="/plugins" onClick={() => track('plugins', { from: 'nav' })}>Plugins</a>
            <button type="button" className={tab === 'tutorials' ? 'lp-mid on' : 'lp-mid'} aria-current={tab === 'tutorials' ? 'page' : undefined} onClick={() => { track('tutorials', { from: 'nav' }); switchTab('tutorials') }}>Tutorials</button>
            <button type="button" className={tab === 'install' ? 'lp-mid on' : 'lp-mid'} aria-current={tab === 'install' ? 'page' : undefined} onClick={() => { track('install', { from: 'nav' }); switchTab('install') }}>Install</button>
            <button type="button" className={tab === 'docs' ? 'on' : ''} aria-current={tab === 'docs' ? 'page' : undefined} onClick={() => { track('docs', { from: 'nav' }); switchTab('docs') }}>Docs</button>
            <a className="lp-wide" href="/support" onClick={() => track('support', { how: 'nav' })}>Support</a>
            <a className="lp-wide lp-icon-link" href={GITHUB} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub" onClick={() => track('github', { from: 'nav' })}><Github size={18} aria-hidden="true" /></a>
            {onToggleTheme && (
              <button type="button" className="lp-theme" aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
                title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
                onClick={() => { track('theme', { to: theme === 'light' ? 'dark' : 'light' }); onToggleTheme() }}>
                {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
              </button>
            )}
            <button type="button" className="lp-signin" onClick={() => { track('sign-in', { from: 'nav' }); onSignIn() }}>Sign in</button>
          </div>
        </div>
      </nav>

      <div className="landing-scroll">
        {tab === 'docs' ? (
          <DocsPage initialPage={docsPage} />
        ) : tab === 'tutorials' ? (
          <section className="lp-band lp-tutorials" aria-labelledby="lp-tutorials">
            {tutorial
              ? <TutorialPage slug={tutorial} tryIt={tryIt} />
              : <TutorialList onDocs={() => { track('docs', { from: 'tutorials' }); switchTab('docs') }} />}
          </section>
        ) : tab === 'install' ? (
          <section className="lp-band lp-light lp-install-page" id="install" aria-labelledby="lp-install">
            <div className="lp-wrap">
              <div className="lp-head lp-head-line">
                <div className="lp-label">Desktop app</div>
                <h2 id="lp-install">Install Parallax on <ParallaxWords>your computer</ParallaxWords></h2>
                <p>Install the standalone app on macOS, Windows, or Linux. Free and open source, with no account, for offline editing.</p>
              </div>
              <InstallSteps />
              <div className="lp-head lp-head-line lp-install-plugin">
                <div className="lp-label">AI agents</div>
                <h2 id="lp-install-plugin">Add Parallax to <ParallaxWords>Claude</ParallaxWords></h2>
                <p>The Parallax plugin gives Claude the tools to build and check your slides. Other AI apps connect another way: see <button type="button" className="lp-quiet" onClick={() => { track('section', { id: 'ai', from: 'install' }); goTo('ai') }}>AI agents</button>.</p>
              </div>
              <div className="lp-agent lead lp-agent-solo">
                <div className="lp-label">{AGENT_PLUGIN.label}</div>
                <h3>{AGENT_PLUGIN.name}</h3>
                <p>{AGENT_PLUGIN.note}</p>
                <CopyCode text={AGENT_PLUGIN.code} label="the commands" />
                <a className="lp-quiet" href={AGENT_PLUGIN.link[1]} target="_blank" rel="noopener noreferrer"
                  onClick={() => track('ai-agents', { from: 'plugin' })}>{AGENT_PLUGIN.link[0]}</a>
              </div>
            </div>
          </section>
        ) : tab === 'templates' ? (
          <section className="lp-band lp-templates" id="templates" aria-labelledby="lp-templates">
            <div className="lp-wrap">
              <div className="lp-head">
                <h2 id="lp-templates">Templates</h2>
                <p>Decks set up to start from. Use one, and a copy opens in your account, yours to change.</p>
              </div>
              {templates.length === 0 ? (
                <p className="lp-empty">{catalog ? 'No templates yet. In the meantime, the examples show what Parallax can do.' : 'Loading the templates…'}</p>
              ) : (<>
                {fieldsOf(templates).length > 1 && (
                  <div className="lp-filters" role="group" aria-label="Show templates for">
                    {['All', ...fieldsOf(templates)].map(f => (
                      <button key={f} type="button" aria-pressed={templateField === f} onClick={() => { track('template-filter', { field: f }); setTemplateField(f) }}>
                        {f}<span>{f === 'All' ? templates.length : templates.filter(e => e.field === f).length}</span>
                      </button>
                    ))}
                  </div>
                )}
                <div className="lp-grid">
                  {templatesShown.map(e => (
                    <a key={e.slug} className="lp-card" href={`/templates/${e.slug}`} aria-label={`${e.title}${e.field ? `, ${e.field}` : ''}${e.theme ? `, in the ${e.theme} theme` : ''}: open the template`}
                      onClick={() => track('open-template', { template: e.slug, from: 'card' })}>
                      <div className="lp-thumb" style={e.thumbnail ? undefined : { background: placeholderBg(e.background) }}>
                        {e.thumbnail ? <img loading="lazy" alt="" src={e.thumbnail} /> : <strong className="lp-thumb-title">{e.title}</strong>}
                        <span>{e.theme || 'Preview'}</span>
                      </div>
                      <div className="lp-card-body">
                        {e.field && <div className="lp-label">{e.field}</div>}
                        <h3>{e.title}</h3>
                        <p>{e.desc}</p>
                        <div className="lp-tags">{e.tags.map(t => <span key={t}>{t}</span>)}</div>
                      </div>
                    </a>
                  ))}
                </div>
              </>)}
            </div>
          </section>
        ) : (<>
          <header className="lp-hero lp-wrap" id="top">
            <div className="lp-hero-text">
              <div className="lp-eyebrow">Slides for research talks, lectures, and technical ideas</div>
              <h1>Create interactive slides&nbsp;for<br /><ParallaxWords><RotatingWord />.</ParallaxWords></h1>
            </div>
            <div className="lp-stage">
              <div className="lp-frame">
                {narrow && heroExample
                  ? <a className="lp-hero-poster" href={`/examples/${heroExample.slug}`} onClick={() => track('open-example', { example: heroExample.slug, from: 'hero' })}>
                      <img alt="The first slide of a live Parallax deck" src={heroExample.thumbnail} onError={() => setPosterFailed(true)} />
                      <span className="lp-btn primary">Open the live deck <ArrowRight size={16} /></span>
                    </a>
                  : catalog?.hero ? <SlideFrame src={`/examples/${catalog.hero}/deck`} title="A live Parallax deck" /> : <div className="lp-slide" />}
              </div>
              {!(narrow && heroExample) && <div className="lp-hint"><i aria-hidden="true" />Live deck: drag a slider, then click and press →</div>}
            </div>
          </header>

          <section className="lp-band lp-light" id="features" aria-labelledby="lp-features">
            <div className="lp-wrap">
              <div className="lp-head lp-head-line">
                <div className="lp-label">What sets it apart</div>
                <h2 id="lp-features">Slides that work like your research</h2>
                <p>Your data, your references and your code are part of the talk, not pasted into it. Each of these is in Parallax today.</p>
              </div>
              <FeatureShowcase feature={feature} onFeature={setFeature} guestEnabled={guestEnabled} />
            </div>
          </section>

          <section className="lp-band lp-light alt" id="examples" aria-labelledby="lp-examples">
            <div className="lp-wrap">
              <div className="lp-head">
                <h2 id="lp-examples" className="lp-label">Examples</h2>
                <p>Each one is a real Parallax deck. Open it, step through it with the arrow keys, and drag whatever moves.</p>
              </div>
              <div className="lp-filters" role="group" aria-label="Show examples from">
                {['All', ...fieldsOf(examples)].map(f => (
                  <button key={f} type="button" aria-pressed={field === f} onClick={() => { track('filter', { field: f }); setField(f); setExamplePage(0) }}>
                    {f}<span>{f === 'All' ? examples.length : examples.filter(e => e.field === f).length}</span>
                  </button>
                ))}
              </div>
              <div className="lp-grid lp-grid-3" ref={exampleGrid}>
                {shown.slice(pageFirst, pageFirst + EXAMPLES_PER_PAGE).map((e, k) => { const i = pageFirst + k; return (
                  <a key={e.slug} href={`/examples/${e.slug}`} className="lp-card" aria-label={`${e.title}, ${e.field}: open the live deck`} onClick={ev => {
                    // A link to the example's page, for new tabs and search engines; a click opens it here
                    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return
                    ev.preventDefault()
                    track('open-example', { example: e.slug, from: 'card' })
                    setViewing(i)
                  }}>
                    <div className="lp-thumb" style={e.thumbnail ? undefined : { background: placeholderBg(e.background) }}>
                      {e.thumbnail ? <img loading="lazy" alt="" src={e.thumbnail} /> : <strong className="lp-thumb-title">{e.title}</strong>}
                      <span>Open live</span>
                    </div>
                    <div className="lp-card-body">
                      {e.field && <div className="lp-label">{e.field}</div>}
                      <h3>{e.title}</h3>
                      <p>{e.desc}</p>
                      <div className="lp-tags">{e.tags.map(t => <span key={t}>{t}</span>)}</div>
                    </div>
                  </a>
                ) })}
              </div>
              {examplePages > 1 && (
                <nav className="lp-pager" aria-label="Example pages">
                  <button type="button" aria-label="Previous examples" disabled={pageAt === 0} onClick={() => turnExamplePage(pageAt - 1)}>‹</button>
                  {Array.from({ length: examplePages }, (_, n) => (
                    <button key={n} type="button" aria-label={`Examples page ${n + 1}`} aria-current={n === pageAt ? 'page' : undefined} onClick={() => { track('example-page', { page: n + 1 }); turnExamplePage(n) }}>{n + 1}</button>
                  ))}
                  <button type="button" aria-label="Next examples" disabled={pageAt === examplePages - 1} onClick={() => turnExamplePage(pageAt + 1)}>›</button>
                </nav>
              )}
            </div>
          </section>

          <section className="lp-band" id="compare" aria-labelledby="lp-compare">
            <div className="lp-wrap">
              <div className="lp-head lp-head-wide">
                <div className="lp-label">Compared</div>
                <h2 id="lp-compare">Familiar editor, serious tools</h2>
                <p>As easy to use as PowerPoint, with the features researchers and developers usually have to code themselves.</p>
              </div>
              <div className="lp-compare">
                <table>
                  <thead><tr><th scope="col"><span className="lp-label">Feature</span></th>{COMPARED.map((t, i) => <th scope="col" key={t} className={i === 0 ? 'us' : undefined}>{t}</th>)}</tr></thead>
                  <tbody>{COMPARISON.filter(([name]) => compareAll || COMPARE_FIRST.includes(name)).map(([name, ...cells]) => (
                    <tr key={name}><th scope="row">{name}</th>{cells.map(([mark, words], i) => <td key={i} className={`${mark}${i === 0 ? ' us' : ''}`}><span className="lp-compare-tool">{COMPARED[i]}</span><span className="lp-compare-answer"><CompareAnswer mark={mark} words={words} /></span></td>)}</tr>
                  ))}</tbody>
                </table>
              </div>
              {COMPARISON.length > COMPARE_FIRST.length && (
                <button type="button" className="lp-quiet lp-compare-more" aria-expanded={compareAll} onClick={() => { track('compare-all', { open: !compareAll }); setCompareAll(o => !o) }}>
                  {compareAll ? 'Fewer features' : `Compare all ${COMPARISON.length} features`}
                </button>
              )}
              <p className="lp-formats-intro">Converting from other software? Parallax can import and export from a variety of formats:</p>
              <dl className="lp-formats">
                {FORMATS.map(([what, list]) => (
                  <div key={what}>
                    <dt className="lp-label">{what}</dt>
                    <dd><ul>{list.map(f => <li key={f}>{f}</li>)}</ul></dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className="lp-band lp-light" id="workflow" aria-labelledby="lp-workflow">
            <div className="lp-wrap">
              <div className="lp-head">
                <div className="lp-label">How it works</div>
                <h2 id="lp-workflow">From outline to talk</h2>
              </div>
              <WorkflowSteps step={step} onStep={setStep} />
              <p className="lp-workflow-more">
                <button type="button" className="lp-quiet" onClick={() => { track('tutorials', { from: 'workflow' }); switchTab('tutorials') }}>Each step in the real editor, in the tutorials</button>
              </p>
            </div>
          </section>

          <section className="lp-band lp-agents-band" id="ai" aria-labelledby="lp-ai">
            <div className="lp-wrap">
              <div className="lp-head lp-head-wide">
                <div className="lp-label">With AI</div>
                <h2 id="lp-ai">Build a talk with an AI agent</h2>
                <p>Connect Claude, ChatGPT, or any MCP apps to Parallax. The agent outlines the talk with you, builds the slides while you watch in the editor, and checks each one. It runs in your own AI app; Parallax gives it the tools, and saves a version first so you can undo its work.</p>
              </div>
              <div className="lp-agents">
                {AGENT_WAYS.map(way => (
                  <div key={way.id} className="lp-agent">
                    <h3>{way.name}</h3>
                    <p>{way.note}</p>
                    <CopyCode text={way.code(window.location.origin)} label="the address" />
                    <a className="lp-quiet" href={way.link[1]} {...(way.link[1].startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      onClick={() => track('ai-agents', { from: way.id })}>{way.link[0]}</a>
                  </div>
                ))}
              </div>
              <div className="lp-agents-more">
                <div>
                  <div className="lp-label">Plugin</div>
                  <p>Install the plugin package with custom skills for building Parallax presentations.</p>
                </div>
                <div className="lp-agents-ctas">
                  <button type="button" className="lp-btn ghost" onClick={() => { track('install', { from: 'ai' }); switchTab('install') }}>Install the plugin</button>
                  <a className="lp-btn primary" href={AGENTS_TUTORIAL} onClick={() => track('ai-agents', { from: 'tutorial' })}>Read the tutorial <ArrowRight size={16} /></a>
                </div>
              </div>
            </div>
          </section>

          <section className="lp-band lp-light alt" id="start" aria-labelledby="lp-start">
            <div className="lp-wrap">
              <div className="lp-head">
                <h2 id="lp-start">Sign up, self host, or download</h2>
                <p>Sign up for an account on our servers, or host it on your own server for free. For online presentations and collaborative editing.</p>
              </div>
              <div className="lp-plans">
                {PLANS.map(plan => (
                  <div key={plan.id} className={plan.lead ? 'lp-plan lead' : 'lp-plan'}>
                    <h3>{plan.name}</h3>
                    <div className="lp-price">{plan.price}</div>
                    <p className="lp-price-note">{plan.note}</p>
                    <ul>{plan.items.map(([text, soon]) => <li key={text}><span>{text}{soon && <> <span className="lp-soon">Coming soon</span></>}</span></li>)}</ul>
                    <div className="lp-plan-row">
                      {plan.href
                        ? <a className="lp-btn ghost" href={plan.href} onClick={() => track('contact', { from: `plan-${plan.id}` })}>{plan.cta}</a>
                        : plan.soon
                        ? <span className="lp-plan-soon">{plan.cta}</span>
                        : <button type="button" className={plan.lead ? 'lp-btn primary' : 'lp-btn ghost'} onClick={() => { track('sign-in', { from: `plan-${plan.id}` }); onSignIn() }}>{plan.cta}</button>}
                      {plan.id === 'free' && guestEnabled && <a className="lp-quiet" href="/try" onClick={() => track('try', { from: 'plans' })}>or try it without an account</a>}
                    </div>
                  </div>
                ))}
              </div>
              <div className="lp-selfhost">
                <div>
                  <div className="lp-label">Self-hosted · free and unlimited</div>
                  <p>Runs on your server with Docker, with no account needed and your decks on your own machine.</p>
                </div>
                <a className="lp-btn primary" href="#docs/guide/installation" onClick={() => track('self-hosting-guide')}>Self-hosting guide</a>
              </div>
              <div className="lp-selfhost">
                <div>
                  <div className="lp-label">Desktop app · free and open source</div>
                  <p>The standalone app for macOS, Windows and Linux, with no account needed, for editing offline.</p>
                </div>
                <button type="button" className="lp-btn primary" onClick={() => { track('install', { from: 'plans' }); switchTab('install') }}>Install the app</button>
              </div>
              <div className="lp-faq">
                <a className="lp-quiet" href={PAYING_QUESTIONS} onClick={() => track('support', { how: 'paying-questions' })}>Questions about paying <ArrowRight size={14} /></a>
              </div>
            </div>
          </section>

          <section className="lp-band lp-cta" aria-labelledby="lp-cta">
            <div className="lp-wrap lp-cta-row">
              <div className="lp-cta-text">
                <div className="lp-eyebrow">Try it</div>
                <h2 id="lp-cta">Slides that change <ParallaxWords>your perspective</ParallaxWords></h2>
                <p>Make your next talk in Parallax. Free to start, no card needed.</p>
                <div className="lp-ctas">
                  {tryIt('cta')}
                  {guestEnabled && <button type="button" className="lp-btn ghost" onClick={() => { track('sign-in', { from: 'cta' }); onSignIn() }}>Sign in</button>}
                </div>
              </div>
              <Mark id="cta" className="lp-cta-mark" moving />
            </div>
          </section>

          <footer className="lp-footer">
            <div className="lp-wrap">
              <div className="lp-footer-cols">
                <div>
                  <button type="button" className="lp-logo" aria-label="Parallax" onClick={() => goTo('top')}><Wordmark id="footer" wordClass="lp-word" /><BetaBadge /></button>
                  <p className="lp-tagline">Slides that change your perspective.</p>
                  <p>Parallax is in beta, so features may change. Tell us what breaks and what you’d like next.</p>
                </div>
                {/* The site's pages, those the nav leaves out too */}
                <div><h4>Product</h4><ul>
                  {templates.length > 0 && <li><button type="button" onClick={() => { track('templates', { from: 'footer' }); switchTab('templates') }}>Templates</button></li>}
                  <li><a href="/plugins" onClick={() => track('plugins', { from: 'footer' })}>Plugins</a></li>
                  <li><button type="button" onClick={() => { track('tutorials', { from: 'footer' }); switchTab('tutorials') }}>Tutorials</button></li>
                  <li><button type="button" onClick={() => { track('install', { from: 'footer' }); switchTab('install') }}>Install</button></li>
                  <li><button type="button" onClick={() => { track('docs', { from: 'footer' }); switchTab('docs') }}>Docs</button></li>
                  <li><button type="button" onClick={() => { track('section', { id: 'start', from: 'footer' }); goTo('start') }}>Pricing</button></li>
                  <li><a href="/support" onClick={() => track('support', { how: 'footer' })}>Support</a></li>
                </ul></div>
                <div><h4>Project</h4><ul>
                  <li><a href={GITHUB} target="_blank" rel="noopener noreferrer" onClick={() => track('github', { from: 'footer' })}>GitHub</a></li>
                  <li><a href={`${GITHUB}/blob/main/LICENSE`} target="_blank" rel="noopener noreferrer">License, AGPL-3.0</a></li>
                  <li><a href="/privacy">Privacy</a></li>
                </ul></div>
                <div><h4>Support</h4>
                  <div className="lp-support"><a href={`mailto:${SUPPORT}`} onClick={() => track('support', { how: 'email' })}>{SUPPORT}</a><button type="button" onClick={copySupport}>{copied ? 'Copied' : 'Copy'}</button></div>
                </div>
              </div>
              <div className="lp-fine">© 2026 Jess Birky. Licensed under AGPL-3.0.</div>
            </div>
          </footer>
        </>)}
      </div>

      <ExampleViewer examples={shown} at={viewing} onClose={() => setViewing(null)}
        onMove={d => {
          const next = (viewing + d + shown.length) % shown.length
          track('open-example', { example: shown[next].slug, from: 'viewer' })
          setViewing(next)
          setExamplePage(Math.floor(next / EXAMPLES_PER_PAGE))
        }} guestEnabled={guestEnabled} onSignIn={onSignIn} />
    </div>
  )
}
