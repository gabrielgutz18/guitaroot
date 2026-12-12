import { useState } from "react"
import { NoteGuide } from "@/components/note-guide"
import { Button } from "@/components/ui/button"
import { EXERCISES } from "@/lib/exercises"

export function PlayAlongPage() {
  const [index, setIndex] = useState(0)

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-light">Play along</h2>
        <p className="text-muted-foreground">
          Play each note as it reaches the green line. The number is the fret; the line it sits on is the string.
        </p>
      </header>
      <div className="flex flex-wrap gap-2">
        {EXERCISES.map((e, i) => (
          <Button key={e.name} variant={i === index ? "default" : "outline"} aria-pressed={i === index}
            onClick={() => setIndex(i)}>
            {e.name}
          </Button>
        ))}
      </div>
      <NoteGuide key={index} exercise={EXERCISES[index]} />
    </div>
  )
}
