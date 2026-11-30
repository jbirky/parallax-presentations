// Searching the docs (services/docs-search.js): sections of the listed pages,
// matched by every word typed
const { describe, it } = require('node:test')
const assert = require('node:assert')
const path = require('path')
const { buildIndex, searchDocs, sections } = require('../services/docs-search')

const index = buildIndex(path.join(__dirname, '..', '..', 'docs'))

describe('the docs search', () => {
  it('cuts a page into sections at its headings, leaving out code', () => {
    const md = '# Title\n\nIntro text.\n\n## First\n\nSome *bold* [link](./x.md).\n\n```js\n## not a heading\n```\n\n### Second\n\nMore.'
    assert.deepStrictEqual(sections(md), [
      { heading: null, text: 'Intro text.' },
      { heading: 'First', text: 'Some bold link.' },
      { heading: 'Second', text: 'More.' },
    ])
  })

  it('finds a page by its title first', () => {
    const [first] = searchDocs(index, 'keyboard shortcuts')
    assert.strictEqual(first.link, 'guide/keyboard-shortcuts')
  })

  it('finds a section by words in it, every one of them', () => {
    const results = searchDocs(index, 'footer page numbers')
    assert.ok(results.some(r => r.link === 'tutorials/themes' && /footer/i.test(r.heading)))
    assert.deepStrictEqual(searchDocs(index, 'footer zzzznothing'), [])
  })

  it('gives a snippet around what matched, and no more than two sections a page', () => {
    const results = searchDocs(index, 'zotero')
    assert.ok(results.length > 0)
    assert.ok(results.every(r => r.snippet.toLowerCase().includes('zotero')))
    const perPage = {}
    for (const r of results) perPage[r.link] = (perPage[r.link] || 0) + 1
    assert.ok(Object.values(perPage).every(n => n <= 2))
  })

  it('finds nothing for nothing', () => {
    assert.deepStrictEqual(searchDocs(index, '   '), [])
    assert.deepStrictEqual(searchDocs(index, undefined), [])
  })
})
