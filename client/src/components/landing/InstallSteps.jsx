// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// How to install the desktop app (the landing page’s Install tab, #install): a tab for
// each platform, the visitor's own first, with the steps from
// docs/guide/installation.md (change the two together). On Linux, the APT
// or RPM repository at pkg.parallax-presentations.com for each family of
// distributions (.github/workflows/release.yml publishes them), and the
// AppImage for the rest. The downloads are on the latest GitHub release,
// whose files carry the version in their names, so the buttons open that
// release rather than a file.

import { useState } from 'react'
import { ArrowRight, Check, Copy } from 'lucide-react'
import { track } from '../../utils/analytics'
import { useT, Trans } from '../../i18n'

const RELEASE = 'https://github.com/jbirky/parallax-presentations/releases/latest'
const PKG = 'https://pkg.parallax-presentations.com'
const GUIDE = '#docs/guide/installation'

export const PLATFORMS = [
  { id: 'mac', label: 'macOS' },
  { id: 'windows', label: 'Windows' },
  { id: 'linux', label: 'Linux' },
]

// A package manager's setup for each family, and the AppImage for the rest
// (their names and notes: landing.installSteps.distros.<id>)
export const DISTROS = [
  {
    id: 'apt',
    code: `sudo curl -fsSLo /etc/apt/sources.list.d/parallax.sources \\\n  ${PKG}/apt/parallax.sources\nsudo apt update\nsudo apt install parallax`,
  },
  {
    id: 'dnf',
    code: `sudo curl -fsSLo /etc/yum.repos.d/parallax.repo \\\n  ${PKG}/rpm/parallax.repo\nsudo dnf install parallax`,
  },
  {
    id: 'zypper',
    code: `sudo zypper addrepo ${PKG}/rpm/parallax.repo\nsudo zypper install parallax`,
  },
  { id: 'appimage', code: 'chmod +x Parallax-*.AppImage\n./Parallax-*.AppImage' },
]

// The visitor's platform, from the browser; a phone or anything unknown gets macOS
export function visitorPlatform(nav = typeof navigator === 'undefined' ? {} : navigator) {
  const p = `${nav.userAgentData?.platform || ''} ${nav.platform || ''} ${nav.userAgent || ''}`.toLowerCase()
  if (/android|iphone|ipad|mac/.test(p)) return 'mac'
  if (p.includes('win')) return 'windows'
  if (/linux|x11|cros/.test(p)) return 'linux'
  return 'mac'
}

function Code({ code, what }) {
  const t = useT()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    track('install-copy', { what })
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* the commands are there to select */ }
  }
  return (
    <div className="lp-install-code">
      <pre><code>{code}</code></pre>
      <button type="button" onClick={copy} aria-label={copied ? t('common.copied') : t('landing.installSteps.copyCommands')} title={t('common.copy')}>
        {copied ? <Check size={15} /> : <Copy size={15} />}
      </button>
    </div>
  )
}

const Download = ({ platform, children }) => (
  <a className="lp-btn primary" href={RELEASE} target="_blank" rel="noopener noreferrer" onClick={() => track('download', { platform })}>
    {children} <ArrowRight size={16} />
  </a>
)

export default function InstallSteps() {
  const t = useT()
  const T = (k, more) => <Trans k={`landing.installSteps.${k}`} components={{ code: <code />, b: <b />, b2: <b />, b3: <b />, ...more }} />
  const [platform, setPlatform] = useState(visitorPlatform)
  const [distro, setDistro] = useState('apt')
  const linux = DISTROS.find(d => d.id === distro)

  return (
    <div className="lp-install">
      <div className="lp-install-tabs" role="group" aria-label={t('landing.installSteps.showFor')}>
        {PLATFORMS.map(p => (
          <button key={p.id} type="button" aria-pressed={platform === p.id} onClick={() => { track('install-platform', { platform: p.id }); setPlatform(p.id) }}>{p.label}</button>
        ))}
      </div>

      <div className="lp-install-panel">
        {platform === 'mac' && (<>
          <ol>
            <li>{T('mac.0')}</li>
            <li>{T('mac.1')}</li>
            <li>{T('mac.2')}</li>
          </ol>
          <div className="lp-install-row"><Download platform="mac">{t('landing.installSteps.downloadMac')}</Download></div>
        </>)}

        {platform === 'windows' && (<>
          <ol>
            <li>{T('windows.0')}</li>
            <li>{T('windows.1')}</li>
          </ol>
          <div className="lp-install-row"><Download platform="windows">{t('landing.installSteps.downloadWindows')}</Download></div>
        </>)}

        {platform === 'linux' && (<>
          <div className="lp-install-distros" role="group" aria-label={t('landing.installSteps.yourDistro')}>
            {DISTROS.map(d => (
              <button key={d.id} type="button" aria-pressed={distro === d.id} onClick={() => { track('install-distro', { distro: d.id }); setDistro(d.id) }}>{t(`landing.installSteps.distros.${d.id}.label`)}</button>
            ))}
          </div>
          {linux.id === 'appimage' ? (<>
            <p>{T('appimage')}</p>
            <Code code={linux.code} what="appimage" />
            <p className="lp-install-note">{T('appimageNote')}</p>
            <div className="lp-install-row"><Download platform="linux">{t('landing.installSteps.downloadAppImage')}</Download></div>
          </>) : (<>
            <p>{t(`landing.installSteps.distros.${linux.id}.note`)} {t('landing.installSteps.updates')}</p>
            <Code code={linux.code} what={linux.id} />
          </>)}
        </>)}

        <p className="lp-install-foot">
          {t('landing.installSteps.foot')} <a className="lp-quiet" href={GUIDE} onClick={() => track('install-guide')}>{t('landing.installSteps.guide')}</a>
        </p>
      </div>
    </div>
  )
}
