import { describe, it, expect } from 'vitest'
import { TUTORIALS } from './catalog'
import { flatten } from '../i18n'

// The English catalogs, as the app flattens them
const files = import.meta.glob('../i18n/locales/en/*.json', { eager: true, import: 'default' })
const EN = flatten(Object.fromEntries(Object.entries(files).map(([p, v]) => [p.match(/(\w+)\.json$/)[1], v])))
const T = files['../i18n/locales/en/tutorials.json']

describe('the tutorials’ words (i18n/locales/en/tutorials.json)', () => {
  it('has every tutorial’s title, summary, uses and docs names', () => {
    for (const t of TUTORIALS) {
      const w = T[t.slug]
      expect(w, t.slug).toBeTruthy()
      expect(typeof w.title).toBe('string')
      expect(typeof w.summary).toBe('string')
      expect(Array.isArray(w.uses) && w.uses.length > 0, `${t.slug}.uses`).toBe(true)
      expect(typeof w.badge === 'string', `${t.slug}.badge`).toBe(!!t.badge)
      expect((w.docs || []).length, `${t.slug}.docs`).toBe((t.docs || []).length)
    }
  })

  it('has every step’s title and text, and words for each pin, in the catalog’s order', () => {
    for (const t of TUTORIALS) {
      expect(Object.keys(T[t.slug].steps)).toEqual(t.steps.map(s => s.shot))
      for (const s of t.steps) {
        const w = T[t.slug].steps[s.shot]
        const at = `${t.slug}.steps.${s.shot}`
        expect(typeof w.title, `${at}.title`).toBe('string')
        expect(typeof w.text, `${at}.text`).toBe('string')
        expect(Object.keys(w.pins || {}), `${at}.pins`).toEqual(s.pins || [])
        for (const id of s.pins || []) expect(w.pins[id], `${at}.pins.${id}`).toMatch(/\S/)
        expect(typeof w.tip === 'string', `${at}.tip`).toBe(!!s.tip)
      }
    }
  })

  it('finds every part of each way to a tool in the catalogs', () => {
    for (const t of TUTORIALS) {
      for (const s of t.steps) {
        for (const part of s.where || []) {
          const key = part.replace(/ ▾$/, '')
          expect(typeof EN[key], `${t.slug}/${s.shot}: ${part}`).toBe('string')
        }
      }
    }
  })

  it('names no part of a way in tutorials.where that a UI catalog already has', () => {
    const ui = new Set(Object.entries(EN).filter(([k]) => !k.startsWith('tutorials.')).map(([, v]) => v))
    for (const [id, text] of Object.entries(T.where)) expect(ui.has(text), `tutorials.where.${id}: ${text}`).toBe(false)
    // and every one is used
    const used = new Set(TUTORIALS.flatMap(t => t.steps.flatMap(s => s.where || [])).map(w => w.replace(/ ▾$/, '')))
    for (const id of Object.keys(T.where)) expect(used.has(`tutorials.where.${id}`), `tutorials.where.${id} unused`).toBe(true)
  })
})
