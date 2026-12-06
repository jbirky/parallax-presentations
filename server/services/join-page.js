// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The page a phone answers a live session's polls on (/j, /j/<code>): small,
// the same for every session, and with no account. It follows the session's
// feed (services/live-sessions.js) and shows the open question (options, a
// number, a rating, words, or a market where the phone buys or sells), taking
// one answer per phone, which can be changed until voting closes. Below it, a
// session with a Q&A takes questions and upvotes all along.

// The page's script, run as source text: it uses nothing from outside itself
function joinClient(win, WORDS, LANG) {
  const doc = win.document
  // The page's words, in the phone's language (server/i18n/locales, join)
  const words = WORDS || {}
  const t = (key, vars) => String(words[key] || key).replace(/\{(\w+)\}/g, (all, name) => (vars && name in vars ? String(vars[name]) : all))
  const lang = LANG || 'en'
  const main = doc.getElementById('main')
  const note = doc.getElementById('note')
  const code = (win.location.pathname.split('/')[2] || '').toLowerCase()
  const LETTERS = 'ABCDEFGHIJ'
  let poll = null
  let picked = []
  let sent = null     // what this phone's answer was: options, a number or words
  let draft = null    // a number, or words, as they're being typed
  let source = null
  let ended = false
  let held = null     // what the note said before the feed was lost
  const LOST = t('reconnecting')

  const el = (tag, text, className) => {
    const node = doc.createElement(tag)
    if (text !== undefined) node.textContent = text
    if (className) node.className = className
    return node
  }
  const show = (...nodes) => { main.textContent = ''; nodes.forEach(n => n && main.appendChild(n)) }
  const say = (text, kind) => { note.textContent = text || ''; note.className = kind || '' }
  // A sentence with its <c>…</c> in red ("Voting is closed"), and what follows
  const sayMarked = (text, rest) => {
    say('')
    const m = /^([\s\S]*)<c>([\s\S]*)<\/c>([\s\S]*)$/.exec(text)
    if (m) note.append(m[1], el('span', m[2], 'closed'), m[3] + rest)
    else note.append(text + rest)
  }
  const sayClosed = rest => sayMarked(t('votingClosed'), rest)
  const store = {
    get(key) { try { return win.localStorage.getItem(key) } catch (e) { return null } },
    set(key, value) { try { win.localStorage.setItem(key, value) } catch (e) { /* private browsing */ } },
  }
  // A random id this phone keeps, so a second answer replaces its first
  let voter = store.get('pp-voter')
  if (!/^[a-f0-9]{32}$/.test(voter || '')) {
    voter = Array.from(win.crypto.getRandomValues(new Uint8Array(16)), b => ('0' + b.toString(16)).slice(-2)).join('')
    store.set('pp-voter', voter)
  }
  // What a poll takes: an answer saved for one is no answer to another
  const kindOf = p => p.kind || 'choice'
  const takes = p => (kindOf(p) === 'choice' ? p.options.join('\n') : kindOf(p) === 'words' ? 'w' : kindOf(p).charAt(0) + p.min + '_' + p.max)
  const voteKey = () => 'pp-vote:' + code + ':' + poll.id + ':' + (kindOf(poll) === 'choice' ? poll.options.length : takes(poll))
  const amount = n => (poll.prefix || '') + Number(n).toLocaleString(lang, { maximumFractionDigits: 6 }) + (poll.suffix || '')

  function codeForm(message) {
    const form = el('form')
    const label = el('label', t('enterCode'))
    label.htmlFor = 'code'
    const input = el('input')
    Object.assign(input, { id: 'code', name: 'code', maxLength: 6, required: true, autocomplete: 'off', autocapitalize: 'none', spellcheck: false })
    const button = el('button', t('join'), 'primary')
    form.append(label, input, button)
    form.addEventListener('submit', e => {
      e.preventDefault()
      const value = input.value.trim().toLowerCase()
      if (value) win.location.assign('/j/' + encodeURIComponent(value))
    })
    show(el('h1', t('joinTitle')), form)
    say(message, message ? 'bad' : '')
  }

  // Money as it's read: cents in full ($7.30), whole amounts without ($7)
  const cash = n => (poll.prefix || '') + Number(n).toLocaleString(lang, { minimumFractionDigits: Math.round(n * 100) % 100 ? 2 : 0, maximumFractionDigits: 2 }) + (poll.suffix || '')
  // This phone's part in the market showing: { role, value, order, … }, as
  // the server says for its state, or why it has none
  let part = null
  let refused = ''
  function loadPart() {
    const asked = poll
    win.fetch('/api/live/' + encodeURIComponent(code) + '/market', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ poll: asked.id, voter: voter }),
    }).then(res => res.json().catch(() => ({})).then(reply => {
      if (!poll || poll.id !== asked.id || poll.state !== asked.state) return
      if (res.ok) { part = reply; refused = ''; sent = reply.order } else { part = null; refused = reply.error || t('loadFailed') }
      render()
    })).catch(() => { if (poll && poll.id === asked.id) win.setTimeout(loadPart, 3000) })
  }

  function renderMarket() {
    const open = poll.state === 'open'
    if (!part) {
      show(el('h1', poll.question), el('p', refused || t('findingPart'), 'hint'))
      return say('')
    }
    const buying = part.role === 'buyer'
    const card = el('div', undefined, 'part ' + part.role)
    card.append(el('p', t(buying ? 'buyer' : 'seller'), 'who'),
      el('p', t(buying ? 'buyerValue' : 'sellerCost', { amount: cash(part.value) })))
    let form = null
    if (open) {
      form = el('form')
      const ask = el('label', t(buying ? 'buyerAsk' : 'sellerAsk', { amount: cash(part.value) }))
      ask.htmlFor = 'order'
      const row = el('div', undefined, 'amount')
      const input = el('input')
      Object.assign(input, { id: 'order', type: 'number', step: 'any', min: buying ? poll.min : part.value, max: buying ? part.value : poll.max, required: true, inputMode: 'decimal', autocomplete: 'off' })
      input.value = draft !== null ? draft : sent !== null ? sent : ''
      input.addEventListener('input', () => { draft = input.value })
      if (poll.prefix) row.append(el('span', poll.prefix, 'unit'))
      row.append(input)
      if (poll.suffix) row.append(el('span', poll.suffix, 'unit'))
      form.append(ask, row, el('button', t(sent === null ? (buying ? 'makeOffer' : 'setPrice') : 'change'), 'primary'))
      form.noValidate = true
      form.addEventListener('submit', e => {
        e.preventDefault()
        const typed = String(input.value).trim()
        const value = Number(typed)
        if (!typed || !isFinite(value) || value < Number(input.min) || value > Number(input.max)) {
          return say(t(buying ? 'offerAtMost' : 'askAtLeast', { amount: cash(part.value) }), 'bad')
        }
        vote({ value: value })
      })
    }
    show(el('h1', poll.question), card, form)
    if (open) return say(sent !== null ? t(buying ? 'offerIn' : 'priceIn', { amount: cash(sent) }) : '', 'good')
    const price = part.price === null || part.price === undefined ? t('noTrades') : t('priceWas', { amount: cash(part.price) })
    const mine = sent === null ? t('didntSend') : part.traded ? t(buying ? 'bought' : 'sold', { amount: cash(part.profit) }) : t('noTrade')
    const fair = poll.eqPrice === undefined || poll.eqPrice === null ? '' : ' ' + t('fairPrice', { amount: cash(poll.eqPrice) })
    sayMarked(t('marketClosed'), ' ' + price + ' ' + mine + fair)
    note.className = part.traded ? 'good' : ''
  }

  // The session's questions: asked and upvoted all along
  const panel = doc.getElementById('qa')
  let qa = null
  let mine = []       // this phone's questions not showing yet
  let upvoted = []
  let qaList = null
  let qaNote = null
  const keep = (key, list) => store.set(key + ':' + code, JSON.stringify(list))
  const kept = key => { try { const list = JSON.parse(store.get(key + ':' + code)); return Array.isArray(list) ? list : [] } catch (e) { return [] } }
  const qaSay = (text, kind) => { qaNote.textContent = text || ''; qaNote.className = 'qa-note ' + (kind || '') }
  function send(path, body) {
    return win.fetch('/api/live/' + encodeURIComponent(code) + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ voter: voter }, body)),
    }).then(res => res.json().catch(() => ({})).then(reply => {
      if (!res.ok) throw new Error(reply.error || t('sendFailed'))
      return reply
    }))
  }
  // Built once, so what's being typed stays as the questions change
  function buildQa() {
    mine = kept('pp-asked')
    upvoted = kept('pp-up')
    const form = el('form', undefined, 'ask')
    const input = el('textarea')
    Object.assign(input, { id: 'question', maxLength: 280, rows: 2, placeholder: t('askPlaceholder') })
    input.setAttribute('aria-label', t('yourQuestion'))
    const button = el('button', t('ask'), 'primary')
    form.append(input, button)
    form.addEventListener('submit', e => {
      e.preventDefault()
      const text = input.value.trim()
      if (!text) return qaSay(t('typeQuestion'), 'bad')
      button.disabled = true
      send('/ask', { text: text }).then(reply => {
        input.value = ''
        if (reply.status === 'pending') { mine.push({ id: reply.id, text: text }); keep('pp-asked', mine) }
        qaSay(t(reply.status === 'pending' ? 'sentPending' : 'sent'), 'good')
        renderQa()
      }).catch(err => qaSay(err.message, 'bad')).then(() => { button.disabled = false })
    })
    qaNote = el('p', '', 'qa-note')
    qaNote.setAttribute('role', 'status')
    qaList = el('ul', undefined, 'questions')
    panel.textContent = ''
    panel.append(el('h2'), form, qaNote, qaList)
  }
  // Each question's row, kept as the list changes, so a tap isn't lost to a
  // redraw, and in the order first shown (by votes then), so none moves from
  // under a finger; answered ones go to the end
  const questionRows = new Map()
  let order = []
  function questionRow(id) {
    const item = el('li')
    const up = el('button', '', 'up')
    up.type = 'button'
    const text = el('span', '', 'text')
    const row = { item: item, up: up, text: text, question: null }
    up.addEventListener('click', () => {
      const on = upvoted.indexOf(id) < 0
      send('/upvote', { question: id, on: on }).then(reply => {
        upvoted = upvoted.filter(other => other !== id).concat(reply.on ? [id] : [])
        keep('pp-up', upvoted)
        row.question.votes = reply.votes
        renderQa()
      }).catch(err => qaSay(err.message, 'bad'))
    })
    item.append(up, text)
    return row
  }
  function renderQa() {
    if (!qa) { panel.hidden = true; return }
    if (!qaList) buildQa()
    panel.hidden = false
    panel.querySelector('h2').textContent = qa.title
    const listed = qa.questions.map(q => q.id)
    mine = mine.filter(q => listed.indexOf(q.id) < 0)
    keep('pp-asked', mine)
    const byId = new Map(qa.questions.map(q => [q.id, q]))
    order = order.filter(id => byId.has(id)).concat(listed.filter(id => order.indexOf(id) < 0))
    const inOrder = order.map(id => byId.get(id))
    const items = inOrder.filter(q => !q.answered).concat(inOrder.filter(q => q.answered)).map(q => {
      let row = questionRows.get(q.id)
      if (!row) questionRows.set(q.id, (row = questionRow(q.id)))
      row.question = q
      const on = upvoted.indexOf(q.id) >= 0
      row.item.className = q.answered ? 'answered' : ''
      row.up.textContent = '▲ ' + q.votes
      row.up.className = 'up' + (on ? ' mine' : '')
      row.up.disabled = !!q.answered
      row.up.setAttribute('aria-pressed', on ? 'true' : 'false')
      row.up.setAttribute('aria-label', t(on ? 'unvote' : 'upvote', { text: q.text }))
      row.text.textContent = q.text
      if (q.answered) row.text.append(el('span', ' ' + t('answered'), 'tag'))
      return row.item
    })
    mine.forEach(q => {
      const item = el('li', undefined, 'waiting')
      item.append(el('span', q.text, 'text'), el('small', t('waitingApproval')))
      items.push(item)
    })
    if (!items.length) items.push(el('li', t('noQuestions'), 'empty'))
    items.forEach((item, i) => { if (qaList.children[i] !== item) qaList.insertBefore(item, qaList.children[i] || null) })
    while (qaList.children.length > items.length) qaList.removeChild(qaList.lastChild)
  }

  function waiting() {
    const link = el('a', t('follow'))
    link.href = '/live/' + encodeURIComponent(code) + win.location.search
    show(el('h1', t('youreIn')), el('p', t('nextQuestion')), link)
    say('')
  }

  function render() {
    if (!poll) return waiting()
    if (poll.kind === 'number') return renderNumber()
    if (poll.kind === 'rating') return renderRating()
    if (poll.kind === 'words') return renderWords()
    if (poll.kind === 'market') return renderMarket()
    const open = poll.state === 'open'
    const total = poll.counts ? Math.max(1, poll.voters) : 0
    const list = el('div', undefined, 'options')
    poll.options.forEach((text, i) => {
      const mine = picked.indexOf(i) >= 0
      const button = el('button', undefined, 'option' + (mine ? ' mine' : ''))
      button.type = 'button'
      button.disabled = !open
      button.setAttribute('aria-pressed', mine ? 'true' : 'false')
      button.append(el('span', LETTERS[i], 'letter'), el('span', text, 'text'))
      if (poll.counts) {
        const share = Math.round(100 * poll.counts[i] / total)
        button.style.setProperty('--share', share + '%')
        button.classList.add('counted')
        button.append(el('span', share + '%', 'share'))
      }
      if (poll.correct && poll.correct.indexOf(i) >= 0) {
        button.classList.add('correct')
        button.append(el('span', t('correct'), 'tag'))
      }
      button.addEventListener('click', () => {
        if (poll.multiple) {
          picked = mine ? picked.filter(n => n !== i) : picked.concat(i)
          render()
          say(picked.length ? t('pressSend') : '')
        } else {
          picked = [i]
          render()
          vote()
        }
      })
      list.appendChild(button)
    })
    let submit = null
    if (open && poll.multiple) {
      submit = el('button', t('sendAnswer'), 'primary')
      submit.type = 'button'
      submit.disabled = !picked.length
      submit.addEventListener('click', () => vote())
    }
    const hint = open && poll.multiple ? el('p', t('pickAll'), 'hint') : null
    show(el('h1', poll.question), hint, list, submit)
    if (open) return say(sent ? t('answerIn') : '', 'good')
    if (poll.correct && sent) {
      const right = sent.length === poll.correct.length && sent.every(i => poll.correct.indexOf(i) >= 0)
      return say(t(right ? 'right' : 'notThisTime'), right ? 'good' : 'bad')
    }
    sayClosed(poll.counts ? ' ' + t('answers', { n: poll.voters }) : '')
  }

  function renderNumber() {
    const open = poll.state === 'open'
    const range = { min: amount(poll.min), max: amount(poll.max) }
    let form = null
    if (open) {
      form = el('form')
      const row = el('div', undefined, 'amount')
      const input = el('input')
      Object.assign(input, { id: 'answer', type: 'number', step: 'any', min: poll.min, max: poll.max, required: true, inputMode: 'decimal', autocomplete: 'off' })
      input.value = draft !== null ? draft : sent !== null ? sent : ''
      input.setAttribute('aria-label', t('yourAnswer'))
      input.addEventListener('input', () => { draft = input.value })
      if (poll.prefix) row.append(el('span', poll.prefix, 'unit'))
      row.append(input)
      if (poll.suffix) row.append(el('span', poll.suffix, 'unit'))
      form.append(row, el('button', t(sent === null ? 'sendAnswer' : 'changeAnswer'), 'primary'))
      form.noValidate = true
      form.addEventListener('submit', e => {
        e.preventDefault()
        const typed = String(input.value).trim()
        const value = Number(typed)
        if (!typed || !isFinite(value) || value < poll.min || value > poll.max) return say(t('numberPlease', range), 'bad')
        vote({ value: value })
      })
    }
    show(el('h1', poll.question), el('p', t('numberHint', range), 'hint'), form)
    if (open) return say(sent !== null ? t('answerInValue', { value: amount(sent) }) : '', 'good')
    const mine = sent !== null ? ' ' + t('youSaid', { value: amount(sent) }) : ''
    if (poll.answer !== undefined) {
      const off = sent !== null ? Math.round(Math.abs(sent - poll.answer) * 1e6) / 1e6 : null
      const how = off === null ? '' : ' ' + (off === 0 ? t('exactly') : t('offBy', { value: amount(sent), off: amount(off) }))
      return say(t('answerIs', { value: amount(poll.answer) }) + how, off === 0 ? 'good' : '')
    }
    const count = poll.voters === undefined ? '' : ' ' + (poll.median === null || poll.median === undefined ? t('answers', { n: poll.voters }) : t('answersMedian', { n: poll.voters, median: amount(poll.median) }))
    sayClosed(count + mine)
  }

  function renderRating() {
    const open = poll.state === 'open'
    const row = el('div', undefined, 'scale')
    for (let n = poll.min; n <= poll.max; n++) {
      const point = el('button', String(n), 'point' + (sent === n ? ' mine' : ''))
      point.type = 'button'
      point.disabled = !open
      point.setAttribute('aria-pressed', sent === n ? 'true' : 'false')
      point.addEventListener('click', () => vote({ value: n }))
      row.append(point)
    }
    let ends = null
    if (poll.lowLabel || poll.highLabel) {
      ends = el('div', undefined, 'ends')
      ends.append(el('span', poll.lowLabel), el('span', poll.highLabel))
    }
    show(el('h1', poll.question), el('p', t('rateHint', { min: poll.min, max: poll.max }), 'hint'), row, ends)
    if (open) return say(sent !== null ? t('answerInValue', { value: sent }) : '', 'good')
    const count = poll.voters === undefined ? '' : ' ' + (poll.mean === undefined || poll.mean === null ? t('answers', { n: poll.voters }) : t('answersAverage', { n: poll.voters, average: poll.mean.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) }))
    sayClosed(count + (sent !== null ? ' ' + t('youSaid', { value: sent }) : ''))
  }

  function renderWords() {
    const open = poll.state === 'open'
    let form = null
    if (open) {
      form = el('form', undefined, 'words')
      const inputs = []
      for (let i = 0; i < poll.maxAnswers; i++) {
        const input = el('input')
        Object.assign(input, { type: 'text', maxLength: 40, autocomplete: 'off', placeholder: t(i ? 'anotherWord' : 'aWord') })
        input.setAttribute('aria-label', t('wordN', { n: i + 1 }))
        input.value = (draft || sent || [])[i] || ''
        input.addEventListener('input', () => { draft = inputs.map(x => x.value) })
        inputs.push(input)
        form.append(input)
      }
      form.append(el('button', t(sent ? 'changeAnswer' : 'send'), 'primary'))
      form.addEventListener('submit', e => {
        e.preventDefault()
        const words = inputs.map(x => x.value.trim()).filter(Boolean)
        if (!words.length) return say(t('typeWord'), 'bad')
        vote({ words: words })
      })
    }
    // Once closed, what the screen shows
    let cloud = null
    if (!open && poll.words && poll.words.length) {
      cloud = el('ul', undefined, 'cloud')
      poll.words.forEach(w => cloud.append(el('li', w.word + (w.count > 1 ? ' ×' + w.count : ''))))
    }
    const ask = poll.maxAnswers === 1 ? t('askOne') : t('askUpTo', { n: poll.maxAnswers })
    show(el('h1', poll.question), el('p', ask, 'hint'), form, cloud)
    if (open) return say(sent ? t('sentWords', { words: sent.join(', ') }) : '', 'good')
    sayClosed((poll.voters === undefined ? '' : ' ' + t('answers', { n: poll.voters })) + (sent ? ' ' + t('youSaid', { value: sent.join(', ') }) : ''))
  }

  // Sends this phone's answer: { value } for a number or rating, { words }, or
  // else the options picked
  function vote(answer) {
    const asked = poll
    const body = answer || { choices: picked.slice() }
    say(t('sending'))
    win.fetch('/api/live/' + encodeURIComponent(code) + '/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ poll: asked.id, voter: voter }, body)),
    }).then(res => res.json().catch(() => ({})).then(reply => {
      if (!res.ok) throw new Error(reply.error || t('sendFailed'))
      if (!poll || poll.id !== asked.id) return
      draft = null
      if (kindOf(asked) === 'choice') { sent = reply.choices; picked = sent.slice() } else sent = kindOf(asked) === 'words' ? reply.words : reply.value
      if (kindOf(asked) !== 'market') store.set(voteKey(), JSON.stringify(sent))
      render()
    })).catch(err => {
      if (!poll || poll.id !== asked.id) return
      if (kindOf(asked) === 'choice') picked = sent ? sent.slice() : []
      render()
      say(err.message, 'bad')
    })
  }

  // A translated deck's polls in this phone's language: the deck's words for
  // each poll, by its id ({ question, options, lowLabel, … }), as
  // /api/live/<code>/texts gives them. Only what's shown changes: votes still
  // name options by their place, and the poll as sent decides what's kept.
  let texts = {}
  const textsAsked = {}
  function loadTexts(id) {
    textsAsked[id || ''] = true
    return win.fetch('/api/live/' + encodeURIComponent(code) + '/texts' + win.location.search)
      .then(res => (res.ok ? res.json() : {}))
      .then(reply => { texts = (reply && reply.polls) || {} })
      .catch(() => {})
  }
  function localized(p) {
    const own = p && texts[p.id]
    if (!own) return p
    const out = Object.assign({}, p)
    ;['question', 'lowLabel', 'highLabel', 'prefix', 'suffix'].forEach(key => { if (typeof own[key] === 'string' && own[key]) out[key] = own[key] })
    if (Array.isArray(p.options) && Array.isArray(own.options) && own.options.length === p.options.length) out.options = own.options.map((text, i) => text || p.options[i])
    return out
  }

  let raw = null      // the poll as the feed sent it
  let latest = null   // the last the feed sent, while its texts load
  function take(next) {
    latest = next
    // A poll the texts don't know yet (the deck changed): asked for once more
    if (next && !texts[next.id] && !textsAsked[next.id]) return loadTexts(next.id).then(() => { if (latest === next) take(next) })
    // The same again (a step on the presenter's screen) leaves what's typed
    if (next && raw && JSON.stringify(next) === JSON.stringify(raw)) return
    const changed = !next || !raw || next.id !== raw.id || next.kind !== raw.kind || takes(next) !== takes(raw)
    raw = next
    poll = localized(next)
    if (poll && changed) {
      try { sent = JSON.parse(store.get(voteKey())) } catch (e) { sent = null }
      // As kept for this kind of answer (a market's is the server's to say)
      const kind = kindOf(poll)
      if (kind === 'number' || kind === 'rating') sent = typeof sent === 'number' ? sent : null
      else sent = Array.isArray(sent) ? sent : null
      picked = kind === 'choice' && sent ? sent.slice() : []
      draft = null
      part = null
      refused = ''
    }
    render()
    if (poll && kindOf(poll) === 'market') loadPart()
  }

  function connect() {
    source = new win.EventSource('/api/live/' + encodeURIComponent(code) + '/stream')
    source.onmessage = e => {
      const data = JSON.parse(e.data)
      if (data.type === 'init' || data.type === 'poll') take(data.poll)
      if (data.type === 'init' || data.type === 'qa') { qa = data.qa; renderQa() }
      if (data.type === 'ended') {
        ended = true
        source.close()
        qa = null
        renderQa()
        show(el('h1', t('ended')), el('p', t('thanks')))
        say('')
      }
    }
    source.onopen = () => {
      // Unless something else has been said since
      if (held && note.textContent === LOST) {
        say('', held.kind)
        held.nodes.forEach(node => note.appendChild(node))
      }
      held = null
    }
    source.onerror = () => {
      if (ended) return
      if (note.textContent !== LOST) held = { nodes: Array.from(note.childNodes), kind: note.className }
      say(LOST)
      // A refused feed is closed for good: find out why, and try again
      if (source.readyState !== 2) return
      win.fetch('/api/live/' + encodeURIComponent(code) + '/status').then(res => {
        if (res.status === 404) return codeForm(t('noSession', { code: code.toUpperCase() }))
        win.setTimeout(connect, 5000)
      }).catch(() => win.setTimeout(connect, 5000))
    }
  }

  if (!code) codeForm('')
  else if (!/^[a-z0-9]{6}$/.test(code)) codeForm(t('badCode'))
  else { show(el('h1', t('joining'))); loadTexts().then(connect) }
}

