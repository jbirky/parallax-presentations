// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { pseudo, PSEUDO, I18nProvider, Trans, useT, useI18n, useAccountLocale, flatten, matchLocale, resolveLocale, translate, loadCatalog, LANGUAGES, STORAGE_KEY, landingPathLocale, isLandingPath, landingPath, dirOf } from './index'
import LanguagePicker from '../components/LanguagePicker'
const folder = code => Object.fromEntries(Object.entries(import.meta.glob('./locales/*/*.json', { eager: true, import: 'default' }))
  .filter(([p]) => p.startsWith(`./locales/${code}/`)).map(([p, v]) => [p.split('/').pop().slice(0, -5), v]))
const en = folder('en')
const es = folder('es')
const zh = folder('zh')

vi.mock('../utils/analytics', () => ({ track: vi.fn() }))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let el, root
const mount = async ui => { await act(async () => root.render(ui)) }
beforeEach(() => { el = document.createElement('div'); document.body.appendChild(el); root = createRoot(el); localStorage.clear() })
afterEach(() => { act(() => root.unmount()); el.remove() })

describe('the catalogs', () => {
  const keys = c => Object.keys(flatten(c)).sort()
  it('has every key of English in each language, with the same placeholders and tags', () => {
    const base = flatten(en)
    for (const cat of [es, zh]) {
      const flat = flatten(cat)
      expect(keys(cat)).toEqual(keys(en))
      for (const [k, v] of Object.entries(base)) {
        if (typeof v !== 'string') { expect(Array.isArray(flat[k]), k).toBe(Array.isArray(v)); continue }
        const marks = s => [...s.matchAll(/\{\w+\}|<\/?\w+>/g)].map(m => m[0]).sort()
        expect(marks(flat[k]), k).toEqual(marks(v))
      }
    }
  })

  it('marks a drafted language beta until its review list is empty', () => {
    for (const [code, cat] of [['es', es], ['zh', zh]]) {
      const beta = !!LANGUAGES.find(l => l.code === code).beta
      expect(beta, code).toBe(Object.values(cat).some(f => Array.isArray(f._review) && f._review.length > 0))
    }
  })
})

describe('choosing the language', () => {
  it('matches tags by their base language', () => {
    expect(matchLocale('es-MX')).toBe('es')
    expect(matchLocale('zh-Hans-CN')).toBe('zh')
    expect(matchLocale('sv')).toBeNull()
    expect(matchLocale(undefined)).toBeNull()
  })

  it('takes the address first, then the saved choice, then the browser, then English', () => {
    expect(resolveLocale({ search: '?lang=zh', stored: 'es', languages: ['en'] })).toEqual({ locale: 'zh', fromUrl: true })
    expect(resolveLocale({ search: '?lang=xx', stored: 'es', languages: ['zh'] })).toEqual({ locale: 'es', fromUrl: false })
    expect(resolveLocale({ search: '', stored: null, languages: ['sv-SE', 'es-AR'] })).toEqual({ locale: 'es', fromUrl: false })
    expect(resolveLocale({ search: '', stored: null, languages: ['sv'] })).toEqual({ locale: 'en', fromUrl: false })
  })
})

describe('translate', () => {
  it('fills placeholders, keeps lists, and falls back to English and then the key', async () => {
    await loadCatalog('es')
    expect(translate('en', 'landing.compare.all', { count: 11 })).toBe('Compare all 11 features')
    expect(translate('es', 'landing.nav.docs')).toBe(flatten(es)['landing.nav.docs'])
    expect(translate('es', 'no.such.key')).toBe('no.such.key')
    expect(translate('en', 'landing.hero.words')).toEqual(en.landing.hero.words)
    expect(translate('en', 'landing.plans.free.items.3')).toBe('1 collaborator per deck')
  })
})

function Words() {
  const t = useT()
  return <p>{t('landing.nav.docs')} · <Trans k="landing.install.pluginIntro" components={{ link: <a href="#ai" /> }} /></p>
}

