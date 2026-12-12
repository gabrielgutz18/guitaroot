import { useState } from "react"
import { ChordDiagram } from "@/components/chord-diagram"
import { Fretboard } from "@/components/fretboard"
import { Metronome } from "@/components/metronome"
import { Button } from "@/components/ui/button"
import { useCountdown } from "@/hooks/use-countdown"
import { BARRE_CHORDS, BASIC_CHORDS } from "@/lib/guitar"
import { addPracticeTime } from "@/lib/stats"

const STEPS: { title: string; minutes: number; tip: string; show?: "basic" | "barre" | "scale" }[] = [
  { title: "Warm-up", minutes: 3, tip: "Play frets 1-2-3-4 with one finger each, on every string. Start at 60 BPM." },
  { title: "Basic chords", minutes: 5, tip: "Pick two chords and change between them on every fourth beat.", show: "basic" },
  { title: "Barre chords", minutes: 5, tip: "Hold F, pick each string, fix any buzz, relax, repeat.", show: "barre" },
  { title: "Pentatonic scale", minutes: 5, tip: "A minor, position 1, up and down. Raise the tempo only when it's clean.", show: "scale" },
  { title: "Free play", minutes: 5, tip: "Play a song you like, or improvise with the scale." },
]

function StepTimer({ minutes }: { minutes: number }) {
  const timer = useCountdown(minutes * 60, () => addPracticeTime(minutes * 60))
  const clock = `${Math.floor(timer.left / 60)}:${String(timer.left % 60).padStart(2, "0")}`

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-4xl font-light tabular-nums">{clock}</span>
      {timer.running ? (
        <Button onClick={timer.pause}>Pause</Button>
      ) : (
        <Button onClick={timer.start}>Start</Button>
      )}
      <Button variant="outline" onClick={timer.reset}>Reset</Button>
      {timer.left === 0 && <span role="status">Done! Go to the next step.</span>}
    </div>
  )
}

function Reference({ show }: { show: "basic" | "barre" | "scale" }) {
  if (show === "scale") return <Fretboard root={9} type="minor" box={0} />

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3">
      {(show === "basic" ? BASIC_CHORDS : BARRE_CHORDS).map((chord) => (
        <ChordDiagram key={chord.name} chord={chord} barre={show === "barre"} />
      ))}
    </div>
  )
}

export function RoutinePage() {
  const [index, setIndex] = useState(0)
  const step = STEPS[index]

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-light">Daily practice</h2>
        <p className="text-muted-foreground">23 minutes, five steps.</p>
      </header>
      <ol className="flex flex-wrap gap-2">
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <Button variant={i === index ? "default" : "outline"} aria-current={i === index ? "step" : undefined} onClick={() => setIndex(i)}>
              {i + 1}. {s.title}
            </Button>
          </li>
        ))}
      </ol>
      <section className="space-y-3 rounded-lg border p-4">
        <h3 className="text-lg">{step.title} · {step.minutes} min</h3>
        <p>{step.tip}</p>
        <StepTimer key={index} minutes={step.minutes} />
        {index < STEPS.length - 1 && (
          <Button variant="outline" onClick={() => setIndex(index + 1)}>
            Next step
          </Button>
        )}
      </section>
      <Metronome />
      {step.show && <Reference show={step.show} />}
    </div>
  )
}
