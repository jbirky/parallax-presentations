// @vitest-environment jsdom
// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { requestGraphThumbnail, resetGraphThumbnails, wantsGraphThumbnail } from './graphThumbnails'
import { setSnapshot, clearSnapshots } from './embedSnapshots'

const graph = (id, extra = {}) => ({ id, type: 'graph', width: 400, height: 300, expressions: [{ id: 'e', text: 'y = x' }], ...extra })
const frames = () => [...document.querySelectorAll('iframe[data-graph-thumbnail]')]

describe('graph thumbnails', () => {
  beforeEach(() => { resetGraphThumbnails(); clearSnapshots() })
  afterEach(() => { vi.useRealTimers(); resetGraphThumbnails(); clearSnapshots() })

  it('draws a 2D graph in an unseen frame of its size, with the key its picture comes back under', () => {
    expect(requestGraphThumbnail('g1:k', graph('g1'))).toBe(true)
    const [frame] = frames()
    expect(frame.getAttribute('sandbox')).toBe('allow-scripts')
    expect(frame.style.width).toBe('400px')
    expect(frame.style.height).toBe('300px')
    expect(frame.style.opacity).toBe('0')
    expect(frame.srcdoc).toContain('"snapshotKey":"g1:k"')
  })

  it('draws one graph at a time, and takes each frame away once its picture comes', () => {
    requestGraphThumbnail('a:1', graph('a'))
    requestGraphThumbnail('b:1', graph('b'))
    expect(frames()).toHaveLength(1)
    expect(frames()[0].srcdoc).toContain('"snapshotKey":"a:1"')
    setSnapshot('a:1', 'data:image/png;base64,AAAA')
    expect(frames()).toHaveLength(1)
    expect(frames()[0].srcdoc).toContain('"snapshotKey":"b:1"')
    setSnapshot('b:1', 'data:image/png;base64,BBBB')
    expect(frames()).toHaveLength(0)
  })

  it('moves on from a graph that sends no picture, and does not ask for it again', () => {
    vi.useFakeTimers()
    requestGraphThumbnail('empty:1', graph('empty', { expressions: [] }))
    expect(frames()).toHaveLength(1)
    vi.advanceTimersByTime(5000)
    expect(frames()).toHaveLength(0)
    expect(requestGraphThumbnail('empty:1', graph('empty', { expressions: [] }))).toBe(false)
  })

  it('leaves out 3D graphs, graphs it has a picture of, and ones already asked for', () => {
    expect(wantsGraphThumbnail(graph('s', { dims: 3 }))).toBe(false)
    expect(requestGraphThumbnail('s:1', graph('s', { dims: 3 }))).toBe(false)
    setSnapshot('done:1', 'data:image/png;base64,AAAA')
    expect(requestGraphThumbnail('done:1', graph('done'))).toBe(false)
    expect(requestGraphThumbnail('x:1', graph('x'))).toBe(true)
    expect(requestGraphThumbnail('x:1', graph('x'))).toBe(false)
    expect(frames()).toHaveLength(1)
  })
})
