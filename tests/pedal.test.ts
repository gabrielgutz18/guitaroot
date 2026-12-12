import assert from "node:assert/strict"
import { test } from "node:test"
import { AMPS, CABS, clockAngle, TONES } from "../src/lib/pedal.ts"

test("amp and cab lists match the manual's nine positions", () => {
  assert.equal(AMPS.length, 9)
  assert.equal(CABS.length, 9)
})

test("the requested tones exist", () => {
  const names = TONES.map((t) => t.name)
  for (const name of ["Heavy distortion", "Bright clean", "Worship", "Delay"]) {
    assert.ok(names.includes(name), name)
  }
})

test("every setting can be dialled in on the pedal", () => {
  for (const tone of TONES) {
    for (const slot of [tone.type, tone.cab]) {
      assert.ok(Number.isInteger(slot) && slot >= 1 && slot <= 9, `${tone.name}: slot ${slot}`)
    }
    for (const hour of [tone.volume, tone.reverb, tone.mix, tone.fb, tone.time, tone.mod, tone.tone, tone.gain]) {
      // a knob sweeps from 7 o'clock round to 5 o'clock
      assert.ok([7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5].includes(hour), `${tone.name}: ${hour} o'clock`)
    }
  }
})

test("each group of tones does what its name says", () => {
  for (const tone of TONES) {
    if (tone.group === "Heavy") assert.ok(tone.type >= 6, `${tone.name}: not a distortion amp`)
    if (tone.group === "Clean") assert.ok(tone.type <= 2, `${tone.name}: not a clean amp`)
    if (tone.group === "Delay" || tone.group === "Worship") assert.notEqual(tone.mix, 7, `${tone.name}: delay is off`)
  }
})

test("12 o'clock points up", () => {
  assert.equal(clockAngle(12), 0)
  assert.equal(clockAngle(7), -150)
  assert.equal(clockAngle(5), 150)
})
