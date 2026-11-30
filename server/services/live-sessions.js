// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// Live presenting, in the cloud version: sessions and their polls. A session
// has a six-character code, which its audience uses without signing in, to
// follow the slides (/live/<code>) or to answer polls on a phone
// (/j/<code>). The presenter's window says which slide shows and which poll
// is open, and hears the votes. A poll takes options picked from its list, a
// number, a point on a rating scale, or words, which the presenter can approve
// on a review page opened with the session's secret (services/review-page.js)
// before they show. Sessions, polls and votes are kept in the database
// (migrations 044 to 046), so a restart doesn't lose them, and a presenter can
// read them afterwards; without it, in memory only.

const crypto = require('crypto')

// No letters or digits that read as each other (i, l, 1, o, 0)
const CODE_CHARS = 'abcdefghjkmnpqrstuvwxyz23456789'
const CODE = /^[a-z0-9]{6}$/
// A session nobody has presented in for this long is over
const IDLE_HOURS = 12
// Sessions, polls and votes are deleted this long after they start
const KEEP_DAYS = 30
// A comment line to each stream, so a proxy doesn't close a quiet one
const PING_MS = 25 * 1000
// The presenter hears of new votes and viewers at most this often
const PUSH_MS = 1000
// How many phones can vote in a session, by its presenter's plan
const VOTER_LIMITS = { free: 50, guest: 50 }
const PAID_VOTERS = 500
const MAX_POLLS = 100
const STATES = ['open', 'closed', 'revealed']
const POLL_ID = /^[A-Za-z0-9_-]{1,64}$/
const sha256 = text => crypto.createHash('sha256').update(text).digest('hex')
// The widest a number poll's range reaches, either side of 0
const NUMBER_LIMIT = 1e12
// A rating's scale runs from 0 or 1 to at most this
const MAX_RATING = 10
// The most words one phone gives a word cloud, and each one's length
const MAX_WORD_ANSWERS = 5
const MAX_WORD = 40
// The most words a word cloud shows
const SHOWN_WORDS = 60
const SAID = ['approved', 'hidden', 'pending']
// A deck's past sessions, as many as are listed
const HISTORY = 100
// The random id a phone keeps
const VOTER = /^[A-Za-z0-9_-]{16,64}$/

class LiveError extends Error {
  constructor(message, status = 400) { super(message); this.status = status }
}

const isIndex = (n, length) => Number.isInteger(n) && n >= 0 && n < length
// A list of different indices into `length` things, in order, or null
function indices(value, length) {
  if (!Array.isArray(value) || value.length > length || !value.every(n => isIndex(n, length))) return null
  const set = [...new Set(value)].sort((a, b) => a - b)
  return set.length === value.length ? set : null
}

const isNumber = n => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) <= NUMBER_LIMIT

// A typed word or phrase as it's kept and shown: no control characters or
// text-direction marks, its spaces single
const cleanWord = text => text.normalize('NFC').replace(/[\p{Cc}]/gu, ' ').replace(/\p{Bidi_Control}/gu, '').replace(/\s+/g, ' ').trim()
// The same word however it's capitalized
const wordKey = word => word.toLocaleLowerCase('en-US')

