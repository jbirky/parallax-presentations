// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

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
import { localizeCard, fieldName } from '../utils/galleryText'
import SlideFrame from '../components/landing/SlideFrame'
import FeatureShowcase, { FEATURES } from '../components/landing/FeatureShowcase'
import WorkflowSteps from '../components/landing/StepDemos'
import InstallSteps from '../components/landing/InstallSteps'
import { TutorialList, TutorialPage } from '../components/landing/Tutorials'
import { api } from '../utils/api'
import { useT, useI18n, Trans } from '../i18n'
import LanguagePicker from '../components/LanguagePicker'
import { startAnalytics, track } from '../utils/analytics'
import { EXAMPLES as BUILT_IN, EXAMPLE_FIELDS, HERO_EXAMPLE } from '../examples/catalog'

const GITHUB = 'https://github.com/jbirky/parallax-presentations'
const SUPPORT = 'support@parallax-presentations.com'

// Parallax beside the tools people already use: each row's marks for
// Parallax, PowerPoint and Google Slides, Canva, Gamma, Beamer and reveal.js,
// y (yes), p (partly) or n (no). Its name, the tools' names and each cell's
// longer answer are the catalog's (landing.compare in i18n/locales)
const COMPARISON = [
  ['visual', 'yyyynn'],
  ['collab', 'yyyypn'],
  ['ai', 'yyyypp'],
  ['byo', 'ynnnpp'],
  ['latex', 'yppyyy'],
  ['cite', 'ynnnyn'],
  ['data', 'ypppnp'],
  ['interactive', 'ynnnnp'],
  ['embed', 'ynppny'],
  ['translate', 'ypppnn'],
  ['git', 'ynnnpp'],
  ['open', 'ynnnyy'],
]
// The rows shown until the table is opened up: what sets Parallax apart most
const COMPARE_FIRST = ['visual', 'latex', 'cite', 'data', 'interactive', 'translate', 'open']
const MARK_WORDS = { y: 'common.yes', n: 'common.no', p: 'common.partly' }

