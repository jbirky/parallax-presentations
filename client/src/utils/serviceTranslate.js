// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Translating with a translation service under the person's own key (DeepL
// or Google, server/services/translation-services.js), for the review panel's
// "Translate with DeepL" and "Translate with Google". Like the browser's
// translator (browserTranslate.js): plain text as it is, a text box's HTML
// text node by text node (never its math, citations or code), a little
// language's source skipped. Pieces go in batches, as few requests as the
// server's limits allow. What it writes are drafts (applyDrafts).

import { htmlPieces } from './browserTranslate'

// The server's limits for one request (translation-services.js)
export const BATCH_TEXTS = 50
export const BATCH_CHARS = 25000

// `segs` translated by `call` (texts → Promise<texts>, in order): { results:
// [{ seg, text }], skipped, failed: [{ seg, reason }], error }. A request
// that fails ends the run (a used-up quota or a refused key won't get
// better), with error its reason and the texts not done in failed; what was
// translated before it is kept. onEach(done, total) as texts finish; stops
// between requests when shouldStop() says so.
export async function translateSegmentsWithService(segs, call, { onEach, shouldStop, batchTexts = BATCH_TEXTS, batchChars = BATCH_CHARS } = {}) {
  const todo = segs.filter(seg => seg.kind !== 'dsl')
  const jobs = todo.map(seg => {
    if (seg.kind === 'html') {
      const { pieces, rebuild } = htmlPieces(seg.source)
      return { seg, pieces, rebuild, out: [] }
    }
    return { seg, pieces: [seg.source], rebuild: out => out[0], out: [] }
  })
  // Every piece, in order, with its job
  const queue = jobs.flatMap(job => job.pieces.map((text, i) => ({ job, i, text })))
  const results = []
  const failed = []
  let done = 0
  let error = null
  const finish = job => {
    results.push({ seg: job.seg, text: job.rebuild(job.out) })
    done++
    onEach?.(done, jobs.length)
  }
  // A text box with nothing to translate (only math, say) is done as it is
  for (const job of jobs) if (!job.pieces.length) finish(job)

  let at = 0
  while (at < queue.length) {
    if (shouldStop?.()) break
    const batch = []
    let chars = 0
    while (at < queue.length && batch.length < batchTexts && (batch.length === 0 || chars + queue[at].text.length <= batchChars)) {
      chars += queue[at].text.length
      batch.push(queue[at++])
    }
    if (batch.length === 1 && chars > batchChars) {
      failed.push({ seg: batch[0].job.seg, reason: 'too long to send in one request' })
      batch[0].job.failed = true
      continue
    }
    let got
    try {
      got = await call(batch.map(p => p.text))
    } catch (err) {
      error = err?.message || String(err)
      at -= batch.length
      break
    }
    batch.forEach((p, n) => {
      p.job.out[p.i] = got[n]
      if (p.i === p.job.pieces.length - 1 && !p.job.failed) finish(p.job)
    })
  }
  // Texts left half done or not started
  if (error) {
    const left = new Set(queue.slice(at).map(p => p.job))
    for (const job of left) if (!job.failed) failed.push({ seg: job.seg, reason: error })
  }
  return { results, skipped: segs.length - todo.length, failed, error }
}
