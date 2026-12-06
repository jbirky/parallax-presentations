import { describe, it, expect } from 'vitest'
import { createRequire } from 'module'
import { readFileSync } from 'fs'
import * as Y from 'yjs'
import * as client from './deckDoc'

// The server's copy of the model is CommonJS, with its own copy of yjs; the
// two only ever meet as encoded updates, as over the WebSocket
const require = createRequire(import.meta.url)
const server = require('../../../server/services/deck-doc.js')
const ServerY = require('yjs')
const { serverCopy, SOURCE, TARGET } = require('../../../scripts/copy-deck-doc.js')

const deck = {
  title: 'Talk', theme: 'black', annotationSets: [{ id: 'ink', slides: {} }],
  slides: [
    { id: 's1', notes: 'hi', elements: [{ id: 'e1', type: 'text', x: 1, content: '<p>a</p>' }, { id: 'e2', type: 'shape', x: 2 }] },
    { id: 's2', elements: [] },
  ],
}

describe('the server’s copy of the deck model', () => {
  it('is up to date (if not, run node scripts/copy-deck-doc.js)', () => {
    expect(readFileSync(TARGET, 'utf8')).toBe(serverCopy(readFileSync(SOURCE, 'utf8')))
  })

  it('reads a document the editor wrote', () => {
    const doc = new Y.Doc()
    client.loadDeck(doc, deck)
    client.writeDeck(doc, client.readDeck(doc), { ...deck, title: 'Edited' })
    const serverDoc = new ServerY.Doc()
    ServerY.applyUpdate(serverDoc, Y.encodeStateAsUpdate(doc))
    expect(server.readDeck(serverDoc)).toEqual({ ...deck, title: 'Edited' })
  })

  it('writes changes the editor reads, merged with the editor’s own', () => {
    const doc = new Y.Doc()
    client.loadDeck(doc, deck)
    const serverDoc = new ServerY.Doc()
    ServerY.applyUpdate(serverDoc, Y.encodeStateAsUpdate(doc))

    // the server saves a new title while the editor moves an element
    const current = server.readDeck(serverDoc)
    server.writeDeck(serverDoc, current, { ...current, title: 'Saved on the server' })
    const moved = client.readDeck(doc)
    client.writeDeck(doc, moved, { ...moved, slides: [{ ...moved.slides[0], elements: [{ ...moved.slides[0].elements[0], x: 50 }, moved.slides[0].elements[1]] }, moved.slides[1]] })

    Y.applyUpdate(doc, ServerY.encodeStateAsUpdate(serverDoc, Y.encodeStateVector(doc)))
    ServerY.applyUpdate(serverDoc, Y.encodeStateAsUpdate(doc, ServerY.encodeStateVector(serverDoc)))
    const merged = client.readDeck(doc)
    expect(merged.title).toBe('Saved on the server')
    expect(merged.slides[0].elements[0].x).toBe(50)
    expect(server.readDeck(serverDoc)).toEqual(merged)
  })

  it('carries translations and added languages both ways, and merges two people translating different elements', () => {
    const translated = {
      ...deck,
      lang: 'en',
      languages: ['es', 'fr'],
      i18n: { es: { title: { t: 'Charla', s: '0b9c4f2e' } } },
      slides: [
        { ...deck.slides[0], i18n: { es: { notes: { t: 'hola', s: '12345678', d: true } } },
          elements: [{ ...deck.slides[0].elements[0], i18n: { es: { content: { t: '<p>b</p>', s: 'aaaaaaaa' }, _box: { width: 200 } } } }, deck.slides[0].elements[1]] },
        deck.slides[1],
      ],
    }
    const doc = new Y.Doc()
    client.loadDeck(doc, translated)
    const serverDoc = new ServerY.Doc()
    ServerY.applyUpdate(serverDoc, Y.encodeStateAsUpdate(doc))
    expect(server.readDeck(serverDoc)).toEqual(translated)

    // the server (an AI's edit) translates e2 while the editor translates e1 into French
    const current = server.readDeck(serverDoc)
    const e2 = { ...current.slides[0].elements[1], i18n: { es: { text: { t: 'x', s: 'bbbbbbbb' } } } }
    server.writeDeck(serverDoc, current, { ...current, slides: [{ ...current.slides[0], elements: [current.slides[0].elements[0], e2] }, current.slides[1]] })
    const mine = client.readDeck(doc)
    const e1 = mine.slides[0].elements[0]
    const e1fr = { ...e1, i18n: { ...e1.i18n, fr: { content: { t: '<p>c</p>', s: 'aaaaaaaa' } } } }
    client.writeDeck(doc, mine, { ...mine, slides: [{ ...mine.slides[0], elements: [e1fr, mine.slides[0].elements[1]] }, mine.slides[1]] })

    Y.applyUpdate(doc, ServerY.encodeStateAsUpdate(serverDoc, Y.encodeStateVector(doc)))
    ServerY.applyUpdate(serverDoc, Y.encodeStateAsUpdate(doc, ServerY.encodeStateVector(serverDoc)))
    const merged = client.readDeck(doc)
    expect(merged.slides[0].elements[0].i18n).toEqual({ es: translated.slides[0].elements[0].i18n.es, fr: { content: { t: '<p>c</p>', s: 'aaaaaaaa' } } })
    expect(merged.slides[0].elements[1].i18n.es.text.t).toBe('x')
    expect(merged.languages).toEqual(['es', 'fr'])
    expect(server.readDeck(serverDoc)).toEqual(merged)
  })
})
