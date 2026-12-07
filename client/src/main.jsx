import React from 'react'
import ReactDOM from 'react-dom/client'
import { AuthProvider, authProvider, useSession } from './auth'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary'
import { I18nProvider } from './i18n'
import { ReportProblemHost } from './components/ReportProblem'
import './index.css'
// The themes' stylesheets, scoped to their slides (utils/themeCss.js)
import './themes/bauhaus.css'
import './themes/pixel.css'
import './themes/mission.css'
import './themes/turin.css'
import './themes/gutter.css'
import './themes/lemma.css'
import './themes/beamline.css'
import './themes/kourou.css'
import './themes/ledger.css'
import './themes/preprint.css'
import './themes/transit.css'
import './themes/trace.css'
import './themes/prompt.css'
import './themes/zenith.css'
import './themes/quincunx.css'
import './themes/partition.css'
import './themes/holdout.css'
import './themes/separatrix.css'
import './themes/runlevel.css'
import './themes/fanout.css'
import './themes/cell.css'
import './themes/graticule.css'
import './themes/eigenstate.css'
import './themes/mise.css'
import './themes/valence.css'
import './themes/quadrille.css'
import './themes/inspiral.css'
import './themes/parti.css'
import './themes/downforce.css'
import './themes/parallax.css'
import './themes/parallax-dark.css'
import './themes/fabrica.css'
import './themes/manifest.css'
import './themes/regolith.css'
import './themes/equilibrium.css'
import './themes/overtone.css'
import './themes/sheaf.css'
import './themes/cycloid.css'
import './themes/blockfall.css'
import './themes/veduta.css'
import './themes/aporia.css'
import './themes/stretto.css'
import './themes/datum.css'
import './themes/latent.css'
import 'katex/dist/katex.min.css'
// \ce and \pu (chemical equations and units) for every KaTeX the editor
// draws; decks load the same extension (generateHTML.js)
import 'katex/contrib/mhchem'
import { addLatinModernFaces } from './utils/latinModern'
import { svgLabelsRuntime } from './utils/svgLabels'

// 'Latin Modern Roman', as decks draw it
addLatinModernFaces()
// Diagrams' math labels where they belong in Safari; decks run the same
svgLabelsRuntime(window)

// The report dialog's host sits outside the crash screen's boundary, so a
// crash can still open it. A guest (/try) or a signed-out visitor is asked
// for an email to answer.
function CloudReportHost() {
  const { signedIn } = useSession()
  return <ReportProblemHost signedIn={signedIn && window.location.pathname !== '/try'} />
}

function Root() {
  // Cloud: Clerk or Better Auth signs people in (auth/)
  if (authProvider()) {
    return (
      <AuthProvider>
        <ErrorBoundary><App /></ErrorBoundary>
        <CloudReportHost />
      </AuthProvider>
    )
  }
  return (
    <>
      <ErrorBoundary><App /></ErrorBoundary>
      <ReportProblemHost />
    </>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <I18nProvider><Root /></I18nProvider>
  </React.StrictMode>,
)
