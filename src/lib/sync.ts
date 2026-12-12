import { useSyncExternalStore } from "react"
import { PRACTICE_EVENT, afterSync, readStore, writeStore } from "@/lib/stats"

const PASSCODE_KEY = "guitaroot-passcode"
// the server takes at most this many sessions at once
const BATCH = 500

export type SyncStatus = { connected: boolean; message: string }

const readPasscode = () => {
  try {
    return localStorage.getItem(PASSCODE_KEY) ?? ""
  } catch {
    return ""
  }
}

let status: SyncStatus = { connected: readPasscode() !== "", message: "" }
const listeners = new Set<() => void>()

function show(message: string) {
  status = { connected: readPasscode() !== "", message }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useSyncStatus = () => useSyncExternalStore(subscribe, () => status)

let running = false
let again = false

export async function sync() {
  const passcode = readPasscode()
  if (!passcode) return
  // one at a time; anything added meanwhile goes in the next round
  if (running) {
    again = true
    return
  }
  running = true
  show("Syncing…")
  try {
    let more = true
    while (more) {
      again = false
      const { pending } = readStore()
      const sent = { sessions: pending.sessions.slice(0, BATCH), best: pending.best }
      const response = await fetch("/api/progress", {
        method: "POST",
        headers: { authorization: `Bearer ${encodeURIComponent(passcode)}`, "content-type": "application/json" },
        body: JSON.stringify(sent),
      })
      // disconnected while the request was on its way
      if (readPasscode() !== passcode) return show("")
      if (response.status === 401) return show("Wrong passcode. Enter it again.")
      // no JSON means there is no server part here, as with npm run dev
      if (!response.headers.get("content-type")?.includes("json")) {
        return show("Sync isn't available here. Your practice is saved on this device.")
      }
      if (!response.ok) {
        const { error } = await response.json()
        return show(`Couldn't sync: ${error}. Your practice is saved on this device.`)
      }
      writeStore(afterSync(readStore(), sent, await response.json()))
      more = again || readStore().pending.sessions.length > 0
    }
    show(`Synced at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`)
  } catch {
    show("Offline. Your practice is saved and will be sent later.")
  } finally {
    running = false
  }
}

export function connect(passcode: string) {
  try {
    localStorage.setItem(PASSCODE_KEY, passcode)
  } catch {
    return show("This browser won't let the app save the passcode.")
  }
  void sync()
}

export function disconnect() {
  try {
    localStorage.removeItem(PASSCODE_KEY)
  } catch {
    // nothing was saved
  }
  show("")
}

export function startSync() {
  window.addEventListener(PRACTICE_EVENT, () => void sync())
  window.addEventListener("online", () => void sync())
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") void sync()
  })
  void sync()
}
