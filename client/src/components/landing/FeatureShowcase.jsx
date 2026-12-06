// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The landing page's showcase of what sets Parallax apart: a list of
// features beside one panel at a time, each a claim and something that shows
// it. Live data, citations, figures, code, translations and the AI's slide play
// live decks (the exoplanet example and the showcase decks,
// client/src/examples/decks.js); only the panel showing has its deck.

import { useState } from 'react'
import { track } from '../../utils/analytics'
import SlideFrame from './SlideFrame'
import GitGraph from './GitGraph'
import { useShots } from './Tutorials'
import { useT, Trans, activeLocale, useI18n } from '../../i18n'
import { TRANSLATE_LANGS } from '../../examples/translateWords'

// Their names and short lines: landing.showcase.<key>.name and .short
export const FEATURES = [
  { key: 'code' },
  { key: 'data' },
  { key: 'figures', isNew: true },
  { key: 'collab' },
  { key: 'ai', isNew: true },
  { key: 'live', isNew: true },
  { key: 'git' },
  { key: 'plugins' },
  { key: 'cite' },
  { key: 'translate', isNew: true },
]

const EXOPLANET_QUERY = `select pl_name, pl_orbper, pl_bmasse,
       discoverymethod, disc_year
from   pscomppars
where  pl_orbper is not null
  and  pl_bmasse is not null`

// The figure in the showcase deck (decks.js showcase-figure), as made
const DECAY_SCRIPT = `fig, ax = plt.subplots(figsize=(6, 4))
ax.errorbar(t, v, yerr=err, fmt='o',
            capsize=3, label='measured')
ax.plot(tm, 2 * np.exp(-tm / 3),
        label='model')
ax.set_xlabel('time (s)')
ax.set_ylabel('signal (V)')
ax.legend()
fig.savefig('decay.svg', transparent=True)`

const BIB_ENTRY = `@article{rubin1970,
  author  = {Rubin, Vera C. and
             Ford, W. Kent, Jr.},
  title   = {Rotation of the Andromeda
             Nebula from a Spectroscopic
             Survey of Emission Regions},
  journal = {ApJ},
  year    = {1970},
  volume  = {159},
  pages   = {379}
}`

// The showcase deck's HTML element (decks.js FOURIER_SKETCH), as its panel shows it
export const SKETCH = `<canvas id="c" width="960" height="540"></canvas>
<label>Terms <input id="n" type="range"
  min="1" max="15" value="3"> <b id="k">3</b></label>
<style>
  body { margin: 0; background: #0f1222 }
  canvas { display: block; width: 100%; height: 100% }
  label { position: absolute; left: 4%; bottom: 6%;
    color: #e8e8e4; font: 22px system-ui }
  input { width: 220px; vertical-align: middle }
</style>
<script>
// A square wave from circles: each odd
// harmonic turns on the one before it.
// Drag the slider to add terms.
const ctx = c.getContext('2d'), wave = []
let t = 0
n.oninput = () => (k.textContent = n.value)
function frame() {
  ctx.fillStyle = '#0f1222'
  ctx.fillRect(0, 0, 960, 540)
  let x = 230, y = 250
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'
  for (let i = 0; i < +n.value; i++) {
    const m = 2 * i + 1
    const r = 440 / (m * Math.PI)
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * Math.PI)
    ctx.stroke()
    x += r * Math.cos(m * t)
    y += r * Math.sin(m * t)
  }
  wave.unshift(y)
  if (wave.length > 500) wave.pop()
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(430, y)
  ctx.stroke()
  ctx.strokeStyle = '#7dd3fc'
  ctx.lineWidth = 3
  ctx.beginPath()
  wave.forEach((v, i) => ctx.lineTo(430 + i, v))
  ctx.stroke()
  ctx.lineWidth = 1
  t += 0.02
  requestAnimationFrame(frame)
}
frame()
</script>`

const MANIFEST = `{
  "id": "io.github.you.orbits",
  "name": "Orbits",
  "version": "1.0.0",
  "sandbox": "./sandbox.html",
  "permissions": [],
  "contributes": {
    "elementTypes": [{
      "type": "kepler-orbits",
      "label": "Kepler orbits",
      "defaultData": { "eccentricity": 0.5 }
    }]
  }
}`

