// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// A ray diagram element on the canvas and in thumbnails: every ray, traced.

import { memo, useMemo } from 'react'
import { opticsSvg, OPTICS_FIELDS } from '../utils/opticsDiagram'
import { safeSvg } from '../utils/safeHtml'

function OpticsView({ element, style }) {
  const key = JSON.stringify(OPTICS_FIELDS.map(k => element[k]))
  const html = useMemo(() => safeSvg(opticsSvg(element)), [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return <div style={{ width: '100%', height: '100%', ...style }} dangerouslySetInnerHTML={{ __html: html }} />
}

export default memo(OpticsView)
