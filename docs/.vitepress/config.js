import { readFileSync, existsSync } from 'node:fs'
import { defineConfig } from 'vitepress'

const nav = JSON.parse(readFileSync(new URL('../nav.json', import.meta.url), 'utf8'))
const docsRoot = new URL('../', import.meta.url)
const has = rel => existsSync(new URL(rel, docsRoot))

// The languages with translated pages (docs/<code>/, with labels.json for
// the sidebar's names; scripts/i18n/check.js checks them). A page not
// translated yet is linked in English, from the sidebar and from the
// translated pages' own links (localeLinks below).
// scripts/i18n/sync.js adds a language's folder with its first page. Its nav
// takes three of the sidebar's names from labels.json.
const LANGUAGE_NAMES = {
  ar: 'العربية', de: 'Deutsch', es: 'Español', fr: 'Français', ja: '日本語', ko: '한국어',
  nl: 'Nederlands', pt: 'Português', ru: 'Русский', vi: 'Tiếng Việt', zh: '中文',
}
const LOCALES = Object.entries(LANGUAGE_NAMES)
  .filter(([code]) => has(`${code}/labels.json`))
  .map(([code, label]) => {
    const labels = JSON.parse(readFileSync(new URL(`${code}/labels.json`, docsRoot), 'utf8'))
    return {
      code, label, labels,
      dir: code === 'ar' ? 'rtl' : 'ltr',
      intro: labels['Introduction'] || 'Introduction',
      first: labels['Your first presentation'] || 'Your first presentation',
      shortcuts: labels['Keyboard shortcuts'] || 'Keyboard shortcuts',
    }
  })

// A page's address in a language: its translation, or the English page
const pageIn = (code, link) => (code && has(`${code}/${link}.md`) ? `/${code}/${link}` : `/${link}`)

const sidebarIn = (code, labels = {}) => nav.groups.map(group => ({
  text: labels[group.text] || group.text,
  items: group.items.map(item => ({ text: labels[item.text] || item.text, link: pageIn(code, item.link) })),
}))

// In a translated page, a relative link to a page with no translation in
// that language goes to the English page instead
function localeLinks(md) {
  md.core.ruler.push('locale-fallback-links', state => {
    const rel = state.env?.relativePath || ''
    const code = LOCALES.find(l => rel.startsWith(`${l.code}/`))?.code
    if (!code) return
    const dir = rel.split('/').slice(0, -1).join('/')
    const visit = tokens => tokens.forEach(t => {
      if (t.children) visit(t.children)
      if (t.type !== 'link_open') return
      const href = t.attrGet('href') || ''
      const m = /^(\.{1,2}\/[^#?]*?\.md)(#.*)?$/.exec(href)
      if (!m) return
      const target = new URL(m[1], `file:///${dir}/`).pathname.slice(1)
      if (!has(target)) t.attrSet('href', `/${target.slice(code.length + 1)}${m[2] || ''}`)
    })
    visit(state.tokens)
  })
}

const localeConfig = Object.fromEntries(LOCALES.map(l => {
  const { labels } = l
  return [l.code, {
    label: l.label,
    lang: l.code,
    dir: l.dir,
    link: `/${l.code}/`,
    themeConfig: {
      nav: [
        { text: l.intro, link: pageIn(l.code, 'guide/getting-started') },
        { text: l.first, link: pageIn(l.code, 'tutorials/first-presentation') },
        { text: l.shortcuts, link: pageIn(l.code, 'guide/keyboard-shortcuts') },
        { text: 'GitHub', link: 'https://github.com/jbirky/parallax-presentations' },
      ],
      sidebar: sidebarIn(l.code, labels),
    },
  }]
}))

export default defineConfig({
  title: 'Parallax',
  description: 'A self-hostable WYSIWYG presentation editor powered by reveal.js',
  base: '/parallax-presentations/',
  ignoreDeadLinks: true,
  // Publishing to Zenodo is turned off (ZENODO_ENABLED in server/index.js);
  // its page waits here, out of the site and its search, until it's back
  srcExclude: ['features/zenodo.md', '*/labels.json'],
  markdown: { config: localeLinks },

  locales: {
    root: { label: 'English', lang: 'en' },
    ...localeConfig,
  },

  themeConfig: {
    nav: [
      { text: 'Introduction', link: '/guide/getting-started' },
      { text: 'Your first presentation', link: '/tutorials/first-presentation' },
      { text: 'Keyboard shortcuts', link: '/guide/keyboard-shortcuts' },
      { text: 'GitHub', link: 'https://github.com/jbirky/parallax-presentations' }
    ],

    // The same pages, in the same groups, as the app's Docs tab
    // (docs/nav.json, which the server's /api/docs/sidebar sends)
    sidebar: sidebarIn(null),

    socialLinks: [
      { icon: 'github', link: 'https://github.com/jbirky/parallax-presentations' }
    ],

    footer: {
      message: 'Released under the AGPL-3.0 License. Support: <a href="mailto:support@parallax-presentations.com">support@parallax-presentations.com</a>',
      copyright: 'Copyright © 2024-present Parallax Presentations LLC'
    },

    search: {
      provider: 'local'
    }
  }
})
