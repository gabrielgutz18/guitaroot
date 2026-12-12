import assert from "node:assert/strict"
import { test } from "node:test"
import { CHORD_TYPES, chordVoicings } from "../src/lib/chords.ts"
import { NOTES, TUNING } from "../src/lib/guitar.ts"

// written out again here so a typo in the source formulas can't hide itself
const FORMULAS: Record<string, number[]> = {
  major: [0, 4, 7], minor: [0, 3, 7], "7": [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10],
  sus2: [0, 2, 7], sus4: [0, 5, 7], dim: [0, 3, 6], aug: [0, 4, 8], "6": [0, 4, 7, 9], add9: [0, 4, 7, 2],
}

test("covers every type", () => {
  assert.deepEqual(CHORD_TYPES.map((t) => t.id).sort(), Object.keys(FORMULAS).sort())
})

test("every voicing of every chord is correct and drawable", () => {
  for (const { id } of CHORD_TYPES) {
    NOTES.forEach((name, root) => {
      const voicings = chordVoicings(root, id)
      assert.ok(voicings.length >= 2, `${name} ${id}: only ${voicings.length}`)
      assert.equal(new Set(voicings.map((v) => v.frets.join())).size, voicings.length, `${name} ${id}: duplicate`)
      for (const v of voicings) {
        const label = `${name} ${id} ${v.frets.map((f) => f ?? "x").join(" ")}`
        const pitches = v.frets.flatMap((f, s) => (f === null ? [] : [TUNING[s] + f]))
        const got = new Set(pitches.map((p) => (p - root + 120) % 12))
        for (const i of got) assert.ok(FORMULAS[id].includes(i), `${label}: wrong note ${i}`)
        // the fifth may be left out; everything that names the chord may not
        for (const i of FORMULAS[id]) {
          if (i !== 7) assert.ok(got.has(i), `${label}: missing ${i}`)
        }
        assert.equal(Math.min(...pitches) % 12, root, `${label}: bass is not the root`)
        const fretted = v.frets.filter((f): f is number => f !== null && f > 0)
        assert.ok(v.frets.every((f) => f === null || (f >= 0 && f <= 15)), `${label}: off the neck`)
        assert.ok(Math.max(...fretted) - Math.min(...fretted) <= 4, `${label}: too wide`)
        if (v.frets.includes(0)) assert.equal(v.barre, false, `${label}: barre over an open string`)
        if (v.barre) {
          const lowest = Math.min(...fretted)
          const under = v.frets.slice(v.frets.indexOf(lowest), v.frets.lastIndexOf(lowest) + 1)
          assert.ok(!under.includes(null), `${label}: barre over a muted string`)
          assert.ok(Math.max(...fretted) - lowest <= 3, `${label}: stretch too wide under a barre`)
        }
      }
    })
  }
})
