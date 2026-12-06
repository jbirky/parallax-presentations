// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Importing a plot: a figure saved from matplotlib as a PDF or an SVG, read
// in the browser into its axes and layers (plotModel.js), with a picture of
// it to check them against (PlotImportModal.jsx). Then either a graph of its
// data (toGraph.js: only the data is uploaded, as a dataset), or the figure
// as it is, cut into pieces each layer can come and go with (splitFigure;
// toFigure.js: the pieces and the file are uploaded).

import { libUrl, localizeLibraries } from '../libraries'
import { readPdfDrawing } from './pdfReader'
import { readSvgDrawing } from './svgReader'
import { plotFromDrawing, PlotError } from './plotModel'
import { splitSvg } from './splitSvg'
import { splitPdf, pdfFigurePng } from './splitPdf'
import { partsOf, figureLayers, dataPartsOf } from './toFigure'
import { fontFor } from './glyphs'

export { PlotError, panelPlot, panelNamed } from './plotModel'
export { plotToGraph, defaultChoices, IMPORT_WIDTH } from './toGraph'
export { splitSvg } from './splitSvg'
export { figureElements, readFigure, pieceKey, figureLayers, wholeFigure, partSteps, recolorOf } from './toFigure'
export { fontFor } from './glyphs'
export { noteElements, notesOnFigure, readNotes, placeOf, snapTo, pageOf, toData, cornerOf, pointOf, defaultOffset, noteSize, arrowEnds, arrowBetween, wordsBox, insetWords } from './notes'
export { baseName } from './drawing'

export const MAX_PLOT_BYTES = 20 * 1024 * 1024

export function plotKind(file) {
  const name = String(file?.name || '').toLowerCase()
  if (name.endsWith('.svg') || file?.type === 'image/svg+xml') return 'svg'
  if (name.endsWith('.pdf') || file?.type === 'application/pdf') return 'pdf'
  return null
}

// pdf.js, from this app's copy, as the PDF pages import loads it
// (PdfPagesModal.jsx): its legacy build, for older browsers and Electron
// opentype.js and the DejaVu fonts, from this app's copies, for drawing a
// figure's changed titles and labels (glyphs.js); each font loaded once
let opentype = null
const faces = new Map()
async function loadDejaVu(names) {
  opentype = opentype || await import(/* @vite-ignore */ localizeLibraries(libUrl('opentype.js', 'dist/opentype.min.mjs')))
  for (const name of names) {
    if (faces.has(name)) continue
    const loading = fetch(localizeLibraries(libUrl('dejavu-fonts-ttf', `ttf/${name}.ttf`)))
      .then(r => { if (!r.ok) throw new Error(`The font ${name} couldn’t be loaded.`); return r.arrayBuffer() })
      .then(buf => opentype.parse(buf))
    loading.catch(() => faces.delete(name))
    faces.set(name, loading)
  }
  return new Map(await Promise.all(names.map(async name => [name, await faces.get(name)])))
}

async function loadPdfjs() {
  const pdfjsLib = await import(/* @vite-ignore */ localizeLibraries(libUrl('pdfjs-dist', 'legacy/build/pdf.min.mjs')))
  pdfjsLib.GlobalWorkerOptions.workerSrc = localizeLibraries(libUrl('pdfjs-dist', 'legacy/build/pdf.worker.min.mjs'))
  return pdfjsLib
}

