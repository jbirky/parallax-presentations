// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// Where a live session's typed words and questions are approved: the review
// page, opened here or, by its QR code, on the presenter's phone. Whoever has
// its link can approve them, so it isn't for the audience.

import { useMemo, useState } from 'react'
import { Copy, ExternalLink, X } from 'lucide-react'
import { joinQr } from '../utils/joinQr'

export default function ReviewWordsModal({ url, onClose }) {
  const qr = useMemo(() => joinQr(url), [url])
  const [copied, setCopied] = useState(false)
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} role="dialog" aria-label="Review" style={{ width: 420, maxWidth: '94vw' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0 }}>Review</h2>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 4 }} aria-label="Close"><X size={16} /></button>
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          Approve or hide typed words and questions on a private page, and mark questions answered. Scan the code with your phone, or open it on this computer on a screen your audience can’t see.
          <strong> Don’t show this code to your audience:</strong> anyone with it can approve them.
        </p>
        <div style={{ width: 200, height: 200, margin: '8px auto 14px', background: '#fff', borderRadius: 8, overflow: 'hidden' }} dangerouslySetInnerHTML={{ __html: qr }} />
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
          <button className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={() => window.open(url, '_blank', 'noopener')}><ExternalLink size={14} /> Open here</button>
          <button className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            onClick={() => navigator.clipboard?.writeText(url).then(() => setCopied(true)).catch(() => {})}><Copy size={14} /> {copied ? 'Copied' : 'Copy link'}</button>
        </div>
      </div>
    </div>
  )
}
