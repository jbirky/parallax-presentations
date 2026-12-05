// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import ThemeGallery from '../components/ThemeGallery'
import { rememberDeckCount, tickStep } from '../utils/gettingStarted'
import { ownBackground, themeBackgroundStyle, themeOf } from '../utils/themes'
import { useState, useEffect, useRef } from 'react'
import { Plus, Pencil, Trash2, Presentation, Copy, Sun, Moon, Layout, ExternalLink, Gauge, GitFork, Loader, HardDrive, File, Image, Film, Music, FileText, ChevronDown, ChevronUp, Search, LogOut, LifeBuoy, FileCode, Users, User, Eye, FolderInput, LayoutTemplate, X, Lock, Bot, Database, Bug } from 'lucide-react'
import { openReportProblem } from '../components/ReportProblem'
import { api } from '../utils/api'
import { useAccountLocale, useI18n, Trans } from '../i18n'
import { formatSize, planSummary, priceText, discountedPrice, discountText } from '../utils/plans'

import AccountMenu from '../components/AccountMenu'
import AccountModal, { linkNoticeFromUrl } from '../components/AccountModal'
import BetaBadge from '../components/BetaBadge'
import { Wordmark } from '../components/ParallaxMark'
import BeamerImportModal from '../components/BeamerImportModal'
import TeamsModal from '../components/TeamsModal'
import AiTokensModal from '../components/AiTokensModal'
import AccountDataModal, { formatDay } from '../components/AccountDataModal'

import TeamSpaceView from '../components/TeamSpaceView'
import DeckBrowser from '../components/DeckBrowser'
import MoveDeckModal, { teamsToAddTo } from '../components/MoveDeckModal'
import DeckTile, { tileSlide } from '../components/DeckTile'
import SignupSurvey from '../components/SignupSurvey'
import { applyCitationNumbering } from '../utils/citationIndex'
const isCloud = import.meta.env.VITE_PARALLAX_MODE === 'cloud'

// The invite-reward note stays hidden until the Pro it names changes
const REWARD_NOTE_KEY = 'parallax.rewardNoteSeen'
function rewardNoteHidden(until) {
  try { return localStorage.getItem(REWARD_NOTE_KEY) === until } catch { return false }
}
function hideRewardNote(until) {
  try { localStorage.setItem(REWARD_NOTE_KEY, until) } catch {}
}

const TRANSITIONS = ['none', 'fade', 'slide', 'convex', 'concave', 'zoom']

function formatDate(dateStr, locale) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return (bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0) + ' ' + units[i]
}

function fileIcon(contentType) {
  if (!contentType) return File
  if (contentType.startsWith('image/')) return Image
  if (contentType.startsWith('video/')) return Film
  if (contentType.startsWith('audio/')) return Music
  if (contentType === 'application/pdf') return FileText
  return File
}

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'untitled'
}

