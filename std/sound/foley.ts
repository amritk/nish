/**
 * `nish/sound/foley` — the sounds of people and things touching each other:
 * footsteps on twelve grounds, and impacts, scrapes and breaks in seven
 * materials. Every sound is worked out from a few numbers, so there are no
 * recordings to load.
 *
 * Each function makes one whole sound and returns it as a new array of mono
 * samples. Call them while the game loads, a few seeds of each, and only play
 * the results during it:
 *
 *     import { Footsteps, Gait, impact, Material, Surface } from "nish/sound/foley";
 *
 *     const steps = new Footsteps(48000, Surface.Gravel, Gait.Walk, 80.0, 8, 1);
 *     const clank = impact(48000, Material.Metal, 0.4, 0.8, 1);
 *     // Then in the game loop, with the metres moved since the last frame:
 *     if (steps.moved(metres)) {
 *       play(steps.next());
 *     }
 *
 * A step is a heel, a toe and the ground. Hard ground rings, loose ground is
 * many small random grains, and water adds bubbles. An impact is a short knock
 * and the ringing of what was struck: more force makes it louder and moves its
 * energy upward, as a real contact does. A break is one impact and a shower of
 * small ones.
 *
 * The methods come from published work, written here in our own way: loose
 * ground from P. R. Cook's PhISM (1997), struck objects from the modal
 * synthesis of K. van den Doel and D. K. Pai (1998), and the pitch of a bubble
 * from M. Minnaert (1933).
 *
 * Every sound starts and ends on a sample of exactly 0, stays within 0.95 of
 * full scale either way, and is the same for the same arguments every time.
 *
 * Nothing here fails. A setting that is not a number, or is outside its range,
 * becomes one that works, as each parameter says. Every index is guarded by a
 * length test, so a `--deny-panics` program can call all of it.
 *
 * Pure: no capability, no I/O and no clock.
 */
import { add, f32x4, loadF32x4, mul, splatF32x4, store, sub } from "nish:simd"
import { Rng } from "nish/random"
import { fade, Filter, mixInto, Noise, normalise, softClip } from "nish/sound/parts"

/** What a foot lands on. */
export enum Surface {
  /** Hard and dull: a click with little ringing. */
  Concrete,
  /** Hard and bright, with a short high ring. */
  Tile,
  /** Floorboards, hollow underneath. */
  Wood,
  /** An open walkway: thin, high and rattling. */
  MetalGrate,
  /** A solid sheet: lower than a grate, and booming. */
  MetalPlate,
  /** Loose stones that grind for a moment. */
  Gravel,
  /** Many fine grains: a soft hiss. */
  Sand,
  /** A soft rustle. */
  Grass,
  /** A slow, squeaking crunch. */
  Snow,
  /** A shallow splash, with bubbles. */
  Water,
  /** Almost only the thud of the foot. */
  Carpet,
  /** Broken glass on a hard floor. */
  Glass,
}

/** How a foot lands. */
export enum Gait {
  /** An everyday step, heel and then toe. */
  Walk,
  /** Harder and quicker, with the heel and toe close together. */
  Run,
  /** Slow and quiet. */
  Crouch,
  /** The push away from the ground. */
  Jump,
  /** Both feet coming down, the heaviest of them. */
  Land,
}

/** What a thing is made of. */
export enum Material {
  /** A board, a crate or a door. */
  Wood,
  /** A plate, a pipe or a blade: rings the longest. */
  Metal,
  /** A pane or a bottle: high and clear. */
  Glass,
  /** Stone and brick too: a hard knock that hardly rings. */
  Concrete,
  /** A box or a casing: light and dry. */
  Plastic,
  /** Soil or sand: a dull thud. */
  Earth,
  /** A person or an animal: soft and low. */
  Body,
}

/** One whole turn, in radians. */
const TURN: f64 = 6.283185307179586

/** ln(1/1000): the fall of 60 dB that every decay time here is measured to. */
const LN_60_DB: f64 = -6.907755278982137

/** The loudest sample any sound here may have: a hair under 0.95, so that rounding never passes it. */
const LOUDEST: f64 = 0.949999

/** How many pieces the softest blow that breaks a thing makes of it. */
const FEWEST_PIECES: f64 = 14.0

/** The most variants a `Footsteps` keeps. */
const MOST_VARIANTS: f64 = 32.0

/** Hold `x` between `low` and `high`; `other` when it is not a number. */
const within = (x: f64, low: f64, high: f64, other: f64): f64 => {
  if (x >= low) {
    return x > high ? high : x
  }
  return x < low ? low : other
}

/** A silent block. */
const silence = (frames: i32): f32[] => {
  if (frames < 0) {
    return []
  }
  const xs = new Array<f32>(frames)
  xs.fill(0.0)
  return xs
}

