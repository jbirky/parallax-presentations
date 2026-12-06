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
import { useT, Trans, activeLocale } from '../../i18n'
import { TRANSLATE_LANGS } from '../../examples/translateWords'

// Their names and short lines: landing.showcase.<key>.name and .short
export const FEATURES = [
  { key: 'code' },
  { key: 'data' },
  { key: 'figures', isNew: true },
  { key: 'ai', isNew: true },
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
fig.savefig('decay.svg')  # or .pdf`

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

// The showcase deck's script (decks.js DIFFUSION_SKETCH), as its panel shows it
export const SKETCH = `// 3000 random walkers from one point: where
// they are after 50, 400 and 2000 steps
const ctx = c.getContext('2d'), N = 3000
const x = new Float32Array(N)
const y = new Float32Array(N)
const snaps = {
  50: '#7dd3fc', 400: '#a78bfa',
  2000: '#fb923c',
}
for (let t = 1; t <= 2000; t++) {
  for (let i = 0; i < N; i++) {
    x[i] += Math.random() - 0.5
    y[i] += Math.random() - 0.5
  }
  if (!snaps[t]) continue
  ctx.fillStyle = ctx.strokeStyle = snaps[t]
  for (let i = 0; i < N; i++) {
    ctx.fillRect(480 + 9 * x[i],
      290 + 9 * y[i], 2, 2)
  }
  const r = 9 * Math.sqrt(t / 6)
  ctx.beginPath()
  ctx.arc(480, 290, r, 0, 2 * Math.PI)
  ctx.stroke()
}`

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
// A few rows of the editor's review table for Spanish: the source, its
// translation, and the status (landing.showcase.translate.status)
const REVIEW_ROWS = [
  ['Why is the night sky dark?', '¿Por qué es oscuro el cielo de noche?', 'current'],
  ['But the universe has an age: light from…', 'Pero el universo tiene una edad: la luz de…', 'draft'],
  ['And it expands, stretching distant light…', 'Y se expande, lo que estira la luz lejana…', 'stale'],
]

// The translations panel: the review table beside the deck, which a row of
// languages over it switches between (the deck page's ?lang=)
function TranslatePanel({ k, t }) {
  const [lang, setLang] = useState(() => (TRANSLATE_LANGS.includes(activeLocale()) ? activeLocale() : 'en'))
  return (<>
    <h3>{k('title')}</h3>
    <p className="lp-lede">{k('lede')}</p>
    <div className="lp-proof">
      <div className="lp-proof-side">
        <div className="lp-review" aria-label={k('reviewLabel')}>
          <div className="lp-review-head"><span>{k('reviewTitle')}</span><span dir="ltr">English → Español</span></div>
          <ul>{REVIEW_ROWS.map(([from, to, status]) => (
            <li key={status}><span lang="en" dir="ltr">{from}</span><span lang="es" dir="ltr">{to}</span><b className={status}>{t(`landing.showcase.translate.status.${status}`)}</b></li>
          ))}</ul>
        </div>
        <Facts rows={k('facts')} />
      </div>
      <div className="lp-proof-side">
        <div className="lp-langs" role="group" aria-label={k('langsLabel')}>
          {TRANSLATE_LANGS.map(code => (
            <button key={code} type="button" lang={code} aria-pressed={lang === code} onClick={() => { track('feature-lang', { lang: code }); setLang(code) }}>{ENDONYMS[code]}</button>
          ))}
        </div>
        <Deck slug="showcase-translate" query={`?lang=${lang}`} title={k('deckTitle')} caption={k('caption')} />
      </div>
    </div>
    <Links words={k('links')} links={[['#docs/tutorials/translating']]} />
  </>)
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

// rows: [term, words] from the catalog; live: the places of rows that are live
function Facts({ rows, live = [] }) {
  return <dl className="lp-facts-list">{(Array.isArray(rows) ? rows : []).map(([k, v], i) => <div key={k}><dt>{k}</dt><dd className={live.includes(i) ? 'live' : undefined}>{v}</dd></div>)}</dl>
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
      <div className="lp-proof">
        <div className="lp-proof-side">
          <Code name={k('codeName')} kind="TAP">{EXOPLANET_QUERY}</Code>
          <Facts rows={k('facts')} live={[2]} />
        </div>
        <Deck slug="exoplanets" title={k('deckTitle')} caption={k('caption')} />
      </div>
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
      <div className="lp-proof">
        <div className="lp-proof-side">
          <Code name="decay.py" kind="matplotlib">{DECAY_SCRIPT}</Code>
          <Facts rows={k('facts')} />
        </div>
        <Deck slug="showcase-figure" title={k('deckTitle')} caption={k('caption')} />
      </div>
      <Links words={k('links')} links={[['#docs/tutorials/graphs'], ...(guestEnabled ? [['/try?example=showcase-figure']] : [])]} />
    </>)
    case 'code': return (<>
      <h3>{k('title')}</h3>
      <p className="lp-lede"><Trans k="landing.showcase.code.lede" components={code} /></p>
      <div className="lp-proof">
        <div className="lp-proof-side"><Code name={k('codeName')} kind="JavaScript">{SKETCH}</Code></div>
        <Deck slug="showcase-code" title={k('deckTitle')} caption={k('caption')} />
      </div>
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
    case 'translate': return <TranslatePanel k={k} t={t} />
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
