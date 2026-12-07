// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// A neural network on the canvas and in thumbnails, as it rests.

import { memo, useMemo } from 'react'
import { neuralNetSvg, NEURALNET_FIELDS } from '../utils/neuralNet'
import { safeSvg } from '../utils/safeHtml'

function NeuralNetView({ element, style }) {
  // Its box's shape too: the drawing is laid out to fill it
  const key = JSON.stringify([...NEURALNET_FIELDS.map(k => element[k]), Math.round(element.width / element.height * 100)])
  const html = useMemo(() => safeSvg(neuralNetSvg(element)), [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return <div style={{ width: '100%', height: '100%', ...style }} dangerouslySetInnerHTML={{ __html: html }} />
}

export default memo(NeuralNetView)
