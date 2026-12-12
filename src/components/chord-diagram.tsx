import type { Chord } from "@/lib/guitar"

const stringX = (s: number) => 20 + s * 16
const FRET_H = 22
const TOP = 30

export function ChordDiagram({ chord, barre = false, note }: { chord: Chord; barre?: boolean; note?: string }) {
  const pressed = chord.frets.filter((f): f is number => f !== null && f > 0)
  const first = Math.max(...pressed) <= 4 ? 1 : Math.min(...pressed)
  // wide shapes need a fifth fret row
  const rows = Math.max(4, Math.max(...pressed) - first + 1)
  const dotY = (fret: number) => TOP + (fret - first + 0.5) * FRET_H

  const barreFret = Math.min(...pressed)
  const barred = chord.frets.flatMap((f, s) => (f === barreFret ? [s] : []))

  return (
    <figure className="flex flex-col items-center rounded-lg border p-3">
      <figcaption className="text-lg">{chord.name}</figcaption>
      <svg viewBox={`0 0 120 ${TOP + rows * FRET_H + 12}`} className="w-32" role="img" aria-label={`${chord.name}: ${chord.frets.map((f) => f ?? "x").join(" ")}`}>
        {Array.from({ length: rows + 1 }, (_, i) => (
          <line key={i} x1={stringX(0)} x2={stringX(5)} y1={TOP + i * FRET_H} y2={TOP + i * FRET_H}
            stroke="currentColor" strokeWidth={i === 0 && first === 1 ? 4 : 1} />
        ))}
        {chord.frets.map((fret, s) => (
          <g key={s}>
            <line x1={stringX(s)} x2={stringX(s)} y1={TOP} y2={TOP + rows * FRET_H} stroke="currentColor" />
            {(fret === null || fret === 0) && (
              <text x={stringX(s)} y={TOP - 8} textAnchor="middle" fontSize={11} fill="currentColor">
                {fret === null ? "×" : "○"}
              </text>
            )}
            {fret !== null && fret > 0 && <circle cx={stringX(s)} cy={dotY(fret)} r={6} fill="currentColor" />}
          </g>
        ))}
        {barre && (
          <line x1={stringX(barred[0])} x2={stringX(barred[barred.length - 1])} y1={dotY(barreFret)} y2={dotY(barreFret)}
            stroke="currentColor" strokeWidth={10} strokeLinecap="round" />
        )}
        {first > 1 && (
          <text x={13} y={dotY(first) + 4} textAnchor="end" fontSize={11} fill="currentColor">{first}</text>
        )}
      </svg>
      {note && <p className="text-sm text-muted-foreground">{note}</p>}
    </figure>
  )
}
