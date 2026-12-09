const { app, BrowserWindow, Menu, shell, dialog, session, safeStorage, powerMonitor } = require('electron')
const { menuTemplate, wordsFor } = require('./menu')
const { createCloudSync } = require('./cloud-sync')
const path = require('path')
const net = require('net')

// Every page runs in Chromium's sandbox, since a deck runs its author's code.
// (Whether Chromium can sandbox at all is settled before this file runs: on
// Linux the .deb's install script sets that up, see build/linux.)
app.enableSandbox()

// Electron names the user data folder after package.json's name. Keep the
// folder from before the package was renamed so existing desktop installs
// still find their presentations and uploads. PARALLAX_USER_DATA, an absolute
// path, puts it elsewhere: the tests give each launch a folder of its own
// (e2e/support/electron.ts).
const ownData = process.env.PARALLAX_USER_DATA
app.setPath('userData', ownData && path.isAbsolute(ownData) ? ownData : path.join(app.getPath('appData'), 'revealjs-editor'))

let mainWindow
let serverInstance
let activePort
// The offline copy of a Parallax account (cloud-sync.js), once the server runs
let cloud = null
// The site it copies: Parallax's, or PARALLAX_CLOUD_URL's (an https address,
// such as a test site)
const CLOUD_ORIGIN = /^https:\/\/[^/\s]+$/.test(process.env.PARALLAX_CLOUD_URL || '') ? process.env.PARALLAX_CLOUD_URL : 'https://parallax-presentations.com'

function getResourcePath(...parts) {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, ...parts)
  }
  return path.join(__dirname, '..', ...parts)
}

function findFreePort(preferred) {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.unref()
    server.on('error', () => {
      // preferred is taken; let OS assign any free port
      const fallback = net.createServer()
      fallback.unref()
      fallback.listen(0, '127.0.0.1', () => {
        const port = fallback.address().port
        fallback.close(() => resolve(port))
      })
      fallback.on('error', reject)
    })
    server.listen(preferred, '127.0.0.1', () => {
      server.close(() => resolve(preferred))
    })
  })
}

async function startBackend() {
  const userData = app.getPath('userData')
  const dataDir = path.join(userData, 'data')
  const uploadsDir = path.join(userData, 'uploads')

  activePort = await findFreePort(3002)

  process.env.SLIDES_DATA_DIR = dataDir
  process.env.SLIDES_UPLOADS_DIR = uploadsDir
  process.env.SLIDES_CLOUD_DIR = path.join(userData, 'cloud')
  process.env.NODE_ENV = 'production'
  process.env.PORT = String(activePort)

  const serverPath = getResourcePath('server', 'index.js')
  const { startServer } = require(serverPath)
  serverInstance = await startServer(activePort)

  console.log(`Backend started on port ${activePort}`)
  console.log(`Data: ${dataDir}`)
  startCloud()
}

// The offline copy: the server's dashboard shows it and its controls
// (server/services/cloud-mirror.js); the File menu has them too
function startCloud() {
  let signedIn = null
  cloud = createCloudSync({
    dir: process.env.SLIDES_CLOUD_DIR,
    origin: CLOUD_ORIGIN,
    secrets: {
      available: () => safeStorage.isEncryptionAvailable(),
      encrypt: text => safeStorage.encryptString(text),
      decrypt: buf => safeStorage.decryptString(buf),
    },
    openBrowser: url => shell.openExternal(url),
    // The site may ask an older app to update before it syncs
    appVersion: app.getVersion(),
    // Where the editor keeps files added to a copy, to send them to the site
    uploadsDir: process.env.SLIDES_UPLOADS_DIR,
    // Each deck's Yjs document, edited offline (level 2), with the server's
    // own packages: this folder has no node_modules
    createReplicas: options => {
      const { createReplicas } = require(getResourcePath('server', 'services', 'cloud-replica.js'))
      const WebSocket = require(require.resolve('ws', { paths: [getResourcePath('server')] }))
      return createReplicas({ ...options, WebSocket })
    },
    onChange: status => {
      if (status.signedIn !== signedIn) {
        // Back to the app once the browser has signed it in
        if (signedIn === false && status.signedIn && mainWindow) { if (mainWindow.isMinimized()) mainWindow.restore(); mainWindow.focus() }
        signedIn = status.signedIn
        setMenu(menuLocale, { force: true })
      }
    },
  })
  const words = () => { const t = wordsFor(menuLocale || app.getLocale()); return { signedIn: t('signedInPage'), failed: t('signInFailedPage') } }
  const signIn = cloud.signIn
  cloud.signIn = () => signIn(words())
  require(getResourcePath('server', 'services', 'cloud-mirror.js')).setBridge(cloud)
  powerMonitor.on('resume', () => cloud.sync().catch(() => {}))
  cloud.start().catch(err => console.error('Offline copy failed to start:', err.message))
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    title: 'Parallax',
    // The P, for desktops that take a window's icon from the window (Linux
    // without the .deb's desktop entry, as an AppImage or from source)
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  })

  mainWindow.loadURL(`http://localhost:${activePort}`)

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

