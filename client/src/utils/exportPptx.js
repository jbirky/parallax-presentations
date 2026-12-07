import pptxgen from 'pptxgenjs'
import { slidePalette, ownBackground, deckTheme } from './themes'
import { isEmptyPlaceholder } from './placeholders'
import { sanitizeSvg } from './tikzDiagram'
import { feynmanSvg } from './feynmanDiagram'
import { circuitSvg } from './circuitDiagram'
import { logicSvg } from './logicDiagram'
import { freebodySvg } from './freebodyDiagram'
import { vennSvg } from './vennDiagram'
import { timingSvg } from './timingDiagram'
import { ganttSvg } from './ganttChart'
import { chartSvg } from './chartData'
import { musicSvg } from './musicNotation'
import { pollModel } from './pollElement'
import { viewerModel, viewerMode } from './imageViewer'
import { opticsSvg } from './opticsDiagram'
import { neuralNetSvg } from './neuralNet'
import { geometrySvg } from './geometryDiagram'
import { periodicSvg } from './periodicTable'
import { harmonicsPng } from './harmonicsView'
import { getScreenCount, scrollAxis, isPinned } from './scrollingSlides'
import { readPicture, svgPicture, backgroundPicture, pictureBox, turned } from './pptxPictures'
import { text3dSettings, text3dExtrusion, darken } from './text3d'
import { buildCitationIndex, resolveCitationsInHtml } from './citationIndex'

function stripHtml(html) {
  const doc = new DOMParser().parseFromString(html || '', 'text/html')
  return doc.body.textContent || ''
}

function hexToRgb(hex) {
  const h = hex.replace('#', '')
  if (h.length === 3) return { r: parseInt(h[0]+h[0],16), g: parseInt(h[1]+h[1],16), b: parseInt(h[2]+h[2],16) }
  return { r: parseInt(h.slice(0,2),16), g: parseInt(h.slice(2,4),16), b: parseInt(h.slice(4,6),16) }
}

function pxToInch(px) { return px / 96 }

// Convert 960x540 canvas coords to 10"x5.625" slide
const SCALE_X = 10 / 960
const SCALE_Y = 5.625 / 540

// What a poll's slide asks for, under its question
function pollLines(poll) {
  if (poll.kind === 'number') return [{ text: `Answer with a number from ${poll.prefix}${poll.min}${poll.suffix} to ${poll.prefix}${poll.max}${poll.suffix}` }]
  if (poll.kind === 'rating') {
    const end = (n, text) => (text ? `${n} (${text})` : `${n}`)
    return [{ text: `Rate from ${end(poll.min, poll.lowLabel)} to ${end(poll.max, poll.highLabel)}` }]
  }
  if (poll.kind === 'words') return [{ text: 'Answer with a word or short phrase' }]
  if (poll.kind === 'qa') return [{ text: 'Ask questions from your phone during Live Present' }]
  if (poll.kind === 'market') return [{ text: 'A market game: the audience buys and sells in Live Present' }]
  return poll.options.map((text, i) => ({ text: `${'ABCDEFGHIJ'[i]}.  ${text}`, options: { breakLine: i < poll.options.length - 1 } }))
}

