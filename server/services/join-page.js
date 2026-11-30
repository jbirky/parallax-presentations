// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The page a phone answers a live session's polls on (/j, /j/<code>): small,
// the same for every session, and with no account. It follows the session's
// feed (services/live-sessions.js) and shows the open question (options, a
// number, a rating or words), taking one answer per phone, which can be
// changed until voting closes.

// The page's script, run as source text: it uses nothing from outside itself
function joinClient(win) {
  const doc = win.document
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

  const el = (tag, text, className) => {
    const node = doc.createElement(tag)
    if (text !== undefined) node.textContent = text
    if (className) node.className = className
    return node
  }
  const show = (...nodes) => { main.textContent = ''; nodes.forEach(n => n && main.appendChild(n)) }
  const say = (text, kind) => { note.textContent = text || ''; note.className = kind || '' }
  // "Voting is closed", with "closed" in red, and what follows
  const sayClosed = rest => {
    say('')
    note.append('Voting is ', el('span', 'closed', 'closed'), '.' + rest)
  }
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
  const answered = n => n + (n === 1 ? ' answer' : ' answers')
  const amount = n => (poll.prefix || '') + Number(n).toLocaleString('en-US', { maximumFractionDigits: 6 }) + (poll.suffix || '')

  function codeForm(message) {
    const form = el('form')
    const label = el('label', 'Enter the code on the screen')
    label.htmlFor = 'code'
    const input = el('input')
    Object.assign(input, { id: 'code', name: 'code', maxLength: 6, required: true, autocomplete: 'off', autocapitalize: 'none', spellcheck: false })
    const button = el('button', 'Join', 'primary')
    form.append(label, input, button)
    form.addEventListener('submit', e => {
      e.preventDefault()
      const value = input.value.trim().toLowerCase()
      if (value) win.location.assign('/j/' + encodeURIComponent(value))
    })
    show(el('h1', 'Join a presentation'), form)
    say(message, message ? 'bad' : '')
  }

  function waiting() {
    const link = el('a', 'Follow the slides')
    link.href = '/live/' + encodeURIComponent(code)
    show(el('h1', 'You’re in'), el('p', 'The next question will show here.'), link)
    say('')
  }

  function render() {
    if (!poll) return waiting()
    if (poll.kind === 'number') return renderNumber()
    if (poll.kind === 'rating') return renderRating()
    if (poll.kind === 'words') return renderWords()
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
        button.append(el('span', '✓ Correct', 'tag'))
      }
      button.addEventListener('click', () => {
        if (poll.multiple) {
          picked = mine ? picked.filter(n => n !== i) : picked.concat(i)
          render()
          say(picked.length ? 'Press Send answer when you’re ready.' : '')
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
      submit = el('button', 'Send answer', 'primary')
      submit.type = 'button'
      submit.disabled = !picked.length
      submit.addEventListener('click', () => vote())
    }
    const hint = open && poll.multiple ? el('p', 'Pick all that apply.', 'hint') : null
    show(el('h1', poll.question), hint, list, submit)
    if (open) return say(sent ? 'Your answer is in. You can change it until voting closes.' : '', 'good')
    if (poll.correct && sent) {
      const right = sent.length === poll.correct.length && sent.every(i => poll.correct.indexOf(i) >= 0)
      return say(right ? 'You got it right.' : 'Not this time.', right ? 'good' : 'bad')
    }
    sayClosed(poll.counts ? ' ' + poll.voters + (poll.voters === 1 ? ' answer.' : ' answers.') : '')
  }

  function renderNumber() {
    const open = poll.state === 'open'
    const range = 'A number from ' + amount(poll.min) + ' to ' + amount(poll.max)
    let form = null
    if (open) {
      form = el('form')
      const row = el('div', undefined, 'amount')
      const input = el('input')
      Object.assign(input, { id: 'answer', type: 'number', step: 'any', min: poll.min, max: poll.max, required: true, inputMode: 'decimal', autocomplete: 'off' })
      input.value = draft !== null ? draft : sent !== null ? sent : ''
      input.setAttribute('aria-label', 'Your answer')
      input.addEventListener('input', () => { draft = input.value })
      if (poll.prefix) row.append(el('span', poll.prefix, 'unit'))
      row.append(input)
      if (poll.suffix) row.append(el('span', poll.suffix, 'unit'))
      form.append(row, el('button', sent === null ? 'Send answer' : 'Change answer', 'primary'))
      form.noValidate = true
      form.addEventListener('submit', e => {
        e.preventDefault()
        const typed = String(input.value).trim()
        const value = Number(typed)
        if (!typed || !isFinite(value) || value < poll.min || value > poll.max) return say(range + ', please.', 'bad')
        vote({ value: value })
      })
    }
    show(el('h1', poll.question), el('p', range + '.', 'hint'), form)
    if (open) return say(sent !== null ? 'Your answer is in: ' + amount(sent) + '. You can change it until voting closes.' : '', 'good')
    const mine = sent !== null ? ' You said ' + amount(sent) + '.' : ''
    if (poll.answer !== undefined) {
      const off = sent !== null ? Math.round(Math.abs(sent - poll.answer) * 1e6) / 1e6 : null
      const how = off === null ? '' : off === 0 ? ' You got it exactly.' : ' You said ' + amount(sent) + ', off by ' + amount(off) + '.'
      return say('The answer is ' + amount(poll.answer) + '.' + how, off === 0 ? 'good' : '')
    }
    const count = poll.voters === undefined ? '' : ' ' + answered(poll.voters) + (poll.median === null || poll.median === undefined ? '.' : ', median ' + amount(poll.median) + '.')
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
    show(el('h1', poll.question), el('p', 'Rate from ' + poll.min + ' to ' + poll.max + '.', 'hint'), row, ends)
    if (open) return say(sent !== null ? 'Your answer is in: ' + sent + '. You can change it until voting closes.' : '', 'good')
    const average = poll.mean === undefined || poll.mean === null ? '' : ', average ' + poll.mean.toFixed(1)
    sayClosed((poll.voters === undefined ? '' : ' ' + answered(poll.voters) + average + '.') + (sent !== null ? ' You said ' + sent + '.' : ''))
  }

  function renderWords() {
    const open = poll.state === 'open'
    let form = null
    if (open) {
      form = el('form', undefined, 'words')
      const inputs = []
      for (let i = 0; i < poll.maxAnswers; i++) {
        const input = el('input')
        Object.assign(input, { type: 'text', maxLength: 40, autocomplete: 'off', placeholder: i ? 'Another, if you like' : 'A word or short phrase' })
        input.setAttribute('aria-label', 'Word ' + (i + 1))
        input.value = (draft || sent || [])[i] || ''
        input.addEventListener('input', () => { draft = inputs.map(x => x.value) })
        inputs.push(input)
        form.append(input)
      }
      form.append(el('button', sent ? 'Change answer' : 'Send', 'primary'))
      form.addEventListener('submit', e => {
        e.preventDefault()
        const words = inputs.map(x => x.value.trim()).filter(Boolean)
        if (!words.length) return say('Type a word first.', 'bad')
        vote({ words: words })
      })
    }
    // Once closed, what the screen shows
    let cloud = null
    if (!open && poll.words && poll.words.length) {
      cloud = el('ul', undefined, 'cloud')
      poll.words.forEach(w => cloud.append(el('li', w.word + (w.count > 1 ? ' ×' + w.count : ''))))
    }
    const ask = poll.maxAnswers === 1 ? 'Send one word or short phrase.' : 'Send up to ' + poll.maxAnswers + ' words or short phrases.'
    show(el('h1', poll.question), el('p', ask, 'hint'), form, cloud)
    if (open) return say(sent ? 'Sent: ' + sent.join(', ') + '. You can change your answer until voting closes.' : '', 'good')
    sayClosed((poll.voters === undefined ? '' : ' ' + answered(poll.voters) + '.') + (sent ? ' You said ' + sent.join(', ') + '.' : ''))
  }

  // Sends this phone's answer: { value } for a number or rating, { words }, or
  // else the options picked
  function vote(answer) {
    const asked = poll
    const body = answer || { choices: picked.slice() }
    say('Sending…')
    win.fetch('/api/live/' + encodeURIComponent(code) + '/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ poll: asked.id, voter: voter }, body)),
    }).then(res => res.json().catch(() => ({})).then(reply => {
      if (!res.ok) throw new Error(reply.error || 'That didn’t send. Try again.')
      if (!poll || poll.id !== asked.id) return
      draft = null
      if (kindOf(asked) === 'choice') { sent = reply.choices; picked = sent.slice() } else sent = kindOf(asked) === 'words' ? reply.words : reply.value
      store.set(voteKey(), JSON.stringify(sent))
      render()
    })).catch(err => {
      if (!poll || poll.id !== asked.id) return
      if (kindOf(asked) === 'choice') picked = sent ? sent.slice() : []
      render()
      say(err.message, 'bad')
    })
  }

  function take(next) {
    // The same again (a step on the presenter's screen) leaves what's typed
    if (next && poll && JSON.stringify(next) === JSON.stringify(poll)) return
    const changed = !next || !poll || next.id !== poll.id || next.kind !== poll.kind || takes(next) !== takes(poll)
    poll = next
    if (poll && changed) {
      try { sent = JSON.parse(store.get(voteKey())) } catch (e) { sent = null }
      // As kept for this kind of answer
      const kind = kindOf(poll)
      if (kind === 'number' || kind === 'rating') sent = typeof sent === 'number' ? sent : null
      else sent = Array.isArray(sent) ? sent : null
      picked = kind === 'choice' && sent ? sent.slice() : []
      draft = null
    }
    render()
  }

  function connect() {
    source = new win.EventSource('/api/live/' + encodeURIComponent(code) + '/stream')
    source.onmessage = e => {
      const data = JSON.parse(e.data)
      if (data.type === 'init' || data.type === 'poll') take(data.poll)
      if (data.type === 'ended') {
        ended = true
        source.close()
        show(el('h1', 'This session has ended'), el('p', 'Thanks for taking part.'))
        say('')
      }
    }
    source.onerror = () => {
      if (ended) return
      say('Reconnecting…')
      // A refused feed is closed for good: find out why, and try again
      if (source.readyState !== 2) return
      win.fetch('/api/live/' + encodeURIComponent(code) + '/status').then(res => {
        if (res.status === 404) return codeForm('No live session has the code ' + code.toUpperCase() + '.')
        win.setTimeout(connect, 5000)
      }).catch(() => win.setTimeout(connect, 5000))
    }
  }

  if (!code) codeForm('')
  else if (!/^[a-z0-9]{6}$/.test(code)) codeForm('A code has six letters and numbers.')
  else { show(el('h1', 'Joining…')); connect() }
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
  a { color: var(--accent); }
  #note { min-height: 1.5em; margin: 0; font-weight: 600; color: var(--muted); }
  #note.good { color: var(--good); }
  #note.bad { color: var(--bad); }
  #note .closed { color: var(--bad); }
  footer { margin-top: auto; font-size: 13px; color: var(--muted); }
`

function joinPage() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Join · Parallax</title>
<style>${STYLES}</style>
</head>
<body>
<div class="wrap">
<header>Parallax</header>
<main id="main"><noscript>Answering questions needs JavaScript.</noscript></main>
<p id="note" role="status" aria-live="polite"></p>
<footer>Answers are anonymous and deleted after 30 days. <a href="/privacy">Privacy</a></footer>
</div>
<script>(${joinClient.toString()})(window)</script>
</body>
</html>`
}

module.exports = joinPage
module.exports.joinClient = joinClient
