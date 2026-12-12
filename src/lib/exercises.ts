import { pentatonicBox } from "@/lib/guitar"

// string 0 is the low E
// beats is how long the note lasts; one if left out
export type Note = { string: number; fret: number; beats?: number }

export type Exercise = { name: string; tip: string; notes: Note[]; bpm?: number }

const warmUp = [0, 1, 2, 3, 4, 5].flatMap((string) => [1, 2, 3, 4].map((fret) => ({ string, fret })))

const boxUp = [...pentatonicBox(9, "minor", 0)]
  .map((key) => {
    const [string, fret] = key.split(":").map(Number)
    return { string, fret }
  })
  .sort((a, b) => a.string - b.string || a.fret - b.fret)

// Ode to Joy, first two lines
const E = { string: 5, fret: 0 }
const F = { string: 5, fret: 1 }
const G = { string: 5, fret: 3 }
const D = { string: 4, fret: 3 }
const C = { string: 4, fret: 1 }
const ode = [E, E, F, G, G, F, E, D, C, C, D, E, E, D, D, E, E, F, G, G, F, E, D, C, C, D, E, D, C, C]

export const EXERCISES: Exercise[] = [
  { name: "Finger warm-up", tip: "One finger per fret: index on 1, little finger on 4.", notes: warmUp },
  {
    name: "A minor pentatonic",
    tip: "Position 1, up and back down. Index finger stays at fret 5.",
    notes: [...boxUp, ...boxUp.slice(1, -1).reverse()],
  },
  { name: "Ode to Joy", tip: "A melody on the two thinnest strings.", notes: ode },
]

const STRINGS = [0, 1, 2, 3, 4, 5]

// finger 1 (index) sits on this fret, where the frets are a bit closer together than at the nut
const POSITION = 5

/** The same finger order on each string in turn. */
function pattern(fingers: number[], strings = STRINGS): Note[] {
  return strings.flatMap((string) => fingers.map((finger) => ({ string, fret: POSITION + finger - 1 })))
}

export const FINGER_EXERCISES: Exercise[] = [
  EXERCISES[0],
  {
    name: "Up and back",
    tip: "1-2-3-4 going up the strings, 4-3-2-1 coming down. Index finger at fret 5.",
    notes: [...pattern([1, 2, 3, 4]), ...pattern([4, 3, 2, 1], [...STRINGS].reverse())],
  },
  { name: "1-3-2-4", tip: "Index, ring, middle, little. Index finger at fret 5.", notes: pattern([1, 3, 2, 4]) },
  { name: "1-4-2-3", tip: "Index, little, middle, ring. Index finger at fret 5.", notes: pattern([1, 4, 2, 3]) },
  {
    name: "Spider",
    tip: "Alternate between two strings. Leave each finger down until you need it again.",
    notes: [0, 1, 2, 3, 4].flatMap((low) =>
      [0, 1, 2, 3].map((i) => ({ string: low + (i % 2), fret: POSITION + i }))
    ),
  },
  {
    name: "String skipping",
    tip: "1-2-3-4 while jumping over a string. Watch your picking hand.",
    notes: pattern([1, 2, 3, 4], [0, 2, 1, 3, 2, 4, 3, 5]),
  },
  {
    name: "Climb the neck",
    tip: "Move your hand up one fret each time you change string.",
    notes: STRINGS.flatMap((string) => [0, 1, 2, 3].map((i) => ({ string, fret: 1 + string + i }))),
  },
  {
    name: "Stretch",
    tip: "A gap between index and middle finger. Go slowly, and stop if it hurts.",
    notes: STRINGS.flatMap((string) => [5, 7, 8, 9].map((fret) => ({ string, fret }))),
  },
]