// A poll as the presenter's window sends it, checked
function cleanPoll(input) {
  const text = (v, max) => typeof v === 'string' && v.length <= max
  if (!input || typeof input !== 'object' || !POLL_ID.test(input.id || '')) throw new LiveError('A poll needs an id')
  if (!text(input.question, 500)) throw new LiveError('A question can be up to 500 characters')
  const showResults = input.showResults === 'closed' ? 'closed' : 'live'
  if (input.kind === 'number') {
    const { min, max, answer = null, prefix = '', suffix = '' } = input
    if (!isNumber(min) || !isNumber(max) || !(min < max)) throw new LiveError('A number poll needs a lowest answer below its highest')
    if (answer !== null && (!isNumber(answer) || answer < min || answer > max)) throw new LiveError('The correct answer must be within the poll’s range')
    if (!text(prefix, 12) || !text(suffix, 12)) throw new LiveError('A unit can be up to 12 characters')
    return { id: input.id, kind: 'number', question: input.question, min, max, answer, prefix, suffix, showResults }
  }
  if (input.kind === 'rating') {
    const { min = 1, max = 5, lowLabel = '', highLabel = '' } = input
    if ((min !== 0 && min !== 1) || !Number.isInteger(max) || max <= min || max > MAX_RATING) throw new LiveError(`A rating runs from 0 or 1 up to at most ${MAX_RATING}`)
    if (!text(lowLabel, 40) || !text(highLabel, 40)) throw new LiveError('A scale’s end labels can be up to 40 characters')
    return { id: input.id, kind: 'rating', question: input.question, min, max, lowLabel, highLabel, showResults }
  }
  if (input.kind === 'words') {
    const { maxAnswers = 3 } = input
    if (!Number.isInteger(maxAnswers) || maxAnswers < 1 || maxAnswers > MAX_WORD_ANSWERS) throw new LiveError(`A word cloud takes 1 to ${MAX_WORD_ANSWERS} words from each person`)
    return { id: input.id, kind: 'words', question: input.question, maxAnswers, moderate: input.moderate !== false, showResults }
  }
  const { options } = input
  if (!Array.isArray(options) || options.length < 2 || options.length > 10 || !options.every(o => text(o, 200))) {
    throw new LiveError('A poll has 2 to 10 options, of up to 200 characters each')
  }
  const correct = indices(input.correct || [], options.length)
  if (!correct) throw new LiveError('The correct answers must be options of the poll')
  return { id: input.id, kind: 'choice', question: input.question, options: [...options], correct, multiple: !!input.multiple, showResults }
}

// Votes for each option
function tally(poll) {
  const counts = poll.options.map(() => 0)
  for (const choices of poll.votes.values()) for (const i of choices) if (i < counts.length) counts[i]++
  return counts
}

// A number poll's or rating's answers, smallest first, so none says who gave it
const numbers = poll => [...poll.votes.values()].sort((a, b) => a - b)
const median = sorted => (sorted.length ? (sorted[(sorted.length - 1) >> 1] + sorted[sorted.length >> 1]) / 2 : null)
const mean = values => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null)
const numeric = poll => poll.kind === 'number' || poll.kind === 'rating'

// What the presenter has said of a word: 'approved', 'hidden', or, with no
// word on it yet, 'pending' in a poll that's reviewed first
const said = (poll, key) => (poll.review && Object.hasOwn(poll.review, key) ? poll.review[key] : poll.moderate ? 'pending' : 'approved')

// A word cloud's words, commonest first: each as most people wrote it, how
// many wrote it, and what the presenter has said of it
function wordList(poll) {
  const words = new Map()
  for (const answer of poll.votes.values()) {
    for (const word of answer) {
      const key = wordKey(word)
      let entry = words.get(key)
      if (!entry) words.set(key, (entry = { key, count: 0, forms: new Map() }))
      entry.count++
      entry.forms.set(word, (entry.forms.get(word) || 0) + 1)
    }
  }
  return [...words.values()]
    .map(({ key, count, forms }) => ({ key, word: [...forms].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0], count, status: said(poll, key) }))
    .sort((a, b) => b.count - a.count || (a.key < b.key ? -1 : 1))
}
// The words that may be shown
const approved = list => list.filter(w => w.status === 'approved').slice(0, SHOWN_WORDS).map(({ word, count }) => ({ word, count }))

// Whether two polls take the same answers, so votes on one count on the other
function sameAnswers(a, b) {
  const kind = a.kind || 'choice'
  if (kind !== (b.kind || 'choice')) return false
  if (kind === 'choice') return JSON.stringify(a.options) === JSON.stringify(b.options)
  return kind === 'words' || (a.min === b.min && a.max === b.max)
}

