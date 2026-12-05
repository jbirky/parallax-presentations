<div align="center">

<h1>
  <a href="https://parallax-presentations.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
      <img src=".github/assets/logo-light.svg" alt="Parallax" height="72">
    </picture>
  </a>
</h1>

**Presentations for science and teaching.**<br>
Click-and-type slides with LaTeX, live graphs and diagrams, built on reveal.js.

[![Tests](https://github.com/jbirky/parallax-presentations/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/jbirky/parallax-presentations/actions/workflows/test.yml)
[![Browsers](https://github.com/jbirky/parallax-presentations/actions/workflows/e2e-nightly.yml/badge.svg?branch=main)](https://github.com/jbirky/parallax-presentations/actions/workflows/e2e-nightly.yml)
[![Release](https://img.shields.io/github/v/release/jbirky/parallax-presentations?color=6366f1)](https://github.com/jbirky/parallax-presentations/releases/latest)
[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-blue.svg)](LICENSE)
[![Docs](https://img.shields.io/badge/docs-read-14b8a6.svg)](https://jessicabirky.com/parallax-presentations/)

[**Website**](https://parallax-presentations.com) ·
[**Documentation**](https://jessicabirky.com/parallax-presentations/) ·
[**Download**](https://github.com/jbirky/parallax-presentations/releases/latest) ·
[**Self-hosting**](https://jessicabirky.com/parallax-presentations/guide/installation.html)

</div>

---

Parallax is a presentation editor for scientists, teachers and anyone whose slides carry equations, figures and data. You click and type on the slide, as in PowerPoint or Google Slides, and every deck is a [reveal.js](https://revealjs.com/) presentation that runs in any browser. Figures stay live: graphs drawn from your data build up step by step, circuits are solved as you present them, and geometry constructions draw themselves.

<table>
  <tr>
    <td width="33%"><img src="client/public/examples/thumbs/circuit.jpg" alt="A voltage divider circuit with solved voltages"></td>
    <td width="33%"><img src="client/public/examples/thumbs/gaia.jpg" alt="A Gaia Hertzsprung–Russell diagram of the Sun's neighbors"></td>
    <td width="33%"><img src="client/public/examples/thumbs/feynman.jpg" alt="A Feynman diagram of gluon fusion to a Higgs boson"></td>
  </tr>
  <tr>
    <td><img src="client/public/examples/thumbs/geometry.jpg" alt="Euclid I.1, an equilateral triangle constructed step by step"></td>
    <td><img src="client/public/examples/thumbs/logic.jpg" alt="A half adder built from logic gates, with a truth table"></td>
    <td><img src="client/public/examples/thumbs/chemistry.jpg" alt="An interactive periodic table"></td>
  </tr>
</table>

## Features

| | |
|---|---|
| **Math and LaTeX** | Inline math in any text, LaTeX and TikZ blocks, an equation palette, and slides imported from a LaTeX Beamer file. |
| **Live graphs** | Plots from CSV, TSV or JSON data that build up at each step, with sliders for parameters. Matplotlib figures import as live graphs. |
| **Diagrams** | Circuits, Feynman, logic, free-body, ray, timing, Venn and geometry diagrams; molecules, spherical harmonics, the periodic table, Gantt charts and timelines. |
| **Citations** | Cite from a BibTeX file or Zotero, with a references slide made for you. |
| **Interaction** | Animations, transitions, click and hover actions, HTML embeds, live audience polls, and community plugins. |
| **Themes** | 45 built-in themes, your own colors and CSS, and a library of themes you save to reuse. |
| **Presenting and export** | Speaker notes, a practice timer, drawing on slides, and export to HTML, offline HTML, PDF or PowerPoint. |
| **Together, and with AI** | Real-time co-editing and version history. Claude, ChatGPT or any MCP client can build and edit decks through Parallax's MCP server. |

## Getting started

### Hosted

Sign in at **[parallax-presentations.com](https://parallax-presentations.com)**, or try the editor without an account from the landing page. Sharing links, editing with others and AI agents are part of the hosted version.

### Self-hosted

The self-hosted editor is single-user, needs no account, and keeps everything on your own machine.

**Docker** (recommended):

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
docker compose up -d
```

Then open <http://localhost:3002>.

**Desktop app** (v1.1.1; every version is on the [Releases page](https://github.com/jbirky/parallax-presentations/releases/latest)):

<!-- The asset names carry the version: update these links with each release -->
| Platform | Download |
|---|---|
| macOS (Apple silicon) | [Parallax-1.1.1-arm64.dmg](https://github.com/jbirky/parallax-presentations/releases/download/v1.1.1/Parallax-1.1.1-arm64.dmg) · [.zip](https://github.com/jbirky/parallax-presentations/releases/download/v1.1.1/Parallax-1.1.1-arm64-mac.zip) |
| Windows | [Parallax.Setup.1.1.1.exe](https://github.com/jbirky/parallax-presentations/releases/download/v1.1.1/Parallax.Setup.1.1.1.exe) |
| Linux, Debian and Ubuntu | [parallax_1.1.1_amd64.deb](https://github.com/jbirky/parallax-presentations/releases/download/v1.1.1/parallax_1.1.1_amd64.deb) |
| Linux, Fedora and RHEL | [parallax-1.1.1.x86_64.rpm](https://github.com/jbirky/parallax-presentations/releases/download/v1.1.1/parallax-1.1.1.x86_64.rpm) |
| Linux, any distribution | [Parallax-1.1.1-x86_64.AppImage](https://github.com/jbirky/parallax-presentations/releases/download/v1.1.1/Parallax-1.1.1-x86_64.AppImage) |

**From source** (Node.js 22):

```bash
npm install
npm run dev      # editor at http://localhost:5173 with hot reload
```

See [Installing and self-hosting](https://jessicabirky.com/parallax-presentations/guide/installation.html) for package repositories, data volumes and opening the editor to your network.

## Documentation

- [Introduction](https://jessicabirky.com/parallax-presentations/guide/getting-started.html)
- [Your first presentation](https://jessicabirky.com/parallax-presentations/tutorials/first-presentation.html)
- [AI agents: Claude and MCP](https://jessicabirky.com/parallax-presentations/tutorials/ai-agents.html)
- [Writing plugins](https://jessicabirky.com/parallax-presentations/tutorials/writing-plugins.html), starting from [parallax-plugin-template](https://github.com/jbirky/parallax-plugin-template)

## Built with

React and Vite on the client, Express and Node.js on the server, [reveal.js](https://revealjs.com/) for presenting, [KaTeX](https://katex.org/) for math, [Yjs](https://yjs.dev/) for co-editing, and Electron for the desktop app.

This project is tested with BrowserStack.

## Contributing

Bug reports, ideas and pull requests are welcome. Please open an issue before starting anything large. See [CONTRIBUTING.md](CONTRIBUTING.md), which includes the contributor license agreement.

## Support

Questions or problems: [support@parallax-presentations.com](mailto:support@parallax-presentations.com).

## License

Parallax is licensed under the [GNU Affero General Public License v3.0](LICENSE).

<div align="center">
<sub>Made by Jess Birky.</sub>
</div>
