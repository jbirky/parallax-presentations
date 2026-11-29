// The docs' page list (docs/nav.json), which the app's Docs tab and the docs
// site's sidebar both read: every page in it exists, every page is in it, and
// links between pages land on a page
const { describe, it } = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const path = require('path')

const DOCS = path.join(__dirname, '..', '..', 'docs')
const nav = JSON.parse(fs.readFileSync(path.join(DOCS, 'nav.json'), 'utf8'))
const exists = link => fs.existsSync(path.join(DOCS, `${link}.md`))
const listed = nav.groups.flatMap(g => g.items.map(i => i.link))
// Pages kept out of the list on purpose: Zenodo, while publishing there is off
const UNLISTED = ['features/zenodo']

const pages = ['guide', 'tutorials', 'features'].flatMap(dir =>
  fs.existsSync(path.join(DOCS, dir)) ? fs.readdirSync(path.join(DOCS, dir)).filter(f => f.endsWith('.md')).map(f => `${dir}/${f.slice(0, -3)}`) : [])

describe('the docs’ page list', () => {
  it('lists pages that exist, once each', () => {
    for (const link of listed) assert.ok(exists(link), `${link}.md is missing`)
    assert.strictEqual(new Set(listed).size, listed.length)
  })

  it('lists every page', () => {
    const missing = pages.filter(p => !listed.includes(p) && !UNLISTED.includes(p))
    assert.deepStrictEqual(missing, [])
  })

  it('sends retired pages to listed ones', () => {
    for (const [from, to] of Object.entries(nav.redirects)) {
      assert.ok(!exists(from), `${from} still exists`)
      assert.ok(listed.includes(to), `${from} goes to ${to}, which isn't listed`)
    }
  })

  it('titles each page as the list names it', () => {
    for (const g of nav.groups) for (const { text, link } of g.items) {
      const h1 = fs.readFileSync(path.join(DOCS, `${link}.md`), 'utf8').match(/^# (.*)$/m)?.[1]
      assert.strictEqual(h1, text, link)
    }
  })

  it('links from page to page only to pages there are', () => {
    const bad = []
    for (const page of [...listed, 'index']) {
      const md = fs.readFileSync(path.join(DOCS, `${page}.md`), 'utf8')
      const dir = path.dirname(page)
      for (const [, href] of md.matchAll(/\]\(((?:\.{1,2}\/|\/)[^)\s#]*)(?:#[^)\s]*)?\)/g)) {
        if (href.startsWith('/parallax-presentations/')) continue
        const to = path.posix.normalize(href.startsWith('/') ? href.slice(1) : path.posix.join(dir, href)).replace(/\.md$/, '')
        if (!exists(to)) bad.push(`${page} → ${href}`)
      }
    }
    assert.deepStrictEqual(bad, [])
  })
})
