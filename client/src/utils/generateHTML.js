// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { shapeSvgString } from './shapeUtils'
import { pointsToPath } from './drawingUtils'
import { buildCitationIndex, resolveCitationsInHtml, CITATION_CSS } from './citationIndex'
import { webLink, pageRange, formatAuthorLine } from './bibtexParser'
import registry from '../plugins/PluginRegistry'
import { buildStaticPluginSrcdoc } from '../plugins/pluginEmbed'
import { libUrl, localizeLibraries } from './libraries'
import { tikzInk } from './latexRenderer'
import { latexTablePage } from './latexTable'
import { modelViewerHtml } from './modelViewer'
import { moleculeViewerHtml } from './moleculeViewer'
import { graphFrameAttrs, graphShared, graphSharedHtml, graphStepMarkers, hasGraphs, GRAPH_DECK_SCRIPT } from './graphPage'
import { deckDataOf, deckDatasetsScript, hasEmbeds, EMBED_DATASETS_SCRIPT } from './deckData'
import { embedPage, htmlEmbedModel, htmlEmbedStepMarkers, EMBED_PROBLEMS_SCRIPT, HTML_EMBED_DECK_SCRIPT } from './embedRuntime'
import { equationConfigAttr, equationStepMarkers, equationSteps, equationDeckScript, equationPrintScript, hasEquations } from './equationTerms'
import { tikzDiagramSvg } from './tikzDiagram'
import { feynmanSvg, feynmanStepMarkers, feynmanSteps, feynmanStepAt, hasFeynman } from './feynmanDiagram'
import { circuitSvg, circuitStepMarkers, circuitSteps, circuitStepAt, hasCircuits } from './circuitDiagram'
import { logicSvg, logicStepMarkers, logicSteps, logicStepAt, hasLogic } from './logicDiagram'
import { freebodySvg, freebodyStepMarkers, freebodySteps, freebodyStepAt, hasFreebody } from './freebodyDiagram'
import { vennSvg, vennStepMarkers, vennSteps, vennStepAt, hasVenn } from './vennDiagram'
import { timingSvg, timingStepMarkers, timingSteps, timingStepAt, hasTiming } from './timingDiagram'
import { ganttSvg, ganttStepMarkers, ganttSteps, ganttStepAt, hasGantt } from './ganttChart'
import { chartSvg, chartStepMarkers, chartSteps, chartStepAt, hasChart } from './chartData'
import { musicSvg, musicStepMarkers, musicSteps, musicStepAt, hasMusic, musicDeckButton, musicDeckScript } from './musicNotation'
import { viewerMarkup, viewerDeckAttrs, viewerStepMarkers, viewerSteps, viewerStepAt, hasViewers, viewerDeckScript } from './imageViewer'
import { opticsSvg, opticsStepMarkers, opticsSteps, opticsStepAt, hasOptics } from './opticsDiagram'
import { neuralNetSvg, neuralNetDeckHtml, neuralNetStepMarkers, neuralNetSteps, neuralNetStepAt, hasNeuralNet, neuralNetDeckScript } from './neuralNet'
import { geometrySvg, geometryDeckHtml, geometryDeckScript, geometryStepMarkers, geometrySteps, geometryStepAt, hasGeometry } from './geometryDiagram'
import { periodicSvg, periodicDeckHtml, periodicStepMarkers, periodicSteps, periodicStepAt, hasPeriodic, periodicDeckScript } from './periodicTable'
import { harmonicsDeckAttrs, harmonicsStepMarkers, harmonicsSteps, harmonicsStepAt, hasHarmonics, harmonicsDeckScript, harmonicsPrintScript } from './harmonicsView'
import { diagramDeckScript } from './diagramCore'
import { svgLabelsScript } from './svgLabels'
import { SCROLL_VIEW_PLUGIN } from './scrollViewFix'
import { text3dHtml, text3dShadowFilter } from './text3d'
import { timelineCardHtml } from './timelineCard'
import { pollId, pollModel, pollMarkup, pollSteps, pollStepNumbers, pollStepMarkers, pollDeckHtml, pollDeckScript, pollBox } from './pollElement'
import { pollTables, presentedPollRows, pollGraphs } from './pollData'
import { viewerWords } from '../i18n/viewer'
import { DEFAULT_DECK_FONT, deckFont } from './deckFont'
import { cleanLang, isRtl, langFontHref, withLangFont } from './deckLang'
import { installAnnotations, relayAnnotations } from './annotationOverlay'
import { ANNOTATION_MESSAGE, backupKey } from './annotations'
import { slidePalette, cssText, themeBackgroundStyle, themeOf, revealTheme, deckTextFont, deckTextStyles, deckTheme, cleanThemeColors, paletteVars } from './themes'
import { SLIDE_CLASS, TEXT_CLASS, FOOTER_CLASS, slideLayoutAttr, placeholderAttr, ownBackgroundAttr, footerSectionState } from './slideHooks'
import { themeCssTag } from './scopeCss'
import { themeCss, deckThemeClass } from './themeCss'
import { isEmptyPlaceholder } from './placeholders'
import { SHRINK_FIT_SCRIPT } from './shrinkFit'
import { clickActionAttrs, slideIdAttr, visibilityTargets, statesCss, shapeSvg, stepMarkers, statesAtStep, stateSteps, withState, hiddenByState, printActionLinks, printSlideLinks, CLICK_ACTION_CSS, CLICK_ACTION_SCRIPT } from './clickActions'
import { getCanvasHeight, getCanvasWidth, scrollAxis, getScreenCount, isPinned, hasScrollingSlides, canvasBackgroundStyle, scrollingSlideBody, printScreenBody, SCROLLING_CSS, SCROLLING_SCRIPT } from './scrollingSlides'
import { latinModernFaces } from './latinModern'
import { bodySizeStyle, textStyleCss } from './textStyles'

// A count's words in the plural form the viewer's language uses for n
// (i18n/viewer.js words carry _lang), else one or other
function pluralWord(words, key, n) {
  let form = n === 1 ? 'one' : 'other'
  try { form = new Intl.PluralRules(words._lang || 'en').select(n) } catch { /* unknown language */ }
  return words[`${key}.${form}`] ?? words[`${key}.other`]
}

// In an embed: the deck's resize, sent when its slide is shown (notifyIframes)
// where the deck can't reach into the embed, as in a sandbox
const EMBED_RESIZE_LISTENER = "window.addEventListener('message',function(e){if(e.source===window.parent&&e.data==='parallax-resize')window.dispatchEvent(new Event('resize'))});"

// Graphs and 3D models draw at the size the deck shows them, not their size
// on the slide: Reveal enlarges slides with a transform they can't see
const EMBED_SCALE_SCRIPT = `
    (function() {
      function send(frame) {
        var s = Reveal.getScale && Reveal.getScale();
        if (!(s > 0)) return;
        try { frame.contentWindow.postMessage({ source: 'parallax-deck', type: 'scale', scale: s }, '*'); } catch (e) {}
      }
      function sendAll() { document.querySelectorAll('iframe[data-deck-scale]').forEach(send); }
      document.querySelectorAll('iframe[data-deck-scale]').forEach(function(frame) {
        frame.addEventListener('load', function() { send(frame); });
      });
      Reveal.on('ready', sendAll);
      Reveal.on('resize', sendAll);
    })();
`

// Clicked into, an HTML embed has the keyboard, and the deck page can't
// reach into it (nor it out: the page is sandboxed). An embed that wants the
// keys that move through the slides to keep working posts them, as a graph
// does: parent.postMessage({ source: 'parallax-embed', type: 'key', key,
// shift }, '*'). Only HTML embeds' frames are heard
const EMBED_KEYS_SCRIPT = `
    (function() {
      window.addEventListener('message', function(e) {
        var d = e.data;
        if (!d || d.source !== 'parallax-embed' || d.type !== 'key') return;
        var fromEmbed = Array.prototype.some.call(document.querySelectorAll('iframe[data-html-embed]'), function(f) { return f.contentWindow === e.source; });
        if (!fromEmbed) return;
        var k = d.key;
        if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !d.shift)) Reveal.next();
        else if (k === 'ArrowLeft' || k === 'PageUp' || (k === ' ' && d.shift)) Reveal.prev();
        else if (k === 'ArrowDown') Reveal.down();
        else if (k === 'ArrowUp') Reveal.up();
      });
    })();
`
const hasHtmlEmbeds = presentation => (presentation.slides || []).some(s => (s.elements || []).some(el => el.type === 'html'))

// withDatasets: the page gets parallax.datasets, which the deck answers.
// steps: how many of the slide's clicks it takes (utils/embedRuntime.js)
function buildHtmlEmbed(userHtml, embedW, embedH, withDatasets = false, steps = 0, lang = '') {
  const initScript = `<script>const EMBED_WIDTH=${embedW},EMBED_HEIGHT=${embedH};(function(){function fit(){document.querySelectorAll('svg').forEach(function(s){if(s._vb)return;var w=parseFloat(s.getAttribute('width')),h=parseFloat(s.getAttribute('height'));if(!s.getAttribute('viewBox')){if(!(w>0&&h>0))return;s.setAttribute('viewBox','0 0 '+w+' '+h);}s.setAttribute('width','100%');s.setAttribute('height','100%');s._vb=1;});}window.addEventListener('load',fit);setTimeout(fit,100);setTimeout(fit,400);new MutationObserver(fit).observe(document.documentElement,{childList:true,subtree:true});})();${EMBED_RESIZE_LISTENER}<\/script>`
  const resetStyle = `<style>html,body{margin:0;padding:0;overflow:hidden;width:100%;height:100%;box-sizing:border-box;}canvas{display:block;}svg{display:block;}<\/style>`
  return embedPage(userHtml, initScript + resetStyle + (withDatasets ? EMBED_DATASETS_SCRIPT : ''), { steps, inDeck: true, lang })
}

// Uploads' URLs made absolute in the browser, where decks open in windows of
// their own (blob: and srcdoc pages) that /uploads/… wouldn't resolve in.
// Pages the server builds (server/services/deck-html.js) keep them as they
// are: they're served from this site, and exports' links are relative.
function absoluteSrc(src) {
  if (!src) return src
  const origin = typeof window === 'undefined' ? '' : window.location?.origin
  if (!origin || /^(https?:|data:|blob:)/.test(src)) return src
  return `${origin}${src.startsWith('/') ? '' : '/'}${src}`
}