/** `share` of the way from `low` to `high`, in even steps of pitch. */
const pitchBetween = (low: f64, high: f64, share: f64): f64 => low * Math.exp(Math.log(high / low) * share)

/**
 * One sound being put together: the samples so far, and the chance that makes
 * each seed different. Every method adds one thing at a time given in seconds
 * from the start, and drops whatever falls past the end.
 */
class Layers {
  private out: f32[]
  private hz: f64
  private chance: Rng
  private rate: i32

  constructor(rate: i32, seconds: f64, seed: i32) {
    this.rate = rate >= 1000 && rate <= 1000000 ? rate : 48000
    this.hz = toF64(this.rate)
    this.out = silence(toI32(within(seconds, 0.01, 60.0, 1.0) * this.hz))
    this.chance = new Rng(seed)
  }

  /** The next random number, from 0 up to but not including 1. */
  roll(): f64 {
    return this.chance.nextF64()
  }

  /** `x`, moved at random by up to `share` of itself either way. */
  near(x: f64, share: f64): f64 {
    return x * (1.0 + share * (2.0 * this.roll() - 1.0))
  }

  /**
   * One mode of a struck thing: a sine that starts from 0 and falls by 60 dB
   * in `seconds`, where it stops. It is made four samples at a time, by turning
   * the last four through four samples' worth of angle.
   */
  ring(at: f64, hz: f64, seconds: f64, level: f64): void {
    const share = hz / this.hz
    if (!(share > 0.0 && share <= 0.45)) {
      return
    }
    const { out } = this
    const frames = Math.max(seconds * this.hz, 4.0)
    const fall = LN_60_DB / frames
    const angle = share * TURN
    const keep = Math.exp(fall)
    const keep2 = keep * keep
    const amps = mul(splatF32x4(toF32(level)), f32x4(1.0, toF32(keep), toF32(keep2), toF32(keep2 * keep)))
    let x = mul(
      amps,
      f32x4(1.0, toF32(Math.cos(angle)), toF32(Math.cos(2.0 * angle)), toF32(Math.cos(3.0 * angle)))
    )
    let y = mul(
      amps,
      f32x4(0.0, toF32(Math.sin(angle)), toF32(Math.sin(2.0 * angle)), toF32(Math.sin(3.0 * angle)))
    )
    const turnX = splatF32x4(toF32(keep2 * keep2 * Math.cos(4.0 * angle)))
    const turnY = splatF32x4(toF32(keep2 * keep2 * Math.sin(4.0 * angle)))
    const start = at * this.hz
    const end = toI32(Math.min(start + frames, toF64(out.length)))
    for (let i: i32 = toI32(start); i >= 0 && i < end && i <= toI32(out.length) - 4; i += 4) {
      store(add(loadF32x4(out, i), y), out, i)
      const next = sub(mul(x, turnX), mul(y, turnY))
      y = add(mul(x, turnY), mul(y, turnX))
      x = next
    }
  }

  /**
   * One bubble. It rings at the pitch its size gives it, and the pitch climbs
   * as it nears the surface, which is what makes a drop sound like a drop.
   */
  bubble(at: f64, hz: f64, seconds: f64, level: f64): void {
    const { out } = this
    const frames = Math.max(seconds * this.hz, 4.0)
    const start = at * this.hz
    const end = toI32(Math.min(start + frames, toF64(out.length)))
    const keep = Math.exp(LN_60_DB / frames)
    let phase: f64 = 0.0
    let step = Math.min(hz / this.hz, 0.2) * TURN
    const climb = step / frames
    let gain = level
    for (let i: i32 = toI32(start); i >= 0 && i < end && i < toI32(out.length); i++) {
      out[i] = out[i] + toF32(gain * Math.sin(phase))
      phase += step
      step += climb
      gain *= keep
    }
  }

  /**
   * A burst of noise between two pitches: it swells for `rise` seconds, then
   * falls by 60 dB in `fall`.
   */
  hiss(at: f64, rise: f64, fall: f64, low: f64, high: f64, level: f64): void {
    const { out } = this
    const start = at * this.hz
    const swell = Math.max(rise * this.hz, 1.0)
    const frames = Math.min(swell + fall * this.hz, toF64(out.length) - start)
    if (!(frames >= 1.0)) {
      return
    }
    const burst = silence(toI32(frames))
    new Noise(this.rate, this.chance.nextI32()).white(burst)
    const floor = new Filter(this.rate)
    floor.highPass(low, 0.7)
    floor.run(burst)
    const ceiling = new Filter(this.rate)
    ceiling.lowPass(high, 0.7)
    ceiling.run(burst)
    const keep = Math.exp(LN_60_DB / Math.max(fall * this.hz, 1.0))
    const step = level / swell
    let gain: f64 = 0.0
    let rising = true
    let to: i32 = toI32(start)
    for (let i: i32 = 0; i < toI32(burst.length) && to >= 0 && to < toI32(out.length); i++) {
      out[to] = out[to] + burst[i] * toF32(gain)
      to++
      if (rising) {
        gain += step
        rising = gain < level
      } else {
        gain *= keep
      }
    }
  }

