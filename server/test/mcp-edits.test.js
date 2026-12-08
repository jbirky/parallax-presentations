// What an AI collaborator link's edits do to a deck (mcp/edits.js), and the
// Markdown they're written in (mcp/markdown.js). Needs no database.

const { describe, it, before } = require('node:test')
const assert = require('node:assert/strict')
const markdown = require('../mcp/markdown')
const { runEdits, EditError } = require('../mcp/edits')
const format = require('../mcp/format')

const deck = () => ({
  title: 'Talk',
  theme: 'black',
  slides: [
    { id: 's1', layout: 'title', notes: '', elements: [
      { id: 't1', type: 'text', placeholder: 'title', x: 60, y: 150, width: 840, height: 120, zIndex: 1, content: '<h2 style="text-align:center"></h2>' },
      { id: 'u1', type: 'text', placeholder: 'subtitle', x: 120, y: 282, width: 720, height: 80, zIndex: 2, content: '<p style="text-align:center"></p>' },
    ] },
    { id: 's2', background: { type: 'color', color: '#1e1e2e' }, elements: [
      { id: 'h2', type: 'text', x: 40, y: 30, width: 880, height: 80, zIndex: 1, content: '<h2>Old title</h2>' },
      { id: 'b2', type: 'shape', shape: 'rect', x: 40, y: 140, width: 200, height: 100, zIndex: 2, fill: '#333', text: '' },
    ] },
  ],
  annotationSets: [{ id: 'ink' }],
})
const fails = (edits, pattern) => assert.throws(() => runEdits(deck(), edits), err => err instanceof EditError && pattern.test(err.message))

describe("an AI collaborator's Markdown", () => {
  before(() => markdown.ready())

  it('becomes the HTML text boxes keep, with math and citations', () => {
    assert.equal(markdown.toHtml('- **Ohm**: $V = IR$ [@ohm1827]'),
      '<ul><li><p><strong>Ohm</strong>: <span data-math-latex="V = IR" data-math-display="false" data-math-fontsize="" data-math-color="" class="math-node math-inline"></span> '
      + '<sup data-cite="ohm1827" style="color:#6366f1;cursor:default">[ohm1827]</sup></p></li></ul>')
    assert.match(markdown.toHtml('$$\n\\int f\n$$'), /^<p><span data-math-latex="\\int f" data-math-display="true"/)
    assert.equal(markdown.toHtml('It costs $5 or $10'), '<p>It costs $5 or $10</p>')
    assert.equal(markdown.toHtml('```js\na < b\nc\n```'), '<pre><code class="language-js">a &lt; b\nc</code></pre>')
    assert.equal(markdown.toHtml('one\ntwo'), '<p>one<br>two</p>')
    assert.equal(markdown.toHtml(''), '')
  })

  it('never keeps raw HTML or unsafe links', () => {
    const html = markdown.toHtml('<img src=x onerror=alert(1)> [a](javascript:alert(1)) [b](https://example.com) ![pic](https://x/y.png)')
    assert.doesNotMatch(html, /<img|javascript:/)
    assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/)
    assert.match(html, /<a target="_blank" rel="noopener noreferrer nofollow" href="https:\/\/example.com">b<\/a>/)
    assert.match(html, /pic/)
  })

  it('reads back as it was written', () => {
    for (const md of ['- One $x$\n- Two [@k]', '# Head\n\nPara', '| a | b |\n| --- | --- |\n| 1 | 2 |']) {
      assert.equal(format.htmlToMarkdown(markdown.toHtml(md)), md)
    }
  })
})

