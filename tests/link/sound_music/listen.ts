// What a world plays, kept to be measured, and a sound held to its sum.
import { SoundWorld } from "nish/sound/mixer"
import { Suite } from "nish/testing"
import { sampleAt } from "../sound_measure"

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