// The translations panel's languages, each in its own name
const ENDONYMS = { en: 'English', es: 'Español', fr: 'Français', de: 'Deutsch', ja: '日本語', zh: '中文' }
// The translations panel: the deck, which a row of languages over it switches
// between (the deck page's ?lang=)
function TranslatePanel({ k }) {
  const [lang, setLang] = useState(() => (TRANSLATE_LANGS.includes(activeLocale()) ? activeLocale() : 'en'))
  return (<>
    <h3>{k('title')}</h3>
    <p className="lp-lede">{k('lede')}</p>
    <div className="lp-proof-side lp-translate">
      <div className="lp-langs" role="group" aria-label={k('langsLabel')}>
        {TRANSLATE_LANGS.map(code => (
          <button key={code} type="button" lang={code} aria-pressed={lang === code} onClick={() => { track('feature-lang', { lang: code }); setLang(code) }}>{ENDONYMS[code]}</button>
        ))}
      </div>
      <Deck slug="showcase-translate" query={`?lang=${lang}`} title={k('deckTitle')} caption={k('caption')} />
    </div>
    <Links words={k('links')} links={[['#docs/tutorials/translating']]} />
  </>)
}

// A deck with its code (side) beside it, hidden until asked for: the
// Live data, Interactive embeds and Layered figures panels
function ShowCode({ feature, side, children }) {
  const t = useT()
  const [shown, setShown] = useState(false)
  const id = `lp-code-${feature}`
  return (
    <div className={shown ? 'lp-proof' : 'lp-proof-side lp-translate'}>
      {shown && <div className="lp-proof-side lp-code-side" id={id}>{side}</div>}
      <div className="lp-proof-side">
        <div><button type="button" className="lp-code-toggle" aria-expanded={shown} aria-controls={id} onClick={() => { track('feature-code', { feature, shown: !shown }); setShown(!shown) }}>{t(shown ? 'landing.showcase.hideCode' : 'landing.showcase.showCode')}</button></div>
        {children}
      </div>
    </div>
  )
}

