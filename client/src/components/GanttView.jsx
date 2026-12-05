// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// A Gantt chart element on the canvas and in thumbnails: every task.

import { memo, useMemo } from 'react'
import { ganttSvg } from '../utils/ganttChart'
import { safeSvg } from '../utils/safeHtml'

function GanttView({ element, style }) {
  const { id, source, theme, labels, arrows } = element
  const html = useMemo(() => safeSvg(ganttSvg({ id, source, theme, labels, arrows })), [id, source, theme, labels, arrows])
  return <div style={{ width: '100%', height: '100%', ...style }} dangerouslySetInnerHTML={{ __html: html }} />
}

export default memo(GanttView)
