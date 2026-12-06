// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The landing page's Tutorials tab (components/landing/Tutorials.jsx): tasks
// done step by step in the real editor, with a screenshot at each step. More
// detail than the landing page's demos, less than the docs, which they link
// to for the rest.
//
// This file is the tutorials' structure; their words are the i18n catalog's
// tutorials namespace (i18n/locales/<lang>/tutorials.json), by slug, then
// steps.<shot>, then pins.<id>, so each language has its own. A tutorial
// with badge: true shows <slug>.badge, a step with tip: true <slug>.steps.<shot>.tip,
// and docs are pages under #docs/, named by <slug>.docs in the same order.
//
// A step's shot is client/public/tutorials/<slug>/<shot>.webp (in another
// language client/public/tutorials/<lang>/<slug>/<shot>.webp), and its pins
// are boxes on it, numbered in the order given here and explained beside it.
// scripts/tutorials/capture.py takes the shots in the editor and writes where
// each pin sits (shots.json, shots.<lang>.json): change a step there and here
// together, and run it again when the editor changes.
//
// where: the way to the tool, as the editor names each part of it: keys into
// the UI's own catalogs (home.*, editor.*, toolbar.* …), so the path reads
// as the editor does in every language, or tutorials.where.* for parts the
// UI doesn't name. A trailing ' ▾' marks a menu button.

