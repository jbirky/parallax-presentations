// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'

const made = vi.hoisted(() => ({ slides: [], saved: 0 }))
vi.mock('pptxgenjs', () => ({
  default: class {
    ShapeType = {}
    defineLayout() {}
    addSlide() {
      const s = { images: [], addImage: o => s.images.push(o), addText() {}, addNotes() {} }
      made.slides.push(s)
      return s
    }
    async writeFile() { made.saved++ }
  },
}))
vi.mock('./pptxPictures', async real => ({
  ...(await real()),
  readPicture: vi.fn(async src => {
    if (src.includes('gone')) throw new Error('404')
    return { data: `data:image/png;base64,${btoa(src)}`, w: 800, h: 400 }
  }),
  svgPicture: vi.fn(async () => ({ data: 'data:image/png;base64,U1ZH', w: 1, h: 1 })),
  backgroundPicture: vi.fn(async bg => {
    if (bg.image.includes('gone')) throw new Error('404')
    return 'data:image/png;base64,Qkc='
  }),
}))
import { exportToPptx } from './exportPptx'
import { pictureBox, turned, sizedSvg, readPicture } from './pptxPictures'

const image = (src, more) => ({ id: src, type: 'image', src, x: 96, y: 96, width: 400, height: 400, ...more })
const deck = (...slides) => ({ title: 't', theme: 'black', slides })

beforeEach(() => { made.slides = []; made.saved = 0; readPicture.mockClear() })

describe('the PowerPoint export', () => {
  it('has uploaded pictures, in their own proportions', async () => {
    expect(await exportToPptx(deck({ elements: [image('/uploads/a.png', { alt: 'A' })] }))).toEqual([])
    const [pic] = made.slides[0].images
    expect(pic).toMatchObject({ data: `data:image/png;base64,${btoa('/uploads/a.png')}`, altText: 'A' })
    expect([pic.x, pic.y, pic.w, pic.h].map(v => Math.round(v * 96))).toEqual([96, 196, 400, 200])
  })

  it('is saved without pictures it can’t read, and says which', async () => {
    const unread = await exportToPptx(deck(
      { elements: [image('/uploads/gone.png'), image('/uploads/a.png')], background: { type: 'image', image: '/uploads/gone-bg.png' } }))
    expect(unread).toEqual(['/uploads/gone-bg.png', '/uploads/gone.png'])
    expect(made.slides[0].images).toHaveLength(1)
    expect(made.slides[0].background).toEqual({ color: expect.any(String) })
    expect(made.saved).toBe(1)
  })

  it('has background pictures, and reads a picture on several slides once', async () => {
    const slide = { elements: [image('/uploads/a.png')], background: { type: 'image', image: '/uploads/bg.png' } }
    await exportToPptx(deck(slide, slide))
    expect(made.slides.map(s => s.background)).toEqual(Array(2).fill({ data: 'data:image/png;base64,Qkc=' }))
    expect(readPicture).toHaveBeenCalledTimes(1)
  })

  it('gives pptxgenjs data, never an address to guess a type from', async () => {
    await exportToPptx(deck({ elements: [
      image('data:image/png;base64,AAAA'),
      { id: 'v', type: 'venn', x: 0, y: 0, width: 300, height: 300 },
      { id: 'w', type: 'imageviewer', x: 0, y: 0, width: 900, height: 400, mode: 'side', src: '/uploads/a.png', src2: '/uploads/b.png' },
    ] }))
    expect(made.slides[0].images).toHaveLength(4)
    for (const pic of made.slides[0].images) {
      expect(pic.path).toBeUndefined()
      expect(pic.data).toMatch(/^data:image\/png;base64,/)
    }
  })
})

describe('where a picture shows', () => {
  const natural = { w: 800, h: 400 }
  it('follows object-fit', () => {
    const el = { width: 400, height: 400 }
    expect(pictureBox(el, natural)).toMatchObject({ x: 0, y: 100, w: 400, h: 200 })
    expect(pictureBox({ ...el, objectFit: 'cover' }, natural)).toEqual({ x: 0, y: 0, w: 400, h: 400, full: { w: 800, h: 400 }, cut: { x: 200, y: 0 } })
    expect(pictureBox({ ...el, objectFit: 'fill' }, natural)).toMatchObject({ w: 400, h: 400, full: { w: 400, h: 400 } })
  })
  it('follows a crop, and is nothing when cropped away', () => {
    const el = { width: 400, height: 400, imageW: 800, imageH: 400, imageOffsetX: -300, imageOffsetY: 0 }
    expect(pictureBox(el, natural)).toEqual({ x: 0, y: 0, w: 400, h: 400, full: { w: 800, h: 400 }, cut: { x: 300, y: 0 } })
    expect(pictureBox({ ...el, imageOffsetX: -900 }, natural)).toBeNull()
  })
  it('turns with its element', () => {
    const at = turned({ x: 0, y: 0, w: 100, h: 100 }, { width: 200, height: 100, rotation: 90 })
    expect(at.x).toBeCloseTo(50)
    expect(at.y).toBeCloseTo(-50)
  })
})

describe('an SVG’s size', () => {
  const size = (attrs, box) => { const s = sizedSvg(`<svg xmlns="http://www.w3.org/2000/svg" ${attrs}/>`, box); return [Math.round(s.w), Math.round(s.h)] }
  it('is its own, its viewBox’s, or the box’s', () => {
    expect(size('width="3in" height="72pt"')).toEqual([288, 96])
    expect(size('viewBox="0 0 800 400"')).toEqual([800, 400])
    expect(size('width="100%" height="100%" viewBox="0 0 80 40"')).toEqual([80, 40])
    expect(size('width="400" viewBox="0 0 80 40"')).toEqual([400, 200])
    expect(size('viewBox="0 0 80 40"', { w: 300, h: 300 })).toEqual([300, 300])
  })
})