export default function HomePage({ onOpen, theme, onToggleTheme, initialSlug }) {
  const { t, locale } = useI18n()
  const untitled = t('home.common.untitled')
  const slides = count => t('home.common.slideCount', { count })
  // The dashboard's graph paper (index.css, .home-main) shifted to meet the
  // first row of tiles' edges, whatever is above it
  const mainRef = useRef(null)
  useEffect(() => {
    const main = mainRef.current
    if (!main || typeof ResizeObserver === 'undefined') return
    const place = () => {
      const grid = main.querySelector('.presentations-grid')
      const y = grid ? Math.round(grid.getBoundingClientRect().top - main.getBoundingClientRect().top) % 20 : 0
      main.style.setProperty('--hp-grid-y', `${y}px`)
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(main)
    return () => ro.disconnect()
  }, [])
  const [presentations, setPresentations] = useState([])
  // The user's own, and those others invited them to edit
  const own = presentations.filter(p => p.role !== 'editor')
  const shared = presentations.filter(p => p.role === 'editor')
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const slugConsumed = useRef(false)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ title: '', theme: 'black', transition: 'slide', templateId: null })
  const [creating, setCreating] = useState(false)
  const [planInfo, setPlanInfo] = useState(null)
  // The account's language, kept in step with the one showing (i18n)
  useAccountLocale(planInfo, api.setAccountLocale)
  // The optional sign-up questions, open: 'first' from the note at the top
  // of the dashboard (shown until they've answered one), 'edit' from "About
  // you" in the account menu
  const [survey, setSurvey] = useState(null)
  // The AI access dialog (AiTokensModal), from the account menu
  const [aiAccess, setAiAccess] = useState(false)
  // Your data (AccountDataModal): download everything, delete the account
  const [accountData, setAccountData] = useState(false)
  // Account (Better Auth only), and what connecting a sign-in that just came
  // back to the dashboard says (AccountModal)
  const [account, setAccount] = useState(() => (isCloud ? linkNoticeFromUrl() : null))
  useEffect(() => {
    if (!account) return
    const url = new URL(window.location.href)
    if (!url.searchParams.has('account')) return
    url.searchParams.delete('account')
    url.searchParams.delete('error')
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
  }, [])
  const [uploads, setUploads] = useState([])
  const [uploadsOpen, setUploadsOpen] = useState(false)
  const [uploadFilter, setUploadFilter] = useState('')
  const [deletingUploadId, setDeletingUploadId] = useState(null)
  // The teams the person is in (cloud only); /dashboard?team=<id>, where
  // joining a team lands, opens that team
  const [teams, setTeams] = useState([])
  const [teamsLoaded, setTeamsLoaded] = useState(false)
  const [teamsOpen, setTeamsOpen] = useState(() => (isCloud && new URLSearchParams(window.location.search).get('team')) || false)
  const loadTeams = () => api.listTeams().then(r => { setTeams(r.teams); return r.teams }).catch(() => null).finally(() => setTeamsLoaded(true))
  // Back from buying a team (?teamCheckout=done): Stripe tells the server a
  // moment later, so the new team is looked for until it's there
  const [teamSetup, setTeamSetup] = useState(() => (isCloud && new URLSearchParams(window.location.search).get('teamCheckout') === 'done' ? 'waiting' : null))
  // ?plans=1 (from a read-only presentation's notice) opens the plans
  useEffect(() => {
    if (!isCloud || !new URLSearchParams(window.location.search).has('plans')) return
    window.history.replaceState(null, '', window.location.pathname)
    openBillingModal()
  }, [])

  useEffect(() => {
    if (!isCloud) return
    const params = new URLSearchParams(window.location.search)
    loadTeams().then(before => {
      if (!params.has('teamCheckout')) return
      const known = new Set((before || []).map(t => t.id))
      let tries = 0
      const look = setInterval(async () => {
        tries++
        const now = await loadTeams()
        const made = (now || []).find(t => !known.has(t.id))
        if (made || tries >= 15) {
          clearInterval(look)
          setTeamSetup(made ? null : 'slow')
          if (made) setTeamsOpen(made.id)
        }
      }, 2000)
    })
    if (params.has('team') || params.has('teamCheckout')) window.history.replaceState(null, '', window.location.pathname)
  }, [])
  // Whose presentations are shown: 'personal', or a team's id (remembered on
  // this device), and the folder open in each (null: the top level)
  const [space, setSpaceState] = useState(() => { try { return window.localStorage.getItem('parallax.space') || 'personal' } catch { return 'personal' } })
  const setSpace = next => {
    setSpaceState(next)
    try { window.localStorage.setItem('parallax.space', next) } catch {}
  }
  const [teamFolder, setTeamFolder] = useState(null)
  const [teamReload, setTeamReload] = useState(0)
  const [movingDeck, setMovingDeck] = useState(null)
  // Where a new presentation goes: { teamId, folderId } in a team, { folderId } in a folder of theirs
  const [createTarget, setCreateTarget] = useState(null)
  // The team's templates, while making a presentation in a team (null till loaded)
  const [teamTemplates, setTeamTemplates] = useState(null)
  const team = space !== 'personal' ? teams.find(t => t.id === space) || null : null
  // A team they've left, or one from another account on this device
  useEffect(() => {
    if (teamsLoaded && space !== 'personal' && !team) setSpace('personal')
  }, [teamsLoaded, space, team])
  const canAddToTeam = !!team && teamsToAddTo(teams).some(t => t.id === team.id)
  // Their own folders, and the one open
  const [folders, setFolders] = useState([])
  const [folder, setFolder] = useState(null)
  const loadFolders = () => api.listFolders().then(r => setFolders(r?.folders || [])).catch(() => setFolders([]))
  // A folder that's gone shows the top level
  useEffect(() => { if (folder && !folders.some(f => f.id === folder)) setFolder(null) }, [folders, folder])
  const currentTarget = () => (team
    ? { teamId: team.id, folderId: teamFolder }
    : folder ? { folderId: folder } : null)
  // Tiles or a list, remembered on this device
  const [deckView, setDeckViewState] = useState(() => { try { return window.localStorage.getItem('parallax.deckView') === 'list' ? 'list' : 'tiles' } catch { return 'tiles' } })
  const setDeckView = next => {
    setDeckViewState(next)
    try { window.localStorage.setItem('parallax.deckView', next) } catch {}
  }

  // At their plan's limit, a new presentation of their own makes their oldest
  // editable one read-only (the server's services/deck-locks.js)
  const atLimit = isCloud && planInfo && planInfo.limits?.maxPresentations != null
    && planInfo.presentationCount >= planInfo.limits.maxPresentations
  const lockedCount = presentations.filter(p => p.locked && !p.teamId && p.role !== 'editor').length

  // Asks before a new presentation of their own makes an older one read-only
  function confirmNewOwnDeck() {
    if (!atLimit) return true
    const n = planInfo.limits.maxPresentations
    const editable = presentations
      .filter(p => !p.teamId && p.role !== 'editor' && !p.locked)
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    const next = editable[n - 1]
    const which = next ? t('home.limit.quoted', { title: next.title || untitled }) : t('home.limit.oldest')
    return window.confirm(t('home.limit.confirm', { count: n, plan: planInfo.planName, which }))
  }

  const [showForkModal, setShowForkModal] = useState(false)
  const [showBeamerModal, setShowBeamerModal] = useState(false)
  const [forkUrl, setForkUrl] = useState('')
  const [forkBrowseResult, setForkBrowseResult] = useState(null)
  const [forkBrowsing, setForkBrowsing] = useState(false)
  const [forkError, setForkError] = useState('')
  const [forkingFolder, setForkingFolder] = useState(null)

  async function handleForkBrowse(e) {
    e.preventDefault()
    setForkBrowsing(true)
    setForkError('')
    setForkBrowseResult(null)
    try {
      const result = await api.browseGitRepo(forkUrl)
      if (result.presentations.length === 0) {
        setForkError(t('home.fork.noneFound'))
      } else {
        setForkBrowseResult(result)
      }
    } catch (err) {
      setForkError(err.message || t('home.fork.browseFailed'))
    } finally {
      setForkBrowsing(false)
    }
  }

  async function handleFork(folder) {
    if (!forkBrowseResult) return
    if (!confirmNewOwnDeck()) return
    setForkingFolder(folder)
    setForkError('')
    try {
      const { owner, repo, branch } = forkBrowseResult
      const pres = await api.forkFromGit(owner, repo, folder, branch)
      setShowForkModal(false)
      setForkUrl('')
      setForkBrowseResult(null)
      setForkingFolder(null)
      onOpen(pres.id, false, pres.title)
    } catch (err) {
      setForkError(err.message || t('home.fork.failed'))
      setForkingFolder(null)
    }
  }

  async function loadUploads() {
    try {
      const data = await api.getUploads()
      setUploads(Array.isArray(data) ? data : [])
    } catch { setUploads([]) }
  }

  async function handleDeleteUpload(uploadId) {
    if (!confirm(t('home.uploads.deleteConfirm'))) return
    setDeletingUploadId(uploadId)
    try {
      await api.deleteUpload(uploadId)
      setUploads(prev => prev.filter(u => u.id !== uploadId))
      if (isCloud) api.getMe().then(setPlanInfo).catch(() => {})
    } catch (err) {
      alert(t('home.uploads.deleteFailed', { message: err.message || t('home.uploads.unknownError') }))
    } finally {
      setDeletingUploadId(null)
    }
  }

  const filteredUploads = uploads.filter(u => {
    if (!uploadFilter) return true
    const q = uploadFilter.toLowerCase()
    return (u.name || '').toLowerCase().includes(q)
      || (u.presentationTitle || '').toLowerCase().includes(q)
      || (u.contentType || '').toLowerCase().includes(q)
  })

  const [showBillingModal, setShowBillingModal] = useState(false)
  const [billingStatus, setBillingStatus] = useState(null)
  const [billingLoading, setBillingLoading] = useState(false)
  const [plansForSale, setPlansForSale] = useState([])
  // What checkout takes off: { promotionCodes, education } (the education
  // price, with whether their verified email is a school's)
  const [discounts, setDiscounts] = useState(null)

  async function openBillingModal() {
    setShowBillingModal(true)
    setBillingLoading(true)
    const [status, listed, offs] = await Promise.all([
      api.getBillingStatus().catch(() => null),
      api.getPlans().catch(() => null),
      api.getBillingDiscounts().catch(() => null),
    ])
    setBillingStatus(status)
    setPlansForSale((listed?.plans || []).filter(p => p.purchasable))
    setDiscounts(offs)
    setBillingLoading(false)
  }

  // Saved answers take the dashboard's note away; closing without saving
  // leaves it
  function closeSurvey(saved) {
    setSurvey(null)
    if (saved) setPlanInfo(p => (p ? { ...p, survey: { pending: false } } : p))
  }

  async function handleUpgrade(planId, priceId) {
    try {
      const data = await api.createCheckout(planId, priceId)
      if (data.url) window.location.href = data.url
    } catch (err) {
      alert(err.message || t('home.billing.checkoutFailed'))
    }
  }

  async function handleCancelSubscription() {
    if (!confirm(t('home.billing.cancelConfirm', { plan: planInfo?.planName || '' }))) return
    try {
      const result = await api.cancelSubscription()
      setBillingStatus(prev => ({ ...prev, cancelAtPeriodEnd: true, currentPeriodEnd: result.cancelAt }))
    } catch (err) {
      alert(err.message || t('home.billing.cancelFailed'))
    }
  }

  // Stripe's billing page: the card, invoices, and monthly or yearly
  async function handleManageBilling() {
    try {
      const { url, error } = await api.createPortal()
      if (!url) throw new Error(error || t('home.billing.portalFailed'))
      window.location.assign(url)
    } catch (err) {
      alert(err.message || t('home.billing.portalFailed'))
    }
  }

  async function handleResumeSubscription() {
    try {
      await api.resumeSubscription()
      setBillingStatus(prev => ({ ...prev, cancelAtPeriodEnd: false }))
    } catch (err) {
      alert(err.message || t('home.billing.resumeFailed'))
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    slugConsumed.current = false
  }, [initialSlug])

  useEffect(() => {
    if (initialSlug && !slugConsumed.current && !loading && presentations.length > 0) {
      slugConsumed.current = true
      const found = presentations.find(p => slugify(p.title) === initialSlug)
      if (found) {
        onOpen(found.id, false, found.title)
      } else {
        window.history.replaceState(null, '', '/dashboard')
      }
    }
  }, [initialSlug, loading, presentations, onOpen])

  async function loadData() {
    try {
      const [presData, tmplData] = await Promise.all([
        api.getPresentations(),
        api.getTemplates(),
      ])
      setPresentations(Array.isArray(presData) ? presData : [])
      // For the getting-started checklist: shown on someone's first decks
      rememberDeckCount((Array.isArray(presData) ? presData : []).filter(p => p.role !== 'editor').length)
      setTemplates(Array.isArray(tmplData) ? tmplData : [])
      loadFolders()
      if (isCloud) {
        api.getMe().then(setPlanInfo).catch(() => {})
        loadUploads()
      }
    } catch (err) {
      console.error('Failed to load data', err)
      setPresentations([])
      setTemplates([])
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(e) {
    e.preventDefault()
    if (!createTarget?.teamId && !confirmNewOwnDeck()) return
    setCreating(true)
    try {
      const pres = await api.createPresentation({ ...form, ...(createTarget || {}) })
      setShowModal(false)
      setForm({ title: '', theme: 'black', transition: 'slide', templateId: null })
      onOpen(pres.id, false, pres.title)
    } catch (err) {
      if (err.message.includes('limit')) alert(err.message)
      else console.error('Failed to create presentation', err)
    } finally {
      setCreating(false)
    }
  }

  // A new deck of slides made from LaTeX Beamer (BeamerImportModal)
  async function handleCreateFromBeamer({ title, slides, bibliography, slideWidth, slideHeight, theme }) {
    if (!currentTarget()?.teamId && !confirmNewOwnDeck()) return
    const deck = applyCitationNumbering({ title, theme, transition: 'slide', slideWidth, slideHeight, slides, bibliography })
    const pres = await api.createPresentation({ ...deck, ...(currentTarget() || {}) })
    setShowBeamerModal(false)
    onOpen(pres.id, false, pres.title)
  }

  async function handleCreateFromTemplate(templateId) {
    if (!confirmNewOwnDeck()) return
    setCreating(true)
    try {
      const pres = await api.createPresentation({ templateId })
      onOpen(pres.id, false, pres.title)
    } catch (err) {
      console.error('Failed to create from template', err)
    } finally {
      setCreating(false)
    }
  }

  // reload: for a team's presentation, loads the team's space again
  async function handleDuplicate(e, id, reload) {
    e.stopPropagation()
    if (presentations.some(p => p.id === id && !p.teamId) && !confirmNewOwnDeck()) return
    try {
      await api.duplicatePresentation(id)
      if (reload) reload()
      else loadData()
    } catch (err) {
      alert(err.message)
    }
  }

  async function handleDelete(e, id, reload) {
    e.stopPropagation()
    if (!confirm(t('home.deckMenu.deleteConfirm'))) return
    try {
      await api.deletePresentation(id)
      if (reload) reload()
      else setPresentations(prev => prev.filter(p => p.id !== id))
    } catch (err) {
      console.error('Failed to delete presentation', err)
    }
  }

  async function handleLeave(e, pres) {
    e.stopPropagation()
    if (!confirm(t('home.deckMenu.leaveConfirm', { title: pres.title || untitled, owner: pres.ownerName || t('home.deckMenu.theOwner') }))) return
    try {
      const { you } = await api.getCollaborators(pres.id)
      await api.removeCollaborator(pres.id, you)
      setPresentations(prev => prev.filter(p => p.id !== pres.id))
    } catch (err) {
      console.error('Failed to leave presentation', err)
    }
  }

  async function handleDeleteTemplate(e, id) {
    e.stopPropagation()
    if (!confirm(t('home.templates.deleteConfirm'))) return
    try {
      await api.deleteTemplate(id)
      setTemplates(prev => prev.filter(t => t.id !== id))
    } catch (err) {
      console.error('Failed to delete template', err)
    }
  }

  async function handleCreateTemplate() {
    try {
      const template = await api.createTemplate({
        title: t('home.templates.newTemplate'),
        theme: 'black',
        transition: 'slide',
        slides: [
          {
            id: crypto.randomUUID(),
            elements: [{
              id: crypto.randomUUID(),
              type: 'text',
              x: 80, y: 160, width: 800, height: 220, zIndex: 1,
              content: `<h2 style="text-align: center">${t('home.templates.starterTitle')}</h2><p style="text-align: center">${t('home.templates.starterText')}</p>`
            }],
            notes: '',
            background: { type: 'color', color: '#1e1e2e' }
          }
        ]
      })
      onOpen(template.id, true) // open in editor as template
    } catch (err) {
      // The server's reason, as for a limit reached
      alert(err.message)
    }
  }

  // A presentation's first slide's background, or its theme's page, as a style
  // A presentation's card background: its first slide's own (an image
  // covering the card), or its theme's in the deck's own colors
  function cardBackground(pres) {
    return ownBackground(pres.thumbnail)?.style || themeBackgroundStyle(pres.theme, pres.themeColors || null)
  }

  // Whether the person can move a presentation: their own into a folder or a
  // team; a team's when they own it there
  const canMoveDeck = pres => (pres.teamId ? pres.role === 'owner' : pres.role !== 'editor')

  // A presentation's buttons, on its card and its row in the list. One
  // shared with this user can be left; a team's (with teamId) offers what the
  // person's role on it allows. reload loads the team's space again.
  function deckActions(pres, { reload } = {}) {
    const inTeam = !!pres.teamId
    const shared = !inTeam && pres.role === 'editor'
    // A viewer's, or one past the plan's limit (read-only), opens to view
    const viewOnly = pres.role === 'viewer' || !!pres.locked
    const canDelete = inTeam ? pres.role === 'owner' : !shared
    const move = e => {
      e.stopPropagation()
      setMovingDeck({ id: pres.id, title: pres.title, teamId: pres.teamId || null, folderId: pres.folderId || null, creatorId: pres.creatorId || null })
    }
    return (
      <>
        <button
          className="btn-icon"
          title={viewOnly ? t('home.deckMenu.view') : t('home.deckMenu.edit')}
          onClick={(e) => { e.stopPropagation(); onOpen(pres.id, false, pres.title) }}
        >
          {viewOnly ? <Eye size={14} /> : <Pencil size={14} />}
        </button>
        {canMoveDeck(pres) && (
          <button className="btn-icon" title={t('home.deckMenu.move')} onClick={move}>
            <FolderInput size={14} />
          </button>
        )}
        {shared ? (
          <button
            className="btn-icon"
            title={t('home.deckMenu.leave')}
            onClick={(e) => handleLeave(e, pres)}
            style={{ color: 'var(--danger)' }}
          >
            <LogOut size={14} />
          </button>
        ) : (
          <>
            {pres.role !== 'viewer' && (
              <button
                className="btn-icon"
                title={pres.locked ? t('home.deckMenu.editableCopy') : t('home.deckMenu.duplicate')}
                onClick={(e) => handleDuplicate(e, pres.id, reload)}
              >
                <Copy size={14} />
              </button>
            )}
            {inTeam && !viewOnly && (
              <button
                className="btn-icon"
                title={t('home.deckMenu.saveTeamTemplate')}
                onClick={(e) => handleSaveTeamTemplate(e, pres)}
              >
                <LayoutTemplate size={14} />
              </button>
            )}
            {canDelete && (
              <button
                className="btn-icon"
                title={t('home.deckMenu.delete')}
                onClick={(e) => handleDelete(e, pres.id, reload)}
                style={{ color: 'var(--danger)' }}
              >
                <Trash2 size={14} />
              </button>
            )}
          </>
        )}
      </>
    )
  }

  // Whether the person can delete one of a team's templates: the team's owner
  // and admins, and whoever saved it
  const canDeleteTeamTemplate = tmpl => {
    const role = teams.find(t => t.id === tmpl.teamId)?.role
    return role === 'owner' || role === 'admin' || (role === 'member' && tmpl.createdBy === planInfo?.id)
  }

  // A presentation's small preview, for its row in the list
  const deckThumb = pres => (
    <span className="deck-row-thumb" style={cardBackground(pres)} aria-hidden>
      {pres.locked && <Lock size={10} className="deck-row-lock" />}
    </span>
  )

  // A presentation's card; one shared with this user names its owner, and a
  // team's who made it
  function presentationCard(pres, { reload } = {}) {
    const bgProp = cardBackground(pres)
    const inTeam = !!pres.teamId
    const shared = !inTeam && pres.role === 'editor'

    return (
      <div
        key={pres.id}
        className="presentation-card"
        onClick={() => onOpen(pres.id, false, pres.title)}
      >
        <div className="card-preview" style={bgProp}>
          {tileSlide(pres)
            ? <DeckTile pres={pres} />
            : !ownBackground(pres.thumbnail) && (
              <Presentation size={40} style={{ color: themeOf(pres.theme).heading, opacity: 0.5 }} />
            )}
        </div>
        <div className="card-info">
          <h3>{pres.title || untitled}</h3>
          <p>{slides(pres.slideCount)} &middot; {formatDate(pres.updatedAt, locale)}</p>
          {shared && pres.ownerName && (
            <p style={{ fontSize: 11, margin: '2px 0 0' }}>{t('home.card.ownedBy', { name: pres.ownerName })}</p>
          )}
          {inTeam && (pres.creatorName || pres.folderName) && (
            <p style={{ fontSize: 11, margin: '2px 0 0' }}>
              {pres.creatorName && t('home.card.by', { name: pres.creatorName })}{pres.creatorName && pres.folderName && ' · '}{pres.folderName && t('home.card.inFolder', { folder: pres.folderName })}
            </p>
          )}
          {pres.locked && (
            <p className="card-locked" title={shared ? t('home.card.lockedShared') : t('home.card.lockedOwn')}>
              <Lock size={11} /> {t('home.card.readOnly')}
            </p>
          )}
        </div>
        <div className="card-actions">{deckActions(pres, { reload })}</div>
      </div>
    )
  }

  // target: { teamId, folderId } for a team's presentation; otherwise where
  // the dashboard is showing
  function handleOpenModal(target) {
    const where = target === undefined ? currentTarget() : target
    setCreateTarget(where)
    setForm({ title: '', theme: 'black', transition: 'slide', templateId: null })
    setTeamTemplates(null)
    if (where?.teamId) api.getTeamTemplates(where.teamId).then(setTeamTemplates, () => setTeamTemplates([]))
    setShowModal(true)
  }

  // A team presentation saved as one of the team's templates, for anyone in
  // the team to start from
  async function handleSaveTeamTemplate(e, pres) {
    e.stopPropagation()
    const title = window.prompt(t('home.teamTemplate.prompt'), t('home.teamTemplate.defaultName', { title: pres.title || untitled }))
    if (!title || !title.trim()) return
    try {
      await api.saveTeamTemplate(pres.teamId, pres.id, title.trim())
      alert(t('home.teamTemplate.saved', { title: title.trim() }))
    } catch (err) {
      alert(err.message)
    }
  }

  async function handleDeleteTeamTemplate(tmpl) {
    if (!window.confirm(t('home.teamTemplate.deleteConfirm', { title: tmpl.title }))) return
    try {
      await api.deleteTeamTemplate(tmpl.teamId, tmpl.id)
      setTeamTemplates(list => (list || []).filter(t => t.id !== tmpl.id))
      setForm(f => (f.templateId === tmpl.id ? { ...f, templateId: null } : f))
    } catch (err) {
      alert(err.message)
    }
  }

  if (initialSlug && !slugConsumed.current) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary, #0f0f1a)', color: 'var(--text-muted, #888)' }}>
        {t('home.common.loading')}
      </div>
    )
  }

  return (
    <div className="home-page">
      <div className="home-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <h1 className="home-logo"><Wordmark id="home" ink="var(--text-primary)" /><BetaBadge /></h1>
          <a href="/" target="_blank" rel="noopener noreferrer" title={t('home.header.landingTitle')} className="home-link">
            <ExternalLink size={12} /> {t('home.header.site')}
          </a>
          {isCloud && (
            <a href="/support" target="_blank" rel="noopener noreferrer" title={t('home.header.supportTitle')} className="home-link">
              <LifeBuoy size={12} /> {t('home.header.support')}
            </a>
          )}
          {planInfo?.isAdmin && (
            <a href="/admin" title={t('home.header.adminTitle')} className="home-link">
              <Gauge size={12} /> {t('home.header.admin')}
            </a>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            className="btn btn-secondary"
            onClick={onToggleTheme}
            title={theme === 'dark' ? t('home.header.lightTheme') : t('home.header.darkTheme')}
            style={{ padding: '6px 10px' }}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          {(teams.length > 0 || planInfo?.billing) && (
            <button className="btn btn-secondary" onClick={() => setTeamsOpen(true)}
              title={teams.length ? t('home.header.teamsTitle') : t('home.header.createTeamTitle')}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Users size={15} />
              {teams.length === 1 ? teams[0].name : t('home.header.teams')}
            </button>
          )}
          {!team && (
            <button className="btn btn-secondary" onClick={() => { setShowForkModal(true); setForkUrl(''); setForkBrowseResult(null); setForkError('') }}
              title={t('home.header.forkTitle')}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <GitFork size={15} />
              {t('home.header.fork')}
            </button>
          )}
          {(!team || canAddToTeam) && (<>
            <button className="btn btn-secondary" onClick={() => setShowBeamerModal(true)}
              title={team ? t('home.header.beamerTeamTitle', { team: team.name }) : t('home.header.beamerTitle')}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <FileCode size={15} />
              {t('home.header.fromBeamer')}
            </button>
            <button className="btn btn-primary" onClick={() => handleOpenModal()}
              title={team ? t('home.header.newTeamTitle', { team: team.name }) : ''}>
              <Plus size={16} />
              {t('home.header.newPresentation')}
            </button>
          </>)}
          {isCloud && (
            <AccountMenu onOpenAccount={() => setAccount(true)} onLanguage={api.setAccountLocale} items={[
              ...(planInfo?.billing ? [{ label: t('account.menu.manageSubscription'), icon: <span style={{ fontSize: 14 }}>&#x2699;</span>, onClick: openBillingModal }] : []),
              { label: t('account.menu.aboutYou'), icon: <User size={14} />, onClick: () => setSurvey('edit') },
              { label: t('account.menu.aiAccess'), icon: <Bot size={14} />, onClick: () => setAiAccess(true) },
              { label: t('account.menu.yourData'), icon: <Database size={14} />, onClick: () => setAccountData(true) },
              { label: t('account.menu.reportProblem'), icon: <Bug size={14} />, onClick: () => openReportProblem() },
            ]} />
          )}
        </div>
      </div>

      <div className="home-content">
       {/* An account its owner asked to delete, until the date or they keep it */}
       {isCloud && planInfo?.deletionScheduledAt && (
         <div className="home-note" role="status">
           {t('home.notes.deletion', { date: formatDay(planInfo.deletionScheduledAt) })}
           <button className="btn btn-primary home-note-btn" onClick={() => setAccountData(true)}>{t('home.notes.keepAccount')}</button>
         </div>
       )}
       {/* Pro earned through invite links (server/services/invite-rewards.js), until dismissed */}
       {isCloud && planInfo?.inviteRewards?.planExpiresAt && !rewardNoteHidden(planInfo.inviteRewards.planExpiresAt) && (
         <div className="home-note" role="status">
           {t('home.notes.rewardUntil', {
             date: formatDay(planInfo.inviteRewards.planExpiresAt),
             reason: planInfo.inviteRewards.joined > 0
               ? t(planInfo.inviteRewards.welcomed ? 'home.notes.rewardThanksWelcomed' : 'home.notes.rewardThanks', { count: planInfo.inviteRewards.joined })
               : t('home.notes.rewardGift'),
           })}
           {' '}{t('home.notes.rewardAdds', { time: planInfo.inviteRewards.days === 30 ? t('home.notes.rewardMonth') : t('home.notes.rewardDays', { count: planInfo.inviteRewards.days }) })}
           <button className="btn btn-secondary home-note-btn" onClick={() => {
             hideRewardNote(planInfo.inviteRewards.planExpiresAt)
             setPlanInfo(p => ({ ...p }))
           }}>{t('home.notes.gotIt')}</button>
         </div>
       )}
       {/* The sign-up questions, until they've answered one (not for guests or self-hosted) */}
       {isCloud && planInfo?.survey?.pending && (
         <div className="survey-banner" role="region" aria-label={t('home.notes.surveyLabel')}>
           <span><Trans k="home.notes.survey" components={{ b: <strong /> }} /></span>
           <button type="button" className="btn btn-primary" onClick={() => setSurvey('first')}>{t('home.notes.answer')}</button>
         </div>
       )}
       {teamSetup && (
         <div role="status" className="home-note">
           {teamSetup === 'waiting'
             ? t('home.notes.teamWaiting')
             : t('home.notes.teamSlow', { email: 'support@parallax-presentations.com' })}
         </div>
       )}
       <div className={teams.length ? 'home-spaces' : undefined}>
        {teams.length > 0 && (
          <nav className="spaces-nav" aria-label={t('home.sidebar.label')}>
            <button type="button" className={`spaces-item${!team ? ' active' : ''}`} aria-current={!team ? 'true' : undefined} onClick={() => setSpace('personal')}>
              <User size={14} /> <span>{t('home.sidebar.myPresentations')}</span>
            </button>
            <div className="spaces-heading">{t('home.sidebar.teams')}</div>
            {teams.map(t => (
              <button key={t.id} type="button" className={`spaces-item${team?.id === t.id ? ' active' : ''}`} aria-current={team?.id === t.id ? 'true' : undefined}
                onClick={() => { setSpace(t.id); setTeamFolder(null) }}>
                <Users size={14} /> <span>{t.name}</span>
              </button>
            ))}
          </nav>
        )}
        <div className="home-main" ref={mainRef} style={{ minWidth: 0 }}>
        {team ? (
          <TeamSpaceView team={team} folder={teamFolder} onFolder={setTeamFolder} reloadKey={teamReload}
            view={deckView} onView={setDeckView}
            renderCard={presentationCard} renderActions={deckActions} renderThumb={deckThumb}
            onOpenDeck={pres => onOpen(pres.id, false, pres.title)}
            onNew={folderId => handleOpenModal({ teamId: team.id, folderId })}
            onManage={() => setTeamsOpen(team.id)} />
        ) : (<>
        {atLimit && (
          <div className="home-note">
            {t('home.limit.note', { plan: planInfo.planName, count: planInfo.limits.maxPresentations })}
            {' '}{lockedCount > 0 ? t('home.limit.locked', { count: lockedCount }) : t('home.limit.newOne')}
            {planInfo.billing && (
              <button className="btn btn-primary home-note-btn" onClick={openBillingModal}>
                {t('home.limit.seePlans')}
              </button>
            )}
          </div>
        )}
        {loading ? (
          <>
            <h2>{t('home.decks.heading')}</h2>
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>{t('home.common.loading')}</div>
          </>
        ) : (
          <DeckBrowser
            rootName={t('home.decks.rootName')} folders={folders} decks={own}
            folderId={folder} onOpenFolder={setFolder}
            view={deckView} onView={setDeckView}
            canEditFolders canDeleteFolders canMoveDeck={canMoveDeck}
            onCreateFolder={async (name, parentId) => { const made = await api.createFolder(name, parentId); await loadFolders(); return made }}
            onUpdateFolder={async (id, change) => { await api.updateFolder(id, change); await loadFolders() }}
            onDeleteFolder={async id => { await api.deleteFolder(id); await Promise.all([loadFolders(), loadData()]) }}
            onMoveDeck={async (id, folderId) => { await api.moveDeck(id, { teamId: null, folderId }); await loadData() }}
            renderTile={presentationCard} renderActions={pres => deckActions(pres)} renderThumb={deckThumb}
            onOpenDeck={pres => onOpen(pres.id, false, pres.title)}
            onNew={folderId => handleOpenModal(folderId ? { folderId } : null)}
            emptyText={t('home.decks.emptyText')} />
        )}

        {shared.length > 0 && (
          <div style={{ marginTop: 40 }}>
            <DeckBrowser flat rootName={t('home.decks.sharedWithYou')} decks={shared} view={deckView}
              renderTile={presentationCard} renderActions={pres => deckActions(pres)} renderThumb={deckThumb}
              onOpenDeck={pres => onOpen(pres.id, false, pres.title)}
              ownerColumn={{ label: t('home.decks.owner'), value: pres => pres.ownerName || '' }} />
          </div>
        )}

        {/* My Templates Section */}
        <h2 style={{ marginTop: 40 }}>{t('home.templates.heading')}</h2>
        <div className="presentations-grid">
          <div className="new-card" onClick={handleCreateTemplate}>
            <Plus size={32} />
            <span>{t('home.templates.newTemplate')}</span>
          </div>

          {templates.map(tmpl => {
            const bgProp = cardBackground(tmpl)

            return (
              <div
                key={tmpl.id}
                className="presentation-card"
                onClick={() => onOpen(tmpl.id, true)}
              >
                <div className="card-preview" style={bgProp}>
                  {tileSlide(tmpl) && <DeckTile pres={tmpl} />}
                  <Layout size={24} style={{ position: 'absolute', top: 6, right: 6, opacity: 0.5 }} />
                </div>
                <div className="card-info">
                  <h3>{tmpl.title || t('home.templates.untitled')}</h3>
                  <p>{slides(tmpl.slideCount)} &middot; {formatDate(tmpl.updatedAt, locale)}</p>
                </div>
                <div className="card-actions">
                  <button
                    className="btn-icon"
                    title={t('home.templates.edit')}
                    onClick={(e) => { e.stopPropagation(); onOpen(tmpl.id, true) }}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    className="btn-icon"
                    title={t('home.templates.use')}
                    onClick={(e) => { e.stopPropagation(); handleCreateFromTemplate(tmpl.id) }}
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    className="btn-icon"
                    title={t('home.templates.delete')}
                    onClick={(e) => handleDeleteTemplate(e, tmpl.id)}
                    style={{ color: 'var(--danger)' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {/* Storage & File Browser Section (cloud mode) */}
        {isCloud && planInfo && planInfo.limits?.storageBytes && (
          <div style={{
            marginTop: 40, background: 'var(--bg-secondary)', border: '1px solid var(--border)',
            padding: '12px 16px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600 }}>
                <HardDrive size={15} style={{ color: 'var(--text-muted)' }} />
                {t('home.uploads.storage')}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {formatBytes(planInfo.storageUsed)} / {formatBytes(planInfo.limits.storageBytes)}
              </div>
            </div>
            <div style={{
              height: 6, background: 'var(--bg-primary)',
              overflow: 'hidden',
            }}>
              <div style={{
                height: '100%', transition: 'width 0.3s ease',
                width: `${Math.min(100, (planInfo.storageUsed / planInfo.limits.storageBytes) * 100)}%`,
                background: (planInfo.storageUsed / planInfo.limits.storageBytes) > 0.9
                  ? '#ef4444'
                  : (planInfo.storageUsed / planInfo.limits.storageBytes) > 0.7
                    ? '#f59e0b'
                    : 'var(--accent)',
              }} />
            </div>
          </div>
        )}
        {isCloud && (
          <>
            <div
              onClick={() => { if (!uploadsOpen) loadUploads(); setUploadsOpen(v => !v) }}
              style={{
                marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                cursor: 'pointer', userSelect: 'none',
              }}
            >
              <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <HardDrive size={18} /> {t('home.uploads.title')}
                <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-muted)' }}>
                  {t('home.uploads.count', { count: uploads.length })}
                </span>
              </h2>
              {uploadsOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </div>

            {uploadsOpen && (
              <div style={{
                marginTop: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                overflow: 'hidden',
              }}>
                <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Search size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                  <input
                    type="text"
                    placeholder={t('home.uploads.filter')}
                    value={uploadFilter}
                    onChange={e => setUploadFilter(e.target.value)}
                    style={{
                      flex: 1, background: 'none', border: 'none', outline: 'none',
                      color: 'var(--text-primary)', fontSize: 13, fontFamily: 'inherit',
                    }}
                  />
                  {uploadFilter && (
                    <button onClick={() => setUploadFilter('')} style={{
                      background: 'none', border: 'none', color: 'var(--text-muted)',
                      cursor: 'pointer', padding: 2, fontSize: 12,
                    }}>{t('home.uploads.clear')}</button>
                  )}
                </div>

                {filteredUploads.length === 0 ? (
                  <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                    {uploads.length === 0 ? t('home.uploads.none') : t('home.uploads.noMatch')}
                  </div>
                ) : (
                  <div style={{ maxHeight: 400, overflow: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                          <th style={{ padding: '8px 14px', textAlign: 'left', fontWeight: 600 }}>{t('home.uploads.file')}</th>
                          <th style={{ padding: '8px 14px', textAlign: 'left', fontWeight: 600 }}>{t('home.uploads.presentation')}</th>
                          <th style={{ padding: '8px 14px', textAlign: 'right', fontWeight: 600 }}>{t('home.uploads.size')}</th>
                          <th style={{ padding: '8px 14px', textAlign: 'right', fontWeight: 600 }}>{t('home.uploads.date')}</th>
                          <th style={{ padding: '8px 14px', textAlign: 'center', fontWeight: 600, width: 50 }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUploads.map(u => {
                          const Icon = fileIcon(u.contentType)
                          const isImage = u.contentType?.startsWith('image/')
                          const isVideo = u.contentType?.startsWith('video/')
                          return (
                            <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}
                              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                              onMouseLeave={e => e.currentTarget.style.background = 'none'}>
                              <td style={{ padding: '8px 14px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                  {isImage ? (
                                    <img src={u.url} alt="" style={{
                                      width: 36, height: 36, objectFit: 'cover',
                                      flexShrink: 0, background: 'var(--bg-primary)', border: '1px solid var(--border)',
                                    }} />
                                  ) : isVideo ? (
                                    <div style={{
                                      width: 36, height: 36, flexShrink: 0,
                                      background: 'var(--bg-primary)', border: '1px solid var(--border)',
                                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    }}>
                                      <Film size={16} style={{ color: 'var(--text-muted)' }} />
                                    </div>
                                  ) : (
                                    <div style={{
                                      width: 36, height: 36, flexShrink: 0,
                                      background: 'var(--bg-primary)', border: '1px solid var(--border)',
                                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    }}>
                                      <Icon size={16} style={{ color: 'var(--text-muted)' }} />
                                    </div>
                                  )}
                                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 200 }}
                                    title={u.name}>{u.name}</span>
                                </div>
                              </td>
                              <td style={{ padding: '8px 14px', color: 'var(--text-muted)' }}>
                                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block', maxWidth: 180 }}
                                  title={u.presentationTitle || '—'}>{u.presentationTitle || '—'}</span>
                              </td>
                              <td style={{ padding: '8px 14px', textAlign: 'right', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                                {formatBytes(u.size)}
                              </td>
                              <td style={{ padding: '8px 14px', textAlign: 'right', whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>
                                {formatDate(u.createdAt, locale)}
                              </td>
                              <td style={{ padding: '8px 14px', textAlign: 'center' }}>
                                <button
                                  onClick={() => handleDeleteUpload(u.id)}
                                  disabled={deletingUploadId === u.id}
                                  title={t('home.uploads.delete')}
                                  style={{
                                    background: 'none', border: 'none', cursor: 'pointer',
                                    color: deletingUploadId === u.id ? 'var(--text-muted)' : 'var(--danger, #ef4444)',
                                    padding: 4, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  }}
                                >
                                  {deletingUploadId === u.id
                                    ? <Loader size={14} style={{ animation: 'spin 1s linear infinite' }} />
                                    : <Trash2 size={14} />
                                  }
                                </button>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        )}
        </>)}
        </div>
       </div>
      </div>

      {movingDeck && (
        <MoveDeckModal deck={movingDeck} teams={teams} you={planInfo?.id}
          onClose={() => setMovingDeck(null)}
          onMoved={() => { setMovingDeck(null); loadData(); setTeamReload(k => k + 1) }} />
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 560 }}>
            <h2>{createTarget?.teamId
              ? t('home.create.inPlace', { name: teams.find(tm => tm.id === createTarget.teamId)?.name || t('home.create.theTeam') })
              : createTarget?.folderId
                ? t('home.create.inPlace', { name: folders.find(f => f.id === createTarget.folderId)?.name || t('home.create.theFolder') })
                : t('home.create.title')}</h2>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>{t('home.create.titleLabel')}</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder={t('home.create.titlePlaceholder')}
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  autoFocus
                />
              </div>

              {/* Template selector */}
              <div className="form-group">
                <label>{t('home.create.startFrom')}</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 4 }}>
                  <button
                    type="button"
                    onClick={() => setForm(f => ({ ...f, templateId: null }))}
                    style={{
                      padding: '10px 8px', background: !form.templateId ? 'var(--accent)' : 'var(--bg-card)',
                      border: '2px solid ' + (!form.templateId ? 'var(--accent)' : 'var(--border)'),
                      cursor: 'pointer', color: !form.templateId ? 'white' : 'var(--text-primary)',
                      fontSize: 12, fontWeight: 500, textAlign: 'center',
                    }}
                  >
                    {t('home.create.blank')}
                  </button>
                  {[...templates, ...(createTarget?.teamId ? teamTemplates || [] : [])].map(tmpl => (
                    <div key={tmpl.id} style={{ position: 'relative' }}>
                    <button
                      type="button"
                      title={tmpl.teamId ? (tmpl.creatorName ? t('home.teamTemplate.titleFrom', { name: tmpl.creatorName }) : t('home.teamTemplate.title')) : undefined}
                      onClick={() => setForm(f => ({
                        ...f,
                        templateId: tmpl.id,
                        theme: tmpl.theme || f.theme,
                        transition: tmpl.transition || f.transition,
                      }))}
                      style={{
                        width: '100%', height: '100%',
                        padding: '6px 8px', textAlign: 'center', cursor: 'pointer',
                        background: form.templateId === tmpl.id ? 'var(--accent)' : 'var(--bg-card)',
                        border: '2px solid ' + (form.templateId === tmpl.id ? 'var(--accent)' : 'var(--border)'),
                        color: form.templateId === tmpl.id ? 'white' : 'var(--text-primary)',
                        fontSize: 11, fontWeight: 500, overflow: 'hidden',
                      }}
                    >
                      <div style={{
                        height: 28, marginBottom: 4,
                        ...cardBackground(tmpl),
                      }} />
                      {tmpl.teamId && <Users size={10} style={{ marginRight: 4, verticalAlign: '-1px' }} aria-label={t('home.teamTemplate.label')} />}
                      {tmpl.title}
                    </button>
                    {tmpl.teamId && canDeleteTeamTemplate(tmpl) && (
                      <button type="button" className="btn-icon template-remove" title={t('home.teamTemplate.deleteTitle', { title: tmpl.title })}
                        aria-label={t('home.teamTemplate.deleteLabel', { title: tmpl.title })} onClick={() => handleDeleteTeamTemplate(tmpl)}>
                        <X size={11} />
                      </button>
                    )}
                    </div>
                  ))}
                </div>
              </div>

              {!form.templateId && (
                <>
                  {/* The themes as pictures, Black chosen, so Create alone skips them */}
                  <div className="form-group">
                    <label id="new-theme-label">{t('home.create.theme')}</label>
                    <div style={{ maxHeight: 260, overflowY: 'auto', padding: 2 }}>
                      <ThemeGallery value={form.theme} onChange={th => { tickStep('theme'); setForm(f => ({ ...f, theme: th })) }} columns={4} width={100} label={t('home.create.theme')} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>{t('home.create.transition')}</label>
                    <select
                      className="form-select"
                      value={form.transition}
                      onChange={e => setForm(f => ({ ...f, transition: e.target.value }))}
                    >
                      {TRANSITIONS.map(tr => (
                        <option key={tr} value={tr}>{t(`home.create.transitions.${tr}`)}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  {t('home.common.cancel')}
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? t('home.create.creating') : t('home.create.create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {teamsOpen && teamsLoaded && (teams.length > 0 || planInfo?.billing) && (
        <TeamsModal teams={teams} initialTeamId={typeof teamsOpen === 'string' ? teamsOpen : null} billing={!!planInfo?.billing}
          onChange={loadTeams} onClose={() => setTeamsOpen(false)} />
      )}

      {showBeamerModal && (
        <BeamerImportModal mode="new" onCreate={handleCreateFromBeamer} onClose={() => setShowBeamerModal(false)} />
      )}

      {/* Fork from Git modal */}
      {showForkModal && (
        <div className="modal-overlay" onClick={() => setShowForkModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 560 }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <GitFork size={20} /> {t('home.fork.title')}
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 16px' }}>
              {t('home.fork.intro')}
            </p>
            <form onSubmit={handleForkBrowse}>
              <div className="form-group">
                <label>{t('home.fork.repoUrl')}</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="https://github.com/owner/repo"
                    value={forkUrl}
                    onChange={e => setForkUrl(e.target.value)}
                    autoFocus
                    style={{ flex: 1 }}
                  />
                  <button type="submit" className="btn btn-primary" disabled={forkBrowsing || !forkUrl.trim()}
                    style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6 }}>
                    {forkBrowsing ? <><Loader size={14} style={{ animation: 'spin 1s linear infinite' }} /> {t('home.fork.scanning')}</> : t('home.fork.browse')}
                  </button>
                </div>
              </div>
            </form>

            {forkError && (
              <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', padding: '8px 12px', fontSize: 13, color: '#f87171', marginTop: 8 }}>
                {forkError}
              </div>
            )}

            {forkBrowseResult && (
              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                  <Trans k="home.fork.found" vars={{ count: forkBrowseResult.presentations.length, repo: `${forkBrowseResult.owner}/${forkBrowseResult.repo}` }}
                    components={{ repo: <strong /> }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 300, overflow: 'auto' }}>
                  {forkBrowseResult.presentations.map(p => (
                    <div key={p.folder} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      background: 'var(--bg-primary)', border: '1px solid var(--border)',
                      padding: '10px 14px',
                    }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600 }}>{p.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {slides(p.slideCount)} &middot; {p.folder}/
                        </div>
                      </div>
                      <button
                        className="btn btn-primary"
                        onClick={() => handleFork(p.folder)}
                        disabled={forkingFolder !== null}
                        style={{ fontSize: 12, padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 6 }}
                      >
                        {forkingFolder === p.folder
                          ? <><Loader size={13} style={{ animation: 'spin 1s linear infinite' }} /> {t('home.fork.forking')}</>
                          : <><GitFork size={13} /> {t('home.fork.fork')}</>
                        }
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="modal-footer" style={{ marginTop: 16 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForkModal(false)}>
                {t('home.common.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Billing modal */}
      {survey && <SignupSurvey firstTime={survey === 'first'} onClose={closeSurvey} />}
      {aiAccess && <AiTokensModal onClose={() => setAiAccess(false)} />}
      {account && <AccountModal notice={account === true ? null : account} onClose={() => setAccount(null)} />}
      {accountData && (
        <AccountDataModal onClose={() => setAccountData(false)}
          onChanged={at => setPlanInfo(p => (p ? { ...p, deletionScheduledAt: at } : p))}
          onManageTeams={id => { setAccountData(false); setTeamsOpen(id) }} />
      )}

      {showBillingModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }} onClick={() => setShowBillingModal(false)}>
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', padding: 28, width: 400, maxWidth: '90vw', boxShadow: '0 24px 80px rgba(0,0,0,0.5)' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 20px', fontSize: 18, fontWeight: 700 }}>{t('home.billing.title')}</h3>

            {billingLoading ? (
              <div style={{ color: 'var(--text-muted)', padding: '20px 0', textAlign: 'center' }}>{t('home.common.loading')}</div>
            ) : (
              <>
                {/* Current plan */}
                <div style={{ background: 'var(--bg-primary)', padding: 16, marginBottom: 16, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{t('home.billing.currentPlan')}</span>
                    <span style={{
                      fontSize: 11, fontWeight: 700, padding: '3px 10px', textTransform: 'uppercase',
                      background: planInfo?.plan !== 'free' ? 'var(--accent-wash)' : 'var(--bg-hover)',
                      color: planInfo?.plan !== 'free' ? 'var(--accent-light)' : 'var(--text-muted)',
                    }}>{planInfo?.planName || planInfo?.plan || 'Free'}</span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {planSummary(planInfo?.limits).map(line => <div key={line}>{line}</div>)}
                  </div>
                  {billingStatus?.active && billingStatus.currentPeriodEnd && (
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
                      {billingStatus.cancelAtPeriodEnd
                        ? t('home.billing.cancelsOn', { date: new Date(billingStatus.currentPeriodEnd).toLocaleDateString(locale) })
                        : t('home.billing.renewsOn', { date: new Date(billingStatus.currentPeriodEnd).toLocaleDateString(locale) })
                      }
                    </div>
                  )}
                </div>

                {/* Usage */}
                <div style={{ background: 'var(--bg-primary)', padding: 16, marginBottom: 20, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>{t('home.billing.usage')}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span>{t('home.billing.presentations')}</span>
                      <span>{planInfo?.presentationCount || 0}{planInfo?.limits?.maxPresentations ? ` / ${planInfo.limits.maxPresentations}` : ''}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>{t('home.billing.storage')}</span>
                      <span>{formatBytes(planInfo?.storageUsed || 0)}{planInfo?.limits?.storageBytes ? ` / ${formatSize(planInfo.limits.storageBytes)}` : ''}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                {!billingStatus?.active && plansForSale.some(p => p.id !== planInfo?.plan) && (() => {
                  // The education price, for a verified school email (taken off at checkout)
                  const edu = discounts?.education?.eligible ? discounts.education : null
                  return (
                    <>
                      {edu && (
                        <p className="billing-note" role="status">
                          {t('home.billing.educationPrice', { discount: discountText(edu), domain: edu.domain })}
                        </p>
                      )}
                      <div style={{ display: 'grid', gap: 8, marginBottom: 8 }}>
                        {plansForSale.filter(p => p.id !== planInfo?.plan).flatMap(p => (p.prices?.length ? p.prices : [null]).map(price => (
                          <button key={`${p.id}-${price?.priceId || ''}`} onClick={() => handleUpgrade(p.id, price?.priceId)} title={planSummary(p).join(' · ')}
                            style={{ padding: '10px 16px', border: 'none', background: price?.interval === 'year' ? 'none' : 'var(--accent)', color: price?.interval === 'year' ? 'var(--text-primary)' : '#fff', outline: price?.interval === 'year' ? '1px solid var(--accent)' : 'none', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                            {t('home.billing.upgrade', { plan: p.name, price: price && price.amountCents != null ? priceText(edu ? discountedPrice(price, edu) : price) : price?.interval === 'year' ? t('home.billing.yearly') : p.priceLabel || t('home.billing.monthly') })}
                          </button>
                        )))}
                      </div>
                      {!edu && discounts?.education && (
                        <p className="billing-note">
                          {t('home.billing.educationHint', { discount: discountText(discounts.education) })}
                        </p>
                      )}
                      {!edu && discounts?.promotionCodes && <p className="billing-note">{t('home.billing.promoCode')}</p>}
                    </>
                  )
                })()}
                <div style={{ display: 'flex', gap: 8 }}>
                  {!billingStatus?.active ? null : billingStatus.cancelAtPeriodEnd ? (
                    <button onClick={handleResumeSubscription} style={{ flex: 1, padding: '10px 16px', border: 'none', background: 'var(--accent)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                      {t('home.billing.resume')}
                    </button>
                  ) : (
                    <button onClick={handleCancelSubscription} style={{ flex: 1, padding: '10px 16px', border: '1px solid var(--border)', background: 'none', color: 'var(--text-secondary)', fontSize: 14, cursor: 'pointer' }}>
                      {t('home.billing.cancelRenewal')}
                    </button>
                  )}
                  {billingStatus?.active && (
                    <button onClick={handleManageBilling} title={t('home.billing.manageTitle')} style={{ padding: '10px 16px', border: '1px solid var(--border)', background: 'none', color: 'var(--text-primary)', fontSize: 14, cursor: 'pointer' }}>
                      {t('home.billing.manage')}
                    </button>
                  )}
                  <button onClick={() => setShowBillingModal(false)} style={{ padding: '10px 16px', border: '1px solid var(--border)', background: 'none', color: 'var(--text-secondary)', fontSize: 14, cursor: 'pointer' }}>
                    {t('home.common.close')}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
