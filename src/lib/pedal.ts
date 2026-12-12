// M-VAVE / CUVAVE Cube Baby (guitar version). Lists are from the maker's manual:
// https://manualf.oss-cn-hongkong.aliyuncs.com/manual/Combined-Effect-Pedals/CUBE-BABY.pdf

/** TYPE knob positions 1 to 9. */
export const AMPS = [
  "Power-Zone Clean",
  "US Gold 100 Clean",
  "Two Stone Coral OD",
  "Doctor3 B",
  "Cali JP A",
  "Day Tripper OD",
  "Shittcow Dist",
  "Wo Stone Coral OD",
  "Mr Smith Dist",
]

/** IR CAB knob positions 1 to 9. */
export const CABS = [
  "Off",
  "Line 6 Vetta 1x12",
  "Marshall 1960AV 4x12",
  "Marshall 1960A T75 4x12",
  "VHT Deliverance 2x12",
  "Soldano 2x12",
  "Peavey 5150 + Mesa 4x12",
  "JSX + Mesa Stiletto 4x12",
  "Diezel V30 4x12",
]

export type ToneGroup = "Heavy" | "Drive" | "Clean" | "Worship" | "Delay"

/** Knob positions are clock hours: 7 is fully left, 12 is the middle, 5 is fully right. */
export type Tone = {
  name: string
  group: ToneGroup
  use: string
  volume: number
  /** position on the IR CAB selector, 1 to 9 */
  cab: number
  /** 7 = off */
  reverb: number
  /** delay level, 7 = off */
  mix: number
  fb: number
  time: number
  /** 12 = off, left of 12 = chorus, right = phaser */
  mod: number
  tone: number
  gain: number
  /** position on the TYPE selector, 1 to 9 */
  type: number
}

export const TONES: Tone[] = [
  {
    name: "Heavy distortion", group: "Heavy", use: "Metal and hard rock riffs. Mute with your palm to keep it tight. The pedal has no noise gate, so if it hisses, turn Gain down a little.",
    volume: 12, cab: 7, reverb: 8, mix: 7, fb: 7, time: 7, mod: 12, tone: 1, gain: 3, type: 9,
  },
  {
    name: "Heavy lead", group: "Heavy", use: "Solos. A short echo makes single notes sing.",
    volume: 1, cab: 9, reverb: 10, mix: 9, fb: 9, time: 12, mod: 12, tone: 12, gain: 3, type: 8,
  },
  {
    name: "Crunch", group: "Drive", use: "Rock and blues rhythm. Play softer to clean it up.",
    volume: 12, cab: 4, reverb: 9, mix: 7, fb: 7, time: 7, mod: 12, tone: 12, gain: 11, type: 3,
  },
  {
    name: "Bright clean", group: "Clean", use: "Sparkly strumming and picked chords.",
    volume: 12, cab: 2, reverb: 10, mix: 7, fb: 7, time: 7, mod: 10, tone: 3, gain: 10, type: 1,
  },
  {
    name: "Warm clean", group: "Clean", use: "Soft, round sound for fingerpicking.",
    volume: 12, cab: 4, reverb: 10, mix: 7, fb: 7, time: 7, mod: 12, tone: 10, gain: 10, type: 2,
  },
  {
    name: "Worship", group: "Worship", use: "Big, ringing pads and swells. Set Time by ear so the repeats land on the beat, using the metronome at the song's speed.",
    volume: 12, cab: 4, reverb: 2, mix: 11, fb: 12, time: 2, mod: 10, tone: 1, gain: 10, type: 2,
  },
  {
    name: "Worship lead", group: "Worship", use: "Melody lines over the band, with a light drive.",
    volume: 1, cab: 6, reverb: 1, mix: 11, fb: 11, time: 2, mod: 12, tone: 12, gain: 12, type: 4,
  },
  {
    name: "Delay", group: "Delay", use: "Clear repeats you can play along with.",
    volume: 12, cab: 4, reverb: 9, mix: 12, fb: 12, time: 1, mod: 12, tone: 12, gain: 10, type: 2,
  },
  {
    name: "Slapback", group: "Delay", use: "One quick echo, for rockabilly and country. If it comes out long and slow, turn Time the other way.",
    volume: 12, cab: 2, reverb: 8, mix: 11, fb: 8, time: 9, mod: 12, tone: 1, gain: 11, type: 1,
  },
]

/** Degrees clockwise from straight up. */
export function clockAngle(hour: number) {
  return (hour > 6 ? hour - 12 : hour) * 30
}