// A deck's values in its page: none can end the attribute, rule or <style>
// it's written into. Decks are presented in sandboxes and run their author's
// code anyway (HTML embeds), so this keeps pages whole rather than safe.
function sanitizeAttr(val) {
  if (val == null) return ''
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

// No javascript: or vbscript: links, and data: ones only for pictures, video
// and sound
function sanitizeUrl(url) {
  if (!url || typeof url !== 'string') return ''
  const trimmed = url.trim()
  if (/^(javascript|vbscript):/i.test(trimmed)) return ''
  if (/^data:/i.test(trimmed) && !/^data:(image|video|audio)\//i.test(trimmed)) return ''
  return sanitizeAttr(trimmed)
}

// What can carry a citation: a caption under it, or a number on it that the
// slide's side references list
const CITABLE_TYPES = ['image', 'molecule']

function citationParts(el, sideCitations) {
  const hasCite = el.citationText || el.citationLink
  const citeCaption = !!hasCite && (el.citationMode || 'caption') === 'caption'
  let capHtml = ''
  if (citeCaption) {
    const align = cssValue(el.citationAlign) || 'left'
    const ct = (el.citationText || el.citationLink || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    const cc = el.citationColor ? `color:${cssValue(el.citationColor)};` : ''
    capHtml = el.citationLink
      ? `<div class="image-caption" style="text-align:${align};${cc}"><a href="${sanitizeUrl(el.citationLink)}" target="_blank" rel="noopener" style="${cc}">${ct}</a></div>`
      : `<div class="image-caption" style="text-align:${align};${cc}">${ct}</div>`
  }
  const sIdx = hasCite && el.citationMode === 'side' ? sideCitations.findIndex(c => c.id === el.id) : -1
  const sup = sIdx >= 0 ? `<span class="cite-sup">${sIdx + 1}</span>` : ''
  return { citeCaption, capHtml, sup }
}

// In a style attribute or a rule. Parentheses stay, for rgba(…) and gradients.
function cssValue(val) {
  if (val == null) return ''
  return String(val).replace(/[<>"`;{}\\\r\n]/g, '')
}

// A deck's own CSS can't leave its <style>
// The deck's language on a page's <html> (deck.lang, utils/deckLang.js):
// lang="…", or nothing when it isn't set
function htmlLangAttr(presentation) {
  const lang = cleanLang(presentation?.lang)
  return lang ? ` lang="${lang}"` : ''
}

// The Noto font a deck's language needs, as a stylesheet link, or ''
function langFontLink(presentation) {
  const href = langFontHref(presentation?.lang)
  return href ? `\n  <link rel="stylesheet" href="${href}">` : ''
}

// dir="rtl" on text boxes' and shapes' text in a right-to-left language:
// the text runs right to left, the slide and its figures aren't mirrored
const textDirAttr = presentation => (isRtl(presentation?.lang) ? ' dir="rtl"' : '')

// The words under `prefix` ('annotate'), without it: { pen: 'Pen', … }
function wordsUnder(words, prefix) {
  const at = prefix + '.'
  return Object.fromEntries(Object.entries(words).filter(([k]) => k.startsWith(at)).map(([k, v]) => [k.slice(at.length), v]))
}

function sanitizeCustomCSS(css) {
  if (!css || typeof css !== 'string') return ''
  return css
    .replace(/<\/style/gi, '&lt;/style')
    .replace(/<script/gi, '&lt;script')
    .replace(/expression\s*\(/gi, '/* expression blocked */ (')
    .replace(/url\s*\(\s*['"]?\s*javascript:/gi, 'url(/* blocked */')
}

// The custom fonts a deck uses (its owner's, from /api/fonts): Google Fonts'
// stylesheets, and uploaded files' @font-face rules
function customFontLinks(fonts) {
  return fonts.filter(f => f.source === 'google' && f.url)
    .map(f => `\n  <link rel="stylesheet" href="${sanitizeUrl(f.url)}">`).join('')
}
function customFontFaces(fonts) {
  const quoted = s => String(s || '').replace(/['"\\<>{};\r\n]/g, '')
  return fonts.filter(f => f.source === 'upload' && f.url && !/^\s*(javascript|vbscript|data):/i.test(f.url))
    .map(f => `\n    @font-face { font-family: '${quoted(f.familyName)}'; src: url('${quoted(absoluteSrc(f.url)).replace(/[()]/g, '')}'); }`).join('')
}

// Group slides by column for 2D navigation.
// Priority: explicit `column` property > section-based grouping > flat 1D.
function getSlideColumns(slides, presentation = {}) {
  const is2D = slides.some(s => s.column !== undefined)
  if (is2D) {
    const colMap = {}
    slides.forEach(s => {
      const c = s.column ?? 0
      if (!colMap[c]) colMap[c] = []
      colMap[c].push(s)
    })
    const sortedKeys = Object.keys(colMap).map(Number).sort((a, b) => a - b)
    return sortedKeys.map(k => colMap[k])
  }

  if (presentation.sectionNav) {
    const groups = []
    const keyOrder = []
    const keyToGroup = {}
    slides.forEach(s => {
      const key = s.activeSection !== undefined ? String(s.activeSection)
        : (s.section || '')
      if (!key) {
        groups.push([s])
        keyOrder.push(null)
      } else if (keyToGroup[key]) {
        keyToGroup[key].push(s)
      } else {
        const group = [s]
        keyToGroup[key] = group
        groups.push(group)
        keyOrder.push(key)
      }
    })
    return groups
  }

  return slides.map(s => [s])
}

const CUSTOM_TRANSITIONS = ['differential-rotation']

// The page a deck is presented in: in the editor's windows and exports, and,
// as server/services/deck-html.js (scripts/build-deck-html.js), in the
// server's share links, live sessions, exports and GitHub and Zenodo copies.
//
// opts.annotate: { set } adds the Present window's drawing layer, saving into
// that annotation set (see utils/annotationOverlay.js); opts.bridge lets the
// page it's framed in follow and change its slide (DECK_BRIDGE_SCRIPT);
// opts.notes: false leaves speaker notes out, for pages anyone with a link can
// open; opts.customFonts are the fonts the deck may use, as /api/fonts lists
// them; opts.pluginSandbox(el) gives a plugin element's sandbox page (the
// editor's plugin registry otherwise); opts.deckData is the data its slides
// read ({ graphs: { element id: rows by line id }, datasets: { list, data } },
// deckData.js), which the server reads for the decks it builds (the editor's
// store, graphData.js, otherwise); opts.live is a live session's copy of the
// deck, for its polls (pollElement.js): { join: { url, shown, code, qr } }
// for the presenter's, or { viewer: true, joinUrl } for the audience's;
// opts.locale is the viewer's language ('es', 'es-MX'; English by default), for
// the words Parallax puts around the deck (i18n/viewer.js), not the deck's own;
// opts.langMenu, for a translated deck, puts a menu of the languages it reads
// in beside the Fullscreen button (langMenuHtml): { current, items } with
// items as utils/translations.js deckLanguageMenu gives them

// A theme's stylesheet (utils/themeCss.js) as a <style> for a page's head,
// after the page's own styles and before the deck's custom CSS, or ''. A
// theme of Parallax's own also gets its page color, which reveal.js would
// otherwise paint from the theme it's drawn on.
function themeStyleTag(themeId, colors = null) {
  const t = themeOf(themeId)
  const own = cleanThemeColors(colors)
  let page = t.id === themeId && t.reveal ? `:root { --r-background-color: ${t.background}; }\n` : ''
  // The deck's own colors (deck.themeColors) for what reveal.js paints: its
  // page (over a theme's gradient too), and text outside text boxes
  if (own) {
    const d = deckTheme(themeId, own)
    page += `:root { --r-background-color: ${d.background}; --r-main-color: ${d.text}; --r-heading-color: ${d.heading}; --r-link-color: ${d.link}; }\n`
    if (own.background) page += `.reveal-viewport { background: ${d.background}; }\n`
  }
  const css = page + themeCss(themeId)
  return css ? `\n  <style>\n${css.replace(/<\/style/gi, '<\\/style')}\n  </style>` : ''
}

// The references slide's heading and list: the entries the deck cites, in the
// order and with the numbers the citation index gives them. markerColor: the
// numbers' (the theme's link color); light: dark text, for a light page; font:
// the deck's text font
function referencesHtml(citations, markerColor, light = false, font = '', heading = 'References') {
  const ink = alpha => light ? `rgba(0,0,0,${alpha})` : `rgba(255,255,255,${alpha})`
  const items = citations.entries.map(entry => {
    const year = entry.year || ''
    const journal = entry.journal || entry.booktitle || ''
    const vol = entry.volume || ''
    const pages = pageRange(entry.pages)
    const doi = entry.doi || ''
    let line = `<span style="color:${markerColor};font-weight:700;margin-right:6px">[${citations.numberByKey[entry.key]}]</span>`
    // "Ada Ames, Jane Doe and Rick Roe", or et al. (bibtexParser.js)
    line += escapeHtml(formatAuthorLine(entry.author))
    if (year) line += ` (${escapeHtml(year)})`
    line += `. ${escapeHtml(entry.title || '')}.`
    if (journal) line += ` <em>${escapeHtml(journal)}</em>`
    if (vol) line += `, ${escapeHtml(vol)}`
    if (pages) line += `, ${escapeHtml(pages)}`
    if (journal || vol || pages) line += '.'
    if (doi) line += ` <a href="https://doi.org/${escapeHtml(doi)}" target="_blank" rel="noopener" style="color:rgba(99,102,241,0.8);font-size:0.85em">DOI</a>`
    else if (webLink(entry.url)) line += ` <a href="${sanitizeUrl(webLink(entry.url).href)}" target="_blank" rel="noopener" style="color:rgba(99,102,241,0.8);font-size:0.85em">${escapeHtml(webLink(entry.url).site)}</a>`
    return `<div style="margin-bottom:8px;line-height:1.5;font-size:14px;color:${ink(0.85)}">${line}</div>`
  }).join('\n          ')
  return `<h2 style="font-size:28px;margin:0 0 20px;color:${ink(0.95)}">${escapeHtml(heading)}</h2>
        <div style="columns:${citations.entries.length > 8 ? 2 : 1};column-gap:30px${font ? `;font-family:${font}` : ''}">
          ${items}
        </div>`
}

// Whether any text in the deck holds a citation marker, which needs CITATION_CSS
const hasCitationMarkers = presentation => (presentation.slides || [])
  .some(slide => (slide.elements || []).some(el => typeof el.content === 'string' && el.content.includes('data-cite')))

// In every deck's page, before Reveal starts. Reveal writes the current slide
// into the page's address as it goes, and doesn't expect to be refused. A
// browser may refuse in a sandboxed deck (the Present windows, share and live
// pages): the deck would never finish starting, or get past its first slide.

export const ADDRESS_GUARD_SCRIPT = `    ['replaceState', 'pushState'].forEach(function (name) {
      var write = window.history[name];
      window.history[name] = function (state, unused, url) {
        try { write.call(window.history, state, unused, url); } catch (e) { /* the address stays as it was */ }
      };
    });`

// The viewer's language menu, for a deck translated into other languages: a
// small button beside Fullscreen, its own language's name on it, opening the
// list. Each language is named in itself; one nobody has reviewed says it's
// machine translated, in the viewer's words. A language with an href is a link
// to that page (the slide showing kept after #); one without asks the page
// around this one for it (the offline file with every language,
// utils/offlineExport.js). Mouse and touch only, and never focused: keys only
// change slides. '' with fewer than two languages.
function langMenuHtml(menu, words) {
  const items = (Array.isArray(menu?.items) ? menu.items : []).filter(i => i && typeof i.code === 'string')
  if (items.length < 2) return ''
  const current = items.find(i => i.code === menu.current) || items[0]
  const globe = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10z"/></svg>'
  const list = items.map(i => {
    const code = escapeHtml(i.code)
    const href = typeof i.href === 'string' && i.href ? ` href="${escapeHtml(i.href)}"` : ''
    const machine = i.machine ? `<small lang="${escapeHtml(words._lang)}">${escapeHtml(words['language.machine'])}</small>` : ''
    return `<a role="menuitemradio" tabindex="-1" aria-checked="${i.code === current.code}" data-lang="${code}"${href}><span lang="${code}">${escapeHtml(i.name || i.code)}</span>${machine}</a>`
  }).join('')
  return `
  <style>
    #lang-menu { position:fixed; top:16px; right:16px; z-index:9999; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; }
    #lang-btn { display:flex; align-items:center; gap:6px; background:rgba(0,0,0,0.5); color:white; border:1px solid rgba(255,255,255,0.3); border-radius:6px; padding:6px 10px; cursor:pointer; font-size:13px; line-height:1.2; backdrop-filter:blur(4px); transition:background 0.15s; }
    #lang-btn:hover { background:rgba(0,0,0,0.75); }
    #lang-list { position:absolute; right:0; top:calc(100% + 6px); min-width:170px; max-height:70vh; overflow:auto; background:rgba(15,15,25,0.96); border:1px solid rgba(255,255,255,0.15); border-radius:8px; padding:4px; box-shadow:0 8px 24px rgba(0,0,0,0.45); }
    #lang-list[hidden] { display:none; }
    #lang-list a { display:block; padding:7px 10px; border-radius:5px; color:#fff; text-decoration:none; font-size:13px; line-height:1.3; cursor:pointer; white-space:nowrap; }
    #lang-list a:hover { background:rgba(99,102,241,0.35); }
    #lang-list a[aria-checked="true"] { background:rgba(99,102,241,0.6); }
    #lang-list small { display:block; font-size:11px; color:rgba(255,255,255,0.6); }
    :fullscreen #lang-menu, :-webkit-full-screen #lang-menu { display:none; }
  </style>
  <div id="lang-menu"><button id="lang-btn" type="button" tabindex="-1" aria-haspopup="menu" aria-expanded="false" title="${escapeHtml(words['language.choose'])}" aria-label="${escapeHtml(words['language.choose'])}">${globe}<span lang="${escapeHtml(current.code)}">${escapeHtml(current.name || current.code)}</span></button><div id="lang-list" role="menu" hidden>${list}</div></div>
  <script>${LANG_MENU_SCRIPT}</script>`
}

// The menu's script (langMenuHtml). Written without backslashes: it's a
// template literal that becomes the page's own code.
const LANG_MENU_SCRIPT = `
    (function () {
      var menu = document.getElementById('lang-menu');
      var btn = document.getElementById('lang-btn');
      var list = document.getElementById('lang-list');
      var fs = document.getElementById('fs-btn');
      // Beside the Fullscreen button, whatever its width in this language
      function place() { menu.style.right = (fs && fs.offsetWidth ? fs.offsetWidth + 24 : 16) + 'px'; }
      place();
      window.addEventListener('resize', place);
      function open(on) { list.hidden = !on; btn.setAttribute('aria-expanded', on ? 'true' : 'false'); }
      // Never focused, so Space and Enter stay the deck's
      [btn, list].forEach(function (node) { node.addEventListener('mousedown', function (e) { e.preventDefault(); }); });
      btn.addEventListener('click', function (e) { e.stopPropagation(); open(list.hidden); btn.blur(); });
      document.addEventListener('click', function (e) { if (!menu.contains(e.target)) open(false); });
      // The slide showing, as reveal.js writes it after #
      function at() {
        var i = window.Reveal && Reveal.getIndices ? Reveal.getIndices() : null;
        return i ? { h: i.h || 0, v: i.v || 0, hash: '#/' + (i.h || 0) + (i.v ? '/' + i.v : '') } : { h: 0, v: 0, hash: '' };
      }
      list.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a[data-lang]') : null;
        if (!a) return;
        e.preventDefault();
        open(false);
        if (a.getAttribute('aria-checked') === 'true') return;
        var href = a.getAttribute('href');
        var where = at();
        if (href) window.location.href = href + (href.indexOf('#') < 0 ? where.hash : '');
        else if (window.parent !== window) window.parent.postMessage({ type: 'parallax-lang', lang: a.getAttribute('data-lang'), h: where.h, v: where.v }, '*');
      });
    })();`

export function generateRevealHTML(presentation, opts = {}) {
  // The words around the deck, in the viewer's language
  const words = viewerWords(opts.locale || 'en')
  // Whose copy of a live session this is, for its polls
  const pollMode = opts.live?.viewer ? 'viewer' : opts.live?.join ? 'presenter' : null
  // The polls graphs may plot
  const polls = pollTables(presentation)
  // Numbers: they're written into pages' scripts and styles
  const slideW = Number(presentation.slideWidth) || 960
  const slideH = Number(presentation.slideHeight) || 540
  // The deck's font, or its theme's (utils/themes.js)
  // A script the theme's font may not have (deck.lang: Chinese, Japanese,
  // Korean, Arabic, Hebrew) gets a Noto font after it
  const baseFont = cssValue(deckTextFont(presentation.globalFont, presentation.theme))
  const globalFont = baseFont ? withLangFont(baseFont, presentation.lang) : ''
  const textDir = textDirAttr(presentation)
  // The deck's text styles, else its theme's (utils/textStyles.js): text
  // boxes' body size, and rules for the headings after the page's own
  const bodySize = bodySizeStyle(deckTextStyles(presentation.textStyles, presentation.theme))
  const headingCss = textStyleCss(deckTextStyles(presentation.textStyles, presentation.theme), '.reveal .slides section')
  const showFooter = presentation.showFooter || false
  const showPageNumbers = presentation.showPageNumbers || false
  const footerTimeMode = presentation.footerTimeMode || 'none'
  const timerDuration = Number(presentation.timerDuration ?? 20) || 0
  const showTimeWidget = footerTimeMode !== 'none'
  const laserPointer = presentation.laserPointer || 'off'
  const bibliography = presentation.bibliography || []
  // Markers keep their entry's key and a cached label, refreshed here, so a
  // deck is never numbered by a stale one (utils/citationIndex.js)
  const citations = buildCitationIndex(presentation)
  const pageNumberFormat = presentation.pageNumberFormat || 'c/t'
  // Names in library paths
  const theme = /^[\w-]+$/.test(presentation.theme || '') ? presentation.theme : 'black'
  const codeTheme = /^[\w-]+$/.test(presentation.codeTheme || '') ? presentation.codeTheme : 'monokai'
  const footerFontSize = Number(presentation.footerFontSize) || 14
  const footerFontFamily = cssValue(presentation.footerFontFamily) || '-apple-system,sans-serif'
  const footerColor = cssValue(presentation.footerColor) || 'rgba(255,255,255,0.65)'
  const showPresentGrid = presentation.showPresentGrid || false
  const presentGridSize = Number(presentation.gridSize) || 40
  const footerMode = presentation.footerMode || 'basic'
  const sequenceSections = presentation.sequenceSections || []
  const footerInactiveColor = cssValue(presentation.footerInactiveColor) || 'rgba(255,255,255,0.25)'
  const customFonts = (opts.customFonts || []).filter(Boolean)
  const pluginSandbox = opts.pluginSandbox || (el => registry.sandboxFor(el))
  const deckData = deckDataOf(presentation, opts)
  // What its graphs share, carried once
  const graphParts = graphShared(presentation.slides)
  // Elements' pages read datasets only in a deck that has some
  const offersData = !!(deckData?.datasets?.list?.length && hasEmbeds(presentation))
  // Compute page numbers: grouped slides share the same number
  const seenGroups = new Set()
  const totalNumberedSlides = (presentation.slides || []).filter(s => {
    if (s.showPageNumber === false) return false
    if (s.slideGroup) {
      if (seenGroups.has(s.slideGroup)) return false
      seenGroups.add(s.slideGroup)
    }
    return true
  }).length
  let pageCounter = 0
  const pageGroupSeen = new Set()

  // Build per-slide section HTML (preserving pageCounter increment order via flat array)
  const slideSectionHtmlByIndex = new Map()
  presentation.slides.forEach((slide, slideIndex) => {
    const bgAttrs = getBackgroundAttrs(slide.background)
    // Its text and heading colors: the theme's, or for a background of its
    // own, ones that show on it (utils/themes.js)
    const palette = slidePalette(slide, theme, presentation.themeColors)
    const notes = slide.notes && opts.notes !== false ? `<aside class="notes">${slide.notes}</aside>` : ''

    const sideCitations = (slide.elements || [])
      .filter(el => CITABLE_TYPES.includes(el.type) && (el.citationText || el.citationLink) && el.citationMode === 'side')
      .map(el => ({ id: el.id, text: el.citationText, link: el.citationLink }))

    const clickTargets = visibilityTargets(slide)
    const canvasH = getCanvasHeight(slide, slideH)
    const canvasW = getCanvasWidth(slide, slideW, slideH)
    const axis = scrollAxis(slide, slideW, slideH)
    const scrolling = axis !== null
    // An empty placeholder never shows (utils/placeholders.js)
    const sortedElements = (slide.elements || [])
      .filter(el => !isEmptyPlaceholder(el))
      .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
    const renderedElements = sortedElements
      .map(el => {
        const shadowStyle = (el.shadowBlur || el.shadowX || el.shadowY)
          ? `box-shadow:${el.shadowX||0}px ${el.shadowY||0}px ${el.shadowBlur||0}px ${cssValue(el.shadowColor)||'rgba(0,0,0,0.5)'};`
          : ''
        const borderRadiusStyle = (el.type === 'image' || el.type === 'code') && el.borderRadius ? `border-radius:${el.borderRadius}px;` : ''
        // The rotate property, not transform, so that fragment, entry and
        // auto-animate transitions and hover styles leave the rotation alone
        const rotationStyle = el.rotation ? `rotate:${el.rotation}deg;` : ''
        const style = `position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;z-index:${el.zIndex || 1};overflow:hidden;box-sizing:border-box;${shadowStyle}${borderRadiusStyle}${rotationStyle}`
        const dataId = slide.autoAnimate ? ` data-id="${el.id}"` : ''
        const fragClass = el.fragment ? ` class="fragment ${sanitizeAttr(el.fragmentAnimation || 'fade-in')}"` : ''
        const fragIdx = el.fragment && el.fragmentIndex != null ? ` data-fragment-index="${sanitizeAttr(el.fragmentIndex)}"` : ''
        const enterAttrs = (el.animationEnter && el.animationEnter !== 'none')
          ? ` data-enter="${sanitizeAttr(el.animationEnter)}" data-enter-delay="${Number(el.animationDelay) || 0}" data-enter-duration="${Number(el.animationDuration) || 600}"`
          : ''
        const actionAttrs = clickActionAttrs(el, clickTargets)
        if (el.type === 'text') {
          const spacingStyle = `${globalFont ? `font-family:${globalFont};` : ''}${bodySize}line-height:${cssValue(el.lineHeight ?? 1.5)};${el.letterSpacing ? `letter-spacing:${cssValue(el.letterSpacing)}px;` : ''}${el.wordSpacing ? `word-spacing:${cssValue(el.wordSpacing)}px;` : ''}`
          const content = resolveCitationsInHtml(el.content || '', citations.labelByKey)
          // .px-text, with its placeholder, for themes' stylesheets (slideHooks.js)
          const textHook = (fragClass ? fragClass.replace(/"$/, ` ${TEXT_CLASS}"`) : ` class="${TEXT_CLASS}"`) + placeholderAttr(el)
          // Text that shrinks to fit its box (utils/shrinkFit.js)
          if (el.sizeMode === 'shrink') {
            return `<div${dataId}${textHook}${textDir}${fragIdx}${enterAttrs}${actionAttrs} data-fit="shrink" style="${style} color:${palette.text};${spacingStyle}"><div style="position:relative;padding:8px 12px;box-sizing:border-box;transform-origin:0 0;">${content}</div></div>`
          }
          // Auto-sized text grows with what it holds, as on the canvas
          const textStyle = el.sizeMode === 'auto'
            ? `position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:auto;z-index:${el.zIndex || 1};overflow:visible;box-sizing:border-box;${shadowStyle}${rotationStyle}`
            : style
          return `<div${dataId}${textHook}${textDir}${fragIdx}${enterAttrs}${actionAttrs} style="${textStyle} padding:8px 12px; color:${palette.text};${spacingStyle}">${content}</div>`
        }
        if (el.type === 'image') {
          const src = absoluteSrc(sanitizeUrl(el.src))
          const imgFilterParts = [
            (el.filterBrightness != null && el.filterBrightness !== 100) ? `brightness(${el.filterBrightness}%)` : '',
            (el.filterContrast != null && el.filterContrast !== 100) ? `contrast(${el.filterContrast}%)` : '',
            el.filterGrayscale ? `grayscale(${el.filterGrayscale}%)` : '',
          ].filter(Boolean).join(' ')
          const filterStyle = imgFilterParts ? `filter:${imgFilterParts};` : ''
          const expandAttr = el.clickToExpand ? ' data-expand="true"' : ''
          const popupAttr = el.popupText ? ` data-popup="${el.popupText.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}" data-popup-pos="${el.popupPosition || 'below'}" data-popup-fs="${el.popupFontSize || 15}"` : ''
          const interactiveCursor = (el.clickToExpand || el.popupText) ? 'cursor:pointer;' : ''
          const { citeCaption, capHtml, sup } = citationParts(el, sideCitations)
          const cStyle = citeCaption ? style.replace('overflow:hidden;', 'overflow:visible;') : style
          const clipOpen = citeCaption ? `<div style="width:100%;height:100%;overflow:hidden;position:relative;${borderRadiusStyle}">` : ''
          const clipClose = citeCaption ? '</div>' : ''
          if (el.imageW != null) {
            const offX = el.imageOffsetX ?? 0
            const offY = el.imageOffsetY ?? 0
            const imgStyle = `position:absolute;left:${offX}px;top:${offY}px;width:${el.imageW}px;height:${el.imageH}px;object-fit:${cssValue(el.objectFit)||'contain'};${filterStyle}`
            return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs}${expandAttr}${popupAttr} style="${cStyle}${interactiveCursor}">${clipOpen}<img src="${src}" alt="${sanitizeAttr(el.alt||'')}" style="${imgStyle}" />${clipClose}${capHtml}${sup}</div>`
          }
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs}${expandAttr}${popupAttr} style="${cStyle}${interactiveCursor}">${clipOpen}<img src="${src}" alt="${sanitizeAttr(el.alt||'')}" style="display:block;width:100%;height:100%;object-fit:${cssValue(el.objectFit)||'contain'};${filterStyle}" />${clipClose}${capHtml}${sup}</div>`
        }
        if (el.type === 'shape') {
          const opacityStyle = el.opacity !== undefined && el.opacity !== 1 ? `opacity:${el.opacity};` : ''
          return `<div${dataId}${fragClass}${el.text ? textDir : ''}${fragIdx}${enterAttrs}${actionAttrs} style="${style}${opacityStyle}">${shapeSvg(el)}</div>`
        }
        if (el.type === 'tikz') {
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}">${tikzDiagramSvg(el)}</div>`
        }
        if (el.type === 'feynman') {
          // Every part, shown from its step by the deck's Feynman script; labels can reach past its box
          const fxId = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} data-fx="${fxId}" data-fx-dim="${el.dimPast === false ? 0 : 1}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}">${feynmanSvg(el, { deck: fxId, labels: 'deck' })}</div>`
        }
        if (el.type === 'circuit') {
          // Every part, and every step's current, shown at its step by the same script
          const fxId = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} data-fx="${fxId}" data-fx-dim="${el.dimPast ? 1 : 0}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}">${circuitSvg(el, { deck: fxId, labels: 'deck' })}</div>`
        }
        if (el.type === 'logic') {
          // Every part, and each step's signals, shown at its step by the same script
          const fxId = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} data-fx="${fxId}" data-fx-dim="0" style="${style.replace('overflow:hidden;', 'overflow:visible;')}">${logicSvg(el, { deck: fxId, labels: 'deck' })}</div>`
        }
        if (el.type === 'freebody') {
          // Every force, drawn in at its step by the same script
          const fxId = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} data-fx="${fxId}" data-fx-dim="${el.dimPast ? 1 : 0}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}">${freebodySvg(el, { deck: fxId, labels: 'deck' })}</div>`
        }
        if (el.type === 'venn') {
          // Every layer, number and caption, each shown at its steps by the same script
          const fxId = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} data-fx="${fxId}" data-fx-dim="${el.dimPast ? 1 : 0}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}">${vennSvg(el, { deck: fxId, labels: 'deck' })}</div>`
        }
        if (el.type === 'timing') {
          // Every waveform, revealed to each step's cycle by the same script
          const fxId = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} data-fx="${fxId}" data-fx-dim="0" style="${style.replace('overflow:hidden;', 'overflow:visible;')}">${timingSvg(el, { deck: fxId })}</div>`
        }
        if (el.type === 'gantt') {
          // Every task, each row shown from its step by the same script
          const fxId = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} data-fx="${fxId}" data-fx-dim="${el.dimPast ? 1 : 0}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}">${ganttSvg(el, { deck: fxId })}</div>`
        }
        if (el.type === 'chart') {
          // Every bar or slice, each shown from its step by the same script
          const fxId = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} data-fx="${fxId}" data-fx-dim="${el.dimPast ? 1 : 0}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}">${chartSvg(el, { deck: fxId })}</div>`
        }
        if (el.type === 'music') {
          // The whole score, each measure shown from its step by the same
          // script, and a button that plays it (musicDeckScript)
          const fxId = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} data-fx="${fxId}" data-fx-dim="${el.dimPast ? 1 : 0}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}">${musicSvg(el, { deck: fxId })}${musicDeckButton(el, wordsUnder(words, 'elements'))}</div>`
        }
        if (el.type === 'imageviewer') {
          // At its first view, made live by the deck's viewer script
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs}${viewerDeckAttrs(el, wordsUnder(words, 'elements'))} style="${style}${globalFont ? `font-family:${globalFont};` : ''}">${viewerMarkup(el, { srcOf: src => absoluteSrc(sanitizeUrl(src)) })}</div>`
        }
        if (el.type === 'poll') {
          // The question and options, drawn again by the polls script as the
          // slide's clicks and a live session's votes change it
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}${globalFont ? `font-family:${globalFont};` : ''}"><div data-poll="${pollId(el)}" style="width:100%;height:100%;">${pollDeckHtml(el, opts.live, words)}</div></div>`
        }
        if (el.type === 'raydiagram') {
          // Every ray, drawn in at its step by the same script
          const fxId = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} data-fx="${fxId}" data-fx-dim="${el.dimPast ? 1 : 0}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}">${opticsSvg(el, { deck: fxId })}</div>`
        }
        if (el.type === 'neuralnet') {
          // The network as the slide opens, which the deck's neural network
          // script makes live: cards on hover, clicks that zoom in, its steps
          const nn = neuralNetDeckHtml(el)
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs}${nn.attrs} style="${style.replace('overflow:hidden;', 'overflow:visible;')}">${nn.svg}</div>`
        }
        if (el.type === 'geometry') {
          // The figure as the slide opens, which the deck's geometry script
          // redraws as its steps come and its points are dragged
          const gm = geometryDeckHtml(el)
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs}${gm.attrs} style="${style.replace('overflow:hidden;', 'overflow:visible;')}">${gm.svg}</div>`
        }
        if (el.type === 'periodic') {
          // The table as it rests, which the deck's periodic script makes follow
          // the pointer and the slide's steps
          const pt = periodicDeckHtml(el)
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs}${pt.attrs} style="${style.replace('overflow:hidden;', 'overflow:visible;')}">${pt.svg}</div>`
        }
        if (el.type === 'harmonics') {
          // An empty box the deck's harmonics script draws into, turns and steps
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs}${harmonicsDeckAttrs(el)} style="${style}"></div>`
        }
        if (el.type === 'html') {
          const embedHtml = buildHtmlEmbed(el.content || '', el.width, el.height, offersData, htmlEmbedModel(el).steps, cleanLang(presentation.lang) || '')
          const srcdoc = embedHtml.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
          // data-html-embed: the element, for its steps and what it reports (utils/embedRuntime.js)
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}"><iframe srcdoc="${srcdoc}" style="width:100%;height:100%;border:none;background:transparent;display:block;" scrolling="no" data-html-embed="${String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')}"></iframe></div>`
        }
        if (el.type === 'graph') {
          const page = graphFrameAttrs(el, { ...(deckData?.graphs ? { data: deckData.graphs[el.id] || null } : {}), rowsOver: presentedPollRows(el, polls, pollMode), stability: palette }, graphParts)
          const graphId = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}"><iframe ${page} data-graph-id="${graphId}" data-deck-scale style="width:100%;height:100%;border:none;background:transparent;display:block;" scrolling="no" title="${escapeHtml(words['frames.graph'])}"></iframe></div>`
        }
        if (el.type === 'model') {
          const srcdoc = modelViewerHtml(el, { src: absoluteSrc(el.src) }).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}"><iframe srcdoc="${srcdoc}" data-deck-scale style="width:100%;height:100%;border:none;background:transparent;display:block;" scrolling="no" title="${escapeHtml(words['frames.model'])}"></iframe></div>`
        }
        if (el.type === 'molecule') {
          const srcdoc = moleculeViewerHtml(el, { src: absoluteSrc(el.src) }).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
          const { citeCaption, capHtml, sup } = citationParts(el, sideCitations)
          const mStyle = citeCaption ? style.replace('overflow:hidden;', 'overflow:visible;') : style
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${mStyle}"><iframe srcdoc="${srcdoc}" data-deck-scale style="width:100%;height:100%;border:none;background:transparent;display:block;" scrolling="no" title="${escapeHtml(el.name || words['frames.molecule'])}"></iframe>${capHtml}${sup}</div>`
        }
        if (el.type === 'p5') {
          const p5Doc = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>*{margin:0;padding:0;box-sizing:border-box;}body{background:transparent;overflow:hidden;}canvas{display:block;}</style><script src="${libUrl('p5', 'lib/p5.min.js')}"><\/script><script>${EMBED_RESIZE_LISTENER}<\/script>${offersData ? EMBED_DATASETS_SCRIPT : ''}</head><body><script>${el.content || ''}<\/script></body></html>`
          const srcdoc = p5Doc.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}"><iframe srcdoc="${srcdoc}" style="width:100%;height:100%;border:none;background:transparent;display:block;" scrolling="no"></iframe></div>`
        }
        if (el.type === 'code') {
          const lang = el.language || 'plaintext'
          const codeContent = escapeHtml(el.content || '')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}"><pre style="margin:0;padding:10px 14px;width:100%;height:100%;overflow:hidden;box-sizing:border-box;font-family:'Fira Code','JetBrains Mono','Courier New',monospace;font-size:${el.fontSize || 14}px;line-height:1.5;"><code class="language-${lang}" data-trim>${codeContent}</code></pre></div>`
        }
        if (el.type === 'markdown') {
          const md = (el.content || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
          const srcdoc = `<!doctype html><html><head><meta charset="utf-8"><script src="${libUrl('marked', 'lib/marked.umd.js')}"><\/script><style>*{margin:0;padding:0;box-sizing:border-box}html,body{background:transparent;color:white;font-family:-apple-system,sans-serif;font-size:18px;line-height:1.6;padding:8px 12px;overflow:auto}h1,h2,h3,h4{margin:0 0 .4em}p{margin:0 0 .4em}ul,ol{padding-left:1.5em;margin:0 0 .4em}a{color:#60a5fa}pre{background:rgba(0,0,0,0.3);padding:10px 14px;border-radius:6px;overflow:auto;font-size:13px}code{font-family:'Fira Code',monospace}</style></head><body><div id="out"></div><script>document.getElementById('out').innerHTML=marked.parse(${JSON.stringify(el.content || '')});<\/script></body></html>`
          const escaped = srcdoc.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}"><iframe srcdoc="${escaped}" style="width:100%;height:100%;border:none;background:transparent;display:block;" scrolling="no"></iframe></div>`
        }
        if (el.type === 'timeline') {
          const w = el.width, h = el.height, pad = 30, lineY = h * 0.5
          const textColor = String(el.textColor || '#fff'), fs = Number(el.fontSize) || 11
          const lc = sanitizeAttr(el.lineColor || '#6366f1'), dc = sanitizeAttr(el.dotColor) || lc, tc = sanitizeAttr(textColor)
          const spacing = el.tickSpacing || 'auto'
          const yearMode = ['year','10year','100year','1000year'].includes(spacing) || (spacing === 'auto' && String(el.startDate).match(/^-?\d+$/))
          const ticks = []
          let datePos, itemDateLabel
          if (yearMode) {
            const y0 = parseInt(el.startDate) || 0, y1 = parseInt(el.endDate) || 0, yr = y1 - y0 || 1
            datePos = (d) => pad + ((parseInt(d) - y0) / yr) * (w - pad * 2)
            itemDateLabel = (d) => String(parseInt(d) || d)
            const step = spacing === '1000year' ? 1000 : spacing === '100year' ? 100 : spacing === '10year' ? 10 : Math.abs(yr) > 8 ? 2 : 1
            const sY = Math.ceil(y0 / step) * step
            for (let y = sY; y <= y1; y += step) ticks.push({ date: String(y), label: String(y) })
          } else {
            const t0 = new Date(el.startDate).getTime(), t1 = new Date(el.endDate).getTime(), range = t1 - t0 || 1
            datePos = (d) => pad + ((new Date(d).getTime() - t0) / range) * (w - pad * 2)
            itemDateLabel = (d) => d
            const d0 = new Date(el.startDate), d1 = new Date(el.endDate)
            if (spacing === 'day') { const step = 86400000; for (let t = d0.getTime(); t <= d1.getTime(); t += step) { const d = new Date(t); ticks.push({ date: d.toISOString().split('T')[0], label: `${d.getMonth()+1}/${d.getDate()}` }) } }
            else if (spacing === 'month') { for (let d = new Date(d0.getFullYear(), d0.getMonth(), 1); d <= d1; d.setMonth(d.getMonth() + 1)) ticks.push({ date: d.toISOString().split('T')[0], label: `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}` }) }
            else { const yearSpan = (t1 - t0) / (365.25 * 24 * 3600000); const step = yearSpan > 8 ? 2 : 1; for (let y = d0.getFullYear(); y <= d1.getFullYear(); y += step) ticks.push({ date: `${y}-01-01`, label: String(y) }) }
          }
          const esc = (s) => escapeHtml(s ?? '')
          // The events a click opens: those with a picture or details
          const cards = []
          let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`
          svg += `<line x1="${pad}" y1="${lineY}" x2="${w-pad}" y2="${lineY}" stroke="${lc}" stroke-width="2"/>`
          for (const t of ticks) { const x = datePos(t.date); svg += `<line x1="${x}" y1="${lineY-4}" x2="${x}" y2="${lineY+4}" stroke="${lc}" stroke-width="1.5"/><text x="${x}" y="${lineY+14}" text-anchor="end" fill="${tc}" font-size="${fs-1}" opacity="0.5" transform="rotate(-45,${x},${lineY+14})">${t.label}</text>` }
          for (const item of el.items || []) {
            const x = datePos(item.date), isTop = item.side !== 'bottom', cl = Number(item.connectorLength) || 0
            const cardY = isTop ? 8 - cl : lineY + 28 + cl, cardH = isTop ? lineY - 36 : h - lineY - 36
            const connY1 = isTop ? cardY + cardH : lineY, connY2 = isTop ? lineY : cardY
            const imgH = item.image ? Math.min(cardH * 0.55, 60) : 0
            const hasExpand = item.image || item.detailedDescription
            svg += `<g${hasExpand ? ` class="tl-event" data-tl-item="${cards.length}" style="cursor:pointer"` : ''}>`
            if (hasExpand) cards.push({ label: item.label, date: itemDateLabel(item.date), description: item.description, detailedDescription: item.detailedDescription, image: sanitizeUrl(item.image) ? absoluteSrc(item.image.trim()) : '' })
            svg += `<line x1="${x}" y1="${connY1}" x2="${x}" y2="${connY2}" stroke="${lc}" stroke-width="1" stroke-dasharray="3,2" opacity="0.5"/>`
            svg += `<circle cx="${x}" cy="${lineY}" r="4" fill="${dc}"/>`
            if (isTop) {
              let ty = cardY + fs
              svg += `<text x="${x}" y="${ty}" text-anchor="middle" fill="${tc}" font-size="${fs}" font-weight="600">${esc(item.label)}</text>`
              ty += fs + 2
              if (item.description) { svg += `<text x="${x}" y="${ty}" text-anchor="middle" fill="${tc}" font-size="${fs-1}" opacity="0.6">${esc(item.description)}</text>`; ty += fs }
              svg += `<text x="${x}" y="${ty}" text-anchor="middle" fill="${tc}" font-size="${fs-2}" opacity="0.35">${esc(itemDateLabel(item.date))}</text>`
              ty += 4
              if (item.image) svg += `<image href="${absoluteSrc(sanitizeUrl(item.image))}" x="${x-40}" y="${ty}" width="80" height="${imgH}" preserveAspectRatio="xMidYMid meet"/>`
            } else {
              if (item.image) svg += `<image href="${absoluteSrc(sanitizeUrl(item.image))}" x="${x-40}" y="${cardY}" width="80" height="${imgH}" preserveAspectRatio="xMidYMid meet"/>`
              svg += `<text x="${x}" y="${cardY+imgH+fs+2}" text-anchor="middle" fill="${tc}" font-size="${fs}" font-weight="600">${esc(item.label)}</text>`
              if (item.description) svg += `<text x="${x}" y="${cardY+imgH+fs*2+4}" text-anchor="middle" fill="${tc}" font-size="${fs-1}" opacity="0.6">${esc(item.description)}</text>`
              svg += `<text x="${x}" y="${cardY+imgH+fs*(item.description?3:2)+6}" text-anchor="middle" fill="${tc}" font-size="${fs-2}" opacity="0.35">${esc(itemDateLabel(item.date))}</text>`
            }
            svg += '</g>'
          }
          svg += '</svg>'
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}"><div style="position:relative;width:100%;height:100%;">${svg}${cards.length ? timelineCardHtml({ events: cards, textColor, fontSize: fs }) : ''}</div></div>`
        }
        if (el.type === 'callout') {
          const bg = cssValue(el.calloutColor) || '#ef4444'
          const tc = cssValue(el.calloutTextColor) || '#ffffff'
          const fs = el.fontSize || 16
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}border-radius:50%;background:${bg};display:flex;align-items:center;justify-content:center;color:${tc};font-size:${fs}px;font-weight:700;font-family:-apple-system,sans-serif;line-height:1;">${el.calloutNumber || 1}</div>`
        }
        if (el.type === 'icon') {
          const color = sanitizeAttr(el.iconColor) || '#ffffff'
          const sw = Number(el.iconStrokeWidth) || 2
          const iconPaths = { Star:'<polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/>', Heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>', Check:'<polyline points="20,6 9,17 4,12"/>', X:'<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', Zap:'<polygon points="13,2 3,14 12,14 11,22 21,10 12,10"/>', Target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>' }
          const path = iconPaths[el.iconName] || iconPaths['Star']
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}display:flex;align-items:center;justify-content:center;"><svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${path}</svg></div>`
        }
        if (el.type === 'latex') {
          const content = el.content || ''
          const lc = el.textColor || 'white'
          const sc = el.fontSize ? (el.fontSize / 20) : 1
          const hasTikz = /\\begin\{tikzpicture\}|\\tikz\s*[{[]/.test(content)
          const hasTable = /\\begin\{(tabular\*?|table\*?|longtable|tabularx|tabulary)\}/.test(content)
          if (hasTikz) {
            const srcdoc = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" type="text/css" href="https://tikzjax.com/v1/fonts.css"><script src="https://tikzjax.com/v1/tikzjax.js"><\/script><style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:transparent;overflow:auto;color:${lc}}body{transform:scale(${sc});transform-origin:center center}svg{max-width:${100 / sc}vw;max-height:${100 / sc}vh}</style></head><body><script type="text/tikz">${tikzInk(content, [el.textColor, palette.text])}<\/script></body></html>`
            const escaped = srcdoc.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
            return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}"><iframe srcdoc="${escaped}" style="width:100%;height:100%;border:none;background:transparent;display:block;" scrolling="no"></iframe></div>`
          }
          if (hasTable) {
            const srcdoc = latexTablePage(content, lc, sc)
            const escaped = srcdoc.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
            return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}"><iframe srcdoc="${escaped}" style="width:100%;height:100%;border:none;background:transparent;display:block;" scrolling="no"></iframe></div>`
          }
          const escaped = content.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} data-latex-block="${escaped}" style="${style}display:flex;align-items:center;justify-content:center;overflow:hidden;"><span class="katex-block" style="font-size:${Math.round(sc * 22)}px;color:${lc};"></span></div>`
        }
        if (el.type === 'equation') {
          // Drawn by the deck's equation script; its labels can reach past its box
          const eqId = String(el.id || '').replace(/[^A-Za-z0-9_-]/g, '')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} data-eq="${eqId}" data-eq-config="${equationConfigAttr(el)}" style="${style}overflow:visible;"></div>`
        }
        if (el.type === 'video') {
          const src = absoluteSrc(sanitizeUrl(el.src))
          const attrs = []
          if (el.controls !== false) attrs.push('controls'); if (el.autoplay) attrs.push('autoplay'); if (el.loop) attrs.push('loop'); if (el.muted) attrs.push('muted')
          const posterAttr = el.poster ? ` poster="${absoluteSrc(sanitizeUrl(el.poster))}"` : ''
          const hasClip = (el.startTime != null && el.startTime > 0) || el.endTime != null
          const rate = el.playbackRate && el.playbackRate !== 1 ? el.playbackRate : null
          let vidScript = ''
          if (rate || hasClip) {
            const parts = []
            parts.push('var v=document.currentScript.previousElementSibling')
            if (rate) parts.push(`v.playbackRate=${rate}`)
            if (hasClip) {
              const s = el.startTime || 0
              const looping = el.loop
              if (s > 0) parts.push(`v.addEventListener('loadedmetadata',function(){v.currentTime=${s}})`)
              if (el.endTime != null) parts.push(`v.addEventListener('timeupdate',function(){if(v.currentTime>=${el.endTime}){${looping ? `v.currentTime=${s};v.play()` : 'v.pause()'}}})`)
              if (s > 0) parts.push(`v.addEventListener('play',function(){if(v.currentTime<${s})v.currentTime=${s}})`)
            }
            vidScript = `<script>${parts.join(';')}</script>`
          }
          if (hasClip && el.loop) attrs.splice(attrs.indexOf('loop'), attrs.indexOf('loop') >= 0 ? 1 : 0)
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}"><video src="${src}" ${attrs.join(' ')}${posterAttr} style="width:100%;height:100%;object-fit:${cssValue(el.objectFit) || 'contain'};display:block;background:#000;"></video>${vidScript}</div>`
        }
        if (el.type === 'audio') {
          const src = absoluteSrc(sanitizeUrl(el.src))
          const attrs = ['controls']
          if (el.autoplay) attrs.push('autoplay')
          if (el.loop) attrs.push('loop')
          if (el.muted) attrs.push('muted')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}display:flex;align-items:center;justify-content:center;"><audio src="${src}" ${attrs.join(' ')} style="width:90%;"></audio></div>`
        }
        if (el.type === 'table') {
          const data = el.data || [['']]
          const headerBg = cssValue(el.headerBgColor) || 'rgba(99,102,241,0.3)'
          const cellBg = cssValue(el.cellBgColor) || 'transparent'
          const borderColor = cssValue(el.borderColor) || 'rgba(255,255,255,0.2)'
          const borderWidth = Number(el.borderWidth ?? 1) || 0
          const textColor = cssValue(el.textColor) || '#ffffff'
          const fontSize = Number(el.fontSize) || 14
          const cellPadding = Number(el.cellPadding) || 8
          const rows = data.map((row, ri) => {
            const cells = (row || []).map((cell, ci) => {
              const bg = (el.headerRow && ri === 0) ? headerBg : cellBg
              return `<td style="padding:${cellPadding}px;border:${borderWidth}px solid ${borderColor};background:${bg};color:${textColor};font-size:${fontSize}px;">${escapeHtml(cell || '')}</td>`
            }).join('')
            return `<tr>${cells}</tr>`
          }).join('')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}overflow:auto;"><table style="width:100%;height:100%;border-collapse:collapse;">${rows}</table></div>`
        }
        if (el.type === 'text3d') {
          // Unclipped, for letters turned out of the box, and shadowed around
          // the letters rather than the box
          const shadow = text3dShadowFilter(el)
          const t3Style = style.replace('overflow:hidden;', 'overflow:visible;').replace(shadowStyle, '') + (shadow ? `filter:${shadow};` : '')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${t3Style}">${text3dHtml(el, { fontFamily: globalFont })}</div>`
        }
        if (el.type === 'textpath') {
          const fontSize = el.fontSize || 64
          const w = el.width
          const pathSide = el.pathSide || 'bottom'
          const ff = (el.fontFamily || deckFont(globalFont)).replace(/"/g, '\'')
          const baseTextAttrs = `font-size="${fontSize}" font-family="${ff}" fill="${el.color || '#ffffff'}" font-weight="${el.fontWeight || 'normal'}" font-style="${el.fontStyle || 'normal'}" letter-spacing="${el.letterSpacing || 0}"${el.wordSpacing ? ` word-spacing="${el.wordSpacing}"` : ''}`
          let svg, svgH
          if (pathSide === 'leftedge' || pathSide === 'rightedge') {
            const pad = Math.ceil(fontSize * 0.6)
            const pathX0 = pathSide === 'leftedge' ? pad : (w - pad)
            svgH = el.height || 300
            const lineH = fontSize * (el.lineHeight ?? 1.35)
            const tanA = Math.tan(((el.angle || 0) * Math.PI) / 180)
            const lines = (el.content || '').split('\n')
            const lineXAt = (i) => pathX0 + (fontSize + i * lineH) * tanA
            const guideX2 = pathX0 + svgH * tanA
            const tspans = lines.map((line, i) =>
              `<tspan x="${lineXAt(i)}" dy="${i === 0 ? fontSize : lineH}">${escapeHtml(line || ' ')}</tspan>`
            ).join('')
            const guideLine = el.showPath !== false
              ? `<line x1="${pathX0}" y1="0" x2="${guideX2}" y2="${svgH}" stroke="rgba(34,211,238,0.4)" stroke-width="1"/>`
              : ''
            const anchor = pathSide === 'leftedge' ? 'start' : 'end'
            svg = `<svg width="${w}" height="${svgH}" viewBox="0 0 ${w} ${svgH}" xmlns="http://www.w3.org/2000/svg" overflow="visible">${guideLine}<text ${baseTextAttrs} text-anchor="${anchor}">${tspans}</text></svg>`
          } else {
            const angle = el.angle || 0
            const angleRad = (angle * Math.PI) / 180
            const dy = w * Math.tan(angleRad)
            const pad = Math.ceil(fontSize * 1.2)
            const minY = Math.min(0, dy)
            svgH = Math.ceil(Math.abs(dy) + pad * 2)
            const baselineY = pad - minY
            const pathD = `M 0,${baselineY} L ${w},${baselineY + dy}`
            const pathId = `tp-${el.id}`
            const capHeight = Math.round(fontSize * 0.72)
            const textDy = (pathSide === 'left' || pathSide === 'right') ? capHeight : 0
            const tpSide = (pathSide === 'top' || pathSide === 'right') ? 'right' : 'left'
            const dyAttr = textDy ? ` dy="${textDy}"` : ''
            svg = `<svg width="${w}" height="${svgH}" viewBox="0 0 ${w} ${svgH}" xmlns="http://www.w3.org/2000/svg" overflow="visible"><defs><path id="${pathId}" d="${pathD}"/></defs><text ${baseTextAttrs}${dyAttr}><textPath href="#${pathId}" startOffset="${el.startOffset || 0}%" textAnchor="${el.textAnchor || 'start'}" side="${tpSide}">${escapeHtml(el.content || '')}</textPath></text></svg>`
          }
          const elStyle = `position:absolute;left:${el.x}px;top:${el.y}px;width:${w}px;height:${svgH}px;z-index:${el.zIndex || 1};overflow:visible;${el.rotation ? `rotate:${el.rotation}deg;` : ''}`
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${elStyle}">${svg}</div>`
        }
        if (el.type === 'drawing') {
          const svgPaths = (el.paths || []).map(path => {
            const d = pointsToPath(path.points, el.smooth !== false)
            return `<path d="${d}" stroke="${path.color || '#ffffff'}" stroke-width="${path.strokeWidth || 3}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${path.opacity ?? 1}"/>`
          }).join('')
          return `<svg${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="position:absolute;left:0;top:0;width:${canvasW}px;height:${canvasH}px;overflow:visible;pointer-events:none;z-index:${el.zIndex || 1};">${svgPaths}</svg>`
        }
        if (el.type && el.type.startsWith('plugin:')) {
          const sandboxHtml = pluginSandbox(el)
          if (!sandboxHtml) {
            return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.4);font-family:sans-serif;font-size:14px;">Plugin: ${escapeHtml(el.type.replace('plugin:', ''))}</div>`
          }
          const srcdoc = buildStaticPluginSrcdoc(sandboxHtml, { data: el.pluginData, width: el.width, height: el.height, datasets: offersData })
            .replace(/&/g, '&amp;').replace(/"/g, '&quot;')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs}${actionAttrs} style="${style}"><iframe srcdoc="${srcdoc}" sandbox="allow-scripts" style="width:100%;height:100%;border:none;background:transparent;display:block;" scrolling="no"></iframe></div>`
        }
        return ''
      })
    // On a scrolling slide, pinned elements stay on the screen, outside the canvas
    const pinned = i => scrolling && isPinned(sortedElements[i])
    const elementsHtml = renderedElements.filter((_, i) => !pinned(i)).join('\n')
    const pinnedHtml = renderedElements.filter((_, i) => pinned(i)).join('\n')

    let sideCitationsHtml = ''
    if (sideCitations.length > 0) {
      const items = sideCitations.map((c, i) => {
        const t = (c.text || c.link || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
        const content = c.link
          ? `<a href="${sanitizeUrl(c.link)}" target="_blank" rel="noopener">${t}</a>`
          : t
        return `${i + 1}. ${content}`
      }).join('&ensp;&middot;&ensp;')
      sideCitationsHtml = `      <div class="slide-citations"><div class="slide-citations-text">${items}</div></div>`
    }

    // Page numbering: grouped slides share the same number
    const slideHasPageNum = slide.showPageNumber !== false
    if (slideHasPageNum) {
      if (slide.slideGroup && pageGroupSeen.has(slide.slideGroup)) {
        // same group — reuse current counter value
      } else {
        pageCounter++
        if (slide.slideGroup) pageGroupSeen.add(slide.slideGroup)
      }
    }
    const pageLabel = showPageNumbers && slideHasPageNum
      ? (pageNumberFormat === 'c/t' ? `${pageCounter} / ${totalNumberedSlides}` : `${pageCounter}`)
      : ''

    let footerHtml = ''
    if (slide.showSlideFooter !== false && !slide.hideFooter) {
      const timeSpan = showTimeWidget ? `<span class="reveal-time-widget px-footer-time" style="flex-shrink:0;"></span>` : ''
      if (footerMode === 'sequence' && sequenceSections.length > 0 && (showFooter || showTimeWidget)) {
        const activeIdx = slide.activeSection
        const seqSpans = sequenceSections.map((sec, i) => {
          const isActive = activeIdx === i
          const secLabel = typeof sec === 'string' ? sec : (sec?.label || '')
          const own = typeof sec === 'object' && sec?.color ? cssValue(sec.color) : ''
          const secActiveColor = own || footerColor || 'rgba(255,255,255,0.9)'
          const color = isActive ? secActiveColor : footerInactiveColor
          const weight = isActive ? 'font-weight:700;' : 'font-weight:400;'
          return `<span class="px-footer-section" data-state="${footerSectionState(i, activeIdx)}" style="${own ? `--px-section-color:${own};` : ''}color:${color};${weight}">${escapeHtml(secLabel || `Section ${i+1}`)}</span>`
        }).join('')
        const pageSpan = pageLabel ? `<span class="px-footer-page" style="margin-left:12px;flex-shrink:0;">${pageLabel}</span>` : ''
        const timePart = timeSpan ? `${timeSpan}` : ''
        footerHtml = `      <div class="reveal-footer ${FOOTER_CLASS}" data-footer="sequence" style="position:absolute;bottom:6px;left:16px;right:16px;z-index:900;display:flex;justify-content:center;align-items:center;pointer-events:none;box-sizing:border-box;">${timePart}<div class="px-footer-sections" style="display:flex;flex:1;justify-content:space-evenly;align-items:center;">${seqSpans}</div>${pageSpan}</div>`
      } else {
        const sectionLabel = showFooter && slide.section ? escapeHtml(slide.section) : ''
        const leftContent = [timeSpan, sectionLabel].filter(Boolean).join(' — ')
        footerHtml = (leftContent || pageLabel) ? `      <div class="reveal-footer ${FOOTER_CLASS}" data-footer="basic" style="position:absolute;bottom:8px;left:16px;right:16px;z-index:900;display:flex;justify-content:space-between;align-items:center;pointer-events:none;box-sizing:border-box;"><span class="px-footer-label">${leftContent}</span><span class="px-footer-page">${pageLabel}</span></div>` : ''
      }
    }
    const slideShowGrid = slide.showPresentGrid != null ? slide.showPresentGrid : showPresentGrid
    const gridHtml = slideShowGrid ? `      <div style="position:absolute;inset:0;z-index:950;pointer-events:none;background-image:linear-gradient(to right,rgba(255,255,255,0.12) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,0.12) 1px,transparent 1px);background-size:${presentGridSize}px ${presentGridSize}px;"></div>` : ''

    const autoAnimateAttr = slide.autoAnimate ? ' data-auto-animate data-auto-animate-unmatched="fade"' : ''
    const autoAnimateDurAttr = slide.autoAnimate && slide.autoAnimateDuration ? ` data-auto-animate-duration="${sanitizeAttr(slide.autoAnimateDuration)}"` : ''
    const autoAnimateEasingAttr = slide.autoAnimate && slide.autoAnimateEasing ? ` data-auto-animate-easing="${sanitizeAttr(slide.autoAnimateEasing)}"` : ''
    const isCustomTrans = CUSTOM_TRANSITIONS.includes(slide.transition)
    const perSlideTransition = slide.transition ? ` data-transition="${isCustomTrans ? 'none' : sanitizeAttr(slide.transition)}"` : ''
    const customTransAttr = isCustomTrans ? ` data-custom-transition="${slide.transition}"` : ''
    const perSlideSpeed = slide.transitionSpeed ? ` data-transition-speed="${sanitizeAttr(slide.transitionSpeed)}"` : ''
    const scrollAttr = axis === 'x' ? ` data-scroll-width="${canvasW}"` : axis === 'y' ? ` data-scroll-height="${canvasH}"` : ''
    const canvasBg = scrolling ? canvasBackgroundStyle(slide.background, absoluteSrc) : ''
    // With the steps that put elements in states (utils/clickActions.js)
    const bodyHtml = (scrolling ? scrollingSlideBody({ slideW, slideH, canvasW, canvasH, axis, elementsHtml, pinnedHtml, background: canvasBg }) : elementsHtml) + stepMarkers(slide) + graphStepMarkers(slide) + equationStepMarkers(slide) + feynmanStepMarkers(slide) + circuitStepMarkers(slide) + logicStepMarkers(slide) + freebodyStepMarkers(slide) + vennStepMarkers(slide) + timingStepMarkers(slide) + ganttStepMarkers(slide) + chartStepMarkers(slide) + musicStepMarkers(slide) + viewerStepMarkers(slide) + opticsStepMarkers(slide) + neuralNetStepMarkers(slide) + geometryStepMarkers(slide) + periodicStepMarkers(slide) + harmonicsStepMarkers(slide) + htmlEmbedStepMarkers(slide) + pollStepMarkers(slide, pollMode)
    slideSectionHtmlByIndex.set(slideIndex, `    <section data-slide-id="${escapeHtml(String(slide.id || slideIndex))}"${slideIdAttr(slide)}${canvasBg ? '' : bgAttrs}${autoAnimateAttr}${autoAnimateDurAttr}${autoAnimateEasingAttr}${perSlideTransition}${customTransAttr}${perSlideSpeed}${scrollAttr} style="padding:0;width:${slideW}px;height:${slideH}px;overflow:hidden;font-size:42px;--r-heading-color:${palette.heading};--r-link-color:${palette.link};${cssText(paletteVars(palette))}" class="${SLIDE_CLASS}"${slideLayoutAttr(slide)}${ownBackgroundAttr(palette)}>\n${bodyHtml}\n${footerHtml}\n${gridHtml}\n${sideCitationsHtml}\n      ${notes}\n    </section>`)
  })
  const scrollingDeck = hasScrollingSlides(presentation)

  // Group into columns for 2D output
  const columns = getSlideColumns(presentation.slides, presentation)
  let slidesHtml = columns.map(colSlides => {
    const sections = colSlides.map(slide => {
      const idx = presentation.slides.indexOf(slide)
      return slideSectionHtmlByIndex.get(idx) || ''
    }).join('\n')
    if (colSlides.length === 1) return sections
    return `    <section>\n${sections}\n    </section>`
  }).join('\n')

  if (citations.entries.length > 0) {
    // Sized like every other slide: without it, the section is 0px tall and
    // clips the list, so the slide showed empty
    slidesHtml += `\n    <section data-slide-id="references" style="padding:0;width:${slideW}px;height:${slideH}px;overflow:hidden;font-size:42px;">
      <div style="position:absolute;left:40px;top:30px;width:${slideW - 80}px;height:${slideH - 60}px;overflow:auto;z-index:1">
        ${referencesHtml(citations, deckTheme(theme, presentation.themeColors).link, !deckTheme(theme, presentation.themeColors).dark, globalFont, words['deck.references'])}
      </div>
    </section>`
  }

  return `<!doctype html>
<html${htmlLangAttr(presentation)}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>${escapeHtml(presentation.title || words['deck.untitled'])}</title>
  <link rel="stylesheet" href="${libUrl('reveal.js', 'dist/reset.css')}">
  <link rel="stylesheet" href="${libUrl('reveal.js', 'dist/reveal.css')}">
  <link rel="stylesheet" href="${libUrl('reveal.js', `dist/theme/${revealTheme(theme)}.css`)}">
  <link rel="stylesheet" href="${libUrl('@highlightjs/cdn-assets', `styles/${codeTheme}.min.css`)}">
  <link rel="stylesheet" href="${libUrl('katex', 'dist/katex.min.css')}">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300;400;500;600;700;800;900&family=Roboto:wght@100;300;400;500;700;900&family=Open+Sans:wght@300;400;500;600;700;800&family=Source+Sans+Pro:ital,wght@0,200;0,300;0,400;0,600;0,700;0,900;1,200;1,300;1,400;1,600;1,700;1,900&family=Playfair+Display:wght@400;500;600;700;800;900&family=Merriweather:wght@300;400;700;900&family=Fira+Code:wght@300;400;500;600;700&family=JetBrains+Mono:wght@100;200;300;400;500;600;700;800&display=swap">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Comfortaa:wght@300;400;500;600;700&family=Jost:wght@300;400;500;600;700;800;900&family=Pixelify+Sans:wght@400;500;600;700&family=Press+Start+2P&family=VT323&family=B612+Mono:wght@400;700&family=Titillium+Web:ital,wght@0,400;0,600;0,700;1,400&family=Public+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&family=DM+Mono:ital,wght@0,400;0,500;1,400&family=Questrial&family=Didact+Gothic&family=Nunito:wght@300;400;500;600;700;800;900&family=Nunito+Sans:wght@300;400;500;600;700;800;900&family=Quicksand:wght@300;400;500;600;700&family=Dosis:wght@300;400;500;600;700;800&family=M+PLUS+Rounded+1c:wght@300;400;500;700;900&family=Jura:wght@300;400;500;600;700&family=Codystar:wght@300;400&family=Barlow:wght@300;400;500;600;700;800;900&family=Barlow+Condensed:wght@300;400;500;600;700;800;900&family=Asap+Condensed:wght@400;500;600;700;900&family=Istok+Web:wght@400;700&family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inconsolata:wght@300;400;500;600;700;800;900&family=Source+Sans+3:wght@300;400;500;600;700;800;900&family=Fira+Sans:wght@300;400;500;600;700;800;900&family=Roboto+Condensed:wght@300;400;500;700&family=Roboto+Mono:wght@300;400;500;600;700&family=Rubik:wght@300;400;500;600;700;800;900&family=Ubuntu:wght@300;400;500;700&family=Manrope:wght@300;400;500;600;700;800&family=Bebas+Neue&family=IBM+Plex+Sans:wght@300;400;500;600;700&family=Roboto+Flex:wght@300;400;500;600;700&family=Inter+Tight:wght@300;400;500;600;700;800;900&family=Geist:wght@300;400;500;600;700;800;900&family=Space+Mono:wght@400;700&family=Figtree:wght@300;400;500;600;700;800;900&family=STIX+Two+Text:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Libre+Franklin:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400;1,600&family=Bricolage+Grotesque:opsz,wght@12..96,300..800&family=Courier+Prime:ital,wght@0,400;0,700;1,400;1,700&family=Caveat:wght@400..700&family=Lexend:wght@300..800&family=Archivo:ital,wdth,wght@0,62..125,100..900;1,62..125,100..900&family=Architects+Daughter&family=EB+Garamond:ital,wght@0,400..800;1,400..800&family=Saira:ital,wdth,wght@0,50..125,100..900;1,50..125,100..900&family=Martian+Mono:wdth,wght@75..112.5,100..800&family=Big+Shoulders+Display:wght@500..900&family=Big+Shoulders+Stencil+Display:wght@600..900&family=Space+Grotesk:wght@300..700&family=Cinzel:wght@400..900&family=Fraunces:ital,opsz,wght@0,9..144,300..800;1,9..144,300..800&family=Newsreader:ital,opsz,wght@0,6..72,300..700;1,6..72,300..700&family=Cormorant+Garamond:ital,wght@0,400..700;1,400..700&family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;1,400;1,500&display=swap">
  <link rel="stylesheet" href="${libUrl('latex.js', 'dist/fonts/cmu.css')}">
  <link rel="stylesheet" href="https://fonts.cdnfonts.com/css/futura-pt">
  <link rel="stylesheet" href="https://fonts.cdnfonts.com/css/bauhaus-93">
  <link rel="stylesheet" href="https://fonts.cdnfonts.com/css/national-park">${langFontLink(presentation)}${customFontLinks(customFonts)}
  <style>${customFontFaces(customFonts)}
    ${latinModernFaces().replace(/\n/g, '\n    ')}
  </style>
  <style>
    html, body { margin: 0; padding: 0; overflow: hidden; width: 100%; height: 100%; background: #000; }
    /* Override reveal.js theme CSS variables to match editor */
    :root { --r-main-font-size: 42px; --r-block-margin: 0px; --r-heading-margin: 0 0 0.4em 0; --r-heading-text-transform: none; --r-heading-letter-spacing: normal; }
    /* Reset reveal.js section padding/alignment so absolute positions match the editor canvas exactly */
    .reveal .slides section { padding: 0 !important; text-align: left !important; overflow: hidden !important; font-family: ${withLangFont(DEFAULT_DECK_FONT, presentation.lang)}; line-height: 1.4 !important; text-transform: none; letter-spacing: normal; }
    .reveal .slides section > * { overflow: hidden; }
    /* Right-to-left text boxes (deck.lang) start at the right */
    .reveal .slides section [dir="rtl"] { text-align: start; }
    /* Headings are in the deck's font, as in the editor, not the reveal.js theme's heading font (League Gothic, Source Sans Pro, …) */
    .reveal .slides section :is(h1, h2, h3, h4, h5, h6) { font-family: inherit; }
    /* Override ALL theme element styles to match TipTap editor exactly */
    .reveal p { margin: 0 0 0.4em !important; }
    .reveal h1, .reveal h2, .reveal h3, .reveal h4, .reveal h5, .reveal h6 { margin: 0 0 0.4em !important; text-transform: none !important; letter-spacing: normal !important; text-shadow: none !important; }
    .reveal h1 { font-size: 2.5em; font-weight: bold; line-height: 1.2; }
    .reveal h2 { font-size: 1.6em; font-weight: bold; line-height: 1.2; }
    .reveal h3 { font-size: 1.3em; font-weight: bold; line-height: 1.2; }
    .reveal h4 { font-size: 1em;   font-weight: bold; line-height: 1.2; }${headingCss ? `\n    ${headingCss.replace(/\n/g, '\n    ')}` : ''}
    .reveal ul, .reveal ol { padding-left: 1.5em; margin: 0 0 0.4em; }
    .reveal li { margin-bottom: 0.2em; line-height: inherit; }
    .reveal span { line-height: inherit; }
    .reveal a { text-decoration: underline; }
    .reveal img { margin: 0 !important; border: none !important; background: none !important; box-shadow: none !important; max-width: none !important; max-height: none !important; }
    /* Embeds and videos fill their boxes, as in the editor: reveal.js themes cap them at 95% */
    .reveal iframe, .reveal video { max-width: none !important; max-height: none !important; }
    .reveal code { background: rgba(255,255,255,0.1); padding: 2px 5px; border-radius: 3px; font-family: monospace; }
    .reveal pre { background: rgba(0,0,0,0.4); padding: 12px 16px; border-radius: 6px; margin: 0 0 0.4em !important; overflow: auto; width: auto !important; box-shadow: none !important; }
    .reveal pre code { background: none; padding: 0; }
    .reveal blockquote { border-left: 3px solid rgba(255,255,255,0.3); padding-left: 16px; opacity: 0.8; margin: 0 0 0.4em !important; width: auto !important; box-shadow: none !important; font-style: normal; }
    /* reveal.js themes set a quote's first and last paragraphs inline, which puts them on one line and list markers on a list item's last line */
    .reveal blockquote p:first-child, .reveal blockquote p:last-child { display: block; }
    /* reveal.js copies a slide's classes onto its background layer, which has none of the slide's data-*: a theme's bands and pictures belong on the slide, not on that layer as well */
    .reveal .backgrounds .${SLIDE_CLASS}::before, .reveal .backgrounds .${SLIDE_CLASS}::after { content: none !important; }
    /* Footer: !important so reveal.js themes can't override it, but with
       little weight (:where), so a theme's or the deck's own stylesheet can,
       with !important of its own. Color only on the container, so the
       sections' own (inline) colors hold */
    :where(.reveal .slides section) .reveal-footer { color: ${footerColor} !important; }
    :where(.reveal .slides section) .reveal-footer,
    :where(.reveal .slides section) .reveal-footer * { font-family: ${footerFontFamily} !important; font-size: ${footerFontSize}px !important; }
    /* Top right, across from Overview: reveal's arrows have the bottom right */
    #fs-btn {
      position: fixed; top: 16px; right: 16px; z-index: 9999;
      background: rgba(0,0,0,0.5); color: white; border: 1px solid rgba(255,255,255,0.3);
      border-radius: 6px; padding: 6px 10px; cursor: pointer; font-size: 13px;
      backdrop-filter: blur(4px); transition: background 0.15s;
    }
    #fs-btn:hover { background: rgba(0,0,0,0.75); }
    :fullscreen #fs-btn, :-webkit-full-screen #fs-btn { display: none; }
    [data-expand] { transition:box-shadow 0.2s, outline 0.2s; outline:2px solid transparent; outline-offset:2px; }
    [data-expand]:hover { outline-color:rgba(99,102,241,0.6); box-shadow:0 0 16px rgba(99,102,241,0.25); }
    .expand-overlay { position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.92);z-index:10000;display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:0;transition:opacity 0.2s; }
    .expand-overlay.active { opacity:1; }
    .expand-overlay img { max-width:90vw;max-height:90vh;object-fit:contain;cursor:default;border-radius:4px; }
    .image-popup { position:fixed;z-index:10001;background:rgba(20,20,30,0.95);color:#fff;padding:12px 18px;border-radius:8px;font-family:-apple-system,sans-serif;font-size:15px;line-height:1.5;max-width:400px;box-shadow:0 8px 32px rgba(0,0,0,0.4);border:1px solid rgba(255,255,255,0.1);opacity:0;transition:opacity 0.2s;white-space:pre-wrap;pointer-events:auto; }
    .image-popup.active { opacity:1; }
    [data-popup] { transition:box-shadow 0.2s, outline 0.2s; outline:2px solid transparent; outline-offset:2px; }
    [data-popup]:hover { outline-color:rgba(251,191,36,0.5); box-shadow:0 0 12px rgba(251,191,36,0.2); }${CLICK_ACTION_CSS}${statesCss(presentation.slides)}${scrollingDeck ? SCROLLING_CSS : ''}${hasCitationMarkers(presentation) ? CITATION_CSS : ''}
    .image-caption { position:absolute;left:0;right:0;top:100%;font-size:${Number(presentation.citationFontSize) || 10}px;color:rgba(255,255,255,0.5);font-family:${cssValue(presentation.citationFontFamily) || '-apple-system,sans-serif'};line-height:1.3;padding:3px 2px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
    .image-caption a { color:rgba(255,255,255,0.5);text-decoration:underline;text-decoration-color:rgba(255,255,255,0.25); }
    .cite-sup { position:absolute;top:4px;right:4px;background:rgba(0,0,0,0.55);color:rgba(255,255,255,0.85);font-size:10px;font-weight:700;font-family:-apple-system,sans-serif;min-width:16px;height:16px;border-radius:8px;display:flex;align-items:center;justify-content:center;padding:0 4px;pointer-events:none;line-height:1; }
    .slide-citations { position:absolute;right:2px;top:0;bottom:0;z-index:890;display:flex;align-items:center;pointer-events:none; }
    .slide-citations-text { writing-mode:vertical-rl;transform:rotate(180deg);font-size:9px;color:rgba(255,255,255,0.45);font-family:-apple-system,sans-serif;line-height:1.3;white-space:nowrap; }
    .slide-citations-text a { color:rgba(255,255,255,0.45);text-decoration:underline; }
    /* Ensure fragments stay hidden until triggered */
    .reveal .slides section .fragment:not(.visible):not(.current-fragment) { opacity: 0 !important; visibility: hidden !important; }
    /* Custom fragment animations */
    .fragment.slide-up { transform:translateY(40px); transition:transform 0.5s ease, opacity 0.5s ease; }
    .fragment.slide-down { transform:translateY(-40px); transition:transform 0.5s ease, opacity 0.5s ease; }
    .fragment.slide-left { transform:translateX(40px); transition:transform 0.5s ease, opacity 0.5s ease; }
    .fragment.slide-right { transform:translateX(-40px); transition:transform 0.5s ease, opacity 0.5s ease; }
    .fragment.slide-up,.fragment.slide-down,.fragment.slide-left,.fragment.slide-right { opacity:0; }
    .fragment.slide-up.visible,.fragment.slide-down.visible,.fragment.slide-left.visible,.fragment.slide-right.visible { transform:none; opacity:1; }
    .fragment.flip-up { transform:perspective(600px) rotateX(90deg); opacity:0; transition:transform 0.6s ease, opacity 0.3s ease; }
    .fragment.flip-down { transform:perspective(600px) rotateX(-90deg); opacity:0; transition:transform 0.6s ease, opacity 0.3s ease; }
    .fragment.flip-up.visible,.fragment.flip-down.visible { transform:none; opacity:1; }
    /* Laser pointer / spotlight */
    #laser-dot { position:fixed;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle,#ff0000 0%,#ff0000 60%,rgba(255,0,0,0.4) 100%);box-shadow:0 0 8px 2px rgba(255,0,0,0.6);pointer-events:none;z-index:99999;display:none;transform:translate(-50%,-50%); }
    #spotlight-overlay { position:fixed;top:0;left:0;width:100vw;height:100vh;pointer-events:none;z-index:99998;display:none; }
    /* Slide overview panel */
    #overview-toggle { position:fixed;top:16px;left:16px;z-index:9999;background:rgba(0,0,0,0.5);color:white;border:1px solid rgba(255,255,255,0.3);border-radius:6px;padding:6px 10px;cursor:pointer;font-size:13px;backdrop-filter:blur(4px);transition:background 0.15s; }
    #overview-toggle:hover { background:rgba(0,0,0,0.75); }
    :fullscreen #overview-toggle, :-webkit-full-screen #overview-toggle { display:none; }
    #overview-panel { position:fixed;top:0;left:0;bottom:0;z-index:9998;background:rgba(15,15,25,0.95);backdrop-filter:blur(8px);border-right:1px solid rgba(255,255,255,0.1);transform:translateX(-100%);transition:transform 0.25s ease;overflow:hidden;display:flex;flex-direction:column; }
    #overview-panel.open { transform:translateX(0); }
    #overview-panel .ov-header { padding:12px 16px;font-size:12px;color:rgba(255,255,255,0.5);font-family:-apple-system,sans-serif;border-bottom:1px solid rgba(255,255,255,0.08);flex-shrink:0;display:flex;align-items:center;justify-content:space-between; }
    #overview-panel .ov-body { flex:1;overflow:auto;padding:10px; }
    #overview-panel .ov-body.linear { display:flex;flex-direction:column;gap:8px;width:180px; }
    #overview-panel .ov-body.sections { display:flex;flex-direction:row;gap:16px;min-width:min-content;padding:10px 14px; }
    #overview-panel .ov-section-col { display:flex;flex-direction:column;gap:8px;min-width:140px; }
    #overview-panel .ov-section-label { font-size:10px;color:rgba(255,255,255,0.45);font-family:-apple-system,sans-serif;text-transform:uppercase;letter-spacing:0.04em;padding:0 4px 4px;border-bottom:1px solid rgba(255,255,255,0.08);margin-bottom:4px;white-space:nowrap; }
    #overview-panel .ov-thumb { position:relative;border-radius:4px;overflow:hidden;cursor:pointer;border:2px solid transparent;transition:border-color 0.15s,box-shadow 0.15s;flex-shrink:0; }
    #overview-panel .ov-thumb:hover { border-color:rgba(99,102,241,0.5);box-shadow:0 0 8px rgba(99,102,241,0.2); }
    #overview-panel .ov-thumb.active { border-color:rgba(99,102,241,0.9);box-shadow:0 0 12px rgba(99,102,241,0.35); }
    #overview-panel .ov-thumb-num { position:absolute;top:3px;left:3px;font-size:9px;color:rgba(255,255,255,0.7);background:rgba(0,0,0,0.6);padding:1px 4px;border-radius:3px;font-family:-apple-system,sans-serif;z-index:2; }
  </style>${themeStyleTag(theme, presentation.themeColors)}${themeCssTag(presentation.themeCss)}${presentation.customCSS ? `\n  <style>\n${sanitizeCustomCSS(presentation.customCSS)}\n  </style>` : ''}
${offersData ? deckDatasetsScript(deckData.datasets) : ''}${hasHtmlEmbeds(presentation) ? EMBED_PROBLEMS_SCRIPT : ''}
</head>
<body>
  <div class="${['reveal', deckThemeClass(theme)].filter(Boolean).join(' ')}">
    <div class="slides">
${slidesHtml}
    </div>
  </div>${graphSharedHtml(graphParts)}
  <button id="fs-btn" title="${escapeHtml(words['controls.fullscreenTitle'])}" onclick="document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen()">&#x26F6; ${escapeHtml(words['controls.fullscreen'])}</button>
  <button id="overview-toggle" title="${escapeHtml(words['controls.overviewTitle'])}">&#x25A6; ${escapeHtml(words['controls.overview'])}</button>
  <div id="overview-panel"><div class="ov-header"><span>${escapeHtml(words['controls.slides'])}</span><span id="ov-count"></span></div><div class="ov-body ${sanitizeAttr(presentation.overviewLayout || 'linear')}" id="ov-body"></div></div>${langMenuHtml(opts.langMenu, words)}
  <div id="laser-dot"></div>
  <canvas id="spotlight-overlay"></canvas>
  <script src="${libUrl('reveal.js', 'dist/reveal.js')}"></script>
  <script src="${libUrl('reveal.js', 'plugin/notes/notes.js')}"></script>
  <script src="${libUrl('reveal.js', 'plugin/highlight/highlight.js')}"></script>
  <script src="${libUrl('katex', 'dist/katex.min.js')}"></script>
  <script src="${libUrl('katex', 'dist/contrib/mhchem.min.js')}"></script>
  <script>
${ADDRESS_GUARD_SCRIPT}${svgLabelsScript(slidesHtml)}
    var _customTransitions = ['differential-rotation'];
    var _globalTransition = ${scriptValue(presentation.transition || 'slide')};
    var _isGlobalCustom = _customTransitions.indexOf(_globalTransition) !== -1;
    Reveal.initialize({
      hash: true,
      width: ${slideW},
      height: ${slideH},
      margin: 0,
      minScale: 0,
      maxScale: 10,
      center: false,
      transition: _isGlobalCustom ? 'none' : _globalTransition,
      autoAnimateStyles: ['opacity', 'color', 'background-color', 'padding', 'font-size', 'line-height', 'letter-spacing', 'border-width', 'border-color', 'border-radius', 'outline', 'outline-offset', 'rotate'],
      plugins: [ RevealNotes, RevealHighlight, ${SCROLL_VIEW_PLUGIN} ]
    });
    Reveal.on('ready', function() {
      document.querySelectorAll('span[data-math-latex]').forEach(function(el) {
        try {
          katex.render(el.getAttribute('data-math-latex'), el, {
            displayMode: el.getAttribute('data-math-display') === 'true',
            throwOnError: false
          });
        } catch(e) {}
      });
      document.querySelectorAll('[data-latex-block]').forEach(function(el) {
        try {
          var target = el.querySelector('.katex-block') || el;
          katex.render(el.getAttribute('data-latex-block'), target, {
            displayMode: true,
            throwOnError: false
          });
        } catch(e) {
          var target = el.querySelector('.katex-block') || el;
          target.textContent = e.message;
          target.style.color = '#f87171';
        }
      });
    });

    // ── Element entry animations ──────────────────────────────────────────────
    // Web Animations on translate, scale and opacity, from each preset's start
    // to the element's own style: its rotation, and anything else set on it,
    // stays as it is, and nothing is left on the element afterwards.
    var OUT2 = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)', OUT3 = 'cubic-bezier(0.215, 0.61, 0.355, 1)', BACK = 'cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    var ENTRY_PRESETS = {
      fadeIn:     [OUT2, { opacity: 0 }],
      fadeUp:     [OUT3, { opacity: 0, translate: '0 48px' }],
      fadeDown:   [OUT3, { opacity: 0, translate: '0 -48px' }],
      fadeLeft:   [OUT3, { opacity: 0, translate: '48px 0' }],
      fadeRight:  [OUT3, { opacity: 0, translate: '-48px 0' }],
      zoomIn:     [BACK, { opacity: 0, scale: '0.7' }],
      zoomOut:    [OUT2, { opacity: 0, scale: '1.3' }],
      slideUp:    [OUT3, { translate: '0 560px' }],
      slideDown:  [OUT3, { translate: '0 -560px' }],
      slideLeft:  [OUT3, { translate: '980px 0' }],
      slideRight: [OUT3, { translate: '-980px 0' }],
      flipX:      [OUT2, { opacity: 0, transform: 'perspective(600px) rotateX(90deg)' }, { transform: 'perspective(600px) rotateX(0deg)' }],
      flipY:      [OUT2, { opacity: 0, transform: 'perspective(600px) rotateY(90deg)' }, { transform: 'perspective(600px) rotateY(0deg)' }],
    };
    function runSlideAnimations(slide) {
      if (!slide) return;
      slide.querySelectorAll('[data-enter]').forEach(function(el) {
        var preset = ENTRY_PRESETS[el.getAttribute('data-enter')];
        if (!preset || !el.animate) return;
        var from = Object.assign({ offset: 0 }, preset[1]);
        if (el._entry) el._entry.cancel();
        el._entry = el.animate(preset[2] ? [from, preset[2]] : [from], {
          duration: parseFloat(el.getAttribute('data-enter-duration') || 600),
          delay: parseFloat(el.getAttribute('data-enter-delay') || 0),
          easing: preset[0],
          fill: 'backwards',
        });
      });
    }
    Reveal.on('ready',        function(e) { runSlideAnimations(e.currentSlide); });
    Reveal.on('slidechanged', function(e) { runSlideAnimations(e.currentSlide); });

    // Dispatch resize into HTML/p5 iframes when their slide becomes active,
    // so D3 figures that use window.addEventListener('resize', ...) re-render.
    function notifyIframes(slide) {
      if (!slide) return;
      slide.querySelectorAll('iframe').forEach(function(fr) {
        try { fr.contentWindow.dispatchEvent(new Event('resize')); }
        catch(ex) { try { fr.contentWindow.postMessage('parallax-resize', '*'); } catch(ex2) {} }
      });
    }
    Reveal.on('ready',        function(e) { notifyIframes(e.currentSlide); });
    Reveal.on('slidechanged', function(e) { notifyIframes(e.currentSlide); });

    // ── Custom transitions (differential rotation) ───────────────────────
    (function() {
      var prevH = 0, prevV = 0;
      Reveal.on('ready', function(e) { prevH = e.indexh || 0; prevV = e.indexv || 0; });
      Reveal.on('slidechanged', function(e) {
        var prev = e.previousSlide;
        var transName = null;
        if (prev && prev.getAttribute('data-custom-transition'))
          transName = prev.getAttribute('data-custom-transition');
        else if (_isGlobalCustom)
          transName = _globalTransition;
        var dir = 1;
        if ((e.indexh || 0) < prevH || ((e.indexh || 0) === prevH && (e.indexv || 0) < prevV)) dir = -1;
        prevH = e.indexh || 0;
        prevV = e.indexv || 0;
        if (transName === 'differential-rotation') drTransition(dir);
      });
      function drTransition(dir) {
        var N = 16;
        var vw = window.innerWidth, vh = window.innerHeight;
        var bh = vh / N;
        var BAUHAUS = ['#CC0000', '#003399', '#FFCC00'];
        var overlay = document.createElement('div');
        overlay.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:9998;pointer-events:none;overflow:hidden;';
        var pending = N;
        for (var i = 0; i < N; i++) {
          var band = document.createElement('div');
          band.style.cssText = 'position:absolute;left:0;width:100%;background:#000;box-sizing:border-box;';
          band.style.top = (i * bh) + 'px';
          band.style.height = (bh + 0.5) + 'px';
          if (i < N - 1) {
            band.style.borderBottom = '1.5px solid ' + BAUHAUS[i % 3];
          }
          overlay.appendChild(band);
          var lat = Math.PI * ((i + 0.5) / N - 0.5);
          var cos2 = Math.cos(lat); cos2 = cos2 * cos2;
          var dur = 0.4 + 1.0 * (1 - cos2);
          band.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + (dir * (vw + 20)) + 'px)' }], {
            duration: dur * 1000, easing: 'linear', fill: 'forwards'
          }).onfinish = function() { pending--; if (pending <= 0) overlay.remove(); };
        }
        document.body.appendChild(overlay);
      }
    })();

    // ── Image click interactions (popup + expand) ─────────────────────
    (function() {
      function dismissAll() {
        var p = document.querySelector('.image-popup');
        if (p) { p.classList.remove('active'); setTimeout(function() { p.remove(); }, 200); }
        var ov = document.querySelector('.expand-overlay');
        if (ov) { ov.classList.remove('active'); setTimeout(function() { ov.remove(); }, 200); }
      }
      function showPopup(el, anchor) {
        var old = document.querySelector('.image-popup');
        if (old) old.remove();
        var text = el.getAttribute('data-popup');
        var pos = el.getAttribute('data-popup-pos') || 'below';
        var fs = el.getAttribute('data-popup-fs') || '15';
        var rect = anchor.getBoundingClientRect();
        var p = document.createElement('div');
        p.className = 'image-popup';
        p.textContent = text;
        p.style.fontSize = fs + 'px';
        if (pos === 'center') {
          p.style.left = (rect.left + rect.width/2) + 'px';
          p.style.top = (rect.top + rect.height/2) + 'px';
          p.style.transform = 'translate(-50%,-50%)';
        } else if (pos === 'side') {
          p.style.top = (rect.top + rect.height/2) + 'px';
          if (rect.right + 320 < window.innerWidth) {
            p.style.left = (rect.right + 12) + 'px';
            p.style.transform = 'translateY(-50%)';
          } else {
            p.style.left = (rect.left - 12) + 'px';
            p.style.transform = 'translate(-100%,-50%)';
          }
        } else {
          p.style.left = (rect.left + rect.width/2) + 'px';
          p.style.top = (rect.bottom + 12) + 'px';
          p.style.transform = 'translateX(-50%)';
        }
        document.body.appendChild(p);
        requestAnimationFrame(function() { p.classList.add('active'); });
      }
      document.addEventListener('click', function(e) {
        if (e.target.closest('.image-popup')) return;
        var ov = e.target.closest('.expand-overlay');
        if (ov) {
          if (e.target.tagName === 'IMG') return;
          dismissAll(); return;
        }
        var el = e.target.closest('[data-popup],[data-expand]');
        if (!el) { dismissAll(); return; }
        e.stopPropagation();
        dismissAll();
        var hasPopup = el.hasAttribute('data-popup');
        var hasExpand = el.hasAttribute('data-expand');
        var img = el.querySelector('img');
        if (hasExpand && img) {
          var overlay = document.createElement('div');
          overlay.className = 'expand-overlay';
          var big = document.createElement('img');
          big.src = img.src;
          big.onclick = function(ev) { ev.stopPropagation(); };
          overlay.appendChild(big);
          document.body.appendChild(overlay);
          requestAnimationFrame(function() {
            overlay.classList.add('active');
            if (hasPopup) showPopup(el, big);
          });
        } else if (hasPopup) {
          showPopup(el, el);
        }
      });
      document.addEventListener('keydown', function(e) { if (e.key === 'Escape') dismissAll(); });
    })();
${CLICK_ACTION_SCRIPT}${hasShrinkText(presentation) ? SHRINK_FIT_SCRIPT : ''}${scrollingDeck ? SCROLLING_SCRIPT : ''}${hasGraphs(presentation) ? GRAPH_DECK_SCRIPT : ''}${hasHtmlEmbeds(presentation) ? EMBED_KEYS_SCRIPT + HTML_EMBED_DECK_SCRIPT : ''}${hasEquations(presentation) ? equationDeckScript() : ''}${hasFeynman(presentation) || hasCircuits(presentation) || hasLogic(presentation) || hasFreebody(presentation) || hasVenn(presentation) || hasTiming(presentation) || hasGantt(presentation) || hasChart(presentation) || hasMusic(presentation) || hasOptics(presentation) ? diagramDeckScript() : ''}${hasMusic(presentation) ? musicDeckScript() : ''}${hasViewers(presentation) ? viewerDeckScript() : ''}${hasPeriodic(presentation) ? periodicDeckScript() : ''}${hasNeuralNet(presentation) ? neuralNetDeckScript() : ''}${hasGeometry(presentation) ? geometryDeckScript() : ''}${hasHarmonics(presentation) ? harmonicsDeckScript() : ''}${pollDeckScript(presentation, opts.live, pollMode === 'presenter' ? pollGraphs(presentation) : [], words)}${(presentation.slides || []).some(s => (s.elements || []).some(el => el.type === 'graph' || el.type === 'model' || el.type === 'molecule')) ? EMBED_SCALE_SCRIPT : ''}

${(() => {
  const overviewLayout = presentation.overviewLayout || 'linear'
  const colsData = columns.map((colSlides, h) => colSlides.map((slide, v) => {
    const flatIdx = presentation.slides.indexOf(slide)
    return { h, v, flatIdx, section: slide.section || '' }
  }))
  const flatSlides = colsData.flat()
  return `
    // ── Slide overview panel ──────────────────────────────────────────
    (function() {
      var LAYOUT = ${scriptValue(overviewLayout)};
      var SLIDES = ${scriptValue(flatSlides)};
      var panel = document.getElementById('overview-panel');
      var body = document.getElementById('ov-body');
      var toggle = document.getElementById('overview-toggle');
      var countEl = document.getElementById('ov-count');
      var thumbs = [];
      var THUMB_W = LAYOUT === 'sections' ? 130 : 150;
      var slideW = ${slideW}, slideH = ${slideH};
      var thumbH = Math.round(THUMB_W * slideH / slideW);
      var isOpen = false;
      var lazyFrames = [];

      countEl.textContent = SLIDES.length;

      function buildThumbnails() {
        var allSections = document.querySelectorAll('.reveal .slides > section');
        var slideEls = [];
        allSections.forEach(function(sec) {
          var nested = sec.querySelectorAll(':scope > section');
          if (nested.length > 0) {
            nested.forEach(function(s) { slideEls.push(s); });
          } else {
            slideEls.push(sec);
          }
        });

        if (LAYOUT === 'sections') {
          var groups = {};
          var order = [];
          SLIDES.forEach(function(s, i) {
            var key = s.section || ${jsString(words['controls.noSection'])};
            if (!groups[key]) { groups[key] = []; order.push(key); }
            groups[key].push({ meta: s, idx: i, el: slideEls[i] });
          });
          order.forEach(function(key) {
            var col = document.createElement('div');
            col.className = 'ov-section-col';
            var label = document.createElement('div');
            label.className = 'ov-section-label';
            label.textContent = key;
            col.appendChild(label);
            groups[key].forEach(function(item) {
              col.appendChild(makeThumb(item.meta, item.idx, item.el));
            });
            body.appendChild(col);
          });
        } else {
          SLIDES.forEach(function(s, i) {
            body.appendChild(makeThumb(s, i, slideEls[i]));
          });
        }
      }

      function makeThumb(meta, idx, srcEl) {
        var wrap = document.createElement('div');
        wrap.className = 'ov-thumb';
        wrap.style.width = THUMB_W + 'px';
        wrap.style.height = thumbH + 'px';
        var num = document.createElement('div');
        num.className = 'ov-thumb-num';
        num.textContent = idx + 1;
        wrap.appendChild(num);
        if (srcEl) {
          var clone = srcEl.cloneNode(true);
          // A picture only: its clickable and hoverable copies can't be tabbed to
          clone.setAttribute('inert', '');
          clone.setAttribute('aria-hidden', 'true');
          clone.style.cssText = 'position:absolute;top:0;left:0;width:' + slideW + 'px;height:' + slideH + 'px;transform:scale(' + (THUMB_W/slideW) + ');transform-origin:top left;pointer-events:none;overflow:hidden;';
          clone.querySelectorAll('.reveal-footer, [data-iv-ui]').forEach(function(f) { f.remove(); });
          // Graphs and HTML embeds stay, drawn when the panel first opens (and
          // kept out of the deck's own scripts for them); other embeds, a box
          clone.querySelectorAll('iframe').forEach(function(f) {
            if ((f.hasAttribute('data-graph-id') || f.hasAttribute('data-html-embed')) && f.hasAttribute('srcdoc') && lazyFrames.length < 40) {
              f.setAttribute('data-ov-srcdoc', f.getAttribute('srcdoc'));
              ['srcdoc', 'data-graph-id', 'data-html-embed', 'data-deck-scale', 'id'].forEach(function(a) { f.removeAttribute(a); });
              f.setAttribute('tabindex', '-1');
              lazyFrames.push(f);
            } else {
              var box = document.createElement('div');
              box.style.cssText = 'width:100%;height:100%;background:rgba(128,128,128,0.18);border-radius:6px;';
              f.replaceWith(box);
            }
          });
          clone.querySelectorAll('video').forEach(function(v) { v.pause(); v.removeAttribute('autoplay'); });
          // As the slide ends up: every fragment shown, and every step of its
          // diagrams and charts (diagramCore's parts, captions and spans)
          clone.querySelectorAll('.fragment').forEach(function(el) { el.classList.add('visible'); el.classList.remove('current-fragment'); });
          clone.querySelectorAll('.pxfx-part').forEach(function(el) { el.classList.remove('pxfx-off', 'pxfx-past', 'pxfx-new'); });
          var caps = clone.querySelectorAll('[data-fx-cap]'), lastCap = -1;
          caps.forEach(function(el) { lastCap = Math.max(lastCap, +el.getAttribute('data-fx-cap')); });
          caps.forEach(function(el) { el.classList.toggle('pxfx-off', +el.getAttribute('data-fx-cap') !== lastCap); });
          clone.querySelectorAll('[data-fx-in]').forEach(function(el) { var r = el.getAttribute('data-fx-in').split('-'); el.classList.toggle('pxfx-off', r[1] !== ''); });
          // Its own ids: an SVG's masks, clips and gradients (url(#id), href="#id")
          // would otherwise come from the slide itself, hidden when not current
          var ids = {};
          clone.querySelectorAll('[id]').forEach(function(el) { ids[el.id] = el.id + '-ov' + idx; el.id = ids[el.id]; });
          if (Object.keys(ids).length) {
            var refs = ['mask', 'clip-path', 'fill', 'stroke', 'filter', 'marker-start', 'marker-mid', 'marker-end', 'href', 'xlink:href', 'style'];
            clone.querySelectorAll('*').forEach(function(el) {
              refs.forEach(function(a) {
                var v = el.getAttribute(a);
                if (!v || v.indexOf('#') < 0) return;
                var nv = v.replace(/url[(]["']?#([^"')]+)["']?[)]/g, function(m, id) { return ids[id] ? 'url(#' + ids[id] + ')' : m; });
                if ((a === 'href' || a === 'xlink:href') && nv.charAt(0) === '#' && ids[nv.slice(1)]) nv = '#' + ids[nv.slice(1)];
                if (nv !== v) el.setAttribute(a, nv);
              });
            });
          }
          wrap.appendChild(clone);
        }
        // The slide's background, which Reveal draws in a layer of its own
        // rather than on the slide: the slide's background element, or the deck's
        var bgEl = Reveal.getSlideBackground && Reveal.getSlideBackground(meta.h, meta.v);
        var bgs = [bgEl && bgEl.querySelector('.slide-background-content'), bgEl, document.querySelector('.reveal-viewport'), document.body];
        var color = '', image = '', size = '', position = '';
        for (var bi = 0; bi < bgs.length; bi++) {
          if (!bgs[bi]) continue;
          var cs = getComputedStyle(bgs[bi]);
          if (!image && cs.backgroundImage && cs.backgroundImage !== 'none') { image = cs.backgroundImage; size = cs.backgroundSize; position = cs.backgroundPosition; }
          if (!color && cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') color = cs.backgroundColor;
        }
        var lazyImage = srcEl && srcEl.getAttribute('data-background-image');
        if (!image && lazyImage) { image = 'url("' + lazyImage.replace(/"/g, '%22') + '")'; size = srcEl.getAttribute('data-background-size') || 'cover'; position = srcEl.getAttribute('data-background-position') || 'center'; }
        if (!image && srcEl && srcEl.getAttribute('data-background-gradient')) image = srcEl.getAttribute('data-background-gradient');
        wrap.style.backgroundColor = color || 'rgba(30,30,46,0.8)';
        if (image) { wrap.style.backgroundImage = image; wrap.style.backgroundSize = size || 'cover'; wrap.style.backgroundPosition = position || 'center'; }
        wrap.onclick = function() { Reveal.slide(meta.h, meta.v); updateActive(); };
        thumbs.push({ el: wrap, h: meta.h, v: meta.v });
        return wrap;
      }

      function updateActive() {
        var state = Reveal.getIndices();
        thumbs.forEach(function(t) {
          if (t.h === state.h && t.v === state.v) t.el.classList.add('active');
          else t.el.classList.remove('active');
        });
        // The current slide's thumbnail into view, scrolling the panel alone:
        // scrollIntoView scrolls every box around it too, and so a page this
        // deck is embedded in, down to the deck, as it loads
        var active = body.querySelector('.ov-thumb.active');
        if (!active || !isOpen) return;
        var r = active.getBoundingClientRect(), b = body.getBoundingClientRect();
        if (r.top < b.top) body.scrollTop -= b.top - r.top;
        else if (r.bottom > b.bottom) body.scrollTop += r.bottom - b.bottom;
        if (r.left < b.left) body.scrollLeft -= b.left - r.left;
        else if (r.right > b.right) body.scrollLeft += r.right - b.right;
      }

      function togglePanel() {
        isOpen = !isOpen;
        if (isOpen) panel.classList.add('open');
        else panel.classList.remove('open');
        if (isOpen && lazyFrames.length) {
          lazyFrames.forEach(function(f) { f.setAttribute('srcdoc', f.getAttribute('data-ov-srcdoc')); f.removeAttribute('data-ov-srcdoc'); });
          lazyFrames = [];
        }
        if (isOpen) updateActive();
      }

      toggle.onclick = togglePanel;
      document.addEventListener('keydown', function(e) {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        if (e.key === 'g' || e.key === 'G') { e.preventDefault(); togglePanel(); }
      });

      Reveal.on('ready', function() { buildThumbnails(); updateActive(); });
      Reveal.on('slidechanged', function() { updateActive(); });
    })();
`
})()}
${laserPointer !== 'off' ? `
    // ── Laser pointer / spotlight ────────────────────────────────────
    (function() {
      var mode = ${scriptValue(laserPointer)};
      var active = false;
      var dot = document.getElementById('laser-dot');
      var canvas = document.getElementById('spotlight-overlay');
      var ctx = canvas.getContext('2d');
      var mx = 0, my = 0;

      function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; if (active && mode === 'spotlight') drawSpotlight(); }
      window.addEventListener('resize', resize);
      resize();

      function drawSpotlight() {
        var w = canvas.width, h = canvas.height;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fillRect(0, 0, w, h);
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        var grad = ctx.createRadialGradient(mx, my, 0, mx, my, 120);
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(0.7, 'rgba(0,0,0,0.9)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(mx, my, 120, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      document.addEventListener('mousemove', function(e) {
        mx = e.clientX; my = e.clientY;
        if (!active) return;
        if (mode === 'dot') { dot.style.left = mx + 'px'; dot.style.top = my + 'px'; }
        else { drawSpotlight(); }
      });

      document.addEventListener('keydown', function(e) {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        if (e.key === 'l' || e.key === 'L') {
          e.preventDefault();
          active = !active;
          if (mode === 'dot') { dot.style.display = active ? 'block' : 'none'; }
          else { canvas.style.display = active ? 'block' : 'none'; if (active) drawSpotlight(); }
        }
      });
    })();
` : ''}
${showTimeWidget ? `
    // Time widget (clock or timer)
    (function() {
      var mode = ${scriptValue(footerTimeMode)};
      var timerDur = ${timerDuration} * 60;
      var timerStart = Date.now();
      function pad(n) { return n < 10 ? '0' + n : '' + n; }
      function fmt() {
        if (mode === 'clock12') return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
        if (mode === 'clock24') return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
        var elapsed = Math.floor((Date.now() - timerStart) / 1000);
        var secs = mode === 'timer-down' ? Math.max(0, timerDur - elapsed) : elapsed;
        var h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), s = secs % 60;
        return h > 0 ? h + ':' + pad(m) + ':' + pad(s) : pad(m) + ':' + pad(s);
      }
      function update() { document.querySelectorAll('.reveal-time-widget').forEach(function(el) { el.textContent = fmt(); }); }
      update();
      setInterval(update, 1000);
    })();
