import { useEffect, useRef } from "react"
import { dateKey } from "@/lib/stats"

const WEEKS = 53
const SHADES = ["bg-muted", "bg-emerald-200", "bg-emerald-400", "bg-emerald-600", "bg-emerald-800"]

function level(seconds: number) {
  if (seconds <= 0) return 0
  if (seconds < 5 * 60) return 1
  if (seconds < 15 * 60) return 2
  if (seconds < 30 * 60) return 3
  return 4
}

// the past year as columns of weeks, Sunday first
function buildWeeks() {
  const today = new Date()
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  date.setDate(date.getDate() - date.getDay() - (WEEKS - 1) * 7)
  return Array.from({ length: WEEKS }, () => {
    const week: Date[] = []
    for (let i = 0; i < 7; i++) {
      if (date <= today) week.push(new Date(date))
      date.setDate(date.getDate() + 1)
    }
    return week
  })
}

export function PracticeCalendar({ days }: { days: Record<string, number> }) {
  const weeks = buildWeeks()
  const scroller = useRef<HTMLDivElement>(null)

  // on narrow screens, start at the most recent weeks
  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth
  }, [])

  return (
    <div className="space-y-2">
      <div ref={scroller} className="overflow-x-auto pb-2">
        <div className="flex w-max gap-[3px]">
          {weeks.map((week, i) => {
            const month = week[0].toLocaleDateString(undefined, { month: "short" })
            const newMonth = i > 0 && week[0].getMonth() !== weeks[i - 1][0].getMonth()
            return (
              <div key={dateKey(week[0])} className="flex w-3 flex-col gap-[3px]">
                <span className="h-4 text-[10px] whitespace-nowrap text-muted-foreground">
                  {newMonth ? month : ""}
                </span>
                {week.map((day) => {
                  const seconds = days[dateKey(day)] ?? 0
                  const label = `${day.toDateString()}: ${seconds ? `${Math.ceil(seconds / 60)} min` : "no practice"}`
                  return (
                    <div key={dateKey(day)} title={label} role="img" aria-label={label}
                      className={`size-3 rounded-[3px] ${SHADES[level(seconds)]}`} />
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
      <div className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
        Less
        {SHADES.map((shade) => <span key={shade} className={`size-3 rounded-[3px] ${shade}`} />)}
        More
      </div>
    </div>
  )
}