  /**
   * Loose ground: `count` grains knocked about over `spread` seconds, most of
   * them early. Each is a tiny ring at a random pitch, and a few are far
   * louder than the rest.
   */
  grains(at: f64, spread: f64, count: i32, low: f64, high: f64, seconds: f64, level: f64): void {
    for (let i: i32 = 0; i < count; i++) {
      const late = this.roll()
      const loud = this.roll()
      this.ring(
        at + spread * late * Math.sqrt(late),
        pitchBetween(low, high, this.roll()),
        this.near(seconds, 0.4),
        level * (0.1 + 0.9 * loud * loud) * (1.0 - 0.7 * late)
      )
    }
  }

  /**
   * Fill the whole sound with one thing dragged over another: noise that
   * catches and lets go, by itself and through the three lowest modes.
   *
   * @param stuff what is dragged
   * @param size how big it is, in metres across
   * @param force how hard it is dragged, 0 to 1
   */
  drag(stuff: Stuff, size: f64, force: f64): void {
    const { out } = this
    const n = toI32(out.length)
    new Noise(this.rate, this.chance.nextI32()).white(out)
    // Each catch lasts a few thousandths of a second, and is as strong as chance makes it.
    const ease = toF32(1.0 - Math.exp(-1.0 / (0.0015 * this.hz)))
    let hold: f64 = 0.0
    let grip: f32 = 0.0
    let to: f32 = 0.0
    for (let i: i32 = 0; i < n && i < toI32(out.length); i++) {
      if (hold <= 0.0) {
        const pull = this.roll()
        to = toF32(0.15 + 0.85 * pull * pull)
        hold = (0.003 + 0.012 * this.roll()) * this.hz
      }
      hold -= 1.0
      grip += (to - grip) * ease
      out[i] = out[i] * grip
    }
    const hz = this.near(stuff.pitchAt(size), 0.04)
    // The rough places of a big thing are big too, and catch more slowly.
    const top = stuff.knockHz * (0.15 + 0.85 * force) * Math.pow(size / 0.3, -0.3)
    const ceiling = new Filter(this.rate)
    ceiling.lowPass(top, 0.7)
    ceiling.run(out)
    const rub = out.slice()
    fade(out, 0.25, 0.25)
    const heard = silence(n)
    const { ratios } = stuff
    for (let m: i32 = 0; m < 3 && m < toI32(ratios.length); m++) {
      const ratio = ratios[m]
      const mode = new Filter(this.rate)
      mode.bandPass(this.near(hz * ratio, 0.02), 4.0 + 12.0 * Math.min(stuff.ring, 1.0))
      for (let i: i32 = 0; i < toI32(heard.length) && i < toI32(rub.length); i++) {
        heard[i] = rub[i]
      }
      mode.run(heard)
      const gain = 2.0 * stuff.tone * stuff.wake(ratio, force)
      mixInto(out, heard, gain, gain)
    }
  }

  /**
   * Press the loudest moments down towards the rest, so that one lucky peak
   * does not decide how loud the whole sound is. More `drive` is denser, and
   * a little brighter.
   */
  press(drive: f64): void {
    normalise(this.out, 1.0)
    softClip(this.out, drive)
  }

  /** The finished sound: 0 at both ends, and `peak` at its loudest. */
  finish(peak: f64): f32[] {
    const { out } = this
    const n = toI32(out.length)
    const rise = toI32(Math.max(0.0006 * this.hz, 1.0))
    const fall = Math.min(0.02 * this.hz, toF64(n) * 0.25)
    for (let i: i32 = 0; i < rise && i < n; i++) {
      out[i] = out[i] * (toF32(i) / toF32(rise))
    }
    for (let left: i32 = 0; toF64(left) < fall && left < n; left++) {
      const i = n - 1 - left
      if (i >= 0 && i < toI32(out.length)) {
        out[i] = out[i] * toF32(toF64(left) / fall)
      }
    }
    normalise(out, within(peak, 0.0, LOUDEST, 0.0))
    return out
  }
}

/** How loud a step on a surface is beside the others. */
const surfaceLevel = (surface: Surface): f64 => {
  switch (surface) {
    case Surface.Concrete:
      return 0.7
    case Surface.Tile:
      return 0.75
    case Surface.Wood:
      return 0.8
    case Surface.MetalGrate:
      return 0.9
    case Surface.MetalPlate:
      return 0.95
    case Surface.Gravel:
      return 0.8
    case Surface.Sand:
      return 0.45
    case Surface.Grass:
      return 0.4
    case Surface.Snow:
      return 0.5
    case Surface.Water:
      return 0.75
    case Surface.Carpet:
      return 0.3
    default:
      return 0.75
  }
}

