// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Reviewing one of a deck's translations: every text of translationSegments
// in slide order, with its slide, its element, the source, the translation
// (edited in place, checked as set_translations checks it) and its status;
// filters by status and slide; Confirm per row and Confirm all drafts; a
// click on a row shows its slide in that language. And two ways to get
// translations without an AI app connected: the browser's own translator
// (browserTranslate.js), and a prompt to copy into any AI chat, whose reply
// is pasted back (translationPack.js). With `services` (the editor's, when
// signed in): DeepL and Google under the person's own keys
// (serviceTranslate.js), and "Ask Claude to translate" when an AI app is
// connected, which opens claude.ai with the request written. What those
// write are drafts.
//
// A panel at the editor's right, so the slide stays in view. `deck` is the
// deck itself; `onChange` takes an updater of it.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { X, Check, Languages, Copy, ClipboardPaste, KeyRound, Sparkles, HelpCircle } from 'lucide-react'
import { useI18n } from '../i18n'
import { cleanLang } from '../utils/deckLang'
import { translationSegments, translationStatus, setTranslation, confirmTranslation, segmentRef } from '../utils/translations'
import { segmentIdOf, segmentElement, translationPack, checkTranslation, matchPastedTranslations, applyDrafts, cleanPastedHtml } from '../utils/translationPack'
import { hasBrowserTranslator, translatorAvailability, createTranslator, translateSegments } from '../utils/browserTranslate'
import { translateSegmentsWithService } from '../utils/serviceTranslate'
import { languageName } from './DeckLanguageSelect'

const PROVIDERS = [
  { id: 'deepl', name: 'DeepL', keyUrl: 'https://www.deepl.com/your-account/keys' },
  { id: 'google', name: 'Google', keyUrl: 'https://console.cloud.google.com/apis/credentials' },
]

// "Ask Claude to translate" is hidden for now; the code stays for when it's
// brought back
export const ASK_CLAUDE_ENABLED = false

// The docs page on translating a presentation, for "How to use"
export const TRANSLATION_DOCS = '/#docs/tutorials/translating'

// What "Ask Claude to translate" opens: a new claude.ai chat with the
// request typed in
export function askClaudeUrl(prompt) {
  return `https://claude.ai/new?q=${encodeURIComponent(prompt)}`
}

const STATUSES = ['missing', 'draft', 'stale', 'current']
const STATUS_COLORS = { missing: '#9ca3af', draft: '#f59e0b', stale: '#ef4444', current: '#22c55e' }
// Element types named in panels.timeline.types; the rest in translate.types
const PANEL_TYPES = new Set(['graph', 'equation', 'feynman', 'circuit', 'logic', 'freebody', 'venn', 'timing', 'gantt', 'music', 'imageviewer', 'raydiagram', 'neuralnet', 'geometry', 'table', 'image', 'text', 'shape', 'molecule', 'poll'])
const OWN_TYPES = new Set(['timeline', 'markdown', 'textpath', 'text3d', 'chart'])

const muted = { fontSize: 12, color: 'var(--text-muted)' }
const pill = { padding: '3px 10px', borderRadius: 12, border: '1px solid var(--border)', fontSize: 12, cursor: 'pointer', background: 'var(--bg-card)', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }

// An element type's name in the interface language
export function elementTypeName(t, type) {
  if (PANEL_TYPES.has(type)) return t(`panels.timeline.types.${type}`)
  if (OWN_TYPES.has(type)) return t(`translate.types.${type}`)
  return type || ''
}

// A text box's HTML as text to read, its math as $…$
export function htmlText(html) {
  if (typeof DOMParser === 'undefined') return String(html || '').replace(/<[^>]+>/g, ' ')
  const doc = new DOMParser().parseFromString(`<body>${html || ''}</body>`, 'text/html')
  doc.querySelectorAll('[data-math-latex]').forEach(n => { n.textContent = `$${n.getAttribute('data-math-latex')}$` })
  doc.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li, div, br').forEach(n => n.after(doc.createTextNode('\n')))
  return doc.body.textContent.replace(/\n{2,}/g, '\n').trim()
}