export const TUTORIALS = [
  {
    slug: 'first-talk',
    minutes: 10,
    badge: true,
    cover: 'present',
    steps: [
      { shot: 'new-deck', where: ['tutorials.where.dashboard', 'home.header.newPresentation'], pins: ['title', 'theme', 'create'] },
      { shot: 'layouts', where: ['tutorials.where.toolbar', 'toolbar.main.newSlide ▾'], pins: ['arrow', 'title-content', 'typographic'] },
      { shot: 'type', where: ['tutorials.where.doubleClickPlaceholder'], pins: ['box', 'sigma', 'math'] },
      { shot: 'outline', where: ['tutorials.where.leftPanel', 'panels.outline.outline'], pins: ['tab', 'length', 'minutes', 'note'] },
      { shot: 'theme', where: ['tutorials.where.toolbar', 'toolbar.main.theme'], pins: ['button', 'custom', 'mine'] },
      { shot: 'present', where: ['tutorials.where.speakerNotes', 'editor.present.present ▾'], pins: ['notes', 'presenter', 'practice', 'live'] },
      { shot: 'speaker-view', where: ['editor.present.present ▾', 'editor.present.presenterMode'], pins: ['notes', 'timer', 'upcoming'] },
    ],
    docs: ['tutorials/first-presentation', 'tutorials/outline', 'tutorials/text-typography', 'tutorials/presenting'],
  },
  {
    slug: 'citations',
    minutes: 5,
    cover: 'library',
    steps: [
      { shot: 'import', where: ['editor.menu.tools', 'editor.menu.citations', 'elements.bibliography.tab.import'], pins: ['tab', 'paste', 'import', 'zotero'] },
      { shot: 'library', where: ['tutorials.where.doubleClickText', 'editor.menu.tools', 'editor.menu.citations'], pins: ['entry', 'cite', 'count'] },
      { shot: 'marker', pins: ['marker'] },
      { shot: 'references', where: ['tutorials.where.slidesPanel', 'panels.slidePanel.refBadge'], pins: ['thumb', 'slide', 'auto'] },
      { shot: 'style', where: ['editor.menu.citations', 'elements.bibliography.tab.settings'], pins: ['style', 'order'] },
    ],
    docs: ['tutorials/citations'],
  },
  {
    slug: 'present-share',
    minutes: 8,
    cover: 'runs',
    steps: [
      { shot: 'practice', where: ['editor.present.present ▾', 'editor.present.practiceTalk'], pins: ['slide', 'talk', 'finish'] },
      { shot: 'runs', where: ['editor.menu.tools', 'editor.menu.practiceRuns'], pins: ['table', 'use'] },
      { shot: 'share', where: ['editor.header.share ▾', 'editor.share.shareLink'], pins: ['link', 'stop'] },
      { shot: 'export', where: ['editor.menu.file', 'editor.menu.export'], pins: ['export', 'formats'] },
      { shot: 'github', where: ['editor.header.sync ▾', 'tutorials.where.github'], pins: ['repo', 'message', 'push'] },
    ],
    docs: ['tutorials/presenting', 'features/export', 'tutorials/editing-with-others'],
  },
  {
    slug: 'live-polls',
    minutes: 9,
    cover: 'votes',
    steps: [
      { shot: 'add', where: ['common.insert', 'editor.insert.groupInteractive', 'editor.insert.audiencePoll'], pins: ['insert', 'poll', 'kinds'] },
      { shot: 'quiz', where: ['tutorials.where.thePoll', 'tutorials.where.rightPanel'], pins: ['question', 'answers', 'correct', 'votes'] },
      { shot: 'kinds', where: ['tutorials.where.rightPanel', 'elements.poll.answerWith'], pins: ['kind', 'each', 'approve', 'cloud'] },
      { shot: 'branch', where: ['tutorials.where.aPoll', 'elements.poll.branching'], pins: ['check', 'goes', 'slide'] },
      { shot: 'start', where: ['editor.present.present ▾', 'editor.live.livePresent'], pins: ['arrow', 'live', 'results'] },
      { shot: 'votes', where: ['tutorials.where.presentingWindow'], pins: ['join', 'badge', 'bars', 'status'], tip: true },
      { shot: 'phones', where: ['tutorials.where.phone', 'tutorials.where.qrOrAddress'], pins: ['options', 'sent', 'number'] },
      { shot: 'review', where: ['tutorials.where.liveBar', 'editor.live.review'], pins: ['ask', 'waiting', 'approve', 'answered'], tip: true },
      { shot: 'graph', where: ['tutorials.where.numberPoll', 'elements.poll.graph'], pins: ['price', 'curve', 'count'] },
      { shot: 'market', where: ['editor.insert.audiencePoll', 'editor.insert.marketGame'], pins: ['key', 'price', 'equilibrium', 'status'], tip: true },
      { shot: 'results', where: ['editor.present.present ▾', 'editor.present.pollResults'], pins: ['sessions', 'answers', 'csv'] },
    ],
    docs: ['tutorials/live-polls', 'tutorials/presenting'],
  },
  {
    slug: 'custom-themes',
    minutes: 8,
    cover: 'section',
    steps: [
      { shot: 'colors', where: ['tutorials.where.toolbar', 'toolbar.main.theme', 'home.themes.colors'], pins: ['tabs', 'colors', 'accent'] },
      { shot: 'text', where: ['toolbar.main.theme', 'home.themes.text'], pins: ['specimen', 'sizes', 'fonts'] },
      { shot: 'css', where: ['toolbar.main.theme', 'tutorials.where.css'], pins: ['css', 'title', 'hooks'] },
      { shot: 'section', where: ['toolbar.main.newSlide ▾', 'tutorials.where.sectionHeader'], pins: ['slide', 'rule'] },
      { shot: 'save', where: ['toolbar.main.theme', 'home.themes.colors', 'panels.themeLibrary.mine', 'tutorials.where.plus'], pins: ['save', 'saved', 'files'] },
    ],
    docs: ['tutorials/themes', 'tutorials/text-typography'],
  },
  {
    slug: 'collaborators',
    minutes: 5,
    cover: 'together',
    steps: [
      { shot: 'share-menu', where: ['editor.header.share ▾', 'editor.share.editors'], pins: ['share', 'editors', 'ai'] },
      { shot: 'invite-link', where: ['editor.share.editors', 'dialogs.editors.turnOn'], pins: ['link', 'copy', 'new', 'off'] },
      { shot: 'accept', where: ['tutorials.where.inviteLink'], pins: ['who', 'accept'] },
      { shot: 'shared', where: ['tutorials.where.dashboard', 'home.decks.sharedWithYou'], pins: ['section', 'owner', 'leave'] },
      { shot: 'together', where: ['tutorials.where.editor'], pins: ['avatars', 'selected', 'editing', 'dot'], tip: true },
      { shot: 'people', where: ['editor.header.share ▾', 'editor.share.editors'], pins: ['owner', 'editor', 'remove'] },
      { shot: 'ai', where: ['editor.header.share ▾', 'editor.share.aiLink'], pins: ['name', 'lasts', 'make'] },
    ],
    docs: ['tutorials/editing-with-others', 'tutorials/ai-collaborators'],
  },
  {
    slug: 'plot-import',
    minutes: 5,
    cover: 'annotate',
    steps: [
      { shot: 'charts', where: ['tutorials.where.toolbar', 'toolbar.main.charts ▾', 'editor.insert.plotFromSvgPdf'], pins: ['charts', 'plot'] },
      { shot: 'read', where: ['graphs.plotImport.title'], pins: ['axes', 'modes', 'layers'] },
      { shot: 'steps', where: ['graphs.plotImport.title', 'graphs.plotImport.layers'], pins: ['name', 'appears', 'leaves', 'order'] },
      { shot: 'look', where: ['graphs.plotImport.title', 'graphs.plotImport.keepFigure'], pins: ['clear', 'dark', 'color', 'words'] },
      { shot: 'annotate', where: ['graphs.plotImport.title', 'graphs.plotImport.annotations'], pins: ['arrow', 'note', 'row'] },
      { shot: 'slide', where: ['tutorials.where.rightClickFigure', 'panels.canvas.menu.editFigureLayers'], pins: ['figure', 'edit'] },
      { shot: 'graph', where: ['graphs.plotImport.title', 'graphs.plotImport.makeGraph'], pins: ['mode', 'fidelity', 'dataset'] },
      { shot: 'graph-slide', where: ['toolbar.main.charts ▾', 'editor.insert.plotFromSvgPdf'], pins: ['graph'] },
    ],
    docs: ['tutorials/graphs', 'tutorials/ai-agents'],
  },
  {
    slug: 'translations',
    minutes: 6,
    cover: 'present',
    steps: [
      { shot: 'language', where: ['common.settings', 'editor.settings.contentLanguage'], pins: ['content', 'help', 'none'] },
      { shot: 'add', where: ['common.settings', 'translate.languages.heading', 'translate.languages.add'], pins: ['language', 'counts', 'review', 'swap', 'more'] },
      { shot: 'review', where: ['translate.languages.heading', 'translate.languages.review'], pins: ['filters', 'source', 'box', 'status'] },
      { shot: 'machine', where: ['translate.switch.review'], pins: ['browser', 'deepl', 'chat', 'keys'] },
      { shot: 'drafts', where: ['translate.switch.review'], pins: ['done', 'draft', 'fix', 'all'], tip: true },
      { shot: 'edit', where: ['translate.switch.label'], pins: ['switch', 'banner', 'slide', 'status'], tip: true },
      { shot: 'present', where: ['editor.present.present ▾', 'tutorials.where.languageMenu'], pins: ['menu', 'languages'] },
    ],
    docs: ['tutorials/translating'],
  },
];

