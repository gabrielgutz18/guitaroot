import { useEffect, useRef, useState } from "react"
import { ChordDiagram } from "@/components/chord-diagram"
import { Button } from "@/components/ui/button"
import { TUNING } from "@/lib/guitar"
import { chordByName, type Song } from "@/lib/songs"
import { addPracticeTime } from "@/lib/stats"

export function RhythmPlayer({ song }: { song: Song }) {
  const [bpm, setBpm] = useState(song.bpm)
  const [playing, setPlaying] = useState(false)
  // half beats since the first bar; negative during the count-in
  const [step, setStep] = useState(0)
  const audio = useRef<AudioContext | null>(null)
  const perBar = song.beatsPerBar * 2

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
    const half = 30 / bpm
    const countIn = perBar
    const start = ctx.currentTime + 0.05 + countIn * half
    let next = -countIn
    let frame = 0

    function pluck(frequency: number, time: number, length: number, volume: number) {
      const osc = ctx!.createOscillator()
      const gain = ctx!.createGain()
      osc.type = "triangle"
      osc.frequency.value = frequency
      gain.gain.setValueAtTime(volume, time)
      gain.gain.exponentialRampToValueAtTime(0.001, time + length)
      osc.connect(gain).connect(ctx!.destination)
      osc.start(time)
      osc.stop(time + length)
    }

    const scheduler = setInterval(() => {
      while (start + next * half < ctx.currentTime + 0.1) {
        const time = start + next * half
        // skip anything missed while the tab was in the background
        if (time > ctx.currentTime - 0.05) {
          if (next < 0) {
            if (next % 2 === 0) pluck(1000, time, 0.05, 0.3)
          } else {
            const stroke = song.strum[next % perBar]
            if (stroke !== "-") {
              const { frets } = chordByName(song.chords[Math.floor(next / perBar) % song.chords.length])
              const strings = frets.flatMap((fret, s) => (fret === null ? [] : [TUNING[s] + fret]))
              if (stroke === "U") strings.reverse()
              strings.forEach((midi, i) => pluck(440 * 2 ** ((midi - 69) / 12), time + i * 0.012, half * 1.8, 0.1))
            }
          }
        }
        next++
      }
    }, 25)

    function draw() {
      setStep(Math.floor((ctx!.currentTime - start) / half))
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)

    return () => {
      clearInterval(scheduler)
      cancelAnimationFrame(frame)
      const practiced = Math.floor(ctx.currentTime - start)
      if (practiced >= 10) addPracticeTime(practiced)
    }
  }, [playing, bpm, song, perBar])

  function toggle() {
    // browsers only allow audio to start from a click
    audio.current ??= new AudioContext()
    void audio.current.resume()
    setStep(playing ? 0 : -perBar)
    setPlaying((p) => !p)
  }

  const bar = Math.floor(Math.max(0, step) / perBar) % song.chords.length
  const slot = playing && step >= 0 ? step % perBar : -1
  const name = song.chords[bar]
  const nextName = song.chords[(bar + 1) % song.chords.length]

  return (
    <section className="space-y-4 rounded-lg border p-4">
      <p className="text-muted-foreground">
        One chord per bar. ↓ is a downstroke, ↑ an upstroke, · means let it ring.
      </p>
      <ol className="flex flex-wrap gap-1" aria-label="Chords, one per bar">
        {song.chords.map((chord, i) => (
          <li key={i} aria-current={i === bar ? "step" : undefined}
            className={`min-w-12 rounded-md border px-2 py-1 text-center ${i === bar ? "border-emerald-600 bg-emerald-600 text-white" : ""}`}>
            {chord}
          </li>
        ))}
      </ol>
      <div className="flex gap-1" aria-label={`Strumming pattern ${song.strum}`} role="img">
        {[...song.strum].map((stroke, i) => (
          <span key={i} className={`flex w-9 flex-col items-center rounded-md border py-1 ${i === slot ? "border-emerald-600 bg-emerald-600 text-white" : ""}`}>
            <span className="text-2xl leading-7">{stroke === "D" ? "↓" : stroke === "U" ? "↑" : "·"}</span>
            <span className="text-xs">{i % 2 === 0 ? i / 2 + 1 : "&"}</span>
          </span>
        ))}
      </div>
      <p className="text-lg" aria-live="off">
        {playing && step < 0 ? `Get ready… ${Math.ceil(-step / 2)}` : `Now: ${name}  ·  next: ${nextName}`}
      </p>
      <div className="flex flex-wrap gap-3">
        <div className="w-36"><ChordDiagram chord={chordByName(name)} /></div>
        <div className="w-36 opacity-50"><ChordDiagram chord={chordByName(nextName)} /></div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button onClick={toggle}>{playing ? "Stop" : "Start"}</Button>
        <label className="flex items-center gap-2">
          Speed
          <input type="range" min={40} max={200} value={bpm} disabled={playing}
            onChange={(e) => setBpm(Number(e.target.value))} className="w-40 accent-foreground" />
          <span className="w-20 tabular-nums">{bpm} BPM</span>
        </label>
      </div>
    </section>
  )
}
