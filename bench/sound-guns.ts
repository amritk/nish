// Every kind of sound nish/sound/guns makes (std/sound/guns.ts), under an
// instruction count. Each round renders one shot, one handling sound, one
// grenade, one bomb sound and one bullet, moving on to the next of each. The 9
// rounds reach every one of those but the shots, of which they reach each gun
// and each form (plain, suppressed, far, indoors), not every pair. Then a rifle
// is fired past a listener and a tenth of a second of it is mixed. A change to how any of them is put
// together shows here as a count that moves. It prints a checksum of the samples.
//
// `sound-guns time` prints instead what each kind costs, in nanoseconds a
// sample and in milliseconds for one second of sound, with the dearest of the
// sounds named by its place in its list. The budget is 2 ms for one second at
// 48,000 samples a second, which is 41.7 ns a sample.
import {
  Bomb,
  bomb,
  bulletCrack,
  bulletWhiz,
  Grenade,
  Gun,
  GunSound,
  grenade,
  gunHandling,
  gunShot,
  Handling,
  ricochet,
  shotInWorld,
  WorldGun,
} from "nish/sound/guns"
import { SOUND_NOW, SoundWorld } from "nish/sound/mixer"

const n: i32 = 9 // bench:n
const RATE: i32 = 48000
const KINDS: i32 = 8
const TIMED: i32 = 20
const BLOCK: i32 = 480

const kindNames = (): string[] => [
  "gunShot",
  "gunShot suppressed",
  "gunShot far",
  "gunShot indoors",
  "gunHandling",
  "grenade",
  "bomb",
  "bullets",
]

const guns = (): Gun[] => [Gun.Pistol, Gun.Smg, Gun.Rifle, Gun.Sniper, Gun.Shotgun, Gun.MachineGun]

const handlings = (): Handling[] => [
  Handling.DryFire,
  Handling.MagazineOut,
  Handling.MagazineIn,
  Handling.Bolt,
  Handling.Slide,
  Handling.Pump,
  Handling.Draw,
  Handling.Casing,
  Handling.Shell,
]

const grenades = (): Grenade[] => [Grenade.Explosive, Grenade.Flash, Grenade.Ringing, Grenade.Smoke]

const bombs = (): Bomb[] => [Bomb.Beep, Bomb.Plant, Bomb.Defuse, Bomb.Blast]

/** What is rendered: one of each kind, by number. */
class Rack {
  private readonly weapons: Gun[] = guns()
  private readonly touches: Handling[] = handlings()
  private readonly thrown: Grenade[] = grenades()
  private readonly charges: Bomb[] = bombs()

  /** How many different sounds a kind has. */
  countOf(kind: i32): i32 {
    if (kind < 4) {
      return toI32(this.weapons.length)
    }
    if (kind === 4) {
      return toI32(this.touches.length)
    }
    if (kind === 5) {
      return toI32(this.thrown.length)
    }
    return kind === 6 ? toI32(this.charges.length) : 3
  }

  /** Render sound `which` of a kind, going round again past the last. */
  render(kind: i32, which: i32, seed: i32): f32[] {
    const { charges, thrown, touches, weapons } = this
    if (kind < 4) {
      const sound = new GunSound(weapons[which % toI32(weapons.length)])
      sound.suppressed = kind === 1
      sound.distance = kind === 2 ? 400.0 : 0.0
      sound.indoors = kind === 3
      return gunShot(RATE, sound, seed)
    }
    if (kind === 4) {
      return gunHandling(RATE, touches[which % toI32(touches.length)], seed)
    }
    if (kind === 5) {
      return grenade(RATE, thrown[which % toI32(thrown.length)], seed)
    }
    if (kind === 6) {
      return bomb(RATE, charges[which % toI32(charges.length)], seed)
    }
    const bullet = which % 3
    if (bullet === 0) {
      return bulletCrack(RATE, seed)
    }
    return bullet === 1 ? bulletWhiz(RATE, seed) : ricochet(RATE, seed)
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
const time = (rack: Rack): void => {
  const names = kindNames()
  for (let kind: i32 = 0; kind < KINDS; kind++) {
    let nanos: f64 = 0.0
    let samples: f64 = 0.0
    let worst: f64 = 0.0
    let worstAt: i32 = 0
    let sum: f64 = 0.0
    for (let which: i32 = 0; which < rack.countOf(kind); which++) {
      let made: f64 = 0.0
      const from = monotonicNanos()
      for (let seed: i32 = 0; seed < TIMED; seed++) {
        const xs = rack.render(kind, which, seed)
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

/** A rifle fired past a listener, and the tenth of a second in which its crack arrives. */
const fired = (): f64 => {
  const world = new SoundWorld()
  const rifle = new WorldGun(world, new GunSound(Gun.Rifle), 1)
  shotInWorld(world, rifle, 30.0, 0.0, 2.0, -1.0, 0.0, 0.0, 200.0, 0.0, 0.0, 0.0, SOUND_NOW)
  const out: f32[] = new Array<f32>(BLOCK * 2)
  let sum: f64 = 0.0
  for (let block: i32 = 0; block < 10; block++) {
    world.mix(out, BLOCK)
    sum += sumOf(out)
  }
  return sum
}

export const main = (): i32 => {
  const rack = new Rack()
  if (process.argv.length > 1) {
    time(rack)
    return 0
  }
  let sum: f64 = 0.0
  for (let round: i32 = 0; round < n; round++) {
    // The kinds of shot take turns, as the rounds are fewer than their sounds.
    sum += sumOf(rack.render(round & 3, round, round))
    for (let kind: i32 = 4; kind < KINDS; kind++) {
      sum += sumOf(rack.render(kind, round, round))
    }
  }
  sum += fired()
  console.log(`${toI64(sum * 1000.0)}`)
  return 0
}
