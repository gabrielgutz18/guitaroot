import { NOTES, TUNING, blueNote, scalePitchClasses, shapeKeys, type ScaleType, type Shape } from "@/lib/guitar"

const MARKED = [3, 5, 7, 9, 12, 15, 17]

type Props = {
  root: number
  type: ScaleType
  box: Shape
  blues?: boolean
}

export function Fretboard({ root, type, box, blues = false }: Props) {
  const blue = blueNote(root, type)
  const classes = [...scalePitchClasses(root, type), ...(blues ? [blue] : [])]
  const inBox = box === null ? null : shapeKeys(root, type, box, blues)
  // long enough for high shapes
  const last = Math.max(17, ...[...(inBox ?? [])].map((k) => Number(k.split(":")[1])))
  const frets = Array.from({ length: last + 1 }, (_, i) => i)

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] table-fixed border-collapse text-center text-xs">
        <tbody>
          {/* high E on top, as in tab */}
          {[5, 4, 3, 2, 1, 0].map((s) => (
            <tr key={s}>
              {frets.map((f) => {
                const note = (TUNING[s] + f) % 12
                const show = inBox ? inBox.has(`${s}:${f}`) : classes.includes(note)
                return (
                  <td key={f} className={`h-8 border-b ${f === 0 ? "border-r-4" : "border-r"} border-border`}>
                    {show && (
                      <span className={`inline-flex size-6 items-center justify-center rounded-full border border-foreground ${note === root ? "bg-foreground text-background" : blues && note === blue ? "border-dashed bg-muted" : "bg-background"}`}>
                        {NOTES[note]}
                      </span>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
          <tr className="text-muted-foreground">
            {frets.map((f) => (
              <td key={f} className={MARKED.includes(f) ? "font-bold text-foreground" : ""}>{f}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}