describe("an AI collaborator's edits", () => {
  before(() => markdown.ready())

  it('fill a new slide through its layout', () => {
    const d = deck()
    const { lines, slideId, elementIds } = runEdits(d, [{ op: 'add_slide', layout: 'two-column', after: 2, title: 'Compare', body: ['- left', '- right'], notes: 'Pause', minutes: 2 }])
    assert.match(lines[0], /^Added slide 3 \(`[0-9a-f-]{36}`\), layout two-column\.$/)
    const slide = d.slides[2]
    assert.equal(slide.id, slideId)
    assert.equal(slide.layout, 'two-column')
    assert.deepEqual(slide.elements.map(el => el.placeholder), ['title', 'body', 'body'])
    assert.equal(slide.elements[0].content, '<h2>Compare</h2>')
    assert.equal(slide.elements[2].content, '<ul><li><p>right</p></li></ul>')
    assert.equal(slide.notes, 'Pause')
    assert.equal(slide.minutes, 2)
    assert.deepEqual(elementIds, slide.elements.map(el => el.id))
    // after a slide with the old dark default, it has it too, as the editor's new slides do
    assert.deepEqual(slide.background, { type: 'color', color: '#1e1e2e' })
    runEdits(d, [{ op: 'add_slide', after: 0 }])
    assert.equal(d.slides[0].background, undefined)
  })

  it("keep a placeholder's alignment, and a title box's heading", () => {
    const d = deck()
    runEdits(d, [
      { op: 'update_slide', slide: 1, title: '# Big *idea*', subtitle: 'By me' },
      { op: 'update_slide', slide: 's2', title: 'New title' },
    ])
    assert.equal(d.slides[0].elements[0].content, '<h2 style="text-align:center">Big <em>idea</em></h2>')
    assert.equal(d.slides[0].elements[1].content, '<p style="text-align:center">By me</p>')
    assert.equal(d.slides[1].elements[0].content, '<h2>New title</h2>')
  })

  it('change elements, the deck and the outline, and leave ink alone', () => {
    const d = deck()
    runEdits(d, [
      { op: 'update_element', slide: 2, element: 'b2', x: 100, fill: 'tomato', text: 'Label' },
      { op: 'add_element', slide: 2, type: 'text', x: 40, y: 300, width: 400, height: 100, text: 'A note' },
      { op: 'update_deck', theme: 'white', font: 'Georgia, serif' },
      { op: 'update_outline', slide: 1, outline: '- Hook\n  - A story\n    - Its end\n      - Too deep', section: 'Opening', minutes: 3 },
      { op: 'move_slide', slide: 2, after: 0 },
    ])
    assert.equal(d.slides[0].id, 's2')
    const shape = d.slides[0].elements.find(el => el.id === 'b2')
    assert.deepEqual([shape.x, shape.fill, shape.text], [100, 'tomato', 'Label'])
    const note = d.slides[0].elements[2]
    assert.deepEqual([note.type, note.content, note.sizeMode, note.zIndex], ['text', '<p>A note</p>', 'shrink', 3])
    assert.deepEqual([d.theme, d.globalFont], ['white', 'Georgia, serif'])
    // A theme replaces the old dark default, as the theme gallery does
    assert.equal(d.slides[0].background, undefined)
    assert.deepEqual(d.slides[1].outlineNotes.map(n => n.level), [0, 1, 2, 2])
    assert.deepEqual([d.slides[1].section, d.slides[1].minutes], ['Opening', 3])
    assert.deepEqual(d.annotationSets, [{ id: 'ink' }])
  })

  it("set the language the deck's content is in, check it, and clear it", () => {
    const d = deck()
    const { lines } = runEdits(d, [{ op: 'update_deck', lang: 'pt_br' }])
    assert.equal(d.lang, 'pt-BR')
    assert.match(lines.join('\n'), /language to pt-BR/)
    assert.match(format.deckOutline(d), /language pt-BR/)
    runEdits(d, [{ op: 'update_deck', lang: 'zh-hant' }])
    assert.equal(d.lang, 'zh-Hant')
    fails([{ op: 'update_deck', lang: 'not a language' }], /BCP 47/)
    fails([{ op: 'update_deck', lang: 'e' }], /BCP 47/)
    runEdits(d, [{ op: 'update_deck', lang: '' }])
    assert.equal('lang' in d, false)
    assert.match(format.deckOutline(d), /language not set/)
  })

  it("keep the deck's, slides' and elements' translations, and get_deck lists them", () => {
    const d = deck()
    const { textHash } = require('../mcp/shared')
    d.lang = 'en'
    d.languages = ['es', 'fr']
    d.i18n = { es: { title: { t: 'Charla', s: textHash('Talk') } } }
    d.slides[1].i18n = { es: { notes: { t: 'notas', s: 'ffffffff' } } }
    d.slides[1].elements[0].i18n = { es: { content: { t: '<h2>Título viejo</h2>', s: textHash('<h2>Old title</h2>') }, _box: { width: 900 } } }
    d.slides[1].elements[1].i18n = { es: { text: { t: 'caja', s: textHash('box') } } }
    runEdits(d, [
      { op: 'update_element', slide: 2, element: 'h2', text: '## New title', x: 50 },
      { op: 'update_element', slide: 2, element: 'b2', text: 'box', fill: '#444444' },
      { op: 'update_slide', slide: 2, notes: 'Some notes' },
      { op: 'update_deck', title: 'Talk' },
      { op: 'add_slide', layout: 'title', title: 'More' },
    ])
    assert.deepEqual(d.languages, ['es', 'fr'])
    assert.equal(d.i18n.es.title.t, 'Charla')
    assert.equal(d.slides[1].i18n.es.notes.t, 'notas')
    assert.equal(d.slides[1].elements[0].i18n.es._box.width, 900)
    assert.equal(d.slides[1].elements[1].i18n.es.text.t, 'caja')
    // The title box's source changed, the box's didn't, and nothing is in French yet
    assert.match(format.deckOutline(d), /language en · translations es \(\d+ missing, 2 stale\), fr \(\d+ missing\)/)
  })

  it("set the deck's text styles field by field, and put them back", () => {
    const d = deck()
    const { lines } = runEdits(d, [{ op: 'update_deck', textStyles: { h2Size: 48, bodySize: '30', headingFont: "'Computer Modern Serif', serif", headingWeight: 600 } }])
    assert.deepEqual(d.textStyles, { bodySize: 30, h2Size: 48, headingFont: "'Computer Modern Serif', serif", headingWeight: 600 })
    assert.match(lines[0], /text styles to H1 105px, H2 \(slide titles\) 48px, H3 54\.6px, body 30px · heading font Computer Modern Serif · heading weight 600/)
    assert.match(format.deckOutline(d), /· text H1 105px, H2 \(slide titles\) 48px, H3 54\.6px, body 30px · heading font Computer Modern Serif/)
    // Only what's given changes; null and "" go back to the defaults, as does a default size
    runEdits(d, [{ op: 'update_deck', textStyles: { bodySize: null, headingFont: '', h1Size: 105 } }])
    assert.deepEqual(d.textStyles, { h2Size: 48, headingWeight: 600 })
    const back = runEdits(d, [{ op: 'update_deck', textStyles: null }])
    assert.equal('textStyles' in d, false)
    assert.match(back.lines[0], /text styles back to the defaults/)
    assert.doesNotMatch(format.deckOutline(d), /text H1/)
  })

  it("give the deck colors and a stylesheet of its own, and say what was left out", () => {
    const d = deck()
    const { lines } = runEdits(d, [{ op: 'update_deck', themeColors: { heading: '#d62828', accent: 'rgb(29, 53, 87)' }, themeCss: '[data-placeholder=title] h2 { border-bottom: 6px solid var(--px-accent) }\n.px-slide ~ div { display: none }' }])
    assert.deepEqual(d.themeColors, { heading: '#d62828', accent: 'rgb(29, 53, 87)' })
    assert.match(d.themeCss, /^\[data-placeholder=title\] h2/)
    assert.match(lines[0], /own colors to heading #d62828, accent rgb\(29, 53, 87\), stylesheet \(\d+ characters; left out when drawn: line 2: Its selectors reach outside the slide\)/)
    assert.match(format.deckOutline(d), /own colors heading #d62828, accent rgb\(29, 53, 87\) · stylesheet \d+ characters \(get_theme\)/)
    const theme = format.themeText(d, ['title', 'title-content'])
    assert.match(theme, /headings #d62828, links #42affa, accent rgb\(29, 53, 87\)/)
    assert.match(theme, /```css\n\[data-placeholder=title\] h2/)
    assert.match(theme, /Left out when drawn: line 2: Its selectors reach outside the slide/)
    assert.match(theme, /slides in one layout \(title, title-content\)/)
    // One color back to the theme's; a new theme clears the rest, unless given
    runEdits(d, [{ op: 'update_deck', themeColors: { heading: null } }])
    assert.deepEqual(d.themeColors, { accent: 'rgb(29, 53, 87)' })
    runEdits(d, [{ op: 'update_deck', theme: 'night', themeColors: { link: '#ff00ff' } }])
    assert.deepEqual(d.themeColors, { accent: 'rgb(29, 53, 87)', link: '#ff00ff' })
    const cleared = runEdits(d, [{ op: 'update_deck', theme: 'white', themeCss: '' }])
    assert.equal('themeColors' in d, false)
    assert.equal('themeCss' in d, false)
    assert.match(cleared.lines[0], /theme to white, own colors back to the theme's, stylesheet removed/)
    assert.match(format.themeText(d), /No colors of the deck's own[\s\S]*None yet/)
  })

  it('turn Beamer into slides, with the references they cite', () => {
    const d = deck()
    d.bibliography = [{ type: 'article', key: 'old2019', title: 'Older' }]
    const source = String.raw`\documentclass{beamer}
\newcommand{\RC}{\ensuremath{RC}}
\begin{document}
\section{Filters}
\begin{frame}{Cutoff}
\begin{itemize}
\item<1-> $f_c = 1/2\pi\RC$ \cite{smith2020}
\item<2-> Also \cite{nobody}
\end{itemize}
\note{Say it slowly}
\end{frame}
\begin{frame}{A figure}
\includegraphics{plot.png}
\end{frame}
\end{document}`
    const { lines, slideId } = runEdits(d, [{ op: 'import_beamer', after: 1, source, bibtex: '@article{smith2020, title={On filters}, author={Smith, A.}, year={2020}}' }])
    const added = d.slides.slice(1, 3)
    assert.equal(d.slides.length, 4)
    assert.equal(slideId, added[0].id)
    assert.match(lines[0], /^Added 2 slides from 2 frames, as slides 2 to 3\./)
    assert.match(lines[0], /1 reference joined the bibliography: smith2020\./)
    assert.match(lines[0], /show as \[key\]: nobody\./)
    assert.match(lines[0], /empty boxes, since Parallax has no copy of them: plot\.png\./)
    const texts = added[0].elements.map(el => el.content || '').join('\n')
    assert.match(texts, /Cutoff/)
    // The source's own macros, expanded
    assert.match(texts, /data-math-latex="f_c = 1\/2\\pi\\ensuremath\{RC\}"/)
    assert.match(texts, /<sup data-cite="smith2020"[^>]*>\[1\]<\/sup>/)
    assert.equal(added[0].notes, 'Say it slowly')
    assert.equal(added[0].section, 'Filters')
    assert.deepEqual(d.bibliography.map(e => e.key), ['old2019', 'smith2020'])
    // Steps are fragments on the slide, as the editor's import makes them
    assert.ok(added[0].elements.some(el => el.fragment), 'the second item comes in at a step')
  })

  it('keep a graph region’s hatched fill, and the special functions of probability', () => {
    const d = deck()
    runEdits(d, [{ op: 'add_element', slide: 1, type: 'graph', spec: { expressions: [
      { text: '0 <= y <= normpdf(x) {x >= z}', fill: 'hatched' }, { text: 'z = 1.5', slider: { min: -3, max: 3, step: 0.1 } },
      { text: 'y = x^(a-1)(1-x)^(b-1)/beta(a, b)', fill: 'solid' }, { text: 'a = 3' }, { text: 'b = 5' },
    ] } }])
    const graph = d.slides[0].elements.at(-1)
    assert.equal(graph.expressions[0].fill, 'hatched')
    assert.equal(graph.expressions[2].fill, undefined) // solid is the default, so not kept
    assert.match([].concat(require('../mcp/guides').readElement(graph)).join('\n'), /hatched/)
    fails([{ op: 'add_element', slide: 1, type: 'graph', spec: { expressions: [{ text: 'y < x', fill: 'dotted' }] } }], /fill must be one of: solid, hatched/)
  })

  it('add audience polls, quizzes by their correct letters, and change them', () => {
    const d = deck()
    runEdits(d, [{ op: 'add_element', slide: 2, type: 'poll', spec: { question: 'Which is right?', options: ['One', 'Two', 'Three'], correct: ['b'] } }])
    const poll = d.slides[1].elements.at(-1)
    assert.deepEqual([poll.type, poll.options, poll.correct, poll.multiple, poll.showResults, poll.fontSize], ['poll', ['One', 'Two', 'Three'], [1], false, 'live', 24])
    assert.deepEqual([poll.width, poll.height], [800, 340])
    assert.deepEqual(require('../mcp/guides').readElement(poll).slice(0, 3), ['   Quiz: "Which is right?"', '   A. One', '   B. Two (correct)'])
    // other fields change, the answers kept; fewer options drop their marks
    runEdits(d, [{ op: 'update_element', slide: 2, element: poll.id, spec: { showResults: 'closed' } }])
    assert.deepEqual(d.slides[1].elements.at(-1).correct, [1])
    runEdits(d, [{ op: 'update_element', slide: 2, element: poll.id, spec: { options: ['Yes', 'No'], correct: [] } }])
    assert.deepEqual(d.slides[1].elements.at(-1).correct, [])
    for (const [spec, why] of [
      [{ question: 'Q', options: ['only'] }, /2 to 10/], [{ question: 'Q', options: ['a', 'b'], correct: ['C'] }, /letter, A to B/],
      [{ options: ['a', 'b'] }, /question/], [{ question: 'Q', options: ['a', 'b'], showResults: 'never' }, /showResults/],
    ]) fails([{ op: 'add_element', slide: 2, type: 'poll', spec }], why)
  })

  it('add number polls and graphs of their answers', () => {
    const d = deck()
    runEdits(d, [{ op: 'add_element', slide: 2, type: 'poll', spec: { question: 'The most you’d pay?', kind: 'number', min: 0, max: 20, prefix: '$' } }])
    const poll = d.slides[1].elements.at(-1)
    assert.deepEqual([poll.kind, poll.min, poll.max, poll.answer, poll.prefix, poll.suffix], ['number', 0, 20, null, '$', ''])
    assert.equal(poll.options, undefined)
    const read = require('../mcp/guides').readElement(poll).join('\n')
    assert.match(read, /Number poll: "The most you’d pay\?", from 0 to 20/)
    assert.ok(read.includes(`"poll:${poll.id}"`))

    const line = { data: { dataset: `poll:${poll.id}`, x: 'at_least', y: 'answer', mark: 'line' } }
    runEdits(d, [{ op: 'add_element', slide: 2, type: 'graph', spec: { expressions: [line, { text: 'y = 12 - x/2' }] } }])
    const graph = d.slides[1].elements.at(-1)
    assert.equal(graph.expressions[0].data.dataset, `poll:${poll.id}`)
    assert.equal(graph.equalScale, false)

    const tries = (data, why) => assert.throws(() => runEdits(d, [{ op: 'add_element', slide: 2, type: 'graph', spec: { expressions: [{ data }] } }]), err => err instanceof EditError && why.test(err.message))
    tries({ dataset: 'poll:nope', x: 'at_least', y: 'answer' }, /no poll data "poll:nope".*polls: poll:/)
    tries({ dataset: `poll:${poll.id}`, x: 'votes', y: 'answer' }, /no column "votes".*answer, at_least, at_most/)
    fails([{ op: 'add_element', slide: 1, type: 'graph', spec: { expressions: [line] } }], /has no poll yet/)

    // the right answer makes it a quiz; a choice poll takes no range
    runEdits(d, [{ op: 'update_element', slide: 2, element: poll.id, spec: { answer: 8 } }])
    assert.equal(d.slides[1].elements.find(el => el.id === poll.id).answer, 8)
    for (const [spec, why] of [
      [{ question: 'Q', kind: 'number', options: ['a', 'b'] }, /takes no options/],
      [{ question: 'Q', kind: 'number', min: 5, max: 5 }, /max must be above min/],
      [{ question: 'Q', kind: 'number', max: 10, answer: 11 }, /answer/],
      [{ question: 'Q', options: ['a', 'b'], max: 10 }, /other kinds of poll/],
    ]) fails([{ op: 'add_element', slide: 2, type: 'poll', spec }], why)
    // and back to options
    runEdits(d, [{ op: 'update_element', slide: 2, element: poll.id, spec: { kind: 'choice', options: ['Yes', 'No'] } }])
    assert.equal(d.slides[1].elements.find(el => el.id === poll.id).kind, 'choice')
  })

  it('add ratings and word clouds, and switch a poll between kinds', () => {
    const d = deck()
    runEdits(d, [
      { op: 'add_element', slide: 2, type: 'poll', spec: { question: 'How clear?', kind: 'rating', max: 7, lowLabel: 'Lost' } },
      { op: 'add_element', slide: 2, type: 'poll', spec: { question: 'One word?', kind: 'words', moderate: false } },
    ])
    const [rating, cloud] = d.slides[1].elements.slice(-2)
    assert.deepEqual([rating.kind, rating.min, rating.max, rating.lowLabel, rating.highLabel], ['rating', 1, 7, 'Lost', ''])
    assert.deepEqual([cloud.kind, cloud.maxAnswers, cloud.moderate], ['words', 3, false])
    const read = el => require('../mcp/guides').readElement(el).join('\n')
    assert.match(read(rating), /Rating: "How clear\?", from 1 to 7 \(low: "Lost"/)
    assert.match(read(cloud), /Word cloud: "One word\?", up to 3 words from each person/)
    runEdits(d, [{ op: 'add_element', slide: 2, type: 'graph', spec: { expressions: [{ data: { dataset: `poll:${cloud.id}`, x: 'rank', y: 'count', label: 'word', mark: 'bars' } }] } }])
    // a number poll's range isn't a rating's scale
    runEdits(d, [{ op: 'update_element', slide: 2, element: rating.id, spec: { kind: 'number', min: 0, max: 100 } }])
    runEdits(d, [{ op: 'update_element', slide: 2, element: rating.id, spec: { kind: 'rating' } }])
    const again = d.slides[1].elements.find(el => el.id === rating.id)
    assert.deepEqual([again.kind, again.min, again.max], ['rating', 1, 5])
    for (const [spec, why] of [
      [{ question: 'Q', kind: 'rating', max: 11 }, /max/],
      [{ question: 'Q', kind: 'words', maxAnswers: 6 }, /maxAnswers/],
      [{ question: 'Q', kind: 'words', options: ['a', 'b'] }, /takes no options/],
      [{ question: 'Q', options: ['a', 'b'], moderate: true }, /other kinds of poll/],
    ]) fails([{ op: 'add_element', slide: 2, type: 'poll', spec }], why)
  })

  it('add Q&As, market games and choices of the next slide', () => {
    const d = deck()
    runEdits(d, [
      { op: 'add_element', slide: 1, type: 'poll', spec: { question: 'Questions?', kind: 'qa' } },
      { op: 'add_element', slide: 1, type: 'poll', spec: { question: 'Apples', kind: 'market', max: 20, suffix: ' coins', prefix: '' } },
      { op: 'add_element', slide: 1, type: 'poll', spec: { question: 'Which next?', options: ['Two', 'None'], goTo: [2, null] } },
    ])
    const [qa, market, choice] = d.slides[0].elements.slice(-3)
    assert.deepEqual([qa.kind, qa.moderate, qa.options], ['qa', true, undefined])
    assert.deepEqual([market.kind, market.min, market.max, market.prefix, market.suffix], ['market', 1, 20, '', ' coins'])
    assert.deepEqual([choice.goTo, choice.correct, choice.multiple], [[d.slides[1].id, null], [], false])
    const read = el => require('../mcp/guides').readElement(el, d).join('\n')
    assert.match(read(choice), /Choice of slide[\s\S]*A\. Two → slide 2/)
    assert.match(read(market), /Market game: "Apples", buyers' values and sellers' costs from 1 to 20/)
    runEdits(d, [{ op: 'update_element', slide: 1, element: choice.id, spec: { options: ['Two', 'Three', 'Four'] } }])
    assert.deepEqual(d.slides[0].elements.find(el => el.id === choice.id).goTo, [d.slides[1].id, null, null])
    for (const [spec, why] of [
      [{ question: 'Q', options: ['a', 'b'], goTo: [9, null] }, /slide number from 1 to/],
      [{ question: 'Q', options: ['a', 'b'], goTo: [1, null] }, /own slide/],
      [{ question: 'Q', options: ['a', 'b'], goTo: [2, null], correct: ['A'] }, /no right answer/],
      [{ question: 'Q', kind: 'qa', options: ['a', 'b'] }, /takes no options/],
      [{ question: 'Q', kind: 'words', goTo: [2] }, /goTo belongs/],
      [{ question: 'Q', kind: 'market', min: 5, max: 5 }, /max must be above min/],
    ]) fails([{ op: 'add_element', slide: 1, type: 'poll', spec }], why)
  })

  it('add scores from ABC notation or a template, sized to their shape', () => {
    const d = deck()
    const { lines } = runEdits(d, [
      { op: 'add_element', slide: 2, type: 'music', spec: { source: 'T:Scale\nM:4/4\nL:1/4\nK:C\nC D E F | G A B c |]', reveal: 'measure', noteNames: 'letters' } },
      { op: 'add_element', slide: 1, type: 'music', template: 'piano', spec: { player: false } },
    ])
    const score = d.slides[1].elements[2], piano = d.slides[0].elements[2]
    assert.deepEqual([score.type, score.theme, score.reveal, score.noteNames, score.player], ['music', 'dark', 'measure', 'letters', true])
    const box = require('../mcp/shared').musicBox(score)
    assert.ok(Math.abs(score.height / score.width - box.h / box.w) < 0.01, 'keeps its shape')
    assert.match(piano.source, /V:LH clef=bass/)
    assert.equal(piano.player, false)
    assert.match(lines[1], /from the piano template\./)
    assert.match([].concat(require('../mcp/guides').readElement(score)).join('\n'), /2 measures in 1 line; reveal: measure \(2 steps\)/)
  })

  it('add image viewers of the presentation’s own pictures', () => {
    const d = deck()
    const src = '/uploads/d1/a.jpg', spec = { src, alt: 'A painting', naturalW: 4000, naturalH: 2000 }
    runEdits(d, [{ op: 'add_element', slide: 2, type: 'imageviewer', spec: { ...spec, views: [{ x: 0.2, y: 0.3, zoom: 6, caption: 'The mirror' }] } }], { deckId: 'd1' })
    const el = d.slides[1].elements[2]
    assert.deepEqual([el.type, el.mode, el.width / el.height, el.views[0].zoom], ['imageviewer', 'zoom', 2, 6])
    assert.match([].concat(require('../mcp/guides').readElement(el)).join('\n'), /The mirror/)
    // One on a slide already can be compared with another, and keeps its views
    runEdits(d, [{ op: 'update_element', slide: 2, element: el.id, spec: { mode: 'side', src2: '/uploads/d1/b.jpg', alt2: 'Its X-ray' } }], { deckId: 'd1' })
    assert.deepEqual([d.slides[1].elements[2].mode, d.slides[1].elements[2].views.length], ['side', 1])
    const bad = (changes, pattern) => assert.throws(() => runEdits(deck(), [{ op: 'add_element', slide: 1, type: 'imageviewer', spec: { ...spec, ...changes } }], { deckId: 'd1' }), err => err instanceof EditError && pattern.test(err.message), pattern.source)
    bad({ src: '/uploads/d2/a.jpg' }, /picture of this presentation/)
    bad({ src: '/uploads/d1/../d2/a.jpg' }, /picture of this presentation/)
    bad({ src: 'https://example.org/a.jpg' }, /picture of this presentation/)
    bad({ mode: 'fade' }, /give src2/)
    bad({ alt: '' }, /Give alt/)
  })

  it('add Gantt charts from Mermaid gantt syntax or a template, sized to their shape', () => {
    const d = deck()
    const { lines } = runEdits(d, [
      { op: 'add_element', slide: 2, type: 'gantt', spec: { source: 'section Build\nDesign :a1, 2027-01-04, 3w\nTesting :after a1, 2w', reveal: 'task' } },
      { op: 'add_element', slide: 1, type: 'gantt', template: 'grant', spec: { labels: 'bar' } },
    ])
    const chart = d.slides[1].elements[2], grant = d.slides[0].elements[2]
    assert.deepEqual([chart.type, chart.theme, chart.reveal, chart.arrows, chart.labels], ['gantt', 'dark', 'task', true, 'left'])
    assert.ok(Math.abs(chart.height / chart.width - require('../mcp/shared').ganttBox(chart).h / 900) < 0.01, 'keeps its shape')
    assert.match(grant.source, /group 12 Year/)
    assert.equal(grant.labels, 'bar')
    assert.match(lines[1], /from the grant template\./)
    assert.match([].concat(require('../mcp/guides').readElement(chart)).join('\n'), /reveal: task \(2 steps\)/)
  })

  it('add ray diagrams, saying where the image is', () => {
    const d = deck()
    const { lines } = runEdits(d, [
      { op: 'add_element', slide: 2, type: 'raydiagram', spec: { parts: [{ id: 'L1', kind: 'lens', x: 0, f: 10 }], sources: [{ id: 'O1', kind: 'object', x: -25, h: 3, rays: [{ kind: 'parallel', on: true, step: 1 }, { kind: 'center', on: true, step: 2 }] }], image: { step: 3 } } },
      { op: 'add_element', slide: 1, type: 'raydiagram', template: 'prism' },
    ])
    const ray = d.slides[1].elements[2], prism = d.slides[0].elements[2]
    assert.deepEqual([ray.type, ray.color, ray.parts[0].f, ray.image.step], ['raydiagram', '#ffffff', 10, 3])
    assert.match(lines.join('\n'), /16\.7 cm past the lens · real · inverted/)
    assert.equal(prism.parts[0].kind, 'prism')
    assert.match([].concat(require('../mcp/guides').readElement(ray)).join('\n'), /L1 lens f=10 at x=0/)
    fails([{ op: 'add_element', slide: 1, type: 'raydiagram', spec: { parts: [{ kind: 'wormhole' }] } }], /parts\[0\]\.kind must be one of: lens, mirror/)
    fails([{ op: 'add_element', slide: 1, type: 'raydiagram', spec: {} }], /A ray diagram needs parts/)
  })

  it('add neural networks, giving their parameters and checking their spec and paths', () => {
    const d = deck()
    const { lines } = runEdits(d, [
      { op: 'add_element', slide: 2, type: 'neuralnet', spec: { title: 'Tiny', spec: 'input 784\nlinear 128\nrelu\nlinear 10', view: 'neurons', steps: [{ build: true }, { zoom: 'Linear, 128 › Output' }] } },
      { op: 'add_element', slide: 1, type: 'neuralnet', template: 'lenet' },
    ])
    const net = d.slides[1].elements[2], lenet = d.slides[0].elements[2]
    assert.deepEqual([net.type, net.view, net.theme, net.steps.length], ['neuralnet', 'neurons', 'dark', 2])
    assert.match(lines.join('\n'), /101,770 parameters in 4 layers; 784 in, 10 out; 4 slide steps/)
    assert.match(lines.join('\n'), /61,706 parameters/)
    assert.equal(lenet.title, 'LeNet-5')
    assert.match([].concat(require('../mcp/guides').readElement(net)).join('\n'), /view: neurons; 101,770 parameters/)
    fails([{ op: 'add_element', slide: 1, type: 'neuralnet', spec: { spec: 'input 3x32x32\nconv 16 k3 p1 @a\nconv 32 k3 s2 p1\nadd @a' } }], /line 4:/)
    fails([{ op: 'add_element', slide: 1, type: 'neuralnet', spec: { spec: 'input 784\nlinear 10', zoom: 'Conv 3×3, 64' } }], /doesn't lead anywhere/)
    fails([{ op: 'add_element', slide: 1, type: 'neuralnet', spec: { view: 'pie' } }], /needs spec\.spec/)
    fails([{ op: 'add_element', slide: 1, type: 'neuralnet', template: 'lenet', spec: { view: 'pie' } }], /view must be one of/)
  })

  it('add graphs, tables and diagrams from their guides, checked as their editors check them', () => {
    const d = { ...deck(), theme: 'white' }
    const datasets = [{ name: 'planets', columns: [{ name: 'period' }, { name: 'mass' }] }]
    const { lines } = runEdits(d, [
      { op: 'add_element', slide: 1, type: 'graph', spec: { expressions: [{ text: 'y = a x^2' }, { text: 'a = 1', slider: { min: 0, max: 3, step: 0.1 } }, { data: { dataset: 'planets', x: 'period', y: 'mass' } }], yScale: 'log' } },
      { op: 'add_element', slide: 1, type: 'circuit', template: 'rc', x: 40, y: 40, width: 300 },
      { op: 'add_element', slide: 2, type: 'venn', spec: { sets: [{ id: 'A', label: 'Cats' }, { id: 'B', label: 'Dogs' }], expr: "A ∩ B'", buildUp: 'every' } },
      { op: 'add_element', slide: 2, type: 'table', spec: { data: [['Planet', 'Mass'], ['Mars', 0.107]] } },
    ], { datasets })
    const [graph, circuit] = d.slides[0].elements.slice(2)
    // Centered at its editor's size, over what's there, with the next colors on a light slide
    assert.deepEqual([graph.x, graph.y, graph.width, graph.height, graph.zIndex], [200, 70, 560, 400, 3])
    assert.equal(graph.theme, 'light')
    assert.deepEqual(graph.expressions.map(e => e.color), ['#c74440', undefined, '#2d70b3'])
    assert.equal(graph.yScale, 'log')
    assert.match(lines[0], /^Added a graph `[0-9a-f-]{36}` to slide 1 at x 200, y 70, 560×400\.$/)
    // A template's diagram, its height following its shape
    assert.deepEqual([circuit.type, circuit.x, circuit.width], ['circuit', 40, 300])
    assert.ok(circuit.edges.some(e => e.part === 'capacitor'))
    assert.equal(circuit.color, '#1a1a1a')
    assert.match(lines[1], /from the rc template\./)
    const venn = d.slides[1].elements[2]
    assert.equal(venn.expr, "A ∩ B'")
    assert.ok(venn.layers.length > 0, 'built up in steps')
    // The second slide's own dark background gives light ink
    assert.equal(venn.color, '#ffffff')
    assert.deepEqual(d.slides[1].elements[3].data, [['Planet', 'Mass'], ['Mars', '0.107']])

    // An HTML embed: the AI's own HTML and JavaScript, centered at a size that fits
    runEdits(d, [{ op: 'add_element', slide: 2, type: 'html', spec: { content: '<div id="b"></div>\r\n<script>draw()</script>' } }])
    const embed = d.slides[1].elements.find(el => el.type === 'html')
    assert.deepEqual([embed.x, embed.y, embed.width, embed.height, embed.content], [60, 70, 840, 400, '<div id="b"></div>\n<script>draw()</script>'])
    // Steps: clicks its page hears with parallax.onStep, which update_element keeps when the content changes
    const stepped = '<div id="b"></div><script>parallax.onStep(s => draw(s))</script>'
    runEdits(d, [{ op: 'update_element', slide: 2, element: embed.id, spec: { content: stepped, steps: 3, stepStart: 2 } }])
    assert.deepEqual([embed.content, embed.steps, embed.stepStart], [stepped, 3, 2])
    runEdits(d, [{ op: 'update_element', slide: 2, element: embed.id, spec: { content: stepped.replace('draw(s)', 'paint(s)') } }])
    assert.deepEqual([embed.steps, embed.stepStart], [3, 2])
    assert.match(format.slideDetail(d, format.findSlide(d, 2)), /HTML, 1 line, 3 steps from the slide's click 2:/)
    // get_slide gives a long embed's code whole, newlines kept, to change and send back
    const long = '<div id="b"></div>\n<script>\n' + 'draw();\n'.repeat(300) + 'parallax.onStep(s => paint(s))\n</script>'
    runEdits(d, [{ op: 'update_element', slide: 2, element: embed.id, spec: { content: long } }])
    assert.ok(format.slideDetail(d, format.findSlide(d, 2)).includes(JSON.stringify(long)))

    // get_slide reads them back as spec
    const detail = format.slideDetail(d, format.findSlide(d, 1))
    assert.match(detail, /Graph: x -10 to 10, y -7 to 7, log y/)
    assert.match(detail, /- `[a-z0-9]+` "y = a x\^2" \(color #c74440\)/)
    assert.match(detail, /data: \{"dataset":"planets","x":"period","y":"mass"\}/)
    assert.match(detail, /- `C1` capacitor|capacitor/)

    // update_element's spec replaces only the fields it gives
    runEdits(d, [{ op: 'update_element', slide: 1, element: graph.id, spec: { view: { xMin: 0, xMax: 5, yMin: 0.1, yMax: 100 }, equalScale: false } }], { datasets })
    const changed = d.slides[0].elements.find(el => el.id === graph.id)
    assert.equal(changed.expressions.length, 3)
    assert.deepEqual(changed.view, { xMin: 0, xMax: 5, yMin: 0.1, yMax: 100 })
    assert.equal(changed.yScale, 'log')

    const bad = (edit, pattern) => assert.throws(() => runEdits(deck(), [edit], { datasets }), err => err instanceof EditError && pattern.test(err.message), pattern.source)
    bad({ op: 'add_element', slide: 1, type: 'graph', spec: { expressions: [{ text: 'y = kx' }] } }, /uses k, which no line defines\. Add a slider line such as "k = 1"/)
    bad({ op: 'add_element', slide: 1, type: 'graph', spec: { expressions: [{ text: 'y = 2x +' }] } }, /expressions\[0\] \("y = 2x \+"\): Something’s missing at the end/)
    bad({ op: 'add_element', slide: 1, type: 'graph', spec: { expressions: [{ data: { dataset: 'planets', x: 'period', y: 'radius' } }] } }, /has no column "radius" \(for y\)\. Its columns: period, mass/)
    bad({ op: 'add_element', slide: 1, type: 'graph', spec: { expressions: [{ data: { dataset: 'stars', x: 'a', y: 'b' } }] } }, /no dataset "stars" linked to the presentation\. It has: planets/)
    bad({ op: 'add_element', slide: 1, type: 'venn', spec: { sets: [{ id: 'A' }, { id: 'B' }], expr: 'A ∩ (B' } }, /This bracket is never closed/)
    bad({ op: 'add_element', slide: 1, type: 'timing', spec: { source: '{ signal: [ { name: 1, wave: 42 } ] }' } }, /wave must be a string/)
    bad({ op: 'add_element', slide: 1, type: 'geometry', spec: { script: 'A = Point(0, 0)\nX = Bogus(A)' } }, /line 2: Bogus isn’t a command/)
    bad({ op: 'add_element', slide: 1, type: 'gantt', spec: { source: 'A :a, 2027-01-01, 1w\nB :after zz, 1w' } }, /source: Line 2: there's no task with the id zz/)
    bad({ op: 'add_element', slide: 1, type: 'gantt', spec: { source: 'A :2027-01-01, 1w', reveal: 'slowly' } }, /reveal must be one of: none, task, section/)
    bad({ op: 'add_element', slide: 1, type: 'music', spec: { source: 'K:C\nC D & E' } }, /source: Line 2: voice overlays/)
    bad({ op: 'add_element', slide: 1, type: 'music', spec: { source: 'L:1/4\nK:C\nC5/4' } }, /source: .*tie two notes/)
    bad({ op: 'add_element', slide: 1, type: 'music', spec: { source: 'K:C\nC', reveal: 'note' } }, /reveal must be one of: none, measure, line/)
    bad({ op: 'add_element', slide: 1, type: 'circuit', template: 'nope' }, /circuit has no template "nope"\. Its templates: lamp, parallel/)
    bad({ op: 'add_element', slide: 1, type: 'circuit', spec: { vertices: [{ id: 'a', x: 0, y: 0 }], edges: [{ id: 'e', from: 'a', to: 'zz', part: 'resistor' }] } }, /1 of the edges couldn't be used/)
    bad({ op: 'add_element', slide: 1, type: 'table', spec: { data: [['a']] }, fill: 'red' }, /fill is for text boxes and shapes/)
    bad({ op: 'add_element', slide: 1, type: 'graph', spec: { expressions: [{ text: 'y = x' }], hue: 'red' } }, /spec has "hue", which it doesn't take/)
    bad({ op: 'update_element', slide: 2, element: 'h2', spec: { data: [['a']] } }, /spec and template are for graphs, diagrams/)
    bad({ op: 'add_element', slide: 1, type: 'image' }, /type must be one of: text, shape, graph/)
    bad({ op: 'add_element', slide: 1, type: 'html', spec: { content: '  ' } }, /An HTML element needs content/)
    bad({ op: 'add_element', slide: 1, type: 'html', spec: { content: 'x'.repeat(50001) } }, /content can be up to 50000 characters/)
    bad({ op: 'add_element', slide: 1, type: 'html', spec: { content: '<p>x</p>', steps: 2 } }, /never calls it/)
    bad({ op: 'add_element', slide: 1, type: 'html', spec: { content: '<script>parallax.onStep(f)</script>', steps: 51 } }, /steps/)
  })

  it('say what to fix', () => {
    fails([{ op: 'nope' }], /must be one of: update_deck, add_slide/)
    fails([{ op: 'update_slide', slide: 7, title: 'x' }], /There's no slide 7\. The presentation has 2 slides/)
    fails([{ op: 'update_slide', slide: 2, body: 'x' }], /no body placeholder/)
    fails([{ op: 'update_slide', slide: 1, subtitle: ['a', 'b'] }], /1 subtitle placeholder, and subtitle has 2 parts/)
    fails([{ op: 'update_slide', slide: 1 }], /needs at least one of/)
    fails([{ op: 'update_slide', slide: 1, shade: 'red' }], /has "shade", which update_slide doesn't take/)
    fails([{ op: 'add_element', slide: 1, type: 'text', fill: 'red' }], /fill is for shapes/)
    fails([{ op: 'update_element', slide: 2, element: 'zz' }], /Slide 2 has no element "zz"/)
    fails([{ op: 'update_element', slide: 2, element: 'b2', fill: 'url(x)' }], /fill must be a color/)
    fails([{ op: 'update_deck', font: 'x;} body{display:none' }], /font must be a CSS font family list/)
    fails([{ op: 'update_deck', theme: 'neon' }], /theme must be one of: black, white/)
    fails([{ op: 'update_deck', textStyles: { h2Size: 2 } }], /textStyles\.h2Size must be a number from 8 to 300/)
    fails([{ op: 'update_deck', textStyles: { titleSize: 40 } }], /textStyles has "titleSize", which it doesn't take\. It takes: bodySize, h1Size, h2Size, h3Size, headingFont, headingWeight/)
    fails([{ op: 'update_deck', textStyles: { headingWeight: 650 } }], /textStyles\.headingWeight must be one of: 400, 500, 600, 700, 800, 900/)
    fails([{ op: 'update_deck', textStyles: { headingFont: 'x;} h1{display:none' } }], /textStyles\.headingFont must be a CSS font family list/)
    fails([{ op: 'update_deck', textStyles: {} }], /textStyles needs at least one of/)
    fails([{ op: 'update_deck', textStyles: 'big' }], /textStyles must be an object/)
    fails([{ op: 'update_deck', themeColors: { heading: 'red' } }], /themeColors\.heading must be a hex or rgb\(\) color/)
    fails([{ op: 'update_deck', themeColors: { border: '#000' } }], /themeColors has "border", which it doesn't take\. It takes: background, text, heading, link, accent/)
    fails([{ op: 'update_deck', themeCss: '.px-slide ~ div { display: none } @page { margin: 0 }' }], /Nothing in themeCss can be used: line 1: Its selectors reach outside the slide; line 1: @page isn't allowed/)
    fails([{ op: 'update_deck', themeCss: 42 }], /themeCss must be CSS text/)
    fails([{ op: 'update_deck', themeCss: 'h1{}'.repeat(12501) }], /themeCss can be up to 50000 characters/)
    fails([{ op: 'move_slide', slide: 1, after: 1 }], /can't go after itself/)
    fails([{ op: 'add_slide' }, { op: 'delete_slide', slide: 9 }], /^Edit 2 \(delete_slide\): There's no slide 9/)
    fails([{ op: 'import_beamer', source: 'just words' }], /no frames/)
    fails([{ op: 'import_beamer', source: '\\begin{frame}x\\end{frame}', bibtex: 42 }], /bibtex must be text/)
    const one = { title: 'x', slides: [{ id: 'only', elements: [] }] }
    assert.throws(() => runEdits(one, [{ op: 'delete_slide', slide: 1 }]), /only slide/)
  })
})
