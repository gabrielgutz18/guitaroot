// Vercel function: saves practice progress to Turso (SQLite) and returns the totals.
// Self-contained on purpose: it is built separately from the app.
import { createClient, type Client } from "@libsql/client/web"
import { createHash, timingSafeEqual } from "node:crypto"

type Session = { id: string; day: string; seconds: number }
type Body = { sessions: Session[]; best: Record<string, number> }

const MAX_SESSIONS = 500
const MAX_PAIRS = 500
const MAX_BYTES = 200_000

const reply = (status: number, data: unknown) => Response.json(data, { status })

const digest = (text: string) => createHash("sha256").update(text).digest()

const whole = (n: unknown, min: number, max: number) => Number.isInteger(n) && (n as number) >= min && (n as number) <= max

function parse(text: string): Body | null {
  try {
    const { sessions, best } = JSON.parse(text)
    if (!Array.isArray(sessions) || sessions.length > MAX_SESSIONS) return null
    const goodSession = (s: Session) =>
      typeof s?.id === "string" && /^[\w-]{1,100}$/.test(s.id) &&
      typeof s.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s.day) && whole(s.seconds, 1, 86400)
    if (!sessions.every(goodSession)) return null
    if (typeof best !== "object" || best === null || Array.isArray(best)) return null
    const pairs = Object.entries(best)
    if (pairs.length > MAX_PAIRS || !pairs.every(([pair, n]) => pair.length <= 40 && whole(n, 0, 300))) return null
    return { sessions, best }
  } catch {
    return null
  }
}

export async function handle(request: Request, openDb: () => Client, passcode: string | undefined) {
  // with no passcode configured, nobody gets in
  if (!passcode) return reply(500, { error: "GUITAROOT_PASSCODE is not set" })
  const header = request.headers.get("authorization") ?? ""
  const given = header.startsWith("Bearer ") ? header.slice(7) : ""
  if (!timingSafeEqual(digest(given), digest(encodeURIComponent(passcode)))) {
    return reply(401, { error: "Wrong passcode" })
  }

  const text = await request.text()
  const body = text.length <= MAX_BYTES ? parse(text) : null
  if (!body) return reply(400, { error: "Bad request" })

  try {
    const db = openDb()
    await db.batch(
      [
        "CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, day TEXT NOT NULL, seconds INTEGER NOT NULL)",
        "CREATE TABLE IF NOT EXISTS best (pair TEXT PRIMARY KEY, count INTEGER NOT NULL)",
        ...body.sessions.map((s) => ({
          sql: "INSERT OR IGNORE INTO sessions (id, day, seconds) VALUES (?, ?, ?)",
          args: [s.id, s.day, s.seconds],
        })),
        ...Object.entries(body.best).map(([pair, count]) => ({
          sql: "INSERT INTO best (pair, count) VALUES (?, ?) ON CONFLICT(pair) DO UPDATE SET count = MAX(count, excluded.count)",
          args: [pair, count],
        })),
      ],
      "write"
    )
    const days = await db.execute("SELECT day, SUM(seconds) AS seconds FROM sessions GROUP BY day")
    const best = await db.execute("SELECT pair, count FROM best")
    return reply(200, {
      days: Object.fromEntries(days.rows.map((r) => [String(r.day), Number(r.seconds)])),
      best: Object.fromEntries(best.rows.map((r) => [String(r.pair), Number(r.count)])),
    })
  } catch (error) {
    console.error(error)
    return reply(500, { error: "The database could not be reached" })
  }
}

export function POST(request: Request) {
  const { TURSO_DATABASE_URL: url, TURSO_AUTH_TOKEN: authToken, GUITAROOT_PASSCODE: passcode } = process.env
  // say which setting is missing, so it can be fixed in Vercel
  if (!url) return reply(500, { error: "TURSO_DATABASE_URL is not set" })
  return handle(request, () => createClient({ url, authToken }), passcode)
}
