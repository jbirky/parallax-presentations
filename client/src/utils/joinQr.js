// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// A live session's join address as a QR code, which polls show on the screen
// (pollElement.js): an SVG, black on white with its quiet border.

import qrcode from 'qrcode-generator'

export function joinQr(url) {
  const qr = qrcode(0, 'M')
  qr.addData(url)
  qr.make()
  const n = qr.getModuleCount(), quiet = 3, size = n + quiet * 2
  let dark = ''
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) dark += `M${c + quiet} ${r + quiet}h1v1h-1z`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="100%" height="100%" shape-rendering="crispEdges" role="img" aria-label="QR code to join" style="display:block"><path d="M0 0h${size}v${size}H0z" fill="#fff"/><path d="${dark}" fill="#000"/></svg>`
}
