// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The phone's page for a live session's polls, in the phone's language, with a
// translated deck's polls in it too
const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const { Window } = require('happy-dom')
const joinPage = require('../services/join-page')
const { serverWords } = require('../i18n')

const scriptOf = html => /<script>([\s\S]*)<\/script>/.exec(html)[1]

describe('the phone’s page in the phone’s language', () => {
  it('writes its own words in the language asked for, English by default', () => {
    const es = joinPage('es')
    assert.match(es, /<html lang="es">/)
    assert.match(es, /<title>Unirse · Parallax<\/title>/)
    assert.match(es, /Las respuestas son anónimas/)
    assert.match(joinPage('ar'), /<html lang="ar" dir="rtl">/)
    for (const page of [joinPage(), joinPage('xx'), joinPage('"><script>')]) assert.match(page, /<html lang="en">/)
    for (const html of [es, joinPage('ja'), joinPage()]) {
      assert.doesNotThrow(() => new Function(scriptOf(html)))
      assert.doesNotMatch(scriptOf(html), /innerHTML|insertAdjacentHTML|document\.write/)
    }
  })

  it('has every word of English in each language, falling back to English', () => {
    const en = serverWords('en', 'join')
    assert.ok(Object.keys(en).length > 50)
    for (const lang of ['es', 'zh', 'de', 'fr', 'ja', 'pt', 'ar', 'nl', 'ko', 'ru', 'vi']) {
      assert.deepEqual(Object.keys(serverWords(lang, 'join')).sort(), Object.keys(en).sort())
    }
    assert.equal(serverWords('xx', 'join').join, 'Join')
  })
})

// The page's script on a phone: a feed and a server, both faked
function phone({ lang = 'es', texts = {}, path = '/j/abc123' } = {}) {
  const win = new Window({ url: `https://parallax.test${path}` })
  win.document.body.innerHTML = '<main id="main"></main><p id="note"></p><section id="qa" hidden></section>'
  const sent = []
  let feed = null
  win.fetch = async (url, opts = {}) => {
    sent.push({ url, body: opts.body ? JSON.parse(opts.body) : undefined })
    const reply = url.includes('/texts') ? { lang, polls: texts } : url.includes('/vote') ? { choices: JSON.parse(opts.body).choices } : {}
    return { ok: true, status: 200, json: async () => reply }
  }
  win.EventSource = function () { feed = this }
  joinPage.joinClient(win, serverWords(lang, 'join'), lang)
  const settle = () => new Promise(resolve => setTimeout(resolve, 10))
  return { win, sent, settle, send: data => feed.onmessage({ data: JSON.stringify(data) }), text: sel => win.document.querySelector(sel)?.textContent }
}

describe('a translated deck’s polls on the phone', () => {
  const poll = { id: 'p1', question: 'Do you like it?', options: ['Yes', 'No'], state: 'open' }

  it('shows the poll in the phone’s language, and votes for options by their place', async () => {
    const p = phone({ texts: { p1: { question: '¿Te gusta?', options: ['Sí', 'No'] } } })
    await p.settle()
    assert.ok(p.sent[0].url.startsWith('/api/live/abc123/texts'))
    p.send({ type: 'init', poll, qa: null })
    await p.settle()
    assert.equal(p.text('h1'), '¿Te gusta?')
    const options = [...p.win.document.querySelectorAll('.option .text')].map(n => n.textContent)
    assert.deepEqual(options, ['Sí', 'No'])
    p.win.document.querySelector('.option').click()
    await p.settle()
    const vote = p.sent.find(s => s.url.endsWith('/vote'))
    assert.deepEqual(vote.body.choices, [0])
    assert.equal(p.text('#note'), 'Tu respuesta está enviada. Puedes cambiarla hasta que se cierre la votación.')
  })

  it('shows a poll as the presenter sent it when the texts lack it, after asking once more', async () => {
    const p = phone({ texts: {} })
    await p.settle()
    p.send({ type: 'init', poll, qa: null })
    await p.settle()
    assert.equal(p.text('h1'), 'Do you like it?')
    assert.equal(p.sent.filter(s => s.url.includes('/texts')).length, 2)
    // A poll whose options don't line up keeps the presenter's
    const q = phone({ texts: { p1: { question: '¿Te gusta?', options: ['Sí'] } } })
    await q.settle()
    q.send({ type: 'init', poll, qa: null })
    await q.settle()
    assert.equal(q.text('h1'), '¿Te gusta?')
    assert.deepEqual([...q.win.document.querySelectorAll('.option .text')].map(n => n.textContent), ['Yes', 'No'])
  })

  it('says voting is closed in the phone’s language, with the word marked', async () => {
    const p = phone({ lang: 'de' })
    await p.settle()
    p.send({ type: 'init', poll: { ...poll, state: 'closed', counts: [3, 1], voters: 4 }, qa: null })
    await p.settle()
    assert.equal(p.text('#note'), 'Die Abstimmung ist geschlossen. Antworten: 4.')
    assert.equal(p.text('#note .closed'), 'geschlossen')
  })
})
