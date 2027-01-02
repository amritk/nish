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

/** Whether two sounds are one, sample for sample. */
const isSame = (a: f32[], b: f32[]): boolean => a.length === b.length && apart(a, b, 0, toI32(a.length)) === 0.0

/** Whether a sound is finished: numbers, no louder than 0.95, and 0 at both ends. */
export const isFinished = (xs: readonly f32[]): boolean =>
  xs.length > 0 &&
  badSamples(xs) === 0 &&
  peakOf(xs) <= 0.95 &&
  sampleAt(xs, 0) === 0.0 &&
  sampleAt(xs, toI32(xs.length) - 1) === 0.0

/** Whether `xs` is `plain` at another level: its peak times `loudness`, or 0.949999. */
const isScaled = (xs: f32[], plain: readonly f32[], loudness: f64): boolean => {
  const peak = peakOf(plain)
  const want = Math.min(peak * loudness, 0.949999)
  const scaled: f32[] = []
  for (const x of plain) {
    scaled.push(toF32((toF64(x) * want) / peak))
  }
  return (
    xs.length === plain.length &&
    Math.abs(peakOf(xs) - want) < 0.000002 &&
    apart(xs, scaled, 0, toI32(xs.length)) < 0.000002
  )
}

/**
 * The tunings `tunes` wants a sound made with, in the order it reads them. They
 * are handed over, and not a function that makes the sound: a build as a library
 * refuses an export that takes a function.
 */
export const trials = (): Tuning[] => [
  tuned(1.0, 1.0, 1.0),
  tuned(0.5, 1.0, 1.0),
  tuned(1.5, 1.0, 1.0),
  tuned(4.0, 1.0, 1.0),
  tuned(1.0, 0.5, 1.0),
  tuned(1.0, 1.5, 1.0),
  tuned(1.0, 1.0, 0.5),
  tuned(1.0, 1.0, 2.0),
  tuned(4.0, 4.0, 4.0),
  tuned(INFINITE, INFINITE, INFINITE),
  tuned(1.0e300, 4.5, 1.0e300),
  tuned(1.0, 0.25, 0.25),
  tuned(1.0, -INFINITE, -1.0),
  tuned(1.0, 0.0, 0.2),
  tuned(-1.0, 1.0, 1.0),
  tuned(NAN, NAN, NAN),
]

/** One of the takes, or no samples where there is none. */
const takeAt = (takes: f32[][], i: i32): f32[] => (i >= 0 && i < toI32(takes.length) ? takes[i] : [])

/**
 * Hold a sound to what each number of a `Tuning` does to it. `plain` is the
 * sound without one and `takes` the sound with each of `trials`. `half` is the
 * most that the middle of its pitches may be at a pitch of 0.5, as a part of
 * what it is at 1: a half for a tone, and more for the hiss of a cymbal, which
 * the highest pitch there is holds down already.
 */
export const tunes = (t: Suite, name: string, plain: f32[], takes: f32[][], half: f64): void => {
  if (takes.length !== 16) {
    t.fail(`${name}: a take for each trial`, `got ${toI32(takes.length)}`)
    return
  }
  const size = toF64(plain.length)
  t.ok(`${name}: a tuning of ones changes nothing`, isSame(takeAt(takes, 0), plain))

  t.ok(
    `${name}: loudness multiplies the peak, up to 0.95`,
    isScaled(takeAt(takes, 1), plain, 0.5) &&
      isScaled(takeAt(takes, 2), plain, 1.5) &&
      isScaled(takeAt(takes, 3), plain, 4.0)
  )

  const middle = middleHz(plain)
  const low = takeAt(takes, 4)
  const high = takeAt(takes, 5)
  t.ok(
    `${name}: pitch moves its pitches and not its length`,
    middleHz(low) < middle * half &&
      middleHz(high) > middle * (half < 0.7 ? 1.3 : 1.1) &&
      low.length === plain.length &&
      high.length === plain.length
  )

  // Not only the count: what is in the sound comes that much sooner or later.
  const passed = passedAt(plain, 0.95)
  const short = takeAt(takes, 6)
  const long = takeAt(takes, 7)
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

  const most = takeAt(takes, 8)
  const least = takeAt(takes, 11)
  t.ok(
    `${name}: a number out of range is the nearest in it`,
    isSame(takeAt(takes, 9), most) &&
      isSame(takeAt(takes, 10), most) &&
      isSame(takeAt(takes, 12), least) &&
      isSame(takeAt(takes, 13), least) &&
      peakOf(takeAt(takes, 14)) === 0.0 &&
      toF64(most.length) === size * 4.0 &&
      toF64(least.length) === size * 0.25 &&
      isFinished(most) &&
      isFinished(least)
  )
  t.ok(`${name}: one that is not a number is 1`, isSame(takeAt(takes, 15), plain))
}
