// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// A poll element on the canvas and in thumbnails: its question and options,
// a quiz's correct answers marked.

import { memo, useMemo } from 'react'
import { pollMarkup, pollModel } from '../utils/pollElement'
import { deckFont } from '../utils/deckFont'
import { safeHtml } from '../utils/safeHtml'

function PollView({ element, globalFont, style }) {
  const { question, options, multiple, correct, showResults, fontSize, textColor, width, height } = element
  const html = useMemo(
    () => safeHtml(pollMarkup(pollModel({ question, options, multiple, correct, showResults, fontSize, textColor }), { state: 'editor', box: [width, height] })),
    [question, options, multiple, correct, showResults, fontSize, textColor, width, height],
  )
  // The deck's font, as text boxes have it
  return <div style={{ width: '100%', height: '100%', overflow: 'hidden', fontFamily: deckFont(globalFont), ...style }} dangerouslySetInnerHTML={{ __html: html }} />
}

export default memo(PollView)
