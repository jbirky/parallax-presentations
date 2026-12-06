// The landing cards' words translated by slug while they match the catalog's
// English, and left as written once /admin has changed them
import { describe, it, expect } from 'vitest'
import { localizeCard, fieldName } from './galleryText'
import en from '../i18n/locales/en/gallery.json'

const fr = {
  'gallery.fields.Chemistry': 'Chimie',
  'gallery.items.chemistry.title': 'Tableau périodique et caféine',
  'gallery.items.chemistry.desc': 'Un tableau périodique à explorer.',
  'gallery.items.chemistry.tags': ['Tableau périodique', 'Molécule 3D'],
}
const t = key => (key in fr ? fr[key] : key)
const card = slug => ({ slug, field: 'Chemistry', title: en.items[slug].title, desc: en.items[slug].desc, tags: [...en.items[slug].tags], thumbnail: 'x.jpg' })

describe('localizeCard', () => {
  it('translates the title, description, tags and subject, keeping the English subject for filters', () => {
    const out = localizeCard(card('chemistry'), t)
    expect(out).toMatchObject({ slug: 'chemistry', field: 'Chemistry', fieldLabel: 'Chimie', title: 'Tableau périodique et caféine', desc: 'Un tableau périodique à explorer.', tags: ['Tableau périodique', 'Molécule 3D'], thumbnail: 'x.jpg' })
  })

  it('leaves a text edited in /admin as written, and translates the rest', () => {
    const edited = { ...card('chemistry'), desc: 'A new description.', tags: ['Periodic table'] }
    const out = localizeCard(edited, t)
    expect(out.title).toBe('Tableau périodique et caféine')
    expect(out.desc).toBe('A new description.')
    expect(out.tags).toEqual(['Periodic table'])
  })

  it('leaves a card the catalog lacks, and a subject it lacks, as they are', () => {
    const own = { slug: 'my-own', field: 'Basket weaving', title: 'Mine', desc: 'Words', tags: [] }
    expect(localizeCard(own, t)).toEqual({ ...own, fieldLabel: 'Basket weaving' })
    expect(fieldName('Basket weaving', t)).toBe('Basket weaving')
    expect(fieldName('', t)).toBe('')
  })
})

describe('the gallery catalogs', () => {
  const others = import.meta.glob('../i18n/locales/*/gallery.json', { eager: true, import: 'default' })
  it('every language has every item, with as many tags as English', () => {
    for (const [path, cat] of Object.entries(others)) {
      expect(Object.keys(cat.items).sort(), path).toEqual(Object.keys(en.items).sort())
      expect(Object.keys(cat.fields).sort(), path).toEqual(Object.keys(en.fields).sort())
      for (const [slug, item] of Object.entries(en.items)) expect(cat.items[slug].tags.length, `${path} ${slug}`).toBe(item.tags.length)
    }
  })
})