/** How long a surface goes on sounding after the foot has landed, in seconds. */
const surfaceTail = (surface: Surface): f64 => {
  switch (surface) {
    case Surface.MetalPlate:
      return 0.6
    case Surface.MetalGrate:
      return 0.4
    case Surface.Water:
      return 0.35
    case Surface.Wood:
    case Surface.Gravel:
    case Surface.Grass:
    case Surface.Snow:
    case Surface.Glass:
      return 0.25
    default:
      return 0.18
  }
}

/**
 * One part of a foot meeting the ground.
 *
 * @param s the sound to add to
 * @param surface what it lands on
 * @param at when, in seconds
 * @param hard how hard, 1 for the heel of a walk
 * @param deep how much of the body's weight comes down with it, 0 to 1 or so
 * @param low what to multiply the pitch of the thud by; a heavier body is lower
 * @param bright what to multiply the pitch of the scuff by; a softer foot is darker
 */
const touch = (s: Layers, surface: Surface, at: f64, hard: f64, deep: f64, low: f64, bright: f64): void => {
  const thud = s.near(hard * deep, 0.25)
  switch (surface) {
    case Surface.Concrete:
      s.ring(at, s.near(118.0, 0.14) * low, s.near(0.07, 0.3), 0.8 * thud)
      s.ring(at, s.near(236.0, 0.12) * low, 0.04, 0.45 * thud)
      s.hiss(at, 0.0008, 0.035, 500.0, 2800.0 * bright, s.near(1.2, 0.25) * hard)
      s.grains(at + 0.004, 0.05, 10, 2500.0 * bright, 5500.0 * bright, 0.004, 0.18 * hard)
      return
    case Surface.Tile:
      s.ring(at, s.near(150.0, 0.06) * low, 0.05, 0.5 * thud)
      s.ring(at, s.near(1750.0, 0.05), 0.06, 0.4 * hard)
      s.ring(at, s.near(2900.0, 0.05), 0.05, 0.4 * hard)
      s.ring(at, s.near(4300.0, 0.05), 0.04, 0.35 * hard)
      s.hiss(at, 0.0004, 0.018, 2200.0, 7500.0 * bright, 1.2 * hard)
      return
    case Surface.Wood:
      // A board over a hollow: a few low modes that ring on under the knock.
      s.ring(at, s.near(92.0, 0.05) * low, 0.22, 0.8 * thud)
      s.ring(at, s.near(187.0, 0.05), 0.19, 0.6 * hard)
      s.ring(at, s.near(318.0, 0.06), 0.15, 0.5 * hard)
      s.ring(at, s.near(530.0, 0.06), 0.1, 0.35 * hard)
      s.ring(at, s.near(870.0, 0.06), 0.06, 0.2 * hard)
      s.hiss(at, 0.001, 0.025, 300.0, 1500.0 * bright, 0.6 * hard)
      return
    case Surface.MetalGrate: {
      // The grate jumps in its frame, so it is struck again a moment later.
      let blow = hard
      let when = at
      for (let i: i32 = 0; i < 3; i++) {
        s.ring(when, s.near(640.0, 0.04), 0.22, 0.4 * blow)
        s.ring(when, s.near(1130.0, 0.04), 0.3, 0.45 * blow)
        s.ring(when, s.near(1870.0, 0.04), 0.28, 0.4 * blow)
        s.ring(when, s.near(2960.0, 0.04), 0.2, 0.35 * blow)
        s.ring(when, s.near(4520.0, 0.04), 0.14, 0.25 * blow)
        when += s.near(0.024, 0.35)
        blow *= 0.45
      }
      s.ring(at, s.near(130.0, 0.05) * low, 0.08, 0.4 * thud)
      s.hiss(at, 0.0005, 0.02, 1500.0, 6000.0 * bright, 0.4 * hard)
      return
    }
    case Surface.MetalPlate:
      s.ring(at, s.near(74.0, 0.04) * low, 0.45, 0.7 * thud)
      s.ring(at, s.near(163.0, 0.04), 0.6, 0.6 * hard)
      s.ring(at, s.near(287.0, 0.04), 0.6, 0.5 * hard)
      s.ring(at, s.near(446.0, 0.04), 0.5, 0.4 * hard)
      s.ring(at, s.near(731.0, 0.04), 0.4, 0.3 * hard)
      s.ring(at, s.near(1210.0, 0.04), 0.3, 0.2 * hard)
      s.hiss(at, 0.0006, 0.025, 600.0, 3000.0 * bright, 0.4 * hard)
      return
    case Surface.Gravel:
      s.ring(at, s.near(95.0, 0.08) * low, 0.06, 0.5 * thud)
      s.grains(at, 0.15, 110, 700.0 * bright, 4200.0 * bright, 0.007, 0.6 * hard)
      return
    case Surface.Sand:
      s.ring(at, s.near(82.0, 0.08) * low, 0.06, 0.16 * thud)
      s.hiss(at, 0.02, 0.12, 2600.0, 6500.0 * bright, 0.5 * hard)
      s.grains(at, 0.12, 90, 3500.0 * bright, 9000.0 * bright, 0.0025, 0.3 * hard)
      return
    case Surface.Grass:
      // Blades brush past before the foot is fully down, so the swish leads.
      s.ring(at + 0.01, s.near(78.0, 0.08) * low, 0.08, 0.55 * thud)
      s.hiss(at, 0.035, 0.15, 1800.0, 5200.0 * bright, 0.5 * hard)
      s.grains(at + 0.01, 0.12, 14, 1500.0 * bright, 5000.0 * bright, 0.006, 0.25 * hard)
      return
    case Surface.Snow:
      s.ring(at, s.near(88.0, 0.08) * low, 0.07, 0.3 * thud)
      s.hiss(at, 0.03, 0.12, 350.0, 1300.0 * bright, 0.35 * hard)
      s.grains(at, 0.16, 120, 550.0 * bright, 1700.0 * bright, 0.009, 0.4 * hard)
      return
    case Surface.Water:
      s.ring(at, s.near(105.0, 0.08) * low, 0.06, 0.3 * thud)
      s.hiss(at, 0.006, 0.2, 500.0, 3200.0 * bright, 0.7 * hard)
      for (let i: i32 = 0; i < 9; i++) {
        const when = at + 0.02 + 0.2 * s.roll()
        const size = s.roll()
        s.bubble(when, pitchBetween(1500.0, 420.0, size), 0.02 + 0.05 * size, 0.55 * hard * s.near(0.7, 0.4))
      }
      return
    case Surface.Carpet:
      // Little but the thud is heard, so the thud is what has to change from step to step.
      s.ring(at, s.near(72.0, 0.22) * low, s.near(0.09, 0.35), 0.75 * thud)
      s.ring(at + 0.012 * s.roll(), s.near(125.0, 0.2) * low, s.near(0.07, 0.35), s.near(0.5, 0.5) * thud)
      s.hiss(at, 0.006, 0.05, 150.0, 650.0 * bright, s.near(0.9, 0.3) * hard)
      return
    case Surface.Glass:
      s.ring(at, s.near(140.0, 0.06) * low, 0.05, 0.3 * thud)
      s.ring(at, s.near(2350.0, 0.04), 0.2, 0.35 * hard)
      s.ring(at, s.near(3900.0, 0.04), 0.18, 0.3 * hard)
      s.ring(at, s.near(6100.0, 0.04), 0.14, 0.3 * hard)
      s.grains(at + 0.003, 0.14, 24, 4500.0 * bright, 11000.0 * bright, 0.02, 0.45 * hard)
      return
  }
}