// A translation's HTML for editing in place: math and citations shown, and
// not editable
function editableHtml(html) {
  const doc = new DOMParser().parseFromString(`<body>${cleanPastedHtml(html || '')}</body>`, 'text/html')
  doc.querySelectorAll('[data-math-latex]').forEach(n => {
    n.textContent = `$${n.getAttribute('data-math-latex')}$`
    n.setAttribute('contenteditable', 'false')
    n.setAttribute('data-pp-chip', '')
  })
  doc.querySelectorAll('[data-cite]').forEach(n => { n.setAttribute('contenteditable', 'false'); n.setAttribute('data-pp-chip', '') })
  return doc.body.innerHTML
}
// …and back: the HTML as the deck keeps it
function keptHtml(html) {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html')
  doc.querySelectorAll('[data-pp-chip]').forEach(n => {
    if (n.hasAttribute('data-math-latex')) n.textContent = ''
    n.removeAttribute('contenteditable')
    n.removeAttribute('data-pp-chip')
  })
  return doc.body.innerHTML
}

// One text's translation, edited in place: committed when it loses focus
function TranslationCell({ seg, label, onCommit }) {
  const { t } = useI18n()
  const [error, setError] = useState('')
  const [draft, setDraft] = useState(seg.translation ?? '')
  const editRef = useRef(null)
  const dirty = useRef(false)
  // Its text changed elsewhere (another tab, a paste, Confirm): show it,
  // unless it's being typed in here
  useEffect(() => {
    if (dirty.current) return
    setDraft(seg.translation ?? '')
  }, [seg.translation])
  useLayoutEffect(() => {
    if (seg.kind === 'html' && editRef.current && !dirty.current) editRef.current.innerHTML = editableHtml(seg.translation ?? '')
  }, [seg.kind, seg.translation])

  const commit = text => {
    dirty.current = false
    if (text === (seg.translation ?? '')) { setError(''); return }
    if (!text.trim() && seg.translation === undefined) { setError(''); return }
    const err = onCommit(text)
    setError(err || '')
  }
  const common = { 'aria-label': label, onKeyDown: e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) e.currentTarget.blur() } }
  return (
    <div>
      {seg.kind === 'html' ? (
        <div ref={editRef} {...common} role="textbox" aria-multiline="true" contentEditable suppressContentEditableWarning
          className="translation-edit" data-placeholder={t('translate.review.placeholder')}
          onInput={() => { dirty.current = true }}
          onBlur={e => commit(keptHtml(e.currentTarget.innerHTML))}
          style={{ minHeight: 28, padding: '4px 6px', border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-input, var(--bg-card))', color: 'var(--text-primary)', fontSize: 13, lineHeight: 1.4, outline: 'none' }} />
      ) : (
        <textarea {...common} className="prop-input" value={draft} placeholder={t('translate.review.placeholder')}
          rows={Math.min(8, Math.max(1, String(draft || seg.source).split('\n').length))}
          onChange={e => { dirty.current = true; setDraft(e.target.value) }}
          onBlur={e => commit(e.target.value)}
          style={{ width: '100%', boxSizing: 'border-box', resize: 'vertical', fontSize: 13, padding: '4px 6px', fontFamily: seg.kind === 'dsl' ? 'ui-monospace, monospace' : undefined }} />
      )}
      {error && <div role="alert" style={{ fontSize: 11, color: 'var(--danger, #ef4444)', marginTop: 2 }}>{t('translate.review.invalid', { reason: error })}</div>}
    </div>
  )
}

