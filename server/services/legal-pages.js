// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The site's legal and help pages, written in Markdown in server/content and
// drawn in the shell the site's own pages share (site-pages.js): /privacy, the
// privacy policy of the hosted service, /security, how it protects data, and
// /support, where to find help. Cloud only, since a self-hosted copy isn't
// ours to make promises for (server/index.js). Each page is read and drawn
// once, when it's first asked for. /support comes in the reader's language
// (server/content/support.<lang>.md, its title in server/i18n's site.support);
// the privacy policy is in English only.

const fs = require('fs')
const path = require('path')
const { sitePage, pageMeta, landingTabs, SIGN_IN } = require('./site-pages')
const { serverT } = require('../i18n')

// A page whose file isn't written yet (optional) answers 404 until it is:
// the terms of service, for now (services/agreements.js asks people to agree
// to it once it has a version)
const PAGES = {
  terms: {
    file: 'terms.md',
    title: 'Terms of service',
    description: 'The terms for using Parallax, the hosted service at parallax-presentations.com.',
    optional: true,
  },
  privacy: {
    file: 'privacy.md',
    title: 'Privacy policy',
    description: 'What Parallax collects, why, who else handles it, and what you can do about it.',
  },
  support: {
    file: 'support.md',
    title: 'Help and support',
    description: 'Find answers in the Parallax docs, report a problem, or email support.',
    translated: true,
  },
  security: {
    file: 'security.md',
    title: 'Security',
    description: 'Where Parallax keeps your presentations, what is encrypted, and how to report a vulnerability.',
  },
}

const STYLES = `
  .legal { max-width: 720px; padding-block: 48px 64px; font-size: 16px; }
  .legal h1 { margin: 0 0 6px; font: 800 clamp(30px, 5vw, 44px)/1.1 var(--display); letter-spacing: -0.03em; }
  .legal h1 + p em { color: var(--faint); font-style: normal; font-size: 14.5px; }
  .legal h2 { margin: 2.2em 0 0.5em; font: 700 22px/1.25 var(--display); letter-spacing: -0.02em; }
  .legal h3 { margin: 1.6em 0 0.4em; font-size: 17px; letter-spacing: -0.01em; }
  .legal p, .legal ul, .legal table { margin: 0 0 1em; }
  .legal li { margin: 0 0 0.35em; }
  .legal a { color: var(--soft); }
  .legal table { width: 100%; border-collapse: collapse; font-size: 14.5px; display: block; overflow-x: auto; }
  .legal th, .legal td { text-align: left; vertical-align: top; padding: 8px 12px 8px 0; border-bottom: 1px solid var(--line); }
  .legal th { font-weight: 600; border-bottom: 2px solid var(--text); }
  /* Below the sticky header, when a link lands on one */
  .legal [id] { scroll-margin-top: 84px; }
  .legal details { border-top: 1px solid var(--line); }
  .legal details:last-of-type { border-bottom: 1px solid var(--line); margin-bottom: 1em; }
  .legal summary { padding: 12px 0; cursor: pointer; font-weight: 600; }
  .legal details p { margin: 0 0 14px; color: var(--muted); }
`

const drawn = new Map()

// A page's file in `lang`, or in English
function fileOf(name, lang) {
  const dir = path.join(__dirname, '..', 'content')
  const own = PAGES[name].translated && lang !== 'en' && /^[a-z]{2}$/.test(lang) ? path.join(dir, PAGES[name].file.replace(/\.md$/, `.${lang}.md`)) : null
  return own && fs.existsSync(own) ? { file: own, lang } : { file: path.join(dir, PAGES[name].file), lang: 'en' }
}

// A page's HTML, from its Markdown: ours, so not sanitized
async function bodyOf(name, lang = 'en') {
  const key = `${name}|${lang}`
  if (drawn.has(key)) return drawn.get(key)
  const { Marked } = await import('marked')
  const markdown = fs.readFileSync(fileOf(name, lang).file, 'utf8')
  const html = new Marked({ gfm: true })
    .parse(markdown)
    // Addresses in the text become links
    .replace(/(^|[\s(>])([\w.+-]+@parallax-presentations\.com)(?![^<]*<\/a>)/g, '$1<a href="mailto:$2">$2</a>')
  drawn.set(key, html)
  return html
}

// The whole page for /<name>, or null for a page there isn't
// (`lang`, the reader's language, for a page that's translated into it)
async function legalPage(name, { origin, analytics, index, lang = 'en' }) {
  const page = PAGES[name]
  if (!page) return null
  if (page.optional && !fs.existsSync(fileOf(name, 'en').file)) return null
  lang = fileOf(name, lang).lang
  const title = lang === 'en' ? `${page.title} · Parallax` : serverT(lang, `site.${name}.title`)
  const description = lang === 'en' ? page.description : serverT(lang, `site.${name}.description`)
  return sitePage({
    meta: pageMeta({ origin, path: `/${name}`, title, description, index }),
    analytics, lang,
    nav: landingTabs(`/${name}`),
    end: [SIGN_IN[0], serverT(lang, 'site.chrome.signIn')],
    styles: STYLES,
    main: `<article class="legal">${await bodyOf(name, lang)}</article>`,
  })
}

// /.well-known/security.txt (RFC 9116): where to report a vulnerability. It
// expires 180 days after it's asked for, so it never goes stale, and points
// at the security page for the rest
function securityTxt({ origin, now = new Date() }) {
  const expires = new Date(now.getTime() + 180 * 864e5)
  expires.setUTCHours(0, 0, 0, 0)
  return [
    'Contact: mailto:support@parallax-presentations.com',
    `Expires: ${expires.toISOString().replace('.000Z', 'Z')}`,
    `Policy: ${origin}/security`,
    'Preferred-Languages: en',
    `Canonical: ${origin}/.well-known/security.txt`,
    '',
  ].join('\n')
}

// The pages that come in every language, by file (scripts/i18n/sync.js
// translates them)
const TRANSLATED_FILES = Object.values(PAGES).filter(p => p.translated).map(p => p.file)

module.exports = { legalPage, securityTxt, LEGAL_PAGES: Object.keys(PAGES), TRANSLATED_FILES }
