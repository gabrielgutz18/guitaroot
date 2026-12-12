import type { Note } from "@/lib/exercises"
import { NOTES, TUNING } from "@/lib/guitar"

const STRING_NAMES = ["E", "A", "D", "G", "B", "e"]
const MARKED = [3, 5, 7, 9, 12, 15, 17, 19, 21]
const FRET_W = 90
const LEFT = 52
// high e on top, as in tab
const stringY = (string: number) => 24 + (5 - string) * 32

type Props = {
  notes: Note[]
  // the note to play now
  current: Note
  // the one after it, shown as a ring
  next: Note
  // changes on every beat, so a repeated note bounces again
  beat: number
  playing: boolean
}

const same = (a: Note, b: Note) => a.string === b.string && a.fret === b.fret

/** The exercise as it sits on the neck, with the current note lit. */
export function NeckShape({ notes, current, next, beat, playing }: Props) {
  const fretted = notes.map((n) => n.fret).filter((f) => f > 0)
  const first = fretted.length ? Math.min(...fretted) : 1
  // at least four frets, one per finger
  const count = Math.max(4, Math.max(first, ...fretted) - first + 1)
  const frets = Array.from({ length: count }, (_, i) => first + i)
  const width = LEFT + count * FRET_W + 8
  // open strings sit left of the first fret line
  const x = (fret: number) => (fret === 0 ? LEFT - 21 : LEFT + (fret - first + 0.5) * FRET_W)
  const unique = notes.filter((n, i) => notes.findIndex((m) => same(m, n)) === i)

  return (
    <svg viewBox={`0 0 ${width} 220`} className="mx-auto w-full" style={{ maxWidth: width * 1.2 }} role="img"
      aria-label="Shape on the guitar neck">
      {STRING_NAMES.map((name, s) => (
        <g key={s}>
          <text x={4} y={stringY(s) + 4} fontSize={12} fill="currentColor">{name}</text>
          <line x1={LEFT} x2={width - 8} y1={stringY(s)} y2={stringY(s)} stroke="currentColor" opacity={0.35} />
        </g>
      ))}
      {Array.from({ length: count + 1 }, (_, i) => (
        <line key={i} x1={LEFT + i * FRET_W} x2={LEFT + i * FRET_W} y1={stringY(5)} y2={stringY(0)}
          stroke="currentColor" opacity={i === 0 && first === 1 ? 1 : 0.35} strokeWidth={i === 0 && first === 1 ? 5 : 1} />
      ))}
      {frets.map((f) => (
        <text key={f} x={x(f)} y={212} textAnchor="middle" fontSize={12} fill="currentColor"
          fontWeight={MARKED.includes(f) ? 700 : 400} opacity={MARKED.includes(f) ? 1 : 0.6}>
          {f}
        </text>
      ))}
      {unique.map((n) => {
        const lit = same(n, current)
        const upcoming = !lit && same(n, next)
        return (
          <g key={`${n.string}:${n.fret}`} transform={`translate(${x(n.fret)} ${stringY(n.string)})`}>
            <g key={lit ? beat : "still"} className={lit && playing ? "note-bounce" : undefined}>
              {lit && <circle r={19} className="fill-emerald-400 opacity-40" />}
              <circle r={13} strokeWidth={upcoming ? 3 : 1}
                className={lit ? "fill-emerald-600 stroke-emerald-600" : upcoming ? "fill-background stroke-emerald-600" : "fill-background stroke-foreground"} />
              <text y={4} textAnchor="middle" fontSize={11} className={lit ? "fill-white" : "fill-foreground"}>
                {NOTES[(TUNING[n.string] + n.fret) % 12]}
              </text>
            </g>
          </g>
        )
      })}
    </svg>
  )
}