const STYLES = `
  :root { color-scheme: light dark; --ink: #1f1f22; --paper: #f4f3ef; --card: #ffffff; --line: #d8d6cf; --muted: #62615c; --accent: #1f5eff; --good: #17734a; --bad: #b3261e; --fill: rgba(31, 94, 255, 0.12); }
  @media (prefers-color-scheme: dark) { :root { --ink: #efeee9; --paper: #1d1d20; --card: #2a2a2e; --line: #44444a; --muted: #b2b0a9; --accent: #86a8ff; --good: #6fd3a3; --bad: #ff9b93; --fill: rgba(134, 168, 255, 0.2); } }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--paper); color: var(--ink); font: 17px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif; }
  .wrap { max-width: 560px; margin: 0 auto; padding: 20px 16px 40px; min-height: 100vh; display: flex; flex-direction: column; gap: 16px; }
  header { font-weight: 800; letter-spacing: -0.01em; font-size: 20px; }
  h1 { font-size: 24px; line-height: 1.25; margin: 8px 0 16px; overflow-wrap: anywhere; }
  .hint { margin: -8px 0 12px; color: var(--muted); }
  .options { display: grid; gap: 10px; }
  button { font: inherit; cursor: pointer; }
  button:disabled { cursor: default; }
  .option { position: relative; display: flex; align-items: center; gap: 12px; width: 100%; min-height: 56px; padding: 12px 14px; text-align: left; color: var(--ink); background: var(--card); border: 2px solid var(--line); border-radius: 10px; overflow: hidden; }
  .option.counted { background: linear-gradient(90deg, var(--fill) var(--share), var(--card) var(--share)); }
  .option.mine { border-color: var(--accent); }
  .option.correct { border-color: var(--good); }
  .letter { flex: none; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; border: 2px solid var(--line); font-weight: 700; font-size: 14px; }
  .mine .letter { background: var(--accent); border-color: var(--accent); color: var(--paper); }
  .text { flex: 1; overflow-wrap: anywhere; }
  .share { flex: none; font-variant-numeric: tabular-nums; font-weight: 600; }
  .tag { flex: none; color: var(--good); font-weight: 700; font-size: 14px; }
  .primary { width: 100%; margin-top: 12px; min-height: 52px; border: 0; border-radius: 10px; background: var(--accent); color: var(--paper); font-weight: 700; }
  .primary:disabled { opacity: 0.45; }
  form { display: grid; gap: 8px; }
  input { font: 600 28px/1.2 ui-monospace, Menlo, monospace; letter-spacing: 0.2em; text-transform: uppercase; padding: 12px 14px; border: 2px solid var(--line); border-radius: 10px; background: var(--card); color: var(--ink); width: 100%; }
  .amount { display: flex; align-items: center; gap: 10px; }
  .amount input { flex: 1; min-width: 0; letter-spacing: normal; text-transform: none; }
  .unit { flex: none; font-size: 24px; font-weight: 700; color: var(--muted); }
  .scale { display: grid; grid-template-columns: repeat(auto-fit, minmax(52px, 1fr)); gap: 8px; }
  .point { min-height: 56px; font-size: 20px; font-weight: 700; color: var(--ink); background: var(--card); border: 2px solid var(--line); border-radius: 10px; }
  .point.mine { background: var(--accent); border-color: var(--accent); color: var(--paper); }
  .ends { display: flex; justify-content: space-between; gap: 16px; margin-top: 8px; color: var(--muted); font-size: 14px; }
  .ends span:last-child { text-align: right; }
  .words { gap: 10px; }
  .words input { font: 600 20px/1.3 system-ui, -apple-system, "Segoe UI", sans-serif; letter-spacing: normal; text-transform: none; }
  .cloud { display: flex; flex-wrap: wrap; gap: 8px; list-style: none; margin: 0; padding: 0; }
  .cloud li { background: var(--card); border: 1px solid var(--line); border-radius: 999px; padding: 6px 12px; overflow-wrap: anywhere; }
  .part { border: 2px solid var(--line); border-radius: 12px; background: var(--card); padding: 12px 14px; margin-bottom: 14px; }
  .part p { margin: 0; }
  .part .who { font-weight: 800; font-size: 20px; margin-bottom: 4px; }
  .part.buyer .who { color: var(--accent); }
  .part.seller .who { color: #e8590c; }
  label { font-weight: 600; }
  #qa { border-top: 2px solid var(--line); padding-top: 12px; }
  #qa h2 { font-size: 20px; margin: 0 0 10px; overflow-wrap: anywhere; }
  .ask { gap: 8px; }
  .ask textarea { font: 17px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif; padding: 10px 12px; border: 2px solid var(--line); border-radius: 10px; background: var(--card); color: var(--ink); width: 100%; resize: vertical; }
  .ask .primary { margin-top: 0; }
  .qa-note { min-height: 1.5em; margin: 6px 0; font-weight: 600; color: var(--muted); }
  .qa-note.good { color: var(--good); }
  .qa-note.bad { color: var(--bad); }
  .questions { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
  .questions li { display: flex; align-items: flex-start; gap: 10px; background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 8px 10px; }
  .questions .text { flex: 1; min-width: 0; overflow-wrap: anywhere; align-self: center; }
  .questions .up { flex: none; min-width: 58px; min-height: 44px; font-weight: 700; color: var(--ink); background: transparent; border: 2px solid var(--line); border-radius: 8px; }
  .questions .up.mine { background: var(--accent); border-color: var(--accent); color: var(--paper); }
  .questions .answered { opacity: 0.65; }
  .questions .waiting { border-style: dashed; justify-content: space-between; }
  .questions .waiting small { flex: none; color: var(--muted); }
  .questions .empty { color: var(--muted); border-style: dashed; }
  a { color: var(--accent); }
  #note { min-height: 1.5em; margin: 0; font-weight: 600; color: var(--muted); }
  #note.good { color: var(--good); }
  #note.bad { color: var(--bad); }
  #note .closed { color: var(--bad); }
  footer { margin-top: auto; font-size: 13px; color: var(--muted); }
`

