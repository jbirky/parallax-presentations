// Audience polls in live sessions (services/live-sessions.js). The session
// itself is tested without a database; the routes, and what a restart keeps,
// against the Postgres in TEST_DATABASE_URL, as helpers.js describes (they're
// skipped without it).

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const { EventEmitter } = require('events')
const { DB, DB_UNVERIFIED, startCloudServer, until } = require('./helpers')
const { createLiveSessions, cleanPoll, publicPoll, clearing, partValue, LiveError, NETWORK_LIMITS } = require('../services/live-sessions')
const joinPage = require('../services/join-page')
const reviewPage = require('../services/review-page')
const { resultsCsv } = require('../services/live-results')

const quiz = { id: 'q1', question: 'Which curve slopes down?', options: ['Supply', 'Demand', 'Neither'], correct: [1] }
const survey = { id: 'p2', question: 'Pick your fruit', options: ['Strawberry', 'Blueberry'], multiple: true }
const guess = { id: 'n1', kind: 'number', question: 'The most you’d pay for a basket?', min: 0, max: 20, answer: null, prefix: '$', suffix: '' }
const phone = n => `voter-${String(n).padStart(12, '0')}`
const rating = { id: 'r1', kind: 'rating', question: 'How clear was that?', min: 1, max: 5, lowLabel: 'Not at all', highLabel: 'Very' }
const words = { id: 'w1', kind: 'words', question: 'One word for today?', maxAnswers: 2, moderate: true }
const stall = { id: 'm1', kind: 'market', question: 'Strawberries', min: 1, max: 10, prefix: '$', suffix: '' }
const asking = { id: 'qa1', title: 'Questions?', moderate: true }
const refused = (status, words) => err => err instanceof LiveError && err.status === status && words.test(err.message)

// A stream's response, keeping what's written to it
function fakeStream() {
  const sent = []
  const res = { setHeader() {}, flushHeaders() {}, end() { res.ended = true }, write: text => sent.push(text) }
  const req = new EventEmitter()
  const events = () => sent.filter(t => t.startsWith('data: ')).map(t => JSON.parse(t.slice(6)))
  return { res, req, sent, events, last: type => events().filter(e => e.type === type).at(-1) }
}

describe('a poll', () => {
  it('is checked before it opens', () => {
    assert.deepEqual(cleanPoll(quiz), { ...quiz, kind: 'choice', multiple: false, showResults: 'live' })
    assert.deepEqual(cleanPoll(guess), { ...guess, showResults: 'live' })
    assert.equal(cleanPoll({ ...guess, answer: 8 }).answer, 8)
    for (const bad of [{ ...guess, min: 20 }, { ...guess, max: '20' }, { ...guess, max: Infinity }, { ...guess, answer: 21 },
      { ...guess, prefix: 'x'.repeat(13) }]) {
      assert.throws(() => cleanPoll(bad), LiveError)
    }
    for (const bad of [null, { ...quiz, id: 'no spaces' }, { ...quiz, options: ['one'] }, { ...quiz, options: Array(11).fill('x') },
      { ...quiz, question: 'x'.repeat(501) }, { ...quiz, correct: [3] }, { ...quiz, correct: [1, 1] }]) {
      assert.throws(() => cleanPoll(bad), LiveError)
    }
  })

  it('takes ratings and word clouds as their limits allow', () => {
    assert.deepEqual(cleanPoll(rating), { ...rating, showResults: 'live' })
    assert.deepEqual(cleanPoll({ id: 'w2', kind: 'words', question: 'Q' }), { id: 'w2', kind: 'words', question: 'Q', maxAnswers: 3, moderate: true, showResults: 'live' })
    for (const bad of [{ ...rating, min: 2 }, { ...rating, max: 11 }, { ...rating, max: 1 }, { ...rating, lowLabel: 'x'.repeat(41) },
      { ...words, maxAnswers: 0 }, { ...words, maxAnswers: 6 }]) {
      assert.throws(() => cleanPoll(bad), LiveError)
    }
  })

  it('keeps its votes and answers from the audience until it may show them', () => {
    const poll = { ...cleanPoll(quiz), state: 'open', votes: new Map([['a', [1]], ['b', [0]]]) }
    assert.deepEqual(publicPoll(poll), { id: 'q1', kind: 'choice', question: quiz.question, options: quiz.options, multiple: false, state: 'open', quiz: true })
    assert.deepEqual(publicPoll({ ...poll, state: 'closed' }).counts, [1, 1, 0])
    assert.equal(publicPoll({ ...poll, state: 'closed' }).correct, undefined)
    assert.deepEqual(publicPoll({ ...poll, state: 'revealed' }).correct, [1])
  })
})

