// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { Window } from 'happy-dom'
import { pollModel, pollMarkup, pollSteps, pollDeckScript, pollRuntime } from './pollElement'
import { generateRevealHTML, relayLiveSlides } from './generateHTML'
import { joinQr } from './joinQr'

const quiz = { id: 'q-1', type: 'poll', x: 80, y: 140, width: 800, height: 340, question: 'Which slopes down?', options: ['Supply', 'Demand'], correct: [1] }
const survey = { id: 'p2', type: 'poll', x: 80, y: 140, width: 800, height: 340, question: 'Fruit?', options: ['Apple', 'Pear', 'Fig'] }
const deck = (...elements) => ({ title: 'Talk', theme: 'white', slides: [{ id: 's1', elements }, { id: 's2', elements: [] }] })
const parse = html => new (new Window().DOMParser)().parseFromString(html, 'text/html')
const join = { url: 'https://x.test/j/abc234', shown: 'x.test/j/abc234', code: 'abc234', qr: joinQr('https://x.test/j/abc234') }
const percents = html => [...parse(html).querySelectorAll('.pp-poll-share')].map(s => s.textContent)

describe('a poll', () => {
  it('keeps its options and settings in range', () => {
    expect(pollModel({ options: ['a'], correct: [0, 0, 5, -1, 1.5], fontSize: 500, stepStart: -3, textColor: 'red;"><x' })).toMatchObject(
      { options: ['a', ''], correct: [0], fontSize: 80, stepStart: 1, textColor: 'redx', showResults: 'live', multiple: false })
    expect(pollModel({ options: Array(14).fill('x') }).options).toHaveLength(10)
  })

  it('closes and reveals at the slide’s clicks, by who is watching', () => {
    expect(pollSteps(quiz, 'presenter')).toEqual({ closeAt: 1, revealAt: 2 })
    expect(pollSteps({ ...survey, stepStart: 3 }, 'presenter')).toEqual({ closeAt: 3 })
    expect(pollSteps(quiz)).toEqual({ revealAt: 1 })
    expect(pollSteps(survey)).toEqual({})
    expect(pollSteps(quiz, 'viewer')).toEqual({})
  })

  it('draws what it says as text, with votes as shares, and a quiz’s answer once revealed', () => {
    const model = pollModel({ ...survey, question: '<img src=x onerror=alert(1)>', options: ['<b>a</b>', 'b'] })
    const doc = parse(pollMarkup(model, { state: 'open', counts: [3, 1], voters: 4 }))
    expect(doc.querySelector('img, b > b')).toBeNull()
    expect(doc.querySelector('.pp-poll-question').textContent).toBe('<img src=x onerror=alert(1)>')
    expect(percents(pollMarkup(model, { state: 'open', counts: [3, 1], voters: 4 }))).toEqual(['75%', '25%'])
    expect(percents(pollMarkup({ ...model, showResults: 'closed' }, { state: 'open', counts: [3, 1], voters: 4 }))).toEqual([])
    expect(percents(pollMarkup({ ...model, showResults: 'closed' }, { state: 'closed', counts: [3, 1], voters: 4 }))).toEqual(['75%', '25%'])
    const q = pollModel(quiz)
    expect(pollMarkup(q, { state: 'closed', counts: [0, 0], voters: 0 })).not.toContain('data-correct')
    const revealed = parse(pollMarkup(q, { state: 'revealed' }))
    expect(revealed.querySelector('[data-correct]').textContent).toContain('Demand')
  })

  it('sizes its text to fit its box, the same in every state', () => {
    const size = html => parseFloat(/font-size:([\d.]+)px/.exec(html)[1])
    const model = pollModel({ question: 'What is the most you would pay for a basket of strawberries?', options: ['Under $3', '$3 to $4', '$4 to $5', 'Over $5'] })
    expect(size(pollMarkup(model, { box: [900, 500] }))).toBe(24)
    const tight = size(pollMarkup(model, { state: 'open', box: [700, 220], join }))
    expect(tight).toBeLessThan(20)
    expect(size(pollMarkup(model, { state: 'closed', box: [700, 220], join, counts: [1, 0, 0, 0], voters: 1 }))).toBe(tight)
    expect(size(pollMarkup(model, { box: [100, 40] }))).toBe(10)
  })

  it('shows where to join with a QR code in a live session', () => {
    const doc = parse(pollMarkup(pollModel(survey), { state: 'open', voters: 1, join }))
    expect(doc.querySelector('.pp-poll-join svg path')).not.toBeNull()
    expect(doc.querySelector('.pp-poll-join').textContent).toContain('x.test/j/abc234')
    expect(doc.querySelector('.pp-poll-status').textContent).toBe('Voting is open · 1 answer')
  })
})

