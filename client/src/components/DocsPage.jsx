// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { useState, useEffect, useCallback, useRef } from 'react'
import { ChevronRight, Search, X } from 'lucide-react'
import { useI18n } from '../i18n'

// A heading's id, made as VitePress makes it, so #docs/<page>/<id> here and
// <page>.html#<id> on the docs site go to the same heading: its text without
// Markdown, accents and punctuation, in lowercase words joined by dashes, and
// a leading digit after an underscore ("3D Models" is _3d-models)
export function docsSlug(text) {
  return String(text)
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*`]/g, '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u0000-\u001f]/g, '')
    .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'\u201c\u201d\u2018\u2019<>,.?/]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(\d)/, '_$1')
    .toLowerCase()
}

// A link to another docs page, as the docs write them for VitePress
// (./ai-access.md, /tutorials/graphs, ../guide/installation.md#docker), or to
// a heading on this one (#docker), to that page here, at
// #docs/<section>/<page>[/<heading>]; `page` is the one linking
// (tutorials/graphs, or just its section). Anything else, null
const DOCS_SECTIONS = ['guide', 'features', 'tutorials']
export function docsHref(href, page) {
  const [section, name] = String(page || '').split('/')
  const own = href.match(/^#([\w-]+)$/)
  if (own) return name ? `#docs/${section}/${name}/${own[1]}` : null
  const m = href.match(/^(\.\/|\.\.\/|\/)(?:([a-z]+)\/)?([a-z0-9_-]+)(?:\.md)?(?:#([\w-]*))?$/i)
  if (!m) return null
  const [, start, named, to, heading] = m
  const where = named || (start === './' ? section : null)
  return DOCS_SECTIONS.includes(where) ? `#docs/${where}/${to}${heading ? `/${heading}` : ''}` : null
}

// #docs/<section>/<page>/<heading> as { page, heading }
export function docsTarget(path) {
  const [section, page, heading] = String(path || '').split('/')
  return { page: section && page ? `${section}/${page}` : null, heading: heading || null }
}

function renderMarkdown(md, page) {
  // extract code blocks first to protect their content
  const codeBlocks = []
  let html = md.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length
    codeBlocks.push(`<pre><code class="language-${lang || 'text'}">${code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>`)
    return `\n%%CODEBLOCK_${idx}%%\n`
  })

  // and inline code, in runs of one or more backticks (`` `x` `` is `x` in
  // code), so nothing in it is read as Markdown or HTML, nor a | in it as a
  // table's column
  const inlineCode = []
  const inlineText = []
  html = html.replace(/(?<!`)(`+)(?!`)(.+?)(?<!`)\1(?!`)/g, (_, ticks, code) => {
    const text = /^ .* $/.test(code) && code.trim() ? code.slice(1, -1) : code
    inlineText.push(`\`${text}\``)
    inlineCode.push(`<code>${text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code>`)
    return `%%INLINECODE_${inlineCode.length - 1}%%`
  })

  // extract raw HTML blocks (divs, iframes, etc.)
  const htmlBlocks = []
  html = html.replace(/^(<(?:div|iframe|details|summary)[^>]*>[\s\S]*?<\/(?:div|iframe|details|summary)>)/gm, (block) => {
    const idx = htmlBlocks.length
    htmlBlocks.push(block)
    return `\n%%HTMLBLOCK_${idx}%%\n`
  })

  // VitePress ::: containers (tip, warning, info, danger)
  html = html.replace(/::: (\w+)\n([\s\S]*?):::/g, (_, type, content) => {
    const label = type.charAt(0).toUpperCase() + type.slice(1)
    return `<div class="docs-callout docs-callout-${type}"><strong>${label}</strong><br/>${content.trim()}</div>`
  })

  // tables
  html = html.replace(/((?:^\|.+\|[ \t]*\n)+)/gm, (tableBlock) => {
    const rows = tableBlock.trim().split('\n').filter(r => r.trim())
    if (rows.length < 2) return tableBlock
    const parseRow = (row) => row.replace(/^\||\|$/g, '').split('|').map(c => c.trim())
    const isSep = (row) => /^\|?[\s:-]+\|/.test(row)
    let headerRow = null
    let bodyRows = []
    if (isSep(rows[1])) {
      headerRow = parseRow(rows[0])
      bodyRows = rows.slice(2).map(parseRow)
    } else {
      bodyRows = rows.filter(r => !isSep(r)).map(parseRow)
    }
    let t = '<table>'
    if (headerRow) {
      t += '<thead><tr>' + headerRow.map(c => `<th>${c}</th>`).join('') + '</tr></thead>'
    }
    t += '<tbody>' + bodyRows.map(cells => '<tr>' + cells.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') + '</tbody>'
    t += '</table>'
    return '\n' + t + '\n'
  })

  // headings, a repeated one's id numbered as VitePress numbers it, each with
  // a link to it (the page's title, to the page)
  const seen = {}
  html = html.replace(/^(#{1,4}) (.+)$/gm, (_, hashes, text) => {
    const level = hashes.length
    const slug = docsSlug(text.replace(/%%INLINECODE_(\d+)%%/g, (__, i) => inlineText[i]))
    const repeat = seen[slug] = (seen[slug] ?? -1) + 1
    const id = repeat ? `${slug}-${repeat}` : slug
    const link = page ? `<a class="docs-anchor" href="#docs/${page}${level > 1 ? `/${id}` : ''}" aria-label="Copy link to this section"></a>` : ''
    return `<h${level} id="${id}">${text}${link}</h${level}>`
  })

  // images
  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" />')

  // inline formatting (bold before italic to avoid conflicts)
  html = html
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, href) => {
      const here = docsHref(href, page)
      return here ? `<a href="${here}">${text}</a>` : `<a href="${href}" target="_blank" rel="noopener">${text}</a>`
    })

  // blockquotes (consecutive lines)
  html = html.replace(/((?:^> .+\n?)+)/gm, (block) => {
    const inner = block.replace(/^> /gm, '').trim()
    return `<blockquote>${inner}</blockquote>`
  })

  // list items
  // (an indented one, under another, as one of the list)
  html = html.replace(/^[ \t]*- (.+)$/gm, '<li>$1</li>')
  html = html.replace(/^[ \t]*\d+\. (.+)$/gm, '<li>$1</li>')
  html = html.replace(/((?:<li>.*<\/li>\n?)+)/g, '<ul>$1</ul>')

  // horizontal rules
  html = html.replace(/^---+$/gm, '<hr/>')

  // paragraphs
  html = html.split('\n\n').map(block => {
    const trimmed = block.trim()
    if (!trimmed) return ''
    if (/^<(h[1-6]|ul|ol|pre|blockquote|li|div|table|hr|img|iframe)/.test(trimmed)) return trimmed
    if (/^%%(?:CODEBLOCK|HTMLBLOCK)_\d+%%$/.test(trimmed)) return trimmed
    if (trimmed.startsWith('<')) return trimmed
    return `<p>${trimmed.replace(/\n/g, '<br/>')}</p>`
  }).join('\n')

  // restore preserved blocks
  codeBlocks.forEach((block, i) => {
    html = html.replace(`%%CODEBLOCK_${i}%%`, block)
  })
  htmlBlocks.forEach((block, i) => {
    html = html.replace(`%%HTMLBLOCK_${i}%%`, block)
  })
  html = html.replace(/%%INLINECODE_(\d+)%%/g, (_, i) => inlineCode[i])

  return html
}