/**
 * One footstep.
 *
 * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
 * @param surface what the foot lands on
 * @param gait how it lands
 * @param weight the weight of the walker in kilograms; held to 5 to 500, and
 *   80 when it is not a number. A heavier one is louder, up to the 0.95 that no
 *   sound here goes over, and its thud is lower
 * @param seed which step of the many alike; every value works
 * @returns a new array of samples, 0.28 to 0.8 of a second long
 */
export const footstep = (rate: i32, surface: Surface, gait: Gait, weight: f64, seed: i32): f32[] => {
  const heavy = within(weight, 5.0, 500.0, 80.0) / 80.0
  const low = Math.pow(heavy, -0.25)
  const tail = surfaceTail(surface)
  let level: f64 = 0.5
  let gap: f64 = 0.0
  const s = new Layers(rate, tail + (gait === Gait.Crouch || gait === Gait.Walk ? 0.2 : 0.1), seed)
  switch (gait) {
    case Gait.Walk:
      gap = s.near(0.11, 0.15)
      touch(s, surface, 0.001, 1.0, 1.0, low, 1.0)
      touch(s, surface, gap, s.near(0.5, 0.2), 0.35, low * 1.3, 1.1)
      break
    case Gait.Run:
      level = 0.75
      gap = s.near(0.045, 0.2)
      touch(s, surface, 0.001, 1.0, 1.1, low, 1.15)
      touch(s, surface, gap, s.near(0.75, 0.15), 0.6, low * 1.2, 1.2)
      break
    case Gait.Crouch:
      // Toe first, then the heel is let down.
      level = 0.2
      gap = s.near(0.15, 0.15)
      touch(s, surface, 0.001, 0.6, 0.4, low * 1.2, 0.75)
      touch(s, surface, gap, s.near(0.9, 0.1), 0.8, low, 0.7)
      break
    case Gait.Jump:
      // The foot rolls off: a scuff, and hardly any weight.
      level = 0.55
      gap = s.near(0.05, 0.2)
      touch(s, surface, 0.001, 0.6, 0.5, low * 1.1, 1.0)
      touch(s, surface, gap, 1.0, 0.25, low * 1.4, 1.2)
      break
    case Gait.Land:
      level = 1.0
      gap = s.near(0.03, 0.4)
      touch(s, surface, 0.001, 1.0, 1.5, low * 0.85, 1.1)
      touch(s, surface, gap, s.near(0.85, 0.1), 1.3, low * 0.9, 1.0)
      break
  }
  return s.finish(level * surfaceLevel(surface) * Math.pow(heavy, 0.3))
}

