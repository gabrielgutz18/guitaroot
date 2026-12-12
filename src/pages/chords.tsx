import { ChangeTrainer } from "@/components/change-trainer"
import { ChordDiagram } from "@/components/chord-diagram"
import { Metronome } from "@/components/metronome"
import { BARRE_CHORDS, BASIC_CHORDS } from "@/lib/guitar"

export function ChordsPage({ type }: { type: "basic" | "barre" }) {
  const chords = type === "basic" ? BASIC_CHORDS : BARRE_CHORDS

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-light">{type === "basic" ? "Basic chords" : "Barre chords"}</h2>
        <p className="text-muted-foreground">
          {type === "basic"
            ? "Strum slowly and check that every string rings. × means don't play that string."
            : "Lay your index finger flat across the strings, close to the fret, with your thumb behind the neck."}
        </p>
      </header>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3">
        {chords.map((chord) => (
          <ChordDiagram key={chord.name} chord={chord} barre={type === "barre"} />
        ))}
      </div>
      <ChangeTrainer chords={chords} />
      <Metronome />
    </div>
  )
}
