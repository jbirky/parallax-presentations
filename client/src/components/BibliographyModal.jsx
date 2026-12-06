// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { useState, useRef, useEffect, useMemo } from 'react'
import { parseBibtex, parseAuthors, formatAuthorsShort } from '../utils/bibtexParser'
import { splitDuplicates, workFinder, duplicatesInLibrary } from '../utils/bibDuplicates'
import { api } from '../utils/api'
import { useT, Trans } from '../i18n'

// Lowercase, without accents, whether typed (ö) or left as LaTeX (\"o, {\"o})
const foldForSearch = s => String(s ?? '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/\\[`'^"~=.]/g, '').replace(/[{}]/g, '')
  .toLowerCase()

// Whether a library entry has every word of the query somewhere in its key,
// title, authors, year, journal or book title, in any order
export function matchesLibrarySearch(entry, query) {
  const words = foldForSearch(query).split(/\s+/).filter(Boolean)
  const text = foldForSearch([entry.key, entry.title, entry.author, entry.year, entry.journal, entry.booktitle].join(' '))
  return words.every(w => text.includes(w))
}

const B = 'elements.bibliography.'

export default function BibliographyModal({ bibliography = [], citationStyle = 'numbered', citationOrder = 'presentation', citationIndex = null, markerCounts = { stale: 0, unlinked: 0 }, onUpdate, onInsertCitation, onRenumber, onClose }) {
  const t = useT()
  const [tab, setTab] = useState('library') // library | import | zotero | settings
  const [bibtexInput, setBibtexInput] = useState('')
  const [importError, setImportError] = useState(null)
  const [importNote, setImportNote] = useState(null) // what an import skipped, shown on the Library tab
  const [librarySearch, setLibrarySearch] = useState('')
  const fileRef = useRef(null)

  // Zotero state
  const [zoteroUserId, setZoteroUserId] = useState('')
  const [zoteroApiKey, setZoteroApiKey] = useState('')
  const [zoteroConnected, setZoteroConnected] = useState(false)
  const [zoteroSaved, setZoteroSaved] = useState(false)
  const [zoteroItems, setZoteroItems] = useState([])
  const [zoteroSearch, setZoteroSearch] = useState('')
  const [zoteroLoading, setZoteroLoading] = useState(false)
  const [zoteroError, setZoteroError] = useState(null)
  const [zoteroTotal, setZoteroTotal] = useState(0)
  const [zoteroOffset, setZoteroOffset] = useState(0)
  const [zoteroCollections, setZoteroCollections] = useState([])
  const [zoteroCollection, setZoteroCollection] = useState('')

  function handleImportBibtex() {
    try {
      const entries = parseBibtex(bibtexInput)
      if (entries.length === 0) {
        setImportError(t(B + 'noEntries'))
        return
      }
      const { kept, skipped } = splitDuplicates(entries, bibliography)
      if (kept.length === 0) {
        setImportError(t(B + 'allDuplicates', { count: entries.length }))
        return
      }
      onUpdate({ bibliography: [...bibliography, ...kept] })
      setBibtexInput('')
      setImportError(null)
      setImportNote(skipped.length ? { added: kept.length, skipped } : null)
      setTab('library')
    } catch (e) {
      setImportError(t(B + 'parseFailed', { message: e.message }))
    }
  }

  function handleFileUpload(file) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = (e) => {
      setBibtexInput(e.target.result)
    }
    reader.readAsText(file)
  }

  function removeEntry(key) {
    onUpdate({ bibliography: bibliography.filter(e => e.key !== key) })
  }

  function moveEntry(idx, dir) {
    const arr = [...bibliography]
    const target = idx + dir
    if (target < 0 || target >= arr.length) return
    ;[arr[idx], arr[target]] = [arr[target], arr[idx]]
    onUpdate({ bibliography: arr })
  }

  // ── Zotero ──────────────────────────────────────────────

  useEffect(() => {
    api.getZoteroConfig().then(config => {
      if (config.zoteroUserId && config.hasApiKey) {
        setZoteroUserId(config.zoteroUserId)
        setZoteroSaved(true)
        setZoteroConnected(true)
        loadZoteroLibrary()
      }
    }).catch(() => {})
  }, [])

  async function loadZoteroLibrary() {
    setZoteroLoading(true)
    setZoteroError(null)
    try {
      const { data: collections } = await api.zoteroProxy('collections', { limit: 100 })
      setZoteroCollections(collections.map(c => ({ key: c.key, name: c.data.name })))
      await searchZotero('', '', 0)
    } catch (e) {
      setZoteroConnected(false)
      setZoteroSaved(false)
      setZoteroError(t(B + 'zoteroInvalid', { message: e.message }))
    } finally {
      setZoteroLoading(false)
    }
  }

  async function connectZotero() {
    if (!zoteroUserId || !zoteroApiKey) {
      setZoteroError(t(B + 'zoteroNeed'))
      return
    }
    setZoteroLoading(true)
    setZoteroError(null)
    try {
      await api.saveZoteroConfig({ zoteroUserId, apiKey: zoteroApiKey })
      setZoteroApiKey('')
      setZoteroSaved(true)
      setZoteroConnected(true)
      await loadZoteroLibrary()
    } catch (e) {
      setZoteroError(t(B + 'zoteroFailed', { message: e.message }))
    } finally {
      setZoteroLoading(false)
    }
  }

  async function searchZotero(query, collectionKey, offset) {
    setZoteroLoading(true)
    setZoteroError(null)
    try {
      const params = { limit: 25, start: offset, sort: 'dateAdded', direction: 'desc' }
      if (query) { params.q = query; params.qmode = 'titleCreatorYear' }
      const path = collectionKey
        ? `collections/${collectionKey}/items/top`
        : 'items/top'
      const { data, total } = await api.zoteroProxy(path, params)
      setZoteroItems(data)
      setZoteroTotal(total)
      setZoteroOffset(offset)
    } catch (e) {
      setZoteroError(t(B + 'searchFailed', { message: e.message }))
    } finally {
      setZoteroLoading(false)
    }
  }

  function zoteroEntry(item) {
    const d = item.data
    const authors = (d.creators || [])
      .filter(c => c.creatorType === 'author')
      .map(c => c.lastName ? `${c.lastName}, ${c.firstName || ''}` : c.name || '')
      .join(' and ')
    return {
      type: mapZoteroType(d.itemType),
      key: d.citationKey || item.key,
      title: d.title || '',
      author: authors,
      year: d.date ? d.date.match(/\d{4}/)?.[0] || '' : '',
      journal: d.publicationTitle || '',
      volume: d.volume || '',
      pages: d.pages || '',
      doi: d.DOI || '',
      url: d.url || '',
      booktitle: d.proceedingsTitle || d.bookTitle || '',
    }
  }

  function importZoteroItem(item) {
    const entry = zoteroEntry(item)
    if (findWork(entry)) return
    onUpdate({ bibliography: [...bibliography, entry] })
  }

  function importAllZoteroItems() {
    const { kept } = splitDuplicates(zoteroItems.map(zoteroEntry), bibliography)
    if (kept.length > 0) {
      onUpdate({ bibliography: [...bibliography, ...kept] })
    }
  }

  function mapZoteroType(zt) {
    const map = { journalArticle: 'article', conferencePaper: 'inproceedings', book: 'book', bookSection: 'incollection', thesis: 'phdthesis', report: 'techreport', preprint: 'article' }
    return map[zt] || 'misc'
  }

  // The library entry that is the same paper as a given one, whatever its key;
  // and, for each later copy of a paper already in the library, its first's key
  const findWork = useMemo(() => workFinder(bibliography), [bibliography])
  const repeats = useMemo(() => duplicatesInLibrary(bibliography), [bibliography])

  // While searching, the list skips entries that don't match but keeps each
  // one's place in the whole library, which the arrows go by
  const searching = librarySearch.trim() !== ''
  const matchCount = searching ? bibliography.filter(e => matchesLibrarySearch(e, librarySearch)).length : bibliography.length

  // Cited entries and the label each one carries, keyed so the library list can
  // show an entry's index — or that it has none yet.
  const indexed = new Map((citationIndex?.entries || []).map(e => [e.key, citationIndex.labelByKey[e.key]]))

  return (
    // Held at the top, not centered, so the search box stays put as results shrink the list
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: '7.5vh', background: 'rgba(0,0,0,0.5)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 12, width: 640, maxHeight: '85vh', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>

        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>{t(B + 'title')}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {t(B + 'citedCount', { cited: indexed.size, total: bibliography.length })}
            </span>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 18, lineHeight: 1, padding: '2px 6px' }} aria-label={t('common.close')}>&times;</button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
          {['library', 'import', 'zotero', 'settings'].map(id => (
            <button key={id}
              onClick={() => setTab(id)}
              style={{ flex: 1, padding: '8px 0', fontSize: 13, border: 'none', cursor: 'pointer',
                background: tab === id ? 'var(--bg-hover)' : 'transparent',
                color: tab === id ? 'var(--text-primary)' : 'var(--text-muted)',
                borderBottom: tab === id ? '2px solid var(--accent)' : '2px solid transparent',
                fontWeight: tab === id ? 600 : 400,
              }}>
              {t(B + 'tab.' + id)}
            </button>
          ))}
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>

          {/* Library tab */}
          {tab === 'library' && (
            <>
              {importNote && (
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 12, padding: '8px 12px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.35)', borderRadius: 6, fontSize: 11, color: 'var(--text-secondary)' }}>
                  <div style={{ flex: 1 }}>
                    {t(B + 'added', { count: importNote.added })}{' '}
                    {t(B + 'skipped', {
                      count: importNote.skipped.length,
                      list: importNote.skipped.slice(0, 3).map(({ entry, of }) => t(of.key !== entry.key ? B + 'skippedAs' : B + 'skippedItem', { title: entry.title || entry.key, key: of.key })).join(', '),
                      more: importNote.skipped.length > 3 ? t(B + 'andMore', { count: importNote.skipped.length - 3 }) : '',
                    })}
                  </div>
                  <button onClick={() => setImportNote(null)} aria-label={t(B + 'dismiss')}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 14, lineHeight: 1, padding: 0 }}>&times;</button>
                </div>
              )}
              {bibliography.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <input className="prop-input" type="search" value={librarySearch}
                    onChange={e => setLibrarySearch(e.target.value)}
                    onKeyDown={e => {
                      // Esc clears the search and goes no further: the editor
                      // would stop editing the text box that Cite writes into
                      if (e.key === 'Escape' && librarySearch) { setLibrarySearch(''); e.stopPropagation() }
                    }}
                    placeholder={t(B + 'searchPlaceholder')}
                    aria-label={t(B + 'searchLabel')}
                    style={{ flex: 1, padding: '6px 10px', fontSize: 12 }} />
                  {searching && (
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>
                      {t(B + 'matchCount', { count: matchCount, total: bibliography.length })}
                    </span>
                  )}
                </div>
              )}
              {repeats.size > 0 && (
                <div style={{ marginBottom: 12, fontSize: 11, color: 'var(--text-muted)' }}>
                  <span style={{ padding: '1px 6px', borderRadius: 3, background: 'rgba(245,158,11,0.18)', color: 'var(--text-primary)', fontWeight: 600 }}>
                    {t(B + 'duplicates', { count: repeats.size })}
                  </span>{' '}
                  {t(B + 'duplicatesNote')}
                </div>
              )}
              {bibliography.length > 0 && matchCount === 0 && (
                <div style={{ textAlign: 'center', padding: '24px 0', fontSize: 12, color: 'var(--text-muted)' }}>
                  {t(B + 'noMatch', { query: librarySearch.trim() })}
                </div>
              )}
              {bibliography.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                  <p style={{ fontSize: 14, marginBottom: 8 }}>{t(B + 'empty')}</p>
                  <p style={{ fontSize: 12 }}>{t(B + 'emptyHint')}</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {bibliography.map((entry, i) => {
                    if (searching && !matchesLibrarySearch(entry, librarySearch)) return null
                    const authors = parseAuthors(entry.author)
                    return (
                      <div key={entry.key} style={{ display: 'flex', gap: 10, padding: '10px 12px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, minWidth: 34, textAlign: 'center', paddingTop: 2,
                          color: indexed.has(entry.key) ? 'var(--accent)' : 'var(--text-muted)' }}
                          title={indexed.has(entry.key) ? t(B + 'cited') : t(B + 'notCited')}>
                          {indexed.get(entry.key) || '—'}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {entry.title || t(B + 'untitled')}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                            {formatAuthorsShort(authors)}{entry.year ? `, ${entry.year}` : ''}
                            {entry.journal ? ` — ${entry.journal}` : ''}
                          </div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1, fontFamily: 'monospace' }}>
                            @{entry.type}{'{' + entry.key + '}'}
                            {repeats.has(entry.key) && (
                              <span title={t(B + 'duplicateTitle')}
                                style={{ marginLeft: 6, padding: '0 5px', borderRadius: 3, background: 'rgba(245,158,11,0.18)', color: 'var(--text-primary)' }}>
                                {t(B + 'duplicateOf', { key: repeats.get(entry.key) })}
                              </span>
                            )}
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 }}>
                          {onInsertCitation && (
                            <button onClick={() => onInsertCitation(entry)}
                              title={t(B + 'citeTitle')}
                              style={{ background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 4, padding: '3px 8px', fontSize: 10, cursor: 'pointer', fontWeight: 600 }}>
                              {t(B + 'cite')}
                            </button>
                          )}
                          <div style={{ display: 'flex', gap: 2 }}>
                            <button onClick={() => moveEntry(i, -1)} disabled={searching || i === 0}
                              title={searching ? t(B + 'clearToReorder') : undefined}
                              style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: 3, padding: '1px 4px', fontSize: 10, cursor: 'pointer', color: 'var(--text-muted)', opacity: searching || i === 0 ? 0.3 : 1 }}>
                              &uarr;
                            </button>
                            <button onClick={() => moveEntry(i, 1)} disabled={searching || i === bibliography.length - 1}
                              title={searching ? t(B + 'clearToReorder') : undefined}
                              style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: 3, padding: '1px 4px', fontSize: 10, cursor: 'pointer', color: 'var(--text-muted)', opacity: searching || i === bibliography.length - 1 ? 0.3 : 1 }}>
                              &darr;
                            </button>
                            <button onClick={() => removeEntry(entry.key)} aria-label={t(B + 'removeEntry', { key: entry.key })}
                              style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: 3, padding: '1px 4px', fontSize: 10, cursor: 'pointer', color: 'var(--danger)' }}>
                              &times;
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
              {bibliography.length > 0 && (
                <div style={{ marginTop: 12, padding: '8px 12px', background: 'rgba(99,102,241,0.08)', borderRadius: 6, border: '1px solid rgba(99,102,241,0.2)', fontSize: 11, color: 'var(--text-muted)' }}>
                  <Trans k={B + 'footer'} vars={{ order: t(citationOrder === 'alphabetical' ? B + 'orderAlphabetical' : B + 'orderPresentation') }} components={{ b: <strong /> }} />
                </div>
              )}
            </>
          )}

          {/* Settings tab */}
          {tab === 'settings' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>{t(B + 'citationStyle')}</div>
                <select className="prop-input" value={citationStyle}
                  onChange={e => onUpdate({ citationStyle: e.target.value })}
                  style={{ fontSize: 12, padding: '5px 8px', width: '100%' }}>
                  <option value="numbered">{t(B + 'numbered')}</option>
                  <option value="author-year">{t(B + 'authorYear')}</option>
                </select>
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>{t(B + 'indexOrder')}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {[
                    ['presentation', t(B + 'presentation'), t(B + 'presentationHelp')],
                    ['alphabetical', t(B + 'alphabetical'), t(B + 'alphabeticalHelp')],
                  ].map(([value, label, help]) => (
                    <label key={value} style={{ display: 'flex', gap: 8, padding: '8px 10px', borderRadius: 6, cursor: 'pointer',
                      background: citationOrder === value ? 'rgba(99,102,241,0.12)' : 'var(--bg-card)',
                      border: `1px solid ${citationOrder === value ? 'rgba(99,102,241,0.45)' : 'var(--border)'}` }}>
                      <input type="radio" name="citation-order" value={value} checked={citationOrder === value}
                        onChange={() => onUpdate({ citationOrder: value })}
                        style={{ accentColor: 'var(--accent)', marginTop: 2, cursor: 'pointer' }} />
                      <span>
                        <span style={{ fontSize: 12, color: 'var(--text-primary)', fontWeight: 500 }}>{label}</span>
                        <span style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{help}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
                  {t(B + 'index', { cited: indexed.size, total: bibliography.length })}
                </div>
                {indexed.size === 0 ? (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', padding: '8px 10px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 6 }}>
                    {t(B + 'nothingCited')}
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3, maxHeight: 200, overflowY: 'auto' }}>
                    {(citationIndex?.entries || []).map(entry => (
                      <div key={entry.key} style={{ display: 'flex', gap: 8, fontSize: 11, padding: '4px 8px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 5 }}>
                        <span style={{ color: 'var(--accent)', fontWeight: 700, flexShrink: 0 }}>
                          {citationIndex.labelByKey[entry.key]}
                        </span>
                        <span style={{ color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {formatAuthorsShort(parseAuthors(entry.author))}{entry.year ? `, ${entry.year}` : ''} — {entry.title || t(B + 'untitled')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {onRenumber && (markerCounts.stale > 0 || markerCounts.unlinked > 0) && (
                <div style={{ padding: '10px 12px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.35)', borderRadius: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 8 }}>
                    {markerCounts.stale > 0 && <>{t(B + 'stale', { count: markerCounts.stale })} </>}
                    {markerCounts.unlinked > 0 && <>{t(B + 'unlinked', { count: markerCounts.unlinked })} </>}
                    {t(B + 'renumberNote')}
                  </div>
                  <button className="btn btn-secondary" style={{ fontSize: 11, padding: '4px 10px' }}
                    onClick={() => onRenumber({ linkLegacy: markerCounts.unlinked > 0 })}>
                    {markerCounts.unlinked > 0 ? t(B + 'linkRenumber') : t(B + 'renumber')}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Import BibTeX tab */}
          {tab === 'import' && (
            <>
              <div style={{ marginBottom: 12 }}>
                <button onClick={() => fileRef.current?.click()}
                  className="btn btn-secondary" style={{ fontSize: 12 }}>
                  {t(B + 'uploadBib')}
                </button>
                <input ref={fileRef} type="file" accept=".bib,.bibtex" style={{ display: 'none' }}
                  onChange={e => handleFileUpload(e.target.files[0])} />
              </div>
              <textarea
                value={bibtexInput}
                onChange={e => setBibtexInput(e.target.value)}
                placeholder={t(B + 'pastePlaceholder') + '\n\n@article{key,\n  author = {Last, First},\n  title = {Title},\n  journal = {Journal},\n  year = {2024},\n}'}
                spellCheck={false}
                style={{
                  width: '100%', minHeight: 200, background: '#0d0d1a', color: '#e2e8f0',
                  fontFamily: "'Fira Code','JetBrains Mono',monospace", fontSize: 11,
                  padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 6,
                  outline: 'none', resize: 'vertical', lineHeight: 1.5,
                  boxSizing: 'border-box',
                }}
              />
              {importError && (
                <div style={{ marginTop: 8, fontSize: 12, color: 'var(--danger)' }}>{importError}</div>
              )}
              <button onClick={handleImportBibtex}
                disabled={!bibtexInput.trim()}
                className="btn btn-primary" style={{ marginTop: 12, width: '100%', justifyContent: 'center' }}>
                {t(B + 'importEntries')}
              </button>
            </>
          )}

          {/* Zotero tab */}
          {tab === 'zotero' && (
            <>
              {!zoteroConnected ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    <Trans k={B + 'zoteroIntro'} components={{ link: <a href="https://www.zotero.org/settings/keys" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontWeight: 500 }} /> }} />
                  </div>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{t(B + 'userId')} <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{t(B + 'userIdHint')}</span></div>
                    <input className="prop-input" type="text" value={zoteroUserId}
                      onChange={e => setZoteroUserId(e.target.value.replace(/\D/g, ''))}
                      placeholder={t(B + 'userIdPlaceholder')}
                      style={{ width: '100%', padding: '8px 12px', fontSize: 13, boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{t(B + 'apiKey')}</div>
                    <input className="prop-input" type="password" value={zoteroApiKey}
                      onChange={e => setZoteroApiKey(e.target.value)}
                      placeholder={t(B + 'apiKeyPlaceholder')}
                      style={{ width: '100%', padding: '8px 12px', fontSize: 13, boxSizing: 'border-box' }} />
                  </div>
                  {zoteroError && (
                    <div style={{ fontSize: 12, color: 'var(--danger)' }}>{zoteroError}</div>
                  )}
                  <button onClick={connectZotero} disabled={zoteroLoading}
                    className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                    {zoteroLoading ? t(B + 'connecting') : t(B + 'connect')}
                  </button>
                </div>
              ) : (
                <div>
                  {/* Search and filter */}
                  <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                    <input className="prop-input" type="text" value={zoteroSearch}
                      onChange={e => setZoteroSearch(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') searchZotero(zoteroSearch, zoteroCollection, 0) }}
                      placeholder={t(B + 'zoteroSearchPlaceholder')}
                      style={{ flex: 1, padding: '6px 10px', fontSize: 12 }} />
                    <select className="prop-input" value={zoteroCollection}
                      onChange={e => { setZoteroCollection(e.target.value); searchZotero(zoteroSearch, e.target.value, 0) }}
                      style={{ width: 160, padding: '6px 8px', fontSize: 11 }}>
                      <option value="">{t(B + 'allCollections')}</option>
                      {zoteroCollections.map(c => (
                        <option key={c.key} value={c.key}>{c.name}</option>
                      ))}
                    </select>
                    <button onClick={() => searchZotero(zoteroSearch, zoteroCollection, 0)}
                      className="btn btn-secondary" style={{ fontSize: 11, padding: '4px 10px', flexShrink: 0 }}>
                      {t('common.search')}
                    </button>
                  </div>

                  {zoteroError && (
                    <div style={{ fontSize: 12, color: 'var(--danger)', marginBottom: 8 }}>{zoteroError}</div>
                  )}

                  {zoteroLoading ? (
                    <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: 13 }}>{t(B + 'loading')}</div>
                  ) : (
                    <>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>
                        {t(B + 'itemsFound', { count: zoteroTotal })}
                        {zoteroItems.length > 0 && (
                          <button onClick={importAllZoteroItems}
                            style={{ marginLeft: 8, background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 4, padding: '2px 8px', fontSize: 10, cursor: 'pointer' }}>
                            {t(B + 'importAll')}
                          </button>
                        )}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {zoteroItems.map(item => {
                          const d = item.data
                          const inLibrary = findWork(zoteroEntry(item))
                          const added = !!inLibrary
                          const authorList = (d.creators || []).filter(c => c.creatorType === 'author')
                          const authorStr = authorList.length > 2
                            ? `${authorList[0].lastName} et al.`
                            : authorList.map(a => a.lastName || a.name).join(', ')
                          return (
                            <div key={item.key} style={{ display: 'flex', gap: 10, padding: '8px 10px', background: added ? 'rgba(34,197,94,0.06)' : 'var(--bg-card)', border: `1px solid ${added ? 'rgba(34,197,94,0.3)' : 'var(--border)'}`, borderRadius: 6, alignItems: 'center' }}>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: 12, color: 'var(--text-primary)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {d.title || t(B + 'untitled')}
                                </div>
                                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>
                                  {authorStr}{d.date ? `, ${d.date}` : ''}
                                  {d.publicationTitle ? ` — ${d.publicationTitle}` : ''}
                                </div>
                              </div>
                              <button onClick={() => importZoteroItem(item)}
                                disabled={added}
                                title={added && inLibrary.key !== (d.citationKey || item.key) ? t(B + 'alreadyAs', { key: inLibrary.key }) : undefined}
                                style={{
                                  background: added ? 'var(--success)' : 'var(--accent)',
                                  color: 'white', border: 'none', borderRadius: 4,
                                  padding: '4px 10px', fontSize: 11, cursor: added ? 'default' : 'pointer',
                                  fontWeight: 500, flexShrink: 0, opacity: added ? 0.7 : 1,
                                }}>
                                {!added ? t(B + 'import') : inLibrary.key === (d.citationKey || item.key) ? t(B + 'added2') : t(B + 'inLibrary')}
                              </button>
                            </div>
                          )
                        })}
                      </div>

                      {/* Pagination */}
                      {zoteroTotal > 25 && (
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 12 }}>
                          <button onClick={() => searchZotero(zoteroSearch, zoteroCollection, Math.max(0, zoteroOffset - 25))}
                            disabled={zoteroOffset === 0}
                            className="btn btn-secondary" style={{ fontSize: 11, padding: '4px 12px' }}>
                            {t('common.previous')}
                          </button>
                          <span style={{ fontSize: 11, color: 'var(--text-muted)', alignSelf: 'center' }}>
                            {t(B + 'page', { from: zoteroOffset + 1, to: Math.min(zoteroOffset + 25, zoteroTotal), total: zoteroTotal })}
                          </span>
                          <button onClick={() => searchZotero(zoteroSearch, zoteroCollection, zoteroOffset + 25)}
                            disabled={zoteroOffset + 25 >= zoteroTotal}
                            className="btn btn-secondary" style={{ fontSize: 11, padding: '4px 12px' }}>
                            {t('common.next')}
                          </button>
                        </div>
                      )}

                      {/* Disconnect */}
                      <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                        <button onClick={() => { api.deleteZoteroConfig().catch(() => {}); setZoteroConnected(false); setZoteroSaved(false); setZoteroUserId(''); setZoteroItems([]); setZoteroCollections([]); setZoteroError(null) }}
                          className="btn btn-ghost" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          {t(B + 'disconnect')}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
