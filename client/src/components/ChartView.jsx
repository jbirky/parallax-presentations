// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// A chart element (bar, line, waterfall or pie) on the canvas and in thumbnails: all of it.

import { memo, useMemo } from 'react'
import { chartSvg } from '../utils/chartData'
import { safeSvg } from '../utils/safeHtml'

function ChartView({ element, style }) {
  const { id, kind, source, theme, orient, mode, totals, legend, labels, donut, area } = element
  const html = useMemo(
    () => safeSvg(chartSvg({ id, kind, source, theme, orient, mode, totals, legend, labels, donut, area })),
    [id, kind, source, theme, orient, mode, totals, legend, labels, donut, area],
  )
  return <div style={{ width: '100%', height: '100%', ...style }} dangerouslySetInnerHTML={{ __html: html }} />
}

export default memo(ChartView)