describe('polls in a presented deck', () => {
  const markers = html => [...parse(html).querySelectorAll('[data-poll-step]')].map(m => `${m.getAttribute('data-poll-step')}:${m.getAttribute('data-poll-step-at')}`)

  it('step and run their script only where they change', () => {
    const live = generateRevealHTML(deck(quiz, survey), { live: { join } })
    expect(markers(live)).toEqual(['q-1:1', 'q-1:2', 'p2:1'])
    expect(live).toContain('data-poll="q-1"')
    expect(parse(live).querySelector('[data-poll="p2"] .pp-poll-join')).not.toBeNull()
    const shared = generateRevealHTML(deck(quiz, survey))
    expect(markers(shared)).toEqual(['q-1:1'])
    expect(parse(shared).querySelector('.pp-poll-join')).toBeNull()
    expect(generateRevealHTML(deck(survey))).not.toContain('parallax-poll')
    const viewer = generateRevealHTML(deck(quiz), { live: { viewer: true, joinUrl: join.url } })
    expect(markers(viewer)).toEqual([])
    expect(viewer).not.toContain('"correct":[1]')
    expect(parse(viewer).querySelector('[data-poll="q-1"] a').getAttribute('href')).toBe(join.url)
  })

  it('keep every script of the deck whole', () => {
    for (const live of [undefined, { join }, { viewer: true, joinUrl: join.url }]) {
      const html = generateRevealHTML(deck(quiz, survey), live ? { live } : {})
      const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1])
      scripts.forEach(code => expect(() => new Function(code)).not.toThrow())
      if (live?.join) expect(scripts.some(code => code.includes('parallax-poll'))).toBe(true)
    }
    // run between other code with no semicolons of its own, it stays apart
    for (const live of [{ join }, undefined]) {
      const code = pollDeckScript(deck(quiz), live)
      expect(code.trim().startsWith(';') && code.trim().endsWith(';')).toBe(true)
    }
  })

  // The script of a deck, run on its slides with a Reveal of our own
  function run(presentation, live) {
    const win = new Window()
    win.document.body.innerHTML = parse(generateRevealHTML(presentation, live ? { live } : {})).querySelector('.reveal').outerHTML
    const handlers = {}
    const slides = () => [...win.document.querySelectorAll('.slides > section')]
    let at = 0
    win.Reveal = { on: (name, fn) => { handlers[name] = fn }, isReady: () => true, getCurrentSlide: () => slides()[at] }
    const parent = { postMessage: vi.fn() }
    Object.defineProperty(win, 'parent', { value: parent, configurable: true })
    new Function('window', pollDeckScript(presentation, live))(win)
    const box = id => win.document.querySelector(`.slides > section [data-poll="${id}"]`)
    const step = n => {
      slides()[at].querySelectorAll('[data-poll-step]').forEach(m => m.classList.toggle('visible', +m.getAttribute('data-poll-step-at') <= n))
      handlers.fragmentshown()
    }
    const say = (data, source = parent) => { const e = new win.MessageEvent('message', { data }); Object.defineProperty(e, 'source', { value: source }); win.dispatchEvent(e) }
    const go = i => { at = i; handlers.slidechanged() }
    return { win, parent, box, step, say, go }
  }

  it('tell the presenter’s window which poll is showing, in what state, and draw the votes it sends back', () => {
    const t = run(deck(quiz), { join })
    expect(t.parent.postMessage).toHaveBeenLastCalledWith(expect.objectContaining({ type: 'parallax-poll', state: 'open', poll: expect.objectContaining({ id: 'q-1', correct: [1] }) }), '*')
    t.say({ type: 'parallax-poll-results', id: 'q-1', counts: [1, 3], voters: 4 })
    expect(t.box('q-1').textContent).toContain('75%')
    t.say({ type: 'parallax-poll-results', id: 'q-1', counts: [9, 0], voters: 9 }, {})
    expect(t.box('q-1').textContent).toContain('75%')
    t.step(1)
    expect(t.parent.postMessage).toHaveBeenLastCalledWith(expect.objectContaining({ state: 'closed' }), '*')
    t.step(2)
    expect(t.box('q-1').querySelector('[data-correct]')).not.toBeNull()
    const calls = t.parent.postMessage.mock.calls.length
    t.step(2)
    expect(t.parent.postMessage.mock.calls.length).toBe(calls)
    t.go(1)
    expect(t.parent.postMessage).toHaveBeenLastCalledWith({ type: 'parallax-poll', poll: null }, '*')
  })

  it('reveal a quiz at its click outside a live session, saying nothing', () => {
    const t = run(deck(quiz))
    expect(t.box('q-1').querySelector('[data-correct]')).toBeNull()
    t.step(1)
    expect(t.box('q-1').querySelector('[data-correct]')).not.toBeNull()
    expect(t.parent.postMessage).not.toHaveBeenCalled()
  })

  it('run from their source, as decks carry them', () => {
    expect(() => new Function(`return ${pollRuntime.toString()}`)).not.toThrow()
    expect(() => new Function(`return ${pollMarkup.toString()}`)).not.toThrow()
  })
})

