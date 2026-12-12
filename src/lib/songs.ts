import type { Exercise, Note } from "@/lib/exercises"
import { BASIC_CHORDS, TUNING, type Chord } from "@/lib/guitar"

export const GENRES = ["Worship", "Heavy metal", "Grunge", "Punk", "Blues", "Pop"] as const
export type Genre = (typeof GENRES)[number]

export type PartName = "lead" | "rhythm" | "acoustic"

/** A song the app can play: public-domain tunes and original practice riffs only. */
export type Song = {
  title: string
  genre: Genre
  about: string
  key: string
  bpm: number
  beatsPerBar: 3 | 4
  // one chord per bar
  chords: string[]
  // one character per half beat: D = down, U = up, - = let it ring
  strum: string
  lead: Note[]
  tone: Record<PartName, string>
}

/** A famous song: facts and a link only. Its tab belongs to its writers. */
export type FamousSong = { title: string; artist: string; genre: Genre; bpm: number }

// "G3:2" means the note of the open G string, held for two beats
function melody(text: string): Note[] {
  const steps: Record<string, number> = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 }
  return text.trim().split(/\s+/).map((word) => {
    const [, name, octave, beats] = word.match(/^([A-G]#?)(\d)(?::([\d.]+))?$/)!
    const midi = (Number(octave) + 1) * 12 + steps[name]
    // the thinnest string that can reach the note, which keeps the hand near the nut
    const string = TUNING.reduce((best, open, i) => (open <= midi ? i : best), 0)
    return { string, fret: midi - TUNING[string], beats: beats ? Number(beats) : 1 }
  })
}

const x = null
const POWER_CHORDS: Chord[] = [
  { name: "E5", frets: [0, 2, 2, x, x, x] },
  { name: "G5", frets: [3, 5, 5, x, x, x] },
  { name: "A5", frets: [x, 0, 2, 2, x, x] },
  { name: "C5", frets: [x, 3, 5, 5, x, x] },
  { name: "D5", frets: [x, 5, 7, 7, x, x] },
]

export function chordByName(name: string): Chord {
  return [...BASIC_CHORDS, ...POWER_CHORDS].find((c) => c.name === name)!
}

// power chords have no thin strings to pick, so picking uses the full open chord
const FULL_CHORD: Record<string, string> = { E5: "Em", G5: "G", A5: "Am", C5: "C", D5: "D" }

/** The chords picked one string at a time: bass note first, then the three thin strings. */
function fingerpick(chords: string[], beatsPerBar: number): Note[] {
  const order = beatsPerBar === 3 ? [null, 3, 4, 5, 4, 3] : [null, 3, 4, 5, 4, 3, 4, 3]
  return chords.flatMap((name) => {
    const { frets } = chordByName(FULL_CHORD[name] ?? name)
    const bass = frets.findIndex((f) => f !== null)
    return order.map((s) => {
      const string = s ?? bass
      return { string, fret: frets[string]!, beats: 0.5 }
    })
  })
}

const HYMN_TONE = { lead: "Clean, a little reverb", rhythm: "Clean", acoustic: "Clean or acoustic guitar" }

export const SONGS: Song[] = [
  {
    title: "Amazing Grace", genre: "Worship", about: "Traditional hymn", key: "G", bpm: 70, beatsPerBar: 3,
    chords: ["G", "G", "C", "G", "G", "G", "D", "D", "G", "G", "C", "G", "Em", "D", "G", "G"],
    strum: "D-DUDU", tone: HYMN_TONE,
    lead: melody(`
      D3 G3:2 B3:.5 G3:.5 B3:2 A3 G3:2 E3 D3:2 D3 G3:2 B3:.5 G3:.5 B3:2 A3 D4:5
      B3 D4:1.5 B3:.5 D4:.5 B3:.5 G3:2 D3 E3:1.5 G3:.5 G3:.5 E3:.5 D3:2 D3 G3:2 B3:.5 G3:.5 B3:2 A3 G3:5
    `),
  },
  {
    title: "Joyful, Joyful", genre: "Worship", about: "Hymn set to Beethoven's Ode to Joy", key: "C", bpm: 100, beatsPerBar: 4,
    chords: ["C", "G", "C", "G", "C", "G", "G", "C"],
    strum: "D-DU-UDU", tone: HYMN_TONE,
    lead: melody(`
      E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2
      E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2
    `),
  },
  {
    title: "Doxology", genre: "Worship", about: "Traditional tune, Old 100th", key: "G", bpm: 80, beatsPerBar: 4,
    chords: ["G", "D", "Em", "D", "G", "D", "G", "D", "G", "C", "D", "G"],
    strum: "D-D-D-D-", tone: HYMN_TONE,
    lead: melody(`
      G3:2 G3 F#3 E3 D3 G3 A3 B3:2
      B3:2 B3 B3 A3 G3 C4 B3 A3:2
      G3:2 A3 B3 A3 G3 E3 F#3 G3:2
      D4:2 B3 G3 A3 C4 B3 A3 G3:6
    `),
  },
  {
    title: "Slow and heavy", genre: "Heavy metal", about: "Original practice riff", key: "E minor", bpm: 70, beatsPerBar: 4,
    chords: ["E5", "E5", "G5", "A5"],
    strum: "D---D-DD",
    tone: { lead: "Heavy distortion", rhythm: "Heavy distortion, mute with your palm", acoustic: "Clean" },
    lead: melody("E2:1.5 E2:.5 B2 A#2 A2:2 G2 E2 E2:1.5 E2:.5 D3 B2 A#2:2 A2 G2"),
  },
  {
    title: "Quiet to loud", genre: "Grunge", about: "Original practice riff", key: "E minor", bpm: 116, beatsPerBar: 4,
    chords: ["E5", "G5", "A5", "C5"],
    strum: "D-DU-UDU",
    tone: { lead: "Distortion", rhythm: "Clean for verses, distortion for choruses", acoustic: "Clean with chorus" },
    lead: melody("E3:.5 G3:.5 A3 G3:.5 E3:.5 D3 E3:2 B2:2 E3:.5 G3:.5 A3 B3:.5 A3:.5 G3 A3:2 E3:2"),
  },
  {
    title: "Three chords fast", genre: "Punk", about: "Original practice riff", key: "G", bpm: 165, beatsPerBar: 4,
    chords: ["G5", "D5", "E5", "C5"],
    strum: "DDDDDDDD",
    tone: { lead: "Bright distortion", rhythm: "Bright distortion, all downstrokes", acoustic: "Clean" },
    lead: melody("G3:.5 G3:.5 B3 D4 B3 A3:.5 A3:.5 F#3 D3:2 E3:.5 E3:.5 G3 B3 G3 C4 B3 A3 G3"),
  },
  {
    title: "Blues in A", genre: "Blues", about: "Original 12-bar", key: "A", bpm: 90, beatsPerBar: 4,
    chords: ["A", "A", "A", "A", "D", "D", "A", "A", "E", "D", "A", "E"],
    strum: "D-DUD-DU",
    tone: { lead: "Light drive", rhythm: "Clean to light drive", acoustic: "Clean" },
    lead: melody("A3 C4 D4 D#4 D4 C4 A3:2 C4 A3 G3 E3 G3 A3:3 E4:1.5 D4:.5 C4 A3 C4:.5 A3:.5 G3 A3:2"),
  },
  {
    title: "Four-chord pop", genre: "Pop", about: "Original practice tune", key: "G", bpm: 96, beatsPerBar: 4,
    chords: ["G", "D", "Em", "C"],
    strum: "D-DU-UDU",
    tone: { lead: "Clean, a little delay", rhythm: "Clean", acoustic: "Clean" },
    lead: melody("D4 B3:.5 D4:.5 E4:2 D4 A3 F#3:2 G3 B3 E4 D4 C4:1.5 B3:.5 A3:2"),
  },
]

export function partExercise(song: Song, part: "lead" | "acoustic"): Exercise {
  return part === "lead"
    ? { name: song.title, tip: "The melody. Longer gaps mean hold the note.", notes: song.lead, bpm: song.bpm }
    : {
        name: song.title,
        tip: "Hold each chord shape and pick one string at a time.",
        notes: fingerpick(song.chords, song.beatsPerBar),
        bpm: song.bpm,
      }
}

// rough tempo estimates from memory, not checked against a source
export const FAMOUS_SONGS: FamousSong[] = [
  { title: "Paranoid", artist: "Black Sabbath", genre: "Heavy metal", bpm: 163 },
  { title: "Iron Man", artist: "Black Sabbath", genre: "Heavy metal", bpm: 76 },
  { title: "Smells Like Teen Spirit", artist: "Nirvana", genre: "Grunge", bpm: 117 },
  { title: "Come As You Are", artist: "Nirvana", genre: "Grunge", bpm: 120 },
  { title: "Basket Case", artist: "Green Day", genre: "Punk", bpm: 170 },
  { title: "Boulevard of Broken Dreams", artist: "Green Day", genre: "Punk", bpm: 84 },
  { title: "Good Riddance (Time of Your Life)", artist: "Green Day", genre: "Punk", bpm: 95 },
  { title: "How Great Is Our God", artist: "Chris Tomlin", genre: "Worship", bpm: 78 },
  { title: "10,000 Reasons", artist: "Matt Redman", genre: "Worship", bpm: 73 },
  { title: "Way Maker", artist: "Sinach", genre: "Worship", bpm: 68 },
  { title: "What a Beautiful Name", artist: "Hillsong Worship", genre: "Worship", bpm: 68 },
]