` : ''}
  </script>
${opts.annotate ? annotationScript(presentation, opts.annotate.set, words) : ''}
${opts.bridge ? DECK_BRIDGE_SCRIPT : ''}
</body>
</html>`
}

// The drawing layer's source, started once reveal.js is ready
function annotationScript(presentation, set, words = viewerWords('en')) {
  const config = {
    set, message: ANNOTATION_MESSAGE, origin: globalThis.location?.origin || '*',
    slideW: presentation.slideWidth || 960, slideH: presentation.slideHeight || 540,
    // The toolbar's words, in the viewer's language
    words: wordsUnder(words, 'annotate'),
    lang: words._lang,
  }
  // Written into a <script>: no "</script>" or "<!--" can come from the data
  const json = JSON.stringify(config).replace(/</g, '\\u003c')
  return `  <script>
  (function () {
    var start = function () { (${installAnnotations.toString()})(${json}) }
    if (Reveal.isReady()) start(); else Reveal.on('ready', start)
  })()
  </script>`
}

// Whether a deck has text that shrinks to fit (utils/shrinkFit.js)
function hasShrinkText(presentation) {
  return (presentation.slides || []).some(s => (s.elements || []).some(el => el.type === 'text' && el.sizeMode === 'shrink' && !isEmptyPlaceholder(el)))
}

