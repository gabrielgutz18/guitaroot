const MIN_HZ = 70
const MAX_HZ = 1000
// quieter than this is treated as silence
const MIN_LEVEL = 0.005
// how alike the wave must be to itself one period later (lower is stricter)
const THRESHOLD = 0.15

/** The fundamental frequency of a single note (YIN method), or null if there's no clear one. */
export function detectPitch(samples: Float32Array, sampleRate: number): number | null {
  const size = Math.floor(samples.length / 2)
  let energy = 0
  for (let i = 0; i < size; i++) energy += samples[i] ** 2
  if (Math.sqrt(energy / size) < MIN_LEVEL) return null

  const maxLag = Math.min(size, Math.ceil(sampleRate / MIN_HZ) + 1)
  // difference between the wave and a shifted copy, relative to the average of the shorter shifts
  const diff = new Float32Array(maxLag)
  diff[0] = 1
  let sum = 0
  for (let lag = 1; lag < maxLag; lag++) {
    let d = 0
    for (let i = 0; i < size; i++) d += (samples[i] - samples[i + lag]) ** 2
    sum += d
    diff[lag] = sum === 0 ? 1 : (d * lag) / sum
  }

  for (let lag = Math.floor(sampleRate / MAX_HZ); lag < maxLag - 1; lag++) {
    if (diff[lag] >= THRESHOLD) continue
    while (lag + 1 < maxLag - 1 && diff[lag + 1] < diff[lag]) lag++
    // fit a parabola through the dip to land between two samples
    const [a, b, c] = [diff[lag - 1], diff[lag], diff[lag + 1]]
    const curve = a - 2 * b + c
    return sampleRate / (lag + (curve === 0 ? 0 : (a - c) / (2 * curve)))
  }
  return null
}

/** The note number (MIDI, may be fractional) of a frequency; A4 = 440 Hz = 69. */
export function midiFromFrequency(hz: number) {
  return 69 + 12 * Math.log2(hz / 440)
}
