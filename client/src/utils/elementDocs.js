// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// What each kind of element is called, its icon, and the docs that say how to
// use it: a page under docs/ and, optionally, a heading on it (its id, as
// VitePress and the docs viewer make them, docsSlug). The toolbar names the
// selection with these, as a button to its docs; elementDocs.test.js checks
// every type the deck generator draws has a row, and every page and heading
// exists.

import {
  Type, Spline, Image, Shapes, Star, CircleDot, Pencil, Table2, Sigma, Hexagon, Code2, Hash, Variable,
  Video, Music, Box, FileCode, Clock, ChartSpline, Atom, CircuitBoard, Binary, ArrowDownToDot, Blend,
  Activity, ChartGantt, ChartBarBig, FileMusic, ScanSearch, Aperture, BrainCircuit, DraftingCompass, FlaskConical, Grid3x3, Globe, Puzzle, Vote,
} from 'lucide-react'

export const ELEMENT_DOCS = {
  text: { name: 'Text', plural: 'text boxes', icon: Type, page: 'tutorials/text-typography' },
  textpath: { name: 'Text path', icon: Spline, page: 'tutorials/text-typography', section: 'text-on-a-path' },
  text3d: { name: '3D text', plural: '3D text', icon: Type, page: 'tutorials/text-typography', section: '_3d-text' },
  image: { name: 'Image', icon: Image, page: 'tutorials/images' },
  shape: { name: 'Shape', icon: Shapes, page: 'tutorials/shapes-drawing' },
  icon: { name: 'Icon', icon: Star, page: 'tutorials/shapes-drawing', section: 'icons' },
  callout: { name: 'Callout', icon: CircleDot, page: 'tutorials/shapes-drawing', section: 'callouts' },
  drawing: { name: 'Drawing', icon: Pencil, page: 'tutorials/shapes-drawing', section: 'freehand-drawing' },
  table: { name: 'Table', icon: Table2, page: 'tutorials/tables' },
  latex: { name: 'LaTeX', plural: 'LaTeX blocks', icon: Sigma, page: 'tutorials/using-latex', section: 'inserting-a-latex-block' },
  tikz: { name: 'TikZ diagram', plural: 'TikZ diagrams', icon: Hexagon, page: 'tutorials/using-latex', section: 'using-tikz-for-diagrams' },
  code: { name: 'Code', plural: 'code blocks', icon: Code2, page: 'tutorials/code-math', section: 'code-blocks' },
  markdown: { name: 'Markdown', plural: 'Markdown blocks', icon: Hash, page: 'tutorials/code-math', section: 'markdown-blocks' },
  equation: { name: 'Interactive equation', icon: Variable, page: 'tutorials/interactive-equations' },
  video: { name: 'Video', icon: Video, page: 'tutorials/media', section: 'video' },
  audio: { name: 'Audio', plural: 'audio clips', icon: Music, page: 'tutorials/media', section: 'audio' },
  model: { name: '3D model', icon: Box, page: 'tutorials/media', section: '_3d-models' },
  html: { name: 'HTML embed', plural: 'HTML embeds', icon: FileCode, page: 'tutorials/html-embeds', section: 'html-d3-embed' },
  p5: { name: 'p5.js sketch', plural: 'p5.js sketches', icon: Code2, page: 'tutorials/html-embeds', section: 'p5-js-sketches' },
  timeline: { name: 'Timeline', icon: Clock, page: 'tutorials/interactive-slides', section: 'timelines-of-events' },
  poll: { name: 'Poll', icon: Vote, page: 'tutorials/live-polls' },
  graph: { name: 'Graph', icon: ChartSpline, page: 'tutorials/graphs' },
  feynman: { name: 'Feynman diagram', plural: 'Feynman diagrams', icon: Atom, page: 'tutorials/feynman-diagrams' },
  circuit: { name: 'Circuit', icon: CircuitBoard, page: 'tutorials/circuit-diagrams' },
  logic: { name: 'Logic diagram', icon: Binary, page: 'tutorials/logic-diagrams' },
  freebody: { name: 'Free-body diagram', icon: ArrowDownToDot, page: 'tutorials/free-body-diagrams' },
  venn: { name: 'Venn diagram', plural: 'Venn diagrams', icon: Blend, page: 'tutorials/venn-diagrams' },
  timing: { name: 'Timing diagram', icon: Activity, page: 'tutorials/timing-diagrams' },
  gantt: { name: 'Gantt chart', icon: ChartGantt, page: 'tutorials/gantt-charts' },
  chart: { name: 'Chart', plural: 'charts', icon: ChartBarBig, page: 'tutorials/charts' },
  imageviewer: { name: 'Image viewer', icon: ScanSearch, page: 'tutorials/image-viewer' },
  music: { name: 'Music notation', plural: 'scores', icon: FileMusic, page: 'tutorials/music-notation' },
  raydiagram: { name: 'Ray diagram', icon: Aperture, page: 'tutorials/ray-diagrams' },
  neuralnet: { name: 'Neural network', icon: BrainCircuit, page: 'tutorials/neural-networks' },
  geometry: { name: 'Geometry construction', icon: DraftingCompass, page: 'tutorials/geometry-constructions' },
  molecule: { name: 'Molecule', icon: FlaskConical, page: 'tutorials/molecules' },
  periodic: { name: 'Periodic table', plural: 'periodic tables', icon: Grid3x3, page: 'tutorials/periodic-table' },
  harmonics: { name: 'Spherical harmonics', plural: 'spherical harmonics', icon: Globe, page: 'tutorials/spherical-harmonics' },
}

