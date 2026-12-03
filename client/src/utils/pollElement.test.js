// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { Window } from 'happy-dom'
import { pollModel, pollMarkup, pollSteps, pollDeckScript, pollRuntime, pollStats, pollRows, pollDeckHtml } from './pollElement'
import { pollGraphs } from './pollData'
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

  it('says voting is open in green or closed in red, and writes a number’s units as text', () => {
    const model = pollModel({ kind: 'number', question: 'How much?', min: 0, max: 20, prefix: '<img src=x>' })
    const status = state => parse(pollMarkup(model, { state, stats: pollStats([2, 9], 0, 20), voters: 2 })).querySelector('.pp-poll-status')
    expect(status('open').querySelector('.pp-poll-open').getAttribute('style')).toBe('color:#1f9d63')
    expect(status('closed').querySelector('.pp-poll-closed').getAttribute('style')).toBe('color:#e5484d')
    expect(status('closed').textContent).toBe('Voting closed · 2 answers · median <img src=x>5.5')
    expect(status('open').querySelector('img')).toBeNull()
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

const guess = { id: 'n1', type: 'poll', x: 80, y: 140, width: 800, height: 340, kind: 'number', question: 'The most you’d pay?', min: 0, max: 20, prefix: '$' }
const demand = { id: 'g-1', type: 'graph', x: 0, y: 0, width: 560, height: 400, view: { xMin: 0, xMax: 25, yMin: 0, yMax: 20 },
  expressions: [{ id: 'a', text: '', data: { dataset: 'poll:n1', x: 'at_least', y: 'answer', mark: 'line' } }] }

describe('a number poll', () => {
  it('keeps its range in order, and a right answer only within it', () => {
    expect(pollModel(guess)).toMatchObject({ kind: 'number', min: 0, max: 20, answer: null, prefix: '$', options: [], correct: [] })
    expect(pollModel({ kind: 'number', min: 5, max: 1 })).toMatchObject({ min: 5, max: 105 })
    expect(pollModel({ ...guess, answer: '8' }).answer).toBe(8)
    expect(pollModel({ ...guess, answer: 30 }).answer).toBeNull()
    expect(pollSteps({ ...guess, answer: 8 }, 'presenter')).toEqual({ closeAt: 1, revealAt: 2 })
    expect(pollSteps(guess, 'presenter')).toEqual({ closeAt: 1 })
    expect(pollSteps({ ...guess, answer: 0 })).toEqual({ revealAt: 1 })
  })

  it('bins its answers across the range, a bin a whole number over a short one', () => {
    const ratings = pollStats([1, 5, 5, 3], 1, 5)
    expect(ratings.bins.map(b => [b.from, b.to, b.count])).toEqual([[0.5, 1.5, 1], [1.5, 2.5, 0], [2.5, 3.5, 1], [3.5, 4.5, 0], [4.5, 5.5, 2]])
    expect([ratings.count, ratings.median, ratings.mean]).toEqual([4, 4, 3.5])
    const wide = pollStats([0, 99, 1000], 0, 1000)
    expect(wide.bins).toHaveLength(10)
    expect([wide.bins[0].count, wide.bins[9].count, wide.bins[9].to]).toEqual([2, 1, 1000])
    const fine = pollStats([0.05, 1], 0, 1)
    expect(fine.bins.at(-1)).toMatchObject({ to: 1, count: 1 })
    expect(pollStats([], 0, 10).median).toBeNull()
  })

  it('turns its answers into rows a graph plots', () => {
    const model = pollModel(guess)
    expect(pollRows(model, 'answers', { values: [8, 3, 5] }, pollStats)).toEqual({ answer: [3, 5, 8], at_least: [3, 2, 1], at_most: [1, 2, 3] })
    const bins = pollRows(model, 'bins', { values: [8, 8, 3] }, pollStats)
    expect(bins.count.reduce((a, b) => a + b, 0)).toBe(3)
    expect(bins.from).toHaveLength(21)
    expect(pollRows(model, 'bins', null, pollStats)).toEqual({ from: [], to: [], count: [] })
    expect(pollRows(pollModel(survey), 'options', { counts: [3, 1, 0], voters: 4 }, pollStats)).toEqual(
      { option: [1, 2, 3], label: ['Apple', 'Pear', 'Fig'], votes: [3, 1, 0], share: [75, 25, 0] })
  })

  it('draws a chart of the answers, the right one marked once revealed, and never for the audience', () => {
    const model = pollModel({ ...guess, answer: 9 })
    const stats = pollStats([2, 9, 9], 0, 20)
    const open = parse(pollMarkup(model, { state: 'open', stats, voters: 3, join }))
    expect([...open.querySelectorAll('.pp-poll-bin')].filter(b => +b.getAttribute('data-count'))).toHaveLength(2)
    expect(open.querySelector('.pp-poll-status').textContent).toBe('Voting is open · 3 answers · median $9')
    expect(open.querySelector('[data-correct]')).toBeNull()
    const revealed = parse(pollMarkup(model, { state: 'revealed', stats, voters: 3, join }))
    expect(revealed.querySelector('[data-correct]').textContent).toBe('✓ $9')
    expect(revealed.querySelector('.pp-poll-status').textContent).toBe('Answer: $9 · 3 answers · median $9')
    const hidden = parse(pollMarkup({ ...model, showResults: 'closed' }, { state: 'open', stats, voters: 3, join }))
    expect(hidden.querySelectorAll('.pp-poll-bin')).toHaveLength(0)
    expect(hidden.querySelector('.pp-poll-status').textContent).toBe('Voting is open · 3 answers')
    expect(parse(pollMarkup(model, {})).querySelector('.pp-poll-range').textContent).toBe('Answer with a number from $0 to $20')
    expect(parse(pollMarkup(model, { state: 'revealed' })).querySelector('.pp-poll-range').textContent).toBe('Answer: $9')
    expect(pollDeckHtml({ ...guess, answer: 9 }, { viewer: true, joinUrl: join.url })).not.toContain('$9')
  })
})

describe('a rating and a word cloud', () => {
  const scale = pollModel({ kind: 'rating', question: 'How clear?', min: 1, max: 5, lowLabel: 'Lost', highLabel: 'Clear' })
  const cloud = pollModel({ kind: 'words', question: 'One word?' })

  it('keep their scale and limits in range', () => {
    expect(pollModel({ kind: 'rating', min: 0, max: 10 })).toMatchObject({ min: 0, max: 10, options: [], correct: [] })
    expect(pollModel({ kind: 'rating', min: 7, max: 100 })).toMatchObject({ min: 1, max: 5 })
    expect(pollModel({ kind: 'words', maxAnswers: 9, moderate: false })).toMatchObject({ maxAnswers: 3, moderate: false })
    expect(cloud).toMatchObject({ kind: 'words', maxAnswers: 3, moderate: true })
    expect(pollSteps({ kind: 'rating' }, 'presenter')).toEqual({ closeAt: 1 })
    expect(pollSteps({ kind: 'words' })).toEqual({})
  })

  it('draw a bar a point of the scale, with the average', () => {
    const doc = parse(pollMarkup(scale, { state: 'open', values: [5, 4, 5], voters: 3, join }))
    expect([...doc.querySelectorAll('.pp-poll-bin')].map(b => +b.getAttribute('data-count'))).toEqual([0, 0, 0, 1, 2])
    expect(doc.querySelector('.pp-poll-ends').textContent).toBe('LostClear')
    expect(doc.querySelector('.pp-poll-status').textContent).toBe('Voting is open · 3 answers · average 4.7')
    const resting = parse(pollMarkup(scale, {}))
    expect([...resting.querySelectorAll('.pp-poll-scale b')].map(b => b.textContent)).toEqual(['1', '2', '3', '4', '5'])
  })

  it('draw commoner words bigger, as text, and say how many wait', () => {
    const words = [{ word: '<img src=x>', count: 4 }, { word: 'wave', count: 1 }]
    const doc = parse(pollMarkup(cloud, { state: 'open', words, pending: 2, voters: 4, box: [800, 340], join }))
    expect(doc.querySelector('img')).toBeNull()
    const size = word => parseFloat([...doc.querySelectorAll('.pp-poll-word')].find(s => s.textContent === word).style.fontSize)
    expect(size('<img src=x>')).toBeGreaterThan(size('wave'))
    expect(doc.querySelector('.pp-poll-status').textContent).toBe('Voting is open · 4 answers · 2 waiting for approval')
    expect(parse(pollMarkup({ ...cloud, showResults: 'closed' }, { state: 'open', words })).querySelector('.pp-poll-note').textContent).toBe('Words show when voting closes')
    expect(parse(pollMarkup(cloud, { state: 'open' })).querySelector('.pp-poll-note').textContent).toBe('Waiting for words')
    expect(parse(pollMarkup(cloud, {})).querySelector('.pp-poll-range').textContent).toBe('Answer with a word or short phrase')
    // many long words still fit the box, smaller
    const many = Array.from({ length: 40 }, (_, i) => ({ word: `a rather long phrase ${i}`, count: 3 }))
    const tight = parse(pollMarkup(cloud, { state: 'closed', words: many, box: [600, 260] }))
    expect(parseFloat(tight.querySelector('.pp-poll-word').style.fontSize)).toBeLessThan(1)
  })

  it('give graphs a row a point or a word', () => {
    expect(pollRows(scale, 'ratings', { values: [5, 1, 5, 4] }, pollStats)).toEqual({ value: [1, 2, 3, 4, 5], count: [1, 0, 0, 1, 2], share: [25, 0, 0, 25, 50] })
    expect(pollRows(cloud, 'words', { words: [{ word: 'b', count: 1 }, { word: 'a', count: 3 }] }, pollStats)).toEqual({ rank: [1, 2], word: ['a', 'b'], count: [3, 1] })
  })
})

const choose = { id: 'next', type: 'poll', width: 800, height: 340, question: 'Which next?', options: ['Optics', 'Orbits'], correct: [0], multiple: true, goTo: ['s3', 's2'] }
const qa = { id: 'ask', type: 'poll', width: 800, height: 340, kind: 'qa', question: 'Questions?' }
const stall = { id: 'm1', type: 'poll', width: 800, height: 400, kind: 'market', question: 'Strawberries', min: 1, max: 10, prefix: '$' }

describe('a choice between slides, a Q&A and a market', () => {
  it('lead each option to a slide, with one answer each and none right', () => {
    expect(pollModel(choose)).toMatchObject({ goTo: ['s3', 's2'], correct: [], multiple: false })
    expect(pollModel({ ...choose, goTo: [null, ''] }).goTo).toBeUndefined()
    expect(pollSteps(choose, 'presenter')).toEqual({ closeAt: 1, goAt: 2 })
    expect(pollSteps(choose)).toEqual({})
    const closed = parse(pollMarkup(pollModel(choose), { state: 'closed', counts: [1, 3], voters: 4 }))
    expect(closed.querySelector('[data-winner]').getAttribute('data-go')).toBe('s2')
    expect(closed.querySelector('[data-winner] .pp-poll-arrow').textContent).toBe('Next →')
    expect(parse(pollMarkup(pollModel(choose), {})).querySelector('.pp-poll-status').textContent).toBe('Click an answer to go to its slide')
    expect(pollDeckHtml(choose, { viewer: true, joinUrl: join.url })).not.toContain('data-go')
  })

  it('show questions, the most upvoted first, as many as fit', () => {
    expect(pollSteps(qa, 'presenter')).toEqual({})
    const questions = Array.from({ length: 12 }, (_, i) => ({ text: i ? `question ${i}` : '<b>first</b>', votes: 12 - i }))
    const doc = parse(pollMarkup(pollModel(qa), { state: 'open', questions, pending: 2, box: [800, 340], join }))
    expect(doc.querySelector('.pp-qa-item').textContent).toBe('▲ 12<b>first</b>')
    expect(doc.querySelector('b b')).toBeNull()
    expect(doc.querySelectorAll('.pp-qa-item').length).toBeLessThan(12)
    expect(doc.querySelector('.pp-qa-more').textContent).toBe(`+ ${12 - doc.querySelectorAll('.pp-qa-item').length} more`)
    expect(doc.querySelector('.pp-poll-status').textContent).toBe('2 waiting for approval')
  })

  it('keep a market’s orders sealed, then show its price and, revealed, the true values', () => {
    const model = pollModel({ ...stall, showResults: 'live' })
    expect(model.showResults).toBe('closed')
    expect(pollSteps(stall, 'presenter')).toEqual({ closeAt: 1, revealAt: 2 })
    expect(pollSteps(stall)).toEqual({})
    const open = parse(pollMarkup(model, { state: 'open', voters: 3, market: { buyers: 2, sellers: 1 }, join }))
    expect(open.querySelector('.pp-market-open').textContent).toContain('3 orders in2 buyers · 1 sellers')
    expect(open.querySelector('.pp-market')).toBeNull()
    const market = { bids: [6, 8], asks: [3, 5], buyerValues: [9, 7], sellerCosts: [2, 4], price: 5.5, trades: 2, eqPrice: 5.5, eqTrades: 2, efficiency: 1 }
    const closed = parse(pollMarkup(model, { state: 'closed', voters: 4, market, join }))
    expect(closed.querySelector('.pp-poll-status').textContent).toBe('Market closed · price $5.50 · 2 trades')
    expect(closed.querySelectorAll('path[stroke-dasharray]')).toHaveLength(0)
    const shown = parse(pollMarkup(model, { state: 'revealed', voters: 4, market, join }))
    expect(shown.querySelectorAll('path[stroke-dasharray]')).toHaveLength(2)
    expect(shown.querySelector('svg').textContent).toContain('Equilibrium $5.50')
    // However close the two prices, their names sit on either side of the lines
    for (const price of [5.25, 5.75]) {
      const doc = parse(pollMarkup(model, { state: 'revealed', voters: 4, market: { ...market, price }, join }))
      const at = word => Number([...doc.querySelectorAll('svg text')].find(t => t.textContent.startsWith(word)).getAttribute('y'))
      expect((price < market.eqPrice ? 1 : -1) * (at('Price') - at('Equilibrium'))).toBeGreaterThan(15)
    }
    expect(shown.querySelector('.pp-poll-status').textContent).toBe('2 trades of 2 possible · 100% of the possible gains')
    expect(pollRows(model, 'market', { ...market, state: 'closed' }, pollStats)).toEqual({ quantity: [1, 2], bid: [8, 6], ask: [3, 5], value: [null, null], cost: [null, null] })
    expect(pollRows(model, 'market', { ...market, state: 'revealed' }, pollStats).value).toEqual([9, 7])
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
    win.Reveal = {
      on: (name, fn) => { handlers[name] = fn }, isReady: () => true, getCurrentSlide: () => slides()[at],
      getIndices: slide => ({ h: slides().indexOf(slide), v: 0 }), slide: vi.fn(h => { at = h }),
    }
    const parent = { postMessage: vi.fn() }
    Object.defineProperty(win, 'parent', { value: parent, configurable: true })
    new Function('window', pollDeckScript(presentation, live, live?.join ? pollGraphs(presentation) : []))(win)
    const box = id => win.document.querySelector(`.slides > section [data-poll="${id}"]`)
    const step = n => {
      slides()[at].querySelectorAll('[data-poll-step]').forEach(m => m.classList.toggle('visible', +m.getAttribute('data-poll-step-at') <= n))
      handlers.fragmentshown()
    }
    const say = (data, source = parent) => { const e = new win.MessageEvent('message', { data }); Object.defineProperty(e, 'source', { value: source }); win.dispatchEvent(e) }
    const go = i => { at = i; handlers.slidechanged() }
    return { win, parent, box, step, say, go, handlers, slides }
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

  it('show a live deck the words it’s given', () => {
    const t = run(deck({ id: 'w1', type: 'poll', width: 800, height: 340, kind: 'words', question: 'One word?' }), { join })
    t.say({ type: 'parallax-poll-results', id: 'w1', words: [{ word: 'orbit', count: 2 }], pending: 1, voters: 3, state: 'open' })
    expect(t.box('w1').querySelector('.pp-poll-word').textContent).toBe('orbit')
    expect(t.box('w1').textContent).toContain('1 waiting for approval')
  })

  const three = poll => ({ title: 'Talk', theme: 'white', slides: [{ id: 's1', elements: [poll] }, { id: 's2', elements: [] }, { id: 's3', elements: [] }] })

  it('goes to the winning option’s slide at the click after voting closes', async () => {
    const t = run(three(choose), { join })
    t.say({ type: 'parallax-poll-results', id: 'next', counts: [1, 2], voters: 3, state: 'open' })
    const marker = t.slides()[0].querySelector('[data-poll-go]')
    expect(marker.getAttribute('data-poll-step-at')).toBe('2')
    t.handlers.fragmentshown({ fragment: marker, fragments: [marker] })
    await vi.waitFor(() => expect(t.win.Reveal.slide).toHaveBeenCalledWith(1, 0))
    // no votes, no move
    const quiet = run(three(choose), { join })
    quiet.handlers.fragmentshown({ fragments: [quiet.slides()[0].querySelector('[data-poll-go]')] })
    await new Promise(resolve => setTimeout(resolve, 20))
    expect(quiet.win.Reveal.slide).not.toHaveBeenCalled()
  })

  it('goes to a clicked option’s slide outside a live session', async () => {
    const t = run(three(choose))
    t.box('next').querySelector('[data-go="s3"] span').dispatchEvent(new t.win.Event('click', { bubbles: true }))
    await vi.waitFor(() => expect(t.win.Reveal.slide).toHaveBeenCalledWith(2, 0))
  })

  it('draws a Q&A’s questions as they’re sent, and doesn’t open it for votes', () => {
    const t = run(deck(qa), { join })
    expect(t.parent.postMessage).toHaveBeenLastCalledWith({ type: 'parallax-poll', poll: null }, '*')
    t.say({ type: 'parallax-qa', questions: [{ text: 'Why?', votes: 3 }], pending: 0 })
    expect(t.box('ask').querySelector('.pp-qa-item').textContent).toBe('▲ 3Why?')
  })

  it('gives the graphs that plot a poll its answers as they come', () => {
    const t = run(deck(guess, demand), { join })
    const frame = t.win.document.querySelector('iframe[data-graph-id="g-1"]')
    const graph = { postMessage: vi.fn() }
    Object.defineProperty(frame, 'contentWindow', { value: graph, configurable: true })
    t.say({ type: 'parallax-poll-results', id: 'n1', values: [8, 3, 5], voters: 3, state: 'open' })
    expect(graph.postMessage).toHaveBeenLastCalledWith({ source: 'parallax-deck', type: 'graph-data',
      data: { a: { x: [3, 2, 1], y: [3, 5, 8], total: 3, version: 'live-1' } } }, '*')
    expect(t.box('n1').querySelectorAll('.pp-poll-bin').length).toBeGreaterThan(0)
    t.say({ type: 'parallax-poll-results', id: 'n1', values: [8, 3, 5], voters: 3, state: 'open' })
    expect(graph.postMessage).toHaveBeenCalledTimes(1)
    frame.dispatchEvent(new t.win.Event('load'))
    expect(graph.postMessage).toHaveBeenCalledTimes(2)
  })

  it('keeps a graph empty while its poll hides the answers', () => {
    const t = run(deck({ ...guess, showResults: 'closed' }, demand), { join })
    const frame = t.win.document.querySelector('iframe[data-graph-id="g-1"]')
    const graph = { postMessage: vi.fn() }
    Object.defineProperty(frame, 'contentWindow', { value: graph, configurable: true })
    t.say({ type: 'parallax-poll-results', id: 'n1', values: [4], voters: 1, state: 'open' })
    expect(graph.postMessage.mock.calls.at(-1)[0].data.a).toMatchObject({ x: [], y: [], note: 'Waiting for answers' })
    t.say({ type: 'parallax-poll-results', id: 'n1', values: [4], voters: 1, state: 'closed' })
    expect(graph.postMessage.mock.calls.at(-1)[0].data.a).toMatchObject({ x: [1], y: [4] })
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
    const words = { id: 'w1', state: 'open', words: [{ word: 'orbit', count: 2 }], pending: 1, voters: 3 }
    feed.onmessage({ data: JSON.stringify({ type: 'results', viewers: 5, polls: [words, { id: 'n1', state: 'open', values: [4], voters: 1 }] }) })
    expect(deckWin.postMessage).toHaveBeenCalledWith({ type: 'parallax-poll-results', ...words }, '*')
    expect(deckWin.postMessage).toHaveBeenLastCalledWith({ type: 'parallax-poll-results', id: 'n1', state: 'open', values: [4], voters: 1 }, '*')
    expect(document.body.textContent).toContain('5 viewers')
    expect(document.body.textContent).toContain('abc234')
    feed.onmessage({ data: JSON.stringify({ type: 'ended' }) })
    expect(feed.closed).toBe(true)
  })
})

describe('the presenter’s feed of votes', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers() })

  // The page around the deck, its feeds, and what the status check answers
  function around(status) {
    vi.useFakeTimers()
    document.body.innerHTML = ''
    const feeds = []
    vi.stubGlobal('EventSource', class {
      constructor(url) { this.url = url; this.readyState = 1; feeds.push(this) }
      close() { this.readyState = 2 }
    })
    const fetch = vi.fn(() => status())
    vi.stubGlobal('fetch', fetch)
    relayLiveSlides({ sessionId: 'abc234' }, { contentWindow: { postMessage: vi.fn() } })
    // As a browser does: 0 while it retries by itself, 2 once it has given up
    const fail = readyState => { const feed = feeds.at(-1); feed.readyState = readyState; feed.onerror?.() }
    return { feeds, fetch, fail }
  }

  it('is opened again after a gateway’s 502 closed it', async () => {
    const t = around(() => Promise.resolve({ status: 200 }))
    t.fail(2)
    await vi.advanceTimersByTimeAsync(5000)
    expect(t.fetch.mock.calls.map(c => c[0])).toEqual([`${window.location.origin}/api/live/abc234/status`])
    expect(t.feeds).toHaveLength(2)
    expect(t.feeds[1].url).toBe(t.feeds[0].url)
    // And hears the votes on the new one
    t.feeds[1].onmessage({ data: JSON.stringify({ type: 'results', viewers: 7, polls: [] }) })
    expect(document.body.textContent).toContain('7 viewers')
  })

  it('keeps trying while the server is down', async () => {
    const t = around(() => Promise.reject(new TypeError('Failed to fetch')))
    t.fail(2)
    await vi.advanceTimersByTimeAsync(5000)
    t.fail(2)
    await vi.advanceTimersByTimeAsync(5000)
    expect(t.feeds).toHaveLength(3)
  })

  it('is left to the browser while that is still retrying', async () => {
    const t = around(() => Promise.resolve({ status: 200 }))
    t.fail(0)
    await vi.advanceTimersByTimeAsync(60000)
    expect(t.fetch).not.toHaveBeenCalled()
    expect(t.feeds).toHaveLength(1)
  })

  it('stays closed once the session is gone', async () => {
    const t = around(() => Promise.resolve({ status: 404 }))
    t.fail(2)
    await vi.advanceTimersByTimeAsync(60000)
    expect(t.fetch).toHaveBeenCalledTimes(1)
    expect(t.feeds).toHaveLength(1)
  })
})
