// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// A poll element on the canvas and in thumbnails: its question and options,
// a quiz's correct answers marked, or a chart, word cloud, market or list of
// questions made up for the editor.

import { memo, useMemo } from 'react'
import { pollMarkup, pollModel, pollStats } from '../utils/pollElement'
import { sampleResults } from '../utils/pollData'
import { deckFont } from '../utils/deckFont'
import { safeHtml } from '../utils/safeHtml'

// Made-up answers for a chart, cloud or list to draw
function sampleView(model) {
  if (model.kind === 'choice') return {}
  const results = sampleResults(model)
  const { values, words, questions } = results
  return {
    values, words, questions, market: model.kind === 'market' ? results : null,
    stats: model.kind === 'number' ? pollStats(values, model.min, model.max) : null, sample: true,
  }
}

function PollView({ element, globalFont, style }) {
  const { question, kind, options, multiple, correct, goTo, min, max, answer, prefix, suffix, lowLabel, highLabel, maxAnswers, moderate, showResults, fontSize, textColor, width, height } = element
  const html = useMemo(() => {
    const model = pollModel({ question, kind, options, multiple, correct, goTo, min, max, answer, prefix, suffix, lowLabel, highLabel, maxAnswers, moderate, showResults, fontSize, textColor })
    return safeHtml(pollMarkup(model, { state: 'editor', box: [width, height], ...sampleView(model) }))
  }, [question, kind, options, multiple, correct, goTo, min, max, answer, prefix, suffix, lowLabel, highLabel, maxAnswers, moderate, showResults, fontSize, textColor, width, height])
  // The deck's font, as text boxes have it
  return <div style={{ width: '100%', height: '100%', overflow: 'hidden', fontFamily: deckFont(globalFont), ...style }} dangerouslySetInnerHTML={{ __html: html }} />
}

export default memo(PollView)
