import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { NOTES, TUNING } from "@/lib/guitar"
import { detectPitch, midiFromFrequency } from "@/lib/pitch"

const STRING_NAMES = ["E", "A", "D", "G", "B", "e"]
// within this many cents counts as in tune
const IN_TUNE = 5

function explain(error: unknown) {
  const name = error instanceof Error ? error.name : ""
  if (name === "NotAllowedError") return "The microphone is blocked. Allow it in your browser's address bar, then press Start."
  if (name === "NotFoundError" || name === "OverconstrainedError") return "That input wasn't found. Plug it in or pick another."
  return "Couldn't open the microphone. Another program may be using it."
}

export function TunerPage() {
  const [listening, setListening] = useState(false)
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [deviceId, setDeviceId] = useState("")
  // which string is being tuned; null = whichever is closest
  const [target, setTarget] = useState<number | null>(null)
  const [pitch, setPitch] = useState<number | null>(null)
  const [error, setError] = useState("")
  const audio = useRef<AudioContext | null>(null)

  useEffect(
    () => () => {
      void audio.current?.close()
      audio.current = null
    },
    []
  )

  useEffect(() => {
    const ctx = audio.current
    if (!listening || !ctx) return
    let cancelled = false
    let stream: MediaStream | undefined
    let source: MediaStreamAudioSourceNode | undefined
    let timer: ReturnType<typeof setInterval> | undefined

    function fail(message: string) {
      setError(message)
      setListening(false)
    }

    async function listen() {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          deviceId: deviceId ? { exact: deviceId } : undefined,
          // voice clean-up distorts a guitar signal
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      })
      // stopped or left the page while the permission prompt was open
      if (cancelled) return stream.getTracks().forEach((t) => t.stop())
      stream.getAudioTracks()[0].onended = () => fail("The input was disconnected.")

      const analyser = ctx!.createAnalyser()
      analyser.fftSize = 4096
      source = ctx!.createMediaStreamSource(stream)
      source.connect(analyser)
      const samples = new Float32Array(analyser.fftSize)
      let heard = 0

      timer = setInterval(() => {
        analyser.getFloatTimeDomainData(samples)
        const hz = detectPitch(samples, ctx!.sampleRate)
        if (hz !== null) {
          heard = Date.now()
          setPitch(hz)
        } else if (Date.now() - heard > 1500) {
          setPitch(null)
        }
      }, 80)

      // device names are only readable once permission is granted
      const all = await navigator.mediaDevices.enumerateDevices()
      if (!cancelled) setDevices(all.filter((d) => d.kind === "audioinput" && d.deviceId))
    }

    listen().catch((e) => {
      if (!cancelled) fail(explain(e))
    })

    return () => {
      cancelled = true
      clearInterval(timer)
      source?.disconnect()
      stream?.getTracks().forEach((t) => t.stop())
      setPitch(null)
    }
  }, [listening, deviceId])

  function toggle() {
    if (listening) return setListening(false)
    if (!navigator.mediaDevices) {
      return setError("The microphone only works on localhost or an https:// address.")
    }
    setError("")
    // browsers only allow audio to start from a click
    audio.current ??= new AudioContext()
    void audio.current.resume()
    setListening(true)
  }

  const midi = pitch === null ? null : midiFromFrequency(pitch)
  const closest =
    midi === null
      ? null
      : TUNING.reduce((best, note, i) => (Math.abs(midi - note) < Math.abs(midi - TUNING[best]) ? i : best), 0)
  const string = target ?? closest
  const cents = midi === null || string === null ? null : Math.round((midi - TUNING[string]) * 100)
  const inTune = cents !== null && Math.abs(cents) <= IN_TUNE

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-light">Tuner</h2>
        <p className="text-muted-foreground">
          Play one string at a time and let it ring. With a pedal or amp, turn effects like delay and reverb off.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        <Button variant={target === null ? "default" : "outline"} aria-pressed={target === null} onClick={() => setTarget(null)}>
          Auto
        </Button>
        {STRING_NAMES.map((name, i) => (
          <Button key={i} variant={target === i ? "default" : "outline"} aria-pressed={target === i}
            onClick={() => setTarget(i)}>
            {name}
          </Button>
        ))}
      </div>

      <section className="space-y-3 rounded-lg border p-4 text-center">
        <p className={`text-6xl font-light ${inTune ? "text-emerald-600" : ""}`}>
          {string === null ? "–" : STRING_NAMES[string]}
        </p>
        <div className="relative mx-auto h-8 max-w-md border-b" aria-hidden="true">
          <span className="absolute bottom-0 left-1/2 h-8 w-px bg-emerald-600" />
          {cents !== null && (
            <span className={`absolute bottom-0 h-6 w-1 -translate-x-1/2 ${inTune ? "bg-emerald-600" : "bg-foreground"}`}
              style={{ left: `${50 + Math.max(-50, Math.min(50, cents))}%` }} />
          )}
        </div>
        <p className="text-lg" role="status">
          {cents === null
            ? listening ? "Play a string…" : "Press Start to use the microphone."
            : inTune ? "In tune" : cents < 0 ? "Too low: tighten the string" : "Too high: loosen the string"}
        </p>
        <p className="text-sm text-muted-foreground tabular-nums">
          {pitch === null || midi === null
            ? "\u00a0"
            : `Hearing ${NOTES[((Math.round(midi) % 12) + 12) % 12]} · ${pitch.toFixed(1)} Hz · ${cents! > 0 ? "+" : ""}${cents} cents`}
        </p>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <Button onClick={toggle}>{listening ? "Stop" : "Start"}</Button>
        {devices.length > 0 && (
          <label className="flex min-w-0 items-center gap-2">
            Input
            <select value={deviceId} onChange={(e) => setDeviceId(e.target.value)}
              className="min-w-0 max-w-xs rounded-md border bg-background px-2 py-1">
              <option value="">Default</option>
              {devices.map((d) => <option key={d.deviceId} value={d.deviceId}>{d.label}</option>)}
            </select>
          </label>
        )}
      </div>
      {error && <p role="alert" className="text-destructive">{error}</p>}
    </div>
  )
}
