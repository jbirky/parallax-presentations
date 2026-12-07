import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { SignedIn, SignedOut } from './auth'
import SignInPageView from './auth/SignInPage'
import { oauthQuery } from './auth/betterAuth'
import OAuthConsent from './pages/OAuthConsent'
import HomePage from './pages/HomePage'
import EditorPage from './pages/EditorPage'
import LandingPage from './pages/LandingPage'
import GuestPage from './pages/GuestPage'
import TemplateUsePage from './pages/TemplateUsePage'
import AdminPage from './pages/AdminPage'
import InvitePage from './pages/InvitePage'
import TeamJoinPage from './pages/TeamJoinPage'
import PluginInstallPage from './pages/PluginInstallPage'
import DocsPage from './components/DocsPage'
import AgreementGate from './components/AgreementGate'
import { chosenTheme, defaultTheme, saveTheme, themeSurface } from './utils/theme'
import BetaBadge from './components/BetaBadge'
import { isLandingPath } from './i18n'

const isCloud = import.meta.env.VITE_PARALLAX_MODE === 'cloud'

// /invite/<token>: a presentation's invite link (cloud only)
const inviteToken = () => (isCloud && window.location.pathname.match(/^\/invite\/([0-9a-f-]{36})$/i)?.[1]) || null
// /teams/join/<token>: a team's invite link (cloud only)
const teamInviteToken = () => (isCloud && window.location.pathname.match(/^\/teams\/join\/([A-Za-z0-9_-]{43})$/)?.[1]) || null
// /plugins/<slug>/install, from a plugin's page in the gallery
const pluginToInstall = () => (isCloud && window.location.pathname.match(/^\/plugins\/([a-z0-9][a-z0-9_-]{0,63})\/install$/)?.[1]) || null
// /templates/<slug>/use, from Use this template on the landing page
const templateToUse = () => (isCloud && window.location.pathname.match(/^\/templates\/([a-z0-9-]{1,64})\/use$/)?.[1]) || null

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'untitled'
}

// Signing in from an invite link, a plugin's Install button, or a template's
// Use this template comes back to it
function SignInPage() {
  const invited = !!inviteToken() || !!teamInviteToken()
  const installing = !invited && !!pluginToInstall()
  const forking = !invited && !installing && !!templateToUse()
  const comeBack = invited || installing || forking
  // An AI app signing in to Parallax (Better Auth's MCP sign-in, server/auth)
  const forApp = !!oauthQuery()
  return (
    <SignInPageView
      returnTo={comeBack ? window.location.pathname : '/dashboard'}
      message={forApp ? 'Sign in to connect an AI app to your Parallax account' : invited ? 'Sign in to accept the invitation' : installing ? 'Sign in to install the plugin' : forking ? 'Sign in or sign up to use the template' : 'Sign in to create and manage presentations'} />
  )
}

// Leaves for href once rendered: only when its gate lets it through
function GoTo({ href }) {
  useEffect(() => { window.location.replace(href) }, [href])
  return null
}

// The landing page is outside the sign-in gate; theme and onToggleTheme are
// its light/dark toggle's
function AuthGateCloud({ children, theme, onToggleTheme }) {
  const path = window.location.pathname
  const isLanding = isLandingPath(path)
  const isSignIn = path === '/sign-in'

  return (
    <>
      {isLanding ? (
        <LandingPage onSignIn={() => { window.location.href = '/sign-in' }} theme={theme} onToggleTheme={onToggleTheme} />
      ) : isSignIn && oauthQuery() ? (
        // An AI app asking someone to sign in: even if already signed in
        <SignInPage />
      ) : isSignIn ? (
        <>
          <SignedOut><SignInPage /></SignedOut>
          <SignedIn><GoTo href="/dashboard" /></SignedIn>
        </>
      ) : (
        <>
          <SignedOut><SignInPage /></SignedOut>
          {/* The terms and privacy policy, agreed to before anything else */}
          <SignedIn><AgreementGate>{children}</AgreementGate></SignedIn>
        </>
      )}
    </>
  )
}

function AuthGateSelfHosted({ children }) {
  return children
}

const AuthGate = isCloud ? AuthGateCloud : AuthGateSelfHosted

function DocsOverlay({ onClose, initialPage }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'rgba(15,15,30,0.95)', backdropFilter: 'blur(12px)' }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}><span style={{ color: 'var(--accent)' }}>P</span>arallax<BetaBadge /> Docs</div>
        <button onClick={onClose} style={{ background: 'none', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 6, padding: '6px 14px', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: 13 }}>Back to app</button>
      </nav>
      {/* A flex box, so the docs fill its height and their sidebar and page scroll on their own */}
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex' }}>
        <DocsPage initialPage={initialPage} />
      </div>
    </div>
  )
}

