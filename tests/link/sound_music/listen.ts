// What a world plays, kept to be measured.
import { SoundWorld } from "nish/sound/mixer"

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
