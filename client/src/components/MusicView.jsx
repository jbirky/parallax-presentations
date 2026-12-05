// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// A music notation element on the canvas and in thumbnails: the whole score.

import { memo, useMemo } from 'react'
import { musicSvg } from '../utils/musicNotation'
import { safeSvg } from '../utils/safeHtml'

function MusicView({ element, style }) {
  const { id, source, theme, noteNames } = element
  const html = useMemo(() => safeSvg(musicSvg({ id, source, theme, noteNames })), [id, source, theme, noteNames])
  return <div style={{ width: '100%', height: '100%', ...style }} dangerouslySetInnerHTML={{ __html: html }} />
}

export default memo(MusicView)