/** How far one step of a gait carries, in metres. A jump and a landing cover none. */
const strideOf = (gait: Gait): f64 => {
  switch (gait) {
    case Gait.Walk:
      return 0.75
    case Gait.Run:
      return 1.3
    case Gait.Crouch:
      return 0.5
    default:
      return 0.0
  }
}

/**
 * The footsteps of one walker on one surface: several variants, made once, and
 * the choice of which to play and when.
 *
 * Every variant plays once, in a random order, before any plays again, and the
 * same one never plays twice running. Keep one for each surface and gait the
 * walker uses. Making it renders every variant, so do that at load; `moved`
 * and `next` allocate nothing.
 */
export class Footsteps {
  /** The variants, for a player that wants them all before the game starts. */
  readonly sounds: f32[][]
  // The order to play them in, and how many of it have played.
  private order: i32[]
  private played: i32 = 0
  private chance: Rng
  private stride: f64
  private walked: f64 = 0.0
  // What `next` gives if there is nothing to play, made once so that it allocates nothing.
  private nothing: f32[] = []

  /**
   * Make the variants.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
   * @param surface what the feet land on
   * @param gait how they land
   * @param weight the weight of the walker in kilograms, as for `footstep`
   * @param variants how many steps to make; held to 2 to 32
   * @param seed which walker; every value works
   */
  constructor(rate: i32, surface: Surface, gait: Gait, weight: f64, variants: i32, seed: i32) {
    const count = toI32(within(toF64(variants), 2.0, MOST_VARIANTS, 2.0))
    this.chance = new Rng(seed)
    this.stride = strideOf(gait)
    this.sounds = []
    this.order = []
    for (let i: i32 = 0; i < count; i++) {
      this.sounds.push(footstep(rate, surface, gait, weight, this.chance.nextI32()))
      this.order.push(i)
    }
    this.played = count
  }

  /**
   * Tell the walker how far it moved.
   *
   * @param metres the distance since the last call; below 0, or not a number,
   *   is 0
   * @returns true when a step is due, at most one a call however far it moved.
   *   Always false for `Jump` and `Land`, which are not about distance: play
   *   `next` when they happen
   */
  moved(metres: f64): boolean {
    if (this.stride <= 0.0) {
      return false
    }
    this.walked += within(metres, 0.0, 1000000.0, 0.0)
    if (this.walked < this.stride) {
      return false
    }
    this.walked -= this.stride * Math.floor(this.walked / this.stride)
    return true
  }

  /**
   * Choose the next step to play.
   *
   * @returns the samples, which are one of `sounds` and not a copy
   */
  next(): readonly f32[] {
    const { sounds } = this
    const pick = this.nextIndex()
    return pick >= 0 && pick < toI32(sounds.length) ? sounds[pick] : this.nothing
  }

  /**
   * Choose the next step to play, as `next` does, for a player that was given
   * all of `sounds` beforehand and knows each by a number of its own.
   *
   * @returns where the step is in `sounds`
   */
  nextIndex(): i32 {
    const { order } = this
    if (this.played >= toI32(order.length)) {
      this.shuffle()
      this.played = 0
    }
    const at = this.played
    if (at >= 0 && at < toI32(order.length)) {
      this.played = at + 1
      return order[at]
    }
    return 0
  }

  /** A new order, whose first is not the last of the old one. */
  private shuffle(): void {
    const { order } = this
    const n = toI32(order.length)
    // The one just played is last. Leaving it out of the first draw is enough:
    // the first place is filled from the others, and every later one from all left.
    for (let i: i32 = 0; i < n; i++) {
      const left = i === 0 ? n - 1 : n - i
      const j = toI32(toF64(i) + this.chance.nextF64() * toF64(left))
      if (i < toI32(order.length) && j >= 0 && j < toI32(order.length)) {
        const swap = order[i]
        order[i] = order[j]
        order[j] = swap
      }
    }
  }
}