// A poll's votes, for the presenter's window: words only once approved, as the
// room sees that window
function results(poll) {
  let counted
  if (numeric(poll)) counted = { values: numbers(poll) }
  else if (poll.kind === 'words') {
    const list = wordList(poll)
    counted = { words: approved(list), pending: list.filter(w => w.status === 'pending').length }
  } else counted = { counts: tally(poll) }
  return { id: poll.id, state: poll.state, ...counted, voters: poll.votes.size }
}

// A poll as the audience may see it: its votes once voting is over, and the
// correct answers once they're revealed
function publicPoll(poll) {
  if (!poll) return null
  const { id, question, state } = poll
  if (poll.kind === 'number') {
    const { min, max, prefix, suffix, answer } = poll
    const quiz = answer !== null && answer !== undefined
    return {
      id, kind: 'number', question, min, max, prefix, suffix, state, quiz,
      ...(quiz && state === 'revealed' && { answer }),
      ...(state !== 'open' && { voters: poll.votes.size, median: median(numbers(poll)) }),
    }
  }
  if (poll.kind === 'rating') {
    const { min, max, lowLabel, highLabel } = poll
    return {
      id, kind: 'rating', question, min, max, lowLabel, highLabel, state,
      ...(state !== 'open' && { voters: poll.votes.size, mean: mean(numbers(poll)) }),
    }
  }
  if (poll.kind === 'words') {
    return {
      id, kind: 'words', question, maxAnswers: poll.maxAnswers, state,
      ...(state !== 'open' && { voters: poll.votes.size, words: approved(wordList(poll)) }),
    }
  }
  const { options, multiple } = poll
  return {
    id, kind: 'choice', question, options, multiple, state, quiz: poll.correct.length > 0,
    ...(state === 'revealed' && { correct: poll.correct }),
    ...(state !== 'open' && { counts: tally(poll), voters: poll.votes.size }),
  }
}