const PLUGIN_PREFIX = 'plugin:'
const PLUGINS_DOCS = { icon: Puzzle, page: 'tutorials/plugins' }

// The address of a docs page (and heading) in this app: #docs/<page>[/<heading>]
export const docsHash = (page, section) => `#docs/${page}${section ? `/${section}` : ''}`

// A video from a URL, by its site
const VIDEO_SITES = [[/youtube\.com|youtu\.be/i, 'YouTube'], [/vimeo\.com/i, 'Vimeo']]
// An HTML embed that loads a library, by its script
const HTML_LIBRARIES = [[/three(\.module)?(\.min)?\.js|['"]three['"]/i, 'three.js'], [/\bd3(\.v\d)?(\.min)?\.js|\bd3\.select/i, 'D3'], [/anime(\.min)?\.js|\banime\(/i, 'anime.js']]

// One element's { type, name, icon, href }. A plugin's element is
// named by the plugin (`plugin` from its registry entry: { label, slug,
// community }) and leads to its page on the site when it's a community one.
export function elementInfo(el, plugin = null) {
  const type = el?.type || ''
  if (type.startsWith(PLUGIN_PREFIX)) {
    const name = plugin?.label || type.slice(PLUGIN_PREFIX.length).replace(/^./, c => c.toUpperCase())
    const href = plugin?.community && plugin.slug ? `/plugins/${encodeURIComponent(plugin.slug)}` : docsHash(PLUGINS_DOCS.page)
    return { type, name, icon: PLUGINS_DOCS.icon, href }
  }
  const row = ELEMENT_DOCS[type]
  if (!row) return null
  let name = row.name
  let section = row.section
  if (type === 'graph' && el.dims === 3) { name = '3D graph'; section = '_3d-graphs' }
  if (type === 'video') {
    const site = VIDEO_SITES.find(([re]) => re.test(el.src || ''))
    if (site) { name = `Video (${site[1]})`; section = 'from-a-url' }
  }
  if (type === 'html') {
    const lib = HTML_LIBRARIES.find(([re]) => re.test(el.content || ''))
    if (lib) name = `${lib[1]} embed`
  }
  return { type, name, icon: row.icon, href: docsHash(row.page, section) }
}

// What the selection is, for the toolbar: one element's info; several of one
// type, the same with a count ("3 images"); several types, just the count,
// with no docs. `pluginFor(type)` gives a plugin element's registry entry.
export function selectionInfo(elements, pluginFor = () => null) {
  if (!elements?.length) return null
  const infos = elements.map(el => elementInfo(el, pluginFor(el.type)))
  const first = infos[0]
  if (elements.length === 1) return first && { ...first, count: 1, label: first.name }
  if (first && infos.every(i => i && i.type === first.type)) {
    // The row's plural, else its name in lowercase with an s (a variant's
    // name, like "3D graph", gives way to the type's: "3 graphs")
    const row = ELEMENT_DOCS[first.type]
    const plural = row?.plural || `${(row?.name || first.name).replace(/^./, c => c.toLowerCase())}s`
    return { ...first, count: elements.length, label: `${elements.length} ${plural}` }
  }
  return { count: elements.length, label: `${elements.length} selected`, href: null }
}