describe('the provider', () => {
  it('is English outside a provider', async () => {
    await mount(<Words />)
    expect(el.textContent).toBe('Docs · The Parallax plugin gives Claude the tools to build and check your slides. Other AI apps connect another way: see AI agents.')
    expect(el.querySelector('a').textContent).toBe('AI agents')
  })

  it('switches language from the picker, remembers it, and sets the page’s lang', async () => {
    await mount(<I18nProvider initial="en"><LanguagePicker /><Words /></I18nProvider>)
    const button = el.querySelector('.lang-picker > button')
    expect(button.getAttribute('aria-label')).toBe('Language: English')
    await act(async () => button.click())
    const items = [...el.querySelectorAll('[role="menuitemradio"]')]
    expect(items.map(b => b.firstChild.textContent)).toEqual(LANGUAGES.map(l => l.name))
    // In the order of the languages' English names
    expect(LANGUAGES.map(l => l.code)).toEqual(['ar', 'zh', 'nl', 'en', 'fr', 'de', 'ja', 'ko', 'pt', 'ru', 'es'])
    const at = code => items[LANGUAGES.findIndex(l => l.code === code)]
    expect(at('en').getAttribute('aria-checked')).toBe('true')
    await act(async () => at('es').click())
    await act(async () => {})
    expect(localStorage.getItem(STORAGE_KEY)).toBe('es')
    expect(document.documentElement.lang).toBe('es')
    expect(el.querySelector('p').textContent.startsWith(flatten(es)['landing.nav.docs'])).toBe(true)
    expect(el.querySelector('[role="menu"]')).toBeNull()
  })

  it('takes the account’s saved language, and saves the showing one for an account that has none', async () => {
    const save = vi.fn(() => Promise.resolve())
    function Account({ me }) { useAccountLocale(me, save); const { locale } = useI18n(); return <b>{locale}</b> }
    await mount(<I18nProvider initial="en"><Account me={{ id: 'u1', locale: 'zh' }} /></I18nProvider>)
    await act(async () => {})
    expect(el.textContent).toBe('zh')
    expect(save).not.toHaveBeenCalled()
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    await mount(<I18nProvider key="b" initial="es"><Account me={{ id: 'u2', locale: null }} /></I18nProvider>)
    await act(async () => {})
    expect(save).toHaveBeenCalledWith('es')
  })
})

describe('the pseudo-language', () => {
  it('accents and pads English, keeping placeholders and tags, and is never listed', async () => {
    expect(pseudo('Save {name} <b>now</b>')).toBe('[Šàvé {name} <b>ñöŵ</b> ····]')
    expect(pseudo('OK')).toBe('[ÖK]')
    expect(matchLocale('en-XA')).toBe(PSEUDO)
    expect(LANGUAGES.some(l => l.code === PSEUDO)).toBe(false)
    const cat = await loadCatalog(PSEUDO)
    expect(cat['common.cancel']).toMatch(/^\[Çàñçéļ ·+\]$/)
  })
})

describe('the landing page in each language', () => {
  it('lives at /<code>/, English at /', () => {
    expect(landingPathLocale('/es/')).toBe('es')
    expect(landingPathLocale('/zh')).toBe('zh')
    expect(landingPathLocale('/en/')).toBe(null)
    expect(landingPathLocale('/xx/')).toBe(null)
    expect(landingPathLocale('/dashboard')).toBe(null)
    expect(isLandingPath('/')).toBe(true)
    expect(isLandingPath('/ar/')).toBe(true)
    expect(isLandingPath('/try')).toBe(false)
    expect(landingPath('en')).toBe('/')
    expect(landingPath('ja')).toBe('/ja/')
  })

  it('takes the language from the address before ?lang=, the one saved and the browser’s', () => {
    expect(resolveLocale({ path: '/de/', search: '?lang=fr', stored: 'es', languages: ['ja'] })).toEqual({ locale: 'de', fromUrl: true })
    expect(resolveLocale({ path: '/', search: '', stored: 'es', languages: ['ja'] })).toEqual({ locale: 'es', fromUrl: false })
  })

  it('moves a pick on the landing page to that language’s address, keeping the rest of it', () => {
    window.history.replaceState(null, '', '/?lang=es#tutorials')
    const root = document.createElement('div')
    let pick
    function Grab() { pick = useI18n().setLocale; return null }
    act(() => createRoot(root).render(<I18nProvider initial="en"><Grab /></I18nProvider>))
    act(() => pick('fr'))
    expect(window.location.pathname + window.location.search + window.location.hash).toBe('/fr/#tutorials')
    act(() => pick('en'))
    expect(window.location.pathname).toBe('/')
    window.history.replaceState(null, '', '/dashboard')
    act(() => pick('de'))
    expect(window.location.pathname).toBe('/dashboard')
    window.history.replaceState(null, '', '/')
  })

  it('writes Arabic right to left', () => {
    expect(dirOf('ar')).toBe('rtl')
    expect(dirOf('en')).toBe('ltr')
    expect(dirOf('xx')).toBe('ltr')
  })
})