function createLiveSessions({ storage, pingMs = PING_MS, pushMs = PUSH_MS } = {}) {
  const sessions = new Map()
  const loading = new Map()
  let tables = false

  // Whether the database has migrations 044 to 046
  async function persisted() {
    if (tables) return true
    if (!storage?.query) return false
    const { rows: [r] } = await storage.query(
      `SELECT COUNT(*) = 2 AS ok FROM information_schema.columns
       WHERE (table_name = 'live_votes' AND column_name = 'answer') OR (table_name = 'live_polls' AND column_name = 'review')`)
    tables = !!r?.ok
    return tables
  }
  const query = async (sql, params) => ((await persisted()) ? storage.query(sql, params) : { rows: [] })

  const send = (res, data) => res.write(`data: ${JSON.stringify(data)}\n\n`)
  const toAudience = (s, data) => { for (const res of s.viewers) send(res, data) }
  const active = s => (s.activePoll ? s.polls.get(s.activePoll) || null : null)

  // What the presenter's window shows: who's there, the open poll's votes
  // (`poll`), and those of `ids`, or of every poll asked (`polls`), which
  // graphs on other slides plot
  function presenterView(s, ids = s.polls.keys()) {
    const poll = active(s)
    return {
      type: 'results', viewers: s.viewers.size, voters: s.voters.size, maxVoters: s.maxVoters,
      poll: poll ? results(poll) : null,
      polls: [...ids].map(id => s.polls.get(id)).filter(Boolean).map(results),
    }
  }

  // Tells the presenter at once, or, soon after the last time, a little later
  function push(s) {
    if (s.timer || !s.presenters.size) return
    const now = () => {
      s.timer = null
      s.pushedAt = Date.now()
      // The open poll, and any other with news since the last time
      const view = presenterView(s, new Set([...s.changed, ...(s.activePoll ? [s.activePoll] : [])]))
      s.changed.clear()
      for (const res of s.presenters) send(res, view)
    }
    const wait = s.pushedAt + pushMs - Date.now()
    if (wait <= 0) return now()
    s.timer = setTimeout(now, wait)
    s.timer.unref?.()
  }

  const make = fields => ({
    currentSlide: 0, unlocked: new Set([0]), activePoll: null, polls: new Map(), voters: new Set(),
    viewers: new Set(), presenters: new Set(), changed: new Set(), lastActive: Date.now(), timer: null, pushedAt: 0, ...fields,
  })

  async function touch(s) {
    s.lastActive = Date.now()
    await query('UPDATE live_sessions SET current_slide = $2, unlocked = $3, active_poll = $4, last_active = NOW() WHERE code = $1',
      [s.code, s.currentSlide, [...s.unlocked], s.activePoll])
  }

  // A new session; `moderatorToken`, for its review page, is given only here
  async function start({ presentationId, userId, ownerId, plan }) {
    const maxVoters = VOTER_LIMITS[plan || 'free'] ?? PAID_VOTERS
    const moderatorToken = crypto.randomBytes(18).toString('base64url')
    const moderatorHash = sha256(moderatorToken)
    for (;;) {
      let code = ''
      for (let i = 0; i < 6; i++) code += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)]
      if (sessions.has(code)) continue
      if (await persisted()) {
        const { rows } = await storage.query(
          `INSERT INTO live_sessions (code, presentation_id, user_id, owner_id, max_voters, moderator_hash) VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (code) DO NOTHING RETURNING code`, [code, presentationId, userId, ownerId || userId, maxVoters, moderatorHash])
        if (!rows.length) continue
      }
      const s = make({ code, presentationId, userId, ownerId: ownerId || userId, maxVoters, moderatorHash })
      sessions.set(code, s)
      return Object.assign(s, { moderatorToken })
    }
  }

  // Whether `token` opens the session's review page
  function canModerate(s, token) {
    if (typeof token !== 'string' || !token || !s.moderatorHash) return false
    return crypto.timingSafeEqual(Buffer.from(sha256(token)), Buffer.from(s.moderatorHash))
  }

  // A session a restart left in the database
  async function load(code) {
    const { rows: [r] } = await query(
      `SELECT * FROM live_sessions WHERE code = $1 AND ended_at IS NULL AND last_active > NOW() - INTERVAL '${IDLE_HOURS} hours'`, [code])
    if (!r) return null
    const s = make({
      code, presentationId: r.presentation_id, userId: r.user_id, ownerId: r.owner_id || r.user_id, maxVoters: r.max_voters,
      currentSlide: r.current_slide, unlocked: new Set(r.unlocked), activePoll: r.active_poll, moderatorHash: r.moderator_hash,
    })
    for (const [pollId, poll] of (await pollsOf([code])).get(code) || []) {
      s.polls.set(pollId, poll)
      for (const voter of poll.votes.keys()) s.voters.add(voter)
    }
    return s
  }

  // The polls of the sessions `codes`, with their votes, from the database:
  // a Map of code to a Map of poll id to poll, in the order first asked
  async function pollsOf(codes) {
    const found = new Map()
    const { rows: polls } = await query(
      'SELECT code, poll_id, question, state, review FROM live_polls WHERE code = ANY($1) ORDER BY opened_at, poll_id', [codes])
    for (const p of polls) {
      if (!found.has(p.code)) found.set(p.code, new Map())
      found.get(p.code).set(p.poll_id, { ...p.question, id: p.poll_id, state: p.state, review: p.review || {}, votes: new Map() })
    }
    const { rows: votes } = await query('SELECT code, poll_id, voter, choices, answer FROM live_votes WHERE code = ANY($1)', [codes])
    for (const v of votes) {
      const poll = found.get(v.code)?.get(v.poll_id)
      poll?.votes.set(v.voter, numeric(poll) || poll.kind === 'words' ? v.answer : v.choices)
    }
    return found
  }

  // The session with `code`, or null once it has ended
  async function get(code) {
    if (typeof code !== 'string' || !CODE.test(code)) return null
    const s = sessions.get(code)
    if (s) {
      if (s.presenters.size || Date.now() - s.lastActive < IDLE_HOURS * 3600 * 1000) return s
      await end(s)
      return null
    }
    if (!loading.has(code)) {
      loading.set(code, load(code)
        .then(found => { if (found) sessions.set(code, found); return found })
        .finally(() => loading.delete(code)))
    }
    return loading.get(code)
  }

  async function end(s) {
    sessions.delete(s.code)
    clearTimeout(s.timer)
    for (const res of [...s.viewers, ...s.presenters]) { send(res, { type: 'ended' }); res.end() }
    await query('UPDATE live_sessions SET ended_at = NOW() WHERE code = $1', [s.code])
  }

  // The presenter showed slide `flatIndex`, which the audience may now see
  async function move(s, flatIndex) {
    s.currentSlide = flatIndex
    s.unlocked.add(flatIndex)
    toAudience(s, { type: 'slide', currentSlide: flatIndex, unlocked: [...s.unlocked].sort((a, b) => a - b) })
    await touch(s)
  }

  // The presenter's window shows `input`, a poll, in `state`; or, with null,
  // no poll
  async function setPoll(s, input, state) {
    const previous = s.activePoll
    if (input === null) {
      s.activePoll = null
    } else {
      const poll = cleanPoll(input)
      if (!STATES.includes(state)) throw new LiveError(`A poll is ${STATES.join(', ')} or none`)
      const before = s.polls.get(poll.id)
      if (!before && s.polls.size >= MAX_POLLS) throw new LiveError('This session has too many polls')
      // Votes are for the answers as they were: changed ones start again
      const same = !!before && sameAnswers(before, poll)
      const { id, ...question } = poll
      await query(
        `INSERT INTO live_polls (code, poll_id, question, state) VALUES ($1, $2, $3, $4)
         ON CONFLICT (code, poll_id) DO UPDATE SET question = $3, state = $4`, [s.code, id, JSON.stringify(question), state])
      if (before && !same) {
        await query('DELETE FROM live_votes WHERE code = $1 AND poll_id = $2', [s.code, id])
        await query("UPDATE live_polls SET review = '{}' WHERE code = $1 AND poll_id = $2", [s.code, id])
      }
      // The votes' own map, so one that arrives meanwhile isn't lost, and
      // what was said of the words as it now stands
      s.polls.set(id, { ...poll, state, review: same ? s.polls.get(id).review : {}, votes: same ? before.votes : new Map() })
      s.activePoll = id
      s.changed.add(id)
    }
    // The one left behind may have votes the presenter hasn't heard of
    if (previous) s.changed.add(previous)
    toAudience(s, { type: 'poll', poll: publicPoll(active(s)) })
    push(s)
    await touch(s)
    return presenterView(s)
  }

  // A phone's answer to the open poll; a second one replaces its first
  async function vote(s, { poll: pollId, voter, choices, value, words } = {}) {
    const poll = active(s)
    if (!poll || poll.id !== pollId) throw new LiveError('That question isn’t open', 409)
    if (poll.state !== 'open') throw new LiveError('Voting has closed', 409)
    if (typeof voter !== 'string' || !VOTER.test(voter)) throw new LiveError('A vote needs a voter id')
    let picked = []
    // A number, a point on a scale, or words, kept as JSON
    let answer = null
    if (poll.kind === 'number') {
      if (!isNumber(value) || value < poll.min || value > poll.max) throw new LiveError(`Answer with a number from ${poll.min} to ${poll.max}`)
      answer = Math.round(value * 1e6) / 1e6
    } else if (poll.kind === 'rating') {
      if (!Number.isInteger(value) || value < poll.min || value > poll.max) throw new LiveError(`Rate from ${poll.min} to ${poll.max}`)
      answer = value
    } else if (poll.kind === 'words') {
      const many = `Send 1 to ${poll.maxAnswers} words or short phrases`
      if (!Array.isArray(words) || !words.length || words.length > MAX_WORD_ANSWERS || !words.every(w => typeof w === 'string' && w.length <= 4 * MAX_WORD)) throw new LiveError(many)
      // Each once, however it's capitalized
      const mine = new Map()
      for (const word of words.map(cleanWord)) if (word && !mine.has(wordKey(word))) mine.set(wordKey(word), word)
      if (!mine.size || mine.size > poll.maxAnswers) throw new LiveError(many)
      if ([...mine.values()].some(w => [...w].length > MAX_WORD)) throw new LiveError(`Each can be up to ${MAX_WORD} characters`)
      answer = [...mine.values()]
    } else {
      picked = indices(choices, poll.options.length)
      if (!picked?.length) throw new LiveError('Pick one of the options')
      if (!poll.multiple && picked.length > 1) throw new LiveError('Pick one option')
    }
    const kept = answer ?? picked
    const hash = crypto.createHash('sha256').update(`${s.code}:${voter}`).digest('hex')
    const joining = !s.voters.has(hash)
    if (joining && s.voters.size >= s.maxVoters) {
      throw new LiveError(`This session takes votes from ${s.maxVoters} people, and they’re all taken`, 403)
    }
    // Their place is held while the vote is saved, so the limit holds
    s.voters.add(hash)
    try {
      await query(
        `INSERT INTO live_votes (code, poll_id, voter, choices, answer) VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (code, poll_id, voter) DO UPDATE SET choices = $4, answer = $5, updated_at = NOW()`,
        [s.code, poll.id, hash, picked, answer === null ? null : JSON.stringify(answer)])
    } catch (err) {
      if (joining) s.voters.delete(hash)
      throw err
    }
    s.polls.get(poll.id).votes.set(hash, kept)
    s.changed.add(poll.id)
    push(s)
    if (poll.kind === 'words') return { words: answer }
    return answer === null ? { choices: picked } : { value: answer }
  }

  // What the review page shows: each word cloud's words, with what's been said
  function reviewView(s) {
    return {
      polls: [...s.polls.values()].filter(p => p.kind === 'words').map(p => ({
        id: p.id, question: p.question, state: p.state, active: s.activePoll === p.id, moderate: p.moderate, voters: p.votes.size, words: wordList(p),
      })),
    }
  }

  // The presenter's say on a poll's words: show them ('approved'), keep them
  // off ('hidden'), or take that back ('pending')
  async function review(s, { poll: pollId, words, status } = {}) {
    const poll = s.polls.get(pollId)
    if (!poll || poll.kind !== 'words') throw new LiveError('That question takes no words', 404)
    if (!SAID.includes(status)) throw new LiveError(`A word is ${SAID.join(', ')}`)
    if (!Array.isArray(words) || !words.length || words.length > 1000 || !words.every(w => typeof w === 'string' && w.length <= 4 * MAX_WORD)) {
      throw new LiveError('Say which words')
    }
    const known = new Set(wordList(poll).map(w => w.key))
    const keys = [...new Set(words.map(wordKey))].filter(k => known.has(k))
    if (keys.length) {
      const next = { ...poll.review }
      for (const key of keys) {
        if (status === 'pending') delete next[key]
        else next[key] = status
      }
      poll.review = next
      // Merged in the database too, so says that cross aren't lost
      if (status === 'pending') await query('UPDATE live_polls SET review = review - $3::text[] WHERE code = $1 AND poll_id = $2', [s.code, poll.id, keys])
      else await query('UPDATE live_polls SET review = review || $3::jsonb WHERE code = $1 AND poll_id = $2', [s.code, poll.id, JSON.stringify(Object.fromEntries(keys.map(k => [k, status])))])
      s.changed.add(poll.id)
      push(s)
      // Phones see a closed cloud's words
      if (s.activePoll === poll.id && poll.state !== 'open') toAudience(s, { type: 'poll', poll: publicPoll(poll) })
    }
    return reviewView(s)
  }

  function stream(res, set) {
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')
    res.flushHeaders()
    set.add(res)
  }

  // Someone in the audience following the session
  function watch(s, req, res) {
    stream(res, s.viewers)
    send(res, { type: 'init', currentSlide: s.currentSlide, unlocked: [...s.unlocked].sort((a, b) => a - b), viewers: s.viewers.size, poll: publicPoll(active(s)) })
    push(s)
    req.on('close', () => { s.viewers.delete(res); push(s) })
  }

  // The presenter's window, hearing votes and viewers
  function present(s, req, res) {
    stream(res, s.presenters)
    send(res, presenterView(s))
    req.on('close', () => { s.presenters.delete(res); s.lastActive = Date.now() })
  }

  const ping = setInterval(() => {
    for (const s of sessions.values()) for (const res of [...s.viewers, ...s.presenters]) res.write(': ping\n\n')
  }, pingMs)
  ping.unref?.()

  function stats() {
    let viewers = 0
    for (const s of sessions.values()) viewers += s.viewers.size
    return { sessions: sessions.size, viewers }
  }

  // Ends idle sessions and deletes old ones, with their votes
  async function sweep() {
    for (const s of [...sessions.values()]) {
      if (!s.presenters.size && Date.now() - s.lastActive >= IDLE_HOURS * 3600 * 1000) await end(s)
    }
    const { rows } = await query(`DELETE FROM live_sessions WHERE started_at < NOW() - INTERVAL '${KEEP_DAYS} days' RETURNING code`)
    return rows.length
  }

  function close() {
    clearInterval(ping)
    for (const s of sessions.values()) clearTimeout(s.timer)
    sessions.clear()
  }

  // A deck's past and running sessions, newest first, with their polls'
  // results (services/live-results.js)
  async function history(presentationId) {
    const { rows } = await query(
      `SELECT code, started_at, ended_at, last_active FROM live_sessions WHERE presentation_id = $1 ORDER BY started_at DESC LIMIT ${HISTORY}`, [presentationId])
    if (!rows.length) return []
    const polls = await pollsOf(rows.map(r => r.code))
    return rows.map(r => ({
      code: r.code, startedAt: r.started_at, endedAt: r.ended_at,
      running: !r.ended_at && Date.now() - new Date(r.last_active).getTime() < IDLE_HOURS * 3600 * 1000,
      polls: [...(polls.get(r.code)?.values() || [])].map(summary),
    }))
  }

  // One of a deck's sessions' polls, with their votes, or null
  async function sessionPolls(presentationId, code) {
    if (typeof code !== 'string' || !CODE.test(code)) return null
    const { rows } = await query('SELECT code FROM live_sessions WHERE code = $1 AND presentation_id = $2', [code, presentationId])
    if (!rows.length) return null
    return [...((await pollsOf([code])).get(code)?.values() || [])]
  }

  return { start, get, end, move, setPoll, vote, watch, present, view: presenterView, canModerate, reviewView, review, history, sessionPolls, stats, sweep, close }
}