function getBackgroundAttrs(bg) {
  if (!bg) return ''
  if (bg.type === 'color' && bg.color) return ` data-background-color="${sanitizeAttr(bg.color)}"`
  if (bg.type === 'image' && bg.image) return ` data-background-image="${absoluteSrc(sanitizeUrl(bg.image))}" data-background-size="${sanitizeAttr(bg.size || 'cover')}" data-background-position="${sanitizeAttr(bg.position || 'center')}"`
  if (bg.type === 'gradient' && bg.gradient) return ` data-background-gradient="${sanitizeAttr(bg.gradient)}"`
  return ''
}

// A string as a single-quoted literal in a page's inline script
function jsString(str) {
  return "'" + String(str).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/</g, '\\u003c') + "'"
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function downloadHTML(presentation) {
  const html = generateRevealHTML(presentation)
  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${(presentation.title || 'presentation').replace(/[^a-z0-9]/gi, '_')}.html`
  a.click()
  URL.revokeObjectURL(url)
}

export function downloadSlideHTML(presentation, slideIndex) {
  const slide = presentation.slides[slideIndex]
  if (!slide) return
  const singleSlide = { ...presentation, slides: [slide] }
  const html = generateRevealHTML(singleSlide)
  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  const title = (presentation.title || 'slide').replace(/[^a-z0-9]/gi, '_')
  a.download = `${title}_slide_${slideIndex + 1}.html`
  a.click()
  URL.revokeObjectURL(url)
}

export function previewSlideInWindow(presentation, slideIndex) {
  const slide = presentation.slides[slideIndex]
  if (!slide) return
  const singleSlide = { ...presentation, slides: [slide] }
  openDeckWindow(localizeLibraries(generateRevealHTML(singleSlide)), { title: presentation.title })
}

// ─── PDF export (print-ready HTML, one page per fragment state) ───────────────

// A page's background: the slide's own, or the theme's
function getBgPrintStyle(bg, theme, colors = null) {
  const themed = cssText(themeBackgroundStyle(theme, colors))
  if (!bg || bg.type === 'none') return themed
  if (bg.type === 'color') return bg.color ? `background-color:${bg.color};` : themed
  if (bg.type === 'gradient') return bg.gradient ? `background:${bg.gradient};` : themed
  if (bg.type === 'image' && bg.image) {
    const src = absoluteSrc(bg.image)
    return `background-image:url('${src}');background-size:${bg.size || 'cover'};background-position:${bg.position || 'center'};`
  }
  return themed
}

export function generatePrintHTML(presentation, opts = {}) {
  const words = viewerWords(opts.locale || 'en')
  const fill = (text, parts) => text.replace(/\{(\w+)\}/g, (all, name) => (name in parts ? parts[name] : all))
  // Numbers: they're written into pages' scripts and styles
  const slideW = Number(presentation.slideWidth) || 960
  const slideH = Number(presentation.slideHeight) || 540
  const baseFont = deckTextFont(presentation.globalFont, presentation.theme)
  const globalFont = baseFont ? withLangFont(baseFont, presentation.lang) : ''
  const textDir = textDirAttr(presentation)
  const bodySize = bodySizeStyle(deckTextStyles(presentation.textStyles, presentation.theme))
  const headingCss = textStyleCss(deckTextStyles(presentation.textStyles, presentation.theme), '.slide-page')
  const pageClass = ['slide-page', SLIDE_CLASS, deckThemeClass(presentation.theme)].filter(Boolean).join(' ')
  const theme = presentation.theme || 'black'
  const showFooter = presentation.showFooter || false
  const showPageNumbers = presentation.showPageNumbers || false
  const footerTimeMode = presentation.footerTimeMode || 'none'
  const showTimeWidget = footerTimeMode !== 'none'
  const pageNumberFormat = presentation.pageNumberFormat || 'c/t'
  const codeTheme = presentation.codeTheme || 'monokai'
  const footerFontSize = presentation.footerFontSize || 14
  const footerFontFamily = presentation.footerFontFamily || '-apple-system,sans-serif'
  const footerColor = presentation.footerColor || 'rgba(255,255,255,0.65)'
  const footerMode = presentation.footerMode || 'basic'
  const sequenceSections = presentation.sequenceSections || []
  const footerInactiveColor = presentation.footerInactiveColor || 'rgba(255,255,255,0.25)'
  const printTimeLabel = (() => {
    if (!showTimeWidget) return ''
    if (footerTimeMode === 'clock12') return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
    if (footerTimeMode === 'clock24') return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
    const dur = (presentation.timerDuration ?? 20) * 60
    const m = Math.floor(dur / 60), s = dur % 60
    return footerTimeMode === 'timer-down' ? `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : '00:00'
  })()

  // Expand each slide into one page per fragment step (initial + one per unique index).
  // A scrolling slide has a page per screen instead, with its fragments shown.
  const pages = []
  let printPageCounter = 0
  presentation.slides.forEach((slide, slideIndex) => {
    const screens = getScreenCount(slide, slideW, slideH)
    if (screens > 1) {
      for (let screen = 0; screen < screens; screen++) pages.push({ slide, slideIndex, maxIdx: Infinity, screen, first: screen === 0 })
      return
    }
    const fragIndices = [...new Set([
      ...(slide.elements || []).filter(el => el.fragment).map(el => el.fragmentIndex || 1),
      ...stateSteps(slide).map(([step]) => step),
      ...(slide.elements || []).flatMap(el => equationSteps(el).map(([step]) => step)),
      ...(slide.elements || []).flatMap(el => feynmanSteps(el).map(([step]) => step)),
      ...(slide.elements || []).flatMap(el => circuitSteps(el).map(([step]) => step)),
      ...(slide.elements || []).flatMap(el => logicSteps(el).map(([step]) => step)),
      ...(slide.elements || []).flatMap(el => freebodySteps(el).map(([step]) => step)),
      ...(slide.elements || []).flatMap(el => vennSteps(el).map(([step]) => step)),
      ...(slide.elements || []).flatMap(el => timingSteps(el).map(([step]) => step)),
      ...(slide.elements || []).flatMap(el => ganttSteps(el).map(([step]) => step)),
      ...(slide.elements || []).flatMap(el => chartSteps(el).map(([step]) => step)),
      ...(slide.elements || []).flatMap(el => musicSteps(el).map(([step]) => step)),
      ...(slide.elements || []).flatMap(el => viewerSteps(el).map(([step]) => step)),
      ...(slide.elements || []).flatMap(el => opticsSteps(el).map(([step]) => step)),
      ...(slide.elements || []).flatMap(el => neuralNetSteps(el).map(([step]) => step)),
      ...(slide.elements || []).flatMap(el => geometrySteps(el).map(([step]) => step)),
      ...(slide.elements || []).flatMap(el => periodicSteps(el).map(([step]) => step)),
      ...(slide.elements || []).flatMap(el => harmonicsSteps(el).map(([step]) => step)),
      ...(slide.elements || []).filter(el => el.type === 'poll').flatMap(el => pollStepNumbers(el)),
    ])].sort((a, b) => a - b)
    pages.push({ slide, slideIndex, maxIdx: -Infinity, first: true })           // initial: no fragments
    fragIndices.forEach(idx => pages.push({ slide, slideIndex, maxIdx: idx }))
  })
  const totalPages = pages.length

  const citations = buildCitationIndex(presentation)
  const graphParts = graphShared(pages.map(p => p.slide))
  const pagesHtml = pages.map(({ slide, slideIndex, maxIdx, screen, first }, pageIndex) => {
    // As the slide opens: fragments up to this step, without what a click
    // shows, and each element in its first state or the one a step put it in
    const stepped = statesAtStep(slide, maxIdx)
    const stateOnPage = el => stepped.has(el.id) ? stepped.get(el.id) : el.initialState
    const hiddenOnPage = el => (el.fragment && (el.fragmentIndex || 1) > maxIdx) || !!el.startHidden || hiddenByState(el, stateOnPage(el))
    const canvasH = getCanvasHeight(slide, slideH)
    const canvasW = getCanvasWidth(slide, slideW, slideH)
    const axis = scrollAxis(slide, slideW, slideH)
    const scrolling = axis !== null
    const canvasBg = scrolling ? canvasBackgroundStyle(slide.background, absoluteSrc) : ''
    const bgStyle = canvasBg ? getBgPrintStyle(null, theme, presentation.themeColors) : getBgPrintStyle(slide.background, theme, presentation.themeColors)
    const palette = slidePalette(slide, theme, presentation.themeColors)

    const sortedElements = (slide.elements || [])
      .filter(el => !isEmptyPlaceholder(el))
      .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
    const renderedElements = sortedElements
      .map(base => {
        const isHidden = hiddenOnPage(base)
        const el = withState(base, stateOnPage(base))
        const borderRadiusStyleP = (el.type === 'image' || el.type === 'code') && el.borderRadius ? `border-radius:${el.borderRadius}px;` : ''
        const rotationStyleP = el.rotation ? `transform:rotate(${el.rotation}deg);` : ''
        const style = `position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;z-index:${el.zIndex || 1};overflow:hidden;box-sizing:border-box;${borderRadiusStyleP}${rotationStyleP}`
        const vis = isHidden ? 'visibility:hidden;' : ''
        if (el.type === 'text') {
          const spacingStyle = `${globalFont ? `font-family:${globalFont};` : ''}${bodySize}line-height:${el.lineHeight ?? 1.5};${el.letterSpacing ? `letter-spacing:${el.letterSpacing}px;` : ''}${el.wordSpacing ? `word-spacing:${el.wordSpacing}px;` : ''}`
          const content = resolveCitationsInHtml(el.content || '', citations.labelByKey)
          const textHook = ` class="${TEXT_CLASS}"${placeholderAttr(el)}`
          if (el.sizeMode === 'shrink') return `<div${textHook}${textDir} data-fit="shrink" style="${style}${vis}color:${palette.text};${spacingStyle}"><div style="position:relative;padding:8px 12px;box-sizing:border-box;transform-origin:0 0;">${content}</div></div>`
          return `<div${textHook}${textDir} style="${style}${vis}padding:8px 12px;color:${palette.text};${spacingStyle}">${content}</div>`
        }
        if (el.type === 'image') {
          const src = absoluteSrc(el.src)
          if (el.imageW != null) {
            const imgStyle = `position:absolute;left:${el.imageOffsetX ?? 0}px;top:${el.imageOffsetY ?? 0}px;width:${el.imageW}px;height:${el.imageH}px;object-fit:${el.objectFit || 'contain'};max-width:none;max-height:none;`
            return `<div style="${style}${vis}"><img src="${src}" alt="${el.alt || ''}" style="${imgStyle}" /></div>`
          }
          return `<div style="${style}${vis}"><img src="${src}" alt="${el.alt || ''}" style="display:block;width:100%;height:100%;object-fit:${el.objectFit || 'contain'};max-width:none;max-height:none;" /></div>`
        }
        if (el.type === 'shape') {
          const opacityStyle = el.opacity !== undefined && el.opacity !== 1 ? `opacity:${el.opacity};` : ''
          return `<div${el.text ? textDir : ''} style="${style}${opacityStyle}${vis}">${shapeSvgString(el)}</div>`
        }
        if (el.type === 'tikz') {
          return `<div style="${style}${vis}">${tikzDiagramSvg(el)}</div>`
        }
        if (el.type === 'feynman') {
          // As it is at this page's step; the page's KaTeX fills in its labels
          const at = maxIdx === Infinity ? null : feynmanStepAt(el, maxIdx)
          return `<div data-fx-at-page="${at ?? 'all'}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}${vis}">${feynmanSvg(el, { step: at, labels: 'deck' })}</div>`
        }
        if (el.type === 'circuit') {
          // As it is at this page's step, with that step's readings
          const at = maxIdx === Infinity ? null : circuitStepAt(el, maxIdx)
          return `<div data-cx-at-page="${at ?? 'all'}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}${vis}">${circuitSvg(el, { step: at, labels: 'deck' })}</div>`
        }
        if (el.type === 'logic') {
          // As it is at this page's step, its signals then
          const at = maxIdx === Infinity ? Math.max(0, ...logicSteps(el).map(([, s]) => s)) : logicStepAt(el, maxIdx)
          return `<div data-lg-at-page="${at}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}${vis}">${logicSvg(el, { step: at, labels: 'deck' })}</div>`
        }
        if (el.type === 'freebody') {
          // The forces drawn by this page's step
          const at = maxIdx === Infinity ? null : freebodyStepAt(el, maxIdx)
          return `<div data-fb-at-page="${at ?? 'all'}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}${vis}">${freebodySvg(el, { step: at, labels: 'deck' })}</div>`
        }
        if (el.type === 'venn') {
          // As at this page's step; a scrolling slide's page, as at its last
          const at = maxIdx === Infinity ? null : vennStepAt(el, maxIdx)
          return `<div data-vn-at-page="${at ?? 'all'}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}${vis}">${vennSvg(el, { step: at, labels: 'deck' })}</div>`
        }
        if (el.type === 'timing') {
          // Revealed to this page's step; a scrolling slide's page, all of it
          const at = maxIdx === Infinity ? null : timingStepAt(el, maxIdx)
          return `<div data-tm-at-page="${at ?? 'all'}" style="${style}${vis}">${timingSvg(el, at == null || !timingSteps(el).length ? {} : { step: at })}</div>`
        }
        if (el.type === 'gantt') {
          // As at this page's step; a scrolling slide's page, all of it
          const at = maxIdx === Infinity ? null : ganttStepAt(el, maxIdx)
          return `<div data-gt-at-page="${at ?? 'all'}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}${vis}">${ganttSvg(el, at == null || !ganttSteps(el).length ? {} : { step: at })}</div>`
        }
        if (el.type === 'chart') {
          // As at this page's step; a scrolling slide's page, all of it
          const at = maxIdx === Infinity ? null : chartStepAt(el, maxIdx)
          return `<div data-ch-at-page="${at ?? 'all'}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}${vis}">${chartSvg(el, at == null || !chartSteps(el).length ? {} : { step: at })}</div>`
        }
        if (el.type === 'music') {
          // As at this page's step; a scrolling slide's page, all of it
          const at = maxIdx === Infinity ? null : musicStepAt(el, maxIdx)
          return `<div data-mu-at-page="${at ?? 'all'}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}${vis}">${musicSvg(el, at == null || !musicSteps(el).length ? {} : { step: at })}</div>`
        }
        if (el.type === 'imageviewer') {
          // At this page's view; a scrolling slide's page, at its first
          return `<div style="${style}${vis}${globalFont ? `font-family:${cssValue(globalFont)};` : ''}">${viewerMarkup(el, { step: maxIdx === Infinity ? 0 : viewerStepAt(el, maxIdx), srcOf: src => absoluteSrc(sanitizeUrl(src)) })}</div>`
        }
        if (el.type === 'poll') {
          const { revealAt } = pollSteps(el)
          return `<div style="${style}${vis}${globalFont ? `font-family:${cssValue(globalFont)};` : ''}">${pollMarkup(pollModel(el), { state: revealAt && maxIdx >= revealAt ? 'revealed' : 'static', box: pollBox(el), wording: words })}</div>`
        }
        if (el.type === 'raydiagram') {
          // As at this page's step; a scrolling slide's page, all of it
          const at = maxIdx === Infinity ? null : opticsStepAt(el, maxIdx)
          return `<div data-op-at-page="${at ?? 'all'}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}${vis}">${opticsSvg(el, at == null || !opticsSteps(el).length ? {} : { step: at })}</div>`
        }
        if (el.type === 'neuralnet') {
          // As at this page's step; a scrolling slide's page, at rest
          const at = maxIdx === Infinity || !neuralNetSteps(el).length ? null : neuralNetStepAt(el, maxIdx)
          return `<div data-nn-at-page="${at ?? 'rest'}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}${vis}">${neuralNetSvg(el, at == null ? {} : { step: at })}</div>`
        }
        if (el.type === 'geometry') {
          // As built by this page's step; a scrolling slide's page, all of it
          const at = maxIdx === Infinity ? null : geometryStepAt(el, maxIdx)
          return `<div data-gm-at-page="${at ?? 'all'}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}${vis}">${geometrySvg(el, { step: at, labels: 'deck' })}</div>`
        }
        if (el.type === 'periodic') {
          // As at this page's step (a scrolling slide's, its last), clouds held still
          const at = maxIdx === Infinity ? Math.max(0, ...periodicSteps(el).map(([, s]) => s)) : periodicStepAt(el, maxIdx)
          return `<div data-pt-at-page="${at}" style="${style.replace('overflow:hidden;', 'overflow:visible;')}${vis}">${periodicSvg(el, { step: at })}</div>`
        }
        if (el.type === 'harmonics') {
          // Drawn still at this page's step (a scrolling slide's, its last) by the page's script
          const at = maxIdx === Infinity ? Math.max(0, ...harmonicsSteps(el).map(([, s]) => s)) : harmonicsStepAt(el, maxIdx)
          return `<div${harmonicsDeckAttrs(el, at)} style="${style}${vis}"></div>`
        }
        if (el.type === 'html') {
          return `<div style="${style}${vis}display:flex;align-items:center;justify-content:center;background:rgba(99,102,241,0.15);border:1px dashed rgba(99,102,241,0.4);color:rgba(255,255,255,0.4);font-family:sans-serif;font-size:16px;">&lt;/&gt;</div>`
        }
        if (el.type === 'p5') {
          return `<div style="${style}${vis}display:flex;align-items:center;justify-content:center;background:rgba(99,102,241,0.15);border:1px dashed rgba(99,102,241,0.4);color:rgba(255,255,255,0.4);font-family:sans-serif;font-size:16px;">p5</div>`
        }
        if (el.type === 'equation') {
          const at = maxIdx === Infinity ? 'all' : Math.max(0, maxIdx)
          return `<div data-eq-config="${equationConfigAttr(el)}" data-eq-at="${at}" style="${style}${vis}overflow:visible;"></div>`
        }
        if (el.type === 'graph') {
          // Finished: every expression, no controls
          const page = graphFrameAttrs(el, { print: true, rowsOver: presentedPollRows(el, pollTables(presentation)), stability: palette }, graphParts)
          return `<div style="${style}${vis}"><iframe ${page} style="width:100%;height:100%;border:none;background:transparent;display:block;" scrolling="no" title="${escapeHtml(words['frames.graph'])}"></iframe></div>`
        }
        if (el.type === 'model') {
          // Drawn for real, held still, so the page prints what the slide shows
          const srcdoc = modelViewerHtml({ ...el, autoRotate: false }, { src: absoluteSrc(el.src), print: true }).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
          return `<div style="${style}${vis}"><iframe srcdoc="${srcdoc}" style="width:100%;height:100%;border:none;background:transparent;display:block;" scrolling="no" title="${escapeHtml(words['frames.model'])}"></iframe></div>`
        }
        if (el.type === 'molecule') {
          // Drawn for real, held still (moleculeViewerHtml stops a spin in print)
          const srcdoc = moleculeViewerHtml(el, { src: absoluteSrc(el.src), print: true }).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
          return `<div style="${style}${vis}"><iframe srcdoc="${srcdoc}" style="width:100%;height:100%;border:none;background:transparent;display:block;" scrolling="no" title="${escapeHtml(el.name || words['frames.molecule'])}"></iframe></div>`
        }
        if (el.type === 'code') {
          const lang = el.language || 'plaintext'
          const codeContent = escapeHtml(el.content || '')
          return `<div style="${style}${vis}"><pre class="hljs" style="margin:0;padding:10px 14px;width:100%;height:100%;overflow:hidden;box-sizing:border-box;font-family:'Fira Code','JetBrains Mono','Courier New',monospace;font-size:${el.fontSize || 14}px;line-height:1.5;"><code class="language-${lang}">${codeContent}</code></pre></div>`
        }
        if (el.type === 'markdown') {
          return `<div style="${style}${vis}padding:8px 12px;color:white;overflow:auto;font-size:18px;line-height:1.6;">${el.content || ''}</div>`
        }
        if (el.type === 'timeline') {
          return `<div style="${style}${vis}display:flex;align-items:center;justify-content:center;background:rgba(99,102,241,0.1);color:rgba(255,255,255,0.4);font-family:sans-serif;font-size:16px;">Timeline</div>`
        }
        if (el.type === 'callout') {
          const bg = el.calloutColor || '#ef4444'; const tc = el.calloutTextColor || '#ffffff'; const fs = el.fontSize || 16
          return `<div style="${style}${vis}border-radius:50%;background:${bg};display:flex;align-items:center;justify-content:center;color:${tc};font-size:${fs}px;font-weight:700;">${el.calloutNumber || 1}</div>`
        }
        if (el.type === 'icon') {
          return `<div style="${style}${vis}display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.4);font-size:16px;">Icon</div>`
        }
        if (el.type === 'latex') {
          return `<div style="${style}${vis}display:flex;align-items:center;justify-content:center;background:rgba(99,102,241,0.1);border:1px dashed rgba(99,102,241,0.3);color:rgba(255,255,255,0.4);font-family:serif;font-size:16px;">LaTeX</div>`
        }
        if (el.type === 'video') {
          return `<div style="${style}${vis}display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.3);color:rgba(255,255,255,0.4);font-family:sans-serif;font-size:16px;">&#9654; Video</div>`
        }
        if (el.type === 'audio') {
          return `<div style="${style}${vis}display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.3);color:rgba(255,255,255,0.4);font-family:sans-serif;font-size:16px;">&#9835; Audio</div>`
        }
        if (el.type === 'table') {
          const data = el.data || [['']]
          const headerBg = el.headerBgColor || 'rgba(99,102,241,0.3)'
          const cellBg = el.cellBgColor || 'transparent'
          const borderColor = el.borderColor || 'rgba(255,255,255,0.2)'
          const borderWidth = el.borderWidth ?? 1
          const textColor = el.textColor || '#ffffff'
          const fontSize = el.fontSize || 14
          const cellPadding = el.cellPadding || 8
          const rows = data.map((row, ri) => {
            const cells = (row || []).map((cell) => {
              const bg = (el.headerRow && ri === 0) ? headerBg : cellBg
              return `<td style="padding:${cellPadding}px;border:${borderWidth}px solid ${borderColor};background:${bg};color:${textColor};font-size:${fontSize}px;">${escapeHtml(cell || '')}</td>`
            }).join('')
            return `<tr>${cells}</tr>`
          }).join('')
          return `<div style="${style}${vis}overflow:auto;"><table style="width:100%;height:100%;border-collapse:collapse;">${rows}</table></div>`
        }
        if (el.type === 'text3d') {
          const shadow = text3dShadowFilter(el)
          return `<div style="${style.replace('overflow:hidden;', 'overflow:visible;')}${vis}${shadow ? `filter:${shadow};` : ''}">${text3dHtml(el, { fontFamily: globalFont })}</div>`
        }
        if (el.type === 'textpath') {
          const fontSize = el.fontSize || 64
          const w = el.width
          const pathSide = el.pathSide || 'bottom'
          const ff = (el.fontFamily || deckFont(globalFont)).replace(/"/g, '\'')
          const baseTextAttrs = `font-size="${fontSize}" font-family="${ff}" fill="${el.color || '#ffffff'}" font-weight="${el.fontWeight || 'normal'}" font-style="${el.fontStyle || 'normal'}" letter-spacing="${el.letterSpacing || 0}"${el.wordSpacing ? ` word-spacing="${el.wordSpacing}"` : ''}`
          let svg, svgH
          if (pathSide === 'leftedge' || pathSide === 'rightedge') {
            const pad = Math.ceil(fontSize * 0.6)
            const pathX0 = pathSide === 'leftedge' ? pad : (w - pad)
            svgH = el.height || 300
            const lineH = fontSize * (el.lineHeight ?? 1.35)
            const tanA = Math.tan(((el.angle || 0) * Math.PI) / 180)
            const lines = (el.content || '').split('\n')
            const lineXAt = (i) => pathX0 + (fontSize + i * lineH) * tanA
            const guideX2 = pathX0 + svgH * tanA
            const tspans = lines.map((line, i) =>
              `<tspan x="${lineXAt(i)}" dy="${i === 0 ? fontSize : lineH}">${escapeHtml(line || ' ')}</tspan>`
            ).join('')
            const guideLine = el.showPath !== false
              ? `<line x1="${pathX0}" y1="0" x2="${guideX2}" y2="${svgH}" stroke="rgba(34,211,238,0.4)" stroke-width="1"/>`
              : ''
            const anchor = pathSide === 'leftedge' ? 'start' : 'end'
            svg = `<svg width="${w}" height="${svgH}" viewBox="0 0 ${w} ${svgH}" xmlns="http://www.w3.org/2000/svg" overflow="visible">${guideLine}<text ${baseTextAttrs} text-anchor="${anchor}">${tspans}</text></svg>`
          } else {
            const angle = el.angle || 0
            const angleRad = (angle * Math.PI) / 180
            const dy = w * Math.tan(angleRad)
            const pad = Math.ceil(fontSize * 1.2)
            const minY = Math.min(0, dy)
            svgH = Math.ceil(Math.abs(dy) + pad * 2)
            const baselineY = pad - minY
            const pathD = `M 0,${baselineY} L ${w},${baselineY + dy}`
            const pathId = `tp-${el.id}`
            const capHeight = Math.round(fontSize * 0.72)
            const textDy = (pathSide === 'left' || pathSide === 'right') ? capHeight : 0
            const tpSide = (pathSide === 'top' || pathSide === 'right') ? 'right' : 'left'
            const dyAttr = textDy ? ` dy="${textDy}"` : ''
            svg = `<svg width="${w}" height="${svgH}" viewBox="0 0 ${w} ${svgH}" xmlns="http://www.w3.org/2000/svg" overflow="visible"><defs><path id="${pathId}" d="${pathD}"/></defs><text ${baseTextAttrs}${dyAttr}><textPath href="#${pathId}" startOffset="${el.startOffset || 0}%" textAnchor="${el.textAnchor || 'start'}" side="${tpSide}">${escapeHtml(el.content || '')}</textPath></text></svg>`
          }
          const elStyle = `position:absolute;left:${el.x}px;top:${el.y}px;width:${w}px;height:${svgH}px;z-index:${el.zIndex || 1};overflow:visible;${el.rotation ? `transform:rotate(${el.rotation}deg);` : ''}`
          return `<div style="${elStyle}">${svg}</div>`
        }
        if (el.type === 'drawing') {
          const svgPaths = (el.paths || []).map(path => {
            const d = pointsToPath(path.points, el.smooth !== false)
            return `<path d="${d}" stroke="${path.color || '#ffffff'}" stroke-width="${path.strokeWidth || 3}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${path.opacity ?? 1}"/>`
          }).join('')
          return `<svg style="position:absolute;left:0;top:0;width:${canvasW}px;height:${canvasH}px;overflow:visible;pointer-events:none;z-index:${el.zIndex || 1};">${svgPaths}</svg>`
        }
        if (el.type && el.type.startsWith('plugin:')) {
          const data = JSON.stringify(el.pluginData || {}).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
          return `<div${dataId}${fragClass}${fragIdx}${enterAttrs} style="${style}" data-plugin-type="${el.type}" data-plugin-id="${el.pluginId || ''}" data-plugin-data="${data}"><div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.4);font-family:sans-serif;font-size:14px;">Plugin: ${escapeHtml(el.type.replace('plugin:', ''))}</div></div>`
        }
        return ''
      })
    const pinned = i => scrolling && isPinned(sortedElements[i])
    const elementsHtml = renderedElements.filter((_, i) => !pinned(i)).join('\n')

    // Per-slide page numbering
    const slideHasPageNum = slide.showPageNumber !== false
    if (slideHasPageNum && first) printPageCounter++ // only increment on the first page of each slide
    const pageLabel = showPageNumbers && slideHasPageNum
      ? (pageNumberFormat === 'c/t' ? `${printPageCounter} / ${(presentation.slides || []).filter(s => s.showPageNumber !== false).length}` : `${printPageCounter}`)
      : ''

    let footerHtml = ''
    if (slide.showSlideFooter !== false && !slide.hideFooter) {
      const timeLabel = printTimeLabel
      if (footerMode === 'sequence' && sequenceSections.length > 0 && (showFooter || showTimeWidget)) {
        const activeIdx = slide.activeSection
        const seqSpans = sequenceSections.map((sec, i) => {
          const isActive = activeIdx === i
          const secLabel = typeof sec === 'string' ? sec : (sec?.label || '')
          const own = typeof sec === 'object' && sec?.color ? cssValue(sec.color) : ''
          const secActiveColor = own || footerColor
          const color = isActive ? secActiveColor : footerInactiveColor
          const weight = isActive ? 'font-weight:700;' : 'font-weight:400;'
          return `<span class="px-footer-section" data-state="${footerSectionState(i, activeIdx)}" style="${own ? `--px-section-color:${own};` : ''}color:${color};${weight}">${escapeHtml(secLabel || `Section ${i+1}`)}</span>`
        }).join('')
        const pageSpan = pageLabel ? `<span class="px-footer-page" style="margin-left:12px;flex-shrink:0;">${pageLabel}</span>` : ''
        const timePart = timeLabel ? `<span class="px-footer-time" style="flex-shrink:0;margin-right:12px;">${timeLabel}</span>` : ''
        footerHtml = `<div class="${FOOTER_CLASS}" data-footer="sequence" style="position:absolute;bottom:6px;left:16px;right:16px;z-index:900;display:flex;justify-content:center;align-items:center;font-size:${footerFontSize}px;font-family:${footerFontFamily};pointer-events:none;box-sizing:border-box;">${timePart}<div class="px-footer-sections" style="display:flex;flex:1;justify-content:space-evenly;align-items:center;">${seqSpans}</div>${pageSpan}</div>`
      } else {
        const sectionLabel = showFooter && slide.section ? escapeHtml(slide.section) : ''
        const leftContent = [timeLabel, sectionLabel].filter(Boolean).join(' — ')
        footerHtml = (leftContent || pageLabel)
          ? `<div class="${FOOTER_CLASS}" data-footer="basic" style="position:absolute;bottom:8px;left:16px;right:16px;z-index:900;display:flex;justify-content:space-between;align-items:center;font-size:${footerFontSize}px;color:${footerColor};font-family:${footerFontFamily};pointer-events:none;box-sizing:border-box;"><span class="px-footer-label">${leftContent}</span><span class="px-footer-page">${pageLabel}</span></div>`
          : ''
      }
    }

    // Slide links and clickable elements link to the slides' first pages
    const anchor = first ? slideIdAttr(slide) : ''
    const linksHtml = printActionLinks(presentation.slides, slideIndex, hiddenOnPage)
    let bodyHtml = `${printSlideLinks(elementsHtml)}\n${linksHtml}`
    if (scrolling) {
      // This page's screen of the canvas, whose links move with it, under the pinned elements
      const pinnedHtml = renderedElements.filter((_, i) => pinned(i)).join('\n')
      bodyHtml = printScreenBody({
        slideW, slideH, canvasW, canvasH, axis, screen, background: canvasBg,
        elementsHtml: `${printSlideLinks(elementsHtml)}\n${printActionLinks(presentation.slides, slideIndex, el => hiddenOnPage(el) || isPinned(el))}`,
        pinnedHtml: `${printSlideLinks(pinnedHtml)}\n${printActionLinks(presentation.slides, slideIndex, el => hiddenOnPage(el) || !isPinned(el))}`,
      })
    }
    return `<div class="${pageClass}"${slideLayoutAttr(slide)}${ownBackgroundAttr(palette)}${anchor} style="${bgStyle}font-size:42px;--slide-heading:${palette.heading};--slide-link:${palette.link};${cssText(paletteVars(palette))}">\n${bodyHtml}\n${footerHtml}\n</div>`
  }).join('\n') + (citations.entries.length > 0
    // The references, last, as the presented deck has them
    ? `\n<div class="slide-page" style="${getBgPrintStyle(null, theme, presentation.themeColors)}font-size:42px;">
      <div style="position:absolute;left:40px;top:30px;width:${slideW - 80}px;height:${slideH - 60}px;overflow:hidden;z-index:1">
        ${referencesHtml(citations, deckTheme(theme, presentation.themeColors).link, !deckTheme(theme, presentation.themeColors).dark, cssValue(globalFont), words['deck.references'])}
      </div>
</div>`
    : '')

  const title = escapeHtml(presentation.title || words['deck.untitled'])
  const pageCount = totalPages + (citations.entries.length > 0 ? 1 : 0)
  return `<!doctype html>
<html${htmlLangAttr(presentation)}>
<head>
  <meta charset="utf-8">
  <title>${fill(escapeHtml(words['print.pdfTitle']), { title })}</title>${langFontLink(presentation)}
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300;400;500;600;700;800;900&family=Roboto:wght@100;300;400;500;700;900&family=Open+Sans:wght@300;400;500;600;700;800&family=Source+Sans+Pro:ital,wght@0,200;0,300;0,400;0,600;0,700;0,900;1,200;1,300;1,400;1,600;1,700;1,900&family=Playfair+Display:wght@400;500;600;700;800;900&family=Merriweather:wght@300;400;700;900&family=Fira+Code:wght@300;400;500;600;700&family=JetBrains+Mono:wght@100;200;300;400;500;600;700;800&family=Jost:wght@300;400;500;600;700;800;900&family=Pixelify+Sans:wght@400;500;600;700&family=Press+Start+2P&family=VT323&family=B612+Mono:wght@400;700&family=IBM+Plex+Sans:wght@300;400;500;600;700&family=Barlow:wght@300;400;500;600;700;800;900&family=Barlow+Condensed:wght@300;400;500;600;700;800;900&family=Manrope:wght@300;400;500;600;700;800&family=Geist:wght@300;400;500;600;700;800;900&family=Figtree:wght@300;400;500;600;700;800;900&family=Titillium+Web:ital,wght@0,400;0,600;0,700;1,400&family=Public+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&family=DM+Mono:ital,wght@0,400;0,500;1,400&family=Rubik:wght@300;400;500;600;700;800;900&family=Space+Mono:wght@400;700&family=Source+Sans+3:wght@300;400;500;600;700;800;900&family=Roboto+Mono:wght@300;400;500;600;700&family=Fira+Sans:wght@300;400;500;600;700;800;900&family=Inconsolata:wght@300;400;500;600;700;800;900&family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&family=Asap+Condensed:wght@400;500;600;700;900&family=Nunito+Sans:wght@300;400;500;600;700;800;900&family=Roboto+Condensed:wght@300;400;500;700&family=STIX+Two+Text:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Libre+Franklin:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400;1,600&family=Bricolage+Grotesque:opsz,wght@12..96,300..800&family=Courier+Prime:ital,wght@0,400;0,700;1,400;1,700&family=Caveat:wght@400..700&family=Lexend:wght@300..800&family=Archivo:ital,wdth,wght@0,62..125,100..900;1,62..125,100..900&family=Architects+Daughter&family=EB+Garamond:ital,wght@0,400..800;1,400..800&family=Saira:ital,wdth,wght@0,50..125,100..900;1,50..125,100..900&family=Martian+Mono:wdth,wght@75..112.5,100..800&family=Big+Shoulders+Display:wght@500..900&family=Big+Shoulders+Stencil+Display:wght@600..900&family=Space+Grotesk:wght@300..700&family=Cinzel:wght@400..900&family=Fraunces:ital,opsz,wght@0,9..144,300..800;1,9..144,300..800&family=Newsreader:ital,opsz,wght@0,6..72,300..700;1,6..72,300..700&family=Cormorant+Garamond:ital,wght@0,400..700;1,400..700&family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;1,400;1,500&family=M+PLUS+Rounded+1c:wght@300;400;500;700;900&family=Didact+Gothic&family=Questrial&display=swap">
  <link rel="stylesheet" href="${libUrl('latex.js', 'dist/fonts/cmu.css')}">
  <link rel="stylesheet" href="${libUrl('katex', 'dist/katex.min.css')}">
  <link rel="stylesheet" href="${libUrl('@highlightjs/cdn-assets', `styles/${codeTheme}.min.css`)}">
  <style>
    ${latinModernFaces().replace(/\n/g, '\n    ')}
    @page { size: ${slideW}px ${slideH}px; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    html, body { width: ${slideW}px; background: #000; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    .slide-page {
      width: ${slideW}px; height: ${slideH}px; position: relative; overflow: hidden;
      font-family: ${withLangFont(DEFAULT_DECK_FONT, presentation.lang)};
      break-after: page; page-break-after: always;
      print-color-adjust: exact; -webkit-print-color-adjust: exact;
    }
    .slide-page:last-child { break-after: avoid; page-break-after: avoid; }
    .slide-page h1, .slide-page h2, .slide-page h3, .slide-page h4, .slide-page h5, .slide-page h6 { color: var(--slide-heading); }
    .slide-page a { color: var(--slide-link); }
    .slide-page h1 { font-size: 2.5em; font-weight: bold; line-height: 1.2; margin: 0 0 0.4em; }
    .slide-page h2 { font-size: 1.6em; font-weight: bold; line-height: 1.2; margin: 0 0 0.4em; }
    .slide-page h3 { font-size: 1.3em; font-weight: bold; line-height: 1.2; margin: 0 0 0.4em; }
    .slide-page h4 { font-size: 1em;   font-weight: bold; line-height: 1.2; margin: 0 0 0.4em; }${headingCss ? `\n    ${headingCss.replace(/\n/g, '\n    ')}` : ''}
    .slide-page p  { margin: 0 0 0.4em; }
    .slide-page ul, .slide-page ol { padding-left: 1.5em; margin: 0 0 0.4em; }
    .slide-page li { margin-bottom: 0.2em; }
    .slide-page a  { text-decoration: underline; }
    .slide-page [dir="rtl"] { text-align: start; }
    .slide-page img { margin: 0 !important; border: none !important; background: none !important; box-shadow: none !important; max-width: none !important; max-height: none !important; }
    #print-bar {
      position: fixed; top: 0; left: 0; right: 0; z-index: 9999;
      background: rgba(15,15,23,0.96); color: white; padding: 10px 20px;
      display: flex; align-items: center; justify-content: space-between;
      font-family: -apple-system, sans-serif; font-size: 13px;
      backdrop-filter: blur(8px); border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    #print-bar button { padding: 7px 18px; background: #6366f1; color: white; border: none; border-radius: 6px; font-size: 13px; cursor: pointer; font-weight: 500; }
    #print-bar button:hover { background: #5254cc; }
    #print-bar .hint { color: rgba(255,255,255,0.5); font-size: 12px; }
    @media print { #print-bar { display: none; } body { margin-top: 0; } }${hasCitationMarkers(presentation) ? CITATION_CSS : ''}
  </style>${themeStyleTag(presentation.theme, presentation.themeColors)}${themeCssTag(presentation.themeCss)}${presentation.customCSS ? `\n  <style>\n${sanitizeCustomCSS(presentation.customCSS)}\n  </style>` : ''}
</head>
<body>
  <div id="print-bar">
    <div>
      <strong>${title}</strong>
      <span class="hint"> &nbsp;·&nbsp; ${escapeHtml(fill(pluralWord(words, 'print.pages', pageCount), { n: pageCount }))}
        &nbsp;·&nbsp; ${fill(escapeHtml(words['print.backgroundHint']), { setting: `<em>${escapeHtml(words['print.backgroundGraphics'])}</em>` })}</span>
    </div>
    <button onclick="window.print()">${escapeHtml(words['print.print'])}</button>
  </div>
${pagesHtml}${graphSharedHtml(graphParts)}
  <script src="${libUrl('katex', 'dist/katex.min.js')}"></script>
  <script src="${libUrl('katex', 'dist/contrib/mhchem.min.js')}"></script>
  <script src="${libUrl('@highlightjs/cdn-assets', 'highlight.min.js')}"></script>
  <script>${hasShrinkText(presentation) ? SHRINK_FIT_SCRIPT : ''}${svgLabelsScript(pagesHtml)}
    window.addEventListener('load', function() {
      document.querySelectorAll('pre code').forEach(function(el) { try { hljs.highlightElement(el); } catch(e) {} });
      document.querySelectorAll('span[data-math-latex]').forEach(function(el) {
        try { katex.render(el.getAttribute('data-math-latex'), el, { throwOnError: false, displayMode: el.getAttribute('data-math-display') === 'true' }); } catch(e) {}
      });
      if (window.parallaxFitText) window.parallaxFitText();
      setTimeout(function() { window.print(); }, 1000);
    });${hasEquations(presentation) ? equationPrintScript() : ''}${hasHarmonics(presentation) ? harmonicsPrintScript() : ''}
    // Printing these pages, not the one frame of them the window around shows
    window.addEventListener('keydown', function(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') { e.preventDefault(); window.print(); }
    });
    window.addEventListener('message', function(e) {
      if (e.source === window.parent && e.data === 'parallax-print') window.print();
    });
  </script>
</body>
</html>`
}

