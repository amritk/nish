// What a world plays, kept to be measured.
import { SoundWorld } from "nish/sound/mixer"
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
