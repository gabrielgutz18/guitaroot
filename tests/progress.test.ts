import { createClient } from "@libsql/client"
import assert from "node:assert/strict"
import { test } from "node:test"
import { POST, handle } from "../api/progress.ts"
import { afterSync, fromOld, merge } from "../src/lib/stats.ts"

const PASS = "correct horse"
const db = createClient({ url: ":memory:" })
const send = (body: unknown, pass = PASS, configured: string | undefined = PASS) =>
  handle(
    new Request("http://test/api/progress", {
      method: "POST",
      headers: { authorization: `Bearer ${encodeURIComponent(pass)}` },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
    () => db,
    configured
  )
const session = (id: string, seconds = 60) => ({ id, day: "2026-12-12", seconds })

test("refuses without the right passcode, and when none is configured", async () => {
  const empty = { sessions: [], best: {} }
  assert.equal((await send(empty, "nope")).status, 401)
  assert.equal((await send(empty, "")).status, 401)
  assert.equal((await handle(new Request("http://test", { method: "POST" }), () => db, undefined)).status, 500)
  assert.equal((await handle(new Request("http://test", { method: "POST" }), () => db, "")).status, 500)
})

test("says when the database address is missing", async () => {
  delete process.env.TURSO_DATABASE_URL
  const response = await POST(new Request("http://test", { method: "POST" }))
  assert.equal(response.status, 500)
  assert.deepEqual(await response.json(), { error: "TURSO_DATABASE_URL is not set" })
})

test("counts each session once and keeps the best score", async () => {
  await send({ sessions: [session("a"), session("b", 30)], best: { "C ↔ G": 20 } })
  const response = await send({ sessions: [session("a")], best: { "C ↔ G": 12 } })
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { days: { "2026-12-12": 90 }, best: { "C ↔ G": 20 } })
})

test("rejects bad input", async () => {
  for (const body of [
    "not json",
    { sessions: [session("x", -5)], best: {} },
    { sessions: [{ id: "x", day: "today", seconds: 5 }], best: {} },
    { sessions: [], best: { "C ↔ G": 9999 } },
    { sessions: Array.from({ length: 501 }, (_, i) => session(`n${i}`)), best: {} },
  ]) assert.equal((await send(body)).status, 400)
})

test("old progress carries over and nothing is counted twice", () => {
  const store = fromOld({ days: { "2026-12-01": 120 }, best: { "A ↔ D": 15 } }, "dev")
  assert.deepEqual(merge(store), { seconds: 120, days: { "2026-12-01": 120 }, best: { "A ↔ D": 15 } })
  assert.equal(store.pending.sessions[0].id, "old-dev-2026-12-01")

  const sent = structuredClone(store.pending)
  // practiced and improved while the request was on its way
  store.pending.sessions.push(session("late", 10))
  store.pending.best["A ↔ D"] = 18
  const next = afterSync(store, sent, { days: { "2026-12-01": 120 }, best: { "A ↔ D": 15 } })
  assert.deepEqual(merge(next), {
    seconds: 130,
    days: { "2026-12-01": 120, "2026-12-12": 10 },
    best: { "A ↔ D": 18 },
  })
})
