import { readFileSync } from 'node:fs'
import { defineConfig } from 'vitepress'

const nav = JSON.parse(readFileSync(new URL('../nav.json', import.meta.url), 'utf8'))

export default defineConfig({
  title: 'Parallax',
  description: 'A self-hostable WYSIWYG presentation editor powered by reveal.js',
  base: '/parallax-presentations/',
  ignoreDeadLinks: true,
  // Publishing to Zenodo is turned off (ZENODO_ENABLED in server/index.js);
  // its page waits here, out of the site and its search, until it's back
  srcExclude: ['features/zenodo.md'],

  themeConfig: {
    nav: [
      { text: 'Introduction', link: '/guide/getting-started' },
      { text: 'Your first presentation', link: '/tutorials/first-presentation' },
      { text: 'Keyboard shortcuts', link: '/guide/keyboard-shortcuts' },
      { text: 'GitHub', link: 'https://github.com/jbirky/parallax-presentations' }
    ],

    // The same pages, in the same groups, as the app's Docs tab
    // (docs/nav.json, which the server's /api/docs/sidebar sends)
    sidebar: nav.groups.map(group => ({
      text: group.text,
      items: group.items.map(item => ({ text: item.text, link: `/${item.link}` }))
    })),

    socialLinks: [
      { icon: 'github', link: 'https://github.com/jbirky/parallax-presentations' }
    ],

    footer: {
      message: 'Released under the AGPL-3.0 License. Support: <a href="mailto:support@parallax-presentations.com">support@parallax-presentations.com</a>',
      copyright: 'Copyright © 2024-present Jess Birky'
    },

    search: {
      provider: 'local'
    }
  }
})