const { serverWords } = require('../i18n')
const { normalizeLocale } = require('./locale')

const escapeHtml = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
// A value written into the page's script: no "</script>" can end it early
const scriptValue = value => JSON.stringify(value).replace(/</g, '\\u003c')

// locale: the phone's language ('es'; English by default), for the page's
// own words. The polls are the deck's, in the language the texts give.
function joinPage(locale) {
  const lang = normalizeLocale(String(locale || '')) || 'en'
  const words = serverWords(lang, 'join')
  const dir = lang === 'ar' ? ' dir="rtl"' : ''
  return `<!doctype html>
<html lang="${escapeHtml(lang)}"${dir}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${escapeHtml(words.title)}</title>
<style>${STYLES}</style>
</head>
<body>
<div class="wrap">
<header>Parallax</header>
<main id="main"><noscript>${escapeHtml(words.noscript)}</noscript></main>
<p id="note" role="status" aria-live="polite"></p>
<section id="qa" hidden></section>
<footer>${escapeHtml(words.footer)} <a href="/privacy">${escapeHtml(words.privacy)}</a></footer>
</div>
<script>(${joinClient.toString()})(window, ${scriptValue(words)}, ${scriptValue(lang)})</script>
</body>
</html>`
}

module.exports = joinPage
module.exports.joinClient = joinClient
