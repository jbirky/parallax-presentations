// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// A bar or pie chart element on the canvas and in thumbnails: every bar and slice.

import { memo, useMemo } from 'react'
import { chartSvg } from '../utils/chartData'
import { safeSvg } from '../utils/safeHtml'

function ChartView({ element, style }) {
  const { id, kind, source, theme, orient, mode, totals, legend, labels, donut } = element
  const html = useMemo(
    () => safeSvg(chartSvg({ id, kind, source, theme, orient, mode, totals, legend, labels, donut })),
    [id, kind, source, theme, orient, mode, totals, legend, labels, donut],
  )
  return <div style={{ width: '100%', height: '100%', ...style }} dangerouslySetInnerHTML={{ __html: html }} />
}

export default memo(ChartView)