// The keys for translation services: one row per service, the key itself
// never shown again once saved
function ServiceKeys({ services, keys, onSaved, t }) {
  const [drafts, setDrafts] = useState({})
  const [busy, setBusy] = useState(null)
  const [errors, setErrors] = useState({})
  const save = async (id, key) => {
    setBusy(id)
    setErrors(e => ({ ...e, [id]: null }))
    try {
      onSaved(await services.setKey(id, key))
      setDrafts(d => ({ ...d, [id]: '' }))
    } catch (err) {
      setErrors(e => ({ ...e, [id]: err?.message || String(err) }))
    } finally {
      setBusy(null)
    }
  }
  return (
    <div className="translation-services" style={{ padding: '8px 14px', display: 'flex', flexDirection: 'column', gap: 6, borderBottom: '1px solid var(--border)' }}>
      <div style={muted}>{t('translate.review.services.help')}</div>
      {PROVIDERS.map(p => (
        <div key={p.id} data-provider={p.id} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 12, fontWeight: 600, minWidth: 56 }}>{p.name}</span>
          {keys[p.id] ? (
            <>
              <span style={muted}>{t('translate.review.services.saved')}</span>
              <button type="button" style={pill} disabled={busy === p.id} onClick={() => save(p.id, '')}>{t('translate.review.services.remove')}</button>
            </>
          ) : (
            <>
              <input type="password" className="prop-input" autoComplete="off" aria-label={t('translate.review.services.keyLabel', { name: p.name })}
                placeholder={t('translate.review.services.keyLabel', { name: p.name })} value={drafts[p.id] || ''}
                onChange={e => setDrafts(d => ({ ...d, [p.id]: e.target.value }))} style={{ flex: '1 1 160px', padding: '3px 6px', fontSize: 12 }} />
              <button type="button" style={pill} disabled={busy === p.id || !(drafts[p.id] || '').trim()} onClick={() => save(p.id, drafts[p.id].trim())}>
                {busy === p.id ? t('translate.review.services.checking') : t('translate.review.services.save')}
              </button>
              <a href={p.keyUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12 }}>{t('translate.review.services.getKey')}</a>
            </>
          )}
          {errors[p.id] && <span role="alert" style={{ fontSize: 11, color: 'var(--danger, #ef4444)', flexBasis: '100%' }}>{errors[p.id]}</span>}
        </div>
      ))}
    </div>
  )
}