/** What a material does when it is struck. Pitches are for a thing a metre across. */
class Stuff {
  /** The modes, as multiples of the lowest. */
  ratios: f64[] = []
  /** The lowest mode, in Hz. */
  hz: f64 = 100.0
  /** The seconds the lowest mode rings for. */
  ring: f64 = 0.1
  /** How loud the modes are beside the knock. */
  tone: f64 = 1.0
  /** The knock: how loud, and the pitch it reaches up to at full force. */
  knock: f64 = 0.5
  knockHz: f64 = 4000.0
  /** The thud of something heavy and soft: how loud. */
  thud: f64 = 0.0
  /** How loud the material is beside the others. */
  level: f64 = 0.9

  constructor(material: Material) {
    switch (material) {
      case Material.Wood:
        this.ratios = [1.0, 2.57, 4.12, 5.96, 8.35]
        this.hz = 130.0
        this.ring = 0.22
        this.knockHz = 3500.0
        this.thud = 0.2
        break
      case Material.Metal:
        this.ratios = [1.0, 1.59, 2.31, 3.17, 4.26, 5.42, 7.08, 9.13]
        this.hz = 170.0
        this.ring = 1.4
        this.knock = 0.35
        this.knockHz = 9000.0
        this.level = 0.95
        break
      case Material.Glass:
        this.ratios = [1.0, 1.83, 2.71, 4.05, 5.62, 7.4]
        this.hz = 420.0
        this.ring = 0.55
        this.knock = 0.4
        this.knockHz = 12000.0
        this.level = 0.85
        break
      case Material.Concrete:
        this.ratios = [1.0, 1.71, 2.9, 4.4]
        this.hz = 210.0
        this.ring = 0.05
        this.knock = 1.1
        this.knockHz = 5000.0
        this.thud = 0.5
        break
      case Material.Plastic:
        this.ratios = [1.0, 1.52, 2.34, 3.9, 5.3]
        this.hz = 240.0
        this.ring = 0.09
        this.knock = 0.6
        this.knockHz = 4500.0
        this.level = 0.75
        break
      case Material.Earth:
        this.ratios = [1.0, 1.6]
        this.hz = 70.0
        this.ring = 0.07
        this.tone = 0.6
        this.knock = 0.9
        this.knockHz = 1600.0
        this.thud = 0.8
        this.level = 0.8
        break
      case Material.Body:
        this.ratios = [1.0, 1.9, 3.1]
        this.hz = 85.0
        this.ring = 0.08
        this.tone = 0.6
        this.knock = 0.7
        this.knockHz = 2200.0
        this.thud = 1.0
        this.level = 0.85
        break
    }
  }

  /**
   * The lowest mode of a piece this many metres across: smaller is higher. It
   * levels off below 7,000 Hz, bending rather than stopping there, so that a
   * shower of tiny pieces does not all ring on one note.
   */
  pitchAt(size: f64): f64 {
    const hz = this.hz * Math.pow(size, -0.8)
    const bend = hz / 7000.0
    return hz / Math.sqrt(1.0 + bend * bend)
  }

  /** The seconds a piece this many metres across rings for: smaller is shorter. */
  ringAt(size: f64): f64 {
    return this.ring * Math.pow(size, 0.35)
  }

  /** The seconds the thud of a piece this many metres across lasts. */
  thudAt(size: f64): f64 {
    return this.thud > 0.0 ? 0.14 * Math.pow(size, 0.3) : 0.0
  }

  /**
   * How much of a mode a blow of this force wakes. A hard blow is over sooner,
   * and a short push reaches modes that a long one leaves still.
   */
  wake(ratio: f64, force: f64): f64 {
    return Math.exp((1.0 - ratio) / (0.5 + 7.0 * force))
  }
}

/** The size of a thing in metres, held to what these sounds cover. */
const sizeOf = (size: f64): f64 => within(size, 0.01, 10.0, 0.3)

/** A force from 0 to 1. */
const forceOf = (force: f64): f64 => within(force, 0.0, 1.0, 0.0)

/** How loud a blow of this force is. */
const forceLevel = (force: f64): f64 => Math.pow(force, 0.6)

/** One blow at the start of `s`. */
const strike = (s: Layers, stuff: Stuff, size: f64, force: f64): void => {
  const hz = s.near(stuff.pitchAt(size), 0.04)
  const ring = stuff.ringAt(size)
  const { ratios } = stuff
  for (const ratio of ratios) {
    const level = stuff.tone * stuff.wake(ratio, force) * s.near(0.6, 0.25)
    s.ring(0.001, s.near(hz * ratio, 0.015), ring / Math.sqrt(ratio), level)
  }
  if (stuff.thud > 0.0) {
    // Something soft is stiffer the harder it is pressed, so the thud is higher.
    const low = s.near(56.0, 0.18) * (1.0 + 0.6 * force) * Math.pow(size, -0.3)
    s.ring(0.001, low, s.near(stuff.thudAt(size), 0.15), s.near(stuff.thud, 0.2))
  }
  // A big thing gives more where it is hit, so the blow lasts longer and is duller.
  const top = stuff.knockHz * (0.12 + 0.88 * force) * Math.pow(Math.max(size, 0.3) / 0.3, -0.3)
  s.hiss(0.001, 0.0004, 0.012 + 0.02 * Math.sqrt(size), top * 0.12, top, stuff.knock * (0.5 + 1.5 * force))
}