export const tutorialBySlug = slug => TUTORIALS.find(t => t.slug === slug) || null

// A part of a step's way to its tool, in words: t is useT()'s
export function whereText(t, part) {
  const menu = part.endsWith(' ▾')
  const text = t(menu ? part.slice(0, -2) : part)
  return menu ? `${text} ▾` : text
}

// A tutorial with its words, from t (useT()'s, or translate bound to a
// language): the same shape the tab draws from, with pins as [id, words]
export function tutorialText(t, tutorial) {
  const k = key => t(`tutorials.${tutorial.slug}.${key}`)
  return {
    ...tutorial,
    title: k('title'),
    summary: k('summary'),
    badge: tutorial.badge ? k('badge') : null,
    uses: [].concat(k('uses')),
    docs: (tutorial.docs || []).map((page, i) => [k(`docs.${i}`), page]),
    steps: tutorial.steps.map(s => ({
      ...s,
      title: k(`steps.${s.shot}.title`),
      text: k(`steps.${s.shot}.text`),
      where: s.where ? s.where.map(w => whereText(t, w)) : null,
      pins: (s.pins || []).map(id => [id, k(`steps.${s.shot}.pins.${id}`)]),
      tip: s.tip ? k(`steps.${s.shot}.tip`) : null,
    })),
  }
}