export default function TranslationReview({ deck, deckId, lang, onChange, onJump, onClose, services = null }) {
  const { t, locale } = useI18n()
  const source = cleanLang(deck.lang)
  const name = code => languageName(code, locale)
  const [status, setStatus] = useState('all')
  const [slide, setSlide] = useState('all')
  const [notice, setNotice] = useState(null)
  const [pasting, setPasting] = useState(false)
  const [pasteText, setPasteText] = useState('')
  const [copyFallback, setCopyFallback] = useState('')
  const [availability, setAvailability] = useState(hasBrowserTranslator() ? 'checking' : 'none')
  const [progress, setProgress] = useState(null)
  const stopRef = useRef(false)
  // Translation services: which have keys, and whether an AI app is connected
  const [keys, setKeys] = useState({ deepl: false, google: false })
  const [aiConnected, setAiConnected] = useState(false)
  const [showKeys, setShowKeys] = useState(false)

  useEffect(() => {
    if (!services) return
    let gone = false
    services.getConfig?.().then(k => { if (!gone && k) setKeys({ deepl: !!k.deepl, google: !!k.google }) }).catch(() => {})
    if (ASK_CLAUDE_ENABLED) services.aiConnected?.().then(on => { if (!gone) setAiConnected(!!on) }).catch(() => {})
    return () => { gone = true }
  }, [services])

  useEffect(() => {
    if (!hasBrowserTranslator()) return
    let gone = false
    translatorAvailability(source, lang).then(a => { if (!gone) setAvailability(a) })
    return () => { gone = true }
  }, [source, lang])

  const segs = useMemo(() => translationSegments(deck, lang), [deck, lang])
  const counts = useMemo(() => translationStatus(deck, lang), [deck, lang])
  const idOf = useMemo(() => segmentIdOf(deck), [deck])
  const slideIndex = useMemo(() => new Map((deck.slides || []).map((s, i) => [String(s?.id), i])), [deck])
  const rows = segs.filter(seg => (status === 'all' || seg.status === status) && (slide === 'all' || (seg.scope !== 'deck' && String(slideIndex.get(String(seg.slideId))) === slide)))
  const slidesWithText = [...new Set(segs.filter(s => s.scope !== 'deck').map(s => slideIndex.get(String(s.slideId))))].filter(i => i !== undefined).sort((a, b) => a - b)

  const write = (seg, text) => {
    const { value, error } = checkTranslation(deck, seg, text)
    if (error) return error
    onChange(prev => setTranslation(prev, segmentRef(seg), lang, value))
    return null
  }
  const confirm = seg => onChange(prev => confirmTranslation(prev, segmentRef(seg), lang))
  const confirmAllDrafts = () => onChange(prev => translationSegments(prev, lang).filter(s => s.status === 'draft').reduce((d, s) => confirmTranslation(d, segmentRef(s), lang), prev))

  // ── The browser's translator ──
  // Missing and out of date: an out-of-date translation is replaced by a new draft
  const toTranslate = segs.filter(s => s.status === 'missing' || s.status === 'stale')
  const translateInBrowser = async () => {
    if (!toTranslate.length) { setNotice({ text: t('translate.review.browser.nothing') }); return }
    stopRef.current = false
    setNotice(null)
    setProgress({ downloading: availability !== 'available' ? 0 : null, done: 0, total: toTranslate.filter(s => s.kind !== 'dsl').length })
    try {
      const translator = await createTranslator(source, lang, loaded => setProgress(p => ({ ...p, downloading: loaded < 1 ? loaded : null })))
      setProgress(p => ({ ...p, downloading: null }))
      const { results, skipped, failed } = await translateSegments(toTranslate, translator, {
        onEach: (done, total) => setProgress(p => ({ ...p, done, total })),
        shouldStop: () => stopRef.current,
      })
      translator.destroy?.()
      report({ results, skipped, failed })
      setAvailability('available')
    } catch (err) {
      setNotice({ text: err?.message || String(err), error: true })
    } finally {
      setProgress(null)
    }
  }

  // What a machine translation wrote, said in the notice
  const report = ({ results, skipped, failed, error }) => {
    let applied = { written: 0, refused: [] }
    if (results.length) {
      onChange(prev => {
        applied = applyDrafts(prev, lang, results)
        return applied.deck
      })
    }
    const lines = [t('translate.review.browser.done', { written: applied.written })]
    if (skipped) lines.push(t('translate.review.browser.skippedDsl', { count: skipped }))
    const problems = [...failed, ...applied.refused]
    if (problems.length) lines.push(t('translate.review.browser.failed', { count: problems.length }))
    if (error) lines.push(t('translate.review.services.stopped', { reason: error }))
    setNotice({ text: lines.join(' '), error: !!error, refused: problems.filter(p => !error || p.reason !== error).map(p => ({ id: idOf(p.seg), reason: p.reason })) })
  }

  // ── DeepL and Google, under the person's own key ──
  const translateWithService = async provider => {
    if (!toTranslate.length) { setNotice({ text: t('translate.review.browser.nothing') }); return }
    stopRef.current = false
    setNotice(null)
    setProgress({ downloading: null, done: 0, total: toTranslate.filter(s => s.kind !== 'dsl').length })
    try {
      report(await translateSegmentsWithService(toTranslate, texts => services.translate({ provider, source, target: lang, texts }), {
        onEach: (done, total) => setProgress(p => ({ ...p, done, total })),
        shouldStop: () => stopRef.current,
      }))
    } catch (err) {
      setNotice({ text: err?.message || String(err), error: true })
    } finally {
      setProgress(null)
    }
  }

  // ── Claude, through the person's connected AI app ──
  const askClaude = () => {
    const prompt = t('translate.review.claude.prompt', { title: deck.title || deckId, id: deckId, source: name(source), lang: name(lang), code: lang })
    window.open(askClaudeUrl(prompt), '_blank', 'noopener')
    setNotice({ text: t('translate.review.claude.opened') })
  }

  // ── An AI chat ──
  const copyPack = async () => {
    const todo = segs.filter(s => s.status === 'missing' || s.status === 'stale')
    const list = todo.length ? todo : segs
    const text = translationPack(deck, list, { code: source, name: name(source) }, { code: lang, name: name(lang) })
    try {
      await navigator.clipboard.writeText(text)
      setCopyFallback('')
      setNotice({ text: t('translate.review.ai.copied', { count: list.length }) })
    } catch {
      setCopyFallback(text)
      setNotice({ text: t('translate.review.ai.copyFailed'), error: true })
    }
  }
  const applyPaste = () => {
    const matched = matchPastedTranslations(deck, lang, pasteText)
    let applied = { written: 0, refused: [] }
    if (matched.results.length) {
      onChange(prev => {
        applied = applyDrafts(prev, lang, matched.results)
        return applied.deck
      })
    }
    const refused = [...matched.refused, ...applied.refused.map(r => ({ id: r.id, reason: r.reason }))]
    setNotice({ text: t('translate.review.ai.result', { written: applied.written }), refused })
    if (applied.written) { setPasting(false); setPasteText('') }
  }

  const where = seg => (seg.scope === 'deck' ? t('translate.review.deck') : String((slideIndex.get(String(seg.slideId)) ?? -1) + 1))
  const what = seg => {
    if (seg.scope === 'deck') return seg.pathKey === 'title' ? t('translate.review.deckTitle') : t('translate.review.deckSections')
    if (seg.scope === 'slide') return seg.pathKey === 'notes' ? t('translate.review.notes') : seg.pathKey === 'section' ? t('translate.review.section') : t('translate.review.outlineNotes')
    return elementTypeName(t, segmentElement(deck, seg)?.type)
  }
  const shown = seg => (seg.kind === 'html' ? htmlText(seg.source) : seg.source)

  return (
    <aside className="translation-review" role="dialog" aria-labelledby="translation-review-title"
      style={{ position: 'fixed', top: 48, right: 0, bottom: 0, width: 'min(720px, 60vw)', zIndex: 900, display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary, var(--bg-card))', borderLeft: '1px solid var(--border)', boxShadow: '-8px 0 24px rgba(0,0,0,0.25)' }}>
      {/* A text box's headings and lists edited at the table's size */}
      <style>{'.translation-edit h1,.translation-edit h2,.translation-edit h3,.translation-edit h4,.translation-edit h5,.translation-edit h6{font-size:1em;font-weight:600;margin:0}.translation-edit p{margin:0}.translation-edit ul,.translation-edit ol{margin:0;padding-left:18px}.translation-edit:empty::before{content:attr(data-placeholder);color:var(--text-muted)}.translation-edit [data-pp-chip]{background:rgba(99,102,241,0.15);border-radius:3px;padding:0 2px}'}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderBottom: '1px solid var(--border)' }}>
        <Languages size={16} aria-hidden />
        <h2 id="translation-review-title" style={{ margin: 0, fontSize: 15, flex: 1 }}>{t('translate.review.title', { lang: name(lang) })}</h2>
        <a href={TRANSLATION_DOCS} target="_blank" rel="noopener noreferrer" className="translation-howto" title={t('translate.review.howToTitle')}
          style={{ ...pill, textDecoration: 'none' }}><HelpCircle size={12} aria-hidden /> {t('translate.review.howTo')}</a>
        <span style={muted}>{t('translate.languages.counts', { current: counts.current, draft: counts.draft, stale: counts.stale, missing: counts.missing })}</span>
        <button type="button" className="btn btn-ghost" onClick={onClose} style={{ padding: 4 }} aria-label={t('translate.review.close')}><X size={16} /></button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, padding: '8px 14px', borderBottom: '1px solid var(--border)' }}>
        {ASK_CLAUDE_ENABLED && aiConnected && deckId && (
          <button type="button" style={pill} onClick={askClaude} title={t('translate.review.claude.title')}>
            <Sparkles size={12} aria-hidden /> {t('translate.review.claude.button')}
          </button>
        )}
        {PROVIDERS.filter(p => keys[p.id]).map(p => (
          <button key={p.id} type="button" style={pill} disabled={!!progress} onClick={() => translateWithService(p.id)} title={t('translate.review.services.title', { name: p.name })}>
            <Languages size={12} aria-hidden /> {t('translate.review.services.button', { name: p.name })}
          </button>
        ))}
        {availability !== 'none' && availability !== 'unavailable' && (
          <button type="button" style={pill} disabled={!!progress || availability === 'checking'} onClick={translateInBrowser} title={t('translate.review.browser.title')}>
            <Languages size={12} aria-hidden /> {t('translate.review.browser.button')}
          </button>
        )}
        <button type="button" style={pill} onClick={copyPack} title={t('translate.review.ai.copyTitle')}><Copy size={12} aria-hidden /> {t('translate.review.ai.copy')}</button>
        <button type="button" style={pill} aria-expanded={pasting} onClick={() => setPasting(v => !v)}><ClipboardPaste size={12} aria-hidden /> {t('translate.review.ai.paste')}</button>
        {services && (
          <button type="button" style={pill} aria-expanded={showKeys} onClick={() => setShowKeys(v => !v)} title={t('translate.review.services.keysTitle')}>
            <KeyRound size={12} aria-hidden /> {t('translate.review.services.keys')}
          </button>
        )}
        {counts.draft > 0 && (
          <button type="button" style={{ ...pill, marginLeft: 'auto', background: 'var(--accent)', color: '#fff', border: 'none' }} onClick={confirmAllDrafts}>
            <Check size={12} aria-hidden /> {t('translate.review.confirmAll', { count: counts.draft })}
          </button>
        )}
      </div>
      {showKeys && services && <ServiceKeys services={services} keys={keys} t={t} onSaved={k => setKeys({ deepl: !!k?.deepl, google: !!k?.google })} />}
      {(availability === 'none' || availability === 'unavailable') && (
        <div className="translator-note" style={{ ...muted, padding: '6px 14px 0' }}>
          {availability === 'none' ? t('translate.review.browser.unavailable') : t('translate.review.browser.unsupported', { source: name(source), lang: name(lang) })}
        </div>
      )}
      {progress && (
        <div role="status" style={{ ...muted, padding: '6px 14px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>{progress.downloading !== null && progress.downloading !== undefined
            ? t('translate.review.browser.downloading', { lang: name(lang), percent: Math.round(progress.downloading * 100) })
            : t('translate.review.browser.working', { done: progress.done, total: progress.total })}</span>
          <button type="button" style={pill} onClick={() => { stopRef.current = true }}>{t('translate.review.browser.stop')}</button>
        </div>
      )}
      {pasting && (
        <div style={{ padding: '8px 14px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="translation-paste" style={muted}>{t('translate.review.ai.pasteHelp')}</label>
          <textarea id="translation-paste" className="prop-input" rows={6} value={pasteText} onChange={e => setPasteText(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', fontFamily: 'ui-monospace, monospace', fontSize: 12 }} />
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" style={{ ...pill, background: 'var(--accent)', color: '#fff', border: 'none' }} disabled={!pasteText.trim()} onClick={applyPaste}>{t('translate.review.ai.apply')}</button>
            <button type="button" style={pill} onClick={() => { setPasting(false); setPasteText('') }}>{t('translate.review.ai.cancel')}</button>
          </div>
        </div>
      )}
      {copyFallback && (
        <textarea readOnly aria-label={t('translate.review.ai.copy')} value={copyFallback} rows={5} onFocus={e => e.target.select()}
          style={{ margin: '6px 14px 0', fontFamily: 'ui-monospace, monospace', fontSize: 11 }} />
      )}
      {notice && (
        <div role="status" className="translation-notice" style={{ margin: '8px 14px 0', padding: '6px 10px', borderRadius: 6, fontSize: 12, background: notice.error ? 'rgba(239,68,68,0.12)' : 'rgba(99,102,241,0.12)', color: 'var(--text-primary)' }}>
          <div>{notice.text}</div>
          {notice.refused?.length > 0 && (
            <>
              <div style={{ marginTop: 4 }}>{t('translate.review.ai.refused', { count: notice.refused.length })}</div>
              <ul className="translation-refused" style={{ margin: '2px 0 0', paddingLeft: 18 }}>
                {notice.refused.slice(0, 40).map((r, i) => <li key={i}><code>{r.id}</code>: {r.reason}</li>)}
              </ul>
            </>
          )}
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', padding: '8px 14px' }}>
        <label style={{ ...muted, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          {t('translate.review.filterStatus')}
          <select className="prop-input" aria-label={t('translate.review.filterStatus')} value={status} onChange={e => setStatus(e.target.value)} style={{ padding: '3px 6px' }}>
            <option value="all">{t('translate.review.all')}</option>
            {STATUSES.map(s => <option key={s} value={s}>{t(`translate.review.status.${s}`)} ({counts[s]})</option>)}
          </select>
        </label>
        <label style={{ ...muted, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          {t('translate.review.filterSlide')}
          <select className="prop-input" aria-label={t('translate.review.filterSlide')} value={slide} onChange={e => setSlide(e.target.value)} style={{ padding: '3px 6px' }}>
            <option value="all">{t('translate.review.allSlides')}</option>
            {slidesWithText.map(i => <option key={i} value={String(i)}>{i + 1}</option>)}
          </select>
        </label>
        <span style={{ ...muted, marginLeft: 'auto' }}>{t('translate.review.count', { shown: rows.length, total: segs.length })}</span>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '0 14px 14px' }}>
        {rows.length === 0 ? <div style={{ ...muted, padding: 20, textAlign: 'center' }}>{t('translate.review.empty')}</div> : (
          <table className="translation-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ textAlign: 'left', color: 'var(--text-muted)', fontSize: 11 }}>
                <th style={{ padding: '4px 6px', width: 40 }}>{t('translate.review.colSlide')}</th>
                <th style={{ padding: '4px 6px', width: 90 }}>{t('translate.review.colType')}</th>
                <th style={{ padding: '4px 6px' }}>{t('translate.review.colSource', { lang: name(source) || '' })}</th>
                <th style={{ padding: '4px 6px' }}>{name(lang)}</th>
                <th style={{ padding: '4px 6px', width: 90 }}>{t('translate.review.colStatus')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(seg => {
                const id = idOf(seg)
                const go = () => { if (seg.scope !== 'deck') onJump?.(seg.slideId, seg.elementId) }
                return (
                  <tr key={id} data-segment={id} data-status={seg.status} onClick={e => { if (!e.target.closest('textarea, [contenteditable="true"], button')) go() }}
                    style={{ borderTop: '1px solid var(--border)', verticalAlign: 'top', cursor: seg.scope !== 'deck' ? 'pointer' : undefined }}>
                    <td style={{ padding: '6px' }}>
                      {seg.scope !== 'deck'
                        ? <button type="button" className="btn-ghost" title={t('translate.review.go')} aria-label={t('translate.review.goTo', { n: where(seg) })} onClick={go} style={{ padding: '0 4px', fontSize: 12, background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}>{where(seg)}</button>
                        : <span style={muted}>{where(seg)}</span>}
                    </td>
                    <td style={{ padding: '6px', ...muted }}>{what(seg)}</td>
                    <td className="translation-source" lang={source || undefined} style={{ padding: '6px', whiteSpace: 'pre-wrap', color: 'var(--text-secondary)', fontFamily: seg.kind === 'dsl' ? 'ui-monospace, monospace' : undefined, fontSize: seg.kind === 'dsl' ? 12 : 13 }}>{shown(seg)}</td>
                    <td lang={lang} style={{ padding: '6px', minWidth: 180 }}>
                      <TranslationCell seg={seg} label={t('translate.review.editLabel', { lang: name(lang), what: what(seg) })} onCommit={text => write(seg, text)} />
                    </td>
                    <td style={{ padding: '6px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: STATUS_COLORS[seg.status] }}>
                        <span aria-hidden style={{ width: 7, height: 7, borderRadius: '50%', background: STATUS_COLORS[seg.status] }} />
                        {t(`translate.review.status.${seg.status}`)}
                      </span>
                      {(seg.status === 'draft' || seg.status === 'stale') && (
                        <button type="button" style={{ ...pill, marginTop: 4, padding: '1px 8px', fontSize: 11 }} onClick={() => confirm(seg)}>{t('translate.review.confirm')}</button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </aside>
  )
}
