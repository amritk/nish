// What a world plays, kept to be measured, and a sound held to its sum and to
// what a `Tuning` does to it.
import { SoundWorld } from "nish/sound/mixer"
import { Tuning } from "nish/sound/parts"
import { Suite } from "nish/testing"
import { badSamples, peakOf, sampleAt, spectrum } from "../sound_measure"

const ZERO: f64 = 0.0
const NAN: f64 = ZERO / ZERO
const INFINITE: f64 = 1.0 / ZERO

/** The samples `world` gives the left ear in the next `frames`, or a few more: it mixes 128 at a time. */
export const heard = (world: SoundWorld, frames: i32): f32[] => {
  const out: f32[] = []
  const block = new Array<f32>(256)
  while (toI32(out.length) < frames) {
    world.mix(block, 128)
    for (let i: i32 = 0; i < 256 && i < toI32(block.length); i += 2) {
      out.push(block[i])
    }
  }
  return out
}

/** The most two sounds differ by from `from` up to `to`. */
export const apart = (a: f32[], b: f32[], from: i32, to: i32): f64 => {
  let far: f64 = 0.0
  for (let i = from; i < to; i++) {
    far = Math.max(far, Math.abs(sampleAt(a, i) - sampleAt(b, i)))
  }
  return far
}

/** The loudest sample from `from` up to `to`. */
export const loudest = (xs: f32[], from: i32, to: i32): f64 => {
  let most: f64 = 0.0
  for (let i = from; i < to; i++) {
    most = Math.max(most, Math.abs(sampleAt(xs, i)))
  }
  return most
}

/**
 * The sum of the samples, each times a weight that climbs from 1 to 2 and
 * starts again, so a sample that moved changes it as well as one that grew.
 */
const sumOf = (xs: readonly f32[]): f64 => {
  let sum: f64 = 0.0
  let weight: f64 = 1.0
  for (const x of xs) {
    sum += toF64(x) * weight
    weight = weight < 2.0 ? weight + 0.001953125 : 1.0
  }
  return sum
}

/**
 * Hold a sound to its length and its sum. The sum may be a hundred-thousandth
 * off, because two C libraries round the last bit of `exp` and `sin`
 * differently. Another seed, pitch, time or level moves it far more.
 */
export const pinned = (t: Suite, name: string, xs: readonly f32[], length: i32, sum: f64): void => {
  const got = sumOf(xs)
  if (toI32(xs.length) === length && Math.abs(got - sum) <= 0.00001) {
    t.pass(`${name}: the samples of before`)
  } else {
    t.fail(`${name}: the samples of before`, `got ${toI32(xs.length)}, ${got}`)
  }
}

/** A tuning with all three numbers. */
export const tuned = (loudness: f64, pitch: f64, length: f64): Tuning => {
  const tuning = new Tuning()
  tuning.loudness = loudness
  tuning.pitch = pitch
  tuning.length = length
  return tuning
}

/** The sum of `xs`. */
const totalOf = (xs: readonly f64[]): f64 => {
  let total: f64 = 0.0
  for (const x of xs) {
    total += x
  }
  return total
}

/** The pitch that half of a sound's energy is below, in Hz, over the whole of it. */
const middleHz = (xs: readonly f32[]): f64 => {
  // Quiet before it and after it, so that no part is at the foot of every window.
  const placed = new Array<f32>(32768)
  placed.fill(0.0)
  for (const x of xs) {
    placed.push(x)
  }
  for (let i: i32 = 0; i < 65536; i++) {
    placed.push(0.0)
  }
  const power = spectrum(placed, 0)
  for (let hop: i32 = 1; hop < 100; hop++) {
    const from = hop * 32768
    if (from >= toI32(xs.length)) {
      break
    }
    const more = spectrum(placed, from)
    for (let k: i32 = 0; k < toI32(power.length) && k < toI32(more.length); k++) {
      power[k] = power[k] + more[k]
    }
  }
  const half = totalOf(power) * 0.5
  let below: f64 = 0.0
  let hz: f64 = 0.0
  for (const x of power) {
    below += x
    if (below >= half) {
      return hz
    }
    hz += 24000.0 / toF64(power.length)
  }
  return hz
}

