import { useEffect, useRef, useState } from "react"
import { NeckShape } from "@/components/neck-shape"
import { Button } from "@/components/ui/button"
import type { Exercise } from "@/lib/exercises"
import { NOTES, TUNING } from "@/lib/guitar"
import { addPracticeTime } from "@/lib/stats"

const COUNT_IN = 4
const HIT_X = 80
const SPACING = 70
const STRING_NAMES = ["E", "A", "D", "G", "B", "e"]
// high e on top, as in tab
const stringY = (string: number) => 20 + (5 - string) * 28

// when each note starts, in beats; the exercise repeats, and negative numbers are the count-in
function timeline({ notes }: Exercise) {
  const starts: number[] = []
  let total = 0
  for (const note of notes) {
    starts.push(total)
    total += note.beats ?? 1
  }
  const startOf = (n: number) => (n < 0 ? n : Math.floor(n / notes.length) * total + starts[n % notes.length])
  // the note sounding at this moment
  function indexAt(beat: number) {
    if (beat < 0) return Math.floor(beat)
    const into = beat % total
    return Math.floor(beat / total) * notes.length + starts.findLastIndex((s) => s <= into)
  }
  return { startOf, indexAt }
}

export function NoteGuide({ exercise }: { exercise: Exercise }) {
  const [bpm, setBpm] = useState(exercise.bpm ?? 60)
  const [sound, setSound] = useState(true)
  const [playing, setPlaying] = useState(false)
  // how many beats have passed; negative during the count-in
  const [position, setPosition] = useState(-COUNT_IN)
  const audio = useRef<AudioContext | null>(null)
  const soundRef = useRef(sound)

  useEffect(() => {
    soundRef.current = sound
  }, [sound])

  useEffect(
    () => () => {
      void audio.current?.close()
      audio.current = null
    },
    []
  )

  useEffect(() => {
    const ctx = audio.current
    if (!playing || !ctx) return
    const beat = 60 / bpm
    const { startOf } = timeline(exercise)
    const start = ctx.currentTime + COUNT_IN * beat
    let next = -COUNT_IN
    let frame = 0

    function pluck(frequency: number, time: number, length: number) {
      const osc = ctx!.createOscillator()
      const gain = ctx!.createGain()
      osc.type = "triangle"
      osc.frequency.value = frequency
      gain.gain.setValueAtTime(0.3, time)
      gain.gain.exponentialRampToValueAtTime(0.001, time + length)
      osc.connect(gain).connect(ctx!.destination)
      osc.start(time)
      osc.stop(time + length)
    }

    const scheduler = setInterval(() => {
      while (start + startOf(next) * beat < ctx.currentTime + 0.1) {
        const time = start + startOf(next) * beat
        // skip anything missed while the tab was in the background
        if (time > ctx.currentTime - 0.05) {
          if (next < 0) {
            pluck(1000, time, 0.05)
          } else if (soundRef.current) {
            const note = exercise.notes[next % exercise.notes.length]
            const midi = TUNING[note.string] + note.fret
            pluck(440 * 2 ** ((midi - 69) / 12), time, (note.beats ?? 1) * beat * 0.9)
          }
        }
        next++
      }
    }, 25)

    function draw() {
      setPosition((ctx!.currentTime - start) / beat)
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)

    return () => {
      clearInterval(scheduler)
      cancelAnimationFrame(frame)
      const practiced = Math.floor(ctx.currentTime - start)
      if (practiced >= 10) addPracticeTime(practiced)
    }
  }, [playing, bpm, exercise])

  function toggle() {
    // browsers only allow audio to start from a click
    audio.current ??= new AudioContext()
    void audio.current.resume()
    setPosition(-COUNT_IN)
    setPlaying((p) => !p)
  }

  const { length } = exercise.notes
  const { startOf, indexAt } = timeline(exercise)
  const current = Math.max(0, indexAt(position))
  const note = exercise.notes[current % length]
  // only the notes near the screen
  const visible = Array.from({ length: 20 }, (_, i) => current - 2 + i).filter((n) => n >= 0)

  return (
    <section className="space-y-4 rounded-lg border p-4">
      <p className="text-muted-foreground">{exercise.tip}</p>
      <NeckShape notes={exercise.notes} current={note} next={exercise.notes[(current + 1) % length]}
        beat={current} playing={playing && position >= 0} />
      <svg viewBox="0 0 640 180" className="w-full" role="img" aria-label="Moving note guide">
        {STRING_NAMES.map((name, s) => (
          <g key={s}>
            <text x={8} y={stringY(s) + 4} fontSize={12} fill="currentColor">{name}</text>
            <line x1={24} x2={640} y1={stringY(s)} y2={stringY(s)} stroke="currentColor" opacity={0.25} />
          </g>
        ))}
        <line x1={HIT_X} x2={HIT_X} y1={6} y2={174} className="stroke-emerald-600" strokeWidth={3} />
        {visible.map((n) => {
          const { string, fret } = exercise.notes[n % length]
          const x = HIT_X + (startOf(n) - position) * SPACING
          if (x < 40 || x > 628) return null
          const now = playing && position >= 0 && n === current
          return (
            <g key={n} transform={`translate(${x} ${stringY(string)})`}>
              <circle r={12} className={now ? "fill-emerald-600" : "fill-foreground"} />
              <text y={4} textAnchor="middle" fontSize={12} className="fill-background">{fret}</text>
            </g>
          )
        })}
      </svg>

      <p className="text-lg" aria-live="off">
        {playing && position < 0
          ? `Get ready… ${Math.ceil(-position)}`
          : `${playing ? "Play" : "First note"}: ${STRING_NAMES[note.string]} string, ${note.fret === 0 ? "open" : `fret ${note.fret}`} (${NOTES[(TUNING[note.string] + note.fret) % 12]})`}
      </p>

      <div className="flex flex-wrap items-center gap-4">
        <Button onClick={toggle}>{playing ? "Stop" : "Start"}</Button>
        <label className="flex items-center gap-2">
          Speed
          <input type="range" min={30} max={200} value={bpm} disabled={playing}
            onChange={(e) => setBpm(Number(e.target.value))} className="w-40 accent-foreground" />
          <span className="w-20 tabular-nums">{bpm} BPM</span>
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)}
            className="accent-foreground" />
          Play the notes
        </label>
      </div>
    </section>
  )
}
