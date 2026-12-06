// The app's menu bar (the menu on macOS) in the language the app shows: the
// one picked in Parallax, which the page keeps in its parallax_locale cookie
// (client/src/i18n/index.jsx), else the system's. Words are in
// electron/locales/<code>.json; scripts/i18n/check.js keeps them in step with
// English. The roles do the work: Electron and the system supply each item's
// action and shortcut, and only the labels come from here.

const path = require('path')
const fs = require('fs')

const DIR = path.join(__dirname, 'locales')
const CODES = fs.readdirSync(DIR).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5))
const cache = {}
const words = code => (cache[code] ||= JSON.parse(fs.readFileSync(path.join(DIR, `${code}.json`), 'utf8')))

// 'pt-BR' → 'pt'; a language without words → English
function matchCode(tag) {
  const lower = String(tag || '').toLowerCase()
  if (CODES.includes(lower)) return lower
  const base = lower.split(/[-_]/)[0]
  return CODES.includes(base) ? base : 'en'
}

// One word in a language, English when it lacks one, with {name}s filled in
function wordsFor(code) {
  const own = words(matchCode(code))
  const en = words('en')
  return (key, vars = {}) => String(own[key] ?? en[key] ?? key).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m))
}

// The menu's template for a platform; docsUrl opens in the app, issuesUrl
// in the browser (the caller passes how). cloud: the offline copy of a
// Parallax account (cloud-sync.js), { signedIn, signIn, syncNow, signOut },
// whose items go in the File menu
function menuTemplate(code, { platform = process.platform, openDocs, reportProblem, cloud } = {}) {
  const t = wordsFor(code)
  const mac = platform === 'darwin'
  return [
    ...(mac ? [{
      label: 'Parallax',
      submenu: [
        { role: 'about', label: t('about') },
        { type: 'separator' },
        { role: 'hide', label: t('hide') },
        { role: 'hideOthers', label: t('hideOthers') },
        { role: 'unhide', label: t('showAll') },
        { type: 'separator' },
        { role: 'quit', label: t('quit') },
      ],
    }] : []),
    {
      label: t('file'),
      submenu: [
        ...(cloud ? [
          ...(cloud.signedIn
            ? [{ label: t('syncNow'), click: () => cloud.syncNow?.() }, { label: t('signOut'), click: () => cloud.signOut?.() }]
            : [{ label: t('signIn'), click: () => cloud.signIn?.() }]),
          { type: 'separator' },
        ] : []),
        mac ? { role: 'close', label: t('close') } : { role: 'quit', label: t('quit') },
      ],
    },
    {
      label: t('edit'),
      submenu: [
        { role: 'undo', label: t('undo') },
        { role: 'redo', label: t('redo') },
        { type: 'separator' },
        { role: 'cut', label: t('cut') },
        { role: 'copy', label: t('copy') },
        { role: 'paste', label: t('paste') },
        { role: 'selectAll', label: t('selectAll') },
      ],
    },
    {
      label: t('view'),
      submenu: [
        { role: 'reload', label: t('reload') },
        { role: 'toggleDevTools', label: t('devTools') },
        { type: 'separator' },
        { role: 'resetZoom', label: t('actualSize') },
        { role: 'zoomIn', label: t('zoomIn') },
        { role: 'zoomOut', label: t('zoomOut') },
        { type: 'separator' },
        { role: 'togglefullscreen', label: t('fullScreen') },
      ],
    },
    {
      label: t('window'),
      submenu: [
        { role: 'minimize', label: t('minimize') },
        ...(mac ? [{ role: 'zoom', label: t('zoom') }] : [{ role: 'close', label: t('close') }]),
      ],
    },
    {
      role: 'help',
      label: t('help'),
      submenu: [
        { label: t('docs'), click: () => openDocs?.() },
        { label: t('report'), click: () => reportProblem?.() },
        ...(mac ? [] : [{ type: 'separator' }, { role: 'about', label: t('about') }]),
      ],
    },
  ]
}

module.exports = { menuTemplate, wordsFor, matchCode, CODES }
