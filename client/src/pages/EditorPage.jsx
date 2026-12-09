// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import { Color } from '@tiptap/extension-color'
import TextStyle from '@tiptap/extension-text-style'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import Highlight from '@tiptap/extension-highlight'
import Table from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableHeader from '@tiptap/extension-table-header'
import TableCell from '@tiptap/extension-table-cell'
import { ChevronLeft, Vote, Pencil, List, ChevronDown, Play, Timer, ListChecks, Github, Settings, Check, X, Search, Share2, CloudUpload, Bot, Video, Music, Clock, History, Monitor, FileText, Users, Type, Box, Code2, Star, Minus, LayoutGrid, Puzzle, ChartSpline, Atom, CircuitBoard, Binary, ArrowDownToDot, Blend, Activity, ChartGantt, ChartBarBig, ChartPie, ChartLine, ChartColumnStacked, FileMusic, Aperture, BrainCircuit, ScanSearch, DraftingCompass, FlaskConical, Grid3x3, Globe, FileCode } from 'lucide-react'
import { api, getAuthToken } from '../utils/api'
import { connectLive } from '../utils/liveDeck'
import ConflictPanel from '../components/ConflictPanel'
import { resolveConflict } from '../utils/deckConflicts'
import { peersFrom, distinctPeople, peopleBySlide, elementsInUse, editorOf, shouldLetGo, editingMessage } from '../utils/presence'
import { SLIDE_TEMPLATES, layoutElements } from '../utils/slideLayouts'
import DiffViewer from '../components/DiffViewer'
import { generateLatexIframeHtml } from '../utils/latexRenderer'
import { downloadHTML, downloadSlideHTML, presentInWindow, presenterInWindow, livePresentInWindow, previewSlideInWindow, exportPDF, generateRevealHTML } from '../utils/generateHTML'
import { reorderSlides } from '../utils/slideReorder'
import { nextLayoutKey, newSlideIndex, nudgeFor, typesCharacter } from '../utils/slideEditing'
import { writeElements, readElements, elementsFromHtml, sanitizePastedHtml, textToHtml, placePasted } from '../utils/elementClipboard'
import { createWholeBoxEditor, toggleMarkAcross } from '../utils/wholeBoxEditor'
import { useDeckDoc } from '../utils/useDeckDoc'
import { exportToPptx } from '../utils/exportPptx'
import { getCanvasHeight, getCanvasWidth, isPinned } from '../utils/scrollingSlides'
import { simplifyPoints } from '../utils/drawingUtils'
import { generateOfflineHTML, multiLanguageOfflineHTML } from '../utils/offlineExport'
import { localizeDeck, deckLanguages, translationSegments, confirmTranslation, segmentRef, deckLanguageMenu } from '../utils/translations'
import { cleanLang } from '../utils/deckLang'
import { translatedEdit } from '../utils/translationEdits'
import DeckLanguages, { contentLanguageChange } from '../components/DeckLanguages'
import EditLanguageSwitch from '../components/EditLanguageSwitch'
import TranslationBanner from '../components/TranslationBanner'
import TranslationReview from '../components/TranslationReview'
import Toolbar, { ALIGN_COMMANDS } from '../components/Toolbar'
import MenuBar, { MenuSearch } from '../components/MenuBar'
import NotesStrip from '../components/NotesStrip'
import PdfPagesModal, { loadPdfPages } from '../components/PdfPagesModal'
import PlotImportModal from '../components/PlotImportModal'
import { figureFromFile, wholeFigure, plotKind, baseName } from '../utils/plotImport'
import LayoutPicker from '../components/LayoutPicker'
import GettingStarted from '../components/GettingStarted'
import { useChecklist, showChecklist, tickStep, reopenChecklist } from '../utils/gettingStarted'
import { ThemePanel } from '../components/ThemeGallery'
import { setDocumentThemeCss } from '../utils/scopeCss'
import { applyThemeDoc } from '../utils/customTheme'
import DeckFontOptions from '../components/DeckFontOptions'
import FontLists from '../components/FontLists'
import { deckFontName } from '../utils/deckFont'
import { slidePalette, ownBackground, themeOf, deckTheme, isLegacyBackground, newSlideBackground, deckTextFont } from '../utils/themes'
import { changeLayout, editingHint } from '../utils/placeholders'
import { pickFile } from '../utils/pickFile'
import KeyboardShortcuts from '../components/KeyboardShortcuts'
import { openReportProblem, setReportPresentation } from '../components/ReportProblem'
import { keyLabel, SHORTCUTS, matchesShortcut, useShortcuts } from '../utils/shortcuts'
import { CustomTextKeys } from '../utils/customTextKeys'
import SlidePanel from '../components/SlidePanel'
import OutlinePanel, { PanelViewSwitch } from '../components/OutlinePanel'
import PracticeRunsModal from '../components/PracticeRunsModal'
import { practiceInWindow, PRACTICE_MESSAGE, upsertPracticeRun, removePracticeRun, minutesFromRun } from '../utils/practice'
import SlideCanvas, { editLabelFor } from '../components/SlideCanvas'
import PropertiesPanel from '../components/PropertiesPanel'
import HtmlEmbedModal from '../components/HtmlEmbedModal'
import FindReplaceBar from '../components/FindReplaceBar'
import DeckLanguageSelect, { languageName } from '../components/DeckLanguageSelect'
import { langFont, langFontHref, withLangFont } from '../utils/deckLang'
import { DEFAULT_DECK_FONT } from '../utils/deckFont'
import TransitionPreview from '../components/TransitionPreview'
import AnimationTimeline from '../components/AnimationTimeline'
import KineticTextModal from '../components/KineticTextModal'
import MathGridModal from '../components/MathGridModal'
import AnimeModal from '../components/AnimeModal'
import ThreeModal from '../components/ThreeModal'
import { MODEL_DEFAULTS, isModelFile } from '../utils/modelViewer'
import { MOLECULE_DEFAULTS } from '../utils/moleculeViewer'
import { TEXT3D_DEFAULTS } from '../utils/text3d'
import GraphEditorModal from '../components/GraphEditorModal'
import { setGraphDataPresentation, setGraphPolls, refreshGraphData, loadGraphData, loadEmbedData, deckGraphs } from '../utils/graphData'
import datasetManager from '../datasets/DatasetManager'
import { installEmbedDatasets } from '../datasets/embedBridge'
import { EMBED_DATASETS_SCRIPT } from '../utils/deckData'
import { defaultGraph, defaultGraph3d, GRAPH_FIELDS, graphStability } from '../utils/graphPage'
import EquationEditorModal from '../components/EquationEditorModal'
import FeynmanEditorModal from '../components/FeynmanEditorModal'
import CircuitEditorModal from '../components/CircuitEditorModal'
import LogicEditorModal from '../components/LogicEditorModal'
import FreebodyEditorModal from '../components/FreebodyEditorModal'
import VennEditorModal from '../components/VennEditorModal'
import MoleculeModal from '../components/MoleculeModal'
import { defaultEquation, EQUATION_FIELDS, EQUATION_SIZE } from '../utils/equationTerms'
import { defaultFeynman, FEYNMAN_FIELDS, feynmanBox } from '../utils/feynmanDiagram'
import { defaultCircuit, circuitBox } from '../utils/circuitDiagram'
import { CIRCUIT_FIELDS } from '../utils/circuitParts'
import { defaultLogic, logicBox } from '../utils/logicDiagram'
import { LOGIC_FIELDS } from '../utils/logicParts'
import { defaultFreebody, freebodyBox } from '../utils/freebodyDiagram'
import { defaultPeriodic, periodicBox } from '../utils/periodicTable'
import { defaultHarmonics } from '../utils/harmonicsView'
import { FREEBODY_FIELDS } from '../utils/freebodySolve'
import { defaultVenn, vennBox, VENN_FIELDS } from '../utils/vennDiagram'
import TimingEditorModal from '../components/TimingEditorModal'
import GanttEditorModal from '../components/GanttEditorModal'
import ChartEditorModal from '../components/ChartEditorModal'
import MusicEditorModal from '../components/MusicEditorModal'
import ImageViewerEditorModal from '../components/ImageViewerEditorModal'
import { defaultPoll, defaultNumberPoll, defaultRatingPoll, defaultWordsPoll, defaultQaPoll, defaultMarketPoll } from '../utils/pollElement'
import { answersGraph } from '../utils/pollData'
import { joinQr } from '../utils/joinQr'
import PollResultsModal from '../components/PollResultsModal'
import ReviewWordsModal from '../components/ReviewWordsModal'
import OpticsEditorModal from '../components/OpticsEditorModal'
import NeuralNetEditorModal from '../components/NeuralNetEditorModal'
import { defaultTiming, timingBox, TIMING_FIELDS } from '../utils/timingDiagram'
import { defaultGantt, ganttBox, GANTT_FIELDS } from '../utils/ganttChart'
import { defaultChart, chartBox, CHART_FIELDS } from '../utils/chartData'
import { viewerBox, viewerModel } from '../utils/imageViewer'
import { defaultMusic, musicBox, MUSIC_FIELDS } from '../utils/musicNotation'
import { defaultOptics, opticsBox, OPTICS_FIELDS } from '../utils/opticsDiagram'
import { defaultNeuralNet, neuralNetBox, NEURALNET_FIELDS } from '../utils/neuralNet'
import GeometryEditorModal from '../components/GeometryEditorModal'
import { defaultGeometry, GEOMETRY_FIELDS, GEOMETRY_SIZE } from '../utils/geometryDiagram'
import BibliographyModal from '../components/BibliographyModal'
import DiagramModal from '../components/DiagramModal'
import TikzEditorModal from '../components/TikzEditorModal'
import {
  ANNOTATION_MESSAGE, newAnnotationSet, upsertAnnotationSet, recoverAnnotationBackups,
  recentAnnotationSets, inkedSlideCount,
  renameAnnotationSet, deleteAnnotationSet, inkedPresentation,
} from '../utils/annotations'
import AnnotationSessionsModal from '../components/AnnotationSessionsModal'
import EditorsModal from '../components/EditorsModal'
import AiLinkModal from '../components/AiLinkModal'
import HeaderMenu from '../components/HeaderMenu'
import { renewSlideIds, renewElementIds, countLinksTo, buildTabs, buildHotspot, buildFlipCard, buildQuiz, canvasClickPreview, previewForSelection, seenLast, elementLabels, hoverPreview, withState, recordIntoState } from '../utils/clickActions'
import ImportSlideModal from '../components/ImportSlideModal'
import BeamerImportModal from '../components/BeamerImportModal'
import DatasetPanel from '../components/DatasetPanel'
import EquationPalette from '../components/EquationPalette'
import { formatAuthorLine, webLink, pageRange } from '../utils/bibtexParser'
import { workFinder } from '../utils/bibDuplicates'
import { buildCitationIndex, nextCitationLabel, applyCitationNumbering, countStaleMarkers, resolveCitationsInHtml } from '../utils/citationIndex'
import { MathNode } from '../extensions/MathExtension'
import { CitationNode } from '../extensions/CitationExtension'
import { BlockStyle } from '../extensions/BlockStyle'
import { FontSize } from '../extensions/FontSize'
import { FontFamily } from '../extensions/FontFamily'
import { FontWeight } from '../extensions/FontWeight'
import { LineHeight } from '../extensions/LineHeight'
import monokaiCSS from '../../../node_modules/highlight.js/styles/monokai.min.css?raw'
import githubDarkCSS from '../../../node_modules/highlight.js/styles/github-dark.min.css?raw'
import atomOneDarkCSS from '../../../node_modules/highlight.js/styles/atom-one-dark.min.css?raw'
import tokyoNightCSS from '../../../node_modules/highlight.js/styles/tokyo-night-dark.min.css?raw'
import vs2015CSS from '../../../node_modules/highlight.js/styles/vs2015.min.css?raw'
import nightOwlCSS from '../../../node_modules/highlight.js/styles/night-owl.min.css?raw'
import anOldHopeCSS from '../../../node_modules/highlight.js/styles/an-old-hope.min.css?raw'
import atomOneLightCSS from '../../../node_modules/highlight.js/styles/atom-one-light.min.css?raw'
import githubCSS from '../../../node_modules/highlight.js/styles/github.min.css?raw'
import vsCSS from '../../../node_modules/highlight.js/styles/vs.min.css?raw'
import { loadPlugins, unloadPlugin, getInsertablePluginTypes, createPluginElement } from '../plugins/PluginLoader'
import { loadVersionSandbox, pluginVersionsIn, versionSandbox } from '../plugins/versionSandboxes'
import { pluginUpdates, withPluginVersion } from '../plugins/pluginUpdates'
import registry from '../plugins/PluginRegistry'
import { selectionInfo } from '../utils/elementDocs'
import PluginBrowser from '../components/PluginBrowser'
import { libUrl, localizeLibraries } from '../utils/libraries'
import { useI18n, tActive, Trans } from '../i18n'

// A new graph's size on the slide
const GRAPH_SIZE = { w: 560, h: 400 }

// Share links and live presenting exist only in the cloud version
const isCloud = import.meta.env.VITE_PARALLAX_MODE === 'cloud'
// How long to wait for live editing to connect before saving the usual way
const LIVE_WAIT_MS = 10000
// Publishing to Zenodo is turned off for now; its code stays for when it's
// brought back, along with ZENODO_ENABLED in server/index.js
const ZENODO_ENABLED = false

