// Every kind of sound nish/sound/foley and nish/sound/effects make
// (std/sound/foley.ts, std/sound/effects.ts), under an instruction count. Each
// round renders one footstep, one impact, one scrape, one break and one effect,
// moving on to the next surface, material and named effect, so each is rendered
// before 15 rounds are up. A change to how any of them is put together shows
// here as a count that moves. It prints a checksum of the samples.
//
// `sound-foley time` prints instead what each kind costs, in nanoseconds a
// sample and in milliseconds for one second of sound, with the dearest of the
// surfaces, materials and effects named. The budget is 2 ms for one second at
// 48,000 samples a second, which is 41.7 ns a sample.
import { Effect, Start } from "nish/sound/effects"
import { footstep, Gait, impact, Material, scrape, shatter, Surface } from "nish/sound/foley"

const n: i32 = 60 // bench:n
const RATE: i32 = 48000
const KINDS: i32 = 5
const TIMED: i32 = 100

const kindNames = (): string[] => ["footstep", "impact", "scrape", "shatter", "Effect.render"]

const surfaces = (): Surface[] => [
  Surface.Concrete,
  Surface.Tile,
  Surface.Wood,
  Surface.MetalGrate,
  Surface.MetalPlate,
  Surface.Gravel,
  Surface.Sand,
  Surface.Grass,
  Surface.Snow,
  Surface.Water,
  Surface.Carpet,
  Surface.Glass,
]

const materials = (): Material[] => [
  Material.Wood,
  Material.Metal,
  Material.Glass,
  Material.Concrete,
  Material.Plastic,
  Material.Earth,
  Material.Body,
]

const starts = (): Start[] => [
  Start.Laser,
  Start.Explosion,
  Start.Jump,
  Start.Pickup,
  Start.Hit,
  Start.HitMarker,
  Start.Headshot,
  Start.PowerUp,
  Start.Knife,
  Start.Door,
  Start.Clothing,
  Start.Gear,
  Start.MenuMove,
  Start.MenuSelect,
  Start.MenuBack,
]

/** What is rendered: one of each kind, by number. */
class Shelf {
  private readonly grounds: Surface[] = surfaces()
  private readonly stuffs: Material[] = materials()
  private readonly effects: Start[] = starts()

  /** How many different sounds a kind has. */
  countOf(kind: i32): i32 {
    if (kind === 0) {
      return toI32(this.grounds.length)
    }
    return kind === 4 ? toI32(this.effects.length) : toI32(this.stuffs.length)
  }

  /** Render sound `which` of a kind, going round again past the last. */
  render(kind: i32, which: i32, seed: i32): f32[] {
    const { effects, grounds, stuffs } = this
    if (kind === 0) {
      return footstep(RATE, grounds[which % toI32(grounds.length)], Gait.Walk, 80.0, seed)
    }
    if (kind === 4) {
      return new Effect(effects[which % toI32(effects.length)]).render(RATE, seed)
    }
    const material = stuffs[which % toI32(stuffs.length)]
    if (kind === 1) {
      return impact(RATE, material, 0.5, 0.8, seed)
    }
    return kind === 2 ? scrape(RATE, material, 0.5, 0.8, 0.5, seed) : shatter(RATE, material, 0.5, 0.8, seed)
  }
}

/** Every eighth sample, so that the checksum is a small part of the count. */
const sumOf = (xs: readonly f32[]): f64 => {
  let sum: f64 = 0.0
  for (let i: i32 = 0; i < toI32(xs.length); i += 8) {
    sum += toF64(xs[i])
  }
  return sum
}

/** What each kind costs, and which of its sounds costs most a sample. */
const time = (shelf: Shelf): void => {
  const names = kindNames()
  for (let kind: i32 = 0; kind < KINDS; kind++) {
    let nanos: f64 = 0.0
    let samples: f64 = 0.0
    let worst: f64 = 0.0
    let worstAt: i32 = 0
    let sum: f64 = 0.0
    for (let which: i32 = 0; which < shelf.countOf(kind); which++) {
      let made: f64 = 0.0
      const from = monotonicNanos()
      for (let seed: i32 = 0; seed < TIMED; seed++) {
        const xs = shelf.render(kind, which, seed)
        made += toF64(xs.length)
        sum += toF64(xs[toI32(xs.length) >> 1])
      }
      const took = toF64(monotonicNanos() - from)
      nanos += took
      samples += made
      if (took / made > worst) {
        worst = took / made
        worstAt = which
      }
    }
    const each = nanos / samples
    console.log(
      `${names[kind]}: ${each} ns a sample, ${each * 0.048} ms a second of sound; the dearest is ${worstAt}, ${worst} ns (${sum})`
    )
  }
}

export const main = (): i32 => {
  const shelf = new Shelf()
  if (process.argv.length > 1) {
    time(shelf)
    return 0
  }
  let sum: f64 = 0.0
  for (let round: i32 = 0; round < n; round++) {
    for (let kind: i32 = 0; kind < KINDS; kind++) {
      sum += sumOf(shelf.render(kind, round, round))
    }
  }
  console.log(`${toI64(sum * 1000.0)}`)
  return 0
}
