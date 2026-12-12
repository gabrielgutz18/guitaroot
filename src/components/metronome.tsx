import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"

const BEATS = 4

export function Metronome() {
  const [bpm, setBpm] = useState(80)
  const [playing, setPlaying] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  const bpmRef = useRef(bpm)

  useEffect(() => {
    bpmRef.current = bpm
  }, [bpm])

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
    let next = ctx.currentTime + 0.05
    let beat = 0
    const queued: OscillatorNode[] = []

    // schedule slightly ahead on the audio clock so the tempo doesn't drift
    const id = setInterval(() => {
      // don't fire a burst of missed beats after the tab was asleep
      if (next < ctx.currentTime) next = ctx.currentTime
      while (next < ctx.currentTime + 0.1) {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.frequency.value = beat % BEATS === 0 ? 1500 : 1000
        gain.gain.setValueAtTime(0.4, next)
        gain.gain.exponentialRampToValueAtTime(0.001, next + 0.05)
        osc.connect(gain).connect(ctx.destination)
        osc.start(next)
        osc.stop(next + 0.05)
        queued.push(osc)
        if (queued.length > 4) queued.shift()
        next += 60 / bpmRef.current
        beat++
      }
    }, 25)

    return () => {
      clearInterval(id)
      queued.forEach((osc) => osc.disconnect())
    }
  }, [playing])

  function toggle() {
    // browsers only allow audio to start from a click
    audio.current ??= new AudioContext()
    void audio.current.resume()
    setPlaying((p) => !p)
  }

  return (
    <section className="flex flex-wrap items-center gap-4 rounded-lg border p-4">
      <h3 className="text-sm tracking-wider uppercase">Metronome</h3>
      <input
        type="range"
        min={40}
        max={200}
        value={bpm}
        onChange={(e) => setBpm(Number(e.target.value))}
        aria-label="Tempo in beats per minute"
        className="w-48 accent-foreground"
      />
      <span className="w-20 tabular-nums">{bpm} BPM</span>
      <Button variant="outline" onClick={toggle}>
        {playing ? "Stop" : "Start"}
      </Button>
    </section>
  )
}
