// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The page a presenter reviews a word cloud's words and a Q&A's questions on
// (/m/<code>#<token>):
// private to whoever has the link, on the presenting computer or a phone, with
// no sign-in. The token stays in the address's fragment, which browsers don't
// send; the page sends it with each request (services/live-sessions.js).

// The page's script, run as source text: it uses nothing from outside itself
function reviewClient(win) {
  const doc = win.document
  const main = doc.getElementById('main')
  const note = doc.getElementById('note')
  const code = (win.location.pathname.split('/')[2] || '').toLowerCase()
  const token = win.location.hash.slice(1)
  const url = '/api/live/' + encodeURIComponent(code) + '/review'
  let shown = ''
  let timer = null

  const el = (tag, text, className) => {
    const node = doc.createElement(tag)
    if (text !== undefined) node.textContent = text
    if (className) node.className = className
    return node
  }
  const show = (...nodes) => { main.textContent = ''; nodes.forEach(n => n && main.appendChild(n)) }
  const say = (text, kind) => { note.textContent = text || ''; note.className = kind || '' }
  const button = (text, className, act) => {
    const b = el('button', text, className)
    b.type = 'button'
    b.addEventListener('click', act)
    return b
  }

  function gone() {
    win.clearTimeout(timer)
    show(el('h1', 'Nothing to review'), el('p', 'This session has ended, or the link isn’t complete. Open it again with Review words in the editor.'))
    say('')
  }

  function again(ms) {
    win.clearTimeout(timer)
    timer = win.setTimeout(load, ms)
  }

  function load() {
    win.fetch(url, { headers: { 'X-Review-Token': token }, cache: 'no-store' }).then(res => {
      if (res.status === 404) return gone()
      if (!res.ok) throw new Error('refused')
      return res.json().then(data => {
        if (note.textContent === 'Reconnecting…') say('')
        render(data)
        again(1500)
      })
    }).catch(() => { say('Reconnecting…'); again(5000) })
  }

  // `body` says which words or questions, and what's said of them
  function decide(body) {
    say('')
    win.fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Review-Token': token },
      body: JSON.stringify(body),
    }).then(res => res.json().then(data => {
      if (!res.ok) throw new Error(data.error)
      render(data)
    })).catch(err => say(err.message || 'That didn’t send. Try again.', 'bad'))
  }

  // A list of words or questions, `items` as { text, note }, each with
  // `actions` ([label, status, kind]); `send(item, status)` says it
  function group(title, items, actions, send, extra) {
    if (!items.length) return null
    const section = el('section')
    const head = el('div', undefined, 'head')
    head.append(el('h3', title + ' (' + items.length + ')'))
    if (extra) head.append(extra)
    const list = el('ul')
    items.forEach(item => {
      const row = el('li')
      const text = el('span', item.text, 'word')
      if (item.note) text.append(el('small', ' ' + item.note))
      row.append(text)
      actions.forEach(a => {
        const b = button(a[0], a[2], () => send(item, a[1]))
        b.setAttribute('aria-label', a[0] + ' ' + item.text)
        row.append(b)
      })
      list.append(row)
    })
    section.append(head, list)
    return section
  }

  // The Q&A: waiting, showing, answered and hidden questions
  function questions(qa) {
    const block = el('article')
    block.append(el('h2', qa.title))
    block.append(el('p', 'Q&A' + (qa.moderate ? '' : ' · questions show as they arrive'), 'when'))
    const items = status => qa.questions.filter(q => q.status === status).map(q => ({ id: q.id, text: q.text, note: q.votes ? '▲ ' + q.votes : '' }))
    const send = (item, status) => decide({ questions: [item.id], status: status })
    const waiting = items('pending')
    const all = waiting.length > 1 ? button('Approve all', 'yes', () => decide({ questions: waiting.map(q => q.id), status: 'approved' })) : null
    const groups = [
      group('Waiting', waiting, [['Approve', 'approved', 'yes'], ['Hide', 'hidden', 'no']], send, all),
      group('Showing', items('approved'), [['Answered', 'answered', 'yes'], ['Hide', 'hidden', 'no']], send),
      group('Answered', items('answered'), [['Show again', 'approved', '']], send),
      group('Hidden', items('hidden'), [['Approve', 'approved', 'yes']], send),
    ].filter(Boolean)
    if (!groups.length) block.append(el('p', 'No questions yet.'))
    groups.forEach(g => block.append(g))
    return block
  }

  function render(data) {
    const said = JSON.stringify(data)
    if (said === shown) return
    shown = said
    const title = el('h1', 'Review')
    if (!data.polls.length && !data.qa) return show(title, el('p', 'Words show here once a word cloud opens in your presentation.'))
    // The one on screen first
    const polls = data.polls.slice().sort((a, b) => Number(b.active) - Number(a.active))
    const blocks = polls.map(poll => {
      const block = el('article')
      block.append(el('h2', poll.question))
      const when = poll.active ? (poll.state === 'open' ? 'On screen, voting open' : 'On screen, voting closed') : 'Not on screen'
      block.append(el('p', when + ' · ' + poll.voters + (poll.voters === 1 ? ' person has answered' : ' people have answered') + (poll.moderate ? '' : ' · words show as they arrive'), 'when'))
      const of = status => poll.words.filter(w => w.status === status).map(w => ({ key: w.key, text: w.word, note: w.count > 1 ? '×' + w.count : '' }))
      const send = (item, status) => decide({ poll: poll.id, words: [item.key], status: status })
      const waiting = of('pending')
      const all = waiting.length > 1 ? button('Approve all', 'yes', () => decide({ poll: poll.id, words: waiting.map(w => w.key), status: 'approved' })) : null
      const groups = [
        group('Waiting', waiting, [['Approve', 'approved', 'yes'], ['Hide', 'hidden', 'no']], send, all),
        group('On the cloud', of('approved'), [['Hide', 'hidden', 'no']], send),
        group('Hidden', of('hidden'), [['Approve', 'approved', 'yes']], send),
      ].filter(Boolean)
      if (!groups.length) block.append(el('p', 'No words yet.'))
      groups.forEach(g => block.append(g))
      return block
    })
    show(title, data.qa && questions(data.qa), ...blocks)
  }

  if (!/^[a-z0-9]{6}$/.test(code) || !token) gone()
  else load()
}