// locale: the interface language, for the print page's own words
export function exportPDF(presentation, { locale } = {}) {
  // Ctrl/Cmd+P prints the deck's pages, not the window's one frame of them
  const print = `window.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') { e.preventDefault(); frame.contentWindow.postMessage('parallax-print', '*') }
  })`
  openDeckWindow(localizeLibraries(generatePrintHTML(presentation, { locale })), { title: presentation.title, script: print })
}

// ─── Windows opened from the editor ──────────────────────────────────────────
// Present, Presenter Mode, a slide preview and the PDF open in windows of
// their own: blob: pages with this site's origin and the editor as
// window.opener. A deck runs its author's code (HTML embeds, and whatever its
// text holds), and the author may be a collaborator, so each window is a
// small page of ours that runs the deck in a sandboxed frame, with an origin
// of its own: no cookies or storage of this site, and no way into the editor.
// What the deck needs from outside (saving ink, the live slide) it asks the
// page for by postMessage.

// The same as share links' (server/index.js DECK_PAGE_SANDBOX); never
// allow-same-origin
export const DECK_SANDBOX = 'allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals allow-downloads allow-pointer-lock'

// A value written into a <script> as JavaScript: no "</script>" or "<!--" can
// come from it
export const scriptValue = value => JSON.stringify(value).replace(/</g, '\\u003c')