// A comparison cell: Yes, No or Partly, and when there's more to say, an info
// mark that shows it on hover or focus (a tap, on a phone)
function CompareAnswer({ mark, more }) {
  const t = useT()
  return (<>
    {t(MARK_WORDS[mark])}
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
const SECTION_LINKS = ['features', 'examples', 'compare', 'workflow', 'ai', 'start']

// A menu button listing the home sections; choosing one scrolls to it (from
// another tab too). Opens on click, or the down arrow; the arrows move
// between items, and Escape, Tab or a click elsewhere closes it.
function SectionsMenu({ onGo }) {
  const t = useT()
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
      <button type="button" ref={button} aria-haspopup="menu" aria-expanded={open} aria-controls="lp-sections-menu" aria-label={t('landing.nav.sections')}
        onClick={() => setOpen(o => !o)} onKeyDown={onButtonKey}>
        <span className="lp-menu-label">{t('landing.nav.sections')}</span><ChevronDown className="lp-menu-chevron" size={14} aria-hidden="true" />
        <Menu className="lp-menu-icon" size={20} aria-hidden="true" />
      </button>
      {open && (
        <div className="lp-menu-list" id="lp-sections-menu" role="menu" aria-label={t('landing.nav.sections')} onKeyDown={onMenuKey}>
          {SECTION_LINKS.map(id => (
            <button key={id} type="button" role="menuitem" tabIndex={-1}
              onClick={() => { setOpen(false); onGo(id) }}>
              {t(`landing.sectionLinks.${id}`)}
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
// Their words are the catalog's, landing.plans.<id> (name, cta, items, and
// details: what each item means, behind its info button); `soonItems` are
// the items, by place, not built yet. `price` is a month's,
// billed monthly and billed yearly (the toggle above the cards), and `unit`
// what it's for (landing.plans.perMonth or perSeat); `student`, the price
// a month for students and educators (landing.plans.<id>.student).
const PLANS = [
  { id: 'free', price: { month: '$0', year: '$0' } },
  { id: 'pro', price: { month: '$10', year: '$8' }, student: { month: '$5', year: '$4' }, unit: 'perMonth', lead: true, soon: true },
  { id: 'team', price: { month: '$12', year: '$10' }, unit: 'perSeat', soon: true },
  { id: 'institution', mail: true },
]

// A plan card's item with an info button that shows what it means: on
// hover, on focus, or tapped (Escape or leaving closes it)
function PlanItem({ text, detail, soon, id }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  return (
    <li className={open ? 'open' : undefined} onMouseLeave={() => setOpen(false)}>
      <span>
        {text}
        {soon && <> <span className="lp-soon">{t('common.comingSoon')}</span></>}
        {detail && (
          <button type="button" className="lp-plan-info" aria-label={t('landing.plans.detailsLabel')} aria-describedby={id} aria-expanded={open}
            onClick={() => setOpen(o => !o)} onBlur={() => setOpen(false)} onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}>
            <Info size={14} aria-hidden="true" />
          </button>
        )}
      </span>
      {detail && <span className="lp-plan-tip" role="tooltip" id={id}>{detail}</span>}
    </li>
  )
}

// Questions about paying are on the support page (server/content/support.md)
const PAYING_QUESTIONS = '/support#questions-about-paying'

// The plugin for Claude (github.com/jbirky/parallax-agent), on the Install tab
// Its name, note and link words are the catalog's, landing.plugin
const AGENT_PLUGIN = {
  id: 'plugin', label: 'Claude',
  code: '/plugin marketplace add jbirky/parallax-agent\n/plugin install parallax@parallax-agent\n/parallax:from-paper 2305.16790 12',
  href: 'https://github.com/jbirky/parallax-agent',
}

// The other ways to connect an AI agent (#ai): what each reaches, what to
// type (given the site's address, as the hosted site and dev differ) and
// where to read more. The tutorial is docs/tutorials/ai-agents.md.
// Their name, note and link words: landing.ai.<id>
const AGENT_WAYS = [
  { id: 'mcp', code: site => `${site}/mcp`, href: '#docs/tutorials/ai-access' },
  { id: 'link', code: site => `${site}/mcp/plx_…`, href: '#docs/tutorials/ai-collaborators' },
]
const AGENTS_TUTORIAL = '#docs/tutorials/ai-agents'

// A command or address to paste, wrapping rather than clipped, with a copy button
function CopyCode({ text, label }) {
  const t = useT()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch { /* the text is shown to select */ }
  }
  return (
    <div className="lp-copycode">
      <pre><code>{text}</code></pre>
      <button type="button" onClick={copy} aria-label={copied ? t('common.copied') : t('landing.copyLabel', { what: label })} title={copied ? t('common.copied') : t('common.copy')}>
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
export function RotatingWord({ words: given, every = 2400 }) {
  const t = useT()
  const fromCatalog = t('landing.hero.words')
  const words = given || (Array.isArray(fromCatalog) ? fromCatalog : HERO_WORDS)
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
  const t = useT()
  // Its deck in the page's language, when it's translated into it
  const { locale } = useI18n()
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
            <div className="lp-label">{example.fieldLabel || example.field}</div>
            <h3 id="lp-viewer-title">{example.title}</h3>
          </div>
          <div className="lp-viewer-nav">
            <button type="button" className="lp-icon" aria-label={t('landing.viewer.previous')} onClick={() => onMove(-1)}><ChevronLeft size={18} /></button>
            <button type="button" className="lp-icon" aria-label={t('landing.viewer.next')} onClick={() => onMove(1)}><ChevronRight size={18} /></button>
            <button type="button" className="lp-icon" aria-label={t('common.close')} onClick={onClose}><X size={18} /></button>
          </div>
        </div>
        <div className="lp-viewer-body">
          <div className="lp-viewer-deck"><SlideFrame key={example.slug} src={`/examples/${example.slug}/deck?lang=${locale}`} title={t('landing.viewer.deckTitle', { title: example.title })} /></div>
          <div className="lp-viewer-side">
            <p className="lp-viewer-desc">{example.desc}</p>
            {example.tags.length > 0 && (
              <div>
                <div className="lp-label">{t('landing.viewer.madeWith')}</div>
                <div className="lp-tags">{example.tags.map(t => <span key={t}>{t}</span>)}</div>
              </div>
            )}
            <p className="lp-keys"><Trans k="landing.viewer.keys" components={{ k1: <kbd />, k2: <kbd /> }} /></p>
            <a className="lp-quiet" href={`/examples/${example.slug}`}>{t('landing.viewer.ownPage')}</a>
            {guestEnabled ? (<>
              <a className="lp-btn primary" href={`/try?example=${example.slug}`} onClick={() => track('example-to-editor', { example: example.slug })}>{t('landing.viewer.openEditor')}</a>
              <p className="lp-small">{t('landing.viewer.noAccount')}</p>
            </>) : (
              <button type="button" className="lp-btn primary" onClick={() => { track('sign-in', { from: 'example' }); onSignIn() }}>{t('landing.viewer.signIn')}</button>
            )}
          </div>
        </div>
      </>)}
    </dialog>
  )
}

export default function LandingPage({ onSignIn, theme = 'dark', onToggleTheme }) {
  const t = useT()
  const { locale } = useI18n()
  const [tab, setTab] = useState('home')
  // The plans' prices billed monthly or yearly
  const [billing, setBilling] = useState('month')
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

  const compared = t('landing.compare.tools')
  // The hero title's last word kept with the rotating subject on its line
  const heroWords = t('landing.hero.title')
  const cut = heroWords.lastIndexOf(' ')
  const heroTitle = cut > 0 ? <>{heroWords.slice(0, cut)}&nbsp;{heroWords.slice(cut + 1)}</> : heroWords
  // The cards' words in the reader's language (utils/galleryText.js)
  const examples = (catalog?.examples || []).map(e => localizeCard(e, t))
  // The hero's deck isn't one of the examples; its first slide is kept beside theirs
  // (the deck itself if the picture won't load)
  const heroExample = catalog?.hero && !posterFailed ? { slug: catalog.hero, thumbnail: examples.find(e => e.slug === catalog.hero)?.thumbnail || `/examples/thumbs/${catalog.hero}.jpg` } : null
  const shown = field === 'All' ? examples : examples.filter(e => e.field === field)
  const examplePages = Math.max(1, Math.ceil(shown.length / EXAMPLES_PER_PAGE))
  const pageAt = Math.min(examplePage, examplePages - 1)
  const pageFirst = pageAt * EXAMPLES_PER_PAGE
  const templates = (catalog?.templates || []).map(e => localizeCard(e, t))
  const templatesShown = templateField === 'All' ? templates : templates.filter(e => e.field === templateField)
  const tryIt = from => guestEnabled
    ? <a className="lp-btn primary" href="/try" onClick={() => track('try', { from })}>{t('landing.tryNoAccount')} <ArrowRight size={16} /></a>
    : <button type="button" className="lp-btn primary" onClick={() => { track('sign-in', { from }); onSignIn() }}>{t('landing.getStarted')} <ArrowRight size={16} /></button>

  const copySupport = async () => {
    track('support', { how: 'copy' })
    try { await navigator.clipboard.writeText(SUPPORT); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* the address is shown to select */ }
  }

  return (
    <div className="landing-page">
      <nav className="lp-nav" aria-label={t('landing.nav.main')}>
        <div className="lp-wrap lp-nav-row">
          <button type="button" className="lp-logo" aria-label="Parallax" onClick={() => goTo('top')}><Wordmark id="nav" wordClass="lp-word" /><BetaBadge /></button>
          <div className="lp-links">
            <SectionsMenu onGo={id => { track('section', { id, from: 'nav' }); goTo(id) }} />
            {(templates.length > 0 || tab === 'templates') && (
              <button type="button" className={tab === 'templates' ? 'on' : ''} aria-current={tab === 'templates' ? 'page' : undefined} onClick={() => { track('templates', { from: 'nav' }); switchTab('templates') }}>{t('landing.nav.templates')}</button>
            )}
            <a className="lp-wide" href="/plugins" onClick={() => track('plugins', { from: 'nav' })}>{t('landing.nav.plugins')}</a>
            <button type="button" className={tab === 'tutorials' ? 'lp-mid on' : 'lp-mid'} aria-current={tab === 'tutorials' ? 'page' : undefined} onClick={() => { track('tutorials', { from: 'nav' }); switchTab('tutorials') }}>{t('landing.nav.tutorials')}</button>
            <button type="button" className={tab === 'install' ? 'lp-mid on' : 'lp-mid'} aria-current={tab === 'install' ? 'page' : undefined} onClick={() => { track('install', { from: 'nav' }); switchTab('install') }}>{t('landing.nav.install')}</button>
            <button type="button" className={tab === 'docs' ? 'on' : ''} aria-current={tab === 'docs' ? 'page' : undefined} onClick={() => { track('docs', { from: 'nav' }); switchTab('docs') }}>{t('landing.nav.docs')}</button>
            <a className="lp-wide" href="/support" onClick={() => track('support', { how: 'nav' })}>{t('landing.nav.support')}</a>
            <a className="lp-wide lp-icon-link" href={GITHUB} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub" onClick={() => track('github', { from: 'nav' })}><Github size={18} aria-hidden="true" /></a>
            {onToggleTheme && (
              <button type="button" className="lp-theme" aria-label={theme === 'light' ? t('landing.nav.toDark') : t('landing.nav.toLight')}
                title={theme === 'light' ? t('landing.nav.toDark') : t('landing.nav.toLight')}
                onClick={() => { track('theme', { to: theme === 'light' ? 'dark' : 'light' }); onToggleTheme() }}>
                {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
              </button>
            )}
            <LanguagePicker className="lp-lang" from="nav" />
            <button type="button" className="lp-signin" onClick={() => { track('sign-in', { from: 'nav' }); onSignIn() }}>{t('landing.nav.signIn')}</button>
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
                <div className="lp-label">{t('landing.install.label')}</div>
                <h2 id="lp-install">{t('landing.install.title')} <ParallaxWords>{t('landing.install.titleWords')}</ParallaxWords></h2>
                <p>{t('landing.install.intro')}</p>
              </div>
              <InstallSteps />
              <div className="lp-head lp-head-line lp-install-plugin">
                <div className="lp-label">{t('landing.install.pluginLabel')}</div>
                <h2 id="lp-install-plugin">{t('landing.install.pluginTitle')} <ParallaxWords>Claude</ParallaxWords></h2>
                <p><Trans k="landing.install.pluginIntro" components={{ link: <button type="button" className="lp-quiet" onClick={() => { track('section', { id: 'ai', from: 'install' }); goTo('ai') }} /> }} /></p>
              </div>
              <div className="lp-agent lead lp-agent-solo">
                <div className="lp-label">{AGENT_PLUGIN.label}</div>
                <h3>{t('landing.plugin.name')}</h3>
                <p>{t('landing.plugin.note')}</p>
                <CopyCode text={AGENT_PLUGIN.code} label={t('landing.plugin.copyCommands')} />
                <a className="lp-quiet" href={AGENT_PLUGIN.href} target="_blank" rel="noopener noreferrer"
                  onClick={() => track('ai-agents', { from: 'plugin' })}>{t('landing.plugin.link')}</a>
              </div>
            </div>
          </section>
        ) : tab === 'templates' ? (
          <section className="lp-band lp-templates" id="templates" aria-labelledby="lp-templates">
            <div className="lp-wrap">
              <div className="lp-head">
                <h2 id="lp-templates">{t('landing.templates.title')}</h2>
                <p>{t('landing.templates.intro')}</p>
              </div>
              {templates.length === 0 ? (
                <p className="lp-empty">{catalog ? t('landing.templates.none') : t('landing.templates.loading')}</p>
              ) : (<>
                {fieldsOf(templates).length > 1 && (
                  <div className="lp-filters" role="group" aria-label={t('landing.templates.filter')}>
                    {['All', ...fieldsOf(templates)].map(f => (
                      <button key={f} type="button" aria-pressed={templateField === f} onClick={() => { track('template-filter', { field: f }); setTemplateField(f) }}>
                        {f === 'All' ? t('common.all') : fieldName(f, t)}<span>{f === 'All' ? templates.length : templates.filter(e => e.field === f).length}</span>
                      </button>
                    ))}
                  </div>
                )}
                <div className="lp-grid">
                  {templatesShown.map(e => (
                    <a key={e.slug} className="lp-card" href={`/templates/${e.slug}`} aria-label={t('landing.templates.cardLabel', { title: `${e.title}${e.field ? t('landing.templates.cardField', { field: e.fieldLabel }) : ''}${e.theme ? t('landing.templates.cardTheme', { theme: e.theme }) : ''}` })}
                      onClick={() => track('open-template', { template: e.slug, from: 'card' })}>
                      <div className="lp-thumb" style={e.thumbnail ? undefined : { background: placeholderBg(e.background) }}>
                        {e.thumbnail ? <img loading="lazy" alt="" src={e.thumbnail} /> : <strong className="lp-thumb-title">{e.title}</strong>}
                        <span>{e.theme || t('landing.templates.preview')}</span>
                      </div>
                      <div className="lp-card-body">
                        {e.field && <div className="lp-label">{e.fieldLabel}</div>}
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
              <div className="lp-eyebrow">{t('landing.hero.eyebrow')}</div>
              <h1>{heroTitle}<br /><ParallaxWords><RotatingWord />{t('landing.hero.end')}</ParallaxWords></h1>
            </div>
            <div className="lp-stage">
              <div className="lp-frame">
                {narrow && heroExample
                  ? <a className="lp-hero-poster" href={`/examples/${heroExample.slug}`} onClick={() => track('open-example', { example: heroExample.slug, from: 'hero' })}>
                      <img alt={t('landing.hero.posterAlt')} src={heroExample.thumbnail} onError={() => setPosterFailed(true)} />
                      <span className="lp-btn primary">{t('landing.hero.openLive')} <ArrowRight size={16} /></span>
                    </a>
                  : catalog?.hero ? <SlideFrame src={`/examples/${catalog.hero}/deck?lang=${locale}`} title={t('landing.hero.liveDeck')} /> : <div className="lp-slide" />}
              </div>
              {!(narrow && heroExample) && <div className="lp-hint"><i aria-hidden="true" />{t('landing.hero.hint')}</div>}
            </div>
          </header>

          <section className="lp-band lp-light" id="features" aria-labelledby="lp-features">
            <div className="lp-wrap">
              <div className="lp-head lp-head-line">
                <div className="lp-label">{t('landing.features.label')}</div>
                <h2 id="lp-features">{t('landing.features.title')}</h2>
                <p>{t('landing.features.intro')}</p>
              </div>
              <FeatureShowcase feature={feature} onFeature={setFeature} guestEnabled={guestEnabled} />
            </div>
          </section>

          <section className="lp-band lp-light alt" id="examples" aria-labelledby="lp-examples">
            <div className="lp-wrap">
              <div className="lp-head">
                <h2 id="lp-examples" className="lp-label">{t('landing.examples.title')}</h2>
                <p>{t('landing.examples.intro')}</p>
              </div>
              <div className="lp-filters" role="group" aria-label={t('landing.examples.filter')}>
                {['All', ...fieldsOf(examples)].map(f => (
                  <button key={f} type="button" aria-pressed={field === f} onClick={() => { track('filter', { field: f }); setField(f); setExamplePage(0) }}>
                    {f === 'All' ? t('common.all') : fieldName(f, t)}<span>{f === 'All' ? examples.length : examples.filter(e => e.field === f).length}</span>
                  </button>
                ))}
              </div>
              <div className="lp-grid lp-grid-3" ref={exampleGrid}>
                {shown.slice(pageFirst, pageFirst + EXAMPLES_PER_PAGE).map((e, k) => { const i = pageFirst + k; return (
                  <a key={e.slug} href={`/examples/${e.slug}`} className="lp-card" aria-label={t('landing.examples.cardLabel', { title: e.title, field: e.fieldLabel })} onClick={ev => {
                    // A link to the example's page, for new tabs and search engines; a click opens it here
                    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return
                    ev.preventDefault()
                    track('open-example', { example: e.slug, from: 'card' })
                    setViewing(i)
                  }}>
                    <div className="lp-thumb" style={e.thumbnail ? undefined : { background: placeholderBg(e.background) }}>
                      {e.thumbnail ? <img loading="lazy" alt="" src={e.thumbnail} /> : <strong className="lp-thumb-title">{e.title}</strong>}
                      <span>{t('landing.examples.openLive')}</span>
                    </div>
                    <div className="lp-card-body">
                      {e.field && <div className="lp-label">{e.fieldLabel}</div>}
                      <h3>{e.title}</h3>
                      <p>{e.desc}</p>
                      <div className="lp-tags">{e.tags.map(t => <span key={t}>{t}</span>)}</div>
                    </div>
                  </a>
                ) })}
              </div>
              {examplePages > 1 && (
                <nav className="lp-pager" aria-label={t('landing.examples.pages')}>
                  <button type="button" aria-label={t('landing.examples.previous')} disabled={pageAt === 0} onClick={() => turnExamplePage(pageAt - 1)}>‹</button>
                  {Array.from({ length: examplePages }, (_, n) => (
                    <button key={n} type="button" aria-label={t('landing.examples.page', { n: n + 1 })} aria-current={n === pageAt ? 'page' : undefined} onClick={() => { track('example-page', { page: n + 1 }); turnExamplePage(n) }}>{n + 1}</button>
                  ))}
                  <button type="button" aria-label={t('landing.examples.next')} disabled={pageAt === examplePages - 1} onClick={() => turnExamplePage(pageAt + 1)}>›</button>
                </nav>
              )}
            </div>
          </section>

          <section className="lp-band" id="compare" aria-labelledby="lp-compare">
            <div className="lp-wrap">
              <div className="lp-head lp-head-wide">
                <div className="lp-label">{t('landing.compare.label')}</div>
                <h2 id="lp-compare">{t('landing.compare.title')}</h2>
                <p>{t('landing.compare.intro')}</p>
              </div>
              <div className="lp-compare">
                <table>
                  <thead><tr><th scope="col"><span className="lp-label">{t('landing.compare.feature')}</span></th>{compared.map((name, i) => <th scope="col" key={name} className={i === 0 ? 'us' : undefined}>{name}</th>)}</tr></thead>
                  <tbody>{COMPARISON.filter(([id]) => compareAll || COMPARE_FIRST.includes(id)).map(([id, marks]) => { const more = t(`landing.compare.rows.${id}.more`); return (
                    <tr key={id}><th scope="row">{t(`landing.compare.rows.${id}.name`)}</th>{[...marks].map((mark, i) => <td key={i} className={`${mark}${i === 0 ? ' us' : ''}`}><span className="lp-compare-tool">{compared[i]}</span><span className="lp-compare-answer"><CompareAnswer mark={mark} more={Array.isArray(more) ? more[i] : ''} /></span></td>)}</tr>
                  ) })}</tbody>
                </table>
              </div>
              {COMPARISON.length > COMPARE_FIRST.length && (
                <button type="button" className="lp-quiet lp-compare-more" aria-expanded={compareAll} onClick={() => { track('compare-all', { open: !compareAll }); setCompareAll(o => !o) }}>
                  {compareAll ? t('landing.compare.fewer') : t('landing.compare.all', { count: COMPARISON.length })}
                </button>
              )}
              <p className="lp-formats-intro">{t('landing.compare.formatsIntro')}</p>
              <dl className="lp-formats">
                {[[t('landing.compare.imports'), t('landing.compare.importList')], [t('landing.compare.exports'), t('landing.compare.exportList')]].map(([what, list]) => (
                  <div key={what}>
                    <dt className="lp-label">{what}</dt>
                    <dd><ul>{(Array.isArray(list) ? list : []).map(f => <li key={f}>{f}</li>)}</ul></dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className="lp-band lp-light" id="workflow" aria-labelledby="lp-workflow">
            <div className="lp-wrap">
              <div className="lp-head">
                <div className="lp-label">{t('landing.workflow.label')}</div>
                <h2 id="lp-workflow">{t('landing.workflow.title')}</h2>
              </div>
              <WorkflowSteps step={step} onStep={setStep} />
              <p className="lp-workflow-more">
                <button type="button" className="lp-quiet" onClick={() => { track('tutorials', { from: 'workflow' }); switchTab('tutorials') }}>{t('landing.workflow.more')}</button>
              </p>
            </div>
          </section>

          <section className="lp-band lp-agents-band" id="ai" aria-labelledby="lp-ai">
            <div className="lp-wrap">
              <div className="lp-head lp-head-wide">
                <div className="lp-label">{t('landing.ai.label')}</div>
                <h2 id="lp-ai">{t('landing.ai.title')}</h2>
                <p>{t('landing.ai.intro')}</p>
              </div>
              <div className="lp-agents">
                {AGENT_WAYS.map(way => (
                  <div key={way.id} className="lp-agent">
                    <h3>{t(`landing.ai.${way.id}.name`)}</h3>
                    <p>{t(`landing.ai.${way.id}.note`)}</p>
                    <CopyCode text={way.code(window.location.origin)} label={t('landing.ai.copyAddress')} />
                    <a className="lp-quiet" href={way.href} {...(way.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      onClick={() => track('ai-agents', { from: way.id })}>{t(`landing.ai.${way.id}.link`)}</a>
                  </div>
                ))}
              </div>
              <div className="lp-agents-more">
                <div>
                  <div className="lp-label">{t('landing.ai.pluginLabel')}</div>
                  <p>{t('landing.ai.pluginNote')}</p>
                </div>
                <div className="lp-agents-ctas">
                  <button type="button" className="lp-btn ghost" onClick={() => { track('install', { from: 'ai' }); switchTab('install') }}>{t('landing.ai.installPlugin')}</button>
                  <a className="lp-btn primary" href={AGENTS_TUTORIAL} onClick={() => track('ai-agents', { from: 'tutorial' })}>{t('landing.ai.tutorial')} <ArrowRight size={16} /></a>
                </div>
              </div>
            </div>
          </section>

          <section className="lp-band lp-light alt" id="start" aria-labelledby="lp-start">
            <div className="lp-wrap">
              <div className="lp-head">
                <h2 id="lp-start">{t('landing.plans.title')}</h2>
                <p>{t('landing.plans.intro')}</p>
              </div>
              <div className="lp-billing" role="radiogroup" aria-label={t('landing.plans.billing.label')}>
                {['month', 'year'].map(period => (
                  <button key={period} type="button" role="radio" aria-checked={billing === period} onClick={() => setBilling(period)}>
                    {t(period === 'month' ? 'landing.plans.billing.monthly' : 'landing.plans.billing.yearly')}
                  </button>
                ))}
              </div>
              <div className="lp-plans">
                {PLANS.map(plan => { const k = `landing.plans.${plan.id}`, items = t(`${k}.items`), details = t(`${k}.details`), cta = plan.soon ? t('common.comingSoon') : t(`${k}.cta`); return (
                  <div key={plan.id} className={plan.lead ? 'lp-plan lead' : 'lp-plan'}>
                    <h3>{t(`${k}.name`)}</h3>
                    <div className="lp-price-row">
                      <span className="lp-price">{plan.price ? plan.price[billing] : t(`${k}.price`)}</span>
                      {plan.unit && <span className="lp-price-unit">{t(`landing.plans.${plan.unit}`)}</span>}
                    </div>
                    {plan.student && <p className="lp-price-student"><Trans k={`${k}.student`} vars={{ price: plan.student[billing] }} components={{ b: <strong /> }} /></p>}
                    <ul>{(Array.isArray(items) ? items : []).map((text, i) => (
                      <PlanItem key={text} text={text} id={`lp-plan-${plan.id}-${i}`} soon={plan.soonItems?.includes(i)} detail={Array.isArray(details) ? details[i] : null} />
                    ))}</ul>
                    <div className="lp-plan-row">
                      {plan.mail
                        ? <a className="lp-btn ghost" href={`mailto:${SUPPORT}?subject=${encodeURIComponent(t(`${k}.mailSubject`))}`} onClick={() => track('contact', { from: `plan-${plan.id}` })}>{cta}</a>
                        : plan.soon
                        ? <span className="lp-plan-soon">{cta}</span>
                        : <button type="button" className={plan.lead ? 'lp-btn primary' : 'lp-btn ghost'} onClick={() => { track('sign-in', { from: `plan-${plan.id}` }); onSignIn() }}>{cta}</button>}
                      {plan.id === 'free' && guestEnabled && <a className="lp-quiet" href="/try" onClick={() => track('try', { from: 'plans' })}>{t('landing.plans.tryWithout')}</a>}
                    </div>
                  </div>
                ) })}
              </div>
              <div className="lp-selfhost">
                <div>
                  <div className="lp-label">{t('landing.plans.selfHostLabel')}</div>
                  <p>{t('landing.plans.selfHostNote')}</p>
                </div>
                <a className="lp-btn primary" href="#docs/guide/installation" onClick={() => track('self-hosting-guide')}>{t('landing.plans.selfHostGuide')}</a>
              </div>
              <div className="lp-selfhost">
                <div>
                  <div className="lp-label">{t('landing.plans.desktopLabel')}</div>
                  <p>{t('landing.plans.desktopNote')}</p>
                </div>
                <button type="button" className="lp-btn primary" onClick={() => { track('install', { from: 'plans' }); switchTab('install') }}>{t('landing.plans.installApp')}</button>
              </div>
              <div className="lp-faq">
                <a className="lp-quiet" href={PAYING_QUESTIONS} onClick={() => track('support', { how: 'paying-questions' })}>{t('landing.plans.payingQuestions')} <ArrowRight size={14} /></a>
              </div>
            </div>
          </section>

          <section className="lp-band lp-cta" aria-labelledby="lp-cta">
            <div className="lp-wrap lp-cta-row">
              <div className="lp-cta-text">
                <div className="lp-eyebrow">{t('landing.cta.eyebrow')}</div>
                <h2 id="lp-cta">{t('landing.cta.title')} <ParallaxWords>{t('landing.cta.titleWords')}</ParallaxWords></h2>
                <p>{t('landing.cta.intro')}</p>
                <div className="lp-ctas">
                  {tryIt('cta')}
                  {guestEnabled && <button type="button" className="lp-btn ghost" onClick={() => { track('sign-in', { from: 'cta' }); onSignIn() }}>{t('landing.nav.signIn')}</button>}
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
                  <p className="lp-tagline">{t('landing.footer.tagline')}</p>
                  <p>{t('landing.footer.beta')}</p>
                </div>
                {/* The site's pages, those the nav leaves out too */}
                <div><h4>{t('landing.footer.product')}</h4><ul>
                  {templates.length > 0 && <li><button type="button" onClick={() => { track('templates', { from: 'footer' }); switchTab('templates') }}>{t('landing.nav.templates')}</button></li>}
                  <li><a href="/plugins" onClick={() => track('plugins', { from: 'footer' })}>{t('landing.nav.plugins')}</a></li>
                  <li><button type="button" onClick={() => { track('tutorials', { from: 'footer' }); switchTab('tutorials') }}>{t('landing.nav.tutorials')}</button></li>
                  <li><button type="button" onClick={() => { track('install', { from: 'footer' }); switchTab('install') }}>{t('landing.nav.install')}</button></li>
                  <li><button type="button" onClick={() => { track('docs', { from: 'footer' }); switchTab('docs') }}>{t('landing.nav.docs')}</button></li>
                  <li><button type="button" onClick={() => { track('section', { id: 'start', from: 'footer' }); goTo('start') }}>{t('landing.footer.pricing')}</button></li>
                  <li><a href="/support" onClick={() => track('support', { how: 'footer' })}>{t('landing.nav.support')}</a></li>
                </ul></div>
                <div><h4>{t('landing.footer.project')}</h4><ul>
                  <li><a href={GITHUB} target="_blank" rel="noopener noreferrer" onClick={() => track('github', { from: 'footer' })}>GitHub</a></li>
                  <li><a href={`${GITHUB}/blob/main/LICENSE`} target="_blank" rel="noopener noreferrer">{t('landing.footer.license')}</a></li>
                  <li><a href="/privacy">{t('landing.footer.privacy')}</a></li>
                  <li><a href="/security">{t('landing.footer.security')}</a></li>
                </ul></div>
                <div><h4>{t('landing.footer.support')}</h4>
                  <div className="lp-support"><a href={`mailto:${SUPPORT}`} onClick={() => track('support', { how: 'email' })}>{SUPPORT}</a><button type="button" onClick={copySupport}>{copied ? t('common.copied') : t('common.copy')}</button></div>
                </div>
              </div>
              <div className="lp-fine-row">
                <div className="lp-fine">{t('landing.footer.fine')}</div>
                <LanguagePicker className="lp-lang" from="footer" up />
              </div>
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
