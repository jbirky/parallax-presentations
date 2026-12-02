// Pictures for the PowerPoint export (exportPptx.js), read here rather than by
// pptxgenjs: it guesses a picture's type from its address, so a data: URL's
// base64 became a file extension, an error page went in as a picture, and one
// picture that couldn't be read stopped the export.

// What every PowerPoint opens as it is; anything else is drawn as a PNG
const AS_IS = ['image/png', 'image/jpeg', 'image/gif']
const SVG = 'image/svg+xml'
const MAX_PX = 4096

// CSS pixels in each unit an SVG's size can be in
const UNITS = { px: 1, pt: 4 / 3, pc: 16, in: 96, cm: 96 / 2.54, mm: 96 / 25.4 }

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

// Where an image element's picture shows, as its CSS does: the part of it
// inside the element, in the element's pixels, and the picture's whole drawn
// size and offset that part is cut from. Null when none of it shows.
export function pictureBox(el, natural) {
  const cropped = el.imageW != null
  const frame = cropped
    ? { x: el.imageOffsetX ?? 0, y: el.imageOffsetY ?? 0, w: el.imageW, h: el.imageH }
    : { x: 0, y: 0, w: el.width, h: el.height }
  let w = frame.w, h = frame.h
  const fit = el.objectFit || 'contain'
  if (fit !== 'fill' && natural.w > 0 && natural.h > 0) {
    const contain = Math.min(frame.w / natural.w, frame.h / natural.h)
    const scale = fit === 'cover' ? Math.max(frame.w / natural.w, frame.h / natural.h)
      : fit === 'none' ? 1
        : fit === 'scale-down' ? Math.min(1, contain) : contain
    w = natural.w * scale
    h = natural.h * scale
  }
  const x = frame.x + (frame.w - w) / 2, y = frame.y + (frame.h - h) / 2
  const left = Math.max(x, frame.x, 0), top = Math.max(y, frame.y, 0)
  const right = Math.min(x + w, frame.x + frame.w, el.width), bottom = Math.min(y + h, frame.y + frame.h, el.height)
  if (!(right - left > 0.01 && bottom - top > 0.01)) return null
  return { x: left, y: top, w: right - left, h: bottom - top, full: { w, h }, cut: { x: left - x, y: top - y } }
}

// A part of an element, turned with it: PowerPoint turns a picture about its
// own center, so the center goes where turning the element takes it
export function turned(box, el) {
  const a = (el.rotation || 0) * Math.PI / 180
  const dx = box.x + box.w / 2 - el.width / 2, dy = box.y + box.h / 2 - el.height / 2
  return {
    x: el.width / 2 + dx * Math.cos(a) - dy * Math.sin(a) - box.w / 2,
    y: el.height / 2 + dx * Math.sin(a) + dy * Math.cos(a) - box.h / 2,
  }
}

function readAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

function decode(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Not a picture'))
    img.src = url
  })
}

function drawPng(img, w, h, filter) {
  const scale = Math.min(1, MAX_PX / Math.max(w, h))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(w * scale))
  canvas.height = Math.max(1, Math.round(h * scale))
  const ctx = canvas.getContext('2d')
  if (filter) ctx.filter = filter
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/png')
}

// An SVG given a size in pixels of its own, which browsers need to draw one:
// its width and height, or its viewBox's, or the box it goes in
export function sizedSvg(text, box = null) {
  const root = new DOMParser().parseFromString(text, SVG).documentElement
  if (root.nodeName.toLowerCase() !== 'svg') throw new Error('Not an SVG')
  const view = (root.getAttribute('viewBox') || '').trim().split(/[ ,]+/).map(Number)
  const own = name => {
    const v = root.getAttribute(name) || ''
    const unit = v.trim().replace(/^[-+.0-9e]+/i, '') || 'px'
    return (parseFloat(v) || 0) * (UNITS[unit] || 0)
  }
  let w = box?.w || own('width') || view[2] || 300
  let h = box?.h || own('height') || view[3] || 150
  // One side given: the other follows the viewBox
  if (!box && view[2] > 0 && view[3] > 0) {
    if (own('width') && !own('height')) h = w * view[3] / view[2]
    if (own('height') && !own('width')) w = h * view[2] / view[3]
  }
  // A drawing without a viewBox would be cropped, not scaled, at a larger size
  if (!(view[2] > 0)) root.setAttribute('viewBox', `0 0 ${own('width') || w} ${own('height') || h}`)
  const scale = clamp(2400 / Math.max(w, h), 1, 4)
  root.setAttribute('width', w * scale)
  root.setAttribute('height', h * scale)
  root.style.removeProperty('width')
  root.style.removeProperty('height')
  return { svg: new XMLSerializer().serializeToString(root), w, h, drawW: w * scale, drawH: h * scale }
}

// An SVG as a PNG, several times its size on the slide. From a data: URL, as a
// blob: one's HTML labels would stop the canvas from being read.
export async function svgPicture(text, box = null) {
  const s = sizedSvg(text, box)
  const img = await decode(`data:${SVG};charset=utf-8,${encodeURIComponent(s.svg)}`)
  return { data: drawPng(img, s.drawW, s.drawH), w: s.w, h: s.h }
}

// A picture by its address, as { data, w, h }, its data a PNG, JPEG or GIF.
// Throws when it can't be read: gone, or on a site that doesn't let pages.
export async function readPicture(src, filter = '') {
  const res = await fetch(src)
  if (!res.ok) throw new Error(`${res.status}`)
  const blob = await res.blob()
  const type = blob.type.split(';')[0].toLowerCase()
  if (type === SVG) {
    const pic = await svgPicture(await blob.text())
    return filter ? { ...pic, data: drawPng(await decode(pic.data), pic.w * 3, pic.h * 3, filter) } : pic
  }
  const data = await readAsDataUrl(blob)
  const img = await decode(data)
  const w = img.naturalWidth, h = img.naturalHeight
  return { data: AS_IS.includes(type) && !filter ? data : drawPng(img, w, h, filter), w, h }
}

// A slide's background picture on its color, as one picture the slide's size:
// PowerPoint would stretch it
export async function backgroundPicture(bg, color, slideW, slideH) {
  const pic = await readPicture(bg.image)
  const img = await decode(pic.data)
  const size = bg.size || 'cover'
  const canvas = document.createElement('canvas')
  canvas.width = slideW * 2
  canvas.height = slideH * 2
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = color
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const by = [canvas.width / pic.w, canvas.height / pic.h]
  const scale = size === 'cover' ? Math.max(...by) : size === 'contain' ? Math.min(...by) : 2
  const stretch = size === '100% 100%'
  const w = stretch ? canvas.width : pic.w * scale, h = stretch ? canvas.height : pic.h * scale
  const at = (bg.position || 'center').split(' ')
  const along = (before, after) => (at.includes(before) ? 0 : at.includes(after) ? 1 : 0.5)
  ctx.drawImage(img, (canvas.width - w) * along('left', 'right'), (canvas.height - h) * along('top', 'bottom'), w, h)
  return canvas.toDataURL('image/png')
}