// A deck's frame, and the script that fills it; `script` runs after, with
// `frame` in scope. A srcdoc page's links resolve against the page around it,
// a blob: URL, so slide links (#/s-…) and reveal.js's own would leave the
// deck: they resolve against the deck itself (its other URLs are absolute).
// pages: a translated deck's page in each language ({ code: html }), each with
// a language menu without links (langMenuHtml): the window swaps the deck for
// the one its menu asks for, on the same slide (DECK_BRIDGE_SCRIPT)
function deckFrameHTML(deckHtml, script = '', pages = null) {
  const base = '<base href="about:srcdoc">'
  const withBase = html => (/<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, m => m + base) : base + html)
  deckHtml = withBase(deckHtml)
  const swap = pages && Object.keys(pages).length > 1 ? `
    var PAGES = ${scriptValue(Object.fromEntries(Object.entries(pages).map(([code, html]) => [code, withBase(html)])))};
    window.addEventListener('message', function (e) {
      var d = e.data;
      if (e.source !== frame.contentWindow || !d || d.type !== 'parallax-lang' || !Object.prototype.hasOwnProperty.call(PAGES, d.lang)) return;
      var h = Math.max(0, d.h | 0), v = Math.max(0, d.v | 0);
      frame.addEventListener('load', function go() {
        frame.removeEventListener('load', go);
        frame.contentWindow.postMessage({ type: 'parallax-deck-go', h: h, v: v }, '*');
      });
      frame.srcdoc = PAGES[d.lang];
    });` : ''
  return {
    frame: `<iframe id="deck" sandbox="${DECK_SANDBOX}" allow="fullscreen; autoplay; clipboard-write; encrypted-media; picture-in-picture" allowfullscreen></iframe>`,
    script: `<script>
  (function () {
    var frame = document.getElementById('deck');
    frame.addEventListener('load', function () { frame.focus() });
    frame.srcdoc = ${scriptValue(deckHtml)};${swap}
    ${script}
  })()
  </script>`,
  }
}