// Saves the presentation as a .pptx. Returns what couldn't be put in it: the
// addresses of pictures that couldn't be read, and diagrams that couldn't be drawn.
export async function exportToPptx(presentation) {
  // Each picture is read once, however many slides it's on
  const pictures = new Map()
  const unread = new Set()
  const picture = (src, filter = '') => {
    if (!src) return null
    const key = `${filter} ${src}`
    if (!pictures.has(key)) pictures.set(key, readPicture(src, filter).catch(() => { unread.add(src); return null }))
    return pictures.get(key)
  }

  const pptx = new pptxgen()
  pptx.layout = 'LAYOUT_WIDE' // 13.33x7.5 — we'll use custom
  pptx.defineLayout({ name: 'CUSTOM', width: 10, height: 5.625 })
  pptx.layout = 'CUSTOM'
  pptx.title = presentation.title || 'Presentation'

  // PowerPoint can't scroll, so a scrolling slide gives a slide per screen, as
  // the PDF does, with its pinned elements on each
  const slideW = presentation.slideWidth || 960
  const slideH = presentation.slideHeight || 540
  const citationLabels = buildCitationIndex(presentation).labelByKey
  const pages = (presentation.slides || []).flatMap(slide =>
    Array.from({ length: getScreenCount(slide, slideW, slideH) }, (_, screen) => ({ slide, screen })))

  for (const { slide, screen } of pages) {
    const pptSlide = pptx.addSlide()
    const axis = scrollAxis(slide, slideW, slideH)

    // Background: the slide's own color, or the theme's page
    const bg = slide.background
    const palette = slidePalette(slide, presentation.theme, presentation.themeColors)
    const page = deckTheme(presentation.theme, presentation.themeColors).background
    if (bg?.type === 'image' && bg.image) {
      try {
        pptSlide.background = { data: await backgroundPicture(bg, page, slideW, slideH) }
      } catch {
        unread.add(bg.image)
        pptSlide.background = { color: page.replace('#', '') }
      }
    } else if (bg?.type === 'color' && bg.color) {
      pptSlide.background = { color: bg.color.replace('#', '') }
    } else if (!ownBackground(bg)) {
      pptSlide.background = { color: page.replace('#', '') }
    }

    // Sort elements by zIndex; an empty placeholder never shows
    const elements = (slide.elements || []).filter(el => !isEmptyPlaceholder(el)).sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))

    for (const el of elements) {
      // Where it is on this page's screen: the canvas moves up (or left) a screen a page
      const onCanvas = axis && !isPinned(el)
      const elX = onCanvas && axis === 'x' ? el.x - screen * slideW : el.x
      const elY = onCanvas && axis === 'y' ? el.y - screen * slideH : el.y
      if (axis && (elX + el.width <= 0 || elX >= slideW || elY + el.height <= 0 || elY >= slideH)) continue
      const x = elX * SCALE_X
      const y = elY * SCALE_Y
      const w = el.width * SCALE_X
      const h = el.height * SCALE_Y
      const rotation = el.rotation || 0
      // A picture in a part of the element (pictureBox), cropped to what shows
      const place = (data, box, alt) => {
        const at = turned(box, el)
        const { full = box, cut = { x: 0, y: 0 } } = box
        const whole = Math.abs(full.w - box.w) < 0.01 && Math.abs(full.h - box.h) < 0.01
        pptSlide.addImage({
          data,
          x: x + at.x * SCALE_X, y: y + at.y * SCALE_Y, w: full.w * SCALE_X, h: full.h * SCALE_Y,
          rotate: rotation,
          altText: alt || ' ', // none, and pptxgenjs writes its own file name
          ...(whole ? {} : { sizing: { type: 'crop', x: cut.x * SCALE_X, y: cut.y * SCALE_Y, w: box.w * SCALE_X, h: box.h * SCALE_Y } }),
        })
      }
      const placeSvg = async svg => place((await svgPicture(svg, { w: el.width, h: el.height })).data, { x: 0, y: 0, w: el.width, h: el.height }, el.alt)

      if (el.type === 'text' || el.type === 'markdown') {
        // Citations read as the index numbers them now
        const text = stripHtml(el.type === 'text' ? resolveCitationsInHtml(el.content, citationLabels) : el.content)
        if (text.trim()) {
          pptSlide.addText(text, {
            x, y, w, h,
            fontSize: 14,
            color: (el.type === 'text' ? palette.text : '#ffffff').replace('#', ''),
            valign: 'top',
            wrap: true,
            rotate: rotation,
            // Text that shrinks to fit, as PowerPoint's own placeholders do
            ...(el.sizeMode === 'shrink' ? { fit: 'shrink' } : {}),
          })
        }
      } else if (el.type === 'image') {
        const filter = [
          (el.filterBrightness != null && el.filterBrightness !== 100) ? `brightness(${el.filterBrightness}%)` : '',
          (el.filterContrast != null && el.filterContrast !== 100) ? `contrast(${el.filterContrast}%)` : '',
          el.filterGrayscale ? `grayscale(${el.filterGrayscale}%)` : '',
        ].filter(Boolean).join(' ')
        const pic = await picture(el.src, filter)
        const box = pic && pictureBox(el, pic)
        if (box) place(pic.data, box, el.alt)
      } else if (el.type === 'feynman' || el.type === 'circuit' || el.type === 'logic' || el.type === 'freebody' || el.type === 'venn' || el.type === 'timing' || el.type === 'gantt' || el.type === 'neuralnet' || el.type === 'chart' || el.type === 'music' || el.type === 'raydiagram' || el.type === 'geometry' || el.type === 'periodic') {
        // As an image, with its labels as SVG text: KaTeX's styles and fonts aren't in it
        try {
          const svg = (el.type === 'feynman' ? feynmanSvg : el.type === 'circuit' ? circuitSvg : el.type === 'logic' ? logicSvg : el.type === 'periodic' ? periodicSvg : el.type === 'venn' ? vennSvg : el.type === 'timing' ? timingSvg : el.type === 'gantt' ? ganttSvg : el.type === 'chart' ? chartSvg : el.type === 'music' ? musicSvg : el.type === 'raydiagram' ? opticsSvg : el.type === 'neuralnet' ? neuralNetSvg : el.type === 'geometry' ? geometrySvg : freebodySvg)(el, { labels: 'text', standalone: true })
          await placeSvg(svg)
        } catch { unread.add(`a ${el.type} element`) }
      } else if (el.type === 'imageviewer') {
        // Its picture whole, or both next to each other to compare
        const m = viewerModel(el), down = m.direction === 'vertical'
        const shown = [m.src, ...(viewerMode(m) === 'zoom' ? [] : [m.src2])].filter(Boolean)
        const two = shown.length > 1
        const bw = two && !down ? el.width / 2 : el.width, bh = two && down ? el.height / 2 : el.height
        for (const [i, src] of shown.entries()) {
          const pic = await picture(src)
          const box = pic && pictureBox({ width: bw, height: bh }, pic)
          if (box) place(pic.data, { ...box, x: box.x + (down ? 0 : i * bw), y: box.y + (down ? i * bh : 0) }, i ? m.alt2 : m.alt)
        }
      } else if (el.type === 'harmonics') {
        // As a picture, drawn by the same renderer as it rests, its label in plain text
        const png = harmonicsPng(el)
        if (png) pptSlide.addImage({ data: png, x, y, w, h, rotate: rotation })
      } else if (el.type === 'tikz' && el.svg) {
        // As an image; its math labels are HTML inside the SVG, left out
        try {
          await placeSvg(sanitizeSvg(el.svg).replace(/<foreignObject[^]*?<\/foreignObject>/gi, ''))
        } catch { unread.add('a tikz element') }
      } else if (el.type === 'shape') {
        const fill = el.fill || '6366f1'
        pptSlide.addShape(pptx.ShapeType.rect, {
          x, y, w, h,
          fill: { color: fill.replace('#', '') },
          rotate: rotation,
        })
        if (el.text) {
          pptSlide.addText(el.text, {
            x, y, w, h,
            fontSize: el.fontSize || 16,
            color: (el.textColor || '#ffffff').replace('#', ''),
            align: 'center',
            valign: 'middle',
            rotate: rotation,
          })
        }
      } else if (el.type === 'text3d') {
        // PowerPoint has no stack of copies: the face, with a hard shadow in
        // the side color where the extrusion shows
        const s = text3dSettings(el)
        const { dx, dy } = text3dExtrusion(el)
        const offset = Math.hypot(dx, dy) * 0.75
        const hex = c => darken(c, 0).slice(1)
        if ((el.content || '').trim()) {
          pptSlide.addText(el.content, {
            x, y, w, h,
            fontSize: Math.round(s.fontSize * 0.75),
            fontFace: el.fontFamily ? s.fontFamily.split(',')[0].replace(/['"]/g, '').trim() : undefined,
            bold: s.fontWeight === 'bold' || Number(s.fontWeight) >= 600,
            italic: s.fontStyle !== 'normal',
            color: hex(s.color),
            align: s.textAlign,
            valign: 'middle',
            rotate: rotation,
            // pptxgenjs reads a blur or angle of 0 as unset, and fills in its own
            shadow: offset >= 0.5 ? {
              type: 'outer', blur: 0.01, opacity: 1,
              offset: Math.min(200, Math.round(offset * 10) / 10),
              angle: Math.round((Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360) || 0.01,
              color: hex(s.sideColor),
            } : undefined,
          })
        }
      } else if (el.type === 'code') {
        pptSlide.addText(el.content || '', {
          x, y, w, h,
          fontSize: el.fontSize || 12,
          fontFace: 'Courier New',
          color: 'E2E8F0',
          fill: { color: '1a1a2e' },
          valign: 'top',
          wrap: true,
          rotate: rotation,
        })
      } else if (el.type === 'callout') {
        const bg = (el.calloutColor || '#ef4444').replace('#', '')
        pptSlide.addShape(pptx.ShapeType.ellipse, {
          x, y, w, h,
          fill: { color: bg },
          rotate: rotation,
        })
        pptSlide.addText(String(el.calloutNumber || 1), {
          x, y, w, h,
          fontSize: el.fontSize || 16,
          color: (el.calloutTextColor || '#ffffff').replace('#', ''),
          bold: true,
          align: 'center',
          valign: 'middle',
          rotate: rotation,
        })
      } else if (el.type === 'poll') {
        // The question, with its options lettered, as text to change
        const poll = pollModel(el)
        const color = (poll.textColor.startsWith('#') ? poll.textColor : '#ffffff').replace('#', '')
        pptSlide.addText([
          { text: poll.question, options: { bold: true, breakLine: true } },
          ...pollLines(poll),
        ], { x, y, w, h, fontSize: Math.round(poll.fontSize * 0.75), color, valign: 'top', rotate: rotation })
      } else if (el.type === 'table' && el.data) {
        const rows = el.data.map((row, ri) =>
          (row || []).map(cell => ({
            text: cell || '',
            options: {
              fontSize: el.fontSize || 12,
              color: (el.textColor || '#ffffff').replace('#', ''),
              fill: { color: (el.headerRow && ri === 0 ? el.headerBgColor || '#6366f1' : el.cellBgColor || '1e1e2e').replace('#', '') },
              border: { pt: el.borderWidth || 1, color: (el.borderColor || '555555').replace('#', '') },
            }
          }))
        )
        if (rows.length > 0) {
          pptSlide.addTable(rows, { x, y, w, h })
        }
      }
    }

    // Speaker notes
    if (slide.notes && screen === 0) {
      pptSlide.addNotes(slide.notes)
    }
  }

  await pptx.writeFile({ fileName: `${(presentation.title || 'presentation').replace(/[^a-z0-9]/gi, '_')}.pptx` })
  return [...unread]
}