/**
 * One thing struck by another.
 *
 * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
 * @param material what it is made of
 * @param size how big it is, in metres across; held to 0.01 to 10, and 0.3 when
 *   it is not a number. A bigger thing is lower and rings longer
 * @param force how hard, from 0, which is silent, to 1, as hard as it is ever
 *   struck. More is louder, and brighter in all but the smallest things
 * @param seed which of the many blows alike; every value works
 * @returns a new array of samples, at most 3 seconds long
 */
export const impact = (rate: i32, material: Material, size: f64, force: f64, seed: i32): f32[] => {
  const across = sizeOf(size)
  const hard = forceOf(force)
  const stuff = new Stuff(material)
  const long = Math.max(stuff.ringAt(across), 1.15 * stuff.thudAt(across))
  const s = new Layers(rate, within(long, 0.15, 2.9, 0.15) + 0.05, seed)
  strike(s, stuff, across, hard)
  s.press(1.0 + 1.5 * hard)
  return s.finish(stuff.level * forceLevel(hard))
}

/**
 * One thing dragged across another: noise from the rough places that catch and
 * let go, heard through the modes of what is dragged.
 *
 * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
 * @param material what the dragged thing is made of
 * @param size how big it is, in metres across, as for `impact`
 * @param force how hard it is pressed and pulled, from 0, which is silent, to
 *   1. More is louder and brighter, as for `impact`
 * @param seconds how long it lasts; held to 0.05 to 10, and 0.5 when it is not
 *   a number
 * @param seed which of the many scrapes alike; every value works
 * @returns a new array of samples, `seconds` long
 */
export const scrape = (
  rate: i32,
  material: Material,
  size: f64,
  force: f64,
  seconds: f64,
  seed: i32
): f32[] => {
  const across = sizeOf(size)
  const hard = forceOf(force)
  const long = within(seconds, 0.05, 10.0, 0.5)
  const stuff = new Stuff(material)
  const s = new Layers(rate, long, seed)
  s.drag(stuff, across, hard)
  return s.finish(0.6 * stuff.level * forceLevel(hard))
}

/**
 * One thing breaking: a blow, and then a shower of the pieces landing.
 *
 * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
 * @param material what breaks
 * @param size how big it was, in metres across, as for `impact`. A bigger one
 *   falls for longer
 * @param force how hard it was struck, from 0, which is silent, to 1. More is
 *   louder and brighter, as for `impact`, and makes more pieces
 * @param seed which of the many breaks alike; every value works
 * @returns a new array of samples, at most 3 seconds long
 */
export const shatter = (rate: i32, material: Material, size: f64, force: f64, seed: i32): f32[] => {
  const across = sizeOf(size)
  const hard = forceOf(force)
  const stuff = new Stuff(material)
  const fall = within(0.35 + 0.5 * Math.sqrt(across), 0.35, 1.8, 0.35)
  const s = new Layers(rate, Math.min(fall + within(stuff.ringAt(across), 0.15, 1.0, 0.15), 2.9), seed)
  strike(s, stuff, across, hard)
  const pieces = toI32(FEWEST_PIECES + 40.0 * hard)
  // A harder blow breaks it smaller, and the pieces it adds are splinters.
  const largest = across * pitchBetween(0.45, 0.15, hard)
  const chime = stuff.wake(2.3, hard)
  for (let i: i32 = 0; i < pieces; i++) {
    const late = s.roll()
    const at = 0.012 + fall * late * late
    const piece = largest * pitchBetween(0.1, 1.0, s.roll() * (toF64(i) < FEWEST_PIECES ? 1.0 : 0.45))
    const hz = stuff.pitchAt(piece)
    const ring = stuff.ringAt(piece)
    const level = (0.25 + 0.35 * hard) * (0.15 + 0.85 * s.roll()) * (1.0 - 0.75 * late)
    s.ring(at, hz, ring, level)
    s.ring(at, hz * s.near(2.3, 0.2), ring * 0.7, level * chime)
  }
  // The crack itself, and the dust and splinters too small to count.
  s.hiss(
    0.002,
    0.001,
    0.25 * fall,
    stuff.knockHz * 0.2,
    stuff.knockHz * (0.3 + 0.7 * hard),
    0.35 * stuff.knock
  )
  s.press(1.0 + 3.0 * hard)
  return s.finish(stuff.level * forceLevel(hard))
}