// The page of a deck's window: the deck filling it
export function deckWindowHTML(deckHtml, { title = 'Presentation', script = '', pages = null } = {}) {
  const deck = deckFrameHTML(deckHtml, script, pages)
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title || 'Presentation')}</title>
  <style>html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; background: #000; } #deck { display: block; width: 100%; height: 100%; border: 0; }</style>
</head>
<body>
  ${deck.frame}
  ${deck.script}
</body>
</html>`
}

export function openDeckWindow(deckHtml, options) {
  const blob = new Blob([deckWindowHTML(deckHtml, options)], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const win = window.open(url, '_blank')
  setTimeout(() => URL.revokeObjectURL(url), 60000)
  return win
}

// In a deck framed by one of those pages, or by a landing page template's
// own page (opts.bridge): tells the page which slide is shown, as its index
// in Reveal.getSlides() and its slide's id, and goes to the slide it asks for
// or a step forward or back. Only the page around the deck is heard.
const DECK_BRIDGE_SCRIPT = `  <script>
  (function () {
    function send() {
      var cur = Reveal.getCurrentSlide();
      window.parent.postMessage({ type: 'parallax-deck', slide: Reveal.getSlides().indexOf(cur), total: Reveal.getTotalSlides(), id: (cur && cur.getAttribute('data-slide-id')) || null }, '*');
    }
    window.addEventListener('message', function (e) {
      if (e.source !== window.parent || !e.data || e.data.type !== 'parallax-deck-go') return;
      // A step forward or back, builds included, or a slide by its index
      if (e.data.step === 1) return Reveal.next();
      if (e.data.step === -1) return Reveal.prev();
      // A slide by its place, as reveal.js counts (h, v), once it's ready
      if (typeof e.data.h === 'number') {
        var h = e.data.h, v = e.data.v || 0;
        var go = function () { Reveal.slide(h, v); };
        return Reveal.isReady() ? go() : Reveal.on('ready', go);
      }
      var s = Reveal.getSlides()[e.data.slide];
      if (s) { var i = Reveal.getIndices(s); Reveal.slide(i.h, i.v); }
    });
    if (Reveal.isReady()) send(); else Reveal.on('ready', send);
    Reveal.on('slidechanged', send);
  })()
  </script>`

// With an annotation set, the window can be drawn on and saves into that set
// locale: the presenter's interface language, for the deck's own controls.
// languages, for a translated deck: { current, items, decks } with items as
// utils/translations.js deckLanguageMenu gives them and decks the deck in
// each language ({ code: deck }); the window then has a language menu beside
// Fullscreen that swaps between them, `presentation` being decks[current]
export function presentInWindow(presentation, { annotationSet, locale, languages } = {}) {
  const set = annotationSet
  const page = (deck, langMenu) => localizeLibraries(generateRevealHTML(deck, { ...(set && { annotate: { set } }), locale, ...(langMenu && { langMenu, bridge: true }) }))
  const items = Array.isArray(languages?.items) ? languages.items.filter(i => languages.decks?.[i.code]) : []
  const pages = items.length > 1 ? Object.fromEntries(items.map(i => [i.code, page(languages.decks[i.code], { current: i.code, items })])) : null
  const deck = pages?.[languages.current] || page(presentation)
  const relay = set ? `(${relayAnnotations.toString()})(${scriptValue({
    presentationId: presentation.id, setId: set.id, backupKey: backupKey(presentation.id, set.id), message: ANNOTATION_MESSAGE,
  })}, frame)` : ''
  openDeckWindow(deck, { title: presentation.title, script: relay, pages })
}

// The page around a live-presented deck, which is signed in (its origin is
// this site's): tells the server each slide the deck shows and the poll on
// it (pollElement.js), hears the votes and hands them to the deck, and shows
// the session's code and how many are watching, here and in the editor
// (window.__liveViewerCount). Injected as source text.
export function relayLiveSlides(config, frame) {
  // Under the deck's Fullscreen button
  const badge = document.createElement('div')
  badge.style.cssText = 'position:fixed;top:56px;right:12px;z-index:99999;background:rgba(239,68,68,0.9);color:white;padding:6px 12px;border-radius:20px;font-family:-apple-system,sans-serif;font-size:12px;font-weight:600;display:flex;align-items:center;gap:6px;pointer-events:none;'
  badge.innerHTML = '<span style="width:8px;height:8px;border-radius:50%;background:white;animation:pp-live-pulse 1.5s infinite;display:inline-block"></span> LIVE <span class="pp-live-code" style="font-family:ui-monospace,monospace;text-transform:uppercase;letter-spacing:0.08em"></span> <span class="pp-live-count" style="opacity:0.8">0 viewers</span> <span class="pp-live-problem"></span>'
  badge.querySelector('.pp-live-code').textContent = config.sessionId
  const style = document.createElement('style')
  style.textContent = '@keyframes pp-live-pulse{0%,100%{opacity:1}50%{opacity:0.4}}'
  document.head.appendChild(style)
  document.body.appendChild(badge)
  const base = `${window.location.origin}/api/live/${encodeURIComponent(config.sessionId)}`
  const showViewers = n => {
    badge.querySelector('.pp-live-count').textContent = `${n} viewer${n !== 1 ? 's' : ''}`
    try { if (window.opener && window.opener.__liveViewerCount) window.opener.__liveViewerCount(n) } catch {}
  }
  // The polls' answers, from the server to the deck
  const take = data => {
    if (!data) return
    if (typeof data.viewers === 'number') showViewers(data.viewers)
    // Each as the server says it: counts, values or words, and the state
    for (const p of data.polls || (data.poll ? [data.poll] : [])) frame.contentWindow.postMessage(Object.assign({ type: 'parallax-poll-results' }, p), '*')
    if (data.qa) frame.contentWindow.postMessage(Object.assign({ type: 'parallax-qa' }, data.qa), '*')
  }
  // What the deck says goes to the server one at a time, in order
  const waiting = []
  let sending = false
  const next = () => {
    const task = waiting.shift()
    sending = !!task
    if (task) task().catch(() => {}).then(next)
  }
  const post = (path, body, done) => {
    waiting.push(() => fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(r => r.json()).then(data => {
        badge.querySelector('.pp-live-problem').textContent = data.error ? `· ${data.error}` : ''
        if (!data.error) done(data)
      }))
    if (!sending) next()
  }
  window.addEventListener('message', e => {
    if (e.source !== frame.contentWindow || !e.data) return
    const { type } = e.data
    if (type === 'parallax-deck' && Number.isInteger(e.data.slide) && e.data.slide >= 0) {
      post('/slide', { flatIndex: e.data.slide }, data => showViewers(data.viewers || 0))
    } else if (type === 'parallax-poll') {
      post('/poll', { poll: e.data.poll, state: e.data.state }, take)
    }
  })
  // One the browser gives up on, as after a gateway's 502 while the server
  // restarts, is opened again unless the session is gone
  const listen = () => {
    const feed = new window.EventSource(`${base}/presenter`)
    feed.onmessage = e => {
      const data = JSON.parse(e.data)
      if (data.type === 'ended') return feed.close()
      if (data.type === 'results') take(data)
    }
    feed.onerror = () => {
      if (feed.readyState !== 2) return
      const again = () => setTimeout(listen, 5000)
      fetch(`${base}/status`).then(r => { if (r.status !== 404) again() }, again)
    }
  }
  if (window.EventSource) listen()
}

// The Present window of a live session: its polls say where to answer them,
// with `qr`, the address as a QR code's SVG (utils/joinQr.js)
export function livePresentInWindow(presentation, sessionId, onViewerCount, { qr = '', locale } = {}) {
  const url = `${window.location.origin}/j/${sessionId}`
  const join = { url, shown: url.replace(/^https?:\/\//, ''), code: sessionId, qr }
  const deck = localizeLibraries(generateRevealHTML(presentation, { bridge: true, live: { join }, locale }))
  const win = openDeckWindow(deck, { title: presentation.title, script: `(${relayLiveSlides.toString()})(${scriptValue({ sessionId })}, frame)` })
  if (onViewerCount) window.__liveViewerCount = onViewerCount
  return win
}

// locale: the presenter's interface language, for the page's own words;
// sourceDeck: the deck as written, when `presentation` is one of its
// translations (generatePresenterHTML)
export function presenterInWindow(presentation, { locale, sourceDeck } = {}) {
  const html = generatePresenterHTML(presentation, { locale, sourceDeck })
  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank')
  setTimeout(() => URL.revokeObjectURL(url), 120000)
}

// The presenter's view: the deck, the slide's notes, upcoming slides and a
// timer. Its own words are in the presenter's language (opts.locale); the
// notes and thumbnails are the deck's, in the language presented
// (presentation.lang). opts.sourceDeck is the deck as written, given when
// `presentation` is one of its translations (utils/translations.js
// localizeDeck): the header says which language is presented, and a toggle
// shows the notes as written beneath the translated ones.
export function generatePresenterHTML(presentation, opts = {}) {
  const words = viewerWords(opts.locale || 'en')
  const fill = (text, parts) => text.replace(/\{(\w+)\}/g, (all, name) => (name in parts ? escapeHtml(String(parts[name])) : all))
  const contentLang = htmlLangAttr(presentation) + textDirAttr(presentation)
  // Presenting a translation: its language, and the notes as written
  const shownLang = cleanLang(presentation.lang)
  const sourceLang = cleanLang(opts.sourceDeck?.lang)
  const translated = !!(shownLang && sourceLang && shownLang !== sourceLang)
  const langName = code => { try { return new Intl.DisplayNames([words._lang, 'en'], { type: 'language' }).of(code) || code } catch { return code } }
  const sourceNotes = translated ? (opts.sourceDeck.slides || []).map(s => (typeof s?.notes === 'string' ? s.notes : '')) : null
  const sourceAttr = translated ? ` lang="${sourceLang}"${isRtl(sourceLang) ? ' dir="rtl"' : ''}` : ''
  // Numbers: they're written into pages' scripts and styles
  const slideW = Number(presentation.slideWidth) || 960
  const slideH = Number(presentation.slideHeight) || 540
  const slides = presentation.slides || []

  const slideMeta = scriptValue(slides.map(s => ({
    notes: s.notes || '',
    section: s.section || '',
  })))

  // The deck in a sandbox (deckFrameHTML), telling this page its slide
  const deck = deckFrameHTML(localizeLibraries(generateRevealHTML(presentation, { bridge: true, locale: opts.locale })))

  const thumbScale = 140 / slideW
  const thumbH = Math.round(140 * slideH / slideW)
  const thumbEntries = slides.map((slide, i) => {
    // Escaped: this page has this site's origin
    const bgStyle = escapeHtml((() => {
      const bg = slide.background
      const themed = cssText(themeBackgroundStyle(presentation.theme, presentation.themeColors))
      if (!bg) return themed
      if (bg.type === 'color') return bg.color ? `background:${bg.color};` : themed
      if (bg.type === 'gradient') return bg.gradient ? `background:${bg.gradient};` : themed
      if (bg.type === 'image' && bg.image) return `background-image:url(${absoluteSrc(bg.image)});background-size:${bg.size||'cover'};background-position:${bg.position||'center'};`
      return themed
    })())
    const textEls = (slide.elements || [])
      .filter(el => el.type === 'text')
      .sort((a, b) => a.y - b.y)
      .slice(0, 3)
      .map(el => {
        const plain = (el.content || '').replace(/<[^>]*>/g, '').trim()
        return plain ? `<div style="font-size:7px;color:${slidePalette(slide, presentation.theme, presentation.themeColors).text};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 4px;">${escapeHtml(plain.substring(0, 60))}</div>` : ''
      }).join('')
    return `<div class="pv-thumb" data-idx="${i}"${contentLang} style="width:140px;height:${thumbH}px;${bgStyle}">${textEls}<span class="pv-thumb-num">${i + 1}</span></div>`
  }).join('\n          ')

  return `<!doctype html>
