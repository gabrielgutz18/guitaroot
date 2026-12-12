// The desktop app: one window showing the built site from disk. No server, no internet needed.
const { app, BrowserWindow, session, shell } = require("electron")
const path = require("node:path")

const openOutside = (url) => {
  if (/^https?:\/\//.test(url)) void shell.openExternal(url)
}

function createWindow() {
  const window = new BrowserWindow({ width: 1200, height: 820, minWidth: 420, minHeight: 500, autoHideMenuBar: true, title: "Guitaroot" })
  // links such as "Find tab" open in the normal browser, never inside the app
  window.webContents.setWindowOpenHandler(({ url }) => {
    openOutside(url)
    return { action: "deny" }
  })
  window.webContents.on("will-navigate", (event, url) => {
    event.preventDefault()
    openOutside(url)
  })
  void window.loadFile(path.join(__dirname, "..", "dist", "index.html"))
}

// a second start brings the open window forward instead of opening another
if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on("second-instance", () => {
    const [window] = BrowserWindow.getAllWindows()
    if (window?.isMinimized()) window.restore()
    window?.focus()
  })
  void app.whenReady().then(() => {
    // the tuner needs the microphone; nothing else is granted
    session.defaultSession.setPermissionRequestHandler((_contents, permission, done, details) => {
      done(permission === "media" && (details.mediaTypes ?? []).every((type) => type === "audio"))
    })
    createWindow()
  })
  app.on("window-all-closed", () => app.quit())
}
