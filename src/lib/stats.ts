export type Stats = {
  seconds: number
  // best chord changes per minute, keyed by "C ↔ G"
  best: Record<string, number>
  // seconds practiced on each day, keyed by local date "YYYY-MM-DD"
  days: Record<string, number>
}

export type Session = { id: string; day: string; seconds: number }
export type Totals = Pick<Stats, "days" | "best">

export type Store = {
  // what the server last reported
  cache: Totals
  // practiced on this device and not yet sent
  pending: { sessions: Session[]; best: Stats["best"] }
}

const KEY = "guitaroot-progress"
// where progress was kept before syncing; left in place as a backup
const OLD_KEY = "guitaroot-stats"
export const PRACTICE_EVENT = "guitaroot:practice"

export function dateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

/** Days in a row with practice. Today doesn't break the streak until it's over. */
export function streak(days: Stats["days"], today = new Date()) {
  const date = new Date(today)
  if (!days[dateKey(date)]) date.setDate(date.getDate() - 1)
  let count = 0
  while (days[dateKey(date)]) {
    count++
    date.setDate(date.getDate() - 1)
  }
  return count
}

function higher(a: Stats["best"], b: Stats["best"]) {
  const best = { ...a }
  for (const [pair, count] of Object.entries(b)) best[pair] = Math.max(best[pair] ?? 0, count)
  return best
}

/** The server's totals plus what hasn't been sent yet. */
export function merge({ cache, pending }: Store): Stats {
  const days = { ...cache.days }
  for (const { day, seconds } of pending.sessions) days[day] = (days[day] ?? 0) + seconds
  const seconds = Object.values(days).reduce((sum, n) => sum + n, 0)
  return { seconds, days, best: higher(cache.best, pending.best) }
}

/** Turns progress saved by the earlier version into sessions waiting to be sent. */
export function fromOld(old: Partial<Stats>, device: string): Store {
  const sessions = Object.entries(old.days ?? {}).flatMap(([day, n]) => {
    const seconds = Math.min(86400, Math.round(n))
    // the fixed id means sending this twice counts it once
    return seconds > 0 ? [{ id: `old-${device}-${day}`, day, seconds }] : []
  })
  return { cache: { days: {}, best: {} }, pending: { sessions, best: old.best ?? {} } }
}

/** After a successful send: keep only what was added while it was on its way. */
export function afterSync(store: Store, sent: Store["pending"], cache: Totals): Store {
  const ids = new Set(sent.sessions.map((s) => s.id))
  return {
    cache,
    pending: {
      sessions: store.pending.sessions.filter((s) => !ids.has(s.id)),
      best: Object.fromEntries(
        Object.entries(store.pending.best).filter(([pair, count]) => count > (sent.best[pair] ?? -1))
      ),
    },
  }
}

export function newId() {
  // randomUUID only exists on https and localhost
  return crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

export function readStore(): Store {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved) return JSON.parse(saved)
    const store = fromOld(JSON.parse(localStorage.getItem(OLD_KEY) ?? "{}"), newId())
    writeStore(store)
    return store
  } catch {
    return fromOld({}, "none")
  }
}

export function writeStore(store: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store))
  } catch {
    // storage is unavailable; progress just isn't kept
  }
}

export function loadStats(): Stats {
  return merge(readStore())
}

export function addPracticeTime(seconds: number) {
  const store = readStore()
  // the server accepts up to a day per session
  const length = Math.min(86400, Math.round(seconds))
  if (length < 1) return
  store.pending.sessions.push({ id: newId(), day: dateKey(new Date()), seconds: length })
  writeStore(store)
  window.dispatchEvent(new Event(PRACTICE_EVENT))
}

export function recordChanges(pair: string, count: number) {
  if (count <= (loadStats().best[pair] ?? 0)) return
  const store = readStore()
  store.pending.best[pair] = count
  writeStore(store)
  window.dispatchEvent(new Event(PRACTICE_EVENT))
}