const STYLES = `
  :root { color-scheme: light dark; --ink: #1f1f22; --paper: #f4f3ef; --card: #ffffff; --line: #d8d6cf; --muted: #62615c; --good: #17734a; --bad: #b3261e; }
  @media (prefers-color-scheme: dark) { :root { --ink: #efeee9; --paper: #1d1d20; --card: #2a2a2e; --line: #44444a; --muted: #b2b0a9; --good: #6fd3a3; --bad: #ff9b93; } }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--paper); color: var(--ink); font: 16px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif; }
  .wrap { max-width: 620px; margin: 0 auto; padding: 20px 16px 40px; display: flex; flex-direction: column; gap: 12px; }
  header { font-weight: 800; letter-spacing: -0.01em; font-size: 20px; }
  h1 { font-size: 24px; margin: 8px 0; }
  article { border-top: 2px solid var(--line); padding-top: 8px; margin-top: 16px; }
  h2 { font-size: 19px; margin: 4px 0; overflow-wrap: anywhere; }
  .when { margin: 0 0 8px; color: var(--muted); font-size: 14px; }
  .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  h3 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); margin: 12px 0 6px; }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  li { display: flex; align-items: center; gap: 8px; background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 8px 8px 8px 12px; }
  .word { flex: 1; min-width: 0; overflow-wrap: anywhere; font-weight: 600; }
  small { color: var(--muted); font-weight: 400; }
  button { font: inherit; font-weight: 700; min-height: 44px; padding: 0 14px; border-radius: 8px; border: 2px solid var(--line); background: transparent; color: var(--ink); cursor: pointer; }
  button.yes { border-color: var(--good); color: var(--good); }
  button.no { border-color: var(--bad); color: var(--bad); }
  #note { min-height: 1.5em; margin: 0; font-weight: 600; color: var(--muted); }
  #note:empty { min-height: 0; }
  #note.bad { color: var(--bad); }
`

function reviewPage() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Review · Parallax</title>
<style>${STYLES}</style>
</head>
<body>
<div class="wrap">
<header>Parallax</header>
<p id="note" role="status" aria-live="polite"></p>
<main id="main"><noscript>Reviewing needs JavaScript.</noscript></main>
</div>
<script>(${reviewClient.toString()})(window)</script>
</body>
</html>`
}

module.exports = reviewPage
