import type { TechniqueId } from "@/lib/techniques"

export type Page =
  | "home"
  | "chords-basic"
  | "chords-barre"
  | "chords-library"
  | "scale-minor"
  | "scale-major"
  | "routine"
  | "play-along"
  | "finger-exercises"
  | "tuner"
  | "songs"
  | "pedal"
  | "lesson-reading"
  | "techniques"
  | `techniques-${TechniqueId}`