describe('the page around a live deck, with polls', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('opens the deck’s poll on the server, in order, and hands the votes to the deck', async () => {
    document.body.innerHTML = ''
    const deckWin = { postMessage: vi.fn() }
    const replies = []
    const fetch = vi.fn(url => new Promise(resolve => replies.push(body => resolve({ json: () => Promise.resolve(body) }))))
    vi.stubGlobal('fetch', fetch)
    let feed
    vi.stubGlobal('EventSource', class { constructor(url) { this.url = url; feed = this } close() { this.closed = true } })
    relayLiveSlides({ sessionId: 'abc234' }, { contentWindow: deckWin })
    expect(feed.url).toBe(`${window.location.origin}/api/live/abc234/presenter`)
    const send = data => window.dispatchEvent(new MessageEvent('message', { data, source: deckWin }))
    send({ type: 'parallax-deck', slide: 0, total: 2 })
    send({ type: 'parallax-poll', poll: { id: 'q-1' }, state: 'open' })
    expect(fetch).toHaveBeenCalledTimes(1)
    replies[0]({ viewers: 2 })
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2))
    expect(fetch.mock.calls[1][0]).toContain('/api/live/abc234/poll')
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({ poll: { id: 'q-1' }, state: 'open' })
    replies[1]({ viewers: 2, poll: { id: 'q-1', counts: [0, 1], voters: 1 } })
    await vi.waitFor(() => expect(deckWin.postMessage).toHaveBeenCalledWith({ type: 'parallax-poll-results', id: 'q-1', counts: [0, 1], voters: 1 }, '*'))
    feed.onmessage({ data: JSON.stringify({ type: 'results', viewers: 5, poll: { id: 'q-1', counts: [2, 1], voters: 3 } }) })
    expect(deckWin.postMessage).toHaveBeenLastCalledWith({ type: 'parallax-poll-results', id: 'q-1', counts: [2, 1], voters: 3 }, '*')
    expect(document.body.textContent).toContain('5 viewers')
    expect(document.body.textContent).toContain('abc234')
    feed.onmessage({ data: JSON.stringify({ type: 'ended' }) })
    expect(feed.closed).toBe(true)
  })
})