// { kind, plot, preview, text, bytes }: preview is an image URL; revoke it
// with URL.revokeObjectURL when it's an object URL (an SVG's). text, an
// SVG's, and bytes, a PDF's: for keeping the figure as it is (splitFigure)
export async function readPlotFile(file) {
  const kind = plotKind(file)
  if (!kind) throw new PlotError('Choose a PDF or an SVG saved from matplotlib.')
  if (file.size > MAX_PLOT_BYTES) throw new PlotError('That file is over 20 MB; a figure saved from matplotlib is far smaller.')
  if (kind === 'svg') {
    const text = await file.text()
    const plot = plotFromDrawing(readSvgDrawing(text))
    // Shown as an image, so nothing in it runs
    return { kind, plot, text, preview: URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' })) }
  }
  const bytes = new Uint8Array(await file.arrayBuffer())
  const pdfjsLib = await loadPdfjs()
  let drawing
  try {
    // pdf.js hands the bytes to its worker, so each read gets a copy
    drawing = await readPdfDrawing(bytes.slice(), pdfjsLib)
  } catch (err) {
    if (err instanceof PlotError) throw err
    throw new PlotError(`This PDF couldn’t be read (${err.message || 'unknown error'}).`)
  }
  const plot = plotFromDrawing(drawing)
  return { kind, plot, bytes, preview: await pdfPreview(bytes.slice(), pdfjsLib) }
}

// A figure read by readPlotFile that can be kept as it is: every layer of it
// drawn by groups an SVG names, or by operators a PDF lists
export function keepable(result) {
  const layers = result?.plot && figureLayers(result.plot)
  if (!layers?.length) return false
  if (result.kind === 'svg') return !!result.text && layers.every(l => l.groups?.length)
  return result.kind === 'pdf' && !!result.bytes && layers.every(l => l.ops?.length)
}

// A figure read by readPlotFile, cut into the pieces toFigure.js stacks:
// { pieces: [{ part, run, blob, backdrop }], plan, width, height, type,
// ext }, an SVG's pieces as SVG, a PDF's as PNG; a piece's part is 'base',
// 'legend' or a layer's id. need(piece, plan): whether to make a piece (else
// its blob is null). clear: the figure's background and the axes' left out,
// transparent, the legends' boxes too (backdrop: that a piece has one in
// it, clear or not). recolor: the parts to draw in another color
// (recolorOf). dark: made for a dark slide, its text and lines white
// (inked: that a piece is drawn differently so). labels: { [id]: words }, a
// title's or axis label's new words (plot.labels; a piece's labels: the ids
// of those in it). longSide: a PDF's pieces' longer side, in pixels.
// loadFaces(names): Map(name → opentype.js font), the fonts' loader
export async function splitFigure(result, { need = () => true, clear = false, recolor = new Map(), dark = false, labels = {}, longSide, loadFaces = loadDejaVu } = {}) {
  const layers = partsOf(result.plot, result.kind)
  const backdrop = result.plot.backdrop || { groups: [], ops: [], frames: [] }
  const frames = backdrop.frames || []
  // Every title and label, those changed with their new words and font
  const named = (result.plot.labels || []).map(l => ({ ...l, text: Object.hasOwn(labels, l.id) && labels[l.id] !== l.s ? String(labels[l.id]) : undefined }))
  const changed = named.filter(l => l.text !== undefined)
  if (changed.length) {
    const got = await loadFaces([...new Set(changed.map(l => fontFor(l.font)))])
    for (const l of changed) l.face = got.get(fontFor(l.font))
  }
  const look = { clear, recolor, dark, dataParts: dataPartsOf(result.plot), labels: named }
  if (result.kind === 'svg') {
    const { pieces, ...rest } = splitSvg(result.text, layers, { ...look, backdrop: backdrop.groups, frames: frames.map(f => f.group).filter(Boolean) })
    return { ...rest, pieces: pieces.map(p => ({ part: p.part, run: p.run, backdrop: p.backdrop, inked: p.inked, labels: p.labels, blob: need(p, rest.plan) ? new Blob([p.svg], { type: rest.type }) : null })) }
  }
  // pdf.js hands the bytes to its worker, so each read gets a copy
  return splitPdf(result.bytes.slice(), layers, await loadPdfjs(), { ...look, need, backdrop: backdrop.ops, frames: frames.filter(f => f.ops), ...(longSide ? { longSide } : {}) })
}

// Whether a figure read by readPlotFile has a background (or a legend's box) to leave out
export const hasBackdrop = result => {
  const b = result?.plot?.backdrop
  return !!b && (result.kind === 'svg' ? b.groups.length > 0 || (b.frames || []).some(f => f.group) : b.ops.length > 0 || (b.frames || []).some(f => f.ops))
}

// The PDF's first page as a PNG data URL
async function pdfPreview(bytes, pdfjsLib) {
  const task = pdfjsLib.getDocument({ data: bytes, verbosity: 0, isEvalSupported: false })
  try {
    const page = await (await task.promise).getPage(1)
    const viewport = page.getViewport({ scale: 2 })
    const canvas = document.createElement('canvas')
    canvas.width = viewport.width
    canvas.height = viewport.height
    await page.render({ canvas, viewport }).promise
    return canvas.toDataURL('image/png')
  } catch {
    return null
  } finally {
    task.destroy()
  }
}

// A file dropped on a slide, if it's a figure matplotlib saved that can be
// kept as it is: { result (readPlotFile's), image: the figure whole (an
// SVG as itself, a PDF drawn as a PNG), type, ext }. null for anything else
export async function figureFromFile(file) {
  if (!plotKind(file)) return null
  let result
  try { result = await readPlotFile(file) } catch { return null }
  if (result.preview?.startsWith('blob:')) URL.revokeObjectURL(result.preview)
  if (!keepable(result)) return null
  if (result.kind === 'svg') return { result, image: new Blob([result.text], { type: 'image/svg+xml' }), type: 'image/svg+xml', ext: 'svg' }
  // A PDF of several pages is a document, not a figure
  if (result.plot.warnings.some(w => /pages; the first was read/.test(w))) return null
  return { result, image: await pdfFigurePng(result.bytes.slice(), await loadPdfjs()), type: 'image/png', ext: 'png' }
}

