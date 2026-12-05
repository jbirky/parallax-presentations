// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// The landing page's Tutorials tab (components/landing/Tutorials.jsx): tasks
// done step by step in the real editor, with a screenshot at each step. More
// detail than the landing page's demos, less than the docs, which they link
// to for the rest.
//
// A step's shot is client/public/tutorials/<slug>/<shot>.webp, and its pins
// are boxes on it, numbered in the order given here and explained beside it.
// scripts/tutorials/capture.py takes the shots in the editor and writes where
// each pin sits (shots.json): change a step there and here together, and run
// it again when the editor changes.
//
// where: the way to the tool, as the editor names each part of it.

export const TUTORIALS = [
  {
    slug: 'first-talk',
    title: 'Your first talk',
    summary: 'Start a presentation in a theme, fill slides from layouts, write math, plan the minutes in the outline, and present with your notes in front of you.',
    minutes: 10,
    badge: 'Start here',
    uses: ['Themes', 'Layouts', 'LaTeX', 'Outline', 'Presenter Mode'],
    cover: 'present',
    steps: [
      {
        shot: 'new-deck',
        title: 'Start a presentation',
        where: ['Dashboard', 'New Presentation'],
        text: 'On your dashboard, click New Presentation. Name the talk and pick a theme. The theme sets the colors, fonts and title styles of every slide, and changing it later redoes none of your work.',
        pins: {
          title: 'The talk’s name, as your dashboard lists it.',
          theme: 'Kourou, one of the themes. Scroll the list for more: some plain, some with fonts and decoration of their own.',
          create: 'Opens the new talk in the editor.',
        },
      },
      {
        shot: 'layouts',
        title: 'Add slides from layouts',
        where: ['Toolbar', 'New slide ▾'],
        text: 'The arrow beside New slide opens the layouts: a title slide, title and content, columns, a big number and more. Each one has placeholders that already follow your theme. Pick one, and the slide goes in after the one you’re on.',
        pins: {
          arrow: 'Opens the layouts.',
          'title-content': 'Title and Content: a title over a bulleted list, the slide most talks are made of.',
          typographic: 'Further down, layouts built on a typographic grid.',
        },
      },
      {
        shot: 'type',
        title: 'Type into the placeholders, math and all',
        where: ['Double-click a placeholder'],
        text: 'Double-click a placeholder and type; Enter starts a new bullet. For math, click ∑ in the text toolbar and type LaTeX. It’s set right in the line, in the text’s own size and color. Press Escape twice when you’re done.',
        pins: {
          box: 'The text box you’re typing in.',
          sigma: 'Math in the line (∑) or on a line of its own (∫), typed as LaTeX.',
          math: 'The math, set with KaTeX. Click it to change it.',
        },
      },
      {
        shot: 'outline',
        title: 'Plan the minutes in the outline',
        where: ['Left panel', 'Outline'],
        text: 'Switch the left panel to Outline and the talk becomes a list of its slides. Give each slide its minutes, and the outline adds them up against the length of the talk. The notes under a slide are yours: they never change it, and they don’t show when you present.',
        pins: {
          tab: 'Switches between the slides and the outline.',
          length: 'How long the talk is. The bar fills as you plan the minutes.',
          minutes: 'The minutes this slide gets.',
          note: 'A note to yourself. Enter adds another, and Tab tucks it under the one above.',
        },
      },
      {
        shot: 'theme',
        title: 'Change the theme whenever you like',
        where: ['Toolbar', 'Theme'],
        text: 'Theme lists the themes beside your slide. Click one and every slide changes with it. Customize colors adjusts the theme’s own colors, and the Text and CSS tabs go further. Save the result under My themes to use it in your next talk.',
        pins: {
          button: 'Opens and closes the themes.',
          custom: 'The page, text and heading colors, changed for this talk.',
          mine: 'Your own themes, saved from a talk you like.',
        },
      },
      {
        shot: 'present',
        title: 'Add speaker notes, then present',
        where: ['Speaker notes, under the slide', 'Present ▾'],
        text: 'Type what you’ll say in the strip under the slide. The arrow beside Present has the ways to give the talk: full screen, Presenter Mode with your notes, Practice Talk to time a rehearsal, and Live Present, a link the audience can follow on their own screens.',
        pins: {
          notes: 'Speaker notes for this slide. Only you see them.',
          presenter: 'The slide in one window, with your notes and a timer.',
          practice: 'A rehearsal, timed slide by slide against the minutes you planned.',
          live: 'A link for the room. They see the slide you’re on, and can look back.',
        },
      },
      {
        shot: 'speaker-view',
        title: 'Give the talk from Presenter Mode',
        where: ['Present ▾', 'Presenter Mode'],
        text: 'Presenter Mode opens a window with the slide, your notes, a timer and the slides still to come. Move through the talk with the arrow keys, or with Prev and Next.',
        pins: {
          notes: 'Your notes for the slide that’s showing.',
          timer: 'How long you’ve been talking, and the buttons to move on.',
          upcoming: 'The slides coming up next.',
        },
      },
    ],
    docs: [
      ['Your first presentation', 'tutorials/first-presentation'],
      ['Outlining a talk', 'tutorials/outline'],
      ['Text and typography', 'tutorials/text-typography'],
      ['Presenting and export', 'tutorials/presenting'],
    ],
  },
  {
    slug: 'citations',
    title: 'Cite your sources',
    summary: 'Bring in a .bib file, cite papers on your slides, and let the numbering and the references slide keep up with you.',
    minutes: 5,
    uses: ['BibTeX', 'Zotero', 'Citations', 'References slide'],
    cover: 'library',
    steps: [
      {
        shot: 'import',
        title: 'Bring in your BibTeX',
        where: ['Tools', 'Citations and bibliography…', 'Import BibTeX'],
        text: 'Open the bibliography from the Tools menu. Paste BibTeX entries or upload a .bib file, then click Import Entries. Papers already in the library are skipped, so importing the same file twice does no harm.',
        pins: {
          tab: 'Import BibTeX: paste entries, or upload a .bib file.',
          paste: 'Your entries, as BibTeX.',
          import: 'Adds them to this talk’s library.',
          zotero: 'Or connect your Zotero library and import from it.',
        },
      },
      {
        shot: 'library',
        title: 'Cite at the cursor',
        where: ['Double-click the text', 'Tools', 'Citations and bibliography…'],
        text: 'Put the cursor where the citation goes, then open the bibliography and click Cite beside the paper. The marker goes in at the cursor, as one piece that moves and deletes as a whole.',
        pins: {
          entry: 'A paper in the library, with its authors, year and BibTeX key.',
          cite: 'Puts its marker at the cursor.',
          count: 'How many papers in the library the slides cite.',
        },
      },
      {
        shot: 'marker',
        title: 'The numbers keep themselves in order',
        text: 'Markers are numbered in the order the talk cites them, slide by slide and top to bottom. Here Zwicky was cited first, but Rubin comes first on the slide, so Rubin is [1]. Move a slide and the numbers follow.',
        pins: {
          marker: 'The markers, numbered as the talk reads.',
        },
      },
      {
        shot: 'references',
        title: 'A references slide, made for you',
        where: ['Slides panel', 'REF'],
        text: 'As soon as the talk cites a paper, a References slide appears at the end. It lists only the papers you cite, with links to their DOIs, and it goes wherever the talk goes. To change it, change the bibliography: the slide follows.',
        pins: {
          thumb: 'The references slide, always last.',
          slide: 'Its preview, made from what the slides cite.',
          auto: 'Made for you, so there’s nothing to edit by hand.',
        },
      },
      {
        shot: 'style',
        title: 'Numbers, or author and year',
        where: ['Citations and bibliography…', 'Settings'],
        text: 'The Settings tab sets how the markers read, as numbers or as author and year, and the order of the numbers: as the talk cites them, or alphabetical.',
        pins: {
          style: 'Numbered, as [1], or author and year, as (Rubin & Ford, 1970).',
          order: 'Number them as the talk cites them, or alphabetically by first author.',
        },
      },
    ],
    docs: [
      ['Citations and bibliography', 'tutorials/citations'],
    ],
  },
  {
    slug: 'present-share',
    title: 'Rehearse, then share',
    summary: 'Time a rehearsal against your plan, see which slides ran long, then send the talk as a link, a file, or a site on GitHub Pages.',
    minutes: 8,
    uses: ['Practice Talk', 'Share link', 'Export', 'GitHub'],
    cover: 'runs',
    steps: [
      {
        shot: 'practice',
        title: 'Time a rehearsal',
        where: ['Present ▾', 'Practice Talk'],
        text: 'Practice Talk presents the talk with a timer on each slide, set against the minutes you planned in the outline. Talk it through as you would in the room, pause if you’re interrupted, and click Finish at the end.',
        pins: {
          slide: 'This slide’s time, against the minutes planned for it.',
          talk: 'The talk so far, and how far ahead of or behind the plan you are.',
          finish: 'Ends the run and keeps it.',
        },
      },
      {
        shot: 'runs',
        title: 'See where it ran long',
        where: ['Tools', 'Practice runs…'],
        text: 'Each run is kept with the talk: every slide’s time against its plan, over in orange and under in blue. Plan from this run makes the times you took the new plan. Only you see your runs; they aren’t shared or published.',
        pins: {
          table: 'Planned and practiced time, slide by slide.',
          use: 'Makes each slide’s practiced time its planned minutes.',
        },
      },
      {
        shot: 'share',
        title: 'Send a link',
        where: ['Share ▾', 'Share link…'],
        text: 'Enable Sharing makes a link that opens the talk in any browser, with nothing to install. To have someone edit it with you instead, invite them under Share › Editors.',
        pins: {
          link: 'The link. Click it to copy it.',
          stop: 'Turns the link off for good. Sharing again makes a new one.',
        },
      },
      {
        shot: 'export',
        title: 'Or send a file',
        where: ['File', 'Export'],
        text: 'Export saves the talk as a PDF, a PowerPoint file, or HTML that presents as Parallax does, sliders and all. Offline HTML carries everything inside it, so it runs from a USB stick with no connection.',
        pins: {
          export: 'File › Export.',
          formats: 'PDF, PowerPoint, HTML for the talk or one slide, and offline HTML.',
        },
      },
      {
        shot: 'github',
        title: 'Or put it on GitHub',
        where: ['Sync ▾', 'GitHub…'],
        text: 'Connect a repository once, with a token from GitHub. Each push is a commit holding the talk’s HTML, its JSON and its figures, so any version is there to go back to. Turn on GitHub Pages and the talk has an address of its own.',
        pins: {
          repo: 'The repository your talks go to.',
          message: 'What this push changes, for the commit.',
          push: 'Sends the talk to GitHub.',
        },
      },
    ],
    docs: [
      ['Presenting and export', 'tutorials/presenting'],
      ['Export and sharing', 'features/export'],
      ['Editing with others', 'tutorials/editing-with-others'],
    ],
  },
  {
    slug: 'live-polls',
    title: 'Poll your audience',
    summary: 'Put a question on a slide, let the room answer on their phones during Live Present, approve their words and questions, plot what they said, run a market game, and keep the results.',
    minutes: 9,
    uses: ['Audience polls', 'Live Present', 'Quizzes', 'Q&A', 'Graphs'],
    cover: 'votes',
    steps: [
      {
        shot: 'add',
        title: 'Add a poll',
        where: ['Insert', 'Interactive', 'Audience poll'],
        text: 'Open Insert in the toolbar and, under Interactive, choose Audience poll, then the kind you want: a poll, a quiz, a number guess, a rating, a word cloud, Q&A or a market game. It goes onto the slide you’re on, ready to fill in. A slide asks one poll at a time.',
        pins: {
          insert: 'Everything else that can go on a slide.',
          poll: 'Audience poll, under Interactive.',
          kinds: 'The kinds of poll.',
        },
      },
      {
        shot: 'quiz',
        title: 'Write the question',
        where: ['The poll', 'Right panel'],
        text: 'Click the poll, and write its question and its answers, from 2 to 10 of them, in the panel on the right. Tick Correct beside an answer to make the poll a quiz, which shows what was right when you choose.',
        pins: {
          question: 'The question.',
          answers: 'The answers. Add more below them.',
          correct: 'Marks the correct answer. Tick more than one if more are right.',
          votes: 'Whether the bars grow while people vote, or wait until voting closes.',
        },
      },
      {
        shot: 'kinds',
        title: 'Choose how people answer',
        where: ['Right panel', 'Answer with'],
        text: 'Answer with sets what the phones ask for: one of your answers, a number, a rating, words, questions or a market. A word cloud takes short phrases, up to five from each person, and draws the common ones bigger. With approval on, no word reaches the screen until you’ve seen it.',
        pins: {
          kind: 'The kind of answer.',
          each: 'How many words each person can send.',
          approve: 'Holds every word until you approve it.',
          cloud: 'The slide, with sample words until the real ones come.',
        },
      },
      {
        shot: 'branch',
        title: 'Let the audience pick where to go',
        where: ['A poll', 'Answers choose the next slide'],
        text: 'Make the slides you might go to, then tick Answers choose the next slide and pick one for each answer. In Live Present, the first click closes voting and marks the winner, and the next goes to its slide. In a shared or exported talk, clicking an answer goes there.',
        pins: {
          check: 'Turns the answers into choices of slide.',
          goes: 'The slide each answer leads to.',
          slide: 'The poll, as the audience will see it.',
        },
      },
      {
        shot: 'start',
        title: 'Start Live Present',
        where: ['Present ▾', 'Live Present'],
        text: 'Polls take votes in Live Present, on the hosted version of Parallax. Open the menu beside Present and choose Live Present: the talk opens in a new window to put on the projector. The session runs until you press Stop in the red LIVE bar.',
        pins: {
          arrow: 'The menu beside Present.',
          live: 'Starts a session.',
          results: 'What past sessions answered (the last step).',
        },
      },
      {
        shot: 'votes',
        title: 'Open a poll, close it, reveal it',
        where: ['The presenting window'],
        text: 'Move to a poll’s slide and voting opens, with a QR code, a short address and a six-character code to join with. Press → (or your clicker) to close voting, and on a quiz press it again to show the correct answer. Going back to a poll opens it again, with the votes it already has.',
        pins: {
          join: 'The QR code, the address and the code.',
          badge: 'The session’s code, and how many phones are connected.',
          bars: 'The votes for each answer, as they arrive.',
          status: 'Whether voting is open, and how many have answered.',
        },
        tip: 'On the free plan, up to 50 phones can vote in a session. Paid plans allow 500.',
      },
      {
        shot: 'phones',
        title: 'Your audience answers on their phones',
        where: ['A phone', 'The QR code or the address'],
        text: 'People scan the code or type the address, with no app and no account. The phone shows the question on screen and nothing else: they tap an answer, or type a number or words, and can change it until voting closes. Votes are anonymous.',
        pins: {
          options: 'A quiz question: one tap answers it.',
          sent: 'Says the answer is in.',
          number: 'A number guess: type it, and send.',
        },
      },
      {
        shot: 'review',
        title: 'Take questions, and approve what shows',
        where: ['LIVE bar', 'Review'],
        text: 'With a Q&A on any slide, phones can ask questions and upvote each other’s from the moment the session starts, and the slide lists the most upvoted first. Review, in the LIVE bar, opens your page for words and questions: scan its QR code with your own phone, or open it on a screen the audience can’t see.',
        pins: {
          ask: 'A question from someone’s phone, sent at any time.',
          waiting: 'It waits until you approve it.',
          approve: 'On your page: approve it, or hide it.',
          answered: 'Takes a question you’ve answered off the slide.',
        },
        tip: 'Anyone with the review page’s link can approve words and questions, so keep it to yourself.',
      },
      {
        shot: 'graph',
        title: 'Plot what they said',
        where: ['A number poll', 'Add a graph of the answers'],
        text: 'Select a number poll and choose Add a graph of the answers, or add a poll as + Data in any graph. The graph fills in as people answer. Ask the most each person would pay, and it draws your audience’s own demand curve, ready to compare with a model’s.',
        pins: {
          price: 'Each price someone answered.',
          curve: 'The class’s demand curve.',
          count: 'How many would pay at least that much.',
        },
      },
      {
        shot: 'market',
        title: 'Run a market',
        where: ['Audience poll', 'Market game'],
        text: 'A market game makes phones buyers, each with a private value, and sellers, each with a private cost, and each sends an offer. The first click matches them at one price, over the supply and demand their offers make. The next reveals the true values and costs, and the equilibrium they imply.',
        pins: {
          key: 'What each line is.',
          price: 'The price the market reached.',
          equilibrium: 'Where the true values and costs meet.',
          status: 'The trades made, and the share of the possible gains.',
        },
        tip: 'Duplicate the slide for another round: everyone gets a new part.',
      },
      {
        shot: 'results',
        title: 'Keep the results',
        where: ['Present ▾', 'Poll results…'],
        text: 'Poll results lists each session of the last 30 days with what it was answered and asked. Download CSV saves a session’s answers as a spreadsheet, a row for each, with nothing to say who gave them. Sessions are deleted after 30 days, so save what you want to keep.',
        pins: {
          sessions: 'Each live session of this talk.',
          answers: 'How the room answered.',
          csv: 'Saves the session’s answers as a file.',
        },
      },
    ],
    docs: [
      ['Audience polls', 'tutorials/live-polls'],
      ['Presenting', 'tutorials/presenting'],
    ],
  },
  {
    slug: 'custom-themes',
    title: 'Make a theme your own',
    summary: 'Change a theme’s colors, fonts and text sizes, style the slides with CSS of your own, and save the result as a theme for your next talk.',
    minutes: 8,
    uses: ['Themes', 'Colors', 'Fonts', 'CSS', 'My themes'],
    cover: 'section',
    steps: [
      {
        shot: 'colors',
        title: 'Start from a theme, then change its colors',
        where: ['Toolbar', 'Theme', 'Colors'],
        text: 'Click Theme and pick the theme closest to what you want; here it’s Simple. Open Customize colors to change its page, text, heading and link colors for this deck. The accent color shows nowhere on its own: it’s there for your CSS to use.',
        pins: {
          tabs: 'Colors, Text and CSS: the three layers of a deck’s look.',
          colors: 'This deck’s own colors, over the theme’s. The arrow beside one sets it back.',
          accent: 'The accent, for CSS rules to use as var(--px-accent).',
        },
      },
      {
        shot: 'text',
        title: 'Set the fonts and sizes',
        where: ['Theme', 'Text'],
        text: 'The Text tab sets the size of every slide’s headings and body text, and the fonts they’re set in. The sample at the top shows the result before you look at a slide. Text you sized by hand keeps its own size.',
        pins: {
          specimen: 'A sample of the headings and body text, as they’ll look.',
          sizes: 'Sizes in slide pixels: section headers, slide titles, column headings and body text.',
          fonts: 'A font for the body text and one for headings, and how heavy headings are.',
        },
      },
      {
        shot: 'css',
        title: 'Write CSS for the slides',
        where: ['Theme', 'CSS'],
        text: 'The CSS tab is a stylesheet for this deck’s slides. It changes the slide as you type, and goes with the deck when you present, share or export a PDF. Start from an example puts in three rules: a line under slide titles, square bullets, and section headers on the accent color.',
        pins: {
          css: 'The deck’s stylesheet. Rules apply inside slides only.',
          title: 'A slide title with the first rule: a line in the accent color.',
          hooks: 'What a rule can target: every slide, one layout, text boxes, placeholders, and the slide’s colors.',
        },
      },
      {
        shot: 'section',
        title: 'Style one layout',
        where: ['New slide ▾', 'Section Header'],
        text: 'Every slide carries its layout’s name, so a rule can style one kind of slide. Here [data-layout=section-header] puts section headers on the accent color, in white. A slide’s page color is set on the slide, so a background rule needs !important.',
        pins: {
          slide: 'A section header, styled by the rule for its layout.',
          rule: 'The rule: .px-slide[data-layout=section-header].',
        },
      },
      {
        shot: 'save',
        title: 'Save it as a theme',
        where: ['Theme', 'Colors', 'My themes', '+'],
        text: 'The + beside My themes saves the deck’s look, its theme, colors, fonts, sizes and CSS, under a name. Click it in another deck to use it there. Export saves a theme as a file to share; Import brings one in.',
        pins: {
          save: 'Saves this deck’s look as a theme.',
          saved: 'Your theme, ready for your other decks. The tick shows this deck uses it.',
          files: 'Import a theme from a file, or export this deck’s.',
        },
      },
    ],
    docs: [
      ['Themes', 'tutorials/themes'],
      ['Text and typography', 'tutorials/text-typography'],
    ],
  },
  {
    slug: 'collaborators',
    title: 'Invite collaborators',
    summary: 'Send an invite link, edit the talk together while seeing who’s where, and remove editors when you’re done. Or give an AI chat app a link of its own.',
    minutes: 5,
    uses: ['Invite link', 'Live editing', 'Editors', 'AI collaborators'],
    cover: 'together',
    steps: [
      {
        shot: 'share-menu',
        title: 'Open the editors',
        where: ['Share ▾', 'Editors…'],
        text: 'Share, beside Present, has three ways to let people in. A share link lets anyone look through the talk. Editors is for people who’ll change it with you. An AI collaborator link is for an AI chat app.',
        pins: {
          share: 'Share, at the top right of the editor.',
          editors: 'Who edits the talk, and the link that invites them.',
          ai: 'A link for Claude, ChatGPT or another AI chat app (the last step).',
        },
      },
      {
        shot: 'invite-link',
        title: 'Turn on the invite link, and send it',
        where: ['Editors…', 'Turn on invite link'],
        text: 'Click Turn on invite link, then Copy, and send the link by email or chat. Anyone who opens it while signed in can edit the talk. Their uploads count against your storage, and deleting the talk, share links, presenting live and GitHub stay with you.',
        pins: {
          link: 'The invite link.',
          copy: 'Copies it, to send.',
          new: 'Replaces the link, if it went somewhere it shouldn’t. The old one stops working.',
          off: 'Stops the link working for anyone new. People who’ve joined stay.',
        },
      },
      {
        shot: 'accept',
        title: 'They accept',
        where: ['The invite link'],
        text: 'Whoever opens the link signs in if they aren’t already, and sees whose talk it is. Accept and open makes them an editor and takes them straight to the editor.',
        pins: {
          who: 'Who invited them, and to what.',
          accept: 'Makes them an editor, and opens the talk.',
        },
      },
      {
        shot: 'shared',
        title: 'It’s on their dashboard',
        where: ['Dashboard', 'Shared with you'],
        text: 'From then on the talk is on their dashboard, under Shared with you, with its owner’s name. When they’re done with it, Leave takes it off.',
        pins: {
          section: 'Presentations others invited them to edit.',
          owner: 'Whose talk it is.',
          leave: 'Leave: stop editing it, and take it off the dashboard.',
        },
      },
      {
        shot: 'together',
        title: 'Edit at the same time',
        where: ['The editor'],
        text: 'Everyone editing sees the others’ changes as they’re made, and there’s nothing to save: Saved, beside the title, means everyone has yours. The editor shows who’s here and where: a picture for each person by the title, a dot in their color on the slide they’re on, and an outline on what they’ve selected.',
        pins: {
          avatars: 'Who else is editing. Click someone to go to their slide.',
          selected: 'What Sam has selected, outlined in Sam’s color.',
          editing: 'Maya is typing in this box, so it stays closed to everyone else until Maya’s done.',
          dot: 'Claude, an AI collaborator, at work on slide 5.',
        },
        tip: 'Undo takes back only your own changes, never anyone else’s.',
      },
      {
        shot: 'people',
        title: 'See who edits it, and remove someone',
        where: ['Share ▾', 'Editors…'],
        text: 'Editors lists everyone who can edit the talk. When the work is done, remove the people who joined, then turn the link off or make a new one: while the old link works, anyone with it can join again.',
        pins: {
          owner: 'You, the owner.',
          editor: 'Someone who joined through the link.',
          remove: 'Removes them, so they can no longer open the talk.',
        },
      },
      {
        shot: 'ai',
        title: 'Or invite an AI',
        where: ['Share ▾', 'AI collaborator link…'],
        text: 'An AI collaborator link lets an AI chat app such as Claude or ChatGPT read and change the talk while you talk to it: “tighten slide 4”, “what’s missing?”. Add the link to the app as a connector. The AI shows up like another editor, and a version is saved before each session, so you can undo its changes from History.',
        pins: {
          name: 'The name it goes by in the editor.',
          lasts: 'How long the link works: 7, 30 or 90 days, or until you revoke it.',
          make: 'Makes the link. Copy it then: it isn’t shown again.',
        },
      },
    ],
    docs: [
      ['Editing with others', 'tutorials/editing-with-others'],
      ['AI collaborators', 'tutorials/ai-collaborators'],
    ],
  },
  {
    slug: 'plot-import',
    title: 'Bring in a matplotlib figure',
    summary: 'Import a figure saved from matplotlib as SVG or PDF, have its layers appear one step at a time, make it fit a dark slide, and annotate its data. Or turn it into a live graph.',
    minutes: 5,
    uses: ['matplotlib', 'SVG', 'PDF', 'Steps', 'Annotations', 'Graphs'],
    cover: 'annotate',
    steps: [
      {
        shot: 'charts',
        title: 'Open the plot import',
        where: ['Toolbar', 'Charts ▾', 'Plot from SVG/PDF…'],
        text: 'Save the figure from matplotlib with savefig as an .svg or a .pdf, not a PNG: a vector file still holds its data. Then choose Plot from SVG/PDF under Charts and pick the file. It also lives at Insert › Charts in the menu bar. You can also drop the file on a slide and choose Edit figure layers… from its right-click menu.',
        pins: {
          charts: 'Charts: graphs, charts and figures brought in from files.',
          plot: 'Reads a matplotlib figure saved as SVG or PDF.',
        },
      },
      {
        shot: 'read',
        title: 'See what was read',
        where: ['Import a plot'],
        text: 'The figure is read in your browser, and nothing is uploaded until you insert it. The dialog shows the figure with the axes it found outlined, their scales and ranges beneath it, and the layers it found, named from the figure’s legend.',
        pins: {
          axes: 'The axes that were read, outlined on the figure.',
          modes: 'Keep matplotlib’s own drawing, or rebuild the data as a Parallax graph (the last step).',
          layers: 'Each layer: a line, a set of points or bars, with its error bars and legend entry.',
        },
      },
      {
        shot: 'steps',
        title: 'Choose when each layer appears',
        where: ['Import a plot', 'Layers'],
        text: 'A layer can appear with the slide, or at a later step as you click through the talk. Here the measurements show first, then what stars and gas alone would give, then the fit with a dark halo. Rename a layer and its legend entry keeps up. Untick a layer to leave it out.',
        pins: {
          name: 'The layer’s name, as the editor lists it.',
          appears: 'The step it appears at, or With the slide.',
          leaves: 'The step it leaves at, if it shouldn’t stay to the end.',
          order: 'One a step brings in the layers in the legend’s order. All at once shows them together.',
        },
      },
      {
        shot: 'look',
        title: 'Make it fit the slide',
        where: ['Import a plot', 'Keep the figure as it is'],
        text: 'On a dark slide, turn on Transparent background so the slide shows through, and switch Axes and text to Dark for white ticks, spines and labels. Layers keep their own colors, so click a black layer’s swatch to draw it in white. Titles and axis labels can be reworded for the talk. The preview shows the figure as it will look.',
        pins: {
          clear: 'Leaves out the white behind the figure, as savefig(transparent=True) does.',
          dark: 'White text and lines, for a dark slide.',
          color: 'A layer’s color: its markers, error bars and legend entry. ↺ puts it back.',
          words: 'A title or label, reworded and drawn again in matplotlib’s own font.',
        },
      },
      {
        shot: 'annotate',
        title: 'Point at the data',
        where: ['Import a plot', 'Annotations'],
        text: 'Choose + Arrow and click a point on the figure: the arrow snaps to the nearest data point. Type its words, then drag them somewhere clear. A ring circles a point and a box marks a range. Each annotation gets a step of its own, after the layers to begin with.',
        pins: {
          arrow: 'Words with an arrow to a point. Ring and Box are beside it.',
          note: 'The annotation, pinned to its point in the data.',
          row: 'Its words, where it points, and the steps it comes and goes at.',
        },
      },
      {
        shot: 'slide',
        title: 'On the slide, a step at a time',
        where: ['Right-click the figure', 'Edit figure layers…'],
        text: 'The figure goes on the slide as a group of images, one for each layer, each hidden until its step. As it opens shows the slide as it starts: just the measurements. The file is saved with the figure, so you can rename layers or change their steps, colors and look at any time from the figure’s right-click menu.',
        pins: {
          figure: 'The figure: its layers stacked in one group, with the annotations as text and arrows.',
          edit: 'Opens the same dialog again, to change the layers.',
        },
      },
      {
        shot: 'graph',
        title: 'Or make a graph of its data',
        where: ['Import a plot', 'Make a graph of its data'],
        text: 'Choose Make a graph of its data and the layers’ data goes into a dataset linked to the talk, plotted by a Parallax graph in the deck’s look. You can point at it, restyle it and change it like any other graph.',
        pins: {
          mode: 'A live graph instead of matplotlib’s drawing.',
          fidelity: 'Exact: points and bars where the file puts them. As drawn: lines through the points matplotlib drew them with.',
          dataset: 'Where the data goes: a dataset named after the file.',
        },
      },
      {
        shot: 'graph-slide',
        title: 'A graph in the deck’s look',
        where: ['Charts ▾', 'Plot from SVG/PDF…'],
        text: 'The graph uses the deck’s fonts and the figure’s colors, and its layers still come in one step at a time. Edit Graph… changes anything else, and while presenting you can pan, zoom and hover a curve to read its values.',
        pins: {
          graph: 'A Parallax graph of the figure’s data.',
        },
      },
    ],
    docs: [
      ['Importing a matplotlib figure', 'tutorials/graphs'],
      ['AI agents (import_plot)', 'tutorials/ai-agents'],
    ],
  },
]

export const tutorialBySlug = slug => TUTORIALS.find(t => t.slug === slug) || null
