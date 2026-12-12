import { useState } from "react"
import { Fretboard } from "@/components/fretboard"
import { Metronome } from "@/components/metronome"
import { NoteGuide } from "@/components/note-guide"
import { Button } from "@/components/ui/button"
import { NOTES, blueNote, scalePitchClasses, shapeNotes, type ScaleType, type Shape } from "@/lib/guitar"

export function ScalesPage({ type }: { type: ScaleType }) {
  const [root, setRoot] = useState(type === "minor" ? 9 : 0)
  const [box, setBox] = useState<Shape>(0)
  const [blues, setBlues] = useState(false)
  const classes = scalePitchClasses(root, type)
  const up = box === null ? [] : shapeNotes(root, type, box, blues)
  const exercise = {
    name: "Scale shape",
    tip: "This shape, up and back down.",
    // drop the two ends on the way down so the loop doesn't repeat them
    notes: [...up, ...up.slice(1, -1).reverse()],
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-light">
          {NOTES[root]} {type} {blues ? "blues" : "pentatonic"}
        </h2>
        <p className="text-muted-foreground">
          Notes: {classes.map((c) => NOTES[c]).join(" · ")}{blues && `, plus the blue note ${NOTES[blueNote(root, type)]}`}.
          Play each shape up and down, one note per click.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2">
          Key
          <select value={root} onChange={(e) => setRoot(Number(e.target.value))}
            className="rounded-md border bg-background px-2 py-1">
            {NOTES.map((n, i) => <option key={n} value={i}>{n}</option>)}
          </select>
        </label>
        {[0, 1, 2, 3, 4].map((i) => (
          <Button key={i} variant={box === i ? "default" : "outline"} aria-pressed={box === i} onClick={() => setBox(i)}>
            Position {i + 1}
          </Button>
        ))}
        <Button variant={box === "diagonal" ? "default" : "outline"} aria-pressed={box === "diagonal"} onClick={() => setBox("diagonal")}>
          Diagonal
        </Button>
        <Button variant={box === null ? "default" : "outline"} aria-pressed={box === null} onClick={() => setBox(null)}>
          Whole neck
        </Button>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={blues} onChange={(e) => setBlues(e.target.checked)} className="accent-foreground" />
          Blues note
        </label>
      </div>

      <Fretboard root={root} type={type} box={box} blues={blues} />
      <p className="text-sm text-muted-foreground">Filled circles are the root note. A phrase sounds finished when you land on one.</p>
      {box !== null && <NoteGuide key={`${root}-${box}-${blues}`} exercise={exercise} />}
      <Metronome />
    </div>
  )
}
