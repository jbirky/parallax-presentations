import { useState, useEffect, useLayoutEffect } from 'react'
import { useAuth, SignIn, SignedIn, SignedOut } from '@clerk/clerk-react'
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
import { setTokenGetter } from './utils/api'
import { chosenTheme, defaultTheme, saveTheme, themeSurface } from './utils/theme'
import BetaBadge from './components/BetaBadge'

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

function TokenBridge() {
  const { getToken } = useAuth()
  useEffect(() => { setTokenGetter(() => getToken()) }, [getToken])
  return null
}

// Signing in from an invite link, a plugin's Install button, or a template's
// Use this template comes back to it
function SignInPage() {
  const invited = !!inviteToken() || !!teamInviteToken()
  const installing = !invited && !!pluginToInstall()
  const forking = !invited && !installing && !!templateToUse()
  const comeBack = invited || installing || forking
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 32,
      background: 'var(--bg-primary, #0f0f1a)',
    }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: 36, fontWeight: 700, color: 'var(--text-primary, #fff)', margin: 0, cursor: 'pointer' }}
            onClick={() => { window.location.href = '/' }}>
          <span style={{ color: 'var(--accent, #6366f1)' }}>P</span>arallax<BetaBadge />
        </h1>
        <p style={{ color: 'var(--text-muted, #888)', marginTop: 8, fontSize: 15 }}>
          {invited ? 'Sign in to accept the invitation' : installing ? 'Sign in to install the plugin' : forking ? 'Sign in or sign up to use the template' : 'Sign in to create and manage presentations'}
        </p>
      </div>
      <SignIn routing="hash" afterSignInUrl={comeBack ? window.location.pathname : '/dashboard'} afterSignUpUrl={comeBack ? window.location.pathname : undefined} appearance={{
        variables: { colorPrimary: '#6366f1', colorBackground: '#2a2a3e', colorText: '#f0f0f0', colorInputBackground: '#3a3a52', colorInputText: '#f0f0f0' },
        elements: { socialButtonsBlockButton: { backgroundColor: '#ffffff', color: '#1a1a2e', borderColor: '#e0e0e0' } },
      }} />
      <button onClick={() => { window.location.href = '/' }}
        style={{ color: 'var(--text-muted)', fontSize: 13, background: 'none', border: 'none', cursor: 'pointer' }}>
        &larr; Back to home
      </button>
    </div>
  )
}

// The landing page is outside the sign-in gate; theme and onToggleTheme are
// its light/dark toggle's
function AuthGateCloud({ children, theme, onToggleTheme }) {
  const path = window.location.pathname
  const isLanding = path === '/' || path === ''
  const isSignIn = path === '/sign-in'

  return (
    <>
      <TokenBridge />
      {isLanding ? (
        <LandingPage onSignIn={() => { window.location.href = '/sign-in' }} theme={theme} onToggleTheme={onToggleTheme} />
      ) : isSignIn ? (
        <>
          <SignedOut><SignInPage /></SignedOut>
          <SignedIn>{(() => { window.location.href = '/dashboard'; return null })()}</SignedIn>
        </>
      ) : (
        <>
          <SignedOut><SignInPage /></SignedOut>
          <SignedIn>{children}</SignedIn>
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
      }
    }
    check()
    window.addEventListener('hashchange', check)
    return () => window.removeEventListener('hashchange', check)
  }, [])

  useEffect(() => {
    const handler = () => {
      const path = window.location.pathname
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