<html lang="${words._lang}">
<head>
  <meta charset="utf-8">
  <title>${fill(escapeHtml(words['presenter.windowTitle']), { title: presentation.title || words['deck.untitled'] })}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #0d0d14; color: #e0e0e0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
    .pv-layout { display: flex; width: 100%; height: 100%; }
    .pv-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    .pv-header { height: 36px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px; background: #13131d; border-bottom: 1px solid rgba(255,255,255,0.06); flex-shrink: 0; }
    .pv-header-title { font-size: 12px; color: rgba(255,255,255,0.5); }
    .pv-header-slide { font-size: 12px; color: rgba(255,255,255,0.7); font-weight: 600; }
    .pv-header-time { font-size: 12px; color: rgba(255,255,255,0.45); font-variant-numeric: tabular-nums; }
    .pv-iframe-wrap { flex: 1; display: flex; align-items: center; justify-content: center; padding: 12px; overflow: hidden; }
    .pv-iframe-wrap iframe { border: none; border-radius: 6px; box-shadow: 0 4px 24px rgba(0,0,0,0.5); background: #000; }
    .pv-sidebar { width: 320px; min-width: 260px; max-width: 400px; display: flex; flex-direction: column; border-left: 1px solid rgba(255,255,255,0.06); background: #111119; overflow: hidden; resize: horizontal; }
    .pv-notes { flex: 1; overflow-y: auto; padding: 16px; min-height: 0; }
    .pv-notes-label { font-size: 10px; color: rgba(255,255,255,0.35); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px; }
    .pv-notes-text { font-size: 15px; line-height: 1.65; color: rgba(255,255,255,0.85); white-space: pre-wrap; }
    .pv-notes-empty { font-size: 13px; color: rgba(255,255,255,0.25); font-style: italic; }
    .pv-upcoming { flex-shrink: 0; border-top: 1px solid rgba(255,255,255,0.06); padding: 12px; overflow-x: auto; overflow-y: hidden; }
    .pv-upcoming-label { font-size: 10px; color: rgba(255,255,255,0.35); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px; }
    .pv-upcoming-row { display: flex; gap: 8px; }
    .pv-thumb { position: relative; border-radius: 4px; overflow: hidden; flex-shrink: 0; border: 2px solid transparent; cursor: pointer; transition: border-color 0.15s; display: flex; flex-direction: column; justify-content: center; }
    .pv-thumb:hover { border-color: rgba(99,102,241,0.4); }
    .pv-thumb.active { border-color: rgba(99,102,241,0.9); }
    .pv-thumb.current { border-color: rgba(34,197,94,0.8); }
    .pv-thumb-num { position: absolute; top: 2px; left: 2px; font-size: 8px; color: rgba(255,255,255,0.7); background: rgba(0,0,0,0.6); padding: 1px 4px; border-radius: 2px; z-index: 2; }
    .pv-lang { font-size: 11px; font-weight: 600; color: #c7d2fe; background: rgba(99,102,241,0.25); border: 1px solid rgba(99,102,241,0.5); border-radius: 10px; padding: 2px 8px; }
    .pv-source-toggle { display: flex; align-items: center; gap: 6px; margin-top: 14px; font-size: 12px; color: rgba(255,255,255,0.55); cursor: pointer; user-select: none; }
    .pv-source { margin-top: 10px; padding-top: 10px; border-top: 1px dashed rgba(255,255,255,0.15); }
    .pv-source[hidden] { display: none; }
    .pv-source .pv-notes-text { color: rgba(255,255,255,0.6); font-size: 14px; }
    .pv-nav { display: flex; gap: 6px; }
    .pv-nav button { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); color: #e0e0e0; border-radius: 4px; padding: 3px 10px; cursor: pointer; font-size: 12px; }
    .pv-nav button:hover { background: rgba(255,255,255,0.14); }
  </style>
</head>
<body>
  <div class="pv-layout">
    <div class="pv-main">
      <div class="pv-header">
        <span class="pv-header-title"${contentLang}>${escapeHtml(presentation.title || words['deck.untitled'])}</span>
        <span class="pv-header-slide" id="pv-slide-indicator">${fill(escapeHtml(words['presenter.slideOf']), { n: 1, total: slides.length })}</span>
        <div style="display:flex;align-items:center;gap:12px;">
${translated ? `<span class="pv-lang" id="pv-lang">${fill(escapeHtml(words['presenter.presentingIn']), { language: langName(shownLang) })}</span>` : ''}
          <span class="pv-header-time" id="pv-elapsed" title="${escapeHtml(words['presenter.elapsed'])}">00:00</span>
          <div class="pv-nav">
            <button id="pv-prev" title="${escapeHtml(words['presenter.prevTitle'])}">${escapeHtml(words['presenter.prev'])}</button>
            <button id="pv-next" title="${escapeHtml(words['presenter.nextTitle'])}">${escapeHtml(words['presenter.next'])}</button>
          </div>
        </div>
      </div>
      <div class="pv-iframe-wrap" id="pv-iframe-wrap">
        ${deck.frame}
      </div>
    </div>
    <div class="pv-sidebar">
      <div class="pv-notes" id="pv-notes">
        <div class="pv-notes-label">${escapeHtml(words['presenter.notes'])}</div>
        <div class="pv-notes-text" id="pv-notes-text"${contentLang}></div>${translated ? `
        <label class="pv-source-toggle"><input type="checkbox" id="pv-source-toggle" tabindex="-1"> ${fill(escapeHtml(words['presenter.showSourceNotes']), { language: langName(sourceLang) })}</label>
        <div class="pv-source" id="pv-source" hidden>
          <div class="pv-notes-label">${fill(escapeHtml(words['presenter.sourceNotes']), { language: langName(sourceLang) })}</div>
          <div class="pv-notes-text" id="pv-source-text"${sourceAttr}></div>
        </div>` : ''}
      </div>
      <div class="pv-upcoming" id="pv-upcoming">
        <div class="pv-upcoming-label">${escapeHtml(words['presenter.upcoming'])}</div>
        <div class="pv-upcoming-row" id="pv-upcoming-row">
          ${thumbEntries}
        </div>
      </div>
    </div>
  </div>
  ${deck.script}
  <script>
    var SLIDES = ${slideMeta};
    var SOURCE_NOTES = ${scriptValue(sourceNotes)};
    var WORDS = ${scriptValue({ slideOf: words['presenter.slideOf'], noNotes: words['presenter.noNotes'], lang: words._lang })};
    var TOTAL = SLIDES.length;
    var currentFlat = 0;
    var iframe = document.getElementById('deck');
    var notesText = document.getElementById('pv-notes-text');
    var indicator = document.getElementById('pv-slide-indicator');
    var elapsedEl = document.getElementById('pv-elapsed');
    var thumbs = document.querySelectorAll('.pv-thumb');
    var startTime = Date.now();

    // Elapsed timer
    setInterval(function() {
      var s = Math.floor((Date.now() - startTime) / 1000);
      var m = Math.floor(s / 60); s = s % 60;
      var h = Math.floor(m / 60); m = m % 60;
      elapsedEl.textContent = h > 0
        ? h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s
        : (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }, 1000);

    // Size the iframe to fit the available space while maintaining aspect ratio
    function sizeIframe() {
      var wrap = document.getElementById('pv-iframe-wrap');
      var maxW = wrap.clientWidth - 24;
      var maxH = wrap.clientHeight - 24;
      var aspect = ${slideW} / ${slideH};
      var w, h;
      if (maxW / maxH > aspect) { h = maxH; w = Math.round(h * aspect); }
      else { w = maxW; h = Math.round(w / aspect); }
      iframe.style.width = w + 'px';
      iframe.style.height = h + 'px';
    }
    window.addEventListener('resize', sizeIframe);
    sizeIframe();

    function updateState(flatIdx) {
      currentFlat = flatIdx;
      var meta = SLIDES[flatIdx] || {};
      notesText.innerHTML = meta.notes
        ? '<span>' + meta.notes.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\\n/g,'<br>') + '</span>'
        : '';
      if (!meta.notes) {
        var empty = document.createElement('span');
        empty.className = 'pv-notes-empty';
        empty.lang = WORDS.lang;
        empty.textContent = WORDS.noNotes;
        notesText.appendChild(empty);
      }
      if (SOURCE_NOTES) {
        var written = SOURCE_NOTES[flatIdx] || '';
        var sourceText = document.getElementById('pv-source-text');
        sourceText.textContent = written;
        if (!written) {
          var none = document.createElement('span');
          none.className = 'pv-notes-empty';
          none.lang = WORDS.lang;
          none.textContent = WORDS.noNotes;
          sourceText.appendChild(none);
        }
      }
      var section = meta.section ? '  —  ' + meta.section : '';
      indicator.textContent = WORDS.slideOf.split('{n}').join(String(flatIdx + 1)).split('{total}').join(String(TOTAL)) + section;
      thumbs.forEach(function(t, i) {
        t.classList.toggle('current', i === flatIdx);
        t.classList.toggle('active', i > flatIdx && i <= flatIdx + 3);
      });
      // Scroll upcoming to show current context
      var activeThumb = thumbs[Math.min(flatIdx + 1, TOTAL - 1)];
      if (activeThumb) activeThumb.scrollIntoView({ inline: 'nearest', behavior: 'smooth' });
    }

    // The deck says which slide it shows (DECK_BRIDGE_SCRIPT), as its index
    // in Reveal.getSlides(); only the deck's own frame is heard
    iframe.addEventListener('load', sizeIframe);
    window.addEventListener('message', function(e) {
      if (e.source !== iframe.contentWindow || !e.data || e.data.type !== 'parallax-deck') return;
      if (typeof e.data.slide === 'number' && e.data.slide >= 0) updateState(e.data.slide);
    });
    updateState(0);

    // The notes as written beneath the translated ones, when asked for (and
    // remembered in this browser)
    var sourceToggle = document.getElementById('pv-source-toggle');
    if (sourceToggle) {
      var showSource = function (on) {
        document.getElementById('pv-source').hidden = !on;
        try { localStorage.setItem('parallax-presenter-source-notes', on ? '1' : ''); } catch (e) { /* not remembered */ }
      };
      try { sourceToggle.checked = localStorage.getItem('parallax-presenter-source-notes') === '1'; } catch (e) { /* not remembered */ }
      showSource(sourceToggle.checked);
      sourceToggle.addEventListener('change', function () { showSource(sourceToggle.checked); sourceToggle.blur(); });
    }

    // Navigation
    function goFlat(fi) {
      fi = Math.max(0, Math.min(TOTAL - 1, fi));
      iframe.contentWindow.postMessage({ type: 'parallax-deck-go', slide: fi }, '*');
    }
    document.getElementById('pv-prev').onclick = function() { goFlat(currentFlat - 1); };
    document.getElementById('pv-next').onclick = function() { goFlat(currentFlat + 1); };
    thumbs.forEach(function(t) {
      t.onclick = function() { goFlat(parseInt(t.getAttribute('data-idx'))); };
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); goFlat(currentFlat + 1); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); goFlat(currentFlat - 1); }
    });
  </script>
</body>
</html>`
}
