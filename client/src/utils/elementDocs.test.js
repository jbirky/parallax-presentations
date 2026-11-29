// What the toolbar calls each kind of element, and the docs it leads to
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ELEMENT_DOCS, elementInfo, selectionInfo } from './elementDocs'
import { docsSlug } from '../components/DocsPage'

const here = path.dirname(fileURLToPath(import.meta.url))
const DOCS = path.resolve(here, '../../../docs')

describe('the docs for each kind of element', () => {
  it('has a row for every type the deck generator draws', () => {
    const source = fs.readFileSync(path.join(here, 'generateHTML.js'), 'utf8')
    const drawn = new Set([...source.matchAll(/el\.type === '([a-z0-9]+)'/g)].map(m => m[1]))
    expect(drawn.size).toBeGreaterThan(25)
    expect([...drawn].filter(type => !ELEMENT_DOCS[type])).toEqual([])
  })

  it('leads only to pages and headings that exist', () => {
    const missing = []
    const sections = Object.entries(ELEMENT_DOCS).map(([type, row]) => [type, row.page, row.section])
      .concat([['graph 3D', 'tutorials/graphs', '_3d-graphs'], ['video URL', 'tutorials/media', 'from-a-url']])
    for (const [type, page, section] of sections) {
      const file = path.join(DOCS, `${page}.md`)
      if (!fs.existsSync(file)) { missing.push(`${type}: ${page}`); continue }
      if (!section) continue
      const ids = [...fs.readFileSync(file, 'utf8').matchAll(/^#{1,4} (.+)$/gm)].map(m => docsSlug(m[1]))
      if (!ids.includes(section)) missing.push(`${type}: ${page}#${section}`)
    }
    expect(missing).toEqual([])
  })

  it('names an element, and its variants', () => {
    expect(elementInfo({ type: 'image' })).toMatchObject({ name: 'Image', href: '#docs/tutorials/images' })
    expect(elementInfo({ type: 'audio' })).toMatchObject({ name: 'Audio', href: '#docs/tutorials/media/audio' })
    expect(elementInfo({ type: 'graph', dims: 3 })).toMatchObject({ name: '3D graph', href: '#docs/tutorials/graphs/_3d-graphs' })
    expect(elementInfo({ type: 'video', src: 'https://youtu.be/abc' })).toMatchObject({ name: 'Video (YouTube)', href: '#docs/tutorials/media/from-a-url' })
    expect(elementInfo({ type: 'html', content: '<script src="https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js"></script>' }).name).toBe('D3 embed')
    expect(elementInfo({ type: 'nonesuch' })).toBeNull()
  })

  it('leads a plugin element to its plugin', () => {
    expect(elementInfo({ type: 'plugin:pendulum' }, { label: 'Pendulum', slug: 'jbirky-pendulum', community: true }))
      .toMatchObject({ name: 'Pendulum', href: '/plugins/jbirky-pendulum' })
    expect(elementInfo({ type: 'plugin:pendulum' }, { label: 'Pendulum', slug: 'pendulum', community: false }).href).toBe('#docs/tutorials/plugins')
    expect(elementInfo({ type: 'plugin:linear-algebra' })).toMatchObject({ name: 'Linear-algebra', href: '#docs/tutorials/plugins' })
  })

  it('counts several of one kind, and only counts several kinds', () => {
    expect(selectionInfo([])).toBeNull()
    expect(selectionInfo([{ type: 'image' }])).toMatchObject({ label: 'Image', count: 1 })
    expect(selectionInfo([{ type: 'image' }, { type: 'image' }, { type: 'image' }])).toMatchObject({ label: '3 images', href: '#docs/tutorials/images' })
    expect(selectionInfo([{ type: 'feynman' }, { type: 'feynman' }]).label).toBe('2 Feynman diagrams')
    expect(selectionInfo([{ type: 'graph', dims: 3 }, { type: 'graph' }]).label).toBe('2 graphs')
    expect(selectionInfo([{ type: 'image' }, { type: 'text' }])).toEqual({ count: 2, label: '2 selected', href: null })
  })
})