describe('a live session, in memory', () => {
  let live
  before(() => { live = createLiveSessions({ pingMs: 15, pushMs: 30, questionsMs: 20 }) })
  after(() => live.close())
  const start = plan => live.start({ presentationId: 'deck', userId: 'me', plan })

  it('takes one answer a phone, replaced by its next, while the poll is open', async () => {
    const s = await start('free')
    assert.match(s.code, /^[a-z2-9]{6}$/)
    await assert.rejects(live.vote(s, { poll: 'q1', voter: phone(1), choices: [0] }), refused(409, /isn’t open/))
    await live.setPoll(s, quiz, 'open')
    await live.vote(s, { poll: 'q1', voter: phone(1), choices: [0] })
    await live.vote(s, { poll: 'q1', voter: phone(1), choices: [1] })
    await live.vote(s, { poll: 'q1', voter: phone(2), choices: [1] })
    assert.deepEqual(live.view(s).poll, { id: 'q1', state: 'open', counts: [0, 2, 0], voters: 2 })
    // never the phone's id itself
    assert.equal([...s.voters].some(v => v.includes('voter-')), false)
    for (const choices of [[], [3], [0, 1], [1.5], 'x']) {
      await assert.rejects(live.vote(s, { poll: 'q1', voter: phone(3), choices }), LiveError)
    }
    await assert.rejects(live.vote(s, { poll: 'q1', voter: 'short', choices: [0] }), refused(400, /voter id/))
    await live.setPoll(s, quiz, 'closed')
    await assert.rejects(live.vote(s, { poll: 'q1', voter: phone(3), choices: [0] }), refused(409, /closed/))
  })

  it('takes several choices where the poll allows them, and keeps votes as the presenter moves on and back', async () => {
    const s = await start()
    await live.setPoll(s, survey, 'open')
    await live.vote(s, { poll: 'p2', voter: phone(1), choices: [1, 0] })
    await live.setPoll(s, null)
    await assert.rejects(live.vote(s, { poll: 'p2', voter: phone(2), choices: [0] }), refused(409, /isn’t open/))
    await live.setPoll(s, survey, 'open')
    assert.deepEqual(live.view(s).poll.counts, [1, 1])
    // new options start the votes again
    await live.setPoll(s, { ...survey, options: ['Cherry', 'Blueberry'] }, 'open')
    assert.deepEqual(live.view(s).poll.counts, [0, 0])
    await assert.rejects(live.setPoll(s, survey, 'paused'), LiveError)
  })

  it('stops at its plan’s number of voters, but lets them change their answers', async () => {
    const s = await start('free')
    assert.equal(s.maxVoters, 50)
    assert.equal((await start('pro')).maxVoters, 500)
    await live.setPoll(s, quiz, 'open')
    for (let n = 0; n < 50; n++) await live.vote(s, { poll: 'q1', voter: phone(n), choices: [1] })
    await assert.rejects(live.vote(s, { poll: 'q1', voter: phone(50), choices: [1] }), refused(403, /50 people/))
    await live.vote(s, { poll: 'q1', voter: phone(0), choices: [2] })
    assert.deepEqual(live.view(s).poll.counts, [0, 49, 1])
  })

  it('tells the audience the question and the presenter the votes, a little while apart, with a ping to keep streams open', async () => {
    const s = await start()
    const viewer = fakeStream(), presenter = fakeStream()
    live.watch(s, viewer.req, viewer.res)
    live.present(s, presenter.req, presenter.res)
    assert.deepEqual(viewer.last('init'), { type: 'init', currentSlide: 0, unlocked: [0], viewers: 1, poll: null, qa: null })
    await live.setPoll(s, quiz, 'open')
    assert.equal(viewer.last('poll').poll.question, quiz.question)
    assert.equal('correct' in viewer.last('poll').poll, false)
    const before = presenter.events().length
    for (let n = 0; n < 10; n++) await live.vote(s, { poll: 'q1', voter: phone(n), choices: [1] })
    await until(() => presenter.last('results')?.poll?.voters === 10, 'the votes to reach the presenter')
    assert.ok(presenter.events().length - before < 5, 'votes were sent together')
    // the audience isn't told of every vote or arrival
    assert.deepEqual([...new Set(viewer.events().map(e => e.type))], ['init', 'poll'])
    await until(() => viewer.sent.includes(': ping\n\n') && presenter.sent.includes(': ping\n\n'), 'a ping')
    viewer.req.emit('close')
    await until(() => presenter.last('results').viewers === 0, 'the viewer to leave')
    await live.end(s)
    assert.equal(presenter.last('ended').type, 'ended')
    assert.equal(presenter.res.ended, true)
    assert.equal(await live.get(s.code), null)
  })

  it('takes a number within a number poll’s range, shows the presenter them sorted, and the audience their median once closed', async () => {
    const s = await start()
    const quizzed = { ...guess, answer: 9 }
    await live.setPoll(s, quizzed, 'open')
    const vote = (n, value) => live.vote(s, { poll: 'n1', voter: phone(n), value })
    for (const bad of [undefined, '8', NaN, -1, 20.5]) await assert.rejects(vote(1, bad), refused(400, /from 0 to 20/))
    await assert.rejects(live.vote(s, { poll: 'n1', voter: phone(1), choices: [0] }), refused(400, /from 0 to 20/))
    assert.deepEqual(await vote(1, 12), { value: 12 })
    await vote(2, 3.1234567891)
    await vote(3, 8)
    await vote(1, 10)
    assert.deepEqual(live.view(s).poll, { id: 'n1', state: 'open', values: [3.123457, 8, 10], voters: 3 })
    assert.deepEqual(publicPoll(s.polls.get('n1')), { id: 'n1', kind: 'number', question: guess.question, min: 0, max: 20, prefix: '$', suffix: '', state: 'open', quiz: true })
    await live.setPoll(s, quizzed, 'closed')
    const closed = publicPoll(s.polls.get('n1'))
    assert.deepEqual([closed.voters, closed.median, closed.answer], [3, 8, undefined])
    await live.setPoll(s, quizzed, 'revealed')
    assert.equal(publicPoll(s.polls.get('n1')).answer, 9)
    // a new range starts the answers again; a new right answer doesn’t
    await live.setPoll(s, { ...quizzed, answer: 10 }, 'open')
    assert.equal(live.view(s).poll.voters, 3)
    await live.setPoll(s, { ...quizzed, max: 30 }, 'open')
    assert.equal(live.view(s).poll.voters, 0)
  })

  it('takes a rating on the scale, and shows its average once closed', async () => {
    const s = await start()
    await live.setPoll(s, rating, 'open')
    const vote = (n, value) => live.vote(s, { poll: 'r1', voter: phone(n), value })
    for (const bad of [0, 6, 2.5, '4']) await assert.rejects(vote(1, bad), refused(400, /from 1 to 5/))
    assert.deepEqual(await vote(1, 4), { value: 4 })
    await vote(2, 5)
    assert.deepEqual(live.view(s).poll, { id: 'r1', state: 'open', values: [4, 5], voters: 2 })
    assert.equal('mean' in publicPoll(s.polls.get('r1')), false)
    await live.setPoll(s, rating, 'closed')
    assert.equal(publicPoll(s.polls.get('r1')).mean, 4.5)
  })

  it('shows typed words to the room only once the presenter approves them', async () => {
    const s = await start()
    const viewer = fakeStream(), presenter = fakeStream()
    live.watch(s, viewer.req, viewer.res)
    live.present(s, presenter.req, presenter.res)
    await live.setPoll(s, words, 'open')
    const vote = (n, list) => live.vote(s, { poll: 'w1', voter: phone(n), words: list })
    for (const bad of [[], ['a', 'b', 'c'], [' '], ['x'.repeat(41)], [3], 'orbit']) await assert.rejects(vote(1, bad), LiveError)
    // spaces single, control and direction characters gone, each once
    assert.deepEqual(await vote(1, ['  Grav\u0007ity   waves\u202e ', 'grav ity waves']), { words: ['Grav ity waves'] })
    assert.deepEqual(await vote(1, ['Orbit', 'orbit']), { words: ['Orbit'] })
    await vote(2, ['orbit', 'moon'])
    await vote(3, ['ORBIT'])
    assert.deepEqual(live.view(s).poll, { id: 'w1', state: 'open', words: [], pending: 2, voters: 3 })
    assert.deepEqual(live.reviewView(s).polls[0].words.map(w => [w.key, w.word, w.count, w.status]), [['orbit', 'ORBIT', 3, 'pending'], ['moon', 'moon', 1, 'pending']])

    await live.review(s, { poll: 'w1', words: ['orbit', 'nothing'], status: 'approved' })
    await live.review(s, { poll: 'w1', words: ['moon'], status: 'hidden' })
    assert.deepEqual(live.view(s).poll, { id: 'w1', state: 'open', words: [{ word: 'ORBIT', count: 3 }], pending: 0, voters: 3 })
    await until(() => presenter.events().some(e => e.poll?.words?.length === 1), 'the presenter to hear')
    // an approved word stays so as more send it; a taken-back one waits again
    await vote(4, ['Orbit'])
    assert.equal(live.view(s).poll.words[0].count, 4)
    await live.review(s, { poll: 'w1', words: ['moon'], status: 'pending' })
    assert.equal(live.view(s).poll.pending, 1)

    await live.setPoll(s, words, 'closed')
    assert.deepEqual(viewer.last('poll').poll.words, [{ word: 'Orbit', count: 4 }])
    await live.review(s, { poll: 'w1', words: ['moon'], status: 'approved' })
    assert.equal(viewer.last('poll').poll.words.length, 2)
    await assert.rejects(live.review(s, { poll: 'q1', words: ['moon'], status: 'approved' }), refused(404, /takes no words/))
    await assert.rejects(live.review(s, { poll: 'w1', words: ['moon'], status: 'loved' }), refused(400, /approved, hidden, pending/))

    assert.equal(live.canModerate(s, s.moderatorToken), true)
    for (const token of [undefined, '', 'x'.repeat(24)]) assert.equal(live.canModerate(s, token), false)

    // unreviewed clouds show words as they come, hidden ones aside
    await live.setPoll(s, { ...words, id: 'w3', moderate: false }, 'open')
    await live.vote(s, { poll: 'w3', voter: phone(1), words: ['now', 'later'] })
    await live.review(s, { poll: 'w3', words: ['later'], status: 'hidden' })
    assert.deepEqual(live.view(s).poll.words, [{ word: 'now', count: 1 }])
  })

  it('writes a session’s answers as CSV, sorted, with formulas defused', () => {
    const polls = [
      { kind: 'choice', question: 'Pick, "one"', options: ['=SUM(A1)', 'Pear'], votes: new Map([['a', [1]], ['b', [0]]]) },
      { kind: 'number', question: '-How low?', votes: new Map([['a', 3], ['b', -4]]) },
      { kind: 'words', question: 'Word?', moderate: true, review: { zed: 'approved' }, votes: new Map([['a', ['Zed']], ['b', ['+1', 'ant']]]) },
    ]
    const csv = resultsCsv(polls)
    assert.equal(csv.charCodeAt(0), 0xfeff)
    assert.deepEqual(csv.slice(1).trimEnd().split('\r\n'), [
      'question_number,question,type,answer,review,upvotes,private_value',
      `1,"Pick, ""one""",options,'=SUM(A1),,,`,
      '1,"Pick, ""one""",options,Pear,,,',
      `2,'-How low?,number,-4,,,`,
      `2,'-How low?,number,3,,,`,
      `3,Word?,words,'+1,pending,,`,
      '3,Word?,words,ant,pending,,',
      '3,Word?,words,Zed,approved,,',
    ])
  })

  it('matches a market’s highest offers with its lowest prices, at a price in the middle', () => {
    assert.deepEqual(clearing([5, 8, 4], [3, 6, 4.5]), { trades: 2, price: 4.75 })
    assert.deepEqual(clearing([9, 8, 7], [2, 3, 4]), { trades: 3, price: 5.5 })
    assert.deepEqual(clearing([5, 5], [3, 6]), { trades: 1, price: 5 })
    assert.deepEqual(clearing([2], [3]), { trades: 0, price: null })
    assert.deepEqual(clearing([], [3]), { trades: 0, price: null })
  })

  it('makes phones buyers and sellers in turn, keeps their offers within their values, and says what they earned', async () => {
    const s = await start()
    await assert.rejects(live.trade(s, { poll: 'm1', voter: phone(1) }), refused(404, /no such market/))
    await live.setPoll(s, stall, 'open')
    const parts = []
    for (let n = 1; n <= 6; n++) parts.push(await live.trade(s, { poll: 'm1', voter: phone(n) }))
    assert.deepEqual(parts.map(p => p.role), ['buyer', 'seller', 'buyer', 'seller', 'buyer', 'seller'])
    assert.ok(parts.every(p => p.value >= 1 && p.value <= 10 && p.order === null))
    // spread over the range, so no two of a kind alike
    for (const role of ['buyer', 'seller']) assert.equal(new Set(parts.filter(p => p.role === role).map(p => p.value)).size, 3)
    // the same part again
    assert.deepEqual(await live.trade(s, { poll: 'm1', voter: phone(1) }), parts[0])
    const order = (n, value) => live.vote(s, { poll: 'm1', voter: phone(n), value })
    await assert.rejects(order(1, parts[0].value + 0.1), refused(400, /up to your value/))
    await assert.rejects(order(2, parts[1].value - 0.1), refused(400, /from your cost/))
    await assert.rejects(order(9, 5), refused(409, /Get your part/))
    // everyone offers their own value or cost
    for (let n = 1; n <= 6; n++) await order(n, parts[n - 1].value)
    assert.deepEqual(Object.keys(live.view(s).poll).sort(), ['buyers', 'id', 'sellers', 'state', 'voters'])
    assert.equal('price' in publicPoll(s.polls.get('m1')), false)

    await live.setPoll(s, stall, 'closed')
    const closed = live.view(s).poll
    assert.equal(closed.bids.length, 3)
    assert.equal('buyerValues' in closed, false)
    const mine = await live.trade(s, { poll: 'm1', voter: phone(1) })
    assert.equal(mine.price, closed.price)
    if (mine.traded) assert.equal(mine.profit, Math.round((parts[0].value - closed.price) * 100) / 100)
    await assert.rejects(live.trade(s, { poll: 'm1', voter: phone(8) }), refused(409, /closed/))
    await live.setPoll(s, stall, 'revealed')
    const shown = live.view(s).poll
    assert.equal(shown.efficiency, shown.eqTrades ? 1 : null)
    assert.equal(shown.eqPrice, closed.price)
  })

  it('takes questions all session, shows them once approved, the most upvoted first, until answered', async () => {
    const s = await live.start({ presentationId: 'deck', userId: 'me', plan: 'free', qa: asking })
    const viewer = fakeStream()
    live.watch(s, viewer.req, viewer.res)
    assert.deepEqual(viewer.last('init').qa, { title: 'Questions?', questions: [] })
    const first = await live.ask(s, { voter: phone(1), text: '  Why is the\nsky  blue? ' })
    const second = await live.ask(s, { voter: phone(2), text: 'And at sunset?' })
    assert.equal(first.status, 'pending')
    assert.deepEqual(live.view(s).qa, { questions: [], pending: 2 })
    await assert.rejects(live.upvote(s, { voter: phone(3), question: first.id }), refused(409, /isn’t up/))
    await live.review(s, { questions: [first.id, second.id, 'nope'], status: 'approved' })
    await live.upvote(s, { voter: phone(3), question: second.id })
    await live.upvote(s, { voter: phone(3), question: second.id })
    assert.deepEqual(await live.upvote(s, { voter: phone(4), question: second.id }), { votes: 2, on: true })
    assert.deepEqual(await live.upvote(s, { voter: phone(4), question: second.id, on: false }), { votes: 1, on: false })
    assert.deepEqual(live.view(s).qa.questions, [{ text: 'And at sunset?', votes: 1 }, { text: 'Why is the sky blue?', votes: 0 }])
    await until(() => viewer.last('qa')?.qa.questions.length === 2 && viewer.last('qa').qa.questions[0].votes === 1, 'the phones to hear')
    assert.equal(viewer.sent.some(t => t.includes(phone(1))), false)
    await live.review(s, { questions: [second.id], status: 'answered' })
    assert.deepEqual(live.view(s).qa.questions.map(q => q.text), ['Why is the sky blue?'])
    await until(() => viewer.last('qa').qa.questions.at(-1).answered, 'the answered one to be marked')
    for (const bad of [{ text: ' ' }, { text: 'x'.repeat(281) }, {}]) await assert.rejects(live.ask(s, { voter: phone(5), ...bad }), LiveError)
    for (let n = 0; n < 5; n++) await live.ask(s, { voter: phone(6), text: `q${n}` })
    await assert.rejects(live.ask(s, { voter: phone(6), text: 'one more' }), refused(429, /waiting or showing already/))
    // a session of a deck without a Q&A takes none
    await assert.rejects(live.ask(await start(), { voter: phone(1), text: 'Hi?' }), refused(404, /no questions/))
  })

  it('limits the new phones and questions one network adds to a session, however many ids it makes up', async () => {
    const s = await live.start({ presentationId: 'deck', userId: 'me', plan: 'pro', qa: { ...asking, moderate: false } })
    const { join, ask } = NETWORK_LIMITS
    // questions, five a phone, until the network's run out
    for (let n = 0; n < ask.max; n++) await live.ask(s, { voter: phone(1000 + Math.floor(n / 5)), text: `Question ${n}` }, 'net-a')
    await assert.rejects(live.ask(s, { voter: phone(2000), text: 'One more' }, 'net-a'), refused(429, /questions/))
    assert.equal(s.questions.size, ask.max)
    // another network's phones ask as before
    await live.ask(s, { voter: phone(2001), text: 'A real question' }, 'net-b')
    // new phones, until the network's run out (its askers among them); those
    // already counted vote on
    await live.setPoll(s, quiz, 'open')
    for (let n = ask.max / 5; n < join.max; n++) await live.vote(s, { poll: 'q1', voter: phone(3000 + n), choices: [0] }, 'net-a')
    await assert.rejects(live.vote(s, { poll: 'q1', voter: phone(4000), choices: [0] }, 'net-a'), refused(429, /network/))
    await assert.rejects(live.upvote(s, { voter: phone(4001), question: [...s.questions.keys()][0] }, 'net-a'), refused(429, /network/))
    await live.vote(s, { poll: 'q1', voter: phone(1000), choices: [1] }, 'net-a')
    await live.vote(s, { poll: 'q1', voter: phone(4003), choices: [1] }, 'net-b')
    // and again once the time's up
    for (const used of s.networks.values()) used.at -= ask.ms
    await live.vote(s, { poll: 'q1', voter: phone(4000), choices: [0] }, 'net-a')
    await live.ask(s, { voter: phone(4000), text: 'Later' }, 'net-a')
  })

  it('draws market values from the session’s secret, not from the code and poll alone', () => {
    const poll = { id: 'm1', min: 0, max: 1000 }
    const values = seed => [0, 1, 2, 3].map(n => partValue(seed, poll, 'buyer', n))
    assert.deepEqual(values('secret-1:abcdef'), values('secret-1:abcdef'))
    assert.notDeepEqual(values('secret-1:abcdef'), values(':abcdef'))
    assert.notDeepEqual(values('secret-1:abcdef'), values('secret-2:abcdef'))
    assert.ok(values('secret-1:abcdef').every(v => v >= 0 && v <= 1000))
  })

  it('tells the presenter of every poll with news, whichever is open', async () => {
    const s = await start()
    const presenter = fakeStream()
    live.present(s, presenter.req, presenter.res)
    await live.setPoll(s, guess, 'open')
    await live.vote(s, { poll: 'n1', voter: phone(1), value: 5 })
    await live.setPoll(s, quiz, 'open')
    // the one left behind, whose last vote may not have been sent yet
    await until(() => presenter.events().some(e => e.poll?.id === 'q1' && e.polls.some(p => p.id === 'n1' && p.values.length === 1)), 'the number poll’s answers')
    // a window that connects later hears them all
    const later = fakeStream()
    live.present(s, later.req, later.res)
    assert.deepEqual(later.last('results').polls.map(p => p.id), ['n1', 'q1'])
  })

  it('has no session for what isn’t a code', async () => {
    for (const code of [undefined, '', 'ABCDEF', '../etc', 'zzzzzz']) assert.equal(await live.get(code), null)
  })
})

