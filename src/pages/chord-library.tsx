import { useState } from "react"
import { ChordDiagram } from "@/components/chord-diagram"
import { Button } from "@/components/ui/button"
import { CHORD_TYPES, chordVoicings, type ChordTypeId } from "@/lib/chords"
import { NOTES } from "@/lib/guitar"

export function ChordLibraryPage() {
  const [root, setRoot] = useState(0)
  const [type, setType] = useState<ChordTypeId>("major")
  const voicings = chordVoicings(root, type)

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-light">Chord library</h2>
        <p className="text-muted-foreground">
          Pick a note and a type to see where to play it. × means don't play that string; a bar means lay one finger across.
        </p>
      </header>

      <div role="group" aria-label="Note" className="flex flex-wrap gap-2">
        {NOTES.map((note, i) => (
          <Button key={note} variant={root === i ? "default" : "outline"} aria-pressed={root === i} onClick={() => setRoot(i)}>
            {note}
          </Button>
        ))}
      </div>
      <div role="group" aria-label="Chord type" className="flex flex-wrap gap-2">
        {CHORD_TYPES.map((t) => (
          <Button key={t.id} variant={type === t.id ? "default" : "outline"} aria-pressed={type === t.id} onClick={() => setType(t.id)}>
            {t.label}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3">
        {voicings.map((v) => (
          <ChordDiagram key={v.frets.join()} chord={v} barre={v.barre} note={v.position} />
        ))}
      </div>
    </div>
  )
}