// Every window the app opens (the editor, and its Present, Presenter Mode and
// PDF windows) stays on the app: a deck runs its author's code, so what it can
// open or navigate to is only the app's own pages; web links go to the
// browser, and anything else is refused
const own = url => url.startsWith(`http://localhost:${activePort}/`) || url === `http://localhost:${activePort}` ||
  url.startsWith(`blob:http://localhost:${activePort}/`)
app.on('web-contents-created', (event, contents) => {
  contents.setWindowOpenHandler(({ url }) => {
    if (own(url)) return { action: 'allow' }
    if (/^https?:\/\//i.test(url)) shell.openExternal(url)
    return { action: 'deny' }
  })
  contents.on('will-navigate', (e, url) => {
    if (own(url)) return
    e.preventDefault()
    if (/^https?:\/\//i.test(url)) shell.openExternal(url)
  })
})

// The menu in the app's language: the one picked in Parallax (its
// parallax_locale cookie), else the system's; rebuilt when a pick changes it
let menuLocale = null
function setMenu(code, { force = false } = {}) {
  const locale = code || app.getLocale()
  if (locale === menuLocale && !force) return
  menuLocale = locale
  Menu.setApplicationMenu(Menu.buildFromTemplate(menuTemplate(locale, {
    cloud: cloud && {
      signedIn: cloud.status().signedIn,
      signIn: () => cloud.signIn().catch(err => dialog.showErrorBox('Parallax', err.message)),
      syncNow: () => cloud.sync().catch(() => {}),
      signOut: () => cloud.signOut().catch(() => {}),
    },
    // In a window of its own, so an open editor keeps its place
    openDocs: () => {
      const docs = new BrowserWindow({ width: 1100, height: 800, title: 'Parallax', icon: path.join(__dirname, 'icon.png'), webPreferences: { nodeIntegration: false, contextIsolation: true } })
      docs.loadURL(`http://localhost:${activePort}/#docs`)
    },
    reportProblem: () => shell.openExternal('https://github.com/jbirky/parallax-presentations/issues/new'),
  })))
}
async function menuFromCookie() {
  try {
    const [c] = await session.defaultSession.cookies.get({ url: `http://localhost:${activePort}`, name: 'parallax_locale' })
    setMenu(c?.value)
  } catch { setMenu(null) }
}

// Only what the editor uses (copying, fullscreen presenting, and pointer lock
// for 3D embeds); a camera, microphone, location and the rest are refused
const ALLOWED_PERMISSIONS = new Set(['clipboard-sanitized-write', 'clipboard-read', 'fullscreen', 'pointerLock'])

app.whenReady().then(async () => {
  session.defaultSession.setPermissionRequestHandler((contents, permission, callback) => callback(ALLOWED_PERMISSIONS.has(permission)))
  session.defaultSession.setPermissionCheckHandler((contents, permission) => ALLOWED_PERMISSIONS.has(permission))
  setMenu(null)
  session.defaultSession.cookies.on('changed', (event, cookie, cause, removed) => {
    if (cookie.name === 'parallax_locale') setMenu(removed ? null : cookie.value)
  })
  try {
    await startBackend()
    await menuFromCookie()
    createWindow()
  } catch (err) {
    const t = wordsFor(app.getLocale())
    dialog.showErrorBox(t('startupError'), t('startupFailed', { message: err.message }))
    app.quit()
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('before-quit', () => {
  cloud?.stop()
  if (serverInstance) {
    serverInstance.close()
  }
})
