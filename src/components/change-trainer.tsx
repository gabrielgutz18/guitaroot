import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useCountdown } from "@/hooks/use-countdown"
import type { Chord } from "@/lib/guitar"
import { addPracticeTime, loadStats, recordChanges } from "@/lib/stats"

function randomPair(chords: Chord[]): [string, string] {
  const a = Math.floor(Math.random() * chords.length)
  const b = (a + 1 + Math.floor(Math.random() * (chords.length - 1))) % chords.length
  return [chords[a].name, chords[b].name]
}

export function ChangeTrainer({ chords }: { chords: Chord[] }) {
  const [pair, setPair] = useState(() => randomPair(chords))
  const [count, setCount] = useState("")
  const [saved, setSaved] = useState(false)
  // sorted, so "C ↔ G" and "G ↔ C" share one best score
  const key = [...pair].sort().join(" ↔ ")
  const timer = useCountdown(60, () => addPracticeTime(60))
  const best = loadStats().best[key] ?? 0
  const finished = timer.left === 0

  function restart() {
    timer.reset()
    setCount("")
    setSaved(false)
  }

  return (
    <section className="space-y-3 rounded-lg border p-4">
      <h3 className="text-sm tracking-wider uppercase">One-minute chord changes</h3>
      <p className="text-muted-foreground">
        Switch between the two chords for one minute, counting each clean change. Enter your total when time is up.
      </p>
      <p className="text-3xl">{pair[0]} ↔ {pair[1]}</p>
      <p className="tabular-nums">
        {timer.left}s left · best {best}
      </p>
      <div className="flex flex-wrap gap-2">
        {!timer.running && !finished && <Button onClick={timer.start}>Start</Button>}
        <Button variant="outline" onClick={restart}>Reset</Button>
        <Button variant="outline" onClick={() => { restart(); setPair(randomPair(chords)) }}>
          New pair
        </Button>
      </div>
      {finished && !saved && (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            recordChanges(key, Number(count))
            setSaved(true)
          }}
        >
          <label className="flex items-center gap-2">
            Time! How many changes?
            <input type="number" min={0} max={300} required value={count}
              onChange={(e) => setCount(e.target.value)}
              className="w-20 rounded-md border bg-background px-2 py-1" />
          </label>
          <Button type="submit">Save</Button>
        </form>
      )}
      {saved && <p role="status">Saved: {count} changes.</p>}
    </section>
  )
}
