import { useState } from "react"
import { Button } from "@/components/ui/button"
import { AMPS, CABS, clockAngle, TONES, type Tone, type ToneGroup } from "@/lib/pedal"

const GROUPS: ToneGroup[] = ["Heavy", "Drive", "Clean", "Worship", "Delay"]

function Knob({ label, value, hour, off = false }: { label: string; value: string; hour?: number; off?: boolean }) {
  return (
    <div className={`flex flex-col items-center text-center ${off ? "text-muted-foreground" : ""}`}>
      <svg viewBox="0 0 40 40" className="w-10" aria-hidden="true">
        <circle cx={20} cy={20} r={17} fill="none" stroke="currentColor" />
        {hour === undefined ? (
          // the two selector knobs show their position number instead of an angle
          <text x={20} y={25} textAnchor="middle" fontSize={14} fill="currentColor">{value}</text>
        ) : (
          <line x1={20} y1={20} x2={20} y2={6} stroke="currentColor" strokeWidth={3} strokeLinecap="round"
            transform={`rotate(${clockAngle(hour)} 20 20)`} />
        )}
      </svg>
      <span className="text-xs tracking-wide uppercase">{label}</span>
      {hour !== undefined && <span className="text-xs">{value}</span>}
    </div>
  )
}

function ToneCard({ tone }: { tone: Tone }) {
  const knob = (label: string, hour: number, offAt?: number) => (
    <Knob label={label} hour={hour} off={hour === offAt} value={hour === offAt ? "off" : `${hour}:00`} />
  )
  const modName = tone.mod === 12 ? "Mod" : clockAngle(tone.mod) < 0 ? "Chorus" : "Phaser"
  const switches = [
    tone.cab > 1 || tone.reverb !== 7 ? "A (cab, reverb)" : null,
    tone.mix !== 7 || tone.mod !== 12 ? "B (delay, mod)" : null,
    "C (amp)",
  ].filter(Boolean)

  return (
    <article className="space-y-3 rounded-lg border p-4">
      <header>
        <h3 className="text-lg">{tone.name}</h3>
        <p className="text-sm text-muted-foreground">{tone.use}</p>
      </header>
      {/* same left-to-right order as the knobs on the pedal */}
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
        {knob("Volume", tone.volume)}
        <Knob label="IR cab" value={String(tone.cab)} />
        {knob("Reverb", tone.reverb, 7)}
        {knob("Mix", tone.mix, 7)}
        {knob("FB", tone.fb, tone.mix === 7 ? tone.fb : undefined)}
        {knob("Time", tone.time, tone.mix === 7 ? tone.time : undefined)}
        {knob(modName, tone.mod, 12)}
        {knob("Tone", tone.tone)}
        {knob("Gain", tone.gain)}
        <Knob label="Type" value={String(tone.type)} />
      </div>
      <p className="text-sm">
        Amp {tone.type}: {AMPS[tone.type - 1]} · Cab {tone.cab}: {CABS[tone.cab - 1]} · Switches on: {switches.join(", ")}
      </p>
    </article>
  )
}

export function PedalPage() {
  const [group, setGroup] = useState<ToneGroup | null>(null)
  const tones = group ? TONES.filter((t) => t.group === group) : TONES

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-light">Pedal tones</h2>
        <p className="text-muted-foreground">
          Knob settings for the M-VAVE Cube Baby. They are starting points: adjust by ear for your guitar and speaker.
        </p>
      </header>

      <section className="space-y-2 rounded-lg border p-4 text-sm">
        <h3 className="tracking-wider uppercase">How to save a tone to the pedal</h3>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Quickly tap footswitches B and C together for LIVE mode (holding them opens the tuner). The knobs do nothing in PRESET mode.</li>
          <li>Tap A, B or C until the parts listed under "Switches on" are on, then set the knobs.</li>
          <li>Hold A, B or C for 2 seconds to save. The light flashes fast, then slow again, when it has saved. This replaces the tone on that switch.</li>
          <li>Tap B and C together again to go back to your three saved tones.</li>
        </ol>
        <p className="text-muted-foreground">
          The pedal holds three tones. A good set is Heavy distortion on A, Bright clean on B and Worship on C.
        </p>
        <p className="text-muted-foreground">
          IR CAB and TYPE: count positions from fully left, starting at 1. Plugged into a guitar amp, set IR CAB to 1 (off);
          for headphones, a PA or recording, use the number shown.
          In LIVE mode a knob lights up when its effect is on: if a card shows an effect but the light is off, turn that knob a
          little further from off.
        </p>
      </section>

      <div role="group" aria-label="Kind of tone" className="flex flex-wrap gap-2">
        {[null, ...GROUPS].map((g) => (
          <Button key={g ?? "All"} variant={group === g ? "default" : "outline"} aria-pressed={group === g} onClick={() => setGroup(g)}>
            {g ?? "All"}
          </Button>
        ))}
      </div>

      <div className="space-y-3">
        {tones.map((tone) => <ToneCard key={tone.name} tone={tone} />)}
      </div>
    </div>
  )
}