export default function App() {
  const [page, setPage] = useState('home')
  const [presentationId, setPresentationId] = useState(null)
  const [isTemplate, setIsTemplate] = useState(false)
  // See utils/theme.js
  const [surface] = useState(() => themeSurface(isCloud))
  const [chosen, setChosen] = useState(() => chosenTheme(surface, { isCloud }))
  const theme = chosen || defaultTheme(isCloud)
  const [docsOverlay, setDocsOverlay] = useState(null)
  const [initialSlug, setInitialSlug] = useState(() => {
    const path = window.location.pathname
    const match = path.match(/^\/dashboard\/(.+)/)
    return match ? decodeURIComponent(match[1]) : null
  })

  // Before the first paint, so the page doesn't show the other theme first
  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const pickTheme = next => {
    setChosen(next)
    saveTheme(surface, next)
  }

  useEffect(() => {
    const check = () => {
      const hash = window.location.hash
      if (hash.startsWith('#docs')) {
        const p = hash.replace('#docs/', '').replace('#docs', '')
        setDocsOverlay(p && p.includes('/') ? p : 'guide/getting-started')
      } else {
        // Back, past the first docs page
        setDocsOverlay(null)
      }
    }
    check()
    window.addEventListener('hashchange', check)
    return () => window.removeEventListener('hashchange', check)
  }, [])

  // The path, and whether the docs were open, as last drawn
  const shown = useRef({})
  useEffect(() => { shown.current = { path: window.location.pathname, docs: !!docsOverlay } })

  useEffect(() => {
    const handler = () => {
      const path = window.location.pathname
      // The docs changing the # alone: the page under them stays as it is,
      // not left and loaded again
      if (path === shown.current.path && (window.location.hash.startsWith('#docs') || shown.current.docs)) return
      const match = path.match(/^\/dashboard\/(.+)/)
      if (match) {
        setInitialSlug(decodeURIComponent(match[1]))
        setPage('home')
        setPresentationId(null)
        setIsTemplate(false)
      } else {
        setPage('home')
        setPresentationId(null)
        setIsTemplate(false)
      }
    }
    window.addEventListener('popstate', handler)
    return () => window.removeEventListener('popstate', handler)
  }, [])

  const closeDocs = () => { setDocsOverlay(null); window.location.hash = '' }

  const openEditor = (id, template = false, title = '') => {
    setPresentationId(id)
    setIsTemplate(template)
    setPage('editor')
    setInitialSlug(null)
    if (title && !template) {
      const targetPath = `/dashboard/${slugify(title)}`
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ presentationId: id }, '', targetPath)
      }
    }
  }

  const goHome = () => {
    setPage('home')
    setPresentationId(null)
    setIsTemplate(false)
    window.history.pushState(null, '', '/dashboard')
  }

  // Guest mode: the editor without an account, outside the sign-in gate
  if (isCloud && window.location.pathname === '/try') {
    return (
      <>
        <GuestPage theme={theme} onThemeChange={pickTheme} />
        {docsOverlay && <DocsOverlay onClose={closeDocs} initialPage={docsOverlay} />}
      </>
    )
  }

  const installSlug = page === 'home' ? pluginToInstall() : null
  if (installSlug) {
    return (
      <AuthGate>
        <PluginInstallPage slug={installSlug} />
      </AuthGate>
    )
  }

  const forkSlug = page === 'home' ? templateToUse() : null
  if (forkSlug) {
    return (
      <AuthGate>
        <TemplateUsePage slug={forkSlug} onOpen={(id, title) => openEditor(id, false, title)} />
      </AuthGate>
    )
  }

  const invite = page === 'home' ? inviteToken() : null
  if (invite) {
    return (
      <AuthGate>
        <InvitePage token={invite} onOpen={(id, title) => openEditor(id, false, title)} />
        {docsOverlay && <DocsOverlay onClose={closeDocs} initialPage={docsOverlay} />}
      </AuthGate>
    )
  }

  const teamInvite = page === 'home' ? teamInviteToken() : null
  if (teamInvite) {
    return (
      <AuthGate>
        <TeamJoinPage token={teamInvite} />
      </AuthGate>
    )
  }

  // An AI app asking to use the account (Better Auth's MCP sign-in)
  if (isCloud && window.location.pathname === '/oauth/consent') {
    return (
      <AuthGate>
        <OAuthConsent />
      </AuthGate>
    )
  }

  if (isCloud && window.location.pathname === '/admin') {
    return (
      <AuthGate>
        <AdminPage theme={theme} onToggleTheme={() => pickTheme(theme === 'dark' ? 'light' : 'dark')} />
      </AuthGate>
    )
  }

  return (
    <AuthGate theme={theme} onToggleTheme={() => pickTheme(theme === 'dark' ? 'light' : 'dark')}>
      {page === 'home'
        ? <HomePage onOpen={openEditor} theme={theme} onToggleTheme={() => pickTheme(theme === 'dark' ? 'light' : 'dark')} initialSlug={initialSlug} />
        : <EditorPage presentationId={presentationId} isTemplate={isTemplate} onGoHome={goHome} theme={theme} onThemeChange={pickTheme} />
      }
      {docsOverlay && <DocsOverlay onClose={closeDocs} initialPage={docsOverlay} />}
    </AuthGate>
  )
}
