// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Pictures of 2D graphs for the slide panel before the canvas has shown them.
// The canvas's graph sends its picture once it has drawn (embedSnapshots.js);
// a graph on a slide nobody has opened yet is drawn here instead, in a frame
// of its own that no one sees, one graph at a time, and the frame is taken
// away once its picture comes (or after a while, for a graph with nothing to
// draw). 3D graphs keep their placeholder: each would start a WebGL context.

import { graphPageHtml } from './graphPage'
import { getSnapshot, subscribeSnapshots } from './embedSnapshots'

const WAIT_MS = 5000
const queue = []
// Keys asked for already: drawn, waiting, or that sent nothing
const asked = new Set()
let busy = false

export function wantsGraphThumbnail(el) {
  return !!el && el.type === 'graph' && el.dims !== 3
}

// Draws the graph for the picture under `key`, unless it has one or was asked for
export function requestGraphThumbnail(key, el, stability = null) {
  if (!key || typeof document === 'undefined' || !wantsGraphThumbnail(el)) return false
  if (asked.has(key) || getSnapshot(key)) return false
  asked.add(key)
  queue.push({ key, el, stability })
  if (!busy) drawNext()
  return true
}

const size = (n, fallback) => Math.max(40, Math.min(1920, Math.round(+n) || fallback))

function drawNext() {
  const job = queue.shift()
  if (!job) { busy = false; return }
  if (getSnapshot(job.key)) { drawNext(); return }
  busy = true
  const frame = document.createElement('iframe')
  frame.setAttribute('sandbox', 'allow-scripts')
  frame.setAttribute('aria-hidden', 'true')
  frame.setAttribute('tabindex', '-1')
  frame.setAttribute('data-graph-thumbnail', '')
  // In the window, though unseen: a browser may stop drawing in a frame that
  // is out of view or hidden, and then no picture would come
  frame.style.cssText = `position:fixed;left:0;top:0;width:${size(job.el.width, 480)}px;height:${size(job.el.height, 320)}px;border:0;opacity:0;pointer-events:none;z-index:-1`
  frame.srcdoc = graphPageHtml(job.el, { snapshotKey: job.key, showAll: true, stability: job.stability })
  let done = false
  let stop = () => {}
  const finish = () => {
    if (done) return
    done = true
    stop()
    clearTimeout(timer)
    frame.remove()
    drawNext()
  }
  stop = subscribeSnapshots(() => { if (getSnapshot(job.key)) finish() })
  const timer = setTimeout(finish, WAIT_MS)
  document.body.appendChild(frame)
}

// For tests
export function resetGraphThumbnails() {
  queue.length = 0
  asked.clear()
  busy = false
  document.querySelectorAll('iframe[data-graph-thumbnail]').forEach(f => f.remove())
}
