export type TechniqueId = "vibrato" | "bending" | "tapping" | "hammer-on" | "pull-off" | "slides"

type Technique = {
  id: TechniqueId
  name: string
  summary: string
  steps: string[]
  tab: string
  tabKey: string
}

export const TECHNIQUES: Technique[] = [
  {
    id: "vibrato",
    name: "Vibrato",
    summary: "Gently wobble the pitch of a held note to make it sing.",
    steps: [
      "Fret the 7th fret of the G string with your ring finger, with the two fingers behind it helping.",
      "Pick the note, then rock your wrist so the string bends slightly and returns.",
      "Keep it even: two wobbles per metronome click at 60 BPM.",
    ],
    tab: "G|--7~~~~~~--|",
    tabKey: "~ = vibrato",
  },
  {
    id: "bending",
    name: "Bending",
    summary: "Push a string sideways to raise its pitch.",
    steps: [
      "Play the 9th fret of the G string and remember that sound. It's your target.",
      "Fret the 7th with your ring finger, backed by your middle and index fingers.",
      "Pick, then push the string up until it matches the target. Turn your wrist rather than pushing with your fingers.",
    ],
    tab: "G|--9----7b9----|",
    tabKey: "7b9 = bend fret 7 until it sounds like fret 9",
  },
  {
    id: "tapping",
    name: "Tapping",
    summary: "Use a finger of your picking hand to sound notes on the fretboard.",
    steps: [
      "Hold the 5th fret of the high E string with your index finger.",
      "Tap the 12th fret firmly with a finger of your picking hand.",
      "Pull that finger off slightly sideways so the 5th fret rings, then hammer on the 8th.",
    ],
    tab: "e|--t12p5h8--t12p5h8--|",
    tabKey: "t = tap, p = pull-off, h = hammer-on",
  },
  {
    id: "hammer-on",
    name: "Hammer-on",
    summary: "Sound a higher note by bringing a finger down hard, without picking again.",
    steps: [
      "Fret the 5th fret of the G string with your index finger and pick it.",
      "While it rings, bring your ring finger down sharply on the 7th fret.",
      "Aim for both notes at the same volume.",
    ],
    tab: "G|--5h7----5h7--|",
    tabKey: "5h7 = pick fret 5, hammer on to fret 7",
  },
  {
    id: "pull-off",
    name: "Pull-off",
    summary: "Sound a lower note by pulling a finger off the string, without picking again.",
    steps: [
      "Place your index finger on the 5th fret and your ring finger on the 7th of the G string.",
      "Pick, then flick your ring finger slightly downward off the string.",
      "Keep your index finger still so the lower note rings clearly.",
    ],
    tab: "G|--7p5----7p5--|",
    tabKey: "7p5 = pick fret 7, pull off to fret 5",
  },
  {
    id: "slides",
    name: "Slides",
    summary: "Move between notes while keeping the string pressed down.",
    steps: [
      "Fret the 5th fret of the G string and pick it.",
      "Without lifting, slide up to the 7th fret.",
      "Slide back down. Keep just enough pressure for the note to carry on.",
    ],
    tab: "G|--5/7----7\\5--|",
    tabKey: "/ = slide up, \\ = slide down",
  },
]
