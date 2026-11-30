// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// A poll element on the canvas and in thumbnails: its question and options,
// a quiz's correct answers marked, or a number poll's chart of made-up answers.

import { memo, useMemo } from 'react'
import { pollMarkup, pollModel, pollStats } from '../utils/pollElement'
import { sampleResults } from '../utils/pollData'
import { deckFont } from '../utils/deckFont'
import { safeHtml } from '../utils/safeHtml'

function PollView({ element, globalFont, style }) {
  const { question, kind, options, multiple, correct, min, max, answer, prefix, suffix, showResults, fontSize, textColor, width, height } = element
  const html = useMemo(() => {
    const model = pollModel({ question, kind, options, multiple, correct, min, max, answer, prefix, suffix, showResults, fontSize, textColor })
    const sample = model.kind === 'number' ? { stats: pollStats(sampleResults(model).values, model.min, model.max), sample: true } : {}
    return safeHtml(pollMarkup(model, { state: 'editor', box: [width, height], ...sample }))
  }, [question, kind, options, multiple, correct, min, max, answer, prefix, suffix, showResults, fontSize, textColor, width, height])
  // The deck's font, as text boxes have it
  return <div style={{ width: '100%', height: '100%', overflow: 'hidden', fontFamily: deckFont(globalFont), ...style }} dangerouslySetInnerHTML={{ __html: html }} />
}

export default memo(PollView)
