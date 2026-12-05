// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The TikZ diagram editor (tools/tikz-editor.html) in a frame, for adding or
// editing a TikZ diagram element. The frame shares this page's origin, so it's
// driven directly through its window.tikzEditorApi.

import { useEffect, useRef, useState } from 'react'
import { localizeLibraries } from '../utils/libraries'
import { useT } from '../i18n'

const Z = 'elements.tikz.'

// onSave gets { state, tikz, svg, width, height }
export default function TikzEditorModal({ initialState = null, dark = false, onSave, onClose }) {
  const t = useT()
  const frameRef = useRef(null)
  const [html, setHtml] = useState(null)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    // Loaded when first opened; its libraries come from this app's copies
    import('../tools/tikz-editor.html?raw')
      .then(m => setHtml(localizeLibraries(m.default)))
      .catch(err => setMessage(t(Z + 'loadFailed', { message: err.message })))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const api = () => frameRef.current?.contentWindow?.tikzEditorApi

  function start() {
    if (!api()) return setMessage(t(Z + 'didntStart'))
    api().load(initialState, { dark })
  }

  function save() {
    const diagram = api()?.read()
    if (!diagram) return setMessage(t(Z + 'empty'))
    onSave(diagram)
  }

  function cancel() {
    const now = api()?.read()
    const changed = (now?.state ?? null) !== (initialState ?? null)
    if (changed && !confirm(t(Z + 'discard'))) return
    onClose()
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div role="dialog" aria-label={t(Z + 'title')}
        style={{ width: '96vw', height: '92vh', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 10, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderBottom: '1px solid var(--border)' }}>
          <strong style={{ fontSize: 14 }}>{t(Z + 'title')}</strong>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', flex: 1 }}>
            {message || t(Z + 'hint')}
          </span>
          <button className="btn btn-secondary" onClick={cancel} style={{ padding: '5px 12px', fontSize: 13 }}>{t('common.cancel')}</button>
          <button className="btn btn-primary" onClick={save} disabled={!html} style={{ padding: '5px 12px', fontSize: 13 }}>{t('common.save')}</button>
        </div>
        {html
          ? <iframe ref={frameRef} srcDoc={html} onLoad={start} title={t(Z + 'frame')} style={{ flex: 1, border: 'none', background: '#fff' }} />
          : <div style={{ flex: 1, display: 'grid', placeItems: 'center', color: 'var(--text-muted)' }}>{message || t(Z + 'loading')}</div>}
      </div>
    </div>
  )
}
