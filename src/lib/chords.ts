import { NOTES, TUNING, type Chord } from "./guitar.ts"

export const CHORD_TYPES = [
  { id: "major", label: "Major", suffix: "" },
  { id: "minor", label: "Minor", suffix: "m" },
  { id: "7", label: "7", suffix: "7" },
  { id: "maj7", label: "Maj7", suffix: "maj7" },
  { id: "m7", label: "m7", suffix: "m7" },
  { id: "sus2", label: "Sus2", suffix: "sus2" },
  { id: "sus4", label: "Sus4", suffix: "sus4" },
  { id: "dim", label: "Dim", suffix: "dim" },
  { id: "aug", label: "Aug", suffix: "aug" },
  { id: "6", label: "6", suffix: "6" },
  { id: "add9", label: "Add9", suffix: "add9" },
] as const

export type ChordTypeId = (typeof CHORD_TYPES)[number]["id"]

export type Voicing = Chord & {
  /** "Open" or "Fret N" */
  position: string
  barre: boolean
}

const x = null

type Frets = Chord["frets"]

// Shapes that slide up the neck. Frets are counted from the root note,
// which sits on the given string (0 = low E, 1 = A, 2 = D).
const MOVABLE: { string: number; shapes: Partial<Record<ChordTypeId, Frets>> }[] = [
  {
    string: 0,
    shapes: {
      major: [0, 2, 2, 1, 0, 0],
      minor: [0, 2, 2, 0, 0, 0],
      "7": [0, 2, 0, 1, 0, 0],
      maj7: [0, x, 1, 1, 0, x],
      m7: [0, 2, 0, 0, 0, 0],
      sus4: [0, 2, 2, 2, 0, 0],
      dim: [0, 1, 2, 0, x, x],
      aug: [0, 3, 2, 1, 1, x],
      "6": [0, x, -1, 1, 0, x],
    },
  },
  {
    string: 1,
    shapes: {
      major: [x, 0, 2, 2, 2, 0],
      minor: [x, 0, 2, 2, 1, 0],
      "7": [x, 0, 2, 0, 2, 0],
      maj7: [x, 0, 2, 1, 2, 0],
      m7: [x, 0, 2, 0, 1, 0],
      sus2: [x, 0, 2, 2, 0, 0],
      sus4: [x, 0, 2, 2, 3, 0],
      dim: [x, 0, 1, 2, 1, x],
      aug: [x, 0, 3, 2, 2, x],
      "6": [x, 0, 2, 2, 2, 2],
    },
  },
  {
    // the open C shape, moved up the neck
    string: 1,
    shapes: { add9: [x, 0, -1, -3, 0, -3] },
  },
  {
    string: 2,
    shapes: {
      major: [x, x, 0, 2, 3, 2],
      minor: [x, x, 0, 2, 3, 1],
      "7": [x, x, 0, 2, 1, 2],
      maj7: [x, x, 0, 2, 2, 2],
      m7: [x, x, 0, 2, 1, 1],
      sus2: [x, x, 0, 2, 3, 0],
      sus4: [x, x, 0, 2, 3, 3],
      dim: [x, x, 0, 1, 3, 1],
      aug: [x, x, 0, 3, 3, 2],
      "6": [x, x, 0, 2, 0, 2],
      add9: [x, x, 0, -1, -2, 0],
    },
  },
]

// Open shapes the movable ones above don't produce, by root (0 = C).
const OPEN: Partial<Record<ChordTypeId, Record<number, Frets>>> = {
  major: { 0: [x, 3, 2, 0, 1, 0], 5: [x, x, 3, 2, 1, 1], 7: [3, 2, 0, 0, 0, 3] },
  "7": { 0: [x, 3, 2, 3, 1, 0], 7: [3, 2, 0, 0, 0, 1], 11: [x, 2, 1, 2, 0, 2] },
  maj7: { 0: [x, 3, 2, 0, 0, 0], 5: [x, x, 3, 2, 1, 0], 7: [3, 2, 0, 0, 0, 2] },
  sus4: { 0: [x, 3, 3, 0, 1, 1] },
  aug: { 0: [x, 3, 2, 1, 1, 0], 4: [0, 3, 2, 1, 1, 0], 9: [x, 0, 3, 2, 2, 1] },
  "6": { 0: [x, 3, 2, 2, 1, 0], 4: [0, 2, 2, 1, 2, 0], 7: [3, 2, 0, 0, 0, 0] },
  add9: { 0: [x, 3, 2, 0, 3, 0], 4: [0, 2, 4, 1, 0, 0], 7: [3, x, 0, 2, 0, 3], 9: [x, 0, 2, 4, 2, 0] },
}

const fretted = (frets: Frets) => frets.filter((f): f is number => f !== null && f > 0)

/** The index finger lies across two or more strings at the lowest fret, with nothing ringing open. */
function isBarre(frets: Frets) {
  if (frets.includes(0)) return false
  const lowest = Math.min(...fretted(frets))
  const first = frets.indexOf(lowest)
  const last = frets.lastIndexOf(lowest)
  // a muted string in between means two separate fingers, not a bar
  return last > first && !frets.slice(first, last + 1).includes(null)
}

function slide(shape: Frets, string: number, root: number): Frets {
  let base = (root - (TUNING[string] % 12) + 12) % 12
  // move up an octave if the shape would fall off the nut
  if (shape.some((f) => f !== null && base + f < 0)) base += 12
  return shape.map((f) => (f === null ? null : base + f))
}

/** Every listed way to play a chord, open shapes first, then up the neck. */
export function chordVoicings(root: number, type: ChordTypeId): Voicing[] {
  const open = OPEN[type]?.[root]
  const all = open ? [open] : []
  for (const { string, shapes } of MOVABLE) {
    const shape = shapes[type]
    if (shape) all.push(slide(shape, string, root))
  }

  const unique = [...new Map(all.map((frets) => [frets.join(), frets])).values()]
  const suffix = CHORD_TYPES.find((t) => t.id === type)!.suffix
  const height = (frets: Frets) => (frets.includes(0) ? 0 : Math.min(...fretted(frets)))

  return unique
    .sort((a, b) => height(a) - height(b))
    .map((frets) => ({
      name: `${NOTES[root]}${suffix}`,
      frets,
      position: height(frets) === 0 ? "Open" : `Fret ${height(frets)}`,
      barre: isBarre(frets),
    }))
}
