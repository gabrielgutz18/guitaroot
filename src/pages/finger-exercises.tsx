import { useState } from "react"
import { NoteGuide } from "@/components/note-guide"
import { Button } from "@/components/ui/button"
import { FINGER_EXERCISES } from "@/lib/exercises"

export function FingerExercisesPage() {
  const [index, setIndex] = useState(0)

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-light">Finger exercises</h2>
        <p className="text-muted-foreground">
          One finger per fret. Start slowly and only speed up when every note rings clean.
        </p>
      </header>
      <div className="flex flex-wrap gap-2">
        {FINGER_EXERCISES.map((e, i) => (
          <Button key={e.name} variant={i === index ? "default" : "outline"} aria-pressed={i === index}
            onClick={() => setIndex(i)}>
            {e.name}
          </Button>
        ))}
      </div>
      <NoteGuide key={index} exercise={FINGER_EXERCISES[index]} />
    </div>
  )
}
