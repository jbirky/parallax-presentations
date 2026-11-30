// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest'
import { Window } from 'happy-dom'
import { pollTables, sampleLineRows, presentedPollRows, pollGraphs, answersGraph, sampleResults, POLL_NOTE } from './pollData'
import { graphRowsFrom, graphNeeds } from './deckData'
import { generateRevealHTML } from './generateHTML'
import { setGraphPolls, graphDataFor, datasetNamed } from './graphData'

const guess = { id: 'n1', type: 'poll', x: 80, y: 140, width: 800, height: 340, kind: 'number', question: 'The most you’d pay?', min: 0, max: 20, answer: 13, prefix: '$' }
const fruit = { id: 'p2', type: 'poll', x: 80, y: 140, width: 800, height: 340, question: 'Fruit?', options: ['Apple', 'Pear'] }
const line = (dataset, extra = {}) => ({ id: 'a', text: '', data: { dataset, x: 'at_least', y: 'answer', ...extra } })
const graph = expressions => ({ id: 'g1', type: 'graph', x: 0, y: 0, width: 560, height: 400, zIndex: 3, expressions })
const deck = (...elements) => ({ title: 'Talk', theme: 'white', slides: [{ id: 's1', elements: [guess, fruit] }, { id: 's2', elements }] })

// The graph config written into a deck's graph frame
function configs(html) {
  const doc = new (new Window().DOMParser)().parseFromString(html, 'text/html')
  return [...doc.querySelectorAll('iframe[data-graph-id]')].map(f => {
    const code = f.getAttribute('srcdoc').match(/<script>([\s\S]*?)<\/script>/)[1]
    return JSON.parse(code.slice(code.lastIndexOf('})(), ') + 5, -2))
  })
}

describe('a poll’s answers as graph data', () => {
  it('are a table for a choice poll, and two for a number poll', () => {
    expect(pollTables(deck()).map(t => [t.name, t.label, t.columns.map(c => c.name).join()])).toEqual([
      ['poll:n1', 'The most you’d pay?', 'answer,at_least,at_most'],
      ['poll:n1:bins', 'The most you’d pay? (histogram)', 'from,to,count'],
      ['poll:p2', 'Fruit?', 'option,label,votes,share'],
    ])
  })

  it('are a table for a rating and a word cloud, made up in the editor', () => {
    const rating = { id: 'r', type: 'poll', kind: 'rating', question: 'Clear?', min: 1, max: 5 }
    const words = { id: 'w', type: 'poll', kind: 'words', question: 'Word?' }
    const tables = pollTables({ slides: [{ id: 's', elements: [rating, words] }] })
    expect(tables.map(t => [t.name, t.columns.map(c => c.name).join()])).toEqual([['poll:r', 'value,count,share'], ['poll:w', 'rank,word,count']])
    const bars = sampleLineRows({ dataset: 'poll:r', x: 'value', y: 'count' }, tables)
    expect(bars.x).toEqual([1, 2, 3, 4, 5])
    expect(bars.y.reduce((a, b) => a + b, 0)).toBe(24)
    const cloud = sampleLineRows({ dataset: 'poll:w', x: 'rank', y: 'count', label: 'word' }, tables)
    expect(cloud.label.slice(0, 2)).toEqual(['curious', 'energy'])
  })

  it('are a market’s orders, and nothing for a Q&A', () => {
    const tables = pollTables({ slides: [{ id: 's', elements: [{ id: 'm', type: 'poll', kind: 'market', question: 'Berries' }, { id: 'q', type: 'poll', kind: 'qa' }] }] })
    expect(tables.map(t => t.name)).toEqual(['poll:m'])
    const demand = sampleLineRows({ dataset: 'poll:m', x: 'quantity', y: 'value' }, tables)
    expect(demand.x).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    expect(demand.y[0]).toBeGreaterThan(demand.y[7])
  })

  it('are made up in the editor, within the poll’s range, the same each time', () => {
    const { values } = sampleResults({ kind: 'number', min: 0, max: 20 })
    expect(values).toHaveLength(24)
    expect(values.every(v => v >= 0 && v <= 20 && Number.isInteger(v))).toBe(true)
    const rows = sampleLineRows(line('poll:n1').data, pollTables(deck()))
    expect(rows).toMatchObject({ sample: true, total: 24 })
    expect(rows.x[0]).toBe(24)
    expect(sampleLineRows(line('poll:gone').data, pollTables(deck()))).toEqual({ error: 'The poll this line plots isn’t in the presentation' })
    expect(sampleLineRows({ ...line('poll:n1').data, y: 'votes' }, pollTables(deck())).error).toContain('no column “votes”')
  })

  it('reach the editor’s graphs from the deck being edited, without a linked dataset', () => {
    setGraphPolls(deck())
    const el = graph([line('poll:n1')])
    expect(datasetNamed('poll:n1').columns[0].name).toBe('answer')
    expect(graphDataFor(el).a.total).toBe(24)
    setGraphPolls({ slides: [] })
    expect(graphDataFor(el).a.error).toBeTruthy()
    expect(graphNeeds([el]).size).toBe(0)
    expect(graphRowsFrom(el, [], () => null).a).toMatchObject({ x: [], note: POLL_NOTE })
  })

  it('are never made up in a presented deck, which says where they show', () => {
    setGraphPolls(deck())
    for (const [live, note] of [[undefined, POLL_NOTE], [{ join: { url: 'u', shown: 's', code: 'abc234', qr: '' } }, 'Waiting for answers'], [{ viewer: true, joinUrl: 'u' }, 'The answers show on the presenter’s screen']]) {
      const html = generateRevealHTML(deck(graph([line('poll:n1'), { id: 'f', text: 'y = 12 - x/2' }])), live ? { live } : {})
      expect(configs(html)[0].data.a).toEqual({ x: [], y: [], total: 0, note, version: 'poll' })
      expect(html.includes('graph-data') && html.includes('"graphs":[{"id":"g1"')).toBe(!!live?.join)
    }
    setGraphPolls({ slides: [] })
  })

  it('go to a live presenter’s graphs by column', () => {
    expect(pollGraphs(deck(graph([line('poll:n1', { mark: 'line' }), line('poll:gone'), line('planets')])))).toEqual([
      { id: 'g1', lines: [{ id: 'a', poll: 'n1', table: 'answers', fields: { x: 'at_least', y: 'answer' } }] },
    ])
    expect(presentedPollRows(graph([line('planets')]), pollTables(deck()))).toBeNull()
  })

  it('make a graph of a number poll’s answers, sorted into a demand curve', () => {
    const g = answersGraph(guess, { dark: true })
    expect(g.expressions.map(e => [e.data.dataset, e.data.x, e.data.y, e.data.mark])).toEqual([
      ['poll:n1', 'at_least', 'answer', 'line'], ['poll:n1', 'at_least', 'answer', 'points'],
    ])
    expect(g).toMatchObject({ equalScale: false, theme: 'dark', view: { xMin: 0, xMax: 25, yMin: 0, yMax: 20 }, yLabel: 'Answer ($)' })
  })
})
