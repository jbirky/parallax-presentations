// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The page a phone answers a live session's polls on (/j, /j/<code>): small,
// the same for every session, and with no account. It follows the session's
// feed (services/live-sessions.js) and shows the open question, taking one
// answer per phone, which can be changed until voting closes.

// The page's script, run as source text: it uses nothing from outside itself
function joinClient(win) {
  const doc = win.document
  const main = doc.getElementById('main')
  const note = doc.getElementById('note')
  const code = (win.location.pathname.split('/')[2] || '').toLowerCase()
  const LETTERS = 'ABCDEFGHIJ'
  let poll = null
  let picked = []
  let sent = null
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
  const voteKey = () => 'pp-vote:' + code + ':' + poll.id + ':' + poll.options.length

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
      submit.addEventListener('click', vote)
    }
    const hint = open && poll.multiple ? el('p', 'Pick all that apply.', 'hint') : null
    show(el('h1', poll.question), hint, list, submit)
    if (open) return say(sent ? 'Your answer is in. You can change it until voting closes.' : '', 'good')
    if (poll.correct && sent) {
      const right = sent.length === poll.correct.length && sent.every(i => poll.correct.indexOf(i) >= 0)
      return say(right ? 'You got it right.' : 'Not this time.', right ? 'good' : 'bad')
    }
    say('Voting is closed.' + (poll.counts ? ' ' + poll.voters + (poll.voters === 1 ? ' answer.' : ' answers.') : ''))
  }

  function vote() {
    const asked = poll
    const choices = picked.slice()
    say('Sending…')
    win.fetch('/api/live/' + encodeURIComponent(code) + '/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ poll: asked.id, voter: voter, choices: choices }),
    }).then(res => res.json().catch(() => ({})).then(body => {
      if (!res.ok) throw new Error(body.error || 'That didn’t send. Try again.')
      if (!poll || poll.id !== asked.id) return
      sent = body.choices
      picked = sent.slice()
      store.set(voteKey(), JSON.stringify(sent))
      render()
    })).catch(err => {
      if (!poll || poll.id !== asked.id) return
      picked = sent ? sent.slice() : []
      render()
      say(err.message, 'bad')
    })
  }

  function take(next) {
    const changed = !next || !poll || next.id !== poll.id || next.options.join('\n') !== poll.options.join('\n')
    poll = next
    if (poll && changed) {
      try { sent = JSON.parse(store.get(voteKey())) } catch (e) { sent = null }
      picked = sent ? sent.slice() : []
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
  a { color: var(--accent); }
  #note { min-height: 1.5em; margin: 0; font-weight: 600; color: var(--muted); }
  #note.good { color: var(--good); }
  #note.bad { color: var(--bad); }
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
