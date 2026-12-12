export const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]

// open strings as MIDI numbers, low E to high E
export const TUNING = [40, 45, 50, 55, 59, 64]

export type Chord = {
  name: string
  // one entry per string, low E to high E; null = don't play
  frets: (number | null)[]
}

const x = null

export const BASIC_CHORDS: Chord[] = [
  { name: "C", frets: [x, 3, 2, 0, 1, 0] },
  { name: "A", frets: [x, 0, 2, 2, 2, 0] },
  { name: "G", frets: [3, 2, 0, 0, 0, 3] },
  { name: "E", frets: [0, 2, 2, 1, 0, 0] },
  { name: "D", frets: [x, x, 0, 2, 3, 2] },
  { name: "Am", frets: [x, 0, 2, 2, 1, 0] },
  { name: "Em", frets: [0, 2, 2, 0, 0, 0] },
  { name: "Dm", frets: [x, x, 0, 2, 3, 1] },
]

export const BARRE_CHORDS: Chord[] = [
  { name: "F", frets: [1, 3, 3, 2, 1, 1] },
  { name: "Fm", frets: [1, 3, 3, 1, 1, 1] },
  { name: "F#m", frets: [2, 4, 4, 2, 2, 2] },
  { name: "G", frets: [3, 5, 5, 4, 3, 3] },
  { name: "Bb", frets: [x, 1, 3, 3, 3, 1] },
  { name: "B", frets: [x, 2, 4, 4, 4, 2] },
  { name: "Bm", frets: [x, 2, 4, 4, 3, 2] },
  { name: "Cm", frets: [x, 3, 5, 5, 4, 3] },
]

export type ScaleType = "minor" | "major"

export const PENTATONIC: Record<ScaleType, number[]> = {
  minor: [0, 3, 5, 7, 10],
  major: [0, 2, 4, 7, 9],
}

export function scalePitchClasses(root: number, type: ScaleType) {
  return PENTATONIC[type].map((interval) => (root + interval) % 12)
}

/** The 12 notes (two per string) of one of the five box positions, as "string:fret". */
export function pentatonicBox(root: number, type: ScaleType, box: number) {
  const classes = scalePitchClasses(root, type)
  let pitch = TUNING[0] + ((classes[box] - (TUNING[0] % 12) + 12) % 12)
  const pitches: number[] = []
  while (pitches.length < 12) {
    if (classes.includes(pitch % 12)) pitches.push(pitch)
    pitch++
  }
  let notes = pitches.map((p, i) => {
    const string = Math.floor(i / 2)
    return { string, fret: p - TUNING[string] }
  })
  // move up an octave if the shape would fall off the nut
  if (notes.some((n) => n.fret < 0)) {
    notes = notes.map((n) => ({ ...n, fret: n.fret + 12 }))
  }
  return new Set(notes.map((n) => `${n.string}:${n.fret}`))
}

// one of the five box positions, the diagonal run up the neck, or null for the whole neck
export type Shape = number | "diagonal" | null

/** The extra "blue" note that turns a pentatonic scale into a blues scale. */
export function blueNote(root: number, type: ScaleType) {
  return (root + (type === "minor" ? 6 : 3)) % 12
}

/** A shape that climbs the neck: two notes on one string, three on the next. */
function diagonalShape(root: number, type: ScaleType) {
  const classes = scalePitchClasses(root, type)
  // start one scale note below the root of the (relative) minor scale
  const minorRoot = type === "minor" ? root : (root + 9) % 12
  let pitch = TUNING[0] + ((minorRoot + 10 - (TUNING[0] % 12) + 12) % 12)
  const keys = new Set<string>()
  const perString = [2, 3, 2, 3, 2, 3]
  perString.forEach((count, string) => {
    for (let found = 0; found < count; pitch++) {
      if (!classes.includes(pitch % 12)) continue
      keys.add(`${string}:${pitch - TUNING[string]}`)
      found++
    }
  })
  return keys
}

/** The notes of a shape as "string:fret". */
export function shapeKeys(root: number, type: ScaleType, shape: number | "diagonal", blues = false) {
  const keys = shape === "diagonal" ? diagonalShape(root, type) : pentatonicBox(root, type, shape)
  if (!blues) return keys
  const blue = blueNote(root, type)
  TUNING.forEach((open, string) => {
    const frets = [...keys].filter((k) => k.startsWith(`${string}:`)).map((k) => Number(k.split(":")[1]))
    // the blue note goes inside the hand position, or one fret above it
    for (let fret = Math.min(...frets); fret <= Math.max(...frets) + 1; fret++) {
      if ((open + fret) % 12 === blue) keys.add(`${string}:${fret}`)
    }
  })
  return keys
}

/** A shape's notes from lowest to highest. */
export function shapeNotes(root: number, type: ScaleType, shape: number | "diagonal", blues = false) {
  return [...shapeKeys(root, type, shape, blues)]
    .map((key) => {
      const [string, fret] = key.split(":").map(Number)
      return { string, fret }
    })
    .sort((a, b) => TUNING[a.string] + a.fret - (TUNING[b.string] + b.fret) || a.string - b.string)
}
