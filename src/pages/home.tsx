import { BookOpen, Guitar, Hand, ListMusic, Mic, Music, Play, SlidersHorizontal, Timer, Zap } from "lucide-react"
import { PracticeCalendar } from "@/components/practice-calendar"
import { SyncCard } from "@/components/sync-card"
import type { Page } from "@/lib/pages"
import { dateKey, loadStats, streak } from "@/lib/stats"
import { useSyncStatus } from "@/lib/sync"

const CHOICES = [
  { page: "songs", icon: ListMusic, title: "Songs", text: "Lead, rhythm and acoustic" },
  { page: "pedal", icon: SlidersHorizontal, title: "Pedal tones", text: "Cube Baby knob settings" },
  { page: "tuner", icon: Mic, title: "Tuner", text: "Tune with your microphone" },
  { page: "finger-exercises", icon: Hand, title: "Finger exercises", text: "Build strength and control" },
  { page: "routine", icon: Timer, title: "Daily routine", text: "23 guided minutes" },
  { page: "play-along", icon: Play, title: "Play along", text: "Follow the moving notes" },
  { page: "lesson-reading", icon: BookOpen, title: "Read tabs", text: "Frets, tabs and vibrato" },
  { page: "chords-basic", icon: Guitar, title: "Chords", text: "Shapes and quick changes" },
  { page: "scale-minor", icon: Music, title: "Scales", text: "Minor pentatonic positions" },
  { page: "techniques", icon: Zap, title: "Techniques", text: "Bends, slides and more" },
] as const

function greeting(hour: number) {
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

export function HomePage({ onSelect }: { onSelect: (page: Page) => void }) {
  // also redraws the page when a sync brings in new numbers
  const syncStatus = useSyncStatus()
  const { seconds, best, days } = loadStats()
  const scores = Object.entries(best).sort((a, b) => b[1] - a[1])
  const now = new Date()
  const today = Math.floor((days[dateKey(now)] ?? 0) / 60)
  const stats = [
    { label: "Today", value: `${today} min` },
    { label: "Streak", value: `${streak(days)} ${streak(days) === 1 ? "day" : "days"}` },
    { label: "All time", value: `${Math.floor(seconds / 60)} min` },
  ]

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-3xl font-light">{greeting(now.getHours())}!</h2>
        <p className="text-muted-foreground">What should we do today?</p>
      </header>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CHOICES.map(({ page, icon: Icon, title, text }) => (
          <li key={page}>
            <button type="button" onClick={() => onSelect(page)}
              className="flex h-full w-full items-start gap-3 rounded-lg border p-4 text-left hover:bg-muted">
              <Icon strokeWidth={1.5} className="mt-1 size-5 shrink-0" />
              <span>
                <span className="block">{title}</span>
                <span className="text-sm text-muted-foreground">{text}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dl className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border p-4">
            <dt className="text-xs tracking-wider text-muted-foreground uppercase">{s.label}</dt>
            <dd className="text-2xl font-light tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>

      <section className="space-y-3 rounded-lg border p-4">
        <h3 className="text-sm tracking-wider uppercase">Practice calendar</h3>
        <PracticeCalendar days={days} />
      </section>

      {scores.length > 0 && (
        <section className="rounded-lg border p-4">
          <h3 className="text-sm tracking-wider uppercase">Best chord changes per minute</h3>
          <ul>
            {scores.map(([pair, count]) => (
              <li key={pair} className="flex justify-between border-b py-1 last:border-0">
                <span>{pair}</span>
                <span className="tabular-nums">{count}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {import.meta.env.MODE !== "desktop" && <SyncCard status={syncStatus} />}
    </div>
  )
}
