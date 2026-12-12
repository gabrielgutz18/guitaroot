export type Stats = {
  seconds: number
  // best chord changes per minute, keyed by "C ↔ G"
  best: Record<string, number>
  // seconds practiced on each day, keyed by local date "YYYY-MM-DD"
  days: Record<string, number>
}

const KEY = "guitaroot-stats"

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

export function loadStats(): Stats {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}")
    return { seconds: saved.seconds ?? 0, best: saved.best ?? {}, days: saved.days ?? {} }
  } catch {
    return { seconds: 0, best: {}, days: {} }
  }
}

function save(stats: Stats) {
  try {
    localStorage.setItem(KEY, JSON.stringify(stats))
  } catch {
    // storage is unavailable; progress just isn't kept
  }
}

export function addPracticeTime(seconds: number) {
  const stats = loadStats()
  const today = dateKey(new Date())
  save({
    ...stats,
    seconds: stats.seconds + seconds,
    days: { ...stats.days, [today]: (stats.days[today] ?? 0) + seconds },
  })
}

export function recordChanges(pair: string, count: number) {
  const stats = loadStats()
  if (count > (stats.best[pair] ?? 0)) {
    save({ ...stats, best: { ...stats.best, [pair]: count } })
  }
}
