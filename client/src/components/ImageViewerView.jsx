// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// An image viewer on the canvas and in thumbnails, still, at its first view.

import { memo, useMemo } from 'react'
import { viewerMarkup, VIEWER_FIELDS } from '../utils/imageViewer'
import { safeHtml } from '../utils/safeHtml'

function ImageViewerView({ element, style }) {
  const key = JSON.stringify([element.width, element.height, ...VIEWER_FIELDS.map(k => element[k])])
  const html = useMemo(() => safeHtml(viewerMarkup(element)), [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return <div style={{ position: 'relative', width: '100%', height: '100%', ...style }} dangerouslySetInnerHTML={{ __html: html }} />
}

export default memo(ImageViewerView)