const DOC_LINK = /^[a-z0-9_-]+\/[a-z0-9_-]+$/i

// Where a retired page went (docs/nav.json's redirects), so old links still
// land somewhere: 'features/latex' is 'tutorials/using-latex'
export function docsRedirect(link, redirects = {}) {
  return redirects[link] || link
}

// `text` with the words searched for marked, as React nodes (never HTML)
export function markWords(text, query) {
  const words = String(query || '').toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return [text]
  const pattern = new RegExp(`(${words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
  return String(text).split(pattern).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))
}

// The search box's results, a moment after typing stops
function useDocsSearch(query) {
  const [results, setResults] = useState(null)
  useEffect(() => {
    const q = query.trim()
    if (!q) { setResults(null); return }
    let stale = false
    const timer = setTimeout(() => {
      fetch(`/api/docs/search?q=${encodeURIComponent(q)}`)
        .then(r => (r.ok ? r.json() : { results: [] }))
        .then(data => { if (!stale) setResults(Array.isArray(data.results) ? data.results : []) })
        .catch(() => { if (!stale) setResults([]) })
    }, 150)
    return () => { stale = true; clearTimeout(timer) }
  }, [query])
  return results
}

// ?lang= for a language other than English, which the docs routes take:
// the sidebar's names in it, and a page in it where one is translated
const langQuery = (locale, joiner = '?') => (locale && locale !== 'en' ? `${joiner}lang=${locale}` : '')

export default function DocsPage({ initialPage }) {
  const { locale, t } = useI18n()
  const [sidebar, setSidebar] = useState(null)
  // The page showing is English, though another language was asked for
  const [fallback, setFallback] = useState(false)
  // initialPage may name a heading too (tutorials/media/audio), to scroll to
  const target = docsTarget(initialPage)
  const [activePage, setActivePage] = useState(target.page || 'guide/getting-started')
  const [heading, setHeading] = useState(target.heading)
  const contentRef = useRef(null)
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')
  const results = useDocsSearch(query)

  useEffect(() => {
    fetch(`/api/docs/sidebar${langQuery(locale)}`).then(r => r.json()).then(setSidebar).catch(() => {})
  }, [locale])

  useEffect(() => {
    const { page, heading: h } = docsTarget(initialPage)
    if (page && page !== activePage) setActivePage(page)
    setHeading(h)
  }, [initialPage])

  // Once the page is in, to the heading asked for
  useEffect(() => {
    if (loading || !heading || !contentRef.current) return
    const el = [...contentRef.current.querySelectorAll('[id]')].find(e => e.id === heading)
    el?.scrollIntoView?.({ block: 'start' })
  }, [content, heading, loading])

  const loadPage = useCallback((link) => {
    setActivePage(link)
    setLoading(true)
    // Only docs pages, which the docs route sends as text: a link from the
    // URL like #docs/../presentations would fetch another API route, and
    // its JSON (deck titles and all) would go into the page as HTML
    if (!DOC_LINK.test(link)) { setContent(renderMarkdown(t('docs.notFound'))); setFallback(false); setLoading(false); return }
    fetch(`/api/docs/${link}${langQuery(locale)}`)
      .then(r => {
        const ok = r.ok && (r.headers.get('content-type') || '').startsWith('text/plain')
        setFallback(ok && locale !== 'en' && (r.headers.get('content-language') || 'en') !== locale)
        return ok ? r.text() : t('docs.notFound')
      })
      .then(md => { setContent(renderMarkdown(md, link)); setLoading(false) })
      .catch(() => { setContent(`<p>${t('docs.failed')}</p>`); setLoading(false) })
  }, [locale, t])

  // Once the page list is in, as its redirects may move the page
  useEffect(() => {
    if (!sidebar) return
    const to = docsRedirect(activePage, sidebar.redirects)
    if (to !== activePage) { setActivePage(to); return }
    loadPage(activePage)
  }, [activePage, loadPage, sidebar])

  // The address names the page shown: a bare #docs (the Docs link) is given
  // it in place, so Back never lands on an address that names no page
  useEffect(() => {
    const name = () => {
      if (window.location.hash === '#docs') window.history.replaceState(window.history.state, '', `#docs/${activePage}`)
    }
    name()
    window.addEventListener('hashchange', name)
    return () => window.removeEventListener('hashchange', name)
  }, [activePage])

  // A page chosen here, from its top or at a heading; its address goes in the
  // address bar, to copy, and Back returns to the page before
  const openPage = (link, to = null) => {
    setHeading(to)
    loadPage(link)
    window.location.hash = `#docs/${link}${to ? `/${to}` : ''}`
  }

  // A search result: its page, at its heading
  const openResult = r => {
    openPage(r.link, r.heading ? docsSlug(r.heading) : null)
    contentRef.current?.scrollTo?.(0, 0)
  }

  // A heading's link goes there as links do; its address is copied as well
  const copyLink = e => {
    const link = e.target.closest?.('a.docs-anchor')
    if (!link) return
    navigator.clipboard?.writeText(`${window.location.origin}/${link.getAttribute('href')}`)
      .then(() => {
        link.classList.add('copied')
        setTimeout(() => link.classList.remove('copied'), 1500)
      })
      .catch(() => {})
  }

  if (!sidebar) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>{t('docs.loadingDocs')}</div>

  return (
    <div className="docs-layout">
      <aside className="docs-sidebar">
        <div className="docs-search">
          <Search size={13} aria-hidden="true" />
          <input type="search" value={query} placeholder={t('docs.search')} aria-label={t('docs.search')}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Escape' && query) { e.preventDefault(); e.stopPropagation(); setQuery('') }
              if (e.key === 'Enter' && results?.length) openResult(results[0])
            }} />
          {query && <button type="button" className="docs-search-clear" aria-label={t('docs.clearSearch')} onClick={() => setQuery('')}><X size={12} /></button>}
        </div>
        {query.trim() ? (
          <div className="docs-search-results" role="region" aria-label={t('docs.results')} aria-live="polite">
            {results === null && <p className="docs-search-note">{t('docs.searching')}</p>}
            {results?.length === 0 && <p className="docs-search-note">{t('docs.noMatch', { query: query.trim() })}</p>}
            {results?.map(r => (
              <button key={`${r.link}#${r.heading || ''}`} type="button" className="docs-search-result" onClick={() => openResult(r)}>
                <span className="docs-search-title">{markWords(r.title, query)}{r.heading && <> › {markWords(r.heading, query)}</>}</span>
                <span className="docs-search-snippet">{markWords(r.snippet, query)}</span>
              </button>
            ))}
          </div>
        ) : <>
        {(sidebar.groups || []).map(group => (
          <div key={group.text} className="docs-sidebar-section">
            <div className="docs-sidebar-heading">{group.text}</div>
            {group.items.map(item => (
              <button
                key={item.link}
                className={`docs-sidebar-item ${activePage === item.link ? 'docs-sidebar-active' : ''}`}
                aria-current={activePage === item.link ? 'page' : undefined}
                onClick={() => openPage(item.link)}
              >
                <ChevronRight size={12} className="docs-sidebar-chevron" />
                {item.text}
              </button>
            ))}
          </div>
        ))}
        </>}
      </aside>
      <main className="docs-content" ref={contentRef} onClick={copyLink}>
        {loading
          ? <div style={{ color: 'var(--text-muted)', padding: 40 }}>{t('docs.loading')}</div>
          : <>
            {fallback && <p className="docs-fallback" role="note">{t('docs.untranslated')}</p>}
            <div className="docs-markdown" dangerouslySetInnerHTML={{ __html: content }} />
          </>
        }
      </main>
    </div>
  )
}
