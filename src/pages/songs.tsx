import { useState } from "react"
import { NoteGuide } from "@/components/note-guide"
import { RhythmPlayer } from "@/components/rhythm-player"
import { Button } from "@/components/ui/button"
import { FAMOUS_SONGS, GENRES, SONGS, partExercise, type Genre, type PartName } from "@/lib/songs"

const PARTS: { id: PartName; label: string }[] = [
  { id: "lead", label: "Lead" },
  { id: "rhythm", label: "Rhythm" },
  { id: "acoustic", label: "Acoustic" },
]

export function SongsPage() {
  const [genre, setGenre] = useState<Genre>("Worship")
  const [title, setTitle] = useState(SONGS[0].title)
  const [part, setPart] = useState<PartName>("lead")
  const songs = SONGS.filter((s) => s.genre === genre)
  const song = songs.find((s) => s.title === title) ?? songs[0]
  const famous = FAMOUS_SONGS.filter((s) => s.genre === genre)

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-light">Songs</h2>
        <p className="text-muted-foreground">Pick a style, then play the lead, rhythm or acoustic part.</p>
      </header>

      <div className="flex flex-wrap gap-2">
        {GENRES.map((g) => (
          <Button key={g} variant={g === genre ? "default" : "outline"} aria-pressed={g === genre} onClick={() => setGenre(g)}>
            {g}
          </Button>
        ))}
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {songs.map((s) => (
            <Button key={s.title} variant={s === song ? "default" : "outline"} aria-pressed={s === song}
              onClick={() => setTitle(s.title)}>
              {s.title}
            </Button>
          ))}
        </div>
        <h3 className="text-lg">{song.title}</h3>
        <p className="text-muted-foreground">
          {song.about} · Key of {song.key} · {song.beatsPerBar}/4 · {song.bpm} BPM
        </p>
        <div className="flex flex-wrap gap-2">
          {PARTS.map((p) => (
            <Button key={p.id} variant={p.id === part ? "default" : "outline"} aria-pressed={p.id === part}
              onClick={() => setPart(p.id)}>
              {p.label}
            </Button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">Tone: {song.tone[part]}</p>
      </section>

      {part === "rhythm"
        ? <RhythmPlayer key={song.title} song={song} />
        : <NoteGuide key={`${song.title}-${part}`} exercise={partExercise(song, part)} />}

      {famous.length > 0 && (
        <section className="space-y-2 rounded-lg border p-4">
          <h3 className="text-sm tracking-wider uppercase">Popular {genre.toLowerCase()} songs</h3>
          <p className="text-sm text-muted-foreground">
            Their tabs are copyrighted, so these open on Songsterr. Tempos are approximate.
          </p>
          <ul>
            {famous.map((s) => (
              <li key={s.title} className="flex flex-wrap items-center justify-between gap-2 border-b py-2 last:border-0">
                <span>
                  {s.title} <span className="text-muted-foreground">· {s.artist}</span>
                </span>
                <span className="flex items-center gap-4">
                  <span className="tabular-nums">about {s.bpm} BPM</span>
                  <a className="underline" target="_blank" rel="noreferrer"
                    href={`https://www.songsterr.com/?pattern=${encodeURIComponent(`${s.artist} ${s.title}`)}`}>
                    Find tab ↗
                  </a>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