describe('the phone’s page', () => {
  it('is one page for every session, as the review page is, whose scripts parse and write no HTML', () => {
    for (const html of [joinPage(), reviewPage()]) {
      assert.match(html, /<meta name="viewport"/)
      const script = /<script>([\s\S]*)<\/script>/.exec(html)[1]
      assert.doesNotThrow(() => new Function(script))
      assert.doesNotMatch(script, /innerHTML|insertAdjacentHTML|document\.write/)
    }
  })
})

// Reads a stream of server-sent events from the server
async function listen(url, headers = {}) {
  const abort = new AbortController()
  const res = await fetch(url, { headers, signal: abort.signal })
  const events = []
  if (res.ok) {
    ;(async () => {
      let buffer = ''
      for await (const chunk of res.body) {
        buffer += Buffer.from(chunk).toString()
        let end
        while ((end = buffer.indexOf('\n\n')) >= 0) {
          const block = buffer.slice(0, end)
          buffer = buffer.slice(end + 2)
          if (block.startsWith('data: ')) events.push(JSON.parse(block.slice(6)))
        }
      }
    })().catch(() => {})
  }
  return { status: res.status, events, close: () => abort.abort(), next: (match, what) => until(() => events.find(match), what) }
}

describe('live polls over the server', { skip: DB ? false : 'TEST_DATABASE_URL is not set' }, () => {
  let t, call, owner, stranger, deck, storage
  const streams = []
  const open = async (...args) => { const s = await listen(...args); streams.push(s); return s }

  before(async () => {
    t = await startCloudServer()
    call = t.call
    ;[owner, stranger] = ['owner', 'stranger'].map(t.user)
    for (const who of [owner, stranger]) assert.equal((await call(who, 'GET', '/api/me')).status, 200)
    deck = await t.createDeck(owner, 'Polled talk', {
      slides: [{ id: 's1', elements: [{ id: 'q1', type: 'poll', x: 0, y: 0, width: 800, height: 400, ...quiz }] }],
    })
    const PgStorage = require('../storage/pg-storage')
    storage = new PgStorage(DB_UNVERIFIED)
  })

  after(async () => {
    for (const s of streams) s.close()
    await storage?.pool.end()
    await t?.stop()
  })

  it('runs a poll from the owner’s presenter window to phones that aren’t signed in, and back', async () => {
    assert.equal((await call(stranger, 'POST', `/api/presentations/${deck}/live/start`)).status, 404)
    const started = (await call(owner, 'POST', `/api/presentations/${deck}/live/start`)).body
    assert.equal(started.joinUrl, `/j/${started.sessionId}`)
    assert.equal(started.maxVoters, 50)
    const at = `/api/live/${started.sessionId}`

    const phoneFeed = await open(t.base + `${at}/stream`)
    assert.equal(phoneFeed.status, 200)
    await phoneFeed.next(e => e.type === 'init', 'the phone to join')
    // only the presenter opens polls and hears votes
    assert.equal((await call(stranger, 'POST', `${at}/poll`, { poll: quiz, state: 'open' })).status, 404)
    assert.equal((await call(null, 'POST', `${at}/poll`, { poll: quiz, state: 'open' })).status, 401)
    assert.equal((await open(t.base + `${at}/presenter`, { 'X-Test-User': stranger })).status, 404)
    const presenter = await open(t.base + `${at}/presenter`, { 'X-Test-User': owner })

    assert.equal((await call(owner, 'POST', `${at}/poll`, { poll: quiz, state: 'open' })).status, 200)
    const asked = await phoneFeed.next(e => e.type === 'poll' && e.poll, 'the question')
    assert.deepEqual(asked.poll.options, quiz.options)
    assert.equal(asked.poll.correct, undefined)

    const vote = (n, choices) => call(null, 'POST', `${at}/vote`, { poll: 'q1', voter: phone(n), choices })
    assert.deepEqual((await vote(1, [1])).body, { choices: [1] })
    assert.equal((await vote(2, [0])).status, 200)
    assert.equal((await vote(2, [1])).status, 200)
    assert.equal((await vote(3, [7])).status, 400)
    await presenter.next(e => e.poll?.voters === 2 && e.poll.counts[1] === 2, 'both votes')

    // a restart keeps the session, its question and its votes
    const restarted = createLiveSessions({ storage })
    const again = await restarted.get(started.sessionId)
    assert.deepEqual(restarted.view(again).poll, { id: 'q1', state: 'open', counts: [0, 2, 0], voters: 2 })
    assert.equal(again.userId, await t.userId(owner))
    await restarted.vote(again, { poll: 'q1', voter: phone(2), choices: [2] })
    assert.deepEqual(restarted.view(again).poll.counts, [0, 1, 1])
    restarted.close()

    assert.equal((await call(owner, 'POST', `${at}/poll`, { poll: quiz, state: 'revealed' })).status, 200)
    const shown = await phoneFeed.next(e => e.poll?.state === 'revealed', 'the answer')
    assert.deepEqual(shown.poll.correct, [1])
    assert.equal((await vote(1, [0])).status, 409)
    assert.equal((await call(owner, 'POST', `${at}/poll`, { poll: null })).status, 200)
    await phoneFeed.next(e => e.type === 'poll' && e.poll === null, 'the question to leave')

    // the audience's copy of the deck: the question, where to answer, and no answer
    const page = await (await fetch(`${t.base}/live/${started.sessionId}`)).text()
    assert.ok(page.includes(quiz.question))
    assert.ok(page.includes(`/j/${started.sessionId}`))
    assert.doesNotMatch(page, /"correct":\[1\]|data-poll-step=/)
    assert.equal((await fetch(`${t.base}/j/${started.sessionId}`)).status, 200)

    assert.equal((await call(stranger, 'POST', `/api/presentations/${deck}/live/stop`, { sessionId: started.sessionId })).status, 404)
    assert.equal((await call(owner, 'POST', `/api/presentations/${deck}/live/stop`, { sessionId: started.sessionId })).status, 200)
    await phoneFeed.next(e => e.type === 'ended', 'the end')
    assert.equal((await call(null, 'GET', `${at}/status`)).status, 404)
    assert.equal((await vote(1, [0])).status, 404)
  })

  it('shows a translated deck in the viewer’s language, with a menu of its languages, and its polls on phones in theirs', async () => {
    const { textHash } = require('../mcp/shared')
    const tr = (t, source) => ({ t, s: textHash(source) })
    const translated = await t.createDeck(owner, 'Talk', {
      lang: 'en', languages: ['es'],
      i18n: { es: { title: tr('Charla', 'Talk') } },
      slides: [{ id: 's1', elements: [{
        id: 'q9', type: 'poll', x: 0, y: 0, width: 800, height: 400, ...quiz, id: 'q9',
        i18n: { es: { question: tr('¿Qué curva baja?', quiz.question), 'options.0': tr('Oferta', 'Supply'), 'options.1': tr('Demanda', 'Demand'), 'options.2': tr('Ninguna', 'Neither') } },
      }] }],
    })
    const { token } = (await call(owner, 'POST', `/api/presentations/${translated}/share`)).body

    // ?lang= shows that language, puts a menu of both, and remembers the pick
    const picked = await fetch(`${t.base}/share/${token}?lang=es`)
    const html = await picked.text()
    assert.match(html, /<title>Charla<\/title>/)
    assert.match(html, /id="lang-menu"/)
    assert.match(html, /aria-checked="true" data-lang="es" href="\/share\/[^"?]+\?lang=es"/)
    assert.match(html, /<span lang="en">English<\/span>/)
    const cookie = picked.headers.get('set-cookie')
    assert.match(cookie, new RegExp(`^parallax_deck_lang_${translated}=es;`))
    // The pick holds over the viewer's own language
    const again = await (await fetch(`${t.base}/share/${token}`, { headers: { cookie: cookie.split(';')[0], 'accept-language': 'en' } })).text()
    assert.match(again, /<title>Charla<\/title>/)
    assert.match(await (await fetch(`${t.base}/share/${token}`, { headers: { 'accept-language': 'en' } })).text(), /<title>Talk<\/title>/)
    assert.equal((await fetch(`${t.base}/share/${token}`)).headers.get('set-cookie'), null)

    // Phones: their page in their language, and the deck's polls in theirs
    const started = (await call(owner, 'POST', `/api/presentations/${translated}/live/start`)).body
    const join = await (await fetch(`${t.base}/j/${started.sessionId}`, { headers: { 'accept-language': 'es-MX,es;q=0.9' } })).text()
    assert.match(join, /<html lang="es">/)
    const texts = (await call(null, 'GET', `/api/live/${started.sessionId}/texts?lang=es`)).body
    assert.deepEqual(texts, { lang: 'es', polls: { q9: { question: '¿Qué curva baja?', options: ['Oferta', 'Demanda', 'Ninguna'] } } })
    const asWritten = (await call(null, 'GET', `/api/live/${started.sessionId}/texts?lang=en`)).body
    assert.equal(asWritten.polls.q9.question, quiz.question)
    // A deck that isn't translated has none
    const plain = (await call(owner, 'POST', `/api/presentations/${deck}/live/start`)).body
    assert.deepEqual((await call(null, 'GET', `/api/live/${plain.sessionId}/texts`)).body, { lang: null, polls: {} })
    assert.doesNotMatch(await (await fetch(`${t.base}/live/${plain.sessionId}`)).text(), /id="lang-menu"/)
    assert.match(await (await fetch(`${t.base}/live/${started.sessionId}?lang=es`)).text(), /id="lang-menu"/)
    for (const s of [started, plain]) await call(owner, 'POST', `/api/presentations/${s === started ? translated : deck}/live/stop`, { sessionId: s.sessionId })
  })

  it('stays ended when requests come as it ends', async () => {
    for (let i = 0; i < 10; i++) {
      const { body: { sessionId } } = await call(owner, 'POST', `/api/presentations/${deck}/live/start`)
      let stopping = true
      const asking = Promise.all([1, 2, 3].map(async () => {
        while (stopping) await fetch(`${t.base}/api/live/${sessionId}/status`).then(r => r.text())
      }))
      const stop = await call(owner, 'POST', `/api/presentations/${deck}/live/stop`, { sessionId })
      stopping = false
      await asking
      assert.equal(stop.status, 200)
      assert.equal((await call(null, 'GET', `/api/live/${sessionId}/status`)).status, 404)
    }
  })

  it('keeps questions, upvotes and market parts across a restart, and gives them back in the results', async () => {
    const asked = await t.createDeck(owner, 'Market talk', {
      slides: [{ id: 's1', elements: [{ type: 'poll', x: 0, y: 0, width: 800, height: 400, ...stall }, { id: 'qa1', type: 'poll', kind: 'qa', question: 'Ask me', x: 0, y: 0, width: 400, height: 300 }] }],
    })
    const started = (await call(owner, 'POST', `/api/presentations/${asked}/live/start`)).body
    const at = `/api/live/${started.sessionId}`
    await call(owner, 'POST', `${at}/poll`, { poll: stall, state: 'open' })
    const part = (await call(null, 'POST', `${at}/market`, { poll: 'm1', voter: phone(1) })).body
    assert.equal(part.role, 'buyer')
    assert.equal((await call(null, 'POST', `${at}/vote`, { poll: 'm1', voter: phone(1), value: part.value })).status, 200)
    const q = (await call(null, 'POST', `${at}/ask`, { voter: phone(2), text: 'Who sets the price?' })).body
    const review = body => fetch(t.base + `${at}/review`, { method: 'POST', headers: { 'X-Review-Token': started.reviewToken, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    assert.equal((await review({ questions: [q.id], status: 'approved' })).status, 200)
    assert.equal((await call(null, 'POST', `${at}/upvote`, { voter: phone(3), question: q.id })).status, 200)

    const restarted = createLiveSessions({ storage })
    const again = await restarted.get(started.sessionId)
    assert.deepEqual(restarted.view(again).qa, { questions: [{ text: 'Who sets the price?', votes: 1 }], pending: 0 })
    assert.deepEqual(await restarted.trade(again, { poll: 'm1', voter: phone(1) }), { ...part, order: part.value })
    assert.equal((await restarted.trade(again, { poll: 'm1', voter: phone(4) })).role, 'seller')
    restarted.close()

    await call(owner, 'POST', `/api/presentations/${asked}/live/stop`, { sessionId: started.sessionId })
    const { sessions } = (await call(owner, 'GET', `/api/presentations/${asked}/live/sessions`)).body
    const session = sessions.find(s => s.code === started.sessionId)
    assert.deepEqual(session.polls.map(p => [p.kind, p.question]), [['market', 'Strawberries'], ['qa', 'Ask me']])
    assert.deepEqual([session.polls[0].buyers, session.polls[0].trades], [1, 0])
    assert.deepEqual(session.polls[1].questions, [{ text: 'Who sets the price?', votes: 1, status: 'approved' }])
    const file = await (await fetch(`${t.base}/api/presentations/${asked}/live/sessions/${started.sessionId}/results.csv`, { headers: { 'X-Test-User': owner } })).text()
    assert.ok(file.includes(`1,Strawberries,market buyer,${part.value},,,${part.value}`), file)
    assert.ok(file.includes('2,Ask me,question,Who sets the price?,approved,1,'), file)
  })

  it('lets the review page’s token holder review words, and the owner read a session’s results afterwards', async () => {
    const started = (await call(owner, 'POST', `/api/presentations/${deck}/live/start`)).body
    assert.match(started.reviewToken, /^[A-Za-z0-9_-]{24}$/)
    const at = `/api/live/${started.sessionId}`
    await call(owner, 'POST', `${at}/poll`, { poll: words, state: 'open' })
    assert.equal((await call(null, 'POST', `${at}/vote`, { poll: 'w1', voter: phone(1), words: ['Tides', 'moon'] })).status, 200)
    await call(owner, 'POST', `${at}/poll`, { poll: rating, state: 'open' })
    assert.equal((await call(null, 'POST', `${at}/vote`, { poll: 'r1', voter: phone(1), value: 4 })).status, 200)

    const review = (token, body) => fetch(t.base + `${at}/review`, {
      method: body ? 'POST' : 'GET', headers: { 'X-Review-Token': token, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body),
    })
    assert.equal((await review('wrong')).status, 404)
    // signing in as the owner isn't enough: it's the link's token
    assert.equal((await call(owner, 'GET', `${at}/review`)).status, 404)
    const listed = await (await review(started.reviewToken)).json()
    assert.deepEqual(listed.polls[0].words.map(w => w.status), ['pending', 'pending'])
    assert.equal((await review(started.reviewToken, { poll: 'w1', words: ['tides'], status: 'approved' })).status, 200)
    await review(started.reviewToken, { poll: 'w1', words: ['moon'], status: 'hidden' })
    assert.equal((await fetch(`${t.base}/m/${started.sessionId}`)).status, 200)

    // a restart keeps the token and what was said of the words
    const restarted = createLiveSessions({ storage })
    const again = await restarted.get(started.sessionId)
    assert.equal(restarted.canModerate(again, started.reviewToken), true)
    assert.deepEqual(restarted.reviewView(again).polls[0].words.map(w => [w.word, w.status]), [['moon', 'hidden'], ['Tides', 'approved']])
    restarted.close()

    await call(owner, 'POST', `/api/presentations/${deck}/live/stop`, { sessionId: started.sessionId })
    assert.equal((await review(started.reviewToken)).status, 404)
    assert.equal((await call(stranger, 'GET', `/api/presentations/${deck}/live/sessions`)).status, 404)
    const { sessions } = (await call(owner, 'GET', `/api/presentations/${deck}/live/sessions`)).body
    const session = sessions.find(s => s.code === started.sessionId)
    assert.equal(session.running, false)
    assert.deepEqual(session.polls.map(p => [p.id, p.kind, p.voters]), [['w1', 'words', 1], ['r1', 'rating', 1]])
    assert.deepEqual(session.polls[1].counts, [0, 0, 0, 1, 0])

    const csvAt = `/api/presentations/${deck}/live/sessions/${started.sessionId}/results.csv`
    assert.equal((await call(stranger, 'GET', csvAt)).status, 404)
    const file = await fetch(t.base + csvAt, { headers: { 'X-Test-User': owner } })
    assert.match(file.headers.get('content-disposition'), new RegExp(`poll-results-${started.sessionId}\\.csv`))
    const text = await file.text()
    assert.ok(text.includes('One word for today?,words,Tides,approved'))
    assert.ok(text.includes('How clear was that?,rating,4,'))
    assert.equal((await call(owner, 'GET', `/api/presentations/${deck}/live/sessions/zzzzzz/results.csv`)).status, 404)
  })

  it('keeps a number poll’s answers across a restart', async () => {
    const live = createLiveSessions({ storage })
    const s = await live.start({ presentationId: deck, userId: await t.userId(owner), plan: 'free' })
    await live.setPoll(s, guess, 'open')
    await live.vote(s, { poll: 'n1', voter: phone(1), value: 7.5 })
    await live.vote(s, { poll: 'n1', voter: phone(2), value: 0 })
    const restarted = createLiveSessions({ storage })
    const again = await restarted.get(s.code)
    assert.deepEqual(restarted.view(again).poll, { id: 'n1', state: 'open', values: [0, 7.5], voters: 2 })
    await restarted.vote(again, { poll: 'n1', voter: phone(2), value: 4 })
    assert.deepEqual(restarted.view(again).poll.values, [4, 7.5])
    live.close()
    restarted.close()
  })

  it('deletes sessions, their polls and votes after 30 days', async () => {
    const live = createLiveSessions({ storage })
    const s = await live.start({ presentationId: deck, userId: await t.userId(owner), plan: 'free' })
    await live.setPoll(s, quiz, 'open')
    await live.vote(s, { poll: 'q1', voter: phone(9), choices: [0] })
    const count = async () => (await t.pool.query('SELECT COUNT(*)::int AS n FROM live_votes WHERE code = $1', [s.code])).rows[0].n
    await live.sweep()
    assert.equal(await count(), 1)
    await t.pool.query("UPDATE live_sessions SET started_at = NOW() - INTERVAL '31 days' WHERE code = $1", [s.code])
    assert.ok(await live.sweep() >= 1)
    assert.equal(await count(), 0)
    live.close()
  })
})