// A poll's results at a glance, for the list of a deck's sessions
function summary(poll) {
  const base = { id: poll.id, kind: poll.kind || 'choice', question: poll.question, voters: poll.votes.size }
  if (poll.kind === 'words') return { ...base, words: wordList(poll).slice(0, SHOWN_WORDS).map(({ word, count, status }) => ({ word, count, status })) }
  if (numeric(poll)) {
    const values = numbers(poll)
    return {
      ...base, min: poll.min, max: poll.max, mean: mean(values), median: median(values),
      ...(poll.kind === 'number' ? { prefix: poll.prefix, suffix: poll.suffix, answer: poll.answer ?? null, lowest: values[0] ?? null, highest: values.at(-1) ?? null }
        : { lowLabel: poll.lowLabel, highLabel: poll.highLabel, counts: Array.from({ length: poll.max - poll.min + 1 }, (_, i) => values.filter(v => v === poll.min + i).length) }),
    }
  }
  const counts = tally(poll)
  return { ...base, options: poll.options.map((text, i) => ({ text, votes: counts[i], correct: poll.correct.includes(i) })) }
}

module.exports = { createLiveSessions, cleanPoll, publicPoll, wordList, wordKey, LiveError, VOTER_LIMITS, PAID_VOTERS, KEEP_DAYS }