// The repository a push makes: each entry, and whether it sits inside the talk's folder
// query: the deck page's own (the translations panel's ?lang=)
function Deck({ slug, title, caption, query = '' }) {
  return (
    <figure className="lp-proof-deck">
      <div className="lp-frame"><SlideFrame src={`/examples/${slug}/deck${query}`} title={title} /></div>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

function Code({ name, kind, children }) {
  return (
    <div className="lp-code">
      <div className="lp-code-name"><span>{name}</span><span>{kind}</span></div>
      <pre>{children}</pre>
    </div>
  )
}

// A screenshot of the real editor from a tutorial (the Tutorials tab's,
// client/public/tutorials), in the language showing when it was taken in it
function Shot({ slug, name, alt, caption }) {
  const shot = useShots()(slug, name)
  return <Picture src={shot.src} w={shot.meta?.w} h={shot.meta?.h} alt={alt} caption={caption} />
}

// A picture of the editor taken for the landing page alone (capture.py
// landing): client/public/landing/[<lang>/]<name>.webp, in every language
const LANDING_LANGS = ['ar', 'de', 'es', 'fr', 'ja', 'ko', 'nl', 'pt', 'ru', 'zh']
function LandingShot({ name, w, h, alt, caption }) {
  const { locale: lang } = useI18n()
  const src = LANDING_LANGS.includes(lang) ? `/landing/${lang}/${name}.webp` : `/landing/${name}.webp`
  return <Picture src={src} w={w} h={h} alt={alt} caption={caption} />
}

function Picture({ src, w, h, alt, caption }) {
  return (
    <figure className="lp-proof-deck lp-proof-shot">
      <img src={src} width={w} height={h} alt={alt} loading="lazy" decoding="async" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

// rows: [term, words] from the catalog; live: the places of rows that are live
// bright: the terms in the text's own color rather than faint
function Facts({ rows, live = [], bright = false }) {
  return <dl className={`lp-facts-list${bright ? ' bright' : ''}`}>{(Array.isArray(rows) ? rows : []).map(([k, v], i) => <div key={k}><dt>{k}</dt><dd className={live.includes(i) ? 'live' : undefined}>{v}</dd></div>)}</dl>
}

// links: [href, quiet] by place; words: their text, from the catalog
function Links({ links, words }) {
  return (
    <div className="lp-panel-links">
      {links.map(([href, quiet], i) => [words?.[i] ?? href, href, quiet]).map(([text, href, quiet]) => quiet
        ? <span key={text}>{text}</span>
        : <a key={text} href={href} onClick={() => track('feature-link', { href })}>{text} →</a>)}
    </div>
  )
}

function Panel({ feature, guestEnabled }) {
  const t = useT()
  const k = key => t(`landing.showcase.${feature}.${key}`)
  const code = { code: <code /> }
  switch (feature) {
    case 'data': return (<>
      <h3>{k('title')}</h3>
      <p className="lp-lede">{k('lede')}</p>
      <ShowCode feature="data" side={<><Code name={k('codeName')} kind="TAP">{EXOPLANET_QUERY}</Code><Facts rows={k('facts')} live={[2]} /></>}>
        <Deck slug="exoplanets" title={k('deckTitle')} caption={k('caption')} />
      </ShowCode>
      <Links words={k('links')} links={[['#docs/tutorials/live-datasets'], ['/examples/exoplanets']]} />
    </>)
    case 'cite': return (<>
      <h3>{k('title')}</h3>
      <p className="lp-lede">{k('lede')}</p>
      <div className="lp-proof">
        <div className="lp-proof-side"><Code name="references.bib" kind={k('codeKind')}>{BIB_ENTRY}</Code></div>
        <Deck slug="showcase-cite" title={k('deckTitle')} caption={k('caption')} />
      </div>
      <Links words={k('links')} links={[['#docs/tutorials/citations'], ...(guestEnabled ? [['/try?example=showcase-cite']] : [])]} />
    </>)
    case 'figures': return (<>
      <h3>{k('title')}</h3>
      <p className="lp-lede">{k('lede')}</p>
      <ShowCode feature="figures" side={<><Code name="decay.py" kind="matplotlib">{DECAY_SCRIPT}</Code><Facts rows={k('facts')} /></>}>
        <Deck slug="showcase-figure" title={k('deckTitle')} caption={k('caption')} />
      </ShowCode>
      <Links words={k('links')} links={[['#docs/tutorials/graphs'], ...(guestEnabled ? [['/try?example=showcase-figure']] : [])]} />
    </>)
    case 'code': return (<>
      <h3>{k('title')}</h3>
      <p className="lp-lede"><Trans k="landing.showcase.code.lede" components={code} /></p>
      <ShowCode feature="code" side={<Code name={k('codeName')} kind="HTML · JavaScript">{SKETCH}</Code>}>
        <Deck slug="showcase-code" title={k('deckTitle')} caption={k('caption')} />
      </ShowCode>
      <Links words={k('links')} links={[['#docs/tutorials/html-embeds'], ...(guestEnabled ? [['/try?example=showcase-code']] : [])]} />
    </>)
    case 'plugins': return (<>
      <h3>{k('title')}</h3>
      <p className="lp-lede">{k('lede')}</p>
      <div className="lp-proof">
        <div className="lp-proof-side"><Code name="parallax-plugin.json" kind={k('codeKind')}>{MANIFEST}</Code></div>
        <div className="lp-proof-side">
          <div className="lp-plugin">
            <div aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3" /><ellipse cx="12" cy="12" rx="10" ry="4.5" /></svg></div>
            <div><h4>{k('exoName')}</h4><p>{k('exoNote')}</p><small>jbirky/parallax-exoplanets · v1.0.0</small></div>
          </div>
          <div className="lp-plugin">
            <div aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3v7" /><circle cx="12" cy="15" r="4" /><path d="M5 3h14" /></svg></div>
            <div><h4>{k('templateName')}</h4><p><Trans k="landing.showcase.plugins.templateNote" components={code} /></p><small>jbirky/parallax-plugin-template · {k('templateRepo')}</small></div>
          </div>
          <Facts rows={k('facts')} />
        </div>
      </div>
      <Links words={k('links')} links={[['/plugins'], ['#docs/tutorials/writing-plugins']]} />
    </>)
    case 'git': return (<>
      <h3>{k('title')}</h3>
      <p className="lp-lede"><Trans k="landing.showcase.git.lede" components={code} /></p>
      <div className="lp-proof git">
        <GitGraph words={{ label: k('graph.label'), branch: k('graph.branch'), commits: k('graph.commits') }} />
        <div className="lp-proof-side">
          <Facts rows={k('facts')} />
        </div>
      </div>
      <Links words={k('links')} links={[['#docs/tutorials/export-sharing']]} />
    </>)
    case 'collab': return (<>
      <h3>{k('title')}</h3>
      <p className="lp-lede">{k('lede')}</p>
      <div className="lp-proof">
        <div className="lp-proof-side"><Facts rows={k('facts')} bright /></div>
        <LandingShot name="collab" w={1190} h={770} alt={k('shotAlt')} caption={k('caption')} />
      </div>
      <Links words={k('links')} links={[['#docs/tutorials/editing-with-others'], ['#tutorials/collaborators']]} />
    </>)
    case 'live': return (<>
      <h3>{k('title')}</h3>
      <p className="lp-lede">{k('lede')}</p>
      <div className="lp-proof">
        <div className="lp-proof-side">
          <Shot slug="live-polls" name="phones" alt={k('phonesAlt')} />
          <Facts rows={k('facts')} />
        </div>
        <Shot slug="live-polls" name="votes" alt={k('shotAlt')} caption={k('caption')} />
      </div>
      <Links words={k('links')} links={[['#docs/tutorials/live-polls'], ['#tutorials/live-polls']]} />
    </>)
    case 'translate': return <TranslatePanel k={k} />
    case 'ai': return (<>
      <h3>{k('title')}</h3>
      <p className="lp-lede">{k('lede')}</p>
      <div className="lp-proof">
        <div className="lp-chat" aria-label={k('chatLabel')}>
          <div className="you">{k('you1')}</div>
          <div className="bot">{k('bot1')}<small>add_slide · get_element_guide · add_element · render_slide</small></div>
          <div className="you">{k('you2')}</div>
        </div>
        <figure className="lp-mock-editor">
          <div className="lp-mock-top"><span>{k('editorBar')}</span><span className="lp-avatars"><i className="me">JB</i><i className="ai" title={k('aiName')}>AI</i></span></div>
          <div className="lp-mock-canvas">
            <div className="lp-mock-slide">
              <SlideFrame src="/examples/showcase-ai/deck" title={k('deckTitle')} />
              <div className="lp-mock-held"><span>{k('aiName')}</span></div>
            </div>
          </div>
          <figcaption>{k('caption')}</figcaption>
        </figure>
      </div>
      <Links words={k('links')} links={[['#docs/tutorials/ai-collaborators'], ['#docs/tutorials/ai-agents'], [null, true]]} />
    </>)
    default: return null
  }
}

export default function FeatureShowcase({ feature, onFeature, guestEnabled }) {
  const t = useT()
  const keyNav = (e, i) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    let to = null
    if (step) to = (i + step + FEATURES.length) % FEATURES.length
    if (e.key === 'Home') to = 0
    if (e.key === 'End') to = FEATURES.length - 1
    if (to === null) return
    e.preventDefault()
    onFeature(FEATURES[to].key)
    e.currentTarget.parentElement.children[to]?.focus()
  }
  const current = FEATURES.find(f => f.key === feature) || FEATURES[0]
  return (
    <div className="lp-show">
      <div className="lp-show-tabs" role="tablist" aria-label={t('landing.showcase.tabs')} aria-orientation="vertical">
        {FEATURES.map((f, i) => (
          <button key={f.key} type="button" role="tab" id={`lp-tab-${f.key}`} aria-controls="lp-feature-panel" aria-selected={f.key === current.key}
            tabIndex={f.key === current.key ? 0 : -1} onKeyDown={e => keyNav(e, i)}
            onClick={() => { track('feature', { feature: f.key }); onFeature(f.key) }}>
            <b>{t(`landing.showcase.${f.key}.name`)}{f.isNew && <span className="lp-new">{t('landing.showcase.new')}</span>}</b>
            <small>{t(`landing.showcase.${f.key}.short`)}</small>
          </button>
        ))}
      </div>
      <article className="lp-feature" role="tabpanel" id="lp-feature-panel" aria-labelledby={`lp-tab-${current.key}`} key={current.key}>
        <div className="lp-label">{t(`landing.showcase.${current.key}.name`)}</div>
        <Panel feature={current.key} guestEnabled={guestEnabled} />
      </article>
    </div>
  )
}
