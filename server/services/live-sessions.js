// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// Live presenting, in the cloud version: sessions and their polls. A session
// has a six-character code, which its audience uses without signing in, to
// follow the slides (/live/<code>) or to answer polls on a phone
// (/j/<code>). The presenter's window says which slide shows and which poll
// is open, and hears the votes. A poll takes options picked from its list, or,
// a number poll, a number. Sessions, polls and votes are kept in the database
// (migrations 044 and 045), so a restart doesn't lose them; without it, in
// memory only.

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
// The widest a number poll's range reaches, either side of 0
const NUMBER_LIMIT = 1e12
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

// A number poll's answers, smallest first, so none says who gave it
const numbers = poll => [...poll.votes.values()].sort((a, b) => a - b)
const median = sorted => (sorted.length ? (sorted[(sorted.length - 1) >> 1] + sorted[sorted.length >> 1]) / 2 : null)

// Whether two polls take the same answers, so votes on one count on the other
const sameAnswers = (a, b) => (a.kind === 'number') === (b.kind === 'number')
  && (a.kind === 'number' ? a.min === b.min && a.max === b.max : JSON.stringify(a.options) === JSON.stringify(b.options))

// A poll's votes, for the presenter's window
function results(poll) {
  const counted = poll.kind === 'number' ? { values: numbers(poll) } : { counts: tally(poll) }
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

  // Whether the database has migrations 044 and 045
  async function persisted() {
    if (tables) return true
    if (!storage?.query) return false
    const { rows: [r] } = await storage.query(
      "SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'live_votes' AND column_name = 'answer') AS ok")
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

  async function start({ presentationId, userId, ownerId, plan }) {
    const maxVoters = VOTER_LIMITS[plan || 'free'] ?? PAID_VOTERS
    for (;;) {
      let code = ''
      for (let i = 0; i < 6; i++) code += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)]
      if (sessions.has(code)) continue
      if (await persisted()) {
        const { rows } = await storage.query(
          `INSERT INTO live_sessions (code, presentation_id, user_id, owner_id, max_voters) VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (code) DO NOTHING RETURNING code`, [code, presentationId, userId, ownerId || userId, maxVoters])
        if (!rows.length) continue
      }
      const s = make({ code, presentationId, userId, ownerId: ownerId || userId, maxVoters })
      sessions.set(code, s)
      return s
    }
  }

  // A session a restart left in the database
  async function load(code) {
    const { rows: [r] } = await query(
      `SELECT * FROM live_sessions WHERE code = $1 AND ended_at IS NULL AND last_active > NOW() - INTERVAL '${IDLE_HOURS} hours'`, [code])
    if (!r) return null
    const s = make({
      code, presentationId: r.presentation_id, userId: r.user_id, ownerId: r.owner_id || r.user_id, maxVoters: r.max_voters,
      currentSlide: r.current_slide, unlocked: new Set(r.unlocked), activePoll: r.active_poll,
    })
    const { rows: polls } = await query('SELECT poll_id, question, state FROM live_polls WHERE code = $1', [code])
    for (const p of polls) s.polls.set(p.poll_id, { ...p.question, id: p.poll_id, state: p.state, votes: new Map() })
    const { rows: votes } = await query('SELECT poll_id, voter, choices, answer FROM live_votes WHERE code = $1', [code])
    for (const v of votes) {
      const poll = s.polls.get(v.poll_id)
      poll?.votes.set(v.voter, poll.kind === 'number' ? v.answer : v.choices)
      s.voters.add(v.voter)
    }
    return s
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
      if (before && !same) await query('DELETE FROM live_votes WHERE code = $1 AND poll_id = $2', [s.code, id])
      // The votes' own map, so one that arrives meanwhile isn't lost
      s.polls.set(id, { ...poll, state, votes: same ? before.votes : new Map() })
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
  async function vote(s, { poll: pollId, voter, choices, value } = {}) {
    const poll = active(s)
    if (!poll || poll.id !== pollId) throw new LiveError('That question isn’t open', 409)
    if (poll.state !== 'open') throw new LiveError('Voting has closed', 409)
    if (typeof voter !== 'string' || !VOTER.test(voter)) throw new LiveError('A vote needs a voter id')
    const numeric = poll.kind === 'number'
    let picked = []
    let number = null
    if (numeric) {
      if (!isNumber(value) || value < poll.min || value > poll.max) throw new LiveError(`Answer with a number from ${poll.min} to ${poll.max}`)
      number = Math.round(value * 1e6) / 1e6
    } else {
      picked = indices(choices, poll.options.length)
      if (!picked?.length) throw new LiveError('Pick one of the options')
      if (!poll.multiple && picked.length > 1) throw new LiveError('Pick one option')
    }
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
        [s.code, poll.id, hash, picked, numeric ? JSON.stringify(number) : null])
    } catch (err) {
      if (joining) s.voters.delete(hash)
      throw err
    }
    s.polls.get(poll.id).votes.set(hash, numeric ? number : picked)
    s.changed.add(poll.id)
    push(s)
    return numeric ? { value: number } : { choices: picked }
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

  return { start, get, end, move, setPoll, vote, watch, present, view: presenterView, stats, sweep, close }
}

module.exports = { createLiveSessions, cleanPoll, publicPoll, LiveError, VOTER_LIMITS, PAID_VOTERS, KEEP_DAYS }