// Downloads the presentation as one HTML file with its libraries and uploads
// inlined, so it works offline and anywhere; with lang, in that translation
// (utils/translations.js), else as written
async function downloadOfflineHTML(presentation, locale, lang = null) {
  const offline = await generateOfflineHTML(generateRevealHTML(localizeDeck(presentation, lang), { locale }))
  const blob = new Blob([offline], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${(presentation.title || 'presentation').replace(/[^a-z0-9]/gi, '_')}_offline.html`
  a.click()
  URL.revokeObjectURL(url)
}

// The same, with every language a translated deck reads in: one page per
// language, each with a language menu that swaps to another in the file
// (offlineExport.js multiLanguageOfflineHTML), opening in `start`
async function downloadOfflineAllLanguages(presentation, locale, start) {
  const menu = deckLanguageMenu(presentation)
  const pages = {}
  for (const item of menu) {
    pages[item.code] = await generateOfflineHTML(generateRevealHTML(localizeDeck(presentation, item.code), { locale, langMenu: { current: item.code, items: menu } }))
  }
  const html = multiLanguageOfflineHTML(pages, { start, title: presentation.title || '' })
  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${(presentation.title || 'presentation').replace(/[^a-z0-9]/gi, '_')}_offline_all_languages.html`
  a.click()
  URL.revokeObjectURL(url)
}

const CODE_THEME_CSS = {
  'monokai': monokaiCSS,
  'github-dark': githubDarkCSS,
  'atom-one-dark': atomOneDarkCSS,
  'tokyo-night-dark': tokyoNightCSS,
  'vs2015': vs2015CSS,
  'night-owl': nightOwlCSS,
  'an-old-hope': anOldHopeCSS,
  'atom-one-light': atomOneLightCSS,
  'github': githubCSS,
  'vs': vsCSS,
}

const TRANSITIONS = ['none', 'fade', 'slide', 'convex', 'concave', 'zoom', 'differential-rotation']


// The text editor's extensions: for editing a text box, and for formatting a
// selected one as a whole (utils/wholeBoxEditor.js)
const textExtensions = () => [
  // The person's own keys, before TipTap's (utils/customTextKeys.js)
  CustomTextKeys,
  StarterKit,
  Underline,
  TextAlign.configure({ types: ['heading', 'paragraph'] }),
  Color,
  TextStyle,
  Link.configure({ openOnClick: false }),
  Image.configure({ inline: false }),
  // A placeholder's own hint while it's empty (utils/placeholders.js)
  Placeholder.configure({ placeholder: () => editingHint.current || tActive('editor.text.placeholder') }),
  MathNode,
  CitationNode,
  BlockStyle,
  FontFamily,
  FontSize,
  FontWeight,
  LineHeight,
  Highlight.configure({ multicolor: true }),
  Table.configure({ resizable: false }),
  TableRow,
  TableHeader,
  TableCell,
]

// An element with `updates`, or, while one of its states is being recorded
// (`recording`), with what a state can change going into that state
const editElement = (recording, el, updates) =>
  recording?.elementId === el.id ? recordIntoState(el, recording.stateId, updates) : { ...el, ...updates }

const migrateSlide = (slide) => {
  if (!slide.elements) {
    return {
      ...slide,
      elements: slide.html ? [{
        id: crypto.randomUUID(), type: 'text',
        x: 80, y: 100, width: 800, height: 340, zIndex: 1,
        content: slide.html
      }] : []
    }
  }
  return slide
}

// The font text boxes are drawn in: the deck's or its theme's, then the Noto
// font its language's script needs, if any (utils/deckLang.js)
function canvasFont(presentation) {
  const font = deckTextFont(presentation.globalFont, presentation.theme)
  return langFont(presentation.lang) ? withLangFont(font || DEFAULT_DECK_FONT, presentation.lang) : font
}

// Whether any slide asks a poll, of `kind` if given
const hasPolls = (presentation, kind) => (presentation?.slides || [])
  .some(slide => (slide.elements || []).some(el => el.type === 'poll' && (!kind || el.kind === kind)))

export default function EditorPage({ presentationId, isTemplate = false, onGoHome, guest = null, theme, onThemeChange }) {
  const { t, locale } = useI18n()
  // The deck lives in a Yjs document; setPresentation works like a useState setter
  const { deck: sourceDeck, setDeck, resetDeck, attachDeck, undo: undoDeck, redo: redoDeck, canUndo, canRedo, stopCapturing, holdStep } = useDeckDoc()
  // A viewer of a team's presentation looks through it and presents it; their
  // edits go nowhere (the server refuses them too). Set once their access loads.
  const viewOnlyRef = useRef(false)
  // The language the slides are seen and edited in: null for the deck's own,
  // or one of its translations. In a translation the editor works on the deck
  // as it reads there (presentation), and setPresentation turns each change
  // back into translations and boxes, refusing any other change
  // (utils/translationEdits.js): this is the one place edits go through.
  // sourceDeck is the deck itself, which is saved.
  const [editLang, setEditLang] = useState(null)
  const activeEditLang = editLang && sourceDeck && deckLanguages(sourceDeck).includes(editLang) ? editLang : null
  const editLangRef = useRef(null)
  editLangRef.current = activeEditLang
  const presentation = useMemo(() => (activeEditLang ? localizeDeck(sourceDeck, activeEditLang) : sourceDeck), [sourceDeck, activeEditLang])
  // The language exports are in (File > Export > Language): the one picked
  // there, else the one being edited, else the deck's own. exportLangParam is
  // what the server's exports take: a translation's code, or nothing for the
  // deck as written.
  const [exportLangPick, setExportLangPick] = useState(null)
  const deckOwnLang = cleanLang(sourceDeck?.lang)
  const exportLangs = sourceDeck && deckOwnLang ? [deckOwnLang, ...deckLanguages(sourceDeck)] : []
  const exportLang = exportLangs.includes(exportLangPick) ? exportLangPick : (activeEditLang || deckOwnLang)
  const exportLangParam = exportLang && exportLang !== deckOwnLang ? exportLang : undefined
  const exportDeck = useMemo(() => (exportLangParam && sourceDeck ? localizeDeck(sourceDeck, exportLangParam) : sourceDeck), [sourceDeck, exportLangParam])
  const onRefusedRef = useRef(null)
  const setPresentation = update => {
    if (viewOnlyRef.current) return
    const lang = editLangRef.current
    if (!lang) return setDeck(update)
    let refused = false
    setDeck(prev => {
      if (!prev) return prev
      const view = localizeDeck(prev, lang)
      const result = translatedEdit(prev, lang, view, typeof update === 'function' ? update(view) : update)
      refused = result.refused
      return result.deck
    })
    if (refused) onRefusedRef.current?.()
  }
  // In a translation, the slides themselves don't change: entry points that
  // would also move to another slide or open a dialog stop here first, saying
  // why (setPresentation would refuse their change anyway)
  const lockedInTranslation = () => {
    if (!editLangRef.current) return false
    onRefusedRef.current?.()
    return true
  }
  // The deck itself, as it is, whatever language is being edited: for its
  // languages, and what isn't an edit of the slides (ink, practice runs)
  const setSourceDeck = update => { if (!viewOnlyRef.current) setDeck(update) }
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0)
  const [selectedSlideIds, setSelectedSlideIds] = useState([])
  const [saving, setSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState('') // '', 'saving', 'saved'
  const [loading, setLoading] = useState(true)
  const [selectedElementIds, setSelectedElementIds] = useState([])
  const [editingElementId, setEditingElementId] = useState(null)
  // The left panel: the slides, or the outline (remembered in this browser)
  const [leftView, setLeftView] = useState(() => { try { return localStorage.getItem('parallax-left-panel') === 'outline' ? 'outline' : 'slides' } catch (e) { return 'slides' } })
  const chooseLeftView = useCallback(view => { setLeftView(view); try { localStorage.setItem('parallax-left-panel', view) } catch (e) { /* not remembered */ } }, [])
  // The element state being recorded, { elementId, stateId }: moving,
  // resizing, turning or recoloring the element changes that state
  const [recording, setRecording] = useState(null)
  const recordingRef = useRef(null)
  recordingRef.current = recording

  // Derived from selectedElementIds — must be declared before any useEffect that references it
  const selectedElementId = selectedElementIds[selectedElementIds.length - 1] ?? null
  const [showGrid, setShowGrid] = useState(false)
  const [gridSize, setGridSize] = useState(40) // synced to presentation.gridSize when changed
  // The last elements copied in this tab, for Paste on the menus when the
  // browser won't let the page read the system clipboard
  const clipboardRef = useRef(null)
  // Pastes onto the slide a copy came from, each stepping further
  const pasteCountRef = useRef(0)
  const addSlideAfterRef = useRef(null)
  const [showShortcuts, setShowShortcuts] = useState(false)
  // The presentation a problem report names (components/ReportProblem.jsx)
  useEffect(() => { setReportPresentation(presentationId); return () => setReportPresentation(null) }, [presentationId])
  // The menus show the keys as the person set them
  useShortcuts()
  // Help › Search the menus (Alt+/)
  const [showMenuSearch, setShowMenuSearch] = useState(false)
  // A menu asking the toolbar for a dropdown (Slide › Background…, Insert ›
  // Table…), and the canvas for what its right-click menu does (Crop, Edit,
  // layer order): { name, id, n }, n counting the asks
  const [toolbarRequest, setToolbarRequest] = useState(null)
  const askToolbar = useCallback(name => setToolbarRequest(r => ({ name, n: (r?.n ?? 0) + 1 })), [])
  const [canvasRequest, setCanvasRequest] = useState(null)
  const askCanvas = useCallback((name, id) => setCanvasRequest(r => ({ name, id, n: (r?.n ?? 0) + 1 })), [])
  // The inspector's tab: Format, Animate or Slide
  const [inspectorTab, setInspectorTab] = useState('format')
  // The themes panel, in the inspector's place (components/ThemeGallery.jsx)
  const [showThemes, setShowThemes] = useState(false)
  // The Themes panel's tab: its colors, or the deck's text styles
  const [themeTab, setThemeTab] = useState('colors')
  // The slide whose layout is being changed (Slide › Change layout…)
  const [layoutChangeIndex, setLayoutChangeIndex] = useState(null)
  // The getting-started checklist (utils/gettingStarted.js), and asking the
  // notes strip to open for typing
  const checklist = useChecklist()
  const [notesRequest, setNotesRequest] = useState(0)
  // A PDF's pages, to pick which go on the slide as images
  const [pdfPages, setPdfPages] = useState(null)
  const [plotImport, setPlotImport] = useState(null) // { file }: a figure to import; { source, figure }: one kept as it is, opened again
  const [htmlEditorState, setHtmlEditorState] = useState(null) // { elementId, content, width, height, mode }
  const [p5EditorState, setP5EditorState] = useState(null) // { elementId, content }
  const [codeEditorState, setCodeEditorState] = useState(null) // { elementId, content, language }
  const [latexEditorState, setLatexEditorState] = useState(null) // { elementId, content }
  const [showTemplateModal, setShowTemplateModal] = useState(false)
  const [showGithubModal, setShowGithubModal] = useState(false)
  const [githubConfig, setGithubConfig] = useState({ owner: '', repo: '', hasToken: false })
  const [githubToken, setGithubToken] = useState('')
  const [githubPushing, setGithubPushing] = useState(false)
  const [githubStatus, setGithubStatus] = useState(null) // { type: 'success'|'error', message }
  const [githubCommitMsg, setGithubCommitMsg] = useState('')

  const [showZenodoModal, setShowZenodoModal] = useState(false)
  const [zenodoConfig, setZenodoConfig] = useState({ hasToken: false, sandbox: false })
  const [zenodoToken, setZenodoToken] = useState('')
  const [zenodoPublishing, setZenodoPublishing] = useState(false)
  const [zenodoStatus, setZenodoStatus] = useState(null)
  const [zenodoMeta, setZenodoMeta] = useState({
    creators: [{ name: '', affiliation: '', orcid: '' }],
    description: '',
    keywords: '',
    license: 'cc-by-4.0',
  })
  const [zenodoPubStatus, setZenodoPubStatus] = useState(null)

  // New feature state
  const [showFindReplace, setShowFindReplace] = useState(false)
  const [showTransitionPreview, setShowTransitionPreview] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  // Who edits this presentation (cloud): { role, you, people, inviteToken }.
  // An editor doesn't get the owner's share, live, GitHub and Zenodo menus.
  const [access, setAccess] = useState(null)
  const isEditor = access?.role === 'editor'
  const [showEditorsModal, setShowEditorsModal] = useState(false)
  const [showAiLinks, setShowAiLinks] = useState(false)
  // Autosave stopped: { kind: 'conflict', version } when someone else saved
  // first, { kind: 'gone' } when the presentation is gone or this user was
  // removed from it
  const [saveProblem, setSaveProblem] = useState(null)
  // Editing live: { status: 'connecting' | 'connected' | 'disconnected',
  // unsent: changes the server hasn't confirmed, synced: the deck arrived },
  // or null when edits are saved by autosave instead
  const liveEligible = isCloud && !guest && !isTemplate
  const [live, setLive] = useState(null)
  // The live document, for the conflicts offline edits left (ConflictPanel)
  const [liveDoc, setLiveDoc] = useState(null)
  const liveRef = useRef(null)
  // Everyone's tab's state, from live editing's awareness (utils/presence.js)
  const [awarenessStates, setAwarenessStates] = useState(() => new Map())
  const peers = useMemo(
    () => peersFrom(awarenessStates, liveRef.current?.awareness?.clientID, access?.people, access?.you),
    [awarenessStates, access],
  )
  const peersRef = useRef(peers)
  peersRef.current = peers
  // A short message at the bottom of the window
  const [notice, setNotice] = useState(null)
  const noticeTimerRef = useRef(null)
  const showNotice = useCallback((message) => {
    setNotice(message)
    clearTimeout(noticeTimerRef.current)
    noticeTimerRef.current = setTimeout(() => setNotice(null), 4000)
  }, [])
  onRefusedRef.current = () => {
    const lang = editLangRef.current
    if (lang) showNotice(t('translate.banner.refused', { source: sourceDeck?.lang ? languageName(sourceDeck.lang, locale) : t('translate.switch.sourceUnnamed') }))
  }
  // Whether someone else has the element open (a text box they're typing in,
  // or its editor); if so, says who
  const heldByOther = useCallback((elementId, why = '') => {
    const peer = editorOf(peersRef.current, elementId)
    if (peer) showNotice(editingMessage(peer, why))
    return !!peer
  }, [showNotice])
  const [shareStatus, setShareStatus] = useState({ shared: false, token: null })
  // The Share button beside Present (components/HeaderMenu.jsx): a share link
  // for the owner, who edits it, and the owner's AI collaborator links (cloud,
  // not for guests; a template has no editors)
  const shareItems = [
    isCloud && !guest && !isEditor && { label: t('editor.share.shareLink'), icon: <Share2 size={13} />, action: async () => { const status = await api.getShareStatus(presentationId); setShareStatus(status); setShowShareModal(true) } },
    isCloud && !guest && !isTemplate && { label: t('editor.share.editors'), icon: <Users size={13} />, action: async () => { setAccess(await api.getCollaborators(presentationId)); setShowEditorsModal(true) } },
    isCloud && !guest && !isEditor && !isTemplate && { label: t('editor.share.aiLink'), icon: <Bot size={13} />, title: t('editor.share.aiLinkTitle'), action: () => setShowAiLinks(true) },
  ].filter(Boolean)
  const [showTimeline, setShowTimeline] = useState(false)
  const [smartGuidesEnabled, setSmartGuidesEnabled] = useState(true)
  const [showMasterPanel, setShowMasterPanel] = useState(false)
  const [showDefaultSettings, setShowDefaultSettings] = useState(false)
  const [showPresentDropdown, setShowPresentDropdown] = useState(false)
  const [showKineticModal, setShowKineticModal] = useState(false)
  const [showFileBrowser, setShowFileBrowser] = useState(false)
  const [fileBrowserFiles, setFileBrowserFiles] = useState([])
  const [fileBrowserLoading, setFileBrowserLoading] = useState(false)
  const [fileBrowserFilter, setFileBrowserFilter] = useState('all')
  const [fileBrowserCopied, setFileBrowserCopied] = useState(null)
  const [showMathGridModal, setShowMathGridModal] = useState(false)
  const [showAnimeModal, setShowAnimeModal] = useState(false)
  const [showThreeModal, setShowThreeModal] = useState(false)
  const [showBibliographyModal, setShowBibliographyModal] = useState(false)
  const [showDiagramModal, setShowDiagramModal] = useState(false)
  const [tikzEditor, setTikzEditor] = useState(null) // { elementId (null for a new diagram), state, dark }
  const [graphEditor, setGraphEditor] = useState(null) // { elementId (null for a new graph), graph, size, slideBg }
  const [equationEditor, setEquationEditor] = useState(null) // { elementId (null for a new one), equation, size, slideBg, dark }
  const [feynmanEditor, setFeynmanEditor] = useState(null) // { elementId (null for a new one), diagram, slideBg }
  const [circuitEditor, setCircuitEditor] = useState(null) // { elementId (null for a new one), circuit, slideBg }
  const [logicEditor, setLogicEditor] = useState(null) // { elementId (null for a new one), logic, slideBg }
  const [freebodyEditor, setFreebodyEditor] = useState(null) // { elementId (null for a new one), diagram, slideBg }
  const [vennEditor, setVennEditor] = useState(null) // { elementId (null for a new one), diagram, slideBg }
  const [timingEditor, setTimingEditor] = useState(null) // { elementId (null for a new one), diagram, slideBg }
  const [ganttEditor, setGanttEditor] = useState(null) // { elementId (null for a new one), diagram, slideBg }
  const [chartEditor, setChartEditor] = useState(null) // { elementId (null for a new one), chart, slideBg }
  const [viewerEditor, setViewerEditor] = useState(null) // { elementId (null for a new one), model, box, slideBg }
  const [musicEditor, setMusicEditor] = useState(null) // { elementId (null for a new one), diagram, slideBg }
  const [opticsEditor, setOpticsEditor] = useState(null) // { elementId (null for a new one), diagram, slideBg }
  const [neuralNetEditor, setNeuralNetEditor] = useState(null) // { elementId (null for a new one), diagram, slideBg }
  const [geometryEditor, setGeometryEditor] = useState(null) // { elementId (null for a new one), diagram, size, slideBg }
  const [moleculePicker, setMoleculePicker] = useState(null) // { elementId (null for a new one) }
  const [liveSession, setLiveSession] = useState(null) // { sessionId, url, reviewToken }
  const [showReviewWords, setShowReviewWords] = useState(false)
  const [showPollResults, setShowPollResults] = useState(false)
  const [liveLinkCopied, setLiveLinkCopied] = useState(false)
  const [liveViewers, setLiveViewers] = useState(0)
  const [showHistoryModal, setShowHistoryModal] = useState(false)
  const [snapshots, setSnapshots] = useState([])
  const [snapshotName, setSnapshotName] = useState('')
  const [showGitHistory, setShowGitHistory] = useState(false)
  const [gitCommits, setGitCommits] = useState([])
  const [gitLoading, setGitLoading] = useState(false)
  const [gitRestoring, setGitRestoring] = useState(null)
  const [showDiffViewer, setShowDiffViewer] = useState(false)
  const [showFontManager, setShowFontManager] = useState(false)
  const [showDatasetPanel, setShowDatasetPanel] = useState(false)
  const [customFonts, setCustomFonts] = useState([])
  const [fontGoogleName, setFontGoogleName] = useState('')
  const [fontUploading, setFontUploading] = useState(false)
  const [diffOldData, setDiffOldData] = useState(null)
  const [diffOldLabel, setDiffOldLabel] = useState('')
  const [lastSavedAt, setLastSavedAt] = useState(null)
  const [showRulers, setShowRulers] = useState(false)
  const [guides, setGuides] = useState([]) // persistent guide lines: [{ axis: 'x'|'y', position: number }]
  const [drawTool, setDrawTool] = useState(null) // null = off, { color, strokeWidth, opacity, smooth } = drawing mode
  const [pendingAddColumn, setPendingAddColumn] = useState(null) // colNum to add slide to when template modal confirms
  const [showImportSlideModal, setShowImportSlideModal] = useState(false)
  const [showBeamerModal, setShowBeamerModal] = useState(false)
  const [showSessions, setShowSessions] = useState(false)
  const [showPracticeRuns, setShowPracticeRuns] = useState(false)
  const [activeMathNode, setActiveMathNode] = useState(null) // { latex, display, fontSize, color } when inline math node is clicked
  const mathNodeUpdateRef = useRef(null) // holds the TipTap updateAttributes fn for the active math node

  // Track if we're programmatically setting editor content (to avoid loops)
  const settingContent = useRef(false)
  const saveTimerRef = useRef(null)
  const isFirstLoad = useRef(true)
  const editingElementIdRef = useRef(null)
  const currentSlideIndexRef = useRef(0)
  const selectedElementIdsRef = useRef([])

  // Keep refs in sync with state
  useEffect(() => {
    editingElementIdRef.current = editingElementId
  }, [editingElementId])

  // Clear active math node when the text element stops being edited
  useEffect(() => {
    if (!editingElementId) {
      setActiveMathNode(null)
      mathNodeUpdateRef.current = null
    }
  }, [editingElementId])

  // Listen for clicks on inline math nodes (fired by MathExtension node view)
  useEffect(() => {
    const handler = (e) => {
      setActiveMathNode({
        latex:    e.detail.latex,
        display:  e.detail.display,
        fontSize: e.detail.fontSize,
        color:    e.detail.color,
      })
      mathNodeUpdateRef.current = e.detail.update
    }
    document.addEventListener('math-node-edit', handler)
    return () => document.removeEventListener('math-node-edit', handler)
  }, [])

  useEffect(() => {
    currentSlideIndexRef.current = currentSlideIndex
  }, [currentSlideIndex])

  useEffect(() => { selectedElementIdsRef.current = selectedElementIds }, [selectedElementIds])

  // Load presentation (or template) on mount. Signed in to the cloud version,
  // it's edited live: the deck comes from the server's document, which keeps
  // everyone's copy in step (utils/liveDeck.js), and there's no autosave. If
  // that doesn't connect within LIVE_WAIT_MS, edits are saved as before.
  useEffect(() => {
    if (!presentationId) return
    let cancelled = false
    const loadFn = isTemplate ? api.getTemplate : api.getPresentation
    // Ink a Present window kept on this device because this tab was closed
    const recoverInk = deck => {
      let storage = null
      try { storage = window.localStorage } catch {}
      return recoverAnnotationBackups(deck, storage)
    }
    const opened = deck => {
      if (deck.gridSize) setGridSize(deck.gridSize)
      if (deck.guides && deck.guides.length) setGuides(deck.guides)
      setLoading(false)
      isFirstLoad.current = true
    }
    const openSaved = saved => {
      let migrated = saved
      // saved straight away, since autosave skips the first load
      if (!isTemplate) {
        const { presentation: withInk, recovered } = recoverInk(migrated)
        if (recovered) {
          migrated = withInk
          api.updatePresentation(migrated.id, migrated).catch(err => console.error('Saving recovered annotations failed', err))
        }
      }
      setDeck(migrated)
      opened(migrated)
    }
    const openLive = saved => {
      let arrived = false
      const fallBack = () => {
        clearTimeout(giveUp)
        connection.disconnect()
        liveRef.current = null
        if (cancelled) return
        setLive(null)
        openSaved(saved)
      }
      const connection = connectLive({
        id: presentationId,
        token: getAuthToken,
        onSynced: doc => {
          if (cancelled) return
          arrived = true
          clearTimeout(giveUp)
          const deck = attachDeck(doc, saved)
          setLiveDoc(doc)
          const { awareness } = connection
          const onAwareness = () => setAwarenessStates(new Map(awareness.getStates()))
          awareness.on('change', onAwareness)
          onAwareness()
          const { presentation: withInk, recovered } = recoverInk(deck)
          if (recovered) setSourceDeck(withInk)
          setLive(l => ({ ...l, synced: true }))
          opened(deck)
        },
        onStatus: status => setLive(l => l && { ...l, status }),
        onUnsent: unsent => setLive(l => l && { ...l, unsent }),
        // Removed as an editor, or the presentation deleted; before the
        // document arrives, it's more likely live editing that's broken
        onRefused: () => {
          if (!arrived) return fallBack()
          connection.disconnect()
          setSaveProblem({ kind: 'gone' })
        },
      })
      liveRef.current = connection
      setLive({ status: 'connecting', unsent: 0, synced: false })
      const giveUp = setTimeout(() => { if (!arrived) fallBack() }, LIVE_WAIT_MS)
    }
    loadFn(presentationId).then(data => {
      if (cancelled) return
      // Migrate old slide format to new elements-based format
      const migrated = {
        ...data,
        slides: (data.slides || []).map(migrateSlide)
      }
      // The desktop app's copy of a cloud presentation (cloudCopy) is edited
      // live too, over the app's own /collab, from the copy on this computer
      // (server/services/local-collab.js)
      if (liveEligible || data.cloudCopy) openLive(migrated)
      else openSaved(migrated)
    }).catch(err => {
      console.error('Failed to load presentation', err)
      setLoading(false)
    })
    return () => {
      cancelled = true
      liveRef.current?.disconnect()
      liveRef.current = null
    }
  }, [presentationId])

  // Changes not yet sent live: ask before the tab closes
  useEffect(() => {
    if (!live?.synced || (live.status === 'connected' && !live.unsent)) return
    const warn = e => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [live])

  // Load plugins on mount; guests don't get plugins. In the cloud, the
  // community plugins you installed load too, and again when you install one
  // from the Plugins dialog
  const [pluginsLoaded, setPluginsLoaded] = useState(false)
  const [, setPluginsChanged] = useState(0)
  const [showPluginBrowser, setShowPluginBrowser] = useState(false)
  const startPlugins = useCallback(() => loadPlugins({
    getPresentation: () => presentation,
    updateElement: (id, patch) => {
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map(s => ({ ...s, elements: (s.elements || []).map(el => el.id === id ? { ...el, ...patch } : el) })) }
      })
    },
    getInstalled: isCloud ? () => api.getInstalledPlugins() : null,
  }), []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (guest) return
    startPlugins().then(() => setPluginsLoaded(true)).catch(() => setPluginsLoaded(true))
  }, [])

  // Community plugin elements' pages, at the versions the deck's elements
  // record, so presenting and exporting from here have them
  const deckPluginVersions = useMemo(() => pluginVersionsIn(presentation), [presentation?.slides])
  const [versionPagesSeen, setVersionPagesSeen] = useState(0)
  useEffect(() => {
    for (const v of deckPluginVersions) loadVersionSandbox(v.pluginId, v.version).then(() => setVersionPagesSeen(n => n + 1))
  }, [deckPluginVersions.map(v => `${v.pluginId}@${v.version}`).join(',')]) // eslint-disable-line react-hooks/exhaustive-deps

  // Newer versions of the community plugins the deck uses (or, for a
  // version that's been withdrawn, one that can be had), offered above the
  // canvas and in the properties panel; plugins/pluginUpdates.js
  const [pluginCatalog, setPluginCatalog] = useState([])
  const [dismissedUpdates, setDismissedUpdates] = useState(() => new Set())
  useEffect(() => {
    if (guest) return
    api.getPluginCatalog().then(list => setPluginCatalog(Array.isArray(list) ? list : [])).catch(() => {})
  }, [])
  const pluginUpdatesAll = useMemo(
    () => pluginUpdates(presentation, pluginCatalog, { unavailable: (id, version) => versionSandbox(id, version) === null }),
    [presentation?.slides, pluginCatalog, versionPagesSeen], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const offeredUpdates = pluginUpdatesAll.filter(u => !dismissedUpdates.has(`${u.pluginId}@${u.to}`))
  const updatePlugin = useCallback((u) => {
    setPresentation(prev => (prev ? withPluginVersion(prev, u.pluginId, u.to) : prev))
    // New elements of it start at that version too
    if (registry.getPlugin(u.pluginId)?.community) {
      unloadPlugin(u.pluginId)
      startPlugins().then(() => setPluginsChanged(n => n + 1))
    }
    showNotice(tActive('editor.plugins.updated', { name: u.name, version: u.to }))
  }, [startPlugins, showNotice])

  // Load GitHub + Zenodo config on mount
  useEffect(() => {
    if (!guest) {
      api.getGithubConfig().then(setGithubConfig).catch(() => {})
      if (ZENODO_ENABLED) api.getZenodoConfig().then(setZenodoConfig).catch(() => {})
    }
  }, [])
  // The person's fonts, and in a team's deck the team's (each with teamId),
  // each loaded into the page once
  const loadedFontsRef = useRef(new Set())
  useEffect(() => {
    api.getFonts(access?.teamId || undefined).then(fonts => {
      if (Array.isArray(fonts)) {
        setCustomFonts(fonts)
        fonts.forEach(f => {
          if (loadedFontsRef.current.has(f.url)) return
          loadedFontsRef.current.add(f.url)
          if (f.source === 'google') {
            const link = document.createElement('link')
            link.rel = 'stylesheet'
            link.href = f.url
            document.head.appendChild(link)
          } else if (f.source === 'upload' && f.url) {
            const style = document.createElement('style')
            style.textContent = `@font-face { font-family: '${f.familyName}'; src: url('${f.url}'); }`
            document.head.appendChild(style)
          }
        })
      }
    }).catch(() => {})
  }, [access?.teamId])

  // The Noto font the deck's language needs (canvasFont), loaded once
  const langFontUrl = langFontHref(presentation?.lang)
  useEffect(() => {
    if (!langFontUrl || loadedFontsRef.current.has(langFontUrl)) return
    loadedFontsRef.current.add(langFontUrl)
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = langFontUrl
    document.head.appendChild(link)
  }, [langFontUrl])

  // Viewers, and a presentation past its owner's plan's limit (locked: read-only)
  useEffect(() => { viewOnlyRef.current = access?.role === 'viewer' || !!access?.locked }, [access])
  // A team's deck: the team's library (themes, fonts, datasets, templates) is
  // offered beside the person's own. { id, role, you }, role their team role
  const deckTeam = useMemo(
    () => (access?.teamId ? { id: access.teamId, role: access.teamRole, you: access.you } : null),
    [access?.teamId, access?.teamRole, access?.you])

  // Load who edits it
  useEffect(() => {
    if (presentationId && !guest && isCloud && !isTemplate) {
      api.getCollaborators(presentationId).then(setAccess).catch(() => {})
    }
  }, [presentationId])

  // Load share status
  useEffect(() => {
    if (presentationId && !guest && isCloud) {
      api.getShareStatus(presentationId).then(setShareStatus).catch(() => {})
    }
  }, [presentationId])

  const handleGithubSaveConfig = async () => {
    const data = { owner: githubConfig.owner, repo: githubConfig.repo, pagesUrl: githubConfig.pagesUrl || '' }
    if (githubToken) data.token = githubToken
    const result = await api.saveGithubConfig(data)
    setGithubConfig(result)
    setGithubToken('')
  }

  const handleGithubPush = async () => {
    setGithubPushing(true)
    setGithubStatus(null)
    try {
      const result = await api.pushToGithub(presentationId, githubCommitMsg.trim() || undefined, exportLangParam)
      setGithubStatus({ type: 'success', message: t('editor.github.pushed'), url: result.url })
      setGithubCommitMsg('')
    } catch (err) {
      setGithubStatus({ type: 'error', message: err.message })
    } finally {
      setGithubPushing(false)
    }
  }

  const handleZenodoSaveConfig = async () => {
    const data = { sandbox: zenodoConfig.sandbox }
    if (zenodoToken) data.token = zenodoToken
    try {
      const result = await api.saveZenodoConfig(data)
      setZenodoConfig(result)
      setZenodoToken('')
      setZenodoStatus({ type: 'success', message: t('editor.zenodo.settingsSaved') })
    } catch (err) {
      setZenodoStatus({ type: 'error', message: err.message })
    }
  }

  const handleZenodoPublish = async () => {
    setZenodoPublishing(true)
    setZenodoStatus(null)
    try {
      const meta = {
        creators: zenodoMeta.creators.filter(c => c.name.trim()),
        description: zenodoMeta.description.trim() || undefined,
        keywords: zenodoMeta.keywords.trim() ? zenodoMeta.keywords.split(',').map(k => k.trim()).filter(Boolean) : undefined,
        license: zenodoMeta.license || undefined,
      }
      if (!meta.creators.length) throw new Error(t('editor.zenodo.creatorRequired'))
      const result = await api.publishToZenodo(presentationId, exportLangParam ? { ...meta, lang: exportLangParam } : meta)
      setZenodoStatus({ type: 'success', message: t(result.isNewVersion ? 'editor.zenodo.publishedNewVersion' : 'editor.zenodo.published', { doi: result.doi }), url: result.url, doi: result.doi })
      api.getZenodoStatus(presentationId).then(setZenodoPubStatus).catch(() => {})
    } catch (err) {
      setZenodoStatus({ type: 'error', message: err.message })
    } finally {
      setZenodoPublishing(false)
    }
  }

  const currentSlide = presentation?.slides[currentSlideIndex]

  // Editing live: tell the others where this tab is, what it has selected,
  // and what it has open (the text box being typed in, or an element editor)
  const openElementId = editingElementId || htmlEditorState?.elementId || p5EditorState?.elementId || codeEditorState?.elementId
    || latexEditorState?.elementId || tikzEditor?.elementId || graphEditor?.elementId || equationEditor?.elementId || feynmanEditor?.elementId || circuitEditor?.elementId || logicEditor?.elementId || freebodyEditor?.elementId || vennEditor?.elementId || timingEditor?.elementId || ganttEditor?.elementId || chartEditor?.elementId || musicEditor?.elementId || viewerEditor?.elementId || opticsEditor?.elementId || neuralNetEditor?.elementId || geometryEditor?.elementId || moleculePicker?.elementId || recording?.elementId || null
  useEffect(() => {
    const awareness = live?.synced && liveRef.current?.awareness
    if (!awareness) return
    awareness.setLocalState({ user: access?.you || null, slide: currentSlide?.id || null, selected: selectedElementIds, editing: openElementId })
  }, [live?.synced, access?.you, currentSlide?.id, selectedElementIds, openElementId])

  // Someone joined since the people list was loaded: load it again
  const unknownPeople = peers.filter(p => !p.known).map(p => p.userId).sort().join()
  useEffect(() => {
    if (unknownPeople) api.getCollaborators(presentationId).then(setAccess).catch(() => {})
  }, [unknownPeople])

  // Two tabs opened the same element at the same moment: the other one keeps
  // it. A text box stops being edited here (what was typed is kept); an
  // element editor stays open, with a warning, so nothing in it is lost.
  const warnedRef = useRef(null)
  useEffect(() => {
    const own = liveRef.current?.awareness?.clientID
    if (!openElementId || own == null || !shouldLetGo(peers, own, openElementId)) return
    const peer = editorOf(peers, openElementId)
    if (openElementId === editingElementId) {
      stopEditingElement()
      showNotice(peer.self ? tActive('editor.peers.startedEditingSelf') : tActive('editor.peers.startedEditing', { name: peer.name }))
    } else if (openElementId === recording?.elementId) {
      setRecording(null)
      showNotice(peer.self ? tActive('editor.peers.openedRecordingSelf') : tActive('editor.peers.openedRecording', { name: peer.name }))
    } else if (warnedRef.current !== openElementId) {
      warnedRef.current = openElementId
      showNotice(peer.self ? tActive('editor.peers.openedSameSelf') : tActive('editor.peers.openedSame', { name: peer.name }))
    }
  }, [peers, openElementId])

  // The slides changed under the same position (someone else moved or deleted
  // slides, or undo did): keep showing the slide that was showing. When it was
  // deleted, show the one now in its place.
  const followRef = useRef({ index: 0, id: null })
  useEffect(() => {
    const slides = presentation?.slides
    if (!slides) return
    const { index, id } = followRef.current
    if (currentSlideIndex === index && id && slides[currentSlideIndex]?.id !== id) {
      const now = slides.findIndex(s => s.id === id)
      const next = now >= 0 ? now : Math.max(0, Math.min(currentSlideIndex, slides.length - 1))
      if (next !== currentSlideIndex) {
        setCurrentSlideIndex(next)
        return
      }
    }
    followRef.current = { index: currentSlideIndex, id: slides[currentSlideIndex]?.id || null }
  }, [presentation?.slides, currentSlideIndex])

  // The text box being typed in was deleted (by someone else, or with its
  // slide): stop editing it
  useEffect(() => {
    if (editingElementId && presentation && !currentSlide?.elements?.some(el => el.id === editingElementId)) {
      stopEditingElement()
      setSelectedElementIds([])
    }
  }, [presentation, editingElementId])

  // Where the others are: dots on the slides, outlines on this slide's elements
  const presenceBySlide = useMemo(() => peopleBySlide(peers), [peers])
  const remoteUse = useMemo(() => elementsInUse(peers, currentSlide?.id), [peers, currentSlide?.id])
  const othersHere = useMemo(() => distinctPeople(peers).filter(p => !p.self), [peers])

  const slideW = presentation?.slideWidth || 960
  const slideH = presentation?.slideHeight || 540

  // Previewing a slide's clicks and hovers on the canvas (utils/clickActions.js),
  // chosen per slide while editing
  const [clickPreview, setClickPreview] = useState({})
  const preview = canvasClickPreview(currentSlide?.elements, currentSlide ? clickPreview[currentSlide.id] : null, selectedElementIds)
  // The element whose state is being recorded shows in that state
  const canvasElements = recording ? preview.elements.map(el => el.id === recording.elementId ? withState(el, recording.stateId) : el) : preview.elements
  const canvasSlide = currentSlide && canvasElements !== currentSlide.elements ? { ...currentSlide, elements: canvasElements } : currentSlide
  const canvasFadedIds = recording && preview.fadedIds.has(recording.elementId) ? new Set([...preview.fadedIds].filter(id => id !== recording.elementId)) : preview.fadedIds

  // Recording stops when something else is selected, or the element or its
  // state goes (deleted here or by someone else, or undone)
  useEffect(() => {
    if (!recording) return
    const el = currentSlide?.elements?.find(e => e.id === recording.elementId)
    const only = selectedElementIds.length === 1 && selectedElementIds[0] === recording.elementId
    if (!only || !el?.states?.some(st => st.id === recording.stateId)) setRecording(null)
  }, [recording, selectedElementIds, currentSlide])
  // A selected flip card is edited on the face the new preview shows
  const setPreviewMode = mode => {
    if (!currentSlide) return
    setClickPreview(prev => ({ ...prev, [currentSlide.id]: mode }))
    setSelectedElementIds(ids => seenLast(currentSlide.elements, ids, mode))
  }

  // Selecting a tab or hotspot previews its click or hover, and selecting
  // something the preview hides switches to a click or hover that shows it
  useEffect(() => {
    if (!currentSlide || selectedElementIds.length !== 1) return
    const mode = previewForSelection(currentSlide.elements, selectedElementIds[0], preview.mode)
    if (mode) setPreviewMode(mode)
  }, [selectedElementIds, currentSlide?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  // Only what the deck cites is numbered, in the order the deck is set to, and
  // the references slide lists the same entries (utils/citationIndex.js)
  const citationIndex = useMemo(() => buildCitationIndex(presentation), [presentation])
  const referencedEntries = citationIndex.entries
  const citationMarkerCounts = useMemo(() => (showBibliographyModal ? countStaleMarkers(presentation) : { stale: 0, unlinked: 0 }), [showBibliographyModal, presentation])
  const hasReferencesSlide = referencedEntries.length > 0
  const referencesSlideIndex = hasReferencesSlide ? presentation.slides.length : -1
  const isViewingReferences = currentSlideIndex === referencesSlideIndex && hasReferencesSlide

  // TipTap editor
  const editor = useEditor({
    extensions: textExtensions(),
    content: '',
    onUpdate: ({ editor }) => {
      // Don't trigger if we're setting content programmatically
      if (settingContent.current) return
      const elemId = editingElementIdRef.current
      const slideIdx = currentSlideIndexRef.current
      if (!elemId) return
      const html = editor.getHTML()
      setPresentation(prev => {
        if (!prev) return prev
        return {
          ...prev,
          slides: prev.slides.map((s, i) =>
            i === slideIdx ? {
              ...s,
              elements: s.elements.map(el =>
                el.id === elemId ? { ...el, content: html } : el
              )
            } : s
          )
        }
      })
    }
  })

  // When presentation first loads, clear editor content
  useEffect(() => {
    if (editor && presentation && isFirstLoad.current) {
      isFirstLoad.current = false
      settingContent.current = true
      editor.commands.setContent('', false)
      settingContent.current = false
    }
  }, [editor, presentation])

  // When currentSlideIndex changes, reset selection and editing
  useEffect(() => {
    setSelectedElementIds([])
    setEditingElementId(null)
    editingElementIdRef.current = null
    if (editor) {
      settingContent.current = true
      editor.commands.setContent('', false)
      settingContent.current = false
    }
  }, [currentSlideIndex]) // eslint-disable-line react-hooks/exhaustive-deps

  // Present-mode ink: the Present window sends its annotation set after each
  // change; saving it goes through autosave like any other edit
  useEffect(() => {
    const onMessage = e => {
      if (e.origin !== window.location.origin || e.data?.type !== ANNOTATION_MESSAGE || e.data.presentationId !== presentationId) return
      setSourceDeck(prev => upsertAnnotationSet(prev, e.data.set))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [presentationId])

  // Practice runs: the practice window sends its run as it goes; it's kept
  // with the deck (not an undo step) and saved like any other edit
  useEffect(() => {
    const onMessage = e => {
      if (e.origin !== window.location.origin || e.data?.type !== PRACTICE_MESSAGE || e.data.presentationId !== presentationId) return
      setSourceDeck(prev => upsertPracticeRun(prev, e.data.run))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [presentationId])

  // The rows graphs' data lines plot, and the datasets HTML, p5 and plugin
  // elements name, fetched for the canvas, the graph editor and Present,
  // whose page is built at the click (graphData.js). Those elements'
  // parallax.datasets is answered from them (embedBridge.js); plugins'
  // ctx.datasets reads the deck's datasets through datasetManager
  useEffect(() => {
    const id = isTemplate ? null : presentationId
    setGraphDataPresentation(id)
    datasetManager.setPresentation(id)
  }, [presentationId, isTemplate])
  useEffect(() => {
    if (!presentation || isTemplate) return
    loadGraphData(deckGraphs(presentation))
    loadEmbedData(presentation)
  }, [presentation, isTemplate])
  // Graphs draw lines that plot polls from the deck's polls
  useEffect(() => { setGraphPolls(presentation) }, [presentation])
  const dataPresentation = useRef(presentation)
  dataPresentation.current = presentation
  useEffect(() => installEmbedDatasets(() => dataPresentation.current), [])

  // Presents with drawing on, into a new annotation set or on with `set`
  const presentAnnotated = useCallback((set = null) => {
    tickStep('present')
    // A translated deck's window has a menu of its languages, opening in the
    // one being edited
    const items = sourceDeck ? deckLanguageMenu(sourceDeck) : []
    const languages = items.length > 1 ? { current: activeEditLang || cleanLang(sourceDeck.lang), items, decks: Object.fromEntries(items.map(i => [i.code, localizeDeck(sourceDeck, i.code)])) } : undefined
    if (isTemplate) return presentInWindow(presentation, { locale, languages })
    presentInWindow(presentation, { annotationSet: set ? JSON.parse(JSON.stringify(set)) : newAnnotationSet(), locale, languages })
  }, [presentation, sourceDeck, activeEditLang, isTemplate, locale])

  // Auto-save with debounce; stopped while a save was refused, and not used
  // while editing live
  useEffect(() => {
    if (!sourceDeck || isFirstLoad.current || saveProblem || live) return
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)

    setSaveStatus('saving')
    saveTimerRef.current = setTimeout(async () => {
      // A viewer's, or a read-only presentation's, changes aren't saved (the
      // server would refuse them)
      if (viewOnlyRef.current) { setSaveStatus(''); return }
      try {
        const saveFn = isTemplate ? api.updateTemplate : api.updatePresentation
        await saveFn(sourceDeck.id, sourceDeck)
        setSaveStatus('saved')
        setLastSavedAt(new Date())
        setTimeout(() => setSaveStatus(''), 2000)
      } catch (err) {
        console.error('Auto-save failed', err)
        setSaveStatus('')
        if (err.code === 'conflict') setSaveProblem({ kind: 'conflict', version: err.version })
        else if (err.status === 404) setSaveProblem({ kind: 'gone' })
      }
    }, 1500)

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    }
  }, [sourceDeck, saveProblem, live])

  // After a refused save: start over from what's saved, dropping this tab's
  // changes since, or save this tab's copy over it
  const loadSavedVersion = async () => {
    if (editingElementId) stopEditingElement()
    const saved = await api.getPresentation(presentationId)
    resetDeck({ ...saved, slides: (saved.slides || []).map(migrateSlide) })
    setCurrentSlideIndex(i => Math.max(0, Math.min(i, (saved.slides?.length || 1) - 1)))
    setSaveProblem(null)
  }
  const saveOverVersion = () => {
    api.saveOverVersion(presentationId, saveProblem.version)
    setSaveProblem(null)
  }

  const updateCurrentSlide = useCallback((updates) => {
    setPresentation(prev => {
      if (!prev) return prev
      if (updates.__replaceAllSlides) {
        return { ...prev, slides: updates.__replaceAllSlides }
      }
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndex ? { ...s, ...updates } : s
        )
      }
    })
  }, [currentSlideIndex])

  const updateElement = useCallback((id, updates) => {
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? {
            ...s,
            elements: s.elements.map(el =>
              el.id === id ? editElement(recordingRef.current, el, updates) : el
            )
          } : s
        )
      }
    })
  }, [])

  // A caption citing `entry`, fetched for an element (a PubChem compound's
  // record): the entry joins the library unless it holds the same work, and
  // the caption cites whichever is there. By id, on whichever slide it's on,
  // since the slide or the selection may have changed while it was fetched.
  const citeElement = useCallback((id, entry, caption) => {
    setPresentation(prev => {
      if (!prev) return prev
      const library = prev.bibliography || []
      const known = workFinder(library)(entry)
      return {
        ...prev,
        bibliography: known ? library : [...library, entry],
        slides: prev.slides.map(s => s.elements?.some(el => el.id === id) ? {
          ...s,
          elements: s.elements.map(el => el.id === id ? { ...el, ...caption, citationKey: (known || entry).key } : el),
        } : s),
      }
    })
  }, [])

  const deleteElement = useCallback((id) => {
    if (heldByOther(id, 'notDeleted')) return
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? {
            ...s,
            elements: s.elements.filter(el => el.id !== id)
          } : s
        )
      }
    })
    setSelectedElementIds(prev => prev.filter(x => x !== id))
    if (editingElementId === id) setEditingElementId(null)
  }, [editingElementId])

  const addTextElement = useCallback(() => {
    const newEl = {
      id: crypto.randomUUID(),
      type: 'text',
      x: 80, y: 160, width: 600, height: 180, zIndex: 1,
      content: '<p><span style="font-size: 32px; color: #94a3b8">New text</span></p>'
    }
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? {
            ...s,
            elements: [...(s.elements || []), newEl]
          } : s
        )
      }
    })
    setSelectedElementIds([newEl.id])
  }, [])

  const addTextPathElement = useCallback(() => {
    const angle = 15
    const fontSize = 64
    const width = 500
    const dy = Math.abs(width * Math.tan((angle * Math.PI) / 180))
    const height = Math.ceil(dy + fontSize * 2.4)
    const newEl = {
      id: crypto.randomUUID(),
      type: 'textpath',
      x: 230, y: Math.round((slideH - height) / 2),
      width, height, zIndex: 2,
      content: 'Text on path',
      fontSize, fontFamily: 'sans-serif',
      color: '#ffffff', fontWeight: 'normal', fontStyle: 'normal',
      letterSpacing: 0, textAnchor: 'start', startOffset: 0,
      angle, showPath: true, pathSide: 'bottom',
    }
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s
        )
      }
    })
    setSelectedElementIds([newEl.id])
  }, [slideH])

  const addText3dElement = useCallback(() => {
    const width = 640, height = 220
    const newEl = {
      id: crypto.randomUUID(),
      type: 'text3d',
      x: Math.round((slideW - width) / 2), y: Math.round((slideH - height) / 2),
      width, height, zIndex: 2,
      ...TEXT3D_DEFAULTS,
    }
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s
        )
      }
    })
    setSelectedElementIds([newEl.id])
  }, [slideW, slideH])

  const addImageElement = useCallback((src, dropX, dropY) => {
    tickStep('image')
    const newEl = {
      id: crypto.randomUUID(),
      type: 'image',
      x: dropX !== undefined ? Math.max(0, Math.min(560, dropX - 200)) : 130,
      y: dropY !== undefined ? Math.max(0, Math.min(240, dropY - 150)) : 100,
      width: 400, height: 300, zIndex: 2,
      src,
      objectFit: 'contain',
      alt: ''
    }
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? {
            ...s,
            elements: [...(s.elements || []), newEl]
          } : s
        )
      }
    })
    setSelectedElementIds([newEl.id])
  }, [])

  const DEFAULT_HTML = `<style>* { box-sizing: border-box; margin: 0; } body { background: transparent; overflow: hidden; display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; color: white; font-family: sans-serif; }</style>
<div style="text-align:center;padding:20px;">
  <h2>HTML Embed</h2>
  <p>Edit this content</p>
</div>`

  const DEFAULT_D3 = `<script src="${libUrl('d3', 'dist/d3.min.js')}"><\/script>
<style>* { box-sizing: border-box; margin: 0; } body { background: transparent; overflow: hidden; }</style>
<svg id="viz" width="100%" height="100%" style="display:block;"></svg>
<script>
const W = window.innerWidth, H = window.innerHeight;
const svg = d3.select('#viz').attr('viewBox', \`0 0 \${W} \${H}\`);
const data = Array.from({length: 30}, () => ({ x: Math.random()*W, y: Math.random()*H, r: 8+Math.random()*20 }));
svg.selectAll('circle').data(data).join('circle')
  .attr('cx', d => d.x).attr('cy', d => d.y).attr('r', d => d.r)
  .attr('fill', (d,i) => d3.schemeTableau10[i%10]).attr('opacity', 0.8);
<\/script>`

  const addPluginElement = useCallback((fullType) => {
    const el = createPluginElement(fullType)
    if (!el) return
    setPresentation(prev => {
      if (!prev) return prev
      return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), el] } : s) }
    })
    setSelectedElementIds([el.id])
  }, [])

  const addHtmlElement = useCallback(() => {
    const newEl = {
      id: crypto.randomUUID(),
      type: 'html',
      x: 0, y: 0, width: slideW, height: slideH, zIndex: 2,
      content: DEFAULT_HTML
    }
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s
        )
      }
    })
    setSelectedElementIds([newEl.id])
    setHtmlEditorState({ elementId: newEl.id, content: DEFAULT_HTML, width: newEl.width, height: newEl.height, mode: 'code' })
  }, [DEFAULT_HTML])

  const addD3Element = useCallback(() => {
    const newEl = {
      id: crypto.randomUUID(),
      type: 'html',
      x: 0, y: 0, width: slideW, height: slideH, zIndex: 2,
      content: DEFAULT_D3
    }
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s
        )
      }
    })
    setSelectedElementIds([newEl.id])
    setHtmlEditorState({ elementId: newEl.id, content: DEFAULT_D3, width: newEl.width, height: newEl.height, mode: 'code' })
  }, [DEFAULT_D3])

  const insertKineticText = useCallback((html, width, height) => {
    const w = width || slideW - 80
    const h = height || 120
    const newEl = {
      id: crypto.randomUUID(),
      type: 'html',
      x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
      width: w, height: h, zIndex: 2,
      content: html
    }
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s
        )
      }
    })
    setSelectedElementIds([newEl.id])
    setShowKineticModal(false)
  }, [slideW])

  // mode: 'content' or 'code'; left out, an embed with a content block opens
  // on its form (utils/embedContent.js) and any other on its code
  const openHtmlEditor = useCallback((elementId, mode) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'html' || heldByOther(elementId)) return
    setHtmlEditorState({ elementId, content: element.content || '', width: element.width, height: element.height, steps: Number(element.steps) || 0, mode })
  }, [presentation])

  const commitHtmlEdit = useCallback((content) => {
    if (!htmlEditorState) return
    updateElement(htmlEditorState.elementId, { content })
    setHtmlEditorState(null)
  }, [htmlEditorState, updateElement])

  const DEFAULT_P5 = `function setup() {
  createCanvas(windowWidth, windowHeight)
  noLoop()
}

function draw() {
  clear()
  fill(255)
  noStroke()
  textAlign(CENTER, CENTER)
  const str = 'Hello World'
  for (let i = 0; i < str.length; i++) {
    const t = i / (str.length - 1)
    const x = map(t, 0, 1, 80, width - 80)
    const y = height / 2 + sin(t * TWO_PI) * height * 0.2
    const angle = cos(t * TWO_PI) * 0.4
    textSize(map(sin(t * PI), 0, 1, 24, 54))
    push()
    translate(x, y)
    rotate(angle)
    text(str[i], 0, 0)
    pop()
  }
}`

  const addP5Element = useCallback(() => {
    const newEl = {
      id: crypto.randomUUID(),
      type: 'p5',
      x: 0, y: 0, width: slideW, height: slideH, zIndex: 2,
      content: DEFAULT_P5,
    }
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s
        )
      }
    })
    setSelectedElementIds([newEl.id])
    setP5EditorState({ elementId: newEl.id, content: DEFAULT_P5 })
  }, [DEFAULT_P5, slideW, slideH])

  const openP5Editor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'p5' || heldByOther(elementId)) return
    setP5EditorState({ elementId, content: element.content || '' })
  }, [presentation])

  const commitP5Edit = useCallback(() => {
    if (!p5EditorState) return
    updateElement(p5EditorState.elementId, { content: p5EditorState.content })
    setP5EditorState(null)
  }, [p5EditorState, updateElement])

  const addCodeElement = useCallback(() => {
    const newEl = {
      id: crypto.randomUUID(),
      type: 'code',
      x: 80, y: 80, width: 600, height: 320, zIndex: 2,
      content: '// Write your code here\nfunction hello() {\n  return "Hello, World!"\n}',
      language: 'javascript',
      fontSize: 14,
    }
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s
        )
      }
    })
    setSelectedElementIds([newEl.id])
    setCodeEditorState({ elementId: newEl.id, content: newEl.content, language: newEl.language })
  }, [])

  const openCodeEditor = useCallback((elementId) => {
    const slide = presentation?.slides[currentSlideIndexRef.current]
    const element = slide?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'code' || heldByOther(elementId)) return
    setCodeEditorState({ elementId, content: element.content || '', language: element.language || 'javascript' })
  }, [presentation])

  const commitCodeEdit = useCallback(() => {
    if (!codeEditorState) return
    updateElement(codeEditorState.elementId, { content: codeEditorState.content, language: codeEditorState.language })
    setCodeEditorState(null)
  }, [codeEditorState, updateElement])

  const DEFAULT_LATEX = `\\begin{tikzpicture}
  \\draw[thick,->] (0,0) -- (4,0) node[right] {$x$};
  \\draw[thick,->] (0,0) -- (0,3) node[above] {$y$};
  \\draw[blue,thick] (0,0) sin (1,1) cos (2,0) sin (3,-1) cos (4,0);
  \\node at (2,-0.8) {$f(x) = \\sin(x)$};
\\end{tikzpicture}`

  const addLatexElement = useCallback(() => {
    const newEl = {
      id: crypto.randomUUID(),
      type: 'latex',
      x: 80, y: 80, width: 500, height: 380, zIndex: 2,
      content: DEFAULT_LATEX
    }
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s
        )
      }
    })
    setSelectedElementIds([newEl.id])
    setLatexEditorState({ elementId: newEl.id, content: DEFAULT_LATEX })
  }, [])

  const openLatexEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'latex' || heldByOther(elementId)) return
    setLatexEditorState({ elementId, content: element.content || '' })
  }, [presentation])

  const commitLatexEdit = useCallback(() => {
    if (!latexEditorState) return
    updateElement(latexEditorState.elementId, { content: latexEditorState.content })
    setLatexEditorState(null)
  }, [latexEditorState, updateElement])

  // Opens the TikZ diagram editor on a canvas as dark or light as the slide,
  // so the diagram looks there as it will on the slide
  const slideIsDark = useCallback(() => {
    // The slide's own background, or the theme's (utils/themes.js)
    return slidePalette(presentation?.slides[currentSlideIndexRef.current], presentation?.theme, presentation?.themeColors).dark
  }, [presentation])

  const openTikzEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'tikz' || heldByOther(elementId)) return
    setTikzEditor({ elementId, state: element.editorState || null, dark: slideIsDark() })
  }, [presentation, slideIsDark])

  // The slide's color behind the graph editor's preview
  const slideBackdrop = useCallback(() => {
    const slide = presentation?.slides[currentSlideIndexRef.current]
    const bg = slide?.background
    if (bg?.type === 'color' && bg.color) return bg.color
    if (!ownBackground(bg)) return deckTheme(presentation?.theme, presentation?.themeColors).background
    return slideIsDark() ? '#1e1e2e' : '#ffffff'
  }, [presentation, slideIsDark])
  // The slide's theme's colors of stability, for a graph's fixed points
  const slideStability = useCallback(() => graphStability(slidePalette(presentation?.slides[currentSlideIndexRef.current], presentation?.theme, presentation?.themeColors)), [presentation])

  const addGraph = useCallback(() => {
    setGraphEditor({ elementId: null, graph: defaultGraph(slideIsDark()), size: GRAPH_SIZE, slideBg: slideBackdrop(), stability: slideStability() })
  }, [slideIsDark, slideBackdrop, slideStability])
  const addGraph3d = useCallback(() => {
    setGraphEditor({ elementId: null, graph: defaultGraph3d(slideIsDark()), size: GRAPH_SIZE, slideBg: slideBackdrop(), stability: slideStability() })
  }, [slideIsDark, slideBackdrop, slideStability])

  const openGraphEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'graph' || heldByOther(elementId)) return
    const graph = {}
    for (const key of GRAPH_FIELDS) if (element[key] !== undefined) graph[key] = element[key]
    setGraphEditor({ elementId, graph, size: { w: element.width, h: element.height }, slideBg: slideBackdrop(), stability: slideStability() })
  }, [presentation, slideBackdrop, slideStability])

  const saveGraph = useCallback((graph) => {
    const elementId = graphEditor?.elementId
    if (elementId) {
      updateElement(elementId, graph)
    } else {
      const newEl = {
        id: crypto.randomUUID(), type: 'graph', x: Math.round((slideW - GRAPH_SIZE.w) / 2), y: Math.round((slideH - GRAPH_SIZE.h) / 2),
        width: GRAPH_SIZE.w, height: GRAPH_SIZE.h, zIndex: 2, ...graph,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setGraphEditor(null)
  }, [graphEditor, updateElement, slideW, slideH])

  // An imported figure's graph (PlotImportModal), in the middle of the slide
  const insertImportedPlot = useCallback((graph, size) => {
    const w = Math.round(size?.w || GRAPH_SIZE.w), h = Math.round(size?.h || GRAPH_SIZE.h)
    const newEl = {
      id: crypto.randomUUID(), type: 'graph', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
      width: w, height: h, zIndex: 2, ...graph,
    }
    setPresentation(prev => {
      if (!prev) return prev
      return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
    })
    setSelectedElementIds([newEl.id])
    setPlotImport(null)
  }, [slideW, slideH])

  // A PDF or SVG dropped on the slide: a figure matplotlib saved goes in
  // whole, as one image, with its file, to be cut into pieces that come and
  // go when it's opened again (right-click › Edit figure layers…); anything
  // else, as before: an SVG as an image, a PDF's pages to choose from
  const addDroppedFigure = useCallback(async (file, dropX, dropY) => {
    const made = await figureFromFile(file).catch(() => null)
    if (!made) {
      if (plotKind(file) === 'svg') {
        try { const r = await api.uploadFile(file); if (r.url) addImageElement(r.url, dropX, dropY) }
        catch (err) { showNotice(tActive('editor.notice.imageUploadFailed', { error: err.message })) }
        return
      }
      showNotice(tActive('editor.notice.readingPdf'))
      try { setPdfPages(await loadPdfPages(file)) }
      catch (err) { showNotice(tActive('editor.notice.pdfReadFailed', { error: err.message })) }
      return
    }
    try {
      const upload = async f => { const r = await api.uploadFile(f); if (!r?.url) throw new Error(tActive('editor.notice.nothingCameBack')); return r.url }
      const kind = made.result.kind
      const src = await upload(file.type ? file : new File([file], file.name, { type: kind === 'pdf' ? 'application/pdf' : 'image/svg+xml' }))
      const name = baseName(file.name).replace(/[^\w.-]+/g, '-').slice(0, 40) || 'figure'
      const url = kind === 'svg' ? src : await upload(new File([made.image], `${name}.png`, { type: made.type }))
      const el = wholeFigure(made.result.plot, { url, meta: { src, file: file.name } })
      // Centered where it was dropped, on the slide
      el.x = Math.max(0, Math.min(slideW - el.width, Math.round(dropX - el.width / 2)))
      el.y = Math.max(0, Math.min(slideH - el.height, Math.round(dropY - el.height / 2)))
      // Over what's on the slide
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), { ...el, zIndex: Math.max(1, ...(s.elements || []).map(e => e.zIndex || 0)) + 1 }] } : s) }
      })
      setSelectedElementIds([el.id])
      showNotice(tActive('editor.notice.figureAdded'))
    } catch (err) {
      showNotice(tActive('editor.notice.figureFailed', { error: err.message }))
    }
  }, [addImageElement, showNotice, slideW, slideH])

  // A figure kept as it is (PlotImportModal): its pieces, stacked in one
  // group in the middle of the slide; or, opened again, in place of the
  // pieces it had, wherever they are
  const insertKeptFigure = useCallback((elements, { replace } = {}) => {
    if (!elements?.length) return
    if (replace?.length) {
      const gone = new Set(replace)
      setPresentation(prev => {
        if (!prev) return prev
        return {
          ...prev,
          slides: prev.slides.map(s => {
            const els = s.elements || []
            const at = els.findIndex(e => gone.has(e.id))
            if (at < 0) return s
            const before = els.slice(0, at).filter(e => !gone.has(e.id))
            return { ...s, elements: [...before, ...elements, ...els.slice(at).filter(e => !gone.has(e.id))] }
          }),
        }
      })
      setSelectedElementIds(elements.map(el => el.id))
      setPlotImport(null)
      return
    }
    const { width: w, height: h } = elements[0]
    const dx = Math.round((slideW - w) / 2), dy = Math.round((slideH - h) / 2)
    const placed = elements.map(el => ({ ...el, x: el.x + dx, y: el.y + dy }))
    setPresentation(prev => {
      if (!prev) return prev
      return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), ...placed] } : s) }
    })
    setSelectedElementIds(placed.map(el => el.id))
    setPlotImport(null)
  }, [slideW, slideH])

  const addEquation = useCallback(() => {
    setEquationEditor({ elementId: null, equation: defaultEquation(slideIsDark()), size: EQUATION_SIZE, slideBg: slideBackdrop(), dark: slideIsDark() })
  }, [slideIsDark, slideBackdrop])

  const openEquationEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'equation' || heldByOther(elementId)) return
    const equation = {}
    for (const key of EQUATION_FIELDS) if (element[key] !== undefined) equation[key] = element[key]
    setEquationEditor({ elementId, equation, size: { w: element.width, h: element.height }, slideBg: slideBackdrop(), dark: slideIsDark() })
  }, [presentation, slideBackdrop, slideIsDark])

  const saveEquation = useCallback((equation, size) => {
    const elementId = equationEditor?.elementId
    const w = Math.round(size?.w || EQUATION_SIZE.w), h = Math.round(size?.h || EQUATION_SIZE.h)
    if (elementId) {
      updateElement(elementId, { ...equation, width: w, height: h })
    } else {
      const newEl = {
        id: crypto.randomUUID(), type: 'equation', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
        width: w, height: h, zIndex: 2, ...equation,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setEquationEditor(null)
  }, [equationEditor, updateElement, slideW, slideH])

  const addFeynman = useCallback(() => {
    setFeynmanEditor({ elementId: null, diagram: defaultFeynman(slideIsDark()), slideBg: slideBackdrop() })
  }, [slideIsDark, slideBackdrop])

  const openFeynmanEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'feynman' || heldByOther(elementId)) return
    const diagram = {}
    for (const key of FEYNMAN_FIELDS) if (element[key] !== undefined) diagram[key] = element[key]
    setFeynmanEditor({ elementId, diagram, slideBg: slideBackdrop() })
  }, [presentation, slideBackdrop])

  const saveFeynman = useCallback((diagram) => {
    const elementId = feynmanEditor?.elementId
    const box = feynmanBox(diagram)
    if (elementId) {
      const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
      // Keep its width; its height follows the diagram's new shape
      const w = element?.width || Math.round(box.w)
      updateElement(elementId, { ...diagram, height: Math.max(20, Math.round(w * box.h / box.w)) })
    } else {
      const scale = Math.min(1, (slideW * 0.6) / box.w, (slideH * 0.7) / box.h)
      const w = Math.round(box.w * scale), h = Math.round(box.h * scale)
      const newEl = {
        id: crypto.randomUUID(), type: 'feynman', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
        width: w, height: h, zIndex: 2, ...diagram,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setFeynmanEditor(null)
  }, [feynmanEditor, presentation, updateElement, slideW, slideH])

  const addCircuit = useCallback(() => {
    setCircuitEditor({ elementId: null, circuit: defaultCircuit(slideIsDark()), slideBg: slideBackdrop() })
  }, [slideIsDark, slideBackdrop])

  const openCircuitEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'circuit' || heldByOther(elementId)) return
    const circuit = {}
    for (const key of CIRCUIT_FIELDS) if (element[key] !== undefined) circuit[key] = element[key]
    setCircuitEditor({ elementId, circuit, slideBg: slideBackdrop() })
  }, [presentation, slideBackdrop])

  const saveCircuit = useCallback((circuit) => {
    const elementId = circuitEditor?.elementId
    const box = circuitBox(circuit)
    if (elementId) {
      const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
      // Keep its width; its height follows the circuit's new shape
      const w = element?.width || Math.round(box.w)
      updateElement(elementId, { ...circuit, height: Math.max(20, Math.round(w * box.h / box.w)) })
    } else {
      const scale = Math.min(1, (slideW * 0.6) / box.w, (slideH * 0.7) / box.h)
      const w = Math.round(box.w * scale), h = Math.round(box.h * scale)
      const newEl = {
        id: crypto.randomUUID(), type: 'circuit', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
        width: w, height: h, zIndex: 2, ...circuit,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setCircuitEditor(null)
  }, [circuitEditor, presentation, updateElement, slideW, slideH])

  const addLogic = useCallback(() => {
    setLogicEditor({ elementId: null, logic: defaultLogic(slideIsDark()), slideBg: slideBackdrop() })
  }, [slideIsDark, slideBackdrop])

  const openLogicEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'logic' || heldByOther(elementId)) return
    const logic = {}
    for (const key of LOGIC_FIELDS) if (element[key] !== undefined) logic[key] = element[key]
    setLogicEditor({ elementId, logic, slideBg: slideBackdrop() })
  }, [presentation, slideBackdrop])

  const saveLogic = useCallback((logic) => {
    const elementId = logicEditor?.elementId
    const box = logicBox(logic)
    if (elementId) {
      const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
      // Keep its width; its height follows the diagram's new shape
      const w = element?.width || Math.round(box.w)
      updateElement(elementId, { ...logic, height: Math.max(20, Math.round(w * box.h / box.w)) })
    } else {
      const scale = Math.min(1, (slideW * 0.7) / box.w, (slideH * 0.7) / box.h)
      const w = Math.round(box.w * scale), h = Math.round(box.h * scale)
      const newEl = {
        id: crypto.randomUUID(), type: 'logic', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
        width: w, height: h, zIndex: 2, ...logic,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setLogicEditor(null)
  }, [logicEditor, presentation, updateElement, slideW, slideH])

  const addFreebody = useCallback(() => {
    setFreebodyEditor({ elementId: null, diagram: defaultFreebody(slideIsDark()), slideBg: slideBackdrop() })
  }, [slideIsDark, slideBackdrop])

  const openFreebodyEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'freebody' || heldByOther(elementId)) return
    const diagram = {}
    for (const key of FREEBODY_FIELDS) if (element[key] !== undefined) diagram[key] = element[key]
    setFreebodyEditor({ elementId, diagram, slideBg: slideBackdrop() })
  }, [presentation, slideBackdrop])

  const saveFreebody = useCallback((diagram) => {
    const elementId = freebodyEditor?.elementId
    const box = freebodyBox(diagram)
    if (elementId) {
      const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
      // Keep its width; its height follows the diagram's new shape
      const w = element?.width || Math.round(box.w)
      updateElement(elementId, { ...diagram, height: Math.max(20, Math.round(w * box.h / box.w)) })
    } else {
      const scale = Math.min(1, (slideW * 0.6) / box.w, (slideH * 0.75) / box.h)
      const w = Math.round(box.w * scale), h = Math.round(box.h * scale)
      const newEl = {
        id: crypto.randomUUID(), type: 'freebody', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
        width: w, height: h, zIndex: 2, ...diagram,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setFreebodyEditor(null)
  }, [freebodyEditor, presentation, updateElement, slideW, slideH])

  const addVenn = useCallback(() => {
    setVennEditor({ elementId: null, diagram: defaultVenn(slideIsDark()), slideBg: slideBackdrop() })
  }, [slideIsDark, slideBackdrop])

  const openVennEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'venn' || heldByOther(elementId)) return
    const diagram = {}
    for (const key of VENN_FIELDS) if (element[key] !== undefined) diagram[key] = element[key]
    setVennEditor({ elementId, diagram, slideBg: slideBackdrop() })
  }, [presentation, slideBackdrop])

  const saveVenn = useCallback((diagram) => {
    const elementId = vennEditor?.elementId
    const box = vennBox(diagram)
    if (elementId) {
      const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
      // Keep its width; its height follows the diagram's new shape
      const w = element?.width || Math.round(box.w)
      updateElement(elementId, { ...diagram, height: Math.max(20, Math.round(w * box.h / box.w)) })
    } else {
      const fit = Math.min(1, (slideW * 0.6) / box.w, (slideH * 0.75) / box.h)
      const w = Math.round(box.w * fit), h = Math.round(box.h * fit)
      const newEl = {
        id: crypto.randomUUID(), type: 'venn', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
        width: w, height: h, zIndex: 2, ...diagram,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setVennEditor(null)
  }, [vennEditor, presentation, updateElement, slideW, slideH])

  const addTiming = useCallback(() => {
    setTimingEditor({ elementId: null, diagram: defaultTiming(slideIsDark()), slideBg: slideBackdrop() })
  }, [slideIsDark, slideBackdrop])

  const openTimingEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'timing' || heldByOther(elementId)) return
    const diagram = {}
    for (const key of TIMING_FIELDS) if (element[key] !== undefined) diagram[key] = element[key]
    setTimingEditor({ elementId, diagram, slideBg: slideBackdrop() })
  }, [presentation, slideBackdrop])

  const saveTiming = useCallback((diagram) => {
    const elementId = timingEditor?.elementId
    const box = timingBox(diagram)
    if (elementId) {
      const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
      // Keep its width; its height follows the diagram's new shape
      const w = element?.width || Math.round(box.w)
      updateElement(elementId, { ...diagram, height: Math.max(20, Math.round(w * box.h / box.w)) })
    } else {
      // As wide as fits: timing diagrams are long
      const fit = Math.min(1.6, (slideW * 0.9) / box.w, (slideH * 0.8) / box.h)
      const w = Math.round(box.w * fit), h = Math.round(box.h * fit)
      const newEl = {
        id: crypto.randomUUID(), type: 'timing', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
        width: w, height: h, zIndex: 2, ...diagram,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setTimingEditor(null)
  }, [timingEditor, presentation, updateElement, slideW, slideH])

  const addGantt = useCallback(() => {
    setGanttEditor({ elementId: null, diagram: defaultGantt(slideIsDark()), slideBg: slideBackdrop() })
  }, [slideIsDark, slideBackdrop])

  const openGanttEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'gantt' || heldByOther(elementId)) return
    const diagram = {}
    for (const key of GANTT_FIELDS) if (element[key] !== undefined) diagram[key] = element[key]
    setGanttEditor({ elementId, diagram, slideBg: slideBackdrop() })
  }, [presentation, slideBackdrop])

  const saveGantt = useCallback((diagram) => {
    const elementId = ganttEditor?.elementId
    const box = ganttBox(diagram)
    if (elementId) {
      const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
      // Keep its width; its height follows the chart's new shape
      const w = element?.width || Math.round(box.w)
      updateElement(elementId, { ...diagram, height: Math.max(20, Math.round(w * box.h / box.w)) })
    } else {
      const fit = Math.min(1, (slideW * 0.9) / box.w, (slideH * 0.82) / box.h)
      const w = Math.round(box.w * fit), h = Math.round(box.h * fit)
      const newEl = {
        id: crypto.randomUUID(), type: 'gantt', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
        width: w, height: h, zIndex: 2, ...diagram,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setGanttEditor(null)
  }, [ganttEditor, presentation, updateElement, slideW, slideH])

  // Bar, line, waterfall and pie charts: one element type, a tool each
  const addChart = useCallback((kind) => {
    setChartEditor({ elementId: null, chart: defaultChart(kind, slideIsDark()), slideBg: slideBackdrop() })
  }, [slideIsDark, slideBackdrop])

  const openChartEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'chart' || heldByOther(elementId)) return
    const chart = {}
    for (const key of CHART_FIELDS) if (element[key] !== undefined) chart[key] = element[key]
    setChartEditor({ elementId, chart, slideBg: slideBackdrop() })
  }, [presentation, slideBackdrop])

  const saveChart = useCallback((chart) => {
    const elementId = chartEditor?.elementId
    const box = chartBox(chart)
    if (elementId) {
      const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
      // Keep its width; its height follows the chart's new shape
      const w = element?.width || Math.round(box.w)
      updateElement(elementId, { ...chart, height: Math.max(20, Math.round(w * box.h / box.w)) })
    } else {
      const fit = Math.min(1, (slideW * 0.9) / box.w, (slideH * 0.82) / box.h)
      const w = Math.round(box.w * fit), h = Math.round(box.h * fit)
      const newEl = {
        id: crypto.randomUUID(), type: 'chart', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
        width: w, height: h, zIndex: 2, ...chart,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setChartEditor(null)
  }, [chartEditor, presentation, updateElement, slideW, slideH])

  // An image viewer: its editor opens first, to choose its pictures
  const addViewer = useCallback((mode = 'zoom') => {
    setViewerEditor({ elementId: null, model: viewerModel({ mode }), box: null, slideBg: slideBackdrop() })
  }, [slideBackdrop])

  const openViewerEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'imageviewer' || heldByOther(elementId)) return
    setViewerEditor({ elementId, model: viewerModel(element), box: { w: element.width, h: element.height }, slideBg: slideBackdrop() })
  }, [presentation, slideBackdrop])

  const uploadViewerImage = useCallback(async file => {
    const result = await api.uploadFileToPresentation(presentationId, file)
    if (!result?.url) throw new Error(tActive('editor.notice.nothingCameBack'))
    return result.url
  }, [presentationId])

  const saveViewer = useCallback((model) => {
    const elementId = viewerEditor?.elementId
    if (elementId) updateElement(elementId, model)
    else {
      const box = viewerBox(model)
      const fit = Math.min((slideW * 0.9) / box.w, (slideH * 0.82) / box.h)
      const w = Math.round(box.w * fit), h = Math.round(box.h * fit)
      const newEl = {
        id: crypto.randomUUID(), type: 'imageviewer', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
        width: w, height: h, zIndex: 2, ...model,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setViewerEditor(null)
  }, [viewerEditor, updateElement, slideW, slideH])

  const addMusic = useCallback(() => {
    setMusicEditor({ elementId: null, diagram: defaultMusic(slideIsDark()), slideBg: slideBackdrop() })
  }, [slideIsDark, slideBackdrop])

  const openMusicEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'music' || heldByOther(elementId)) return
    const diagram = {}
    for (const key of MUSIC_FIELDS) if (element[key] !== undefined) diagram[key] = element[key]
    setMusicEditor({ elementId, diagram, slideBg: slideBackdrop() })
  }, [presentation, slideBackdrop])

  const saveMusic = useCallback((diagram) => {
    const elementId = musicEditor?.elementId
    const box = musicBox(diagram)
    if (elementId) {
      const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
      // Keep its width; its height follows the score's new shape
      const w = element?.width || Math.round(box.w)
      updateElement(elementId, { ...diagram, height: Math.max(20, Math.round(w * box.h / box.w)) })
    } else {
      const fit = Math.min(1, (slideW * 0.9) / box.w, (slideH * 0.82) / box.h)
      const w = Math.round(box.w * fit), h = Math.round(box.h * fit)
      const newEl = {
        id: crypto.randomUUID(), type: 'music', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
        width: w, height: h, zIndex: 2, ...diagram,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setMusicEditor(null)
  }, [musicEditor, presentation, updateElement, slideW, slideH])

  const addOptics = useCallback(() => {
    setOpticsEditor({ elementId: null, diagram: defaultOptics(slideIsDark()), slideBg: slideBackdrop() })
  }, [slideIsDark, slideBackdrop])

  const openOpticsEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'raydiagram' || heldByOther(elementId)) return
    const diagram = {}
    for (const key of OPTICS_FIELDS) if (element[key] !== undefined) diagram[key] = element[key]
    setOpticsEditor({ elementId, diagram, slideBg: slideBackdrop() })
  }, [presentation, slideBackdrop])

  const saveOptics = useCallback((diagram) => {
    const elementId = opticsEditor?.elementId
    const box = opticsBox(diagram)
    if (elementId) {
      const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
      // Keep its width; its height follows the diagram's new shape
      const w = element?.width || Math.round(box.w)
      updateElement(elementId, { ...diagram, height: Math.max(20, Math.round(w * box.h / box.w)) })
    } else {
      const fit = Math.min(1, (slideW * 0.9) / box.w, (slideH * 0.82) / box.h)
      const w = Math.round(box.w * fit), h = Math.round(box.h * fit)
      const newEl = {
        id: crypto.randomUUID(), type: 'raydiagram', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
        width: w, height: h, zIndex: 2, ...diagram,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setOpticsEditor(null)
  }, [opticsEditor, presentation, updateElement, slideW, slideH])

  const addNeuralNet = useCallback(() => {
    setNeuralNetEditor({ elementId: null, diagram: defaultNeuralNet(slideIsDark()), slideBg: slideBackdrop() })
  }, [slideIsDark, slideBackdrop])

  const openNeuralNetEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'neuralnet' || heldByOther(elementId)) return
    const diagram = {}
    for (const key of NEURALNET_FIELDS) if (element[key] !== undefined) diagram[key] = element[key]
    setNeuralNetEditor({ elementId, diagram, slideBg: slideBackdrop(), aspect: element.width > 0 && element.height > 0 ? element.width / element.height : undefined })
  }, [presentation, slideBackdrop])

  const saveNeuralNet = useCallback((diagram) => {
    const elementId = neuralNetEditor?.elementId
    const box = neuralNetBox(diagram)
    if (elementId) {
      const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
      // Keep its box: the drawing is laid out to fill it
      updateElement(elementId, element?.width && element?.height ? diagram : { ...diagram, width: Math.round(box.w), height: Math.round(box.h) })
    } else {
      const fit = Math.min(1, (slideW * 0.9) / box.w, (slideH * 0.82) / box.h)
      const w = Math.round(box.w * fit), h = Math.round(box.h * fit)
      const newEl = {
        id: crypto.randomUUID(), type: 'neuralnet', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
        width: w, height: h, zIndex: 2, ...diagram,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setNeuralNetEditor(null)
  }, [neuralNetEditor, presentation, updateElement, slideW, slideH])

  const addGeometry = useCallback(() => {
    setGeometryEditor({ elementId: null, diagram: defaultGeometry(slideIsDark()), size: GEOMETRY_SIZE, slideBg: slideBackdrop() })
  }, [slideIsDark, slideBackdrop])

  const openGeometryEditor = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'geometry' || heldByOther(elementId)) return
    const diagram = {}
    for (const key of GEOMETRY_FIELDS) if (element[key] !== undefined) diagram[key] = element[key]
    setGeometryEditor({ elementId, diagram, size: { w: element.width || GEOMETRY_SIZE.w, h: element.height || GEOMETRY_SIZE.h }, slideBg: slideBackdrop() })
  }, [presentation, slideBackdrop])

  const saveGeometry = useCallback((diagram) => {
    const elementId = geometryEditor?.elementId
    if (elementId) {
      // The figure was edited at the element's shape, so it keeps it
      updateElement(elementId, diagram)
    } else {
      const w = Math.min(GEOMETRY_SIZE.w, Math.round(slideW * 0.9)), h = Math.round(w * GEOMETRY_SIZE.h / GEOMETRY_SIZE.w)
      const newEl = {
        id: crypto.randomUUID(), type: 'geometry', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
        width: w, height: h, zIndex: 2, ...diagram,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setGeometryEditor(null)
  }, [geometryEditor, updateElement, slideW, slideH])

  const addMolecule = useCallback(() => setMoleculePicker({ elementId: null }), [])

  // A periodic table, as large as the slide allows, in the slide's colors;
  // everything about it is set in the properties panel
  const addPeriodic = useCallback(() => {
    const table = defaultPeriodic(slideIsDark())
    const box = periodicBox(table)
    const scale = Math.min((slideW * 0.94) / box.w, (slideH * 0.92) / box.h)
    const w = Math.round(box.w * scale), h = Math.round(box.h * scale)
    const newEl = {
      id: crypto.randomUUID(), type: 'periodic', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
      width: w, height: h, zIndex: 2, ...table,
    }
    setPresentation(prev => {
      if (!prev) return prev
      return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
    })
    setSelectedElementIds([newEl.id])
  }, [slideIsDark, slideW, slideH])

  // Spherical harmonics, Y_2^1 to start, in the slide's colors; everything
  // about it is set in the properties panel
  const addHarmonics = useCallback(() => {
    const w = Math.round(slideW * 0.6), h = Math.round(slideH * 0.72)
    const newEl = {
      id: crypto.randomUUID(), type: 'harmonics', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
      width: w, height: h, zIndex: 2, ...defaultHarmonics(slideIsDark()),
    }
    setPresentation(prev => {
      if (!prev) return prev
      return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
    })
    setSelectedElementIds([newEl.id])
  }, [slideIsDark, slideW, slideH])

  const openMoleculePicker = useCallback((elementId) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'molecule' || heldByOther(elementId)) return
    setMoleculePicker({ elementId })
  }, [presentation])

  // The structure is uploaded like any other file, so presenting it needs
  // nothing from PubChem or the PDB; a new structure starts framed to fit
  const pickMolecule = useCallback(async (structure) => {
    const elementId = moleculePicker?.elementId
    const file = new File([structure.text], structure.fileName, { type: 'text/plain' })
    const result = await api.uploadFileToPresentation(presentation.id, file)
    if (!result?.url) throw new Error(tActive('editor.notice.structureUploadFailed'))
    const fields = { src: result.url, format: structure.format, name: structure.name, source: structure.source || null, view: null }
    if (elementId) {
      updateElement(elementId, fields)
    } else {
      const w = 420, h = 360
      const newEl = {
        id: crypto.randomUUID(), type: 'molecule', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
        width: w, height: h, zIndex: 2, ...MOLECULE_DEFAULTS, ...fields,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setMoleculePicker(null)
  }, [moleculePicker, presentation?.id, updateElement, slideW, slideH])

  const saveTikzDiagram = useCallback(({ state, tikz, svg, width, height }) => {
    const elementId = tikzEditor?.elementId
    if (elementId) {
      const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
      // Keep its width; its height follows the diagram's new shape
      updateElement(elementId, { editorState: state, tikz, svg, height: Math.round((element?.width || width) * height / width) })
    } else {
      const scale = Math.min(1, (slideW * 0.6) / width, (slideH * 0.6) / height)
      const w = Math.round(width * scale), h = Math.round(height * scale)
      const newEl = {
        id: crypto.randomUUID(), type: 'tikz', x: Math.round((slideW - w) / 2), y: Math.round((slideH - h) / 2),
        width: w, height: h, zIndex: 2, editorState: state, tikz, svg,
      }
      setPresentation(prev => {
        if (!prev) return prev
        return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
      })
      setSelectedElementIds([newEl.id])
    }
    setTikzEditor(null)
  }, [tikzEditor, presentation, updateElement, slideW, slideH])

  const addMarkdownElement = useCallback(() => {
    const newEl = {
      id: crypto.randomUUID(),
      type: 'markdown',
      x: 80, y: 80, width: 600, height: 380, zIndex: 2,
      content: '## Hello Markdown\n\n- Item one\n- Item two\n- Item three\n\n**Bold** and *italic* text with [links](https://example.com).\n\n```python\ndef hello():\n    print("Hello!")\n```'
    }
    setPresentation(prev => {
      if (!prev) return prev
      return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
    })
    setSelectedElementIds([newEl.id])
  }, [])

  const addTimelineElement = useCallback(() => {
    const now = new Date()
    const startYear = now.getFullYear() - 2
    const endYear = now.getFullYear() + 1
    const newEl = {
      id: crypto.randomUUID(),
      type: 'timeline',
      x: 40, y: 140, width: slideW - 80, height: 260, zIndex: 2,
      startDate: `${startYear}-01-01`,
      endDate: `${endYear}-01-01`,
      lineColor: '#6366f1',
      dotColor: '#6366f1',
      textColor: '#ffffff',
      fontSize: 11,
      items: [
        { id: crypto.randomUUID(), date: `${startYear}-06-01`, label: 'Event 1', description: '', image: '', side: 'top' },
        { id: crypto.randomUUID(), date: `${startYear + 1}-03-01`, label: 'Event 2', description: '', image: '', side: 'bottom' },
        { id: crypto.randomUUID(), date: `${startYear + 2}-01-01`, label: 'Event 3', description: '', image: '', side: 'top' },
      ],
    }
    setPresentation(prev => {
      if (!prev) return prev
      return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
    })
    setSelectedElementIds([newEl.id])
  }, [slideW])

  const addCalloutElement = useCallback((number) => {
    const num = number || ((currentSlide?.elements || []).filter(el => el.type === 'callout').length + 1)
    const newEl = {
      id: crypto.randomUUID(),
      type: 'callout',
      x: 200, y: 200, width: 36, height: 36, zIndex: 10,
      calloutNumber: num,
      calloutColor: '#ef4444',
      calloutTextColor: '#ffffff',
      fontSize: 16,
    }
    setPresentation(prev => {
      if (!prev) return prev
      return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
    })
    setSelectedElementIds([newEl.id])
  }, [currentSlide])

  const addIconElement = useCallback((iconName) => {
    const newEl = {
      id: crypto.randomUUID(),
      type: 'icon',
      x: 200, y: 200, width: 80, height: 80, zIndex: 2,
      iconName: iconName || 'Star',
      iconColor: '#ffffff',
      iconStrokeWidth: 2,
    }
    setPresentation(prev => {
      if (!prev) return prev
      return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
    })
    setSelectedElementIds([newEl.id])
  }, [])

  const addShapeElement = useCallback((shape) => {
    const defaults = { line: { width: 300, height: 40 }, 'line-arrow': { width: 300, height: 40 }, circle: { width: 200, height: 200 } }
    const dim = defaults[shape] || { width: 200, height: 150 }
    const newEl = {
      id: crypto.randomUUID(),
      type: 'shape',
      shape,
      x: (slideW - dim.width) / 2,
      y: (slideH - dim.height) / 2,
      width: dim.width,
      height: dim.height,
      zIndex: (currentSlide?.elements?.length || 0) + 1,
      fill: '#6366f1',
      stroke: 'none',
      strokeWidth: 0,
      borderRadius: 0,
      opacity: 1,
      text: '',
      fontSize: 16,
      textColor: '#ffffff'
    }
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s
        )
      }
    })
    setSelectedElementIds([newEl.id])
  }, [currentSlide])

  const addNonobjectiveElement = useCallback((preset) => {
    const presets = {
      'rule-h-thin':    { shape: 'rect', width: 400, height: 2,   fill: 'rgba(255,255,255,0.5)', locked: true },
      'rule-h-medium':  { shape: 'rect', width: 500, height: 4,   fill: 'rgba(255,255,255,0.7)', locked: true },
      'rule-h-heavy':   { shape: 'rect', width: 600, height: 8,   fill: '#ffffff', locked: true },
      'rule-v-thin':    { shape: 'rect', width: 2,   height: 300, fill: 'rgba(255,255,255,0.5)', locked: true },
      'rule-v-medium':  { shape: 'rect', width: 4,   height: 350, fill: 'rgba(255,255,255,0.7)', locked: true },
      'rule-v-heavy':   { shape: 'rect', width: 8,   height: 400, fill: '#ffffff', locked: true },
      'rule-diagonal':  { shape: 'line', width: 500, height: 40,  fill: '#ffffff', stroke: '#ffffff', strokeWidth: 2, rotation: -15 },
      'circle-dot':     { shape: 'circle', width: 24,  height: 24,  fill: '#ffffff' },
      'circle-medium':  { shape: 'circle', width: 80,  height: 80,  fill: '#6366f1', opacity: 0.8 },
      'circle-large':   { shape: 'circle', width: 200, height: 200, fill: '#6366f1', opacity: 0.15, stroke: 'rgba(99,102,241,0.3)', strokeWidth: 1 },
      'tone-dark':      { shape: 'rect', width: 300, height: 200, fill: '#0a0a14', opacity: 0.9 },
      'tone-medium':    { shape: 'rect', width: 300, height: 200, fill: '#2d2d4e', opacity: 0.8 },
      'tone-light':     { shape: 'rect', width: 300, height: 200, fill: 'rgba(255,255,255,0.08)' },
      'tone-accent':    { shape: 'rect', width: 300, height: 200, fill: 'rgba(99,102,241,0.15)' },
    }
    const p = presets[preset]
    if (!p) return
    const newEl = {
      id: crypto.randomUUID(),
      type: 'shape',
      x: (slideW - p.width) / 2,
      y: (slideH - p.height) / 2,
      zIndex: p.locked ? 0 : (currentSlide?.elements?.length || 0) + 1,
      stroke: 'none',
      strokeWidth: 0,
      borderRadius: 0,
      opacity: 1,
      text: '',
      fontSize: 16,
      textColor: '#ffffff',
      ...p,
    }
    setPresentation(prev => {
      if (!prev) return prev
      return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
    })
    setSelectedElementIds([newEl.id])
  }, [currentSlide, slideW, slideH])

  // Tabs, already wired to show their own panels; tab 1 is selected, so its
  // On click shows how
  const addTabs = useCallback((count) => {
    const top = Math.max(0, ...(currentSlide?.elements || []).map(el => el.zIndex || 0))
    const newElements = buildTabs(count, { slideW, slideH, zIndex: top + 1, makeId: () => crypto.randomUUID() })
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), ...newElements] } : s
        )
      }
    })
    setSelectedElementIds([newElements[1].id])
  }, [currentSlide, slideW, slideH])

  // A poll the audience answers on their phones during Live Present, of a
  // `kind`: 'poll' (options), 'quiz' (one correct, revealed at a click),
  // 'number', 'rating', 'words', 'qa' (their questions) or 'market'
  const addPoll = useCallback((kind) => {
    const top = Math.max(0, ...(currentSlide?.elements || []).map(el => el.zIndex || 0))
    const newEl = {
      id: crypto.randomUUID(), type: 'poll', x: 80, y: Math.round(slideH * 0.26), width: slideW - 160, height: Math.round(slideH * 0.64), zIndex: top + 1,
      ...({ number: defaultNumberPoll, rating: defaultRatingPoll, words: defaultWordsPoll, qa: defaultQaPoll, market: defaultMarketPoll }[kind] || defaultPoll)(),
      ...(kind === 'quiz' && { question: 'Which one is right?', options: ['The first', 'The second', 'The third'], correct: [0] }),
    }
    setPresentation(prev => {
      if (!prev) return prev
      return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
    })
    setSelectedElementIds([newEl.id])
  }, [currentSlide, slideW, slideH])

  // A slide after this one that graphs a number poll's answers
  const addPollGraph = useCallback((poll) => {
    const at = currentSlideIndexRef.current
    const slide = presentation?.slides[at]
    if (!slide) return
    const dark = slideIsDark()
    const background = newSlideBackground(slide)
    const [title] = layoutElements(SLIDE_TEMPLATES['title-content'])
    const graph = {
      id: crypto.randomUUID(), type: 'graph', x: 80, y: Math.round(slideH * 0.26), width: slideW - 160, height: Math.round(slideH * 0.68), zIndex: 2,
      ...answersGraph(poll, { dark }),
    }
    const newSlide = {
      id: crypto.randomUUID(), ...(slide.column !== undefined ? { column: slide.column } : {}), layout: 'title-content', notes: '',
      elements: [{ ...title, content: '<h2>The answers, sorted</h2>' }, graph],
      ...(background ? { background } : {}),
    }
    const index = newSlideIndex(presentation.slides, at, slide.column ?? null)
    setPresentation(prev => {
      if (!prev) return prev
      const slides = [...prev.slides]
      slides.splice(index, 0, newSlide)
      return { ...prev, slides }
    })
    setCurrentSlideIndex(index)
    setSelectedElementIds([graph.id])
  }, [presentation, slideIsDark, slideW, slideH])

  // A hotspot: a marker whose hover shows a card; the marker is selected, so
  // its On hover shows how
  const addHotspot = useCallback(() => {
    const top = Math.max(0, ...(currentSlide?.elements || []).map(el => el.zIndex || 0))
    const newElements = buildHotspot({ slideW, slideH, zIndex: top + 1, makeId: () => crypto.randomUUID() })
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), ...newElements] } : s
        )
      }
    })
    setSelectedElementIds([newElements[0].id])
  }, [currentSlide, slideW, slideH])

  // Presets with states: a flip card (its front selected) and quiz answers
  // (the first answer selected), so their On click shows how
  const addStatePreset = useCallback((build, pick) => {
    const top = Math.max(0, ...(currentSlide?.elements || []).map(el => el.zIndex || 0))
    const newElements = build({ slideW, slideH, zIndex: top + 1, makeId: () => crypto.randomUUID() })
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), ...newElements] } : s
        )
      }
    })
    // With the rest of its group, as clicking it would
    const picked = newElements[pick]
    setSelectedElementIds([...newElements.filter(el => picked.groupId && el.groupId === picked.groupId && el !== picked).map(el => el.id), picked.id])
  }, [currentSlide, slideW, slideH])

  const addModularGrid = useCallback((moduleShape, cols, rows, gap) => {
    const mx = 32, my = 32
    const usableW = slideW - 2 * mx
    const usableH = slideH - 2 * my
    const modW = (usableW - (cols - 1) * gap) / cols
    const modH = (usableH - (rows - 1) * gap) / rows
    const newElements = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        newElements.push({
          id: crypto.randomUUID(),
          type: 'shape',
          shape: moduleShape,
          x: mx + c * (modW + gap),
          y: my + r * (modH + gap),
          width: modW,
          height: moduleShape === 'circle' ? modW : modH,
          zIndex: 0,
          fill: 'rgba(99,102,241,0.08)',
          stroke: 'rgba(99,102,241,0.25)',
          strokeWidth: 1,
          borderRadius: 0,
          opacity: 1,
          text: '',
          fontSize: 11,
          textColor: 'rgba(255,255,255,0.4)',
        })
      }
    }
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? {
            ...s,
            elements: [...(s.elements || []), ...newElements],
            layoutGrid: { enabled: true, columns: cols, rows, gutter: gap, marginX: mx, marginY: my, snap: true },
          } : s
        )
      }
    })
  }, [slideW, slideH])

  const addDrawingStroke = useCallback((stroke) => {
    const pts = simplifyPoints(stroke.points, 1.5)
    if (pts.length < 2) return
    const newPath = { points: pts, color: stroke.color, strokeWidth: stroke.strokeWidth, opacity: stroke.opacity }
    setPresentation(prev => {
      if (!prev) return prev
      const slides = prev.slides.map((s, i) => {
        if (i !== currentSlideIndexRef.current) return s
        const elements = s.elements || []
        const existing = [...elements].reverse().find(el => el.type === 'drawing')
        if (existing) {
          return {
            ...s,
            elements: elements.map(el =>
              el.id === existing.id
                ? { ...el, paths: [...(el.paths || []), newPath], smooth: stroke.smooth }
                : el
            )
          }
        }
        const maxZ = elements.reduce((m, el) => Math.max(m, el.zIndex || 0), 0)
        return {
          ...s,
          elements: [...elements, {
            id: crypto.randomUUID(),
            type: 'drawing',
            x: 0, y: 0,
            width: slideW, height: slideH,
            zIndex: maxZ + 1,
            paths: [newPath],
            smooth: stroke.smooth,
          }]
        }
      })
      return { ...prev, slides }
    })
  }, [slideW, slideH])

  const addVideoElement = useCallback((src) => {
    const newEl = {
      id: crypto.randomUUID(),
      type: 'video',
      x: 130, y: 100, width: 480, height: 270, zIndex: 2,
      src,
      controls: true,
      autoplay: false,
      loop: false,
      muted: false,
      objectFit: 'contain',
      poster: '',
    }
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s
        )
      }
    })
    setSelectedElementIds([newEl.id])
  }, [])

  const addModelElement = useCallback((src, name) => {
    const newEl = {
      id: crypto.randomUUID(),
      type: 'model',
      x: 240, y: 90, width: 480, height: 360, zIndex: 2,
      src,
      name,
      ...MODEL_DEFAULTS,
    }
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s
        )
      }
    })
    setSelectedElementIds([newEl.id])
  }, [])

  const addAudioElement = useCallback((src) => {
    const newEl = {
      id: crypto.randomUUID(),
      type: 'audio',
      x: 80, y: 400, width: 400, height: 60, zIndex: 2,
      src,
      controls: true,
      autoplay: false,
      loop: false,
      muted: false,
    }
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s
        )
      }
    })
    setSelectedElementIds([newEl.id])
  }, [])

  const addTableElement = useCallback((rows = 3, cols = 3) => {
    const data = Array.from({ length: rows }, (_, ri) =>
      Array.from({ length: cols }, (_, ci) => ri === 0 ? `Header ${ci + 1}` : '')
    )
    const newEl = {
      id: crypto.randomUUID(),
      type: 'table',
      x: 80, y: 100, width: 600, height: 300, zIndex: 2,
      data,
      headerRow: true,
      cellPadding: 8,
      borderColor: 'rgba(255,255,255,0.2)',
      borderWidth: 1,
      headerBgColor: 'rgba(99,102,241,0.3)',
      cellBgColor: 'transparent',
      textColor: '#ffffff',
      fontSize: 14,
    }
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s
        )
      }
    })
    setSelectedElementIds([newEl.id])
  }, [])

  // Editing a text box: where a click put it, at the end of its text
  // (caret: 'end'), or with a typed character added there (insert)
  const startEditingElement = useCallback((elementId, { caret = null, insert = null } = {}) => {
    const element = presentation?.slides[currentSlideIndexRef.current]?.elements?.find(el => el.id === elementId)
    if (!element || element.type !== 'text' || heldByOther(elementId)) return
    setEditingElementId(elementId)
    editingElementIdRef.current = elementId
    setSelectedElementIds([elementId])
    // The hint in the language showing, as the canvas has it (a hint of the
    // placeholder's own, from its layout, stays as written)
    editingHint.current = element.placeholder
      ? (element.hint || tActive(`panels.placeholders.${['title', 'subtitle'].includes(element.placeholder) ? element.placeholder : 'body'}`))
      : ''
    settingContent.current = true
    // With its citations' labels as the index has them now
    editor?.commands.setContent(resolveCitationsInHtml(element.content || '', citationIndex.labelByKey), false)
    settingContent.current = false
    setTimeout(() => {
      if (!editor) return
      if (insert) editor.chain().focus('end').command(({ tr }) => { tr.insertText(insert); return true }).run()
      else editor.commands.focus(caret || undefined)
    }, 10)
  }, [presentation, editor, citationIndex])

  const stopEditingElement = useCallback(() => {
    // A citation inserted while editing was labelled as if it came last; with
    // the text in place, the stored labels catch up with the index (a deck
    // with nothing to change comes back as it was)
    if (editingElementIdRef.current) setPresentation(prev => prev && applyCitationNumbering(prev))
    setEditingElementId(null)
    editingElementIdRef.current = null
  }, [])

  const bringElementForward = useCallback((id) => {
    if (recordingRef.current) return
    updateElement(id, {
      zIndex: (currentSlide?.elements?.find(el => el.id === id)?.zIndex || 1) + 1
    })
  }, [currentSlide, updateElement])

  const sendElementBackward = useCallback((id) => {
    if (recordingRef.current) return
    updateElement(id, {
      zIndex: Math.max(1, (currentSlide?.elements?.find(el => el.id === id)?.zIndex || 1) - 1)
    })
  }, [currentSlide, updateElement])

  // Undo and redo leave present-mode ink alone, and a change to the ink alone
  // isn't an undo step (see utils/deckDoc.js)
  const doUndo = useCallback(() => {
    const deck = undoDeck()
    if (deck) setCurrentSlideIndex(ci => Math.max(0, Math.min(ci, deck.slides.length - 1)))
  }, [])

  const updateMathNode = useCallback((attrs) => {
    setActiveMathNode(prev => prev ? { ...prev, ...attrs } : null)
    if (mathNodeUpdateRef.current) mathNodeUpdateRef.current(attrs)
  }, [])

  const doRedo = useCallback(() => {
    const deck = redoDeck()
    if (deck) setCurrentSlideIndex(ci => Math.max(0, Math.min(ci, deck.slides.length - 1)))
  }, [])

  // Esc stops recording a state, and does nothing else: it's caught before
  // the canvas, which would unselect the element
  useEffect(() => {
    if (!recording) return
    const onKeyDown = e => {
      if (e.key !== 'Escape') return
      setRecording(null)
      e.preventDefault()
      e.stopPropagation()
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [recording])


  // Inject hljs theme CSS into the document head for the editor preview
  useEffect(() => {
    const theme = presentation?.codeTheme || 'monokai'
    let style = document.getElementById('hljs-theme-css')
    if (!style) {
      style = document.createElement('style')
      style.id = 'hljs-theme-css'
      document.head.appendChild(style)
    }
    style.textContent = CODE_THEME_CSS[theme] || CODE_THEME_CSS['monokai']
  }, [presentation?.codeTheme])

  // A template's custom CSS applies to presented decks, where its selectors
  // (.reveal .slides …) match; it isn't put into the editor's own page, where
  // it matched nothing of the slides and all of the editor: a collaborator's
  // could cover it, or read what's typed into its fields through selectors

  const selectedBase = currentSlide?.elements?.find(el => el.id === selectedElementId) || null
  // The Properties panel shows the state being recorded
  const selectedElement = selectedBase && recording?.elementId === selectedBase.id ? withState(selectedBase, recording.stateId) : selectedBase

  const toggleElementSelection = useCallback((id, multi = false) => {
    if (!id) { setSelectedElementIds([]); return }
    if (multi) {
      setSelectedElementIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
    } else {
      // If element is in a group, select all group members, with the one
      // clicked last for the Properties panel to edit
      const slide = presentation?.slides[currentSlideIndexRef.current]
      const el = slide?.elements?.find(e => e.id === id)
      if (el?.groupId) {
        const groupIds = (slide?.elements || []).filter(e => e.groupId === el.groupId && e.id !== id).map(e => e.id)
        setSelectedElementIds([...groupIds, id])
      } else {
        setSelectedElementIds([id])
      }
    }
  }, [presentation])

  // Updates an element and the rest of its group: click actions, hover styles
  // and being hidden at start apply to a grouped card or button as a whole
  const updateWithGroup = useCallback((id, updates) => {
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) => {
          if (i !== currentSlideIndexRef.current) return s
          const groupId = s.elements.find(el => el.id === id)?.groupId
          return { ...s, elements: s.elements.map(el => el.id === id || (groupId && el.groupId === groupId) ? editElement(recordingRef.current, el, updates) : el) }
        })
      }
    })
  }, [])

  const updateElements = useCallback((updates) => {
    setPresentation(prev => {
      if (!prev) return prev
      const map = {}
      updates.forEach(u => { map[u.id] = u })
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: s.elements.map(el => map[el.id] ? editElement(recordingRef.current, el, map[el.id]) : el) } : s
        )
      }
    })
  }, [])

  const deleteSelectedElements = useCallback(() => {
    // What someone else has open stays
    const held = selectedElementIdsRef.current.find(id => editorOf(peersRef.current, id))
    if (held) heldByOther(held, 'notDeleted')
    const ids = selectedElementIdsRef.current.filter(id => !editorOf(peersRef.current, id))
    if (!ids.length) return
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) =>
          i === currentSlideIndexRef.current ? { ...s, elements: s.elements.filter(el => !ids.includes(el.id)) } : s
        )
      }
    })
    setSelectedElementIds([])
    setEditingElementId(null)
    editingElementIdRef.current = null
  }, [])

  const groupElements = useCallback(() => {
    if (recordingRef.current) return
    const ids = selectedElementIdsRef.current
    if (ids.length < 2) return
    const groupId = crypto.randomUUID()
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? {
          ...s,
          elements: s.elements.map(el => ids.includes(el.id) ? { ...el, groupId } : el)
        } : s)
      }
    })
  }, [])

  const ungroupElements = useCallback(() => {
    const ids = selectedElementIdsRef.current
    if (!ids.length) return
    setPresentation(prev => {
      if (!prev) return prev
      const slide = prev.slides[currentSlideIndexRef.current]
      // Find all groupIds for selected elements
      const groupIds = new Set((slide?.elements || []).filter(el => ids.includes(el.id) && el.groupId).map(el => el.groupId))
      if (!groupIds.size) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? {
          ...s,
          elements: s.elements.map(el => groupIds.has(el.groupId) ? { ...el, groupId: undefined } : el)
        } : s)
      }
    })
  }, [])

  const alignElements = useCallback((type) => {
    if (recordingRef.current) return
    const ids = selectedElementIdsRef.current
    if (ids.length < 2) return
    setPresentation(prev => {
      if (!prev) return prev
      const slide = prev.slides[currentSlideIndexRef.current]
      const els = slide.elements.filter(el => ids.includes(el.id))
      const upd = {}
      if (type === 'left') { const v = Math.min(...els.map(e => e.x)); els.forEach(e => { upd[e.id] = { x: v } }) }
      else if (type === 'right') { const v = Math.max(...els.map(e => e.x + e.width)); els.forEach(e => { upd[e.id] = { x: v - e.width } }) }
      else if (type === 'center-h') { const v = (Math.min(...els.map(e=>e.x)) + Math.max(...els.map(e=>e.x+e.width))) / 2; els.forEach(e => { upd[e.id] = { x: v - e.width/2 } }) }
      else if (type === 'top') { const v = Math.min(...els.map(e => e.y)); els.forEach(e => { upd[e.id] = { y: v } }) }
      else if (type === 'bottom') { const v = Math.max(...els.map(e => e.y + e.height)); els.forEach(e => { upd[e.id] = { y: v - e.height } }) }
      else if (type === 'center-v') { const v = (Math.min(...els.map(e=>e.y)) + Math.max(...els.map(e=>e.y+e.height))) / 2; els.forEach(e => { upd[e.id] = { y: v - e.height/2 } }) }
      else if (type === 'distribute-h') {
        const s = [...els].sort((a,b)=>a.x-b.x)
        if (s.length > 1) { const l=s[0].x, r=s[s.length-1].x+s[s.length-1].width, tw=s.reduce((a,e)=>a+e.width,0), gap=(r-l-tw)/(s.length-1); let cx=l; s.forEach(e=>{upd[e.id]={x:cx};cx+=e.width+gap}) }
      }
      else if (type === 'distribute-v') {
        const s = [...els].sort((a,b)=>a.y-b.y)
        if (s.length > 1) { const t=s[0].y, b=s[s.length-1].y+s[s.length-1].height, th=s.reduce((a,e)=>a+e.height,0), gap=(b-t-th)/(s.length-1); let cy=t; s.forEach(e=>{upd[e.id]={y:cy};cy+=e.height+gap}) }
      }
      return { ...prev, slides: prev.slides.map((sl,i) => i===currentSlideIndexRef.current ? { ...sl, elements: sl.elements.map(el => upd[el.id] ? {...el,...upd[el.id]} : el) } : sl) }
    })
  }, [])

  // What's selected on the current slide, in the slide's order
  const selectedOnSlide = useCallback(() => {
    const ids = selectedElementIdsRef.current
    return (presentation?.slides[currentSlideIndexRef.current]?.elements || []).filter(el => ids.includes(el.id))
  }, [presentation])

  // Elements onto the current slide, on top of what's there, selected:
  // pasted (copied from the slide `slideId`) or duplicated. On the slide
  // they came from, each paste steps down and to the right.
  const pasteElements = useCallback(({ slideId, elements }) => {
    if (!elements?.length) return
    const slide = presentation?.slides[currentSlideIndexRef.current]
    if (!slide) return
    const here = new Set((slide.elements || []).map(el => el.id))
    const sameSlide = slide.id === slideId && elements.some(el => here.has(el.id))
    const pastes = sameSlide ? ++pasteCountRef.current : 0
    const top = Math.max(0, ...(slide.elements || []).map(el => el.zIndex || 0))
    const lowest = Math.min(...elements.map(el => el.zIndex || 1))
    // New ids, links between them following, and groups of their own
    const groups = new Map()
    const groupOf = id => { if (!groups.has(id)) groups.set(id, crypto.randomUUID()); return groups.get(id) }
    const renewed = renewElementIds(elements, () => crypto.randomUUID()).map(({ layoutPart, ...el }) => ({
      ...el,
      zIndex: (el.zIndex || 1) - lowest + top + 1,
      ...(el.groupId ? { groupId: groupOf(el.groupId) } : {}),
    }))
    const placed = placePasted(renewed, { sameSlide, pastes, width: getCanvasWidth(slide, slideW, slideH), height: getCanvasHeight(slide, slideH) })
    setPresentation(prev => prev && ({
      ...prev,
      slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), ...placed] } : s),
    }))
    setSelectedElementIds(placed.map(el => el.id))
  }, [presentation, slideW, slideH])

  // A copy of what's selected: for Paste on the menus, and, given a copy
  // event's clipboard, for pasting here, in another tab or presentation, or
  // as text in another app
  const copySelection = useCallback((dataTransfer = null) => {
    const elements = selectedOnSlide()
    if (!elements.length) return false
    const slideId = presentation?.slides[currentSlideIndexRef.current]?.id ?? null
    clipboardRef.current = { slideId, elements }
    pasteCountRef.current = 0
    if (dataTransfer) writeElements(dataTransfer, elements, slideId)
    return true
  }, [presentation, selectedOnSlide])

  const duplicateSelection = useCallback(() => {
    const elements = selectedOnSlide()
    if (!elements.length) return
    pasteCountRef.current = 0
    pasteElements({ slideId: presentation?.slides[currentSlideIndexRef.current]?.id, elements })
  }, [presentation, selectedOnSlide, pasteElements])

  // Text from another app, as a text box; a long text in smaller type
  const pasteText = useCallback((html, length = 0) => {
    const slide = presentation?.slides[currentSlideIndexRef.current]
    if (!html || !slide) return
    const content = length > 120 ? html.replace(/<(p|li)>/g, '<$1 style="font-size: 24px">') : html
    const width = Math.min(720, slideW - 80)
    const newEl = {
      id: crypto.randomUUID(), type: 'text', sizeMode: 'auto',
      x: Math.round((slideW - width) / 2), y: 120, width, height: 120,
      zIndex: Math.max(0, ...(slide.elements || []).map(el => el.zIndex || 0)) + 1,
      content,
    }
    setPresentation(prev => prev && ({
      ...prev,
      slides: prev.slides.map((s, i) => i === currentSlideIndexRef.current ? { ...s, elements: [...(s.elements || []), newEl] } : s),
    }))
    setSelectedElementIds([newEl.id])
  }, [presentation, slideW])

  // An image from the clipboard, uploaded as a dropped one is
  const pasteImage = useCallback(async (file) => {
    try {
      const result = await api.uploadFile(file)
      if (result.url) addImageElement(result.url)
    } catch (err) { showNotice(tActive('editor.notice.imageUploadFailed', { error: err.message })) }
  }, [addImageElement, showNotice])

  // A paste event's clipboard: elements copied from Parallax, an image, or
  // text. Whether there was something to paste.
  const pasteFromClipboard = useCallback((data) => {
    const own = readElements(data)
    if (own) { pasteElements(own); return true }
    const image = [...(data.files || [])].find(f => f.type.startsWith('image/'))
    if (image) { pasteImage(image); return true }
    const html = data.getData('text/html')
    const text = data.getData('text/plain')
    const content = html ? sanitizePastedHtml(html) : textToHtml(text)
    if (!content) return false
    pasteText(content, text.length)
    return true
  }, [pasteElements, pasteImage, pasteText])

  // Paste on a menu: what's on the system clipboard, where the browser lets
  // the page read it, else the last copy made in this tab
  const pasteFromMenu = useCallback(async () => {
    try {
      for (const item of await navigator.clipboard.read()) {
        const image = item.types.find(t => t.startsWith('image/'))
        if (image) { await pasteImage(new File([await item.getType(image)], 'pasted-image', { type: image })); return }
        if (item.types.includes('text/html')) {
          const html = await (await item.getType('text/html')).text()
          const own = elementsFromHtml(html)
          if (own) { pasteElements(own); return }
          const content = sanitizePastedHtml(html)
          if (content) { pasteText(content, content.length); return }
        }
        if (item.types.includes('text/plain')) {
          const text = await (await item.getType('text/plain')).text()
          if (text) { pasteText(textToHtml(text), text.length); return }
        }
      }
    } catch {
      if (clipboardRef.current) { pasteElements(clipboardRef.current); return }
      showNotice(tActive('editor.notice.pasteFromApp', { keys: 'Ctrl+V' }))
    }
  }, [pasteElements, pasteImage, pasteText, showNotice])

  // Copy and Cut on a menu: the copy event the browser fires puts the copy
  // on the system clipboard; where it doesn't, the copy stays in this tab
  const copyFromMenu = useCallback((cut = false) => {
    let copied = false
    try { copied = document.execCommand('copy') } catch { /* refused */ }
    if (!copied) copySelection()
    if (cut) deleteSelectedElements()
  }, [copySelection, deleteSelectedElements])

  // Arrow keys: what's selected moves by `dx`, `dy`, onto the grid when it's
  // on; what's locked or open in someone else's editor stays put
  const nudgeSelection = useCallback(({ dx, dy }) => {
    const grid = showGrid ? gridSize : 0
    const to = (v, d) => (!d ? v : grid ? Math.round((v + d) / grid) * grid : v + d)
    const movable = selectedOnSlide().filter(el => !el.locked && !editorOf(peersRef.current, el.id))
    if (!movable.length) return
    updateElements(movable.map(el => ({ id: el.id, x: to(el.x || 0, dx), y: to(el.y || 0, dy) })))
  }, [showGrid, gridSize, selectedOnSlide, updateElements])

  // Ctrl+B, Ctrl+I, Ctrl+U on selected text boxes: all of their text
  const formatSelectedText = useCallback((key) => {
    const mark = { b: 'bold', i: 'italic', u: 'underline' }[key]
    const texts = selectedOnSlide().filter(el => el.type === 'text' && !editorOf(peersRef.current, el.id))
    if (!mark || !texts.length) return false
    const htmls = toggleMarkAcross(textExtensions(), texts.map(el => resolveCitationsInHtml(el.content || '', citationIndex.labelByKey)), mark)
    updateElements(texts.map((el, i) => ({ id: el.id, content: htmls[i] })))
    return true
  }, [selectedOnSlide, updateElements, citationIndex])

  // The keys PowerPoint, Keynote and Google Slides users bring, on the slide
  // (utils/shortcuts.js lists them for the Ctrl+/ sheet)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (drawTool) { setDrawTool(null); e.preventDefault(); return }
        if (editingElementId) { stopEditingElement(); setSelectedElementIds([]); e.preventDefault(); return }
        if (selectedElementIds.length > 0) { setSelectedElementIds([]); e.preventDefault(); return }
      }
      // Alt+/ searches the menus, as in Google Slides, even while typing
      // (on a Mac, Option+/ types ÷, so it's the key that counts)
      if (matchesShortcut(e, SHORTCUTS.searchMenus)) { setShowMenuSearch(true); e.preventDefault(); return }
      if (editingElementIdRef.current) return
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      // Typing elsewhere, as in the outline, which has its own undo keys
      if (document.activeElement?.isContentEditable) return
      // A key the slide list took
      if (e.defaultPrevented) return
      const ctrl = e.ctrlKey || e.metaKey
      const slide = presentation?.slides[currentSlideIndex]
      const selected = (slide?.elements || []).filter(el => selectedElementIds.includes(el.id))
      const inSlideList = !!document.activeElement?.closest?.('.slide-panel')

      // The keys in the shortcuts table (utils/shortcuts.js), which the
      // Ctrl+/ sheet, the menus and the tooltips show
      // (as the person set them: with Ctrl/⌘, ⌥, or a function key alone)
      const is = name => matchesShortcut(e, SHORTCUTS[name])
      if (ctrl || e.altKey || /^F\d{1,2}$/.test(e.key)) {
        if (is('undo')) { doUndo(); e.preventDefault(); return }
        if (is('redo') || is('redoAlt')) { doRedo(); e.preventDefault(); return }
        if (is('find')) { setShowFindReplace(v => !v); e.preventDefault(); return }
        if (is('newSlide')) { addSlideAfterRef.current?.(); e.preventDefault(); return }
        if (is('shortcuts')) { setShowShortcuts(v => !v); e.preventDefault(); return }
        if (!inSlideList) {
          if (is('selectAll')) { setSelectedElementIds((slide?.elements || []).map(el => el.id)); e.preventDefault(); return }
          if (selected.length) {
            if (is('duplicate')) { duplicateSelection(); e.preventDefault(); return }
            if (is('group')) { groupElements(); e.preventDefault(); return }
            if (is('ungroup')) { ungroupElements(); e.preventDefault(); return }
            const mark = is('bold') ? 'b' : is('italic') ? 'i' : is('underline') ? 'u' : null
            if (mark && formatSelectedText(mark)) { e.preventDefault(); return }
          }
        }
        // A function key that's no command's goes on (F2 edits a text box)
        if (ctrl || e.altKey) return
      }
      if (e.altKey || inSlideList || !selected.length) return
      const move = nudgeFor(e.key, { shift: e.shiftKey, grid: showGrid, gridSize })
      if (move) { nudgeSelection(move); e.preventDefault(); return }
      // Typing on a selected text box edits it, at the end of its text, as do
      // Enter and F2
      const box = selected.length === 1 && selected[0].type === 'text' && !selected[0].locked ? selected[0] : null
      if (!box) return
      if (e.key === 'Enter' || e.key === 'F2') { startEditingElement(box.id, { caret: 'end' }); e.preventDefault() }
      else if (typesCharacter(e)) { startEditingElement(box.id, { insert: e.key }); e.preventDefault() }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [selectedElementIds, editingElementId, presentation, currentSlideIndex, stopEditingElement, startEditingElement, doUndo, doRedo, drawTool, showGrid, gridSize, duplicateSelection, groupElements, ungroupElements, formatSelectedText, nudgeSelection])

  // Copy, cut and paste with the system clipboard, from the keys or the
  // browser's own menu; not while text is being typed or is selected
  useEffect(() => {
    const typing = () => {
      if (editingElementIdRef.current) return true
      const active = document.activeElement
      return ['INPUT', 'TEXTAREA', 'SELECT'].includes(active?.tagName) || !!active?.isContentEditable
    }
    const textSelected = () => String(window.getSelection?.() || '').length > 0
    const onCopy = e => {
      if (typing() || textSelected() || !e.clipboardData) return
      if (copySelection(e.clipboardData)) e.preventDefault()
    }
    const onCut = e => {
      if (typing() || textSelected() || !e.clipboardData) return
      if (copySelection(e.clipboardData)) { e.preventDefault(); deleteSelectedElements() }
    }
    const onPaste = e => {
      if (typing() || !e.clipboardData) return
      if (pasteFromClipboard(e.clipboardData)) e.preventDefault()
    }
    document.addEventListener('copy', onCopy)
    document.addEventListener('cut', onCut)
    document.addEventListener('paste', onPaste)
    return () => {
      document.removeEventListener('copy', onCopy)
      document.removeEventListener('cut', onCut)
      document.removeEventListener('paste', onPaste)
    }
  }, [copySelection, deleteSelectedElements, pasteFromClipboard])

  // A selected text box, formatted as a whole from the toolbar
  // (utils/wholeBoxEditor.js)
  const boxElement = !editingElementId && selectedElementIds.length === 1
    ? (currentSlide?.elements?.find(el => el.id === selectedElementIds[0] && el.type === 'text') ?? null)
    : null
  const [boxEditor, setBoxEditor] = useState(null)
  useEffect(() => {
    if (!boxElement) { setBoxEditor(null); return }
    const id = boxElement.id
    const box = createWholeBoxEditor(textExtensions(), resolveCitationsInHtml(boxElement.content || '', citationIndex.labelByKey), html => {
      if (heldByOther(id)) return
      updateElement(id, { content: html })
    })
    setBoxEditor(box)
    return () => box.destroy()
  }, [boxElement?.id, boxElement?.content]) // eslint-disable-line react-hooks/exhaustive-deps

  // Background… on a menu: the background popup, for the slide at `index`
  const openBackground = (index = null) => {
    if (index !== null && index !== currentSlideIndex) setCurrentSlideIndex(index)
    stopEditingElement()
    setSelectedElementIds([])
    askToolbar('background')
  }

  // Replace image… on an image's menu: another file in its place
  const replaceImage = (id) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      try {
        const result = await api.uploadFile(file)
        if (result.url) updateElement(id, { src: result.url, crop: null, imageW: null, imageH: null, imageOffsetX: null, imageOffsetY: null })
      } catch (err) { showNotice(tActive('editor.notice.imageUploadFailed', { error: err.message })) }
    }
    input.click()
  }

  // An element's right-click menu, for what's selected (the element
  // right-clicked is)
  const elementCommand = (command, id) => {
    if (command === 'cut') copyFromMenu(true)
    else if (command === 'copy') copyFromMenu(false)
    else if (command === 'paste') pasteFromMenu()
    else if (command === 'duplicate') duplicateSelection()
    else if (command === 'delete') deleteSelectedElements()
    else if (command === 'group') groupElements()
    else if (command === 'ungroup') ungroupElements()
    else if (command === 'lock' || command === 'unlock') updateElements(selectedOnSlide().map(el => ({ id: el.id, locked: command === 'lock' })))
    else if (command === 'replace-image') replaceImage(id)
    else if (command === 'edit-figure') editFigure(id)
  }

  // A figure kept as it is, opened again in the plot import: its elements on
  // this slide (those still grouped with the one right-clicked), and its file
  const editFigure = (id) => {
    const els = currentSlide?.elements || []
    const el = els.find(e => e.id === id)
    if (!el?.figure?.src) return
    const figure = els.filter(e => e.figure?.id === el.figure.id && (!el.groupId || e.groupId === el.groupId))
    setPlotImport({ source: { url: el.figure.src, name: el.figure.file }, figure })
  }

  // The empty slide's right-click menu
  const canvasCommand = (command) => {
    if (command === 'paste') pasteFromMenu()
    else if (command === 'select-all') setSelectedElementIds((currentSlide?.elements || []).map(el => el.id))
    else if (command === 'background') openBackground()
    else if (command === 'change-layout') { if (!lockedInTranslation()) setLayoutChangeIndex(currentSlideIndex) }
    else if (command === 'toggle-grid') setShowGrid(v => !v)
    else if (command === 'toggle-rulers') setShowRulers(v => !v)
  }

  // Helper: build a map of colNum → flat indices within that column
  const getColumnsMap = (slides) => {
    const colMap = {}
    slides.forEach((s, i) => {
      const c = s.column ?? 0
      if (!colMap[c]) colMap[c] = []
      colMap[c].push(i)
    })
    return colMap
  }

  // A slide from the layout `templateKey`, right after the slide at
  // `afterIndex` (the current one), as PowerPoint, Keynote and Google Slides
  // add it. In a deck of columns, a slide for another column (`targetColNum`)
  // goes at the end of that column.
  const addSlide = (templateKey = null, targetColNum = null, afterIndex = currentSlideIndex) => {
    if (lockedInTranslation()) return
    const is2D = presentation.slides.some(s => s.column !== undefined)
    const colNum = targetColNum !== null
      ? targetColNum
      : is2D
        ? (presentation.slides[afterIndex]?.column ?? 0)
        : null

    const key = templateKey && SLIDE_TEMPLATES[templateKey] ? templateKey : 'title-content'
    const template = SLIDE_TEMPLATES[key]
    tickStep('slide')
    // The theme's background, unless the slide before has the old default
    // (utils/themes.js)
    const background = newSlideBackground(presentation.slides[afterIndex])
    const newSlide = {
      id: crypto.randomUUID(),
      ...(colNum !== null ? { column: colNum } : {}),
      // Which layout it came from, for the next new slide to follow
      layout: key,
      elements: layoutElements(template),
      notes: '',
      ...(background ? { background } : {}),
      ...(template?.layoutGrid ? { layoutGrid: { ...template.layoutGrid } } : {}),
      ...(template?.axisLines ? { axisLines: template.axisLines.map(a => ({ ...a, id: crypto.randomUUID() })) } : {}),
    }
    const index = newSlideIndex(presentation.slides, afterIndex, is2D ? colNum : null)
    setPresentation(prev => {
      const slides = [...prev.slides]
      slides.splice(index, 0, newSlide)
      return { ...prev, slides }
    })
    setCurrentSlideIndex(index)
  }

  // A slide after the one at `index`, in the layout that follows its own:
  // Ctrl+M, Enter in the slide list, and New slide on a slide's menu
  const addSlideAfter = (index = currentSlideIndex) => {
    if (lockedInTranslation()) return
    if (!presentation?.slides[index]) return
    addSlide(nextLayoutKey(presentation.slides[index], SLIDE_TEMPLATES), null, index)
  }
  addSlideAfterRef.current = addSlideAfter

  // Slide › Change layout: the slide's title and body text move into the
  // layout's placeholders; the rest stays (utils/placeholders.js)
  const changeSlideLayout = (index, key) => {
    const layout = SLIDE_TEMPLATES[key]
    if (!layout || !presentation?.slides[index]) return
    stopEditingElement()
    setSelectedElementIds([])
    setPresentation(prev => {
      const slides = [...prev.slides]
      const slide = slides[index]
      slides[index] = {
        ...slide,
        layout: key,
        elements: changeLayout(slide, layout, () => crypto.randomUUID()),
        ...(layout.layoutGrid ? { layoutGrid: { ...layout.layoutGrid } } : {}),
        ...(layout.axisLines ? { axisLines: layout.axisLines.map(a => ({ ...a, id: crypto.randomUUID() })) } : {}),
      }
      return { ...prev, slides }
    })
    if (index !== currentSlideIndex) setCurrentSlideIndex(index)
  }

  // A theme from the gallery: the deck's, and every slide that still has the
  // old dark default takes the theme's page instead (one undo step)
  const applyTheme = (id) => {
    tickStep('theme')
    setPresentation(({ themeColors, themeSource, ...prev }) => ({
      // A new theme brings its own colors: the deck's Customize ones go, and
      // the deck no longer has the saved theme it came from
      ...prev,
      theme: id,
      slides: prev.slides.map(slide => {
        if (!isLegacyBackground(slide.background)) return slide
        const { background, ...rest } = slide
        return rest
      }),
    }))
  }

  // The deck's text styles (utils/textStyles.js), from the Themes panel's
  // Text tab; none when they're back at the defaults
  const applyTextStyles = (styles) => {
    setPresentation(prev => {
      const { textStyles, ...rest } = prev
      return styles ? { ...rest, textStyles: styles } : rest
    })
  }

  // The deck's own colors over its theme's (Themes panel › Customize) and its
  // stylesheet (the CSS tab, utils/scopeCss.js); none when cleared
  const applyThemeColors = (colors) => {
    setPresentation(({ themeColors, ...rest }) => (colors ? { ...rest, themeColors: colors } : rest))
  }
  const applyThemeCss = (css) => {
    setPresentation(({ themeCss, ...rest }) => (css && css.trim() ? { ...rest, themeCss: css } : rest))
  }

  // A saved theme (Themes panel › My themes, utils/customTheme.js): its base,
  // colors, font, text styles and stylesheet replace the deck's, and the deck
  // remembers which theme and version it has. Slides with the old dark
  // default take the theme's page, as applyTheme does.
  const applySavedTheme = (doc, source) => {
    tickStep('theme')
    setPresentation(prev => {
      const next = applyThemeDoc(prev, doc, source)
      return { ...next, slides: next.slides.map(slide => {
        if (!isLegacyBackground(slide.background)) return slide
        const { background, ...rest } = slide
        return rest
      }) }
    })
  }
  const setThemeSource = (source) => {
    setPresentation(({ themeSource, ...rest }) => (source ? { ...rest, themeSource: source } : rest))
  }

  // The deck's stylesheet on the editor's own page, where the canvas and
  // thumbnails read it; gone when the editor closes
  useEffect(() => { setDocumentThemeCss(presentation?.themeCss || '') }, [presentation?.themeCss])
  useEffect(() => () => setDocumentThemeCss(''), [])

  const addColumn = () => {
    if (lockedInTranslation()) return
    const slides = presentation?.slides || []
    const is2D = slides.some(s => s.column !== undefined)
    const maxCol = is2D ? slides.reduce((m, s) => Math.max(m, s.column ?? 0), 0) : 0
    const newColNum = maxCol + 1
    tickStep('slide')
    const newSlide = {
      id: crypto.randomUUID(),
      column: newColNum,
      layout: 'title-content',
      elements: layoutElements(SLIDE_TEMPLATES['title-content']),
      notes: '',
      ...(newSlideBackground(slides[currentSlideIndex]) ? { background: newSlideBackground(slides[currentSlideIndex]) } : {}),
    }
    setPresentation(prev => ({
      ...prev,
      slides: [
        ...(is2D ? prev.slides : prev.slides.map(s => ({ ...s, column: 0 }))),
        newSlide
      ]
    }))
    setCurrentSlideIndex(slides.length) // new slide appended at end
  }

  const moveSlideToColumn = (flatIndex, newColNum) => {
    if (lockedInTranslation()) return
    setPresentation(prev => {
      if (!prev) return prev
      return {
        ...prev,
        slides: prev.slides.map((s, i) => i === flatIndex ? { ...s, column: newColNum } : s)
      }
    })
  }

  const moveSlideInColumn = (flatIndex, direction) => {
    if (lockedInTranslation()) return
    if (!presentation) return
    const slides = presentation.slides
    const col = slides[flatIndex]?.column ?? 0
    const colItems = slides
      .map((s, i) => ({ s, i }))
      .filter(({ s }) => (s.column ?? 0) === col)
    const rowIdx = colItems.findIndex(({ i }) => i === flatIndex)
    const targetRowIdx = rowIdx + direction
    if (targetRowIdx < 0 || targetRowIdx >= colItems.length) return
    const targetFlatIndex = colItems[targetRowIdx].i
    setPresentation(prev => {
      const arr = [...prev.slides]
      ;[arr[flatIndex], arr[targetFlatIndex]] = [arr[targetFlatIndex], arr[flatIndex]]
      return { ...prev, slides: arr }
    })
    if (currentSlideIndex === flatIndex) setCurrentSlideIndex(targetFlatIndex)
    else if (currentSlideIndex === targetFlatIndex) setCurrentSlideIndex(flatIndex)
  }

  const handleImportPptx = async (file) => {
    if (!file || !presentationId) return
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch(`/api/presentations/${presentationId}/import-pptx`, { method: 'POST', body: fd })
    if (!res.ok) { const e = await res.json(); throw new Error(e.error || t('editor.notice.importFailed')) }
    const { urls } = await res.json()
    const sw = presentation.slideWidth || 960
    const sh = presentation.slideHeight || 540
    const newSlides = urls.map(url => ({
      id: crypto.randomUUID(),
      elements: [{ id: crypto.randomUUID(), type: 'image', src: url, x: 0, y: 0, width: sw, height: sh, objectFit: 'contain', zIndex: 1 }],
      notes: '',
      background: { type: 'color', color: '#000000' },
    }))
    setPresentation(prev => {
      const slides = [...prev.slides]
      slides.splice(currentSlideIndex + 1, 0, ...newSlides)
      return { ...prev, slides }
    })
    setCurrentSlideIndex(currentSlideIndex + 1)
  }

  const importSlidesFromPresentation = (importedSlides) => {
    if (!importedSlides.length) return
    const is2D = presentation.slides.some(s => s.column !== undefined)
    // New ids, with links between the imported slides following them
    const newSlides = renewSlideIds(importedSlides, () => crypto.randomUUID())
      .map(slide => is2D ? { ...slide, column: presentation.slides[currentSlideIndex]?.column ?? 0 } : slide)
    setPresentation(prev => {
      const slides = [...prev.slides]
      slides.splice(currentSlideIndex + 1, 0, ...newSlides)
      return { ...prev, slides }
    })
    setCurrentSlideIndex(currentSlideIndex + 1)
  }

  // Slides made from LaTeX Beamer (BeamerImportModal), after this one, with
  // the references they cite joined to the bibliography
  const insertBeamerSlides = (newSlides, bibliography) => {
    if (lockedInTranslation()) return
    if (!newSlides.length) return
    const column = presentation.slides.some(s => s.column !== undefined) ? presentation.slides[currentSlideIndex]?.column ?? 0 : undefined
    const placed = column === undefined ? newSlides : newSlides.map(slide => ({ ...slide, column }))
    setPresentation(prev => {
      const slides = [...prev.slides]
      slides.splice(currentSlideIndex + 1, 0, ...placed)
      return applyCitationNumbering({ ...prev, slides, ...(bibliography ? { bibliography } : {}) })
    })
    setCurrentSlideIndex(currentSlideIndex + 1)
    setShowBeamerModal(false)
  }

  const deleteSlide = (index) => {
    if (lockedInTranslation()) return
    if (!presentation || presentation.slides.length <= 1) return
    // Not while someone else has something on it open
    const open = presentation.slides[index]?.elements?.map(el => editorOf(peersRef.current, el.id)).find(Boolean)
    if (open) {
      return showNotice(open.self
        ? t('editor.held.slideSelf')
        : t('editor.held.slide', { name: open.name }))
    }
    const links = countLinksTo(presentation.slides, presentation.slides[index]?.id)
    if (links && !confirm(t('editor.confirm.deleteLinkedSlide', { count: links }))) return
    setPresentation(prev => ({
      ...prev,
      slides: prev.slides.filter((_, i) => i !== index)
    }))
    setCurrentSlideIndex(prev => Math.min(prev, presentation.slides.length - 2))
  }

  // Slides deleted together from the slide list; one at least stays
  const deleteSlides = (indices) => {
    if (lockedInTranslation()) return
    if (!presentation) return
    const doomed = new Set(indices.filter(i => i >= 0 && i < presentation.slides.length))
    if (!doomed.size || doomed.size >= presentation.slides.length) return
    const open = [...doomed].flatMap(i => presentation.slides[i]?.elements || []).map(el => editorOf(peersRef.current, el.id)).find(Boolean)
    if (open) {
      return showNotice(open.self
        ? t('editor.held.slidesSelf')
        : t('editor.held.slides', { name: open.name }))
    }
    const kept = presentation.slides.filter((_, i) => !doomed.has(i))
    const links = [...doomed].reduce((n, i) => n + countLinksTo(kept, presentation.slides[i]?.id), 0)
    if (links && !confirm(t('editor.confirm.deleteLinkedSlides', { count: links }))) return
    setPresentation(prev => ({ ...prev, slides: prev.slides.filter((_, i) => !doomed.has(i)) }))
    setSelectedSlideIds([])
    setCurrentSlideIndex(Math.min(Math.min(...doomed), kept.length - 1))
  }

  const duplicateSlide = (index) => {
    if (lockedInTranslation()) return
    if (!presentation) return
    const slide = {
      ...presentation.slides[index],
      id: crypto.randomUUID(),
      elements: renewElementIds(presentation.slides[index].elements, () => crypto.randomUUID()),
    }
    setPresentation(prev => {
      const slides = [...prev.slides]
      slides.splice(index + 1, 0, slide)
      return { ...prev, slides }
    })
    setCurrentSlideIndex(index + 1)
  }

  const moveSlide = (fromIndex, toIndex) => {
    if (lockedInTranslation()) return
    if (!presentation) return
    if (toIndex < 0 || toIndex >= presentation.slides.length) return
    setPresentation(prev => {
      const slides = [...prev.slides]
      const [removed] = slides.splice(fromIndex, 1)
      slides.splice(toIndex, 0, removed)
      return { ...prev, slides }
    })
    setCurrentSlideIndex(toIndex)
  }

  // Multi-slide selection, tracked by slide id so it survives reordering,
  // adding and deleting without going stale.
  const selectSlide = (index) => {
    setCurrentSlideIndex(index)
    setSelectedSlideIds([])
  }

  // ── Translations ──
  // The review table of one language, open beside the slide
  const [reviewLang, setReviewLang] = useState(null)
  // The review panel's translation services: the person's own DeepL and
  // Google keys, and whether an AI app of theirs is connected (Ask Claude)
  const translationServices = useMemo(() => (guest || isTemplate ? null : {
    getConfig: api.getTranslateConfig,
    setKey: api.setTranslateKey,
    translate: api.translateTexts,
    aiConnected: isCloud
      ? () => api.getAiTokens().then(r => (r.apps || []).some(a => !a.off) || (r.tokens || []).length > 0).catch(() => false)
      : null,
  }), [guest, isTemplate])
  const openTranslationReview = lang => setReviewLang(deckLanguages(sourceDeck).includes(lang) ? lang : null)
  // Seeing and editing the slides in another language: what's being typed
  // stops, as its text is the other language's
  const chooseEditLang = lang => {
    if (editingElementIdRef.current) stopEditingElement()
    setEditLang(lang || null)
  }
  // A row of the review table: its slide, in that language, with its element
  // selected
  const jumpToTranslation = (lang, slideId, elementId) => {
    if (lang !== activeEditLang) chooseEditLang(lang)
    const index = (sourceDeck.slides || []).findIndex(sl => sl.id === slideId)
    if (index < 0) return
    selectSlide(index)
    if (elementId) setTimeout(() => setSelectedElementIds([elementId]), 0)
  }
  // The selected element's texts in the language being edited
  const selectedTranslation = useMemo(() => {
    if (!activeEditLang || selectedElementIds.length !== 1) return []
    return translationSegments(sourceDeck, activeEditLang).filter(seg => seg.elementId === selectedElementIds[0])
  }, [sourceDeck, activeEditLang, selectedElementIds])
  const confirmSegments = segs => setSourceDeck(prev => segs.reduce((d, seg) => {
    try { return confirmTranslation(d, segmentRef(seg), activeEditLang) } catch { return d }
  }, prev))

  const toggleSlideSelection = (index) => {
    if (!presentation) return
    const slides = presentation.slides
    const id = slides[index]?.id
    if (!id) return
    const currentId = slides[currentSlideIndex]?.id
    // Drop ids for slides that have since been deleted. A selection that is no
    // longer showing as a group restarts from the active slide, which is what
    // the panel is displaying at that point.
    const live = new Set(slides.map(s => s.id))
    const kept = selectedSlideIds.filter(x => live.has(x))
    const base = kept.length > 1 ? kept : (currentId ? [currentId] : [])
    if (base.includes(id)) {
      const next = base.filter(x => x !== id)
      // One slide left is just a normal single selection
      setSelectedSlideIds(next.length > 1 ? next : [])
      if (id === currentId && next.length) {
        const fallback = slides.findIndex(s => s.id === next[0])
        if (fallback >= 0) setCurrentSlideIndex(fallback)
      }
    } else {
      setSelectedSlideIds([...base, id])
      setCurrentSlideIndex(index)
    }
  }

  const moveSlides = (indices, toIndex) => {
    if (lockedInTranslation()) return
    if (!presentation) return
    const currentId = presentation.slides[currentSlideIndex]?.id
    const slides = reorderSlides(presentation.slides, indices, toIndex)
    if (!slides) return
    setPresentation(prev => ({ ...prev, slides }))
    const nextCurrent = slides.findIndex(s => s.id === currentId)
    if (nextCurrent >= 0) setCurrentSlideIndex(nextCurrent)
  }

  if (loading) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        {t('editor.loading')}
      </div>
    )
  }

  if (!presentation) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        {t('editor.notFound')}{' '}
        <button className="btn btn-ghost" onClick={onGoHome}>{t('editor.goBack')}</button>
      </div>
    )
  }


  // ── What can be added, for the toolbar's Insert ▾ and Diagrams ▾ and the
  // Insert menu ─────────────────────────────────────────────────────────────
  const uploadImage = () => pickFile('image/*', async file => {
    try { const result = await api.uploadFile(file); if (result.url) addImageElement(result.url) }
    catch (err) { showNotice(tActive('editor.notice.imageUploadFailed', { error: err.message })) }
  })
  const imageFromUrl = () => { const url = window.prompt(t('editor.prompt.imageUrl')); if (url?.trim()) addImageElement(url.trim()) }
  const uploadVideo = () => pickFile('video/mp4,video/webm,video/ogg,video/*', async file => {
    try { const result = await api.uploadFileToPresentation(presentation.id, file); if (result.url) addVideoElement(result.url) }
    catch (err) { showNotice(t('editor.notice.videoUploadFailed', { error: err.message })) }
  })
  const videoFromUrl = () => { const url = window.prompt(t('editor.prompt.videoUrl')); if (url?.trim()) addVideoElement(url.trim()) }
  const uploadAudio = () => pickFile('audio/*', async file => {
    try { const result = await api.uploadFile(file); if (result.url) addAudioElement(result.url) }
    catch (err) { showNotice(t('editor.notice.audioUploadFailed', { error: err.message })) }
  })
  const uploadModel = () => pickFile('.stl,.glb', async file => {
    if (!isModelFile(file.name)) { showNotice(t('editor.notice.modelFileTypes')); return }
    try { const result = await api.uploadFileToPresentation(presentation.id, file); if (result.url) addModelElement(result.url, file.name) }
    catch (err) { showNotice(t('editor.notice.modelUploadFailed', { error: err.message })) }
  })
  // A matplotlib figure, kept as drawn or as a graph, its layers coming and going by step (PlotImportModal)
  const importPlot = () => pickFile('.pdf,.svg,application/pdf,image/svg+xml', file => setPlotImport({ file }))
  const importPdfPages = () => pickFile('application/pdf,.pdf', async file => {
    showNotice(tActive('editor.notice.readingPdf'))
    try { setPdfPages(await loadPdfPages(file)) }
    catch (err) { showNotice(tActive('editor.notice.pdfReadFailed', { error: err.message })) }
  })
  const importPptx = () => pickFile('.pptx,.ppt,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.ms-powerpoint', async file => {
    showNotice(t('editor.notice.convertingPptx'))
    try { await handleImportPptx(file) }
    catch (err) { showNotice(t('editor.notice.pptxImportFailed', { error: err.message })) }
  })
  const glyph = (text, style) => <span style={{ fontSize: 13, lineHeight: 1, ...style }}>{text}</span>
  const ruleIcon = (w, h, color = '#fff', extra) => <span style={{ display: 'inline-block', width: w, height: h, background: color, ...extra }} />
  const pluginTypes = pluginsLoaded ? getInsertablePluginTypes() : []
  const insertGroups = [
    { heading: t('common.text'), docs: 'text-typography', items: [
      { label: t('editor.insert.textPath'), icon: glyph('T/', { fontStyle: 'italic' }), title: t('editor.insert.textPathTitle'), action: addTextPathElement },
      { label: t('editor.insert.n3dText'), icon: glyph('T', { fontWeight: 800, textShadow: '1px 1px 0 var(--accent), 2px 2px 0 var(--accent)' }), action: addText3dElement },
      { label: t('editor.insert.kineticText'), icon: <Type size={14} />, title: t('editor.insert.kineticTextTitle'), action: () => setShowKineticModal(true) },
    ] },
    { heading: t('editor.insert.groupMathAndCode'), docs: 'using-latex', items: [
      { label: t('editor.insert.latexAndTikz'), icon: glyph('TeX', { fontFamily: 'serif', fontSize: 11, fontWeight: 700 }), keywords: 'math equation', action: addLatexElement },
      { label: t('editor.insert.interactiveEquation'), icon: glyph('x²', { fontFamily: 'serif', fontStyle: 'italic', color: 'var(--accent)' }), title: t('editor.insert.interactiveEquationTitle'), keywords: 'math', action: addEquation },
      { label: 'Markdown', icon: glyph('M↓', { fontWeight: 700 }), action: addMarkdownElement },
      { label: t('editor.insert.code'), icon: <Code2 size={14} />, keywords: 'syntax highlighting', action: addCodeElement },
      { label: t('editor.insert.mathGrid'), icon: glyph('∮'), title: t('editor.insert.mathGridTitle'), keywords: 'equations', action: () => setShowMathGridModal(true) },
    ] },
    { heading: t('editor.insert.groupMedia'), docs: 'media', items: [
      { label: t('editor.insert.imageViewer'), icon: <ScanSearch size={14} />, title: t('editor.insert.imageViewerTitle'), keywords: 'deep zoom pan magnify compare comparison before after slider fade side by side iiif art history medicine scan radiology microscope journalism', items: [
        { label: t('editor.insert.deepZoom'), action: () => addViewer('zoom') },
        { label: t('editor.insert.compareTwoImages'), action: () => addViewer('slider') },
      ] },
      { label: t('editor.insert.uploadVideo'), icon: <Video size={14} />, action: uploadVideo },
      { label: t('editor.insert.videoFromUrl'), icon: <Video size={14} />, keywords: 'youtube vimeo', action: videoFromUrl },
      { label: t('editor.insert.uploadAudio'), icon: <Music size={14} />, keywords: 'sound', action: uploadAudio },
      { label: t('editor.insert.n3dModel'), icon: <Box size={14} />, title: t('editor.insert.n3dModelTitle'), keywords: 'stl glb', action: uploadModel },
      { label: t('editor.insert.pdfPages'), icon: <FileText size={14} />, title: t('editor.insert.pdfPagesTitle'), action: importPdfPages },
      { label: t('editor.insert.icon'), icon: <Star size={14} />, title: t('editor.insert.iconTitle'), action: () => askToolbar('shape') },
    ] },
    { heading: t('editor.insert.groupShapesAndLayout'), docs: 'shapes-drawing', items: [
      { label: t('editor.insert.callout'), icon: glyph('1', { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 14, height: 14, borderRadius: '50%', background: '#ef4444', color: '#fff', fontSize: 9, fontWeight: 700 }), title: t('editor.insert.calloutTitle'), action: addCalloutElement },
      { label: t('editor.insert.linesAndRules'), icon: <Minus size={14} />, keywords: 'composition circles tone blocks', items: [
        ...[['rule-h-thin', 'thinLine', ruleIcon(14, 1)], ['rule-h-medium', 'mediumLine', ruleIcon(14, 2)], ['rule-h-heavy', 'heavyLine', ruleIcon(14, 4)], ['rule-diagonal', 'diagonalLine', ruleIcon(14, 2, '#fff', { transform: 'rotate(-15deg)' })],
          ['rule-v-thin', 'thinVertical', ruleIcon(1, 14)], ['rule-v-medium', 'mediumVertical', ruleIcon(2, 14)], ['rule-v-heavy', 'heavyVertical', ruleIcon(4, 14)],
          ['circle-dot', 'dot', ruleIcon(6, 6, '#fff', { borderRadius: '50%' })], ['circle-medium', 'circle', ruleIcon(12, 12, '#6366f1', { borderRadius: '50%' })], ['circle-large', 'largeCircle', ruleIcon(14, 14, 'rgba(99,102,241,0.25)', { borderRadius: '50%' })],
          ['tone-dark', 'darkBlock', ruleIcon(14, 9, '#0a0a14', { border: '1px solid rgba(255,255,255,0.2)' })], ['tone-medium', 'midBlock', ruleIcon(14, 9, '#2d2d4e')], ['tone-light', 'lightBlock', ruleIcon(14, 9, 'rgba(255,255,255,0.15)')], ['tone-accent', 'accentBlock', ruleIcon(14, 9, 'rgba(99,102,241,0.3)')],
        ].map(([id, key, icon]) => ({ label: t(`editor.insert.rules.${key}`), icon, action: () => addNonobjectiveElement(id) })),
      ] },
      { label: t('editor.insert.modularGrid'), icon: <LayoutGrid size={14} />, title: t('editor.insert.modularGridTitle'), items: [
        ['squares', 'rect', 2, 2, 16], ['rectangles', 'rect', 3, 2, 12], ['rectangles', 'rect', 4, 3, 8],
        ['circles', 'circle', 3, 3, 12], ['cards', 'rounded-rect', 4, 2, 10], ['strip', 'rect', 6, 1, 8],
      ].map(([kind, shape, cols, rows, gap]) => ({ label: t(`editor.insert.grid.${kind}`, { cols, rows }), action: () => addModularGrid(shape, cols, rows, gap) })) },
      { label: t('editor.insert.draw'), icon: <Pencil size={14} />, title: t('editor.insert.drawTitle'), keywords: 'pen freehand ink', action: () => { stopEditingElement(); setSelectedElementIds([]); setDrawTool({ color: '#ffffff', strokeWidth: 3, opacity: 1, smooth: true }) } },
    ] },
    { heading: t('editor.insert.groupInteractive'), docs: 'interactive-slides', items: [
      { label: t('editor.insert.tabs'), icon: glyph('⎕'), title: t('editor.insert.tabsTitle'), items: [2, 3, 4].map(n => ({ label: t('editor.insert.nTabs', { count: n }), action: () => addTabs(n) })) },
      { label: t('editor.insert.hotspot'), icon: glyph('ⓘ'), title: t('editor.insert.hotspotTitle'), action: addHotspot },
      { label: t('editor.insert.flipCard'), icon: glyph('↻'), title: t('editor.insert.flipCardTitle'), action: () => addStatePreset(buildFlipCard, 0) },
      { label: t('editor.insert.quiz'), icon: glyph('✓'), title: t('editor.insert.quizTitle'), action: () => addStatePreset(buildQuiz, 1) },
      { label: t('editor.insert.audiencePoll'), icon: <Vote size={14} />, title: t('editor.insert.audiencePollTitle'), keywords: 'live vote survey question phones clicker quiz guess number estimate rating likert scale feedback word cloud moderate q&a questions ask upvote market game auction economics supply demand branch choose', items: [
        { label: t('editor.insert.poll'), action: () => addPoll('poll') },
        { label: t('editor.insert.quizWithACorrect'), action: () => addPoll('quiz') },
        { label: t('editor.insert.numberGuess'), action: () => addPoll('number') },
        { label: t('editor.insert.ratingScale'), action: () => addPoll('rating') },
        { label: t('editor.insert.wordCloud'), action: () => addPoll('words') },
        { label: t('editor.insert.qa'), action: () => addPoll('qa') },
        { label: t('editor.insert.marketGame'), action: () => addPoll('market') },
      ] },
    ] },
    { heading: t('editor.insert.groupEmbed'), docs: 'html-embeds', items: [
      { label: 'HTML', icon: <FileCode size={14} />, action: addHtmlElement },
      { label: 'D3', icon: <FileCode size={14} />, keywords: 'd3.js chart', action: addD3Element },
      { label: 'p5.js', icon: <Code2 size={14} />, keywords: 'sketch processing', action: addP5Element },
      { label: 'anime.js', icon: glyph('✨'), keywords: 'animation', action: () => setShowAnimeModal(true) },
      { label: 'three.js', icon: glyph('▲'), keywords: '3d', action: () => setShowThreeModal(true) },
    ] },
    (pluginTypes.length > 0 || (isCloud && !guest)) && { heading: t('editor.insert.groupPlugins'), docs: 'plugins', items: [
      ...pluginTypes.map(pt => ({ label: pt.label, icon: <Puzzle size={14} />, action: () => addPluginElement(pt.type) })),
      isCloud && !guest && { label: t('editor.insert.browsePlugins'), icon: <Search size={14} />, action: () => setShowPluginBrowser(true) },
    ].filter(Boolean) },
  ].filter(Boolean)
  const chartItems = [
    { label: t('editor.insert.n2dGraph'), icon: <ChartSpline size={14} />, title: t('editor.insert.n2dGraphTitle'), keywords: 'plot chart function', action: addGraph },
    { label: t('editor.insert.n3dGraph'), icon: <ChartSpline size={14} />, title: t('editor.insert.n3dGraphTitle'), keywords: 'surface plot', action: addGraph3d },
    { label: t('editor.insert.plotFromSvgPdf'), icon: <ChartSpline size={14} />, title: t('editor.insert.plotFromSvgPdfTitle'), keywords: 'matplotlib import pdf svg data layers figure', action: importPlot },
    { label: t('editor.insert.barChart'), icon: <ChartBarBig size={14} />, title: t('editor.insert.barChartTitle'), keywords: 'bar column histogram stacked grouped percent 100% share data table csv spreadsheet', action: () => addChart('bar') },
    { label: t('editor.insert.lineChart'), icon: <ChartLine size={14} />, title: t('editor.insert.lineChartTitle'), keywords: 'line trend time series over years months data table csv spreadsheet', action: () => addChart('line') },
    { label: t('editor.insert.waterfallChart'), icon: <ChartColumnStacked size={14} />, title: t('editor.insert.waterfallChartTitle'), keywords: 'waterfall bridge budget change increase decrease running total data table csv spreadsheet', action: () => addChart('waterfall') },
    { label: t('editor.insert.pieChart'), icon: <ChartPie size={14} />, title: t('editor.insert.pieChartTitle'), keywords: 'pie donut doughnut shares percent proportion data table csv spreadsheet', action: () => addChart('pie') },
    { label: t('editor.insert.ganttChart'), icon: <ChartGantt size={14} />, title: t('editor.insert.ganttChartTitle'), keywords: 'schedule timeline project plan mermaid', action: addGantt },
  ]
  const scienceItems = [
    { label: t('editor.insert.basicDiagram'), icon: glyph('▦'), title: t('editor.insert.basicDiagramTitle'), keywords: 'flowchart', action: () => setShowDiagramModal(true) },
    { label: t('editor.insert.tikzDiagram'), icon: glyph('⬡'), keywords: 'latex', action: () => setTikzEditor({ elementId: null, state: null, dark: slideIsDark() }) },
    { label: t('editor.insert.feynmanDiagram'), icon: <Atom size={14} />, title: t('editor.insert.feynmanDiagramTitle'), keywords: 'particle physics', action: addFeynman },
    { label: t('editor.insert.circuit'), icon: <CircuitBoard size={14} />, title: t('editor.insert.circuitTitle'), keywords: 'electronics circuitikz', action: addCircuit },
    { label: t('editor.insert.logicGates'), icon: <Binary size={14} />, title: t('editor.insert.logicGatesTitle'), keywords: 'digital truth table', action: addLogic },
    { label: t('editor.insert.freeBodyDiagram'), icon: <ArrowDownToDot size={14} />, title: t('editor.insert.freeBodyDiagramTitle'), keywords: 'forces physics mechanics', action: addFreebody },
    { label: t('editor.insert.vennDiagram'), icon: <Blend size={14} />, title: t('editor.insert.vennDiagramTitle'), keywords: 'sets', action: addVenn },
    { label: t('editor.insert.timingDiagram'), icon: <Activity size={14} />, title: t('editor.insert.timingDiagramTitle'), keywords: 'wavedrom waveform', action: addTiming },
    { label: t('editor.insert.neuralNet'), icon: <BrainCircuit size={14} />, title: t('editor.insert.neuralNetTitle'), keywords: 'deep learning machine learning cnn transformer resnet pytorch layers', action: addNeuralNet },
    { label: t('editor.insert.rayDiagram'), icon: <Aperture size={14} />, title: t('editor.insert.rayDiagramTitle'), keywords: 'optics lens mirror refraction snell prism', action: addOptics },
    { label: t('editor.insert.timeline'), icon: <Clock size={14} />, title: t('editor.insert.timelineTitle'), action: addTimelineElement },
    { label: t('editor.insert.musicNotation'), icon: <FileMusic size={14} />, title: t('editor.insert.musicNotationTitle'), keywords: 'music score notes staff melody chords abc sheet', action: addMusic },
    { label: t('editor.insert.geometry'), icon: <DraftingCompass size={14} />, title: t('editor.insert.geometryTitle'), keywords: 'construction geogebra', action: addGeometry },
    { label: t('editor.insert.molecule'), icon: <FlaskConical size={14} />, title: t('editor.insert.moleculeTitle'), keywords: 'chemistry protein', action: addMolecule },
    { label: t('editor.insert.periodicTable'), icon: <Grid3x3 size={14} />, title: t('editor.insert.periodicTableTitle'), keywords: 'chemistry elements', action: addPeriodic },
    { label: t('editor.insert.sphericalHarmonics'), icon: <Globe size={14} />, title: t('editor.insert.sphericalHarmonicsTitle'), keywords: 'quantum orbitals', action: addHarmonics },
  ]
  // A group's items as menu items (sub-items as a submenu)
  const asMenuItems = items => items.map(item => ({ label: item.label, title: item.title, keywords: item.keywords, ...(item.items ? { items: asMenuItems(item.items) } : { action: item.action }) }))

  // ── What's selected, for the toolbar and the menus ───────────────────────
  const selectedEls = (currentSlide?.elements || []).filter(el => selectedElementIds.includes(el.id))
  const singleEl = selectedEls.length === 1 ? selectedEls[0] : null
  const toolbarSelection = {
    count: selectedEls.length,
    image: singleEl?.type === 'image' && !singleEl.locked,
    editLabel: singleEl && !singleEl.locked ? editLabelFor(singleEl.type) : null,
    canUngroup: selectedEls.some(el => el.groupId),
  }
  // What's selected (or the text box being edited), by its kind, for the
  // toolbar's button to its docs; a plugin's element by its plugin
  const kindEls = selectedEls.length ? selectedEls : (currentSlide?.elements || []).filter(el => el.id === editingElementId)
  const toolbarSelectionKind = selectionInfo(kindEls, type => {
    const plugin = registry.getPluginForElement(type)
    return plugin && { label: registry.getElementType(type)?.label, slug: plugin.slug, community: !!plugin.community }
  })
  const selectionCommand = name => {
    if (name === 'crop' || name === 'edit') { if (singleEl) askCanvas(name, singleEl.id) }
    else elementCommand(name, singleEl?.id)
  }
  // The text the Format menu formats: the text being edited, or a selected
  // text box as a whole
  const textTarget = editingElementId ? editor : boxEditor
  const selectedTexts = selectedEls.filter(el => el.type === 'text')
  const textCommand = run => () => { if (textTarget) run(textTarget.chain().focus()).run() }
  const markCommand = (key, toggle) => () => {
    if (textTarget) textTarget.chain().focus()[toggle]().run()
    else formatSelectedText(key)
  }
  // Edit › Cut, Copy, Paste…: the text's while it's being edited, else the elements'
  const editCommand = name => {
    if (editingElementId && editor) {
      if (name === 'cut' || name === 'copy') { try { document.execCommand(name) } catch { /* refused */ } return }
      if (name === 'paste') {
        navigator.clipboard?.readText?.()
          .then(text => { if (text) editor.chain().focus().insertContent(textToHtml(text)).run() })
          .catch(() => showNotice(t('editor.notice.pastePress', { keys: keyLabel('Mod+V') })))
        return
      }
      if (name === 'select-all') { editor.chain().focus().selectAll().run(); return }
      if (name === 'delete') { editor.chain().focus().deleteSelection().run(); return }
    }
    if (name === 'select-all') canvasCommand('select-all')
    else elementCommand(name, singleEl?.id)
  }
  const addGuide = guide => setGuides(prev => {
    const next = [...prev, guide]
    setPresentation(p => p ? { ...p, guides: next } : p)
    return next
  })
  const clearGuides = () => { setGuides([]); setPresentation(p => p ? { ...p, guides: [] } : p) }
  // A version's name in History: checkpoints (server migration 058) by kind
  const versionName = snap => snap.kind === 'autosave' ? t('editor.history.checkpoint') : snap.kind === 'restore' ? t('editor.history.beforeRestoring') : snap.name
  const openHistory = async () => {
    setSnapshots(await api.getSnapshots(presentationId))
    setShowHistoryModal(true)
  }
  const openFiles = async () => {
    setShowFileBrowser(true)
    setFileBrowserLoading(true)
    try { const files = await api.getPresentationUploads(presentationId); setFileBrowserFiles(Array.isArray(files) ? files : []) }
    catch { setFileBrowserFiles([]) }
    setFileBrowserLoading(false)
  }
  const annotationSets = isTemplate ? [] : recentAnnotationSets(presentation)
  const editing = !!editingElementId
  const anySelected = selectedEls.length > 0

  // The Sync button beside Share (the owner's)
  const syncItems = [
    { label: 'GitHub…', icon: <Github size={13} />, action: () => setShowGithubModal(true) },
    ZENODO_ENABLED && {
      label: 'Zenodo…',
      icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19h16"/><path d="M4 5l16 14"/><path d="M4 5h16"/></svg>,
      action: () => {
        setZenodoStatus(null)
        if (presentationId) api.getZenodoStatus(presentationId).then(setZenodoPubStatus).catch(() => setZenodoPubStatus(null))
        setShowZenodoModal(true)
      },
    },
    { divider: true },
    {
      label: t('editor.menu.gitHistory'),
      icon: <History size={13} />,
      action: async () => {
        setShowGitHistory(true)
        setGitLoading(true)
        try { setGitCommits(await api.getGitHistory(presentationId)) } catch (e) { setGitCommits([]); console.error(e) }
        setGitLoading(false)
      },
    },
  ].filter(Boolean)

  // The Plugins button: each installed plugin's element to add, and the
  // gallery to find more (cloud, signed in). It isn't there without either.
  const pluginItems = [
    ...pluginTypes.map(pt => ({ label: pt.label, action: () => addPluginElement(pt.type) })),
    pluginTypes.length > 0 && isCloud && !guest && { divider: true },
    isCloud && !guest && { label: t('editor.menu.browsePlugins'), action: () => setShowPluginBrowser(true) },
  ].filter(Boolean)

  // Practice Talk: a present, for the getting-started checklist too
  const startPractice = () => {
    tickStep('present')
    practiceInWindow(presentation, { referencesCount: hasReferencesSlide ? referencedEntries.length : 0, locale })
  }

  // A step of the getting-started checklist, done for you or shown where
  const checklistStep = id => {
    if (id === 'theme') setShowThemes(true)
    else if (id === 'slide') addSlideAfter()
    else if (id === 'image') uploadImage()
    else if (id === 'notes') setNotesRequest(n => n + 1)
    else if (id === 'present') presentAnnotated()
  }

  const exportPptx = async () => {
    try {
      const unread = await exportToPptx(exportDeck)
      if (unread.length) alert(t('editor.export.pptxUnread', { list: unread.map(s => (s.length > 120 ? `${s.slice(0, 120)}…` : s)).join('\n') }))
    } catch (err) { alert(t('editor.export.pptxFailed', { error: err.message })) }
  }

  // ── The menu bar (components/MenuBar.jsx) ────────────────────────────────
  const menus = [
    { key: 'file', label: t('editor.menu.file'), items: [
      { label: t('editor.menu.import'), items: [
        !guest && { label: 'PowerPoint (.pptx)…', action: importPptx },
        { label: t('editor.menu.pdfPages'), action: importPdfPages },
        { label: t('editor.menu.plotFromAPdf'), title: t('editor.menu.plotFromAPdfTitle'), action: importPlot },
        { label: 'LaTeX Beamer…', action: () => setShowBeamerModal(true) },
        { label: t('editor.menu.slidesFromAnotherPresentation'), action: () => setShowImportSlideModal(true) },
      ] },
      { label: t('editor.menu.export'), items: [
        { label: 'PDF', action: () => exportPDF(exportDeck, { locale }) },
        { label: 'PowerPoint (.pptx)', action: exportPptx },
        { label: 'HTML', action: () => downloadHTML(exportDeck) },
        { label: t('editor.menu.thisSlideAsHtml'), action: () => downloadSlideHTML(exportDeck, currentSlideIndex) },
        { label: t('editor.menu.offlineHtml'), title: t('editor.menu.offlineHtmlTitle'), action: () => downloadOfflineHTML(sourceDeck, locale, exportLangParam || null) },
        exportLangs.length > 1 && { label: t('editor.menu.offlineHtmlAllLanguages'), title: t('editor.menu.offlineHtmlAllLanguagesTitle'), action: () => downloadOfflineAllLanguages(sourceDeck, locale, exportLang) },
        annotationSets.length > 0 && { label: t('editor.menu.withAnnotations'), action: () => setShowSessions(true) },
        // A translated deck's exports are in one of its languages
        exportLangs.length > 1 && '-',
        exportLangs.length > 1 && { label: t('editor.menu.exportLanguage', { language: languageName(exportLang, locale) }), title: t('editor.menu.exportLanguageTitle'), items: exportLangs.map(code => ({
          label: languageName(code, locale), radio: true, checked: code === exportLang, action: () => setExportLangPick(code),
        })) },
      ].filter(Boolean) },
      '-',
      { label: t('editor.menu.files'), title: t('editor.menu.filesTitle'), action: openFiles },
    ] },
    { key: 'edit', label: t('common.edit'), items: [
      { label: t('common.undo'), shortcut: SHORTCUTS.undo, action: editing && editor ? () => editor.chain().focus().undo().run() : doUndo, disabled: !editing && !canUndo() },
      { label: t('common.redo'), shortcut: SHORTCUTS.redo, action: editing && editor ? () => editor.chain().focus().redo().run() : doRedo, disabled: !editing && !canRedo() },
      '-',
      { label: t('editor.menu.cut'), shortcut: SHORTCUTS.cut, action: () => editCommand('cut'), disabled: !editing && !anySelected },
      { label: t('common.copy'), shortcut: SHORTCUTS.copy, action: () => editCommand('copy'), disabled: !editing && !anySelected },
      { label: t('editor.menu.paste'), shortcut: SHORTCUTS.paste, action: () => editCommand('paste') },
      { label: t('common.duplicate'), shortcut: SHORTCUTS.duplicate, action: () => editCommand('duplicate'), disabled: editing || !anySelected },
      { label: t('common.delete'), shortcut: SHORTCUTS.delete, action: () => editCommand('delete'), disabled: !editing && !anySelected },
      '-',
      { label: t('editor.menu.selectAll'), shortcut: SHORTCUTS.selectAll, action: () => editCommand('select-all') },
      '-',
      { label: t('editor.menu.findAndReplace'), shortcut: SHORTCUTS.find, action: () => setShowFindReplace(true) },
    ] },
    { key: 'view', label: t('editor.menu.view'), items: [
      { label: t('editor.menu.slides'), radio: true, checked: leftView === 'slides', action: () => chooseLeftView('slides') },
      { label: t('editor.menu.outline'), radio: true, checked: leftView === 'outline', action: () => chooseLeftView('outline') },
      '-',
      { label: t('editor.menu.grid'), checked: showGrid, action: () => setShowGrid(v => !v) },
      { label: t('editor.menu.gridSize'), items: [10, 20, 40, 80].map(size => ({ label: t('editor.menu.gridSizePx', { size }), radio: true, checked: gridSize === size, action: () => { setGridSize(size); setPresentation(prev => prev ? { ...prev, gridSize: size } : prev) } })) },
      { label: t('editor.menu.rulers'), checked: showRulers, action: () => setShowRulers(v => !v) },
      { label: t('editor.menu.guides'), items: [
        { label: t('editor.menu.smartGuides'), title: t('editor.menu.smartGuidesTitle'), checked: smartGuidesEnabled, action: () => setSmartGuidesEnabled(v => !v) },
        '-',
        { label: t('editor.menu.addHorizontalGuide'), action: () => { setShowRulers(true); addGuide({ axis: 'y', position: Math.round(slideH / 2) }) } },
        { label: t('editor.menu.addVerticalGuide'), action: () => { setShowRulers(true); addGuide({ axis: 'x', position: Math.round(slideW / 2) }) } },
        { label: t('editor.menu.removeAllGuides'), action: clearGuides, disabled: !guides.length },
      ] },
      '-',
      { label: t('editor.menu.animationTimeline'), checked: showTimeline, action: () => setShowTimeline(v => !v) },
      onThemeChange && '-',
      onThemeChange && { label: t('editor.menu.editorTheme'), items: [
        { label: t('editor.menu.light'), radio: true, checked: theme === 'light', action: () => onThemeChange('light') },
        { label: t('editor.menu.dark'), radio: true, checked: theme === 'dark', action: () => onThemeChange('dark') },
      ] },
    ] },
    { key: 'insert', label: t('common.insert'), items: [
      { label: t('editor.menu.textBox'), action: addTextElement },
      { label: t('common.image'), items: [
        { label: t('editor.menu.uploadImage'), action: uploadImage },
        { label: t('editor.menu.imageFromUrl'), action: imageFromUrl },
      ] },
      { label: t('editor.menu.shape'), action: () => { stopEditingElement(); setSelectedElementIds([]); askToolbar('shape') } },
      { label: t('editor.menu.table'), action: () => { stopEditingElement(); setSelectedElementIds([]); askToolbar('table') } },
      '-',
      ...insertGroups.map(group => ({ label: group.heading, items: asMenuItems(group.items) })),
      '-',
      { label: t('editor.menu.charts'), items: asMenuItems(chartItems) },
      { label: t('editor.menu.diagrams'), items: asMenuItems(scienceItems) },
    ] },
    { key: 'format', label: t('editor.menu.format'), items: [
      { label: t('common.text'), items: [
        { label: t('editor.menu.bold'), shortcut: SHORTCUTS.bold, action: markCommand('b', 'toggleBold'), disabled: !textTarget && !selectedTexts.length },
        { label: t('editor.menu.italic'), shortcut: SHORTCUTS.italic, action: markCommand('i', 'toggleItalic'), disabled: !textTarget && !selectedTexts.length },
        { label: t('editor.menu.underline'), shortcut: SHORTCUTS.underline, action: markCommand('u', 'toggleUnderline'), disabled: !textTarget && !selectedTexts.length },
        { label: t('editor.menu.strikethrough'), shortcut: SHORTCUTS.strike, action: textCommand(c => c.toggleStrike()), disabled: !textTarget },
        { label: t('editor.menu.inlineCode'), shortcut: SHORTCUTS.code, action: textCommand(c => c.toggleCode()), disabled: !textTarget },
      ] },
      { label: t('editor.menu.alignment'), items: [
        { label: t('common.left'), shortcut: SHORTCUTS.alignLeft, action: textCommand(c => c.setTextAlign('left')), disabled: !textTarget },
        { label: t('common.center'), shortcut: SHORTCUTS.alignCenter, action: textCommand(c => c.setTextAlign('center')), disabled: !textTarget },
        { label: t('common.right'), shortcut: SHORTCUTS.alignRight, action: textCommand(c => c.setTextAlign('right')), disabled: !textTarget },
      ] },
      { label: t('editor.menu.lists'), items: [
        { label: t('editor.menu.bulletedList'), shortcut: SHORTCUTS.bulletList, action: textCommand(c => c.toggleBulletList()), disabled: !textTarget },
        { label: t('editor.menu.numberedList'), shortcut: SHORTCUTS.orderedList, action: textCommand(c => c.toggleOrderedList()), disabled: !textTarget },
      ] },
      { label: t('editor.menu.clearFormatting'), action: textCommand(c => c.clearNodes().unsetAllMarks()), disabled: !textTarget },
      '-',
      { label: t('editor.menu.arrangeMenu'), items: [
        ['front', 'bringToFront'], ['forward', 'bringForward'], ['backward', 'sendBackward'], ['back', 'sendToBack'],
      ].map(([name, key]) => ({ label: t(`editor.menu.arrange.${key}`), action: () => askCanvas(name, singleEl?.id), disabled: !singleEl })) },
      { label: t('editor.menu.alignAndDistribute'), items: ALIGN_COMMANDS.map(([type, label]) => ({ label, action: () => alignElements(type), disabled: selectedEls.length < 2 })) },
      { label: t('editor.menu.group'), shortcut: SHORTCUTS.group, action: () => elementCommand('group'), disabled: selectedEls.length < 2 },
      { label: t('editor.menu.ungroup'), shortcut: SHORTCUTS.ungroup, action: () => elementCommand('ungroup'), disabled: !toolbarSelection.canUngroup },
      '-',
      anySelected && selectedEls.every(el => el.locked)
        ? { label: t('editor.menu.unlock'), action: () => elementCommand('unlock') }
        : { label: t('editor.menu.lock'), title: t('editor.menu.lockTitle'), action: () => elementCommand('lock'), disabled: !anySelected },
    ] },
    { key: 'slide', label: t('editor.menu.slide'), items: [
      { label: t('editor.menu.newSlide'), shortcut: SHORTCUTS.newSlide, action: () => addSlideAfter() },
      { label: t('editor.menu.newSlideFromA'), action: () => { if (lockedInTranslation()) return; setPendingAddColumn(null); setShowTemplateModal(true) } },
      { label: t('editor.menu.duplicateSlide'), action: () => duplicateSlide(currentSlideIndex), disabled: isViewingReferences },
      { label: t('editor.menu.deleteSlide'), action: () => deleteSlide(currentSlideIndex), disabled: isViewingReferences || presentation.slides.length <= 1 },
      '-',
      { label: t('editor.menu.changeLayout'), title: t('editor.menu.changeLayoutTitle'), disabled: isViewingReferences, items: Object.entries(SLIDE_TEMPLATES).map(([key, layout]) => ({ label: layout.label, radio: true, checked: currentSlide?.layout === key, action: () => changeSlideLayout(currentSlideIndex, key) })) },
      { label: t('editor.menu.background'), action: () => openBackground(), disabled: isViewingReferences },
      { label: t('editor.menu.transition'), title: t('editor.menu.transitionTitle'), action: () => { setShowThemes(false); setInspectorTab('animate') } },
      { label: t('editor.menu.theme'), title: t('editor.menu.themeTitle'), action: () => { setThemeTab('colors'); setShowThemes(true) } },
      { label: t('editor.menu.textStyles'), title: t('editor.menu.textStylesTitle'), action: () => { setThemeTab('text'); setShowThemes(true) } },
      { label: t('editor.menu.footerAndPageNumbers'), action: () => setShowDefaultSettings(true) },
      '-',
      { label: t('editor.menu.newVerticalSection'), title: t('editor.menu.newVerticalSectionTitle'), action: addColumn },
    ] },
    { key: 'tools', label: t('editor.menu.tools'), items: [
      { label: (presentation.bibliography || []).length ? t('editor.menu.citationsCount', { count: presentation.bibliography.length }) : t('editor.menu.citations'), action: () => setShowBibliographyModal(true) },
      { label: t('editor.menu.datasets'), action: () => setShowDatasetPanel(true) },
      '-',
      !isTemplate && { label: t('editor.menu.practiceTalk'), title: t('editor.menu.practiceTalkTitle'), action: startPractice },
      !isTemplate && (presentation.practiceRuns || []).length > 0 && { label: t('editor.menu.practiceRuns'), action: () => setShowPracticeRuns(true) },
      annotationSets.length > 0 && { label: t('editor.menu.annotationSessions'), action: () => setShowSessions(true) },
    ] },
    { key: 'help', label: t('common.help'), items: [
      { label: t('editor.menu.docs'), action: () => { window.location.hash = '#docs' } },
      { label: t('editor.menu.keyboardShortcuts'), shortcut: SHORTCUTS.shortcuts, action: () => setShowShortcuts(true) },
      { label: t('editor.menu.searchTheMenus'), shortcut: SHORTCUTS.searchMenus, action: () => setShowMenuSearch(true) },
      '-',
      { label: t('editor.menu.gettingStartedChecklist'), title: t('editor.menu.gettingStartedChecklistTitle'), action: () => { chooseLeftView('slides'); reopenChecklist() } },
      '-',
      { label: t('editor.menu.reportAProblem'), action: () => openReportProblem() },
    ] },
  ]

  return (
    <div className="editor-page" style={{ position: 'relative' }}>
      {/* Editor Header */}
      <div className="editor-header">
        {guest ? (
          <span
            title={t('editor.header.guestTitle', { hours: guest.idleHours, path: [t('editor.menu.file'), t('editor.menu.export'), t('editor.menu.offlineHtml')].join(' › ') })}
            style={{ fontSize: 11, padding: '2px 8px', borderRadius: 4, fontWeight: 600, flexShrink: 0, marginRight: 4, background: 'rgba(245,158,11,0.15)', color: '#f59e0b', cursor: 'help' }}
          >
            {t('editor.header.guest')}
          </span>
        ) : (
          <button className="back-btn btn-ghost" onClick={onGoHome}>
            <ChevronLeft size={16} />
            {t('common.back')}
          </button>
        )}
        {isTemplate && (
          <span style={{ fontSize: 11, background: '#f59e0b', color: '#000', padding: '2px 8px', borderRadius: 4, fontWeight: 600, flexShrink: 0, marginRight: 4 }}>{t('editor.header.template')}</span>
        )}
        <input
          className="title-input"
          value={presentation.title || ''}
          onChange={e => setPresentation(prev => ({ ...prev, title: e.target.value }))}
          placeholder={isTemplate ? t('editor.header.untitledTemplate') : t('editor.header.untitledPresentation')}
          aria-label={t('common.title')}
        />
        <MenuBar menus={menus} />
        <div className="header-controls">
          {access?.role === 'viewer' && (
            <span className="save-indicator" style={{ color: '#f59e0b' }} title={t('editor.save.viewOnlyTitle')}>{t('editor.save.viewOnly')}</span>
          )}
          {access?.role !== 'viewer' && access?.locked && (
            <span className="save-indicator" style={{ color: '#f59e0b' }} title={access.lockedMessage || t('editor.save.readOnlyTitle')}>{t('editor.save.readOnly')}</span>
          )}
          {access?.role !== 'viewer' && !access?.locked && live?.synced && (live.status !== 'connected'
            ? <span className="save-indicator" style={{ color: '#f59e0b' }} title={t('editor.save.reconnectingTitle')}>{t('editor.save.reconnecting')}</span>
            : <span className="save-indicator" style={live.unsent ? undefined : { color: 'var(--success)' }} title={t('editor.save.liveTitle')}>{live.unsent ? t('editor.save.savingLive') : t('editor.save.saved')}</span>)}
          {saveStatus === 'saving' && <span className="save-indicator">{t('editor.save.saving')}</span>}
          {saveStatus === 'saved' && <span className="save-indicator" style={{ color: 'var(--success)' }}>{t('editor.save.saved')}</span>}
          {!live && !saveStatus && lastSavedAt && (
            <span className="save-indicator" style={{ fontSize: 10, color: 'var(--text-muted)' }} title={lastSavedAt.toLocaleString(locale)}>
              {lastSavedAt.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}

          {othersHere.length > 0 && (
            <div className="presence-avatars" role="group" aria-label={t('editor.presence.alsoEditing')} style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              {othersHere.slice(0, 4).map((p, i) => {
                const index = presentation.slides.findIndex(s => s.id === p.slide)
                const where = `${p.name}${p.ai ? t('editor.presence.ai') : ''}${index >= 0 ? t('editor.presence.onSlide', { n: index + 1 }) : ''}${p.editing ? t('editor.presence.editing') : ''}`
                return (
                  <button key={p.userId} title={where} aria-label={where}
                    onClick={() => { if (index >= 0) setCurrentSlideIndex(index) }}
                    style={{ marginLeft: i ? -6 : 0, width: 26, height: 26, borderRadius: '50%', border: `2px solid ${p.color}`, padding: 0, background: '#3a3a52', color: '#fff', fontSize: 11, fontWeight: 600, cursor: 'pointer', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {p.ai ? <Bot size={14} aria-hidden /> : p.avatarUrl ? <img src={p.avatarUrl} alt="" width={22} height={22} style={{ borderRadius: '50%' }} /> : (p.name || '?')[0].toUpperCase()}
                  </button>
                )
              })}
              {othersHere.length > 4 && (
                <span style={{ marginLeft: 4, fontSize: 11, color: 'var(--text-muted)' }} title={othersHere.slice(4).map(p => p.name).join(', ')}>+{othersHere.length - 4}</span>
              )}
            </div>
          )}


          {liveSession && (
            <div className="live-bar">
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444', animation: 'pulse 1.5s infinite', flexShrink: 0 }} />
              <span className="live-wide" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{t('editor.live.badge')}</span>
              <button title={t('editor.live.copyLinkTitle', { url: `${window.location.origin}${liveSession.url}` })}
                onClick={() => navigator.clipboard?.writeText(`${window.location.origin}${liveSession.url}`).then(() => setLiveLinkCopied(true)).catch(() => {})}>
                {liveLinkCopied ? t('common.copied') : <Trans k="editor.live.copyLink" components={{ wide: <span className="live-wide" /> }} />}
              </button>
              <span className="live-viewers" style={{ color: 'var(--text-muted)' }}>{t('editor.live.viewers', { count: liveViewers })}</span>
              {liveSession.reviewToken && (hasPolls(presentation, 'words') || hasPolls(presentation, 'qa')) && (
                <button onClick={() => setShowReviewWords(true)} title={t('editor.live.reviewTitle')}>{t('editor.live.review')}</button>
              )}
              <button className="live-stop" onClick={async () => { await api.stopLiveSession(presentationId, liveSession.sessionId).catch(() => {}); setLiveSession(null); setLiveViewers(0) }}>
                {t('editor.live.stop')}
              </button>
            </div>
          )}

          <EditLanguageSwitch deck={sourceDeck} value={activeEditLang} onChange={chooseEditLang} onReview={openTranslationReview} />
          <button type="button" className="btn btn-secondary" aria-label={t('editor.header.deckSettings')}
            title={t('editor.header.deckSettingsTitle')}
            onClick={() => setShowDefaultSettings(true)}>
            <Settings size={14} />
            <span className="header-btn-label">{t('common.settings')}</span>
          </button>
          <HeaderMenu label={t('editor.header.plugins')} icon={<Puzzle size={14} />} title={t('editor.header.pluginsTitle')} items={pluginItems} />
          {!guest && !isEditor && <HeaderMenu label={t('editor.header.sync')} icon={<CloudUpload size={14} />} title={t('editor.header.syncTitle')} items={syncItems} />}
          <button type="button" className="btn btn-secondary" aria-label={t('editor.header.history')}
            title={t('editor.header.historyTitle')}
            onClick={openHistory}>
            <History size={14} />
            <span className="header-btn-label">{t('editor.header.history')}</span>
          </button>
          <HeaderMenu label={t('editor.header.share')} icon={<Share2 size={14} />} title={t('editor.header.shareTitle')} items={shareItems} />

          <div style={{ position: 'relative' }}>
            <div style={{ display: 'flex' }}>
              <button
                className="btn btn-primary"
                onClick={() => presentAnnotated()}
                title={t('editor.present.present')}
                style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }}
              >
                <Play size={14} />
                {t('editor.present.present')}
              </button>
              <button
                className="btn btn-primary"
                onClick={() => setShowPresentDropdown(v => !v)}
                title={t('editor.present.options')}
                style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, borderLeft: '1px solid rgba(255,255,255,0.2)', padding: '6px 5px' }}
              >
                <ChevronDown size={12} />
              </button>
            </div>
            {showPresentDropdown && (
              <>
                <div style={{ position: 'fixed', inset: 0, zIndex: 999 }} onClick={() => setShowPresentDropdown(false)} />
                <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: 4, background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 6, boxShadow: '0 8px 24px rgba(0,0,0,0.4)', zIndex: 1000, minWidth: 170, overflow: 'hidden' }}>
                  <button
                    style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 12px', background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: 13, cursor: 'pointer', textAlign: 'left' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    onClick={() => { setShowPresentDropdown(false); presentAnnotated() }}
                  >
                    <Play size={14} />
                    {t('editor.present.present')}
                  </button>
                  <button
                    style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 12px', background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: 13, cursor: 'pointer', textAlign: 'left' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    onClick={() => { setShowPresentDropdown(false); tickStep('present'); presenterInWindow(presentation, { locale, sourceDeck: activeEditLang ? sourceDeck : undefined }) }}
                  >
                    <Monitor size={14} />
                    {t('editor.present.presenterMode')}
                  </button>
                  {!isTemplate && (
                    <button
                      style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 12px', background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: 13, cursor: 'pointer', textAlign: 'left' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                      onClick={() => { setShowPresentDropdown(false); startPractice() }}
                      title={t('editor.menu.practiceTalkTitle')}
                    >
                      <Timer size={14} />
                      {t('editor.present.practiceTalk')}
                    </button>
                  )}
                  {!isTemplate && (presentation.practiceRuns || []).length > 0 && (
                    <button
                      style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '7px 12px', background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: 13, cursor: 'pointer', textAlign: 'left' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                      onClick={() => { setShowPresentDropdown(false); setShowPracticeRuns(true) }}
                      title={t('editor.present.practiceRunsTitle')}
                    >
                      <ListChecks size={14} />
                      {t('editor.menu.practiceRuns')}
                    </button>
                  )}
                  {!isTemplate && recentAnnotationSets(presentation).length > 0 && (
                    <>
                      <div style={{ height: 1, background: 'var(--border)', margin: '2px 0' }} />
                      <div style={{ padding: '6px 12px 2px', fontSize: 11, color: 'var(--text-muted)' }}>{t('editor.present.continueAnnotating')}</div>
                      {recentAnnotationSets(presentation).map(set => (
                        <button key={set.id}
                          style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '7px 12px', background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: 13, cursor: 'pointer', textAlign: 'left' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'none'}
                          onClick={() => { setShowPresentDropdown(false); presentAnnotated(set) }}
                          title={t('editor.present.continueSessionTitle')}
                        >
                          <Pencil size={14} />
                          <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{set.name}</span>
                          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t('editor.present.pages', { count: inkedSlideCount(set) })}</span>
                        </button>
                      ))}
                      <button
                        style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '7px 12px', background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: 13, cursor: 'pointer', textAlign: 'left' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'none'}
                        onClick={() => { setShowPresentDropdown(false); setShowSessions(true) }}
                        title={t('editor.present.allSessionsTitle')}
                      >
                        <List size={14} />
                        {t('editor.present.allSessions')}
                      </button>
                    </>
                  )}
                  {isCloud && !guest && !isEditor && (
                    <>
                      <div style={{ height: 1, background: 'var(--border)', margin: '2px 0' }} />
                      <button
                        style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 12px', background: 'none', border: 'none', color: liveSession ? 'var(--danger)' : '#ef4444', fontSize: 13, cursor: 'pointer', textAlign: 'left' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'none'}
                        onClick={async () => {
                          setShowPresentDropdown(false)
                          if (liveSession) {
                            await api.stopLiveSession(presentationId, liveSession.sessionId).catch(() => {})
                            setLiveSession(null)
                            setLiveViewers(0)
                            return
                          }
                          try {
                            const { sessionId, url, reviewToken } = await api.startLiveSession(presentationId)
                            setLiveSession({ sessionId, url, reviewToken })
                            setLiveLinkCopied(false)
                            setLiveViewers(0)
                            livePresentInWindow(presentation, sessionId, (count) => setLiveViewers(count), { qr: joinQr(`${window.location.origin}/j/${sessionId}`), locale })
                          } catch (e) {
                            alert(t('editor.live.startFailed', { error: e.message }))
                          }
                        }}
                      >
                        <span style={{ width: 14, height: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: liveSession ? '#ef4444' : '#ef4444', display: 'block', animation: liveSession ? 'none' : 'none' }} />
                        </span>
                        {liveSession ? t('editor.live.stopSession') : t('editor.live.livePresent')}
                      </button>
                      {liveSession && (
                        <div style={{ padding: '2px 12px 8px', fontSize: 11.5, color: 'var(--text-muted)', userSelect: 'text' }}>
                          <Trans k="editor.live.phonesAnswer" vars={{ address: `${window.location.host}/j/`, code: liveSession.sessionId }} components={{ code: <strong style={{ letterSpacing: '0.08em', textTransform: 'uppercase' }} /> }} />
                        </div>
                      )}
                      {!isTemplate && (
                        <button
                          style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '7px 12px', background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: 13, cursor: 'pointer', textAlign: 'left' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'none'}
                          onClick={() => { setShowPresentDropdown(false); setShowPollResults(true) }}
                          title={t('editor.present.pollResultsTitle')}
                        >
                          <Vote size={14} />
                          {t('editor.present.pollResults')}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Deck settings */}
      {showDefaultSettings && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)' }}
          onClick={e => { if (e.target === e.currentTarget) setShowDefaultSettings(false) }}>
          <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 12, padding: 24, width: 520, maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>{t('editor.settings.deckSettings')}</h2>
              <button onClick={() => setShowDefaultSettings(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 18, lineHeight: 1, padding: '2px 6px' }}>&times;</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 20px' }}>
              {/* The editor's own look, kept in this browser: not the presentation's */}
              {onThemeChange && (
                <div style={{ gridColumn: '1 / -1', borderBottom: '1px solid var(--border)', paddingBottom: 16 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>{t('editor.settings.editorTheme')}</div>
                  <select className="prop-input" value={theme} aria-label={t('editor.settings.editorTheme')}
                    onChange={e => onThemeChange(e.target.value)}
                    style={{ width: '100%', padding: '6px 8px' }}>
                    <option value="light">{t('editor.settings.light')}</option>
                    <option value="dark">{t('editor.settings.dark')}</option>
                  </select>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{t('editor.settings.editorThemeHint')}</div>
                </div>
              )}

              {/* Font */}
              <div style={{ gridColumn: '1 / -1' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>{t('common.font')}</div>
                <select className="prop-input" value={presentation.globalFont || ''}
                  onChange={e => setPresentation(prev => ({ ...prev, globalFont: e.target.value || null }))}
                  style={{ width: '100%', padding: '6px 8px' }}>
                  <option value="">{t('editor.settings.defaultFont', { font: deckFontName(deckTextFont('', presentation.theme)) })}</option>
                  <DeckFontOptions />
                </select>
              </div>

              {/* Theme */}
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>{t('editor.settings.theme')}</div>
                <button type="button" className="btn btn-secondary" onClick={() => { setShowDefaultSettings(false); setShowThemes(true) }}
                  style={{ width: '100%', justifyContent: 'space-between', padding: '6px 8px' }} aria-label={t('editor.settings.themeChangeAria', { theme: themeOf(presentation.theme).label })}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span aria-hidden="true" style={{ width: 14, height: 14, borderRadius: 3, border: '1px solid var(--border)', background: themeOf(presentation.theme).background }} />
                    {themeOf(presentation.theme).label}
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t('editor.settings.change')}</span>
                </button>
              </div>

              {/* Transition */}
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>{t('editor.settings.transition')}</div>
                <select className="prop-input" value={presentation.transition || 'slide'}
                  onChange={e => setPresentation(prev => ({ ...prev, transition: e.target.value }))}
                  style={{ width: '100%', padding: '6px 8px' }}>
                  {TRANSITIONS.map(tr => <option key={tr} value={tr}>{t(`editor.settings.transitions.${tr.replace(/-(\w)/g, (m, c) => c.toUpperCase())}`)}</option>)}
                </select>
              </div>

              {/* Resolution */}
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>{t('editor.settings.resolution')}</div>
                <select className="prop-input"
                  value={(() => {
                    const w = presentation.slideWidth || 960, h = presentation.slideHeight || 540
                    if (w === 960 && h === 540) return '960x540'
                    if (w === 1280 && h === 720) return '1280x720'
                    if (w === 960 && h === 600) return '960x600'
                    if (w === 960 && h === 720) return '960x720'
                    if (w === 540 && h === 960) return '540x960'
                    return 'custom'
                  })()}
                  onChange={e => {
                    const presets = { '960x540': [960,540], '1280x720': [1280,720], '960x600': [960,600], '960x720': [960,720], '540x960': [540,960] }
                    if (presets[e.target.value]) {
                      const [w, h] = presets[e.target.value]
                      setPresentation(prev => ({ ...prev, slideWidth: w, slideHeight: h }))
                    }
                  }}
                  style={{ width: '100%', padding: '6px 8px' }}>
                  <option value="960x540">16:9 (960 x 540)</option>
                  <option value="1280x720">16:9 HD (1280 x 720)</option>
                  <option value="960x600">16:10 (960 x 600)</option>
                  <option value="960x720">4:3 (960 x 720)</option>
                  <option value="540x960">9:16 (540 x 960)</option>
                  <option value="custom">{t('common.custom')}</option>
                </select>
                {!([ [960,540],[1280,720],[960,600],[960,720],[540,960] ].some(([w,h]) => (presentation.slideWidth||960)===w && (presentation.slideHeight||540)===h)) && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6 }}>
                    <input type="number" className="prop-input" style={{ flex: 1, padding: '4px 6px' }}
                      value={presentation.slideWidth || 960}
                      onChange={e => setPresentation(prev => ({ ...prev, slideWidth: Number(e.target.value) || 960 }))}
                      min={200} max={3840} />
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>&times;</span>
                    <input type="number" className="prop-input" style={{ flex: 1, padding: '4px 6px' }}
                      value={presentation.slideHeight || 540}
                      onChange={e => setPresentation(prev => ({ ...prev, slideHeight: Number(e.target.value) || 540 }))}
                      min={200} max={3840} />
                  </div>
                )}
              </div>

              {/* The language the slides are written in */}
              <DeckLanguageSelect value={sourceDeck.lang}
                onChange={lang => {
                  const change = contentLanguageChange(sourceDeck, lang, t, locale)
                  if (change.refused) alert(change.refused)
                  else setSourceDeck(change.update)
                }} />
              {/* The languages it's translated into */}
              <DeckLanguages deck={sourceDeck} onChange={setSourceDeck}
                limit={access?.translations?.limit ?? null} planName={access?.translations?.plan || ''}
                onReview={lang => { setShowDefaultSettings(false); openTranslationReview(lang) }}
                onSwapped={() => setEditLang(null)} />

              {/* Grid */}
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>{t('editor.settings.grid')}</div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-primary)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={presentation.showPresentGrid || false}
                    onChange={e => setPresentation(prev => ({ ...prev, showPresentGrid: e.target.checked }))}
                    style={{ accentColor: 'var(--accent)' }} />
                  {t('editor.settings.showGridInPresent')}
                </label>
              </div>

              {/* Laser Pointer */}
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>{t('editor.settings.laserPointer')}</div>
                <select className="prop-input" value={presentation.laserPointer || 'off'}
                  onChange={e => setPresentation(prev => ({ ...prev, laserPointer: e.target.value }))}
                  style={{ width: '100%', padding: '6px 8px' }}>
                  <option value="off">{t('common.off')}</option>
                  <option value="dot">{t('editor.settings.laserDot')}</option>
                  <option value="spotlight">{t('editor.settings.spotlight')}</option>
                </select>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{t('editor.settings.pressLDuringPresentation')}</div>
              </div>

              {/* Overview Panel */}
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>{t('editor.settings.slideOverviewPresentMode')}</div>
                <select className="prop-input" value={presentation.overviewLayout || 'linear'}
                  onChange={e => setPresentation(prev => ({ ...prev, overviewLayout: e.target.value }))}
                  style={{ width: '100%', padding: '6px 8px' }}>
                  <option value="linear">{t('editor.settings.linear')}</option>
                  <option value="sections">{t('editor.settings.groupBySection')}</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-primary)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={presentation.sectionNav || false}
                    onChange={e => setPresentation(prev => ({ ...prev, sectionNav: e.target.checked }))}
                    style={{ accentColor: 'var(--accent)' }} />
                  {t('editor.settings.n2dSectionNavigation')}
                </label>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{t('editor.settings.arrowLeftRightBetween')}</div>
              </div>

              {/* Footer */}
              <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <div style={{ fontSize: 13, color: 'var(--text-primary)', marginBottom: 10, fontWeight: 600 }}>{t('editor.settings.footerAndPageNumbers')}</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 20px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-primary)', cursor: 'pointer' }}>
                    <input type="checkbox" checked={presentation.showFooter || false}
                      onChange={e => setPresentation(prev => ({ ...prev, showFooter: e.target.checked }))}
                      style={{ accentColor: 'var(--accent)' }} />
                    {t('editor.settings.showFooter')}
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-primary)', cursor: 'pointer' }}>
                    <input type="checkbox" checked={presentation.showPageNumbers || false}
                      onChange={e => setPresentation(prev => ({ ...prev, showPageNumbers: e.target.checked }))}
                      style={{ accentColor: 'var(--accent)' }} />
                    {t('editor.settings.showPageNumbers')}
                  </label>
                  {presentation.showPageNumbers && (
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{t('editor.settings.pageNumberFormat')}</div>
                      <select className="prop-input" value={presentation.pageNumberFormat || 'c/t'}
                        onChange={e => setPresentation(prev => ({ ...prev, pageNumberFormat: e.target.value }))}
                        style={{ width: '100%', padding: '6px 8px' }}>
                        <option value="c">1</option>
                        <option value="c/t">1 / 10</option>
                      </select>
                    </div>
                  )}
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{t('editor.settings.clockTimer')}</div>
                    <select className="prop-input" value={presentation.footerTimeMode || 'none'}
                      onChange={e => setPresentation(prev => ({ ...prev, footerTimeMode: e.target.value }))}
                      style={{ width: '100%', padding: '6px 8px' }}>
                      <option value="none">{t('editor.settings.noClock')}</option>
                      <option value="clock12">{t('editor.settings.clock12h')}</option>
                      <option value="clock24">{t('editor.settings.clock24h')}</option>
                      <option value="timer-up">{t('editor.settings.timerUp')}</option>
                      <option value="timer-down">{t('editor.settings.timerDown')}</option>
                    </select>
                  </div>
                  {presentation.footerTimeMode === 'timer-down' && (
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{t('editor.settings.countdownMinutes')}</div>
                      <input type="number" className="prop-input"
                        value={presentation.timerDuration ?? 20}
                        onChange={e => setPresentation(prev => ({ ...prev, timerDuration: Math.max(1, Number(e.target.value) || 1) }))}
                        min={1} style={{ width: '100%', padding: '6px 8px' }} />
                    </div>
                  )}
                </div>

                {/* Footer Style */}
                {(presentation.showFooter || presentation.showPageNumbers) && (
                  <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--border)', paddingTop: 12, marginTop: 4 }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600 }}>{t('editor.settings.footerStyle')}</div>
                    <div style={{ display: 'flex', gap: 4, marginBottom: 10 }}>
                      {[['basic', t('editor.settings.footerBasic')], ['sequence', t('editor.settings.footerSequence')]].map(([mode, label]) => (
                        <button key={mode}
                          onClick={() => setPresentation(prev => ({ ...prev, footerMode: mode }))}
                          style={{ flex: 1, padding: '5px 0', fontSize: 12, borderRadius: 4, cursor: 'pointer', border: '1px solid var(--border)', background: (presentation.footerMode || 'basic') === mode ? 'var(--accent)' : 'var(--bg-hover)', color: (presentation.footerMode || 'basic') === mode ? 'white' : 'var(--text-secondary)' }}>
                          {label}
                        </button>
                      ))}
                    </div>

                    {presentation.footerMode === 'sequence' && (
                      <div style={{ marginBottom: 10 }}>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{t('editor.settings.sectionTitles')}</div>
                        {(presentation.sequenceSections || []).map((sec, i) => {
                          const secLabel = typeof sec === 'string' ? sec : (sec?.label || '')
                          const secColor = typeof sec === 'object' && sec?.color ? sec.color : ''
                          const updateSec = patch => {
                            const sections = [...(presentation.sequenceSections || [])]
                            sections[i] = { label: secLabel, color: secColor, ...patch }
                            setPresentation(prev => ({ ...prev, sequenceSections: sections }))
                          }
                          return (
                            <div key={i} style={{ display: 'flex', gap: 4, marginBottom: 3, alignItems: 'center' }}>
                              <input className="prop-input" type="text" value={secLabel}
                                onChange={e => updateSec({ label: e.target.value })}
                                placeholder={t('editor.settings.sectionN', { n: i + 1 })}
                                style={{ flex: 1, fontSize: 12, padding: '4px 6px' }} />
                              <input type="color" title={t('editor.settings.activeColorOverrideTitle')}
                                value={secColor || (presentation.footerColor || '#a8b4c8')}
                                onChange={e => updateSec({ color: e.target.value })}
                                style={{ width: 26, height: 26, padding: 1, background: 'var(--bg-card)', border: secColor ? '2px solid var(--accent)' : '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', flexShrink: 0 }} />
                              <button onClick={() => { const sections = [...(presentation.sequenceSections || [])]; sections.splice(i, 1); setPresentation(prev => ({ ...prev, sequenceSections: sections })) }}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 14, padding: '0 4px', lineHeight: 1 }}>×</button>
                            </div>
                          )
                        })}
                        <button onClick={() => setPresentation(prev => ({ ...prev, sequenceSections: [...(prev.sequenceSections || []), { label: '', color: '' }] }))}
                          style={{ width: '100%', padding: '4px 0', fontSize: 12, background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', color: 'var(--text-secondary)', marginTop: 2 }}>
                          {t('editor.settings.addSection')}
                        </button>
                      </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 60px 36px', gap: 8, alignItems: 'end' }}>
                      <div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{t('common.font')}</div>
                        <select className="prop-input" value={presentation.footerFontFamily || '-apple-system,sans-serif'}
                          onChange={e => setPresentation(prev => ({ ...prev, footerFontFamily: e.target.value }))}
                          style={{ width: '100%', padding: '6px 8px' }}>
                          <optgroup label={t('editor.settings.fontSans')}>
                            <option value="-apple-system,sans-serif">{t('editor.settings.system')}</option>
                            <option value="Inter,sans-serif">Inter</option>
                            <option value="Roboto,sans-serif">Roboto</option>
                            <option value="'Open Sans',sans-serif">Open Sans</option>
                            <option value="'Source Sans Pro',sans-serif">Source Sans Pro</option>
                          </optgroup>
                          <optgroup label={t('editor.settings.fontSerif')}>
                            <option value="'Playfair Display',serif">Playfair Display</option>
                            <option value="Merriweather,serif">Merriweather</option>
                          </optgroup>
                          <optgroup label={t('editor.settings.fontMono')}>
                            <option value="'Fira Code',monospace">Fira Code</option>
                            <option value="'JetBrains Mono',monospace">JetBrains Mono</option>
                          </optgroup>
                        </select>
                      </div>
                      <div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{t('common.size')}</div>
                        <input className="prop-input" type="number" min="8" max="32" step="1"
                          value={presentation.footerFontSize || 14}
                          onChange={e => setPresentation(prev => ({ ...prev, footerFontSize: Math.max(8, Math.min(32, Number(e.target.value) || 14)) }))}
                          style={{ width: '100%', padding: '6px 8px' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{t('common.color')}</div>
                        <input type="color" value={presentation.footerColor || '#a8b4c8'}
                          onChange={e => setPresentation(prev => ({ ...prev, footerColor: e.target.value }))}
                          style={{ width: 32, height: 32, padding: 2, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer' }} />
                      </div>
                    </div>
                    {presentation.footerMode === 'sequence' && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t('editor.settings.inactiveColor')}</div>
                        <input type="color" value={presentation.footerInactiveColor || '#404060'}
                          onChange={e => setPresentation(prev => ({ ...prev, footerInactiveColor: e.target.value }))}
                          style={{ width: 28, height: 28, padding: 2, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer' }} />
                      </div>
                    )}
                  </div>
                )}
              {/* Caption Style */}
              <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <div style={{ fontSize: 13, color: 'var(--text-primary)', marginBottom: 10, fontWeight: 600 }}>{t('editor.settings.citationCaptionStyle')}</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 60px', gap: 8, alignItems: 'end' }}>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{t('common.font')}</div>
                    <select className="prop-input" value={presentation.citationFontFamily || '-apple-system,sans-serif'}
                      onChange={e => setPresentation(prev => ({ ...prev, citationFontFamily: e.target.value }))}
                      style={{ width: '100%', padding: '6px 8px' }}>
                      <optgroup label={t('editor.settings.fontSans')}>
                        <option value="-apple-system,sans-serif">{t('editor.settings.system')}</option>
                        <option value="Inter,sans-serif">Inter</option>
                        <option value="Roboto,sans-serif">Roboto</option>
                        <option value="'Open Sans',sans-serif">Open Sans</option>
                        <option value="'Source Sans Pro',sans-serif">Source Sans Pro</option>
                      </optgroup>
                      <optgroup label={t('editor.settings.fontSerif')}>
                        <option value="'Playfair Display',serif">Playfair Display</option>
                        <option value="Merriweather,serif">Merriweather</option>
                        <option value="'Latin Modern Roman',serif">Latin Modern Roman</option>
                      </optgroup>
                      <optgroup label={t('editor.settings.fontMono')}>
                        <option value="'Fira Code',monospace">Fira Code</option>
                        <option value="'JetBrains Mono',monospace">JetBrains Mono</option>
                      </optgroup>
                    </select>
                  </div>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{t('common.size')}</div>
                    <input className="prop-input" type="number" min="6" max="24" step="1"
                      value={presentation.citationFontSize || 10}
                      onChange={e => setPresentation(prev => ({ ...prev, citationFontSize: Math.max(6, Math.min(24, Number(e.target.value) || 10)) }))}
                      style={{ width: '100%', padding: '6px 8px' }} />
                  </div>
                </div>
              </div>

              {/* Bibliography */}
              <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 600 }}>{t('editor.settings.bibliography')}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      {t('editor.settings.referencesCount', { count: (presentation.bibliography || []).length })}
                      {(presentation.bibliography || []).length > 0 && t('editor.settings.autoReferences')}
                    </div>
                  </div>
                  <button onClick={() => { setShowDefaultSettings(false); setShowBibliographyModal(true) }}
                    className="btn btn-secondary" style={{ fontSize: 12, padding: '6px 12px' }}>
                    {t('editor.settings.manageBibliography')}
                  </button>
                </div>
              </div>

              </div>
            </div>
          </div>
        </div>
      )}

      {/* GitHub Modal */}
      {showGithubModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)' }}
          onClick={e => { if (e.target === e.currentTarget) setShowGithubModal(false) }}>
          <div style={{ background: '#1e1e2e', borderRadius: 12, padding: 24, width: 420, maxWidth: '90vw', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 16, color: '#e0e0e0' }}>{t('editor.github.saveToGithub')}</h3>
              <button className="btn btn-ghost" onClick={() => setShowGithubModal(false)} style={{ padding: 4 }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, color: '#a0a0b0', display: 'block', marginBottom: 4 }}>{t('editor.github.repositoryOwner')}</label>
                <input
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 14, boxSizing: 'border-box' }}
                  value={githubConfig.owner}
                  onChange={e => setGithubConfig(prev => ({ ...prev, owner: e.target.value }))}
                  placeholder={t('editor.github.usernameOrOrg')}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, color: '#a0a0b0', display: 'block', marginBottom: 4 }}>{t('editor.github.repositoryName')}</label>
                <input
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 14, boxSizing: 'border-box' }}
                  value={githubConfig.repo}
                  onChange={e => setGithubConfig(prev => ({ ...prev, repo: e.target.value }))}
                  placeholder="my-presentations"
                />
              </div>
              <div>
                <label style={{ fontSize: 12, color: '#a0a0b0', display: 'block', marginBottom: 4 }}>
                  {t('editor.github.token')} {githubConfig.hasToken && <span style={{ color: '#22c55e' }}>{t('editor.github.saved')}</span>}
                </label>
                <input
                  type="password"
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 14, boxSizing: 'border-box' }}
                  value={githubToken}
                  onChange={e => setGithubToken(e.target.value)}
                  placeholder={githubConfig.hasToken ? t('editor.github.tokenKeep') : 'ghp_...'}
                />
                <div style={{ fontSize: 11, color: '#666', marginTop: 4 }}>
                  <Trans k="editor.github.tokenHelp" components={{ b: <strong style={{ color: '#888' }} /> }} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 12, color: '#a0a0b0', display: 'block', marginBottom: 4 }}>{t('editor.github.pagesUrl')} <span style={{ color: '#666' }}>{t('editor.github.optional')}</span></label>
                <input
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 14, boxSizing: 'border-box' }}
                  value={githubConfig.pagesUrl || ''}
                  onChange={e => setGithubConfig(prev => ({ ...prev, pagesUrl: e.target.value }))}
                  placeholder="https://jessicabirky.com/presentations"
                />
              </div>
              <button
                className="btn btn-secondary"
                onClick={handleGithubSaveConfig}
                style={{ alignSelf: 'flex-start' }}
              >
                <Settings size={14} />
                {t('editor.github.saveSettings')}
              </button>

              <hr style={{ border: 'none', borderTop: '1px solid #3a3a4e', margin: '4px 0' }} />

              <div>
                <label style={{ fontSize: 12, color: '#a0a0b0', display: 'block', marginBottom: 4 }}>{t('editor.github.commitMessageOptional')}</label>
                <input
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 14, boxSizing: 'border-box' }}
                  value={githubCommitMsg}
                  onChange={e => setGithubCommitMsg(e.target.value)}
                  placeholder={`${presentation?.title || t('editor.github.untitled')} ${new Date().toLocaleString(locale)}`}
                />
              </div>

              <button
                className="btn btn-primary"
                onClick={handleGithubPush}
                disabled={githubPushing || !githubConfig.hasToken || !githubConfig.owner || !githubConfig.repo}
                style={{ width: '100%', justifyContent: 'center', opacity: (githubPushing || !githubConfig.hasToken || !githubConfig.owner || !githubConfig.repo) ? 0.5 : 1 }}
              >
                <Github size={14} />
                {githubPushing ? t('editor.github.pushing') : t('editor.github.push')}
              </button>

              {githubStatus && (
                <div style={{
                  padding: '8px 12px', borderRadius: 6, fontSize: 13,
                  background: githubStatus.type === 'success' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
                  color: githubStatus.type === 'success' ? '#22c55e' : '#ef4444',
                  display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  {githubStatus.type === 'success' ? <Check size={14} /> : <X size={14} />}
                  <span>{githubStatus.message}</span>
                  {githubStatus.url && (
                    <a href={githubStatus.url} target="_blank" rel="noopener noreferrer"
                      style={{ marginLeft: 'auto', color: 'inherit', textDecoration: 'underline' }}>{t('editor.github.view')}</a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Zenodo Modal */}
      {showZenodoModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)' }}
          onClick={e => { if (e.target === e.currentTarget) setShowZenodoModal(false) }}>
          <div style={{ background: '#1e1e2e', borderRadius: 12, padding: 24, width: 500, maxWidth: '90vw', maxHeight: '90vh', overflow: 'auto', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 16, color: '#e0e0e0' }}>Publish to Zenodo</h3>
              <button className="btn btn-ghost" onClick={() => setShowZenodoModal(false)} style={{ padding: 4 }}>
                <X size={16} />
              </button>
            </div>

            <div style={{
              padding: '8px 12px', borderRadius: 6, fontSize: 13, marginBottom: 12,
              background: zenodoConfig.hasToken ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
              border: `1px solid ${zenodoConfig.hasToken ? 'rgba(34,197,94,0.25)' : 'rgba(239,68,68,0.25)'}`,
              color: zenodoConfig.hasToken ? '#86efac' : '#fca5a5',
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              {zenodoConfig.hasToken ? <Check size={14} /> : <X size={14} />}
              {zenodoConfig.hasToken
                ? <>Connected to {zenodoConfig.sandbox ? 'Sandbox' : 'Zenodo'}</>
                : <>No API token saved — add one below to publish</>
              }
            </div>

            {zenodoPubStatus?.published && (
              <div style={{ padding: '10px 14px', borderRadius: 6, fontSize: 13, background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)', color: '#86efac', marginBottom: 16, lineHeight: 1.6 }}>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>
                  Published{zenodoPubStatus.versionCount > 1 ? ` (${zenodoPubStatus.versionCount} versions)` : ''}
                </div>
                <div>Latest DOI: <code style={{ background: 'rgba(0,0,0,0.3)', padding: '1px 6px', borderRadius: 3, fontSize: 12 }}>{zenodoPubStatus.doi}</code></div>
                <a href={zenodoPubStatus.url} target="_blank" rel="noopener noreferrer" style={{ color: '#86efac', fontSize: 12 }}>View on Zenodo</a>
                {zenodoPubStatus.versions?.length > 1 && (
                  <details style={{ marginTop: 8 }}>
                    <summary style={{ cursor: 'pointer', fontSize: 12, color: '#6ee7b7' }}>Version history</summary>
                    <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {zenodoPubStatus.versions.map((v, i) => (
                        <div key={i} style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ color: '#6ee7b7', fontWeight: i === 0 ? 600 : 400 }}>v{zenodoPubStatus.versions.length - i}</span>
                          <code style={{ background: 'rgba(0,0,0,0.3)', padding: '1px 5px', borderRadius: 3, fontSize: 11 }}>{v.doi}</code>
                          <span style={{ color: '#4ade80', opacity: 0.6 }}>{new Date(v.published_at).toLocaleDateString()}</span>
                          {i === 0 && <span style={{ fontSize: 10, color: '#22c55e', fontWeight: 600 }}>latest</span>}
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, color: '#a0a0b0', display: 'block', marginBottom: 4 }}>
                  API Token {zenodoConfig.hasToken && <span style={{ color: '#22c55e' }}>(saved)</span>}
                </label>
                <input
                  type="password"
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 14, boxSizing: 'border-box' }}
                  value={zenodoToken}
                  onChange={e => setZenodoToken(e.target.value)}
                  placeholder={zenodoConfig.hasToken ? '••••••••  (leave blank to keep)' : 'Paste your Zenodo token'}
                />
                <div style={{ fontSize: 11, color: '#666', marginTop: 4 }}>
                  Generate at zenodo.org &rarr; Settings &rarr; Applications &rarr; Personal access tokens (scope: <code style={{ fontSize: 10 }}>deposit:write</code>)
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#a0a0b0', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={zenodoConfig.sandbox}
                    onChange={e => setZenodoConfig(prev => ({ ...prev, sandbox: e.target.checked }))}
                    style={{ accentColor: '#6366f1' }}
                  />
                  Use Sandbox (sandbox.zenodo.org)
                </label>
              </div>

              <button className="btn btn-secondary" onClick={handleZenodoSaveConfig} style={{ alignSelf: 'flex-start' }}>
                <Settings size={14} />
                Save Settings
              </button>

              <hr style={{ border: 'none', borderTop: '1px solid #3a3a4e', margin: '4px 0' }} />

              <div style={{ fontSize: 12, color: '#a0a0b0', fontWeight: 600, marginBottom: -4 }}>Metadata</div>

              {zenodoMeta.creators.map((c, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    {i === 0 && <label style={{ fontSize: 11, color: '#888', display: 'block', marginBottom: 3 }}>Name *</label>}
                    <input
                      style={{ width: '100%', padding: '7px 10px', borderRadius: 5, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 13, boxSizing: 'border-box' }}
                      value={c.name}
                      onChange={e => { const arr = [...zenodoMeta.creators]; arr[i] = { ...arr[i], name: e.target.value }; setZenodoMeta(m => ({ ...m, creators: arr })) }}
                      placeholder="Last, First"
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    {i === 0 && <label style={{ fontSize: 11, color: '#888', display: 'block', marginBottom: 3 }}>Affiliation</label>}
                    <input
                      style={{ width: '100%', padding: '7px 10px', borderRadius: 5, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 13, boxSizing: 'border-box' }}
                      value={c.affiliation}
                      onChange={e => { const arr = [...zenodoMeta.creators]; arr[i] = { ...arr[i], affiliation: e.target.value }; setZenodoMeta(m => ({ ...m, creators: arr })) }}
                      placeholder="University"
                    />
                  </div>
                  <div style={{ width: 120 }}>
                    {i === 0 && <label style={{ fontSize: 11, color: '#888', display: 'block', marginBottom: 3 }}>ORCID</label>}
                    <input
                      style={{ width: '100%', padding: '7px 10px', borderRadius: 5, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 13, boxSizing: 'border-box' }}
                      value={c.orcid}
                      onChange={e => { const arr = [...zenodoMeta.creators]; arr[i] = { ...arr[i], orcid: e.target.value }; setZenodoMeta(m => ({ ...m, creators: arr })) }}
                      placeholder="0000-0000-..."
                    />
                  </div>
                  {zenodoMeta.creators.length > 1 && (
                    <button onClick={() => setZenodoMeta(m => ({ ...m, creators: m.creators.filter((_, j) => j !== i) }))}
                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '7px 4px', marginTop: i === 0 ? 18 : 0 }}>
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => setZenodoMeta(m => ({ ...m, creators: [...m.creators, { name: '', affiliation: '', orcid: '' }] }))}
                style={{ alignSelf: 'flex-start', background: 'none', border: '1px dashed #3a3a4e', color: '#a0a0b0', borderRadius: 5, padding: '4px 12px', fontSize: 12, cursor: 'pointer' }}
              >
                + Add creator
              </button>

              <div>
                <label style={{ fontSize: 11, color: '#888', display: 'block', marginBottom: 3 }}>Description</label>
                <textarea
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 5, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 13, boxSizing: 'border-box', minHeight: 60, resize: 'vertical', fontFamily: 'inherit' }}
                  value={zenodoMeta.description}
                  onChange={e => setZenodoMeta(m => ({ ...m, description: e.target.value }))}
                  placeholder="Brief description of the presentation..."
                />
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 11, color: '#888', display: 'block', marginBottom: 3 }}>Keywords (comma separated)</label>
                  <input
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 5, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 13, boxSizing: 'border-box' }}
                    value={zenodoMeta.keywords}
                    onChange={e => setZenodoMeta(m => ({ ...m, keywords: e.target.value }))}
                    placeholder="astronomy, stellar evolution, ..."
                  />
                </div>
                <div style={{ width: 160 }}>
                  <label style={{ fontSize: 11, color: '#888', display: 'block', marginBottom: 3 }}>License</label>
                  <select
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 5, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 13, boxSizing: 'border-box' }}
                    value={zenodoMeta.license}
                    onChange={e => setZenodoMeta(m => ({ ...m, license: e.target.value }))}
                  >
                    <option value="cc-by-4.0">CC BY 4.0</option>
                    <option value="cc-by-sa-4.0">CC BY-SA 4.0</option>
                    <option value="cc-by-nc-4.0">CC BY-NC 4.0</option>
                    <option value="cc0-1.0">CC0 (Public Domain)</option>
                    <option value="MIT">MIT</option>
                    <option value="Apache-2.0">Apache 2.0</option>
                  </select>
                </div>
              </div>

              <button
                className="btn btn-primary"
                onClick={handleZenodoPublish}
                disabled={zenodoPublishing || !zenodoConfig.hasToken || !zenodoMeta.creators.some(c => c.name.trim())}
                style={{ width: '100%', justifyContent: 'center', opacity: (zenodoPublishing || !zenodoConfig.hasToken) ? 0.5 : 1 }}
              >
                {zenodoPublishing ? 'Publishing...' : zenodoPubStatus?.published ? 'Publish New Version' : 'Publish to Zenodo'}
              </button>

              {zenodoPublishing && (
                <div style={{ fontSize: 12, color: '#a0a0b0', textAlign: 'center' }}>
                  Uploading files and minting DOI... this may take a moment.
                </div>
              )}

              {zenodoStatus && (
                <div style={{
                  padding: '10px 14px', borderRadius: 6, fontSize: 13,
                  background: zenodoStatus.type === 'success' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
                  color: zenodoStatus.type === 'success' ? '#22c55e' : '#ef4444',
                  lineHeight: 1.6,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {zenodoStatus.type === 'success' ? <Check size={14} /> : <X size={14} />}
                    <span>{zenodoStatus.message}</span>
                  </div>
                  {zenodoStatus.doi && (
                    <div style={{ marginTop: 6, fontSize: 12 }}>
                      Copy this DOI for citations: <code style={{ background: 'rgba(0,0,0,0.3)', padding: '2px 6px', borderRadius: 3 }}>{zenodoStatus.doi}</code>
                    </div>
                  )}
                  {zenodoStatus.url && (
                    <a href={zenodoStatus.url} target="_blank" rel="noopener noreferrer"
                      style={{ display: 'inline-block', marginTop: 4, color: 'inherit', textDecoration: 'underline', fontSize: 12 }}>View on Zenodo</a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Version History Modal */}
      {showHistoryModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)' }}
          onClick={e => { if (e.target === e.currentTarget) setShowHistoryModal(false) }}>
          <div style={{ background: '#1e1e2e', borderRadius: 12, padding: 24, width: 480, maxWidth: '90vw', maxHeight: '70vh', boxShadow: '0 8px 32px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 16, color: '#e0e0e0' }}>{t('editor.history.versionHistory')}</h3>
              <button className="btn btn-ghost" onClick={() => setShowHistoryModal(false)} style={{ padding: 4 }}><X size={16} /></button>
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <input
                style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 13, boxSizing: 'border-box' }}
                value={snapshotName}
                onChange={e => setSnapshotName(e.target.value)}
                placeholder={t('editor.history.snapshotNameOptional')}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    api.saveSnapshot(presentationId, snapshotName || undefined).then(async () => {
                      setSnapshotName('')
                      setSnapshots(await api.getSnapshots(presentationId))
                    }, err => alert(err.message))
                  }
                }}
              />
              <button
                className="btn btn-primary"
                onClick={async () => {
                  try {
                    await api.saveSnapshot(presentationId, snapshotName || undefined)
                  } catch (err) {
                    alert(err.message) // as when it has as many versions as it may keep
                    return
                  }
                  setSnapshotName('')
                  setSnapshots(await api.getSnapshots(presentationId))
                }}
              >
                {t('common.save')}
              </button>
            </div>
            <p style={{ margin: '-8px 0 12px', fontSize: 11, color: '#888' }}>{t('editor.history.checkpointsHint')}</p>

            <div style={{ flex: 1, overflow: 'auto' }}>
              {snapshots.length === 0 ? (
                <p style={{ color: '#666', fontSize: 13, textAlign: 'center', padding: 20 }}>{t('editor.history.noSnapshotsYet')}</p>
              ) : (
                snapshots.map(snap => (
                  <div key={snap.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderBottom: '1px solid #2a2a3e' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, color: snap.kind ? '#a0a0b0' : '#e0e0e0', fontWeight: snap.kind ? 400 : 500 }}>{versionName(snap)}</div>
                      <div style={{ fontSize: 11, color: '#888' }}>
                        {new Date(snap.createdAt).toLocaleString(locale)} &middot; {t('editor.history.slides', { count: snap.slideCount })}
                      </div>
                    </div>
                    <button
                      className="btn btn-secondary"
                      style={{ fontSize: 11, padding: '3px 10px' }}
                      onClick={async () => {
                        const data = await api.getSnapshotData(presentationId, snap.id)
                        setDiffOldData(data)
                        setDiffOldLabel(snap.kind ? `${versionName(snap)}, ${new Date(snap.createdAt).toLocaleString(locale)}` : snap.name || new Date(snap.createdAt).toLocaleString(locale))
                        setShowDiffViewer(true)
                      }}
                    >
                      {t('editor.history.compare')}
                    </button>
                    <button
                      className="btn btn-secondary"
                      style={{ fontSize: 11, padding: '3px 10px' }}
                      onClick={async () => {
                        if (!confirm(t('editor.history.confirmRestore'))) return
                        const restored = await api.restoreSnapshot(presentationId, snap.id)
                        setPresentation({ ...restored, slides: (restored.slides || []).map(s => s) })
                        setShowHistoryModal(false)
                      }}
                    >
                      {t('editor.history.restore')}
                    </button>
                    {/* Only the owner can delete a version */}
                    {!isEditor && (
                      <button
                        className="btn-icon"
                        style={{ color: 'var(--danger)' }}
                        title={t('editor.history.deleteSnapshotTitle')}
                        onClick={async () => {
                          await api.deleteSnapshot(presentationId, snap.id)
                          setSnapshots(await api.getSnapshots(presentationId))
                        }}
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {showGitHistory && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)' }}
          onClick={e => { if (e.target === e.currentTarget) setShowGitHistory(false) }}>
          <div style={{ background: '#1e1e2e', borderRadius: 12, padding: 24, width: 520, maxWidth: '90vw', maxHeight: '70vh', boxShadow: '0 8px 32px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 16, color: '#e0e0e0' }}>
                <Github size={16} style={{ marginRight: 8, verticalAlign: -2 }} />
                {t('editor.history.gitHistory')}
              </h3>
              <button className="btn btn-ghost" onClick={() => setShowGitHistory(false)} style={{ padding: 4 }}><X size={16} /></button>
            </div>

            <div style={{ flex: 1, overflow: 'auto' }}>
              {gitLoading ? (
                <p style={{ color: '#888', fontSize: 13, textAlign: 'center', padding: 20 }}>{t('editor.history.loadingCommits')}</p>
              ) : gitCommits.length === 0 ? (
                <p style={{ color: '#666', fontSize: 13, textAlign: 'center', padding: 20 }}>{t('editor.history.noCommitsFoundPush')}</p>
              ) : (
                gitCommits.map((commit, i) => (
                  <div key={commit.sha} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '10px 10px', borderBottom: '1px solid #2a2a3e' }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: i === 0 ? 'var(--accent)' : '#555', marginTop: 6, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, color: '#e0e0e0', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {commit.message.split('\n')[0]}
                      </div>
                      <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>
                        {new Date(commit.date).toLocaleString(locale)} &middot; {commit.author} &middot; <code style={{ fontSize: 10, color: '#666' }}>{commit.sha.slice(0, 7)}</code>
                      </div>
                    </div>
                    <button
                      className="btn btn-secondary"
                      style={{ fontSize: 11, padding: '3px 10px', flexShrink: 0 }}
                      onClick={async () => {
                        const data = await api.getGitVersion(presentationId, commit.sha)
                        setDiffOldData(data)
                        setDiffOldLabel(`${commit.message.split('\n')[0]} (${commit.sha.slice(0, 7)})`)
                        setShowDiffViewer(true)
                      }}
                    >
                      {t('editor.history.compare')}
                    </button>
                    <button
                      className="btn btn-secondary"
                      style={{ fontSize: 11, padding: '3px 10px', flexShrink: 0 }}
                      disabled={gitRestoring === commit.sha}
                      onClick={async () => {
                        if (!confirm(t('editor.history.confirmRestoreCommit', { sha: commit.sha.slice(0, 7) }))) return
                        setGitRestoring(commit.sha)
                        try {
                          // Versions on GitHub have no present-mode ink or practice runs; the presentation keeps its own
                          const { annotationSets, practiceRuns, ...data } = await api.getGitVersion(presentationId, commit.sha)
                          await api.updatePresentation(presentationId, data)
                          setPresentation(cur => ({ ...data, slides: (data.slides || []).map(s => s), ...(cur?.annotationSets && { annotationSets: cur.annotationSets }), ...(cur?.practiceRuns && { practiceRuns: cur.practiceRuns }) }))
                          setShowGitHistory(false)
                        } catch (e) { alert(t('editor.history.restoreFailed', { error: e.message })) }
                        setGitRestoring(null)
                      }}
                    >
                      {gitRestoring === commit.sha ? '...' : t('editor.history.restore')}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {reviewLang && deckLanguages(sourceDeck).includes(reviewLang) && (
        <TranslationReview deck={sourceDeck} deckId={presentationId} lang={reviewLang} onChange={setSourceDeck} services={translationServices}
          onJump={(slideId, elementId) => jumpToTranslation(reviewLang, slideId, elementId)}
          onClose={() => setReviewLang(null)} />
      )}

      {showDiffViewer && diffOldData && (
        <DiffViewer
          oldPresentation={diffOldData}
          newPresentation={sourceDeck}
          oldLabel={diffOldLabel}
          newLabel={t('editor.history.current')}
          onClose={() => { setShowDiffViewer(false); setDiffOldData(null) }}
        />
      )}

      {/* Font Manager Modal */}
      {showFontManager && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)' }}
          onClick={e => { if (e.target === e.currentTarget) setShowFontManager(false) }}>
          <div style={{ background: '#1e1e2e', borderRadius: 12, padding: 24, width: 480, maxWidth: '90vw', maxHeight: '80vh', boxShadow: '0 8px 32px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 16, color: '#e0e0e0' }}>{t('editor.fonts.manageFonts')}</h3>
              <button className="btn btn-ghost" onClick={() => setShowFontManager(false)} style={{ padding: 4 }}><X size={16} /></button>
            </div>

            {/* Upload font */}
            <div style={{ marginBottom: 16, padding: '12px 14px', background: '#2a2a3e', borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: '#a0a0b0', fontWeight: 600, marginBottom: 8 }}>{t('editor.fonts.uploadAFontFile')}</div>
              <input
                type="file"
                accept=".ttf,.otf,.woff,.woff2"
                disabled={fontUploading}
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  setFontUploading(true)
                  try {
                    const result = await api.uploadFont(file)
                    setCustomFonts(prev => [...prev, result])
                    const style = document.createElement('style')
                    style.textContent = `@font-face { font-family: '${result.familyName}'; src: url('${result.url}'); }`
                    document.head.appendChild(style)
                  } catch (err) { alert(t('editor.fonts.uploadFailed', { error: err.message })) }
                  setFontUploading(false)
                  e.target.value = ''
                }}
                style={{ fontSize: 12, color: '#c0c0d0' }}
              />
              <div style={{ fontSize: 11, color: '#666', marginTop: 4 }}>TTF, OTF, WOFF, or WOFF2</div>
            </div>

            {/* Add Google Font */}
            <div style={{ marginBottom: 16, padding: '12px 14px', background: '#2a2a3e', borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: '#a0a0b0', fontWeight: 600, marginBottom: 8 }}>{t('editor.fonts.addFromGoogleFonts')}</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  style={{ flex: 1, padding: '7px 10px', borderRadius: 5, border: '1px solid #3a3a4e', background: '#1e1e2e', color: '#e0e0e0', fontSize: 13, boxSizing: 'border-box' }}
                  value={fontGoogleName}
                  onChange={e => setFontGoogleName(e.target.value)}
                  placeholder={t('editor.fonts.fontNameEG')}
                  onKeyDown={async e => {
                    if (e.key !== 'Enter' || !fontGoogleName.trim()) return
                    try {
                      const result = await api.addGoogleFont(fontGoogleName.trim())
                      setCustomFonts(prev => [...prev, result])
                      const link = document.createElement('link')
                      link.rel = 'stylesheet'
                      link.href = result.url
                      document.head.appendChild(link)
                      setFontGoogleName('')
                    } catch (err) { alert(t('editor.fonts.failed', { error: err.message })) }
                  }}
                />
                <button
                  className="btn btn-primary"
                  style={{ fontSize: 12, padding: '6px 14px' }}
                  onClick={async () => {
                    if (!fontGoogleName.trim()) return
                    try {
                      const result = await api.addGoogleFont(fontGoogleName.trim())
                      setCustomFonts(prev => [...prev, result])
                      const link = document.createElement('link')
                      link.rel = 'stylesheet'
                      link.href = result.url
                      document.head.appendChild(link)
                      setFontGoogleName('')
                    } catch (err) { alert(t('editor.fonts.failed', { error: err.message })) }
                  }}
                >
                  {t('common.add')}
                </button>
              </div>
              <div style={{ fontSize: 11, color: '#666', marginTop: 4 }}>
                <Trans k="editor.fonts.browseGoogle" components={{ link: <a href="https://fonts.google.com" target="_blank" rel="noopener noreferrer" style={{ color: '#818cf8' }} /> }} />
              </div>
            </div>

            {/* Font lists: their own, and a team deck's team's */}
            <FontLists fonts={customFonts} team={deckTeam} onChange={setCustomFonts} />
          </div>
        </div>
      )}

      {/* File Browser Modal */}
      {showFileBrowser && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.6)' }}
          onClick={e => { if (e.target === e.currentTarget) { setShowFileBrowser(false); setFileBrowserCopied(null) } }}>
          <div style={{ background: 'var(--bg-primary, #0f0f1a)', border: '1px solid var(--border)', borderRadius: 12, width: 700, maxHeight: '80vh', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>{t('editor.files.uploadedFiles')}</span>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                {['all', 'image', 'video', 'audio'].map(f => (
                  <button key={f} onClick={() => setFileBrowserFilter(f)}
                    style={{ padding: '3px 10px', fontSize: 11, borderRadius: 4, border: '1px solid var(--border)', cursor: 'pointer',
                      background: fileBrowserFilter === f ? 'var(--accent)' : 'var(--bg-hover)', color: fileBrowserFilter === f ? '#fff' : 'var(--text-secondary)' }}>
                    {t(`editor.files.filter.${f}`)}
                  </button>
                ))}
                <button onClick={() => { setShowFileBrowser(false); setFileBrowserCopied(null) }}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 18, lineHeight: 1, padding: '2px 6px' }}>&times;</button>
              </div>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
              {fileBrowserLoading ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>{t('editor.loading')}</div>
              ) : fileBrowserFiles.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>{t('editor.files.noFilesUploadedYet')}</div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
                  {fileBrowserFiles
                    .filter(f => fileBrowserFilter === 'all' || (f.contentType && f.contentType.startsWith(fileBrowserFilter + '/')))
                    .map(file => (
                    <div key={file.id} style={{ background: 'var(--bg-hover)', borderRadius: 8, border: '1px solid var(--border)', overflow: 'hidden', cursor: 'pointer', position: 'relative' }}
                      onClick={() => { const url = `${window.location.origin}${file.url}`; navigator.clipboard.writeText(url); setFileBrowserCopied(file.id); setTimeout(() => setFileBrowserCopied(null), 1500) }}>
                      <div style={{ height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)', overflow: 'hidden' }}>
                        {file.contentType?.startsWith('image/') ? (
                          <img src={file.url} alt={file.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : file.contentType?.startsWith('video/') ? (
                          <video src={file.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted />
                        ) : (
                          <span style={{ fontSize: 28, opacity: 0.3 }}>{file.contentType?.startsWith('audio/') ? '🎵' : '📄'}</span>
                        )}
                      </div>
                      <div style={{ padding: '6px 8px' }}>
                        <div style={{ fontSize: 10, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{file.name}</div>
                        <div style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 2 }}>
                          {file.size ? t('editor.files.sizeKb', { size: new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(file.size / 1024) }) : ''}
                        </div>
                      </div>
                      {fileBrowserCopied === file.id && (
                        <div style={{ position: 'absolute', inset: 0, background: 'rgba(34,197,94,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 600, fontSize: 12 }}>
                          {t('editor.files.urlCopied')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{ padding: '8px 16px', borderTop: '1px solid var(--border)', fontSize: 11, color: 'var(--text-muted)' }}>
              {t('editor.files.clickAFileTo')}
            </div>
          </div>
        </div>
      )}

      {showDatasetPanel && (
        <DatasetPanel presentationId={presentationId} team={deckTeam} onClose={() => {
          setShowDatasetPanel(false)
          // Its datasets may have new rows, steps or links: graphs and
          // elements fetch again
          refreshGraphData().then(() => {
            if (!presentation) return
            loadGraphData(deckGraphs(presentation))
            loadEmbedData(presentation)
          })
          datasetManager.reload()
        }} />
      )}

      {/* Past its owner's plan's limit: read-only (services/deck-locks.js on the server) */}
      {access?.locked && (
        <div className="editor-locked" role="status">
          <span>{access.lockedMessage || t('editor.locked.message')}</span>
          {access.role === 'owner' && <a href="/dashboard?plans=1">{t('editor.locked.seePlans')}</a>}
        </div>
      )}

      {/* Editor Body */}
      <div className="editor-body">
        {leftView === 'outline' ? (
          <OutlinePanel
            deck={presentation}
            setDeck={setPresentation}
            stopCapturing={stopCapturing}
            onUndo={doUndo}
            onRedo={doRedo}
            currentIndex={currentSlideIndex}
            onSelectSlide={selectSlide}
            onLeaveCanvas={() => {
              if (editingElementIdRef.current) stopEditingElement()
              setSelectedElementIds(ids => (ids.length ? [] : ids))
            }}
            onNotice={showNotice}
            presence={presenceBySlide}
            citationLabels={citationIndex.labelByKey}
            referencesCount={hasReferencesSlide ? referencedEntries.length : 0}
            viewSwitch={<PanelViewSwitch view="outline" onChange={chooseLeftView} />}
            onShowRuns={() => setShowPracticeRuns(true)}
          />
        ) : (
        <SlidePanel
          viewSwitch={<PanelViewSwitch view="slides" onChange={chooseLeftView} />}
          slides={presentation.slides}
          globalFont={canvasFont(presentation)}
          textStyles={presentation.textStyles || null}
          citationLabels={citationIndex.labelByKey}
          presence={presenceBySlide}
          currentIndex={currentSlideIndex}
          onSelect={selectSlide}
          selectedIds={selectedSlideIds}
          onToggleSelect={toggleSlideSelection}
          onMoveMultiple={moveSlides}
          onAdd={(colNum) => { if (lockedInTranslation()) return; setPendingAddColumn(colNum ?? null); setShowTemplateModal(true) }}
          onAddColumn={addColumn}
          onDelete={deleteSlide}
          onDeleteMultiple={deleteSlides}
          onNewSlideAfter={addSlideAfter}
          onBackground={openBackground}
          onChangeLayout={index => { if (!lockedInTranslation()) setLayoutChangeIndex(index) }}
          theme={presentation.theme || 'black'}
          themeColors={presentation.themeColors || null}
          notice={!isTemplate && showChecklist(checklist, { guest: !!guest }) ? <GettingStarted onStep={checklistStep} /> : null}
          onDuplicate={duplicateSlide}
          onMove={moveSlide}
          onMoveInColumn={moveSlideInColumn}
          onMoveToColumn={moveSlideToColumn}
          slideW={slideW}
          slideH={slideH}
          referencesSlideIndex={hasReferencesSlide ? referencesSlideIndex : -1}
          referencesCount={referencedEntries.length}
        />
        )}

        <div className="editor-main">
          <Toolbar
            editor={editingElementId ? editor : boxEditor}
            wholeBox={!editingElementId && !!boxEditor}
            editingElementId={editingElementId}
            request={toolbarRequest}
            onUndo={doUndo}
            onRedo={doRedo}
            canUndo={canUndo()}
            canRedo={canRedo()}
            onNewSlide={() => addSlideAfter()}
            onNewSlideFromLayout={() => { if (lockedInTranslation()) return; setPendingAddColumn(null); setShowTemplateModal(true) }}
            onAddText={addTextElement}
            onAddImage={imageFromUrl}
            onUploadImage={uploadImage}
            onAddShape={addShapeElement}
            onAddIcon={addIconElement}
            onAddCallout={() => addCalloutElement()}
            onAddTable={addTableElement}
            insertGroups={insertGroups}
            chartItems={chartItems}
            scienceItems={scienceItems}
            selection={toolbarSelection}
            selectionKind={toolbarSelectionKind}
            onSelectionCommand={selectionCommand}
            onAlignElements={alignElements}
            slide={isViewingReferences ? null : currentSlide}
            slides={presentation.slides}
            onUpdateSlide={updateCurrentSlide}
            drawTool={drawTool}
            onSetDrawTool={setDrawTool}
            customFonts={customFonts}
            onManageFonts={() => setShowFontManager(true)}
            theme={presentation.theme || 'black'}
            themeColors={presentation.themeColors || null}
            onTheme={() => setShowThemes(v => !v)}
            themesOpen={showThemes}
          />
          <div className="canvas-area" style={{ display: 'flex', flexDirection: 'column' }}>
            {activeEditLang && (
              <TranslationBanner lang={activeEditLang} source={sourceDeck.lang} segments={selectedTranslation}
                onSwitchToSource={() => chooseEditLang(null)} onConfirm={confirmSegments}
                onReview={() => openTranslationReview(activeEditLang)} />
            )}
            {!isViewingReferences && !recording && offeredUpdates.map(u => (
              <div key={u.pluginId} role="status" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8, fontSize: 12, color: 'var(--text-secondary)' }}>
                <span>
                  {t(u.unavailable ? 'editor.plugins.unavailable' : 'editor.plugins.newVersion', { name: u.name, version: u.to, count: u.count, versions: new Intl.ListFormat(locale, { type: 'conjunction' }).format(u.from.map(String)) })}
                </span>
                <button onClick={() => updatePlugin(u)}
                  style={{ padding: '3px 10px', borderRadius: 12, border: '1px solid var(--border)', fontSize: 12, cursor: 'pointer', background: 'var(--accent)', color: '#fff' }}>
                  {t(u.unavailable ? 'editor.plugins.use' : 'editor.plugins.updateTo', { version: u.to })}
                </button>
                <button onClick={() => setDismissedUpdates(prev => new Set(prev).add(`${u.pluginId}@${u.to}`))}
                  style={{ padding: '3px 10px', borderRadius: 12, border: '1px solid var(--border)', fontSize: 12, cursor: 'pointer', background: 'none', color: 'var(--text-secondary)' }}>
                  {t('editor.plugins.notNow')}
                </button>
              </div>
            ))}
            {!isViewingReferences && recording && (() => {
              const el = currentSlide?.elements?.find(e => e.id === recording.elementId)
              const name = el?.states?.find(st => st.id === recording.stateId)?.name || t('editor.recording.state')
              return (
                <div role="status" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8, fontSize: 12, color: 'var(--text-secondary)' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#d946ef', flexShrink: 0 }} />
                  <span>{t('editor.recording.message', { name, element: elementLabels(currentSlide.elements).get(recording.elementId) })}</span>
                  <button onClick={() => setRecording(null)} title={t('editor.recording.stopTitle', { keys: 'Esc' })}
                    style={{ padding: '3px 10px', borderRadius: 12, border: '1px solid var(--border)', fontSize: 12, cursor: 'pointer', background: 'var(--accent)', color: '#fff' }}>
                    {t('common.done')}
                  </button>
                </div>
              )
            })()}
            {!isViewingReferences && !recording && preview.canPreview && (() => {
              const labels = elementLabels(currentSlide.elements)
              const modes = [['start', t('editor.preview.start'), t('editor.preview.startTitle')],
                ...preview.clickers.map(c => [c.id, labels.get(c.id), t('editor.preview.clickTitle', { label: labels.get(c.id) })]),
                ...preview.hovers.map(h => [hoverPreview(h.id), t('editor.preview.hover', { label: labels.get(h.id) }), t('editor.preview.hoverTitle', { label: labels.get(h.id) })]),
                ['all', t('editor.preview.all'), t('editor.preview.allTitle')]]
              return (
                <div role="toolbar" aria-label={t('editor.preview.toolbar')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                  <span>{t('editor.preview.label')}</span>
                  {modes.map(([mode, label, title]) => (
                    <button key={mode} title={title} aria-pressed={preview.mode === mode} onClick={() => setPreviewMode(mode)}
                      style={{ padding: '3px 10px', borderRadius: 12, border: '1px solid var(--border)', fontSize: 12, cursor: 'pointer', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        background: preview.mode === mode ? 'var(--accent)' : 'var(--bg-card)', color: preview.mode === mode ? '#fff' : 'var(--text-secondary)' }}>
                      {label}
                    </button>
                  ))}
                </div>
              )
            })()}
            {isViewingReferences ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
                <div style={{ width: slideW * 0.75, height: slideH * 0.75, background: '#111122', borderRadius: 8, border: '1px solid var(--border)', overflow: 'auto', padding: '24px 32px', position: 'relative', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
                  <div style={{ position: 'absolute', top: 8, right: 10, fontSize: 10, color: 'var(--text-muted)', background: 'rgba(99,102,241,0.15)', padding: '2px 8px', borderRadius: 4, fontWeight: 600 }}>{t('editor.references.autoGenerated')}</div>
                  <h2 style={{ fontSize: 22, margin: '0 0 16px', color: 'rgba(255,255,255,0.95)', fontWeight: 700 }}>{t('editor.references.heading')}</h2>
                  <div style={{ columns: referencedEntries.length > 8 ? 2 : 1, columnGap: 24 }}>
                    {referencedEntries.map((entry, i) => {
                      const authorStr = formatAuthorLine(entry.author)
                      return (
                        <div key={entry.key} style={{ marginBottom: 8, lineHeight: 1.5, fontSize: 12, color: 'rgba(255,255,255,0.85)', breakInside: 'avoid' }}>
                          <span style={{ color: 'var(--accent)', fontWeight: 700, marginRight: 6 }}>[{citationIndex.numberByKey[entry.key]}]</span>
                          {authorStr}{entry.year ? ` (${entry.year})` : ''}. {entry.title}.
                          {entry.journal || entry.booktitle ? <em> {entry.journal || entry.booktitle}</em> : null}
                          {entry.volume ? `, ${entry.volume}` : ''}{entry.pages ? `, ${pageRange(entry.pages)}` : ''}
                          {entry.journal || entry.booktitle || entry.volume || entry.pages ? '.' : ''}
                          {entry.doi && <a href={`https://doi.org/${entry.doi}`} target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(99,102,241,0.8)', fontSize: '0.85em', marginLeft: 4 }}>DOI</a>}
                          {!entry.doi && webLink(entry.url) && <a href={webLink(entry.url).href} target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(99,102,241,0.8)', fontSize: '0.85em', marginLeft: 4 }}>{webLink(entry.url).site}</a>}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            ) : <SlideCanvas
              editor={editor}
              onHoldStep={holdStep}
              slide={canvasSlide}
              remoteUse={remoteUse}
              fadedIds={canvasFadedIds}
              unseenIds={preview.unseenIds}
              selectedElementIds={selectedElementIds}
              editingElementId={editingElementId}
              showGrid={showGrid}
              gridSize={gridSize}
              showFooter={presentation.showFooter || false}
              showPageNumbers={presentation.showPageNumbers || false}
              footerTimeMode={presentation.footerTimeMode || 'none'}
              timerDuration={presentation.timerDuration ?? 20}
              pageNumberFormat={presentation.pageNumberFormat || 'c/t'}
              pageNumber={(() => {
                if (!presentation.showPageNumbers) return null
                if (currentSlide?.showPageNumber === false) return null
                let num = 0
                const groupSeen = new Set()
                for (let i = 0; i <= currentSlideIndex; i++) {
                  const s = presentation.slides[i]
                  if (s?.showPageNumber === false) continue
                  if (s?.slideGroup && groupSeen.has(s.slideGroup)) continue
                  num++
                  if (s?.slideGroup) groupSeen.add(s.slideGroup)
                }
                return num
              })()}
              totalSlides={(() => {
                const seen = new Set()
                return presentation.slides.filter(s => {
                  if (s.showPageNumber === false) return false
                  if (s.slideGroup) { if (seen.has(s.slideGroup)) return false; seen.add(s.slideGroup) }
                  return true
                }).length
              })()}
              sectionName={currentSlide?.section || ''}
              footerFontSize={presentation.footerFontSize || 14}
              footerFontFamily={presentation.footerFontFamily || '-apple-system,sans-serif'}
              footerColor={presentation.footerColor || 'rgba(255,255,255,0.65)'}
              footerInactiveColor={presentation.footerInactiveColor || 'rgba(255,255,255,0.25)'}
              citationFontSize={presentation.citationFontSize || 10}
              citationLabels={citationIndex.labelByKey}
              citationFontFamily={presentation.citationFontFamily || '-apple-system,sans-serif'}
              footerMode={presentation.footerMode || 'basic'}
              sequenceSections={presentation.sequenceSections || []}
              activeSection={currentSlide?.activeSection ?? null}
              smartGuidesEnabled={smartGuidesEnabled}
              showRulers={showRulers}
              persistentGuides={guides}
              onAddGuide={(guide) => {
                setGuides(prev => {
                  const next = [...prev, guide]
                  setPresentation(p => p ? { ...p, guides: next } : p)
                  return next
                })
              }}
              onRemoveGuide={(idx) => {
                setGuides(prev => {
                  const next = prev.filter((_, i) => i !== idx)
                  setPresentation(p => p ? { ...p, guides: next } : p)
                  return next
                })
              }}
              onUpdateGuide={(idx, pos) => {
                setGuides(prev => {
                  const next = prev.map((g, i) => i === idx ? { ...g, position: pos } : g)
                  setPresentation(p => p ? { ...p, guides: next } : p)
                  return next
                })
              }}
              onToggleSelectElement={toggleElementSelection}
              onStartEdit={startEditingElement}
              onElementCommand={elementCommand}
              onCanvasCommand={canvasCommand}
              request={canvasRequest}
              theme={presentation.theme || 'black'}
              themeColors={presentation.themeColors || null}
              onStopEdit={stopEditingElement}
              onUpdateElement={updateElement}
              onUpdateElements={updateElements}
              onDeleteElement={deleteElement}
              onDeleteSelectedElements={deleteSelectedElements}
              onOpenHtmlEditor={openHtmlEditor}
              onOpenP5Editor={openP5Editor}
              onOpenCodeEditor={openCodeEditor}
              onOpenLatexEditor={openLatexEditor}
              onOpenTikzEditor={openTikzEditor}
              onOpenGraphEditor={openGraphEditor}
              onOpenEquationEditor={openEquationEditor}
              onOpenFeynmanEditor={openFeynmanEditor}
              onOpenCircuitEditor={openCircuitEditor}
              onOpenLogicEditor={openLogicEditor}
              onOpenFreebodyEditor={openFreebodyEditor}
              onOpenVennEditor={openVennEditor}
              onOpenTimingEditor={openTimingEditor}
              onOpenGanttEditor={openGanttEditor}
              onOpenChartEditor={openChartEditor}
              onOpenMusicEditor={openMusicEditor}
              onOpenViewerEditor={openViewerEditor}
              onOpenOpticsEditor={openOpticsEditor}
              onOpenNeuralNetEditor={openNeuralNetEditor}
              onOpenGeometryEditor={openGeometryEditor}
              onAddImage={async (file, dropX, dropY) => {
                try {
                  const result = await api.uploadFile(file)
                  if (result.url) addImageElement(result.url, dropX, dropY)
                } catch (err) { alert(t('editor.fonts.uploadFailed', { error: err.message })) }
              }}
              onAddFigure={addDroppedFigure}
              slideW={slideW}
              slideH={slideH}
              drawTool={drawTool}
              onAddDrawingStroke={addDrawingStroke}
              globalFont={canvasFont(presentation)}
              textStyles={presentation.textStyles || null}
              onUpdateAxisLines={(axisLines) => updateCurrentSlide({ axisLines })}
            />}
          </div>
          {!isViewingReferences && currentSlide && (
            <NotesStrip notes={currentSlide.notes || ''} focusRequest={notesRequest}
              onChange={notes => { if (notes.trim()) tickStep('notes'); updateCurrentSlide({ notes }) }} slideNumber={currentSlideIndex + 1} />
          )}
        </div>

        {showThemes ? (
          <ThemePanel value={presentation.theme || 'black'} font={presentation.globalFont || ''} onChange={applyTheme} onClose={() => setShowThemes(false)}
            tab={themeTab} onTab={setThemeTab}
            textStyles={presentation.textStyles || null} onTextStyles={applyTextStyles}
            onFont={font => setPresentation(prev => ({ ...prev, globalFont: font || null }))}
            themeColors={presentation.themeColors || null} onThemeColors={applyThemeColors}
            themeCss={presentation.themeCss || ''} onThemeCss={applyThemeCss}
            deck={presentation} onApplyThemeDoc={applySavedTheme} onThemeSource={setThemeSource} team={deckTeam} />
        ) : <PropertiesPanel
          onGraphPoll={addPollGraph}
          slide={currentSlide}
          selectedElement={selectedElement}
          pluginInfo={(() => {
            if (!selectedElement?.pluginId || !selectedElement.pluginVersion) return null
            const listed = pluginCatalog.find(p => p.pluginId === selectedElement.pluginId)
            const update = pluginUpdatesAll.find(u => u.pluginId === selectedElement.pluginId && u.from.includes(selectedElement.pluginVersion))
            return { name: listed?.name || registry.getPlugin(selectedElement.pluginId)?.manifest?.name || t('editor.plugins.plugin'), slug: listed?.slug || null, version: selectedElement.pluginVersion, update: update || null }
          })()}
          onUpdatePlugin={updatePlugin}
          recordingState={recording?.elementId === selectedElementId ? recording.stateId : null}
          onRecordState={stateId => setRecording(stateId && selectedElementId ? { elementId: selectedElementId, stateId } : null)}
          onUpdateSlide={updateCurrentSlide}
          onUpdateElement={(updates) => selectedElementId && updateElement(selectedElementId, updates)}
          onUpdateWithGroup={updates => selectedElementId && updateWithGroup(selectedElementId, updates)}
          onSelectElement={id => setSelectedElementIds([id])}
          onDeleteElement={() => selectedElementId && deleteElement(selectedElementId)}
          onBringForward={() => selectedElementId && bringElementForward(selectedElementId)}
          onSendBackward={() => selectedElementId && sendElementBackward(selectedElementId)}
          onEditHtml={mode => selectedElementId && openHtmlEditor(selectedElementId, mode)}
          onEditP5={() => selectedElementId && openP5Editor(selectedElementId)}
          onEditCode={() => selectedElementId && openCodeEditor(selectedElementId)}
          onEditLatex={() => selectedElementId && openLatexEditor(selectedElementId)}
          onEditTikz={() => selectedElementId && openTikzEditor(selectedElementId)}
          onEditGraph={() => selectedElementId && openGraphEditor(selectedElementId)}
          onEditEquation={() => selectedElementId && openEquationEditor(selectedElementId)}
          onEditFeynman={() => selectedElementId && openFeynmanEditor(selectedElementId)}
          onEditCircuit={() => selectedElementId && openCircuitEditor(selectedElementId)}
          onEditLogic={() => selectedElementId && openLogicEditor(selectedElementId)}
          onEditFreebody={() => selectedElementId && openFreebodyEditor(selectedElementId)}
          onEditVenn={() => selectedElementId && openVennEditor(selectedElementId)}
          onEditTiming={() => selectedElementId && openTimingEditor(selectedElementId)}
          onEditGantt={() => selectedElementId && openGanttEditor(selectedElementId)}
          onEditChart={() => selectedElementId && openChartEditor(selectedElementId)}
          onEditMusic={() => selectedElementId && openMusicEditor(selectedElementId)}
          onEditViewer={() => selectedElementId && openViewerEditor(selectedElementId)}
          onEditOptics={() => selectedElementId && openOpticsEditor(selectedElementId)}
          onEditNeuralNet={() => selectedElementId && openNeuralNetEditor(selectedElementId)}
          onEditGeometry={() => selectedElementId && openGeometryEditor(selectedElementId)}
          onEditMolecule={() => selectedElementId && openMoleculePicker(selectedElementId)}
          onCiteElement={citeElement}
          presentation={presentation}
          onUpdatePresentation={(updates) => setPresentation(prev => ({ ...prev, ...updates }))}
          selectedElementIds={selectedElementIds}
          onDeleteSelectedElements={deleteSelectedElements}
          isTemplate={isTemplate}
          activeMathNode={activeMathNode}
          onUpdateMathNode={updateMathNode}
          onCloseMathNode={() => { setActiveMathNode(null); mathNodeUpdateRef.current = null }}
          onPreviewSlide={() => previewSlideInWindow(presentation, currentSlideIndex)}
          currentSlideIndex={currentSlideIndex}
          tab={inspectorTab}
          onTabChange={setInspectorTab}
          theme={presentation.theme || 'black'}
          themeColors={presentation.themeColors || null}
        />}

      {/* HTML / D3 embed: its code, and its content block as a form */}
      {htmlEditorState && (
        <HtmlEmbedModal
          content={htmlEditorState.content}
          width={htmlEditorState.width}
          height={htmlEditorState.height}
          steps={htmlEditorState.steps}
          initialMode={htmlEditorState.mode}
          background={slidePalette(currentSlide, presentation.theme, presentation.themeColors).background}
          onApply={commitHtmlEdit}
          onCancel={() => setHtmlEditorState(null)}
        />
      )}

      {/* p5.js Sketch Editor Modal */}
      {p5EditorState && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onKeyDown={e => { if (e.key === 'Escape') setP5EditorState(null) }}
        >
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, width: '90vw', maxWidth: 1200, height: '82vh', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 64px rgba(0,0,0,0.6)' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>{t('editor.code.p5Sketch')}</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                <Trans k="editor.code.p5Hint" vars={{ setup: 'setup()', draw: 'draw()' }} components={{ code: <code style={{ background: 'var(--bg-hover)', padding: '1px 5px', borderRadius: 3 }} /> }} />
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => setP5EditorState(null)}>{t('common.cancel')}</button>
                <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={commitP5Edit}>{t('common.apply')}</button>
              </div>
            </div>
            <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
              <textarea
                value={p5EditorState.content}
                onChange={e => setP5EditorState(s => ({ ...s, content: e.target.value }))}
                style={{ flex: 1, background: '#0d0d1a', color: '#e2e8f0', fontFamily: "'Fira Code', 'JetBrains Mono', monospace", fontSize: 13, padding: '16px 20px', border: 'none', outline: 'none', resize: 'none', lineHeight: 1.6, tabSize: 2, borderRight: '1px solid var(--border)' }}
                spellCheck={false}
                autoFocus
                onKeyDown={e => {
                  if (e.key === 'Tab') {
                    e.preventDefault()
                    const { selectionStart: s, selectionEnd: end, value } = e.target
                    const next = value.substring(0, s) + '  ' + value.substring(end)
                    e.target.value = next
                    setP5EditorState(st => ({ ...st, content: next }))
                    requestAnimationFrame(() => { e.target.selectionStart = e.target.selectionEnd = s + 2 })
                  }
                }}
              />
              <div style={{ flex: 1, background: '#0a0a14', display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '6px 12px', fontSize: 11, color: 'var(--text-muted)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>{t('common.preview')}</div>
                <iframe
                  key={p5EditorState.content}
                  srcDoc={localizeLibraries(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>*{margin:0;padding:0;box-sizing:border-box;}body{background:#111;overflow:hidden;}canvas{display:block;}</style><script src="${libUrl('p5', 'lib/p5.min.js')}"><\/script>${EMBED_DATASETS_SCRIPT}</head><body><script>${p5EditorState.content}<\/script></body></html>`)}
                  style={{ flex: 1, border: 'none', display: 'block' }}
                  sandbox="allow-scripts"
                  title={t('editor.code.p5Preview')}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Code Editor Modal */}
      {codeEditorState && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onKeyDown={e => { if (e.key === 'Escape') setCodeEditorState(null) }}
        >
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, width: '78vw', maxWidth: 960, height: '78vh', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 64px rgba(0,0,0,0.6)' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0, gap: 12 }}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>{t('editor.code.codeBlock')}</span>
              <select
                value={codeEditorState.language}
                onChange={e => setCodeEditorState(s => ({ ...s, language: e.target.value }))}
                style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', color: '#e0e0e0', padding: '4px 8px', borderRadius: 4, fontSize: 12, cursor: 'pointer' }}
              >
                {[
                  { id: 'plaintext', label: t('editor.code.plainText') },
                  { id: 'javascript', label: 'JavaScript' }, { id: 'typescript', label: 'TypeScript' },
                  { id: 'python', label: 'Python' }, { id: 'java', label: 'Java' },
                  { id: 'c', label: 'C' }, { id: 'cpp', label: 'C++' }, { id: 'csharp', label: 'C#' },
                  { id: 'go', label: 'Go' }, { id: 'rust', label: 'Rust' }, { id: 'php', label: 'PHP' },
                  { id: 'ruby', label: 'Ruby' }, { id: 'swift', label: 'Swift' }, { id: 'kotlin', label: 'Kotlin' },
                  { id: 'r', label: 'R' }, { id: 'scala', label: 'Scala' },
                  { id: 'html', label: 'HTML' }, { id: 'css', label: 'CSS' }, { id: 'json', label: 'JSON' },
                  { id: 'yaml', label: 'YAML' }, { id: 'bash', label: 'Bash/Shell' }, { id: 'sql', label: 'SQL' },
                  { id: 'markdown', label: 'Markdown' }, { id: 'latex', label: 'LaTeX' },
                ].map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
              </select>
              <select
                value={presentation.codeTheme || 'monokai'}
                onChange={e => setPresentation(prev => ({ ...prev, codeTheme: e.target.value }))}
                style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', color: '#e0e0e0', padding: '4px 8px', borderRadius: 4, fontSize: 12, cursor: 'pointer' }}
                title={t('editor.code.highlightThemeTitle')}
              >
                <optgroup label={t('editor.code.dark')}>
                  <option value="monokai">Monokai</option>
                  <option value="github-dark">GitHub Dark</option>
                  <option value="atom-one-dark">Atom One Dark</option>
                  <option value="tokyo-night-dark">Tokyo Night</option>
                  <option value="vs2015">VS Code Dark</option>
                  <option value="night-owl">Night Owl</option>
                  <option value="an-old-hope">An Old Hope</option>
                </optgroup>
                <optgroup label={t('editor.code.light')}>
                  <option value="atom-one-light">Atom One Light</option>
                  <option value="github">GitHub Light</option>
                  <option value="vs">Visual Studio</option>
                </optgroup>
              </select>
              <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
                <button className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => setCodeEditorState(null)}>{t('common.cancel')}</button>
                <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={commitCodeEdit}>{t('common.apply')}</button>
              </div>
            </div>
            <textarea
              value={codeEditorState.content}
              onChange={e => setCodeEditorState(s => ({ ...s, content: e.target.value }))}
              style={{ flex: 1, background: '#0d0d1a', color: '#e2e8f0', fontFamily: "'Fira Code','JetBrains Mono',monospace", fontSize: 13, padding: '16px 20px', border: 'none', outline: 'none', resize: 'none', borderRadius: '0 0 12px 12px', lineHeight: 1.6, tabSize: 2 }}
              spellCheck={false}
              autoFocus
              onKeyDown={e => {
                if (e.key === 'Tab') {
                  e.preventDefault()
                  const { selectionStart: s, selectionEnd: end, value } = e.target
                  const next = value.substring(0, s) + '  ' + value.substring(end)
                  e.target.value = next
                  setCodeEditorState(st => ({ ...st, content: next }))
                  requestAnimationFrame(() => { e.target.selectionStart = e.target.selectionEnd = s + 2 })
                }
              }}
            />
          </div>
        </div>
      )}
      {/* LaTeX / TikZ Editor Modal */}
      {latexEditorState && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onKeyDown={e => { if (e.key === 'Escape') setLatexEditorState(null) }}
        >
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, width: '78vw', maxWidth: 960, height: '78vh', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 64px rgba(0,0,0,0.6)' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0, gap: 12 }}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>LaTeX / TikZ</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t('editor.code.latexHint')}</span>
              <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
                <button className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => setLatexEditorState(null)}>{t('common.cancel')}</button>
                <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={commitLatexEdit}>{t('common.apply')}</button>
              </div>
            </div>
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border)' }}>
                <textarea
                  id="latex-editor-textarea"
                  value={latexEditorState.content}
                  onChange={e => setLatexEditorState(s => ({ ...s, content: e.target.value }))}
                  style={{ flex: 1, background: '#0d0d1a', color: '#e2e8f0', fontFamily: "'Fira Code','JetBrains Mono',monospace", fontSize: 13, padding: '16px 20px', border: 'none', outline: 'none', resize: 'none', lineHeight: 1.6, tabSize: 2 }}
                  spellCheck={false}
                  autoFocus
                  onKeyDown={e => {
                    if (e.key === 'Tab') {
                      e.preventDefault()
                      const { selectionStart: s, selectionEnd: end, value } = e.target
                      const next = value.substring(0, s) + '  ' + value.substring(end)
                      e.target.value = next
                      setLatexEditorState(st => ({ ...st, content: next }))
                      requestAnimationFrame(() => { e.target.selectionStart = e.target.selectionEnd = s + 2 })
                    }
                  }}
                />
                <EquationPalette onInsert={(latex) => {
                  const ta = document.getElementById('latex-editor-textarea')
                  if (!ta) return
                  const { selectionStart: s, selectionEnd: end, value } = ta
                  const next = value.substring(0, s) + latex + value.substring(end)
                  setLatexEditorState(st => ({ ...st, content: next }))
                  requestAnimationFrame(() => { ta.focus(); ta.selectionStart = ta.selectionEnd = s + latex.length })
                }} />
              </div>
              <div style={{ flex: 1, background: '#1f1f22', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'auto', padding: 16 }}>
                <iframe
                  key={latexEditorState.content}
                  srcDoc={generateLatexIframeHtml(latexEditorState.content || '')}
                  style={{ width: '100%', height: '100%', border: 'none', background: 'transparent' }}
                  sandbox="allow-scripts"
                  title={t('editor.code.latexPreview')}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Find & Replace */}
      {showFindReplace && (
        <FindReplaceBar
          presentation={presentation}
          onUpdatePresentation={(updates) => setPresentation(prev => ({ ...prev, ...updates }))}
          currentSlideIndex={currentSlideIndex}
          onNavigateToSlide={setCurrentSlideIndex}
          onClose={() => setShowFindReplace(false)}
        />
      )}

      {/* Animation Timeline */}
      {showTimeline && (
        <AnimationTimeline
          slide={currentSlide}
          onUpdateElement={(id, updates) => updateElement(id, updates)}
          onClose={() => setShowTimeline(false)}
          onPreview={() => presentInWindow(presentation, { locale })}
        />
      )}

      {/* Transition Preview */}
      {showTransitionPreview && (
        <TransitionPreview
          presentation={presentation}
          fromIndex={currentSlideIndex}
          onClose={() => setShowTransitionPreview(false)}
          slideW={slideW}
          slideH={slideH}
        />
      )}

      {showKineticModal && (
        <KineticTextModal
          onInsert={insertKineticText}
          onClose={() => setShowKineticModal(false)}
          slideW={slideW}
          slideH={slideH}
        />
      )}

      {showMathGridModal && (
        <MathGridModal
          onInsert={(html) => {
            const newEl = { id: crypto.randomUUID(), type: 'html', x: 40, y: 40, width: slideW - 80, height: slideH - 80, zIndex: 2, content: html }
            setPresentation(prev => {
              if (!prev) return prev
              return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndex ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
            })
            setSelectedElementIds([newEl.id])
            setShowMathGridModal(false)
          }}
          onClose={() => setShowMathGridModal(false)}
        />
      )}

      {showAnimeModal && (
        <AnimeModal
          onInsert={(html) => {
            const newEl = { id: crypto.randomUUID(), type: 'html', x: 0, y: 0, width: slideW, height: slideH, zIndex: 2, content: html }
            setPresentation(prev => {
              if (!prev) return prev
              return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndex ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
            })
            setSelectedElementIds([newEl.id])
            setShowAnimeModal(false)
          }}
          onClose={() => setShowAnimeModal(false)}
          slideW={slideW}
          slideH={slideH}
        />
      )}

      {showThreeModal && (
        <ThreeModal
          onInsert={(html) => {
            const newEl = { id: crypto.randomUUID(), type: 'html', x: 0, y: 0, width: slideW, height: slideH, zIndex: 2, content: html }
            setPresentation(prev => {
              if (!prev) return prev
              return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndex ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
            })
            setSelectedElementIds([newEl.id])
            setShowThreeModal(false)
          }}
          onClose={() => setShowThreeModal(false)}
          slideW={slideW}
          slideH={slideH}
        />
      )}

      {/* Bibliography Modal */}
      {showPollResults && <PollResultsModal presentationId={presentationId} onClose={() => setShowPollResults(false)} />}
      {showReviewWords && liveSession && (
        <ReviewWordsModal url={`${window.location.origin}/m/${liveSession.sessionId}#${liveSession.reviewToken}`} onClose={() => setShowReviewWords(false)} />
      )}

      {showBibliographyModal && (
        <BibliographyModal
          bibliography={presentation.bibliography || []}
          citationStyle={presentation.citationStyle || 'numbered'}
          citationOrder={presentation.citationOrder || 'presentation'}
          citationIndex={citationIndex}
          markerCounts={citationMarkerCounts}
          // A style, order or library change moves the index under the markers
          // already in the slides, so their stored labels move with it
          onUpdate={updates => setPresentation(prev => applyCitationNumbering({ ...prev, ...updates }))}
          onRenumber={opts => setPresentation(prev => applyCitationNumbering(prev, opts))}
          onInsertCitation={entry => {
            if (!editor || !editingElementId) return
            editor.chain().focus().insertContent({ type: 'citation', attrs: { cite: entry.key, label: nextCitationLabel(presentation, entry) } }).run()
          }}
          onClose={() => setShowBibliographyModal(false)}
        />
      )}

      {/* Diagram Modal */}
      {showDiagramModal && (
        <DiagramModal
          slideW={slideW}
          slideH={slideH}
          onInsert={(svg) => {
            const newEl = { id: crypto.randomUUID(), type: 'html', x: 80, y: 80, width: 600, height: 380, zIndex: 2, content: svg }
            setPresentation(prev => {
              if (!prev) return prev
              return { ...prev, slides: prev.slides.map((s, i) => i === currentSlideIndex ? { ...s, elements: [...(s.elements || []), newEl] } : s) }
            })
            setSelectedElementIds([newEl.id])
            setShowDiagramModal(false)
          }}
          onClose={() => setShowDiagramModal(false)}
        />
      )}

      {graphEditor && (
        <GraphEditorModal
          initial={graphEditor.graph}
          size={graphEditor.size}
          slideBg={graphEditor.slideBg}
          stability={graphEditor.stability}
          isNew={!graphEditor.elementId}
          onSave={saveGraph}
          onClose={() => setGraphEditor(null)}
        />
      )}

      {equationEditor && (
        <EquationEditorModal
          initial={equationEditor.equation}
          size={equationEditor.size}
          slideBg={equationEditor.slideBg}
          dark={equationEditor.dark}
          isNew={!equationEditor.elementId}
          onSave={saveEquation}
          onClose={() => setEquationEditor(null)}
        />
      )}

      {feynmanEditor && (
        <FeynmanEditorModal
          initial={feynmanEditor.diagram}
          slideBg={feynmanEditor.slideBg}
          isNew={!feynmanEditor.elementId}
          onSave={saveFeynman}
          onClose={() => setFeynmanEditor(null)}
        />
      )}

      {circuitEditor && (
        <CircuitEditorModal
          initial={circuitEditor.circuit}
          slideBg={circuitEditor.slideBg}
          isNew={!circuitEditor.elementId}
          onSave={saveCircuit}
          onClose={() => setCircuitEditor(null)}
        />
      )}

      {freebodyEditor && (
        <FreebodyEditorModal
          initial={freebodyEditor.diagram}
          slideBg={freebodyEditor.slideBg}
          isNew={!freebodyEditor.elementId}
          onSave={saveFreebody}
          onClose={() => setFreebodyEditor(null)}
        />
      )}

      {timingEditor && (
        <TimingEditorModal
          initial={timingEditor.diagram}
          slideBg={timingEditor.slideBg}
          isNew={!timingEditor.elementId}
          onSave={saveTiming}
          onClose={() => setTimingEditor(null)}
        />
      )}

      {chartEditor && (
        <ChartEditorModal
          initial={chartEditor.chart}
          slideBg={chartEditor.slideBg}
          isNew={!chartEditor.elementId}
          onSave={saveChart}
          onClose={() => setChartEditor(null)}
        />
      )}

      {ganttEditor && (
        <GanttEditorModal
          initial={ganttEditor.diagram}
          slideBg={ganttEditor.slideBg}
          isNew={!ganttEditor.elementId}
          onSave={saveGantt}
          onClose={() => setGanttEditor(null)}
        />
      )}

      {viewerEditor && (
        <ImageViewerEditorModal
          initial={viewerEditor.model}
          box={viewerEditor.box}
          slideBg={viewerEditor.slideBg}
          isNew={!viewerEditor.elementId}
          onUpload={uploadViewerImage}
          onSave={saveViewer}
          onClose={() => setViewerEditor(null)}
        />
      )}

      {musicEditor && (
        <MusicEditorModal
          initial={musicEditor.diagram}
          slideBg={musicEditor.slideBg}
          isNew={!musicEditor.elementId}
          onSave={saveMusic}
          onClose={() => setMusicEditor(null)}
        />
      )}

      {opticsEditor && (
        <OpticsEditorModal
          initial={opticsEditor.diagram}
          slideBg={opticsEditor.slideBg}
          isNew={!opticsEditor.elementId}
          onSave={saveOptics}
          onClose={() => setOpticsEditor(null)}
        />
      )}

      {neuralNetEditor && (
        <NeuralNetEditorModal
          initial={neuralNetEditor.diagram}
          slideBg={neuralNetEditor.slideBg}
          aspect={neuralNetEditor.aspect}
          isNew={!neuralNetEditor.elementId}
          onSave={saveNeuralNet}
          onClose={() => setNeuralNetEditor(null)}
        />
      )}

      {geometryEditor && (
        <GeometryEditorModal
          initial={geometryEditor.diagram}
          size={geometryEditor.size}
          slideBg={geometryEditor.slideBg}
          isNew={!geometryEditor.elementId}
          onSave={saveGeometry}
          onClose={() => setGeometryEditor(null)}
        />
      )}

      {vennEditor && (
        <VennEditorModal
          initial={vennEditor.diagram}
          slideBg={vennEditor.slideBg}
          isNew={!vennEditor.elementId}
          onSave={saveVenn}
          onClose={() => setVennEditor(null)}
        />
      )}

      {logicEditor && (
        <LogicEditorModal
          initial={logicEditor.logic}
          slideBg={logicEditor.slideBg}
          isNew={!logicEditor.elementId}
          onSave={saveLogic}
          onClose={() => setLogicEditor(null)}
        />
      )}

      {moleculePicker && (
        <MoleculeModal
          isNew={!moleculePicker.elementId}
          onPick={pickMolecule}
          onClose={() => setMoleculePicker(null)}
        />
      )}

      {tikzEditor && (
        <TikzEditorModal
          initialState={tikzEditor.state}
          dark={tikzEditor.dark}
          onSave={saveTikzDiagram}
          onClose={() => setTikzEditor(null)}
        />
      )}

      {/* Share Modal */}
      {saveProblem && (
        <div role="alert" style={{ position: 'fixed', top: 56, left: '50%', transform: 'translateX(-50%)', zIndex: 9000, maxWidth: 'min(640px, calc(100vw - 32px))', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', padding: '10px 14px', borderRadius: 8, background: '#3b2a12', border: '1px solid #b45309', color: '#fde68a', fontSize: 13, boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}>
          {saveProblem.kind === 'conflict' ? (
            <>
              <span style={{ flex: '1 1 260px' }}>{t('editor.save.conflict')}</span>
              <button className="btn btn-secondary" onClick={loadSavedVersion}>{t('editor.save.loadTheirs')}</button>
              <button className="btn btn-secondary" onClick={saveOverVersion} title={t('editor.save.keepMineTitle')}>{t('editor.save.keepMine')}</button>
            </>
          ) : (
            <>
              <span style={{ flex: '1 1 260px' }}>{t('editor.save.gone')}</span>
              <button className="btn btn-secondary" onClick={onGoHome}>{t('editor.save.backToPresentations')}</button>
            </>
          )}
        </div>
      )}

      {liveDoc && (
        <ConflictPanel
          doc={liveDoc}
          deck={sourceDeck}
          readOnly={viewOnlyRef.current}
          onChoose={(entry, choice) => {
            setSourceDeck(prev => resolveConflict(prev, entry, choice))
            liveDoc.getMap('conflicts').delete(entry.id)
          }}
          onGoToSlide={index => setCurrentSlideIndex(index)}
        />
      )}

      {notice && (
        <div role="status" style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 9000, maxWidth: 'min(520px, calc(100vw - 32px))', padding: '8px 14px', borderRadius: 8, background: 'rgba(20,20,35,0.95)', border: '1px solid var(--border)', color: '#e0e0e0', fontSize: 13, boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}>
          {notice}
        </div>
      )}

      {showPluginBrowser && (
        <PluginBrowser
          onClose={() => setShowPluginBrowser(false)}
          onInstalled={() => startPlugins().then(() => setPluginsChanged(n => n + 1))}
          onUninstalled={p => { unloadPlugin(p.pluginId); setPluginsChanged(n => n + 1) }}
        />
      )}

      {showAiLinks && <AiLinkModal presentationId={presentationId} onClose={() => setShowAiLinks(false)} />}
      {showEditorsModal && access && (
        <EditorsModal
          presentationId={presentationId}
          access={access}
          onChange={setAccess}
          onClose={() => setShowEditorsModal(false)}
          onLeft={() => { setShowEditorsModal(false); onGoHome() }}
        />
      )}

      {showShareModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)' }}
          onClick={e => { if (e.target === e.currentTarget) setShowShareModal(false) }}>
          <div style={{ background: '#1e1e2e', borderRadius: 12, padding: 24, width: 420, maxWidth: '90vw', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 16, color: '#e0e0e0' }}>{t('editor.share.sharePresentation')}</h3>
              <button className="btn btn-ghost" onClick={() => setShowShareModal(false)} style={{ padding: 4 }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {shareStatus.shared ? (
                <>
                  <div style={{ padding: '12px 16px', background: 'rgba(34,197,94,0.1)', borderRadius: 8, border: '1px solid rgba(34,197,94,0.2)' }}>
                    <div style={{ fontSize: 12, color: '#22c55e', marginBottom: 6 }}>{t('editor.share.sharingEnabled')}</div>
                    <input
                      readOnly
                      value={`${window.location.origin}/share/${shareStatus.token}`}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 13, boxSizing: 'border-box' }}
                      onClick={e => {
                        e.target.select()
                        navigator.clipboard.writeText(e.target.value).catch(() => {})
                      }}
                    />
                    <div style={{ fontSize: 11, color: '#a0a0b0', marginTop: 4 }}>{t('editor.share.clickToCopyLink')}</div>
                  </div>
                  {exportLangs.length > 1 && (
                    // A translated deck's link opens in the viewer's language,
                    // or in one its author pins (deck.shareLang); viewers
                    // switch from the page's language menu either way
                    <div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#c0c0d0' }}>
                        {t('editor.share.opensIn')}
                        <select
                          data-testid="share-opens-in"
                          value={exportLangs.includes(cleanLang(sourceDeck?.shareLang)) ? cleanLang(sourceDeck.shareLang) : ''}
                          onChange={e => {
                            const code = e.target.value
                            setSourceDeck(prev => {
                              const next = { ...prev }
                              if (code) next.shareLang = code
                              else delete next.shareLang
                              return next
                            })
                          }}
                          style={{ flex: 1, padding: '6px 8px', borderRadius: 6, border: '1px solid #3a3a4e', background: '#2a2a3e', color: '#e0e0e0', fontSize: 12 }}
                        >
                          <option value="">{t('editor.share.opensInViewer')}</option>
                          {exportLangs.map(code => <option key={code} value={code}>{languageName(code, locale)}</option>)}
                        </select>
                      </label>
                      <div style={{ fontSize: 11, color: '#a0a0b0', marginTop: 4 }}>{t('editor.share.opensInHint')}</div>
                    </div>
                  )}
                  <button
                    className="btn btn-danger"
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={async () => {
                      await api.disableShare(presentationId)
                      setShareStatus({ shared: false, token: null })
                    }}
                  >
                    {t('editor.share.disableSharing')}
                  </button>
                  <div style={{ fontSize: 11, color: '#a0a0b0', marginTop: 6 }}>{t('editor.share.disableHint')}</div>
                </>
              ) : (
                <>
                  <p style={{ fontSize: 13, color: '#a0a0b0' }}>
                    {t('editor.share.generateAPublicLink')}
                  </p>
                  <button
                    className="btn btn-primary"
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={async () => {
                      const result = await api.enableShare(presentationId)
                      setShareStatus(result)
                    }}
                  >
                    <Share2 size={14} />
                    {t('editor.share.enableSharing')}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {showShortcuts && <KeyboardShortcuts onClose={() => setShowShortcuts(false)} />}
      {showMenuSearch && <MenuSearch menus={menus} onClose={() => setShowMenuSearch(false)} />}
      {plotImport && (
        <PlotImportModal file={plotImport.file} source={plotImport.source} figure={plotImport.figure} presentationId={presentationId} dark={slideIsDark()}
          onInsert={insertImportedPlot} onInsertElements={insertKeptFigure} onClose={() => setPlotImport(null)} />
      )}
      {pdfPages && (
        <PdfPagesModal pages={pdfPages} onClose={() => setPdfPages(null)}
          onInsert={async files => {
            for (const file of files) {
              try { const result = await api.uploadFile(file); if (result.url) addImageElement(result.url) }
              catch (err) { showNotice(t('editor.notice.pageUploadFailed', { error: err.message })); return }
            }
          }} />
      )}

      {(showTemplateModal || layoutChangeIndex !== null) && (
        <LayoutPicker
          layouts={SLIDE_TEMPLATES}
          theme={presentation.theme || 'black'}
          themeColors={presentation.themeColors || null}
          slideW={slideW}
          slideH={slideH}
          title={layoutChangeIndex !== null ? t('editor.menu.changeLayout') : t('editor.menu.newSlide')}
          current={layoutChangeIndex !== null ? presentation.slides[layoutChangeIndex]?.layout ?? null : null}
          onPick={key => {
            if (layoutChangeIndex !== null) changeSlideLayout(layoutChangeIndex, key)
            else addSlide(key, pendingAddColumn)
            setPendingAddColumn(null); setShowTemplateModal(false); setLayoutChangeIndex(null)
          }}
          onClose={() => { setShowTemplateModal(false); setPendingAddColumn(null); setLayoutChangeIndex(null) }}
        />
      )}
      {showPracticeRuns && (
        <PracticeRunsModal
          runs={presentation.practiceRuns || []}
          onPractice={() => { setShowPracticeRuns(false); startPractice() }}
          onUsePlan={run => { stopCapturing(); setPresentation(prev => minutesFromRun(prev, run)); stopCapturing(); showNotice(t('editor.notice.plannedMinutesSet')) }}
          onDelete={id => setPresentation(prev => removePracticeRun(prev, id))}
          onClose={() => setShowPracticeRuns(false)}
        />
      )}

      {showSessions && (
        <AnnotationSessionsModal
          sets={recentAnnotationSets(presentation, Infinity)}
          onView={set => presentInWindow(inkedPresentation(presentation, set), { locale })}
          onContinue={set => { setShowSessions(false); presentAnnotated(set) }}
          onExportPdf={set => exportPDF(inkedPresentation(presentation, set), { locale })}
          onExportHtml={set => downloadOfflineHTML(inkedPresentation(presentation, set), locale)}
          onRename={(id, name) => setPresentation(p => renameAnnotationSet(p, id, name))}
          onDelete={id => setPresentation(p => deleteAnnotationSet(p, id))}
          onClose={() => setShowSessions(false)}
        />
      )}

      {showImportSlideModal && (
        <ImportSlideModal
          currentPresentationId={presentationId}
          onImport={importSlidesFromPresentation}
          onBeamer={() => { setShowImportSlideModal(false); setShowBeamerModal(true) }}
          onClose={() => setShowImportSlideModal(false)}
        />
      )}
      {showBeamerModal && (
        <BeamerImportModal
          mode="insert"
          slideW={presentation.slideWidth || 960}
          slideH={presentation.slideHeight || 540}
          bibliography={presentation.bibliography || []}
          globalFont={canvasFont(presentation)}
          dark={slidePalette(currentSlide, presentation.theme, presentation.themeColors).dark}
          onInsert={insertBeamerSlides}
          onClose={() => setShowBeamerModal(false)}
        />
      )}
      {/* Park the TipTap editor DOM off-screen when not editing so ProseMirror's
          contenteditable node doesn't float at (0,0) inside the slide canvas. */}
      {!editingElementId && (
        <div style={{ position: 'fixed', left: -9999, top: -9999, width: 0, height: 0, overflow: 'hidden', pointerEvents: 'none', opacity: 0 }}>
          <EditorContent editor={editor} />
        </div>
      )}
      </div>
    </div>
  )
}