/** The sample by which `part` of a sound's energy has passed. */
const passedAt = (xs: readonly f32[], part: f64): f64 => {
  const energy: f64[] = []
  for (const x of xs) {
    energy.push(toF64(x) * toF64(x))
  }
  const most = totalOf(energy) * part
  let passed: f64 = 0.0
  let at: f64 = 0.0
  for (const x of energy) {
    passed += x
    if (passed >= most) {
      return at
    }
    at += 1.0
  }
  return at
}

/** A sound that can be made again with another tuning, and the same but for that. */
export type Making = (tuning: Tuning | null) => f32[]

/** Whether two sounds are one, sample for sample. */
const isSame = (a: f32[], b: f32[]): boolean => a.length === b.length && apart(a, b, 0, toI32(a.length)) === 0.0

/** Whether a sound is finished: numbers, no louder than 0.95, and 0 at both ends. */
export const isFinished = (xs: readonly f32[]): boolean =>
  xs.length > 0 &&
  badSamples(xs) === 0 &&
  peakOf(xs) <= 0.95 &&
  sampleAt(xs, 0) === 0.0 &&
  sampleAt(xs, toI32(xs.length) - 1) === 0.0

/** Whether `loudness` gives the plain sound at another level: its peak times `loudness`, or 0.949999. */
const isScaled = (make: Making, loudness: f64): boolean => {
  const plain = make(null)
  const peak = peakOf(plain)
  const want = Math.min(peak * loudness, 0.949999)
  const scaled: f32[] = []
  for (const x of plain) {
    scaled.push(toF32((toF64(x) * want) / peak))
  }
  const xs = make(tuned(loudness, 1.0, 1.0))
  return (
    xs.length === plain.length &&
    Math.abs(peakOf(xs) - want) < 0.000002 &&
    apart(xs, scaled, 0, toI32(xs.length)) < 0.000002
  )
}

/**
 * Hold a sound to what each number of a `Tuning` does to it. `half` is the most
 * that the middle of its pitches may be at a pitch of 0.5, as a part of what it
 * is at 1: a half for a tone, and more for the hiss of a cymbal, which the
 * highest pitch there is holds down already.
 */
export const tunes = (t: Suite, name: string, make: Making, half: f64): void => {
  const plain = make(null)
  const size = toF64(plain.length)
  t.ok(`${name}: a tuning of ones changes nothing`, isSame(make(new Tuning()), plain))

  t.ok(
    `${name}: loudness multiplies the peak, up to 0.95`,
    isScaled(make, 0.5) && isScaled(make, 1.5) && isScaled(make, 4.0)
  )

  const middle = middleHz(plain)
  const low = make(tuned(1.0, 0.5, 1.0))
  const high = make(tuned(1.0, 1.5, 1.0))
  t.ok(
    `${name}: pitch moves its pitches and not its length`,
    middleHz(low) < middle * half &&
      middleHz(high) > middle * (half < 0.7 ? 1.3 : 1.1) &&
      low.length === plain.length &&
      high.length === plain.length
  )

  // Not only the count: what is in the sound comes that much sooner or later.
  const passed = passedAt(plain, 0.95)
  const short = make(tuned(1.0, 1.0, 0.5))
  const long = make(tuned(1.0, 1.0, 2.0))
  const shorter = passedAt(short, 0.95) / passed
  const longer = passedAt(long, 0.95) / passed
  t.ok(
    `${name}: length multiplies the samples and when they come`,
    toF64(short.length) === size * 0.5 &&
      toF64(long.length) === size * 2.0 &&
      shorter > 0.3 &&
      shorter < 0.6 &&
      longer > 1.8 &&
      longer < 2.5
  )

  const most = make(tuned(4.0, 4.0, 4.0))
  const least = make(tuned(1.0, 0.25, 0.25))
  t.ok(
    `${name}: a number out of range is the nearest in it`,
    isSame(make(tuned(INFINITE, INFINITE, INFINITE)), most) &&
      isSame(make(tuned(1.0e300, 4.5, 1.0e300)), most) &&
      isSame(make(tuned(1.0, -INFINITE, -1.0)), least) &&
      isSame(make(tuned(1.0, 0.0, 0.2)), least) &&
      peakOf(make(tuned(-1.0, 1.0, 1.0))) === 0.0 &&
      toF64(most.length) === size * 4.0 &&
      toF64(least.length) === size * 0.25 &&
      isFinished(most) &&
      isFinished(least)
  )
  t.ok(`${name}: one that is not a number is 1`, isSame(make(tuned(NAN, NAN, NAN)), plain))
}
