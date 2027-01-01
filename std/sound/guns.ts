/**
 * `nish/sound/guns` — gunfire, the handling of a gun, grenades and a bomb, and
 * a shot placed in the world the way a real one is heard. Every sound is worked
 * out from a few numbers, so there are no recordings to load.
 *
 * Each function makes one whole sound and returns it as a new array of mono
 * samples. Call them while the game loads. In the game, `shotInWorld` plays a
 * gun that is loaded already:
 *
 *     import { Gun, GunSound, shotInWorld, WorldGun } from "nish/sound/guns";
 *     import { SOUND_NOW, SoundWorld } from "nish/sound/mixer";
 *
 *     const world = new SoundWorld();
 *     const sound = new GunSound(Gun.Rifle);
 *     sound.indoors = true;
 *     const rifle = new WorldGun(world, sound, 1);
 *     // Then in the game: from (0, 1.5, 0) towards -z, hitting a wall 60 m off,
 *     // heard at (3, 1.7, -40).
 *     shotInWorld(world, rifle, 0.0, 1.5, 0.0, 0.0, 0.0, -1.0, 60.0, 3.0, 1.7, -40.0, SOUND_NOW);
 *
 * A shot is layers: the blast at the muzzle, the body of the gun under it, the
 * rush of gas, the metal of the action, and the tail that the place sends back.
 * `GunSound` holds a number for each.
 *
 * To change one of the other sounds, hand its function a `Tuning` of
 * `nish/sound/parts`, which makes it louder, higher or longer.
 *
 * Two bangs reach someone a fast bullet passes. The bullet drags a cone of
 * shock behind it, and the crack of that arrives first, from a point on the
 * path. The blast follows from the muzzle. `shotInWorld` works out both.
 *
 * The methods come from published work, written here in our own way: the parts
 * of a gunshot and the geometry of its crack from R. C. Maher's papers on the
 * acoustics of gunshots (2006 on), the blast from F. G. Friedlander's wave
 * (1946), the crack from G. B. Whitham's N-shaped wave (1952), the metal of a
 * gun being handled from the modal synthesis of K. van den Doel and D. K. Pai
 * (1998), and the bomb from A. Farnell's "Designing Sound" (2010).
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
import { Rng } from "nish/random"
import { SOUND_NO_SOUND, SOUND_RATE, SoundWorld } from "nish/sound/mixer"
import { Blast, Filter, mixInto, Noise, normalise, softClip, Tuning } from "nish/sound/parts"

/** The ready-made guns. */
export enum Gun {
  /** Short and sharp, the lightest of them. */
  Pistol,
  /** A pistol's round from a longer barrel, a little fuller. */
  Smg,
  /** A hard crack with weight under it. */
  Rifle,
  /** A rifle with a bigger charge and a long tail. */
  Sniper,
  /** The deepest: a wide, heavy boom. */
  Shotgun,
  /** A rifle's round with a heavier action. */
  MachineGun,
}

/** The things a hand does to a gun, and what falls out of it. */
export enum Handling {
  /** The trigger pulled on an empty gun: 0.12 s. */
  DryFire,
  /** A magazine let go and drawn out: 0.35 s. */
  MagazineOut,
  /** A magazine pushed in until it locks: 0.4 s. */
  MagazineIn,
  /** A bolt lifted, drawn back, pushed home and locked: 0.8 s. */
  Bolt,
  /** A pistol's slide drawn back and let go: 0.4 s. */
  Slide,
  /** A shotgun's pump, back and forward: 0.5 s. */
  Pump,
  /** A gun brought up from where it was carried: 0.5 s. */
  Draw,
  /** An empty brass case bouncing on a hard floor: 0.7 s. */
  Casing,
  /** An empty shotgun shell doing the same, duller: 0.5 s. */
  Shell,
}

/** The sounds of the grenades. */
export enum Grenade {
  /** High explosive: a heavy blast and falling dirt, 2.5 s. */
  Explosive,
  /** The bang of a flash grenade: bright and short, 1.5 s. */
  Flash,
  /** What the ears of someone near a flash are left with: a 4,000 Hz tone that falls by 60 dB over its 5 s. */
  Ringing,
  /** Smoke: a pop, and gas hissing out until it runs dry, 6 s. */
  Smoke,
}

/** The sounds of a bomb that is planted and counts down. */
export enum Bomb {
  /** One beep of the countdown, at 2,000 Hz: 0.12 s. `bombBeepGap` says when the next is due. */
  Beep,
  /** Keys pressed and the bomb armed: 1.5 s. */
  Plant,
  /** The cover opened, wires cut and the bomb silenced: 1.5 s. */
  Defuse,
  /** The blast. More than half of its energy is under 120 Hz: 4 s. */
  Blast,
}

/** One whole turn, in radians. */
const TURN: f64 = 6.283185307179586

/** ln(1/1000): the fall of 60 dB that every decay time here is measured to. */
const LN_60_DB: f64 = -6.907755278982137

/** The loudest sample any sound here may have: a hair under 0.95, so that rounding never passes it. */
const LOUDEST: f64 = 0.949999

/** What `nish/sound/mixer` has sound travel at, in metres a second. */
const SOUND_SPEED: f64 = 343.0

/** How near a bullet passes before it is heard to whiz, in metres. */
const NEAR_MISS: f64 = 5.0

/** How far into its sound a whiz is loudest, in seconds. */
const WHIZ_PEAK: f64 = 0.08

/** The longest a bullet flies and still whizzes, in seconds: a whiz keeps a voice until it is heard. */
const LONGEST_FLIGHT: f64 = 10.0

/** The lead a `SoundWorld` starts with, in frames. */
const USUAL_LEAD: f64 = 1200.0

/** How much noise is made at a time, in samples: a long hiss needs no block of its own length. */
const GRAIN: i32 = 512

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

/**
 * How much of the world's lead `playAt` cannot take off a sound that travels
 * `metres` to the listener, in frames. Such a sound is given that much early.
 * It is 0 for a distance that is not a number.
 */
const uncovered = (lead: f64, metres: f64): f64 => {
  const missing = lead - (metres / SOUND_SPEED) * toF64(SOUND_RATE)
  return missing > 0.0 ? missing : 0.0
}

/**
 * One sound being put together: the samples so far, and the chance that makes
 * each seed different. Every method adds one thing at a time given in seconds
 * from the start, and drops whatever falls past the end. A tuning is applied
 * here and nowhere else: a pitch is divided by `tone` and a time multiplied by
 * `pace`, so no caller has to know there is one. `dull` and `smear` are the
 * exception, because only `gunShot` uses them and it takes no tuning.
 */
class Layers {
  private out: f32[]
  /** Samples a second. */
  private hz: f64
  /** What a pitch is divided by to get turns a sample: the rate, less when the sound is tuned up. */
  private tone: f64
  /** What a time is multiplied by to get samples: the rate, more when the sound is tuned longer. */
  private pace: f64
  private pitch: f64
  private loudness: f64
  private chance: Rng
  private rate: i32
  private grain: f32[] = silence(GRAIN)

  constructor(rate: i32, seconds: f64, seed: i32, tuning: Tuning | null = null) {
    const tuned = tuning === null ? new Tuning() : tuning
    this.rate = rate >= 1000 && rate <= 1000000 ? rate : 48000
    this.hz = toF64(this.rate)
    this.pitch = within(tuned.pitch, 0.25, 4.0, 1.0)
    this.loudness = within(tuned.loudness, 0.0, 4.0, 1.0)
    this.tone = this.hz / this.pitch
    this.pace = this.hz * within(tuned.length, 0.25, 4.0, 1.0)
    this.out = silence(toI32(Math.round(within(seconds, 0.01, 60.0, 1.0) * this.pace)))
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
   * The jump of pressure of an explosion at the very start, pushing for
   * `seconds`. How long it pushes is how low it sounds, so a tuning's pitch
   * changes it and its length does not.
   */
  blast(seconds: f64, sharpness: f64, level: f64): void {
    const push = silence(toI32(Math.min(seconds * 14.0 * this.tone, toF64(this.out.length))))
    const wave = new Blast(this.rate, seconds / this.pitch, sharpness)
    wave.strike(level)
    wave.fill(push)
    mixInto(this.out, push, 1.0, 1.0)
  }

  /**
   * The wave of a shock, which is the shape of an N: up at once, straight down
   * through 0 to as far below, and back at once. It starts on the second sample,
   * since `finish` makes the first one 0. Its time is its pitch, as in `blast`.
   */
  shock(seconds: f64, level: f64): void {
    const { out } = this
    const frames = Math.max(Math.round(seconds * this.tone), 2.0)
    const fall = (2.0 * level) / (frames - 1.0)
    let now = level
    for (let i: i32 = 1; toF64(i) <= frames && i < toI32(out.length); i++) {
      out[i] = out[i] + toF32(now)
      now -= fall
    }
  }

  /**
   * A sine that starts from 0, slides from one pitch to another and falls by
   * 60 dB in `seconds`, where it stops. A pitch too high for the rate is the
   * highest it holds, so a sound that is one tone is never silent.
   */
  slide(at: f64, from: f64, to: f64, seconds: f64, level: f64): void {
    const { out } = this
    const frames = Math.max(seconds * this.pace, 4.0)
    const start = at * this.pace
    const end = toI32(Math.min(start + frames, toF64(out.length)))
    const keep = Math.exp(LN_60_DB / frames)
    let step = Math.min(from / this.tone, 0.45) * TURN
    const bend = (Math.min(to / this.tone, 0.45) * TURN - step) / frames
    let phase: f64 = 0.0
    let gain = level
    for (let i: i32 = toI32(start); i >= 0 && i < end && i < toI32(out.length); i++) {
      out[i] = out[i] + toF32(gain * Math.sin(phase))
      phase += step
      step += bend
      gain *= keep
    }
  }

  /** One mode of a struck thing, at one pitch. One too high for the rate is left out. */
  ring(at: f64, hz: f64, seconds: f64, level: f64): void {
    if (hz <= 0.45 * this.tone) {
      this.slide(at, hz, hz, seconds, level)
    }
  }

  /**
   * A burst of noise between two pitches: it swells for `rise` seconds, then
   * falls by 60 dB in `fall`.
   */
  hiss(at: f64, rise: f64, fall: f64, low: f64, high: f64, level: f64): void {
    const { grain, out } = this
    const start = at * this.pace
    const swell = Math.max(rise * this.pace, 1.0)
    const frames = Math.min(swell + fall * this.pace, toF64(out.length) - start)
    if (!(frames >= 1.0)) {
      return
    }
    const noise = new Noise(this.rate, this.chance.nextI32())
    // Four one-pole filters, two for each edge, in the loop that mixes: every
    // sound here is mostly this loop, and one pass is half the time of three.
    const floor = toF32(1.0 - Math.exp(-TURN * Math.min(low / this.tone, 0.45)))
    const ceiling = toF32(1.0 - Math.exp(-TURN * Math.min(high / this.tone, 0.45)))
    let below: f32 = 0.0
    let deeper: f32 = 0.0
    let soft: f32 = 0.0
    let softer: f32 = 0.0
    const keep = toF32(Math.exp(LN_60_DB / Math.max(fall * this.pace, 1.0)))
    const top = toF32(level)
    const step = toF32(level / swell)
    let gain: f32 = 0.0
    let rising = true
    let to: i32 = toI32(start)
    for (let left: i32 = toI32(frames); left > 0; left -= GRAIN) {
      noise.white(grain)
      for (let i: i32 = 0; i < left && i < toI32(grain.length) && to >= 0 && to < toI32(out.length); i++) {
        soft += ceiling * (grain[i] - soft)
        softer += ceiling * (soft - softer)
        below += floor * (softer - below)
        const cut = softer - below
        deeper += floor * (cut - deeper)
        out[to] = out[to] + (cut - deeper) * gain
        to++
        if (rising) {
          gain += step
          rising = gain < top
        } else {
          gain *= keep
        }
      }
    }
  }

  /** A small metal part meeting another: a tick and three modes round `hz`. */
  clack(at: f64, hz: f64, seconds: f64, level: f64): void {
    this.hiss(at, 0.0004, 0.012, hz * 0.8, hz * 3.5, level * 1.2)
    this.ring(at, this.near(hz, 0.04), seconds, level * 0.45)
    this.ring(at, this.near(hz * 1.83, 0.04), seconds * 0.7, level * 0.35)
    this.ring(at, this.near(hz * 2.91, 0.04), seconds * 0.5, level * 0.25)
  }

  /** `count` small things landing over `spread` seconds, most of them early. */
  debris(at: f64, spread: f64, count: i32, low: f64, high: f64, level: f64): void {
    for (let i: i32 = 0; i < count; i++) {
      const late = this.roll()
      const when = at + spread * late * Math.sqrt(late)
      this.ring(
        when,
        low + (high - low) * this.roll(),
        this.near(0.02, 0.5),
        level * this.roll() * (1.0 - 0.7 * late)
      )
    }
  }

  /** Take the highs off everything so far, twice over for a steep fall. */
  dull(hz: f64): void {
    for (let i: i32 = 0; i < 2; i++) {
      const ceiling = new Filter(this.rate)
      ceiling.lowPass(hz, 0.6)
      ceiling.run(this.out)
    }
  }

  /** Add fainter copies of everything so far, each a random moment later, up to `seconds`. */
  smear(seconds: f64, copies: i32, level: f64): void {
    const { out } = this
    const dry = out.slice()
    let gain = level
    for (let c: i32 = 0; c < copies; c++) {
      const late = toI32(
        Math.min(seconds * this.hz * this.near(toF64(c + 1) / toF64(copies), 0.2), toF64(out.length))
      )
      const by = toF32(gain)
      let to = late
      for (let i: i32 = 0; i < toI32(dry.length) && to >= 0 && to < toI32(out.length); i++) {
        out[to] = out[to] + dry[i] * by
        to++
      }
      gain *= 0.8
    }
  }

  /** Press the loudest moments down towards the rest. More `drive` is denser. */
  press(drive: f64): void {
    normalise(this.out, 1.0)
    softClip(this.out, drive)
  }

  /**
   * The finished sound: 0 at both ends, `rise` seconds to come in, and `peak`
   * times the tuning's loudness at its loudest. The fades only stop a click, so
   * no tuning changes them.
   */
  finish(rise: f64, peak: f64): f32[] {
    const { out } = this
    const n = toI32(out.length)
    const swell = Math.max(rise * this.hz, 1.0)
    const fall = Math.min(0.02 * this.hz, toF64(n) * 0.25)
    for (let i: i32 = 0; toF64(i) < swell && i < n; i++) {
      out[i] = out[i] * toF32(toF64(i) / swell)
    }
    for (let left: i32 = 0; toF64(left) < fall && left < n; left++) {
      const i = n - 1 - left
      if (i >= 0 && i < toI32(out.length)) {
        out[i] = out[i] * toF32(toF64(left) / fall)
      }
    }
    normalise(out, within(peak * this.loudness, 0.0, LOUDEST, 0.0))
    return out
  }
}

/**
 * How a gun sounds. A new one is a ready-made gun, and every number in it can
 * be changed before the shot is made. A number outside its range is held to it,
 * and one that is not a number is the least it can be.
 */
export class GunSound {
  /** How loud the shot is at its peak, 0 to 0.95. */
  loudness: f64
  /** How long the push of the blast lasts, in seconds, 0.0002 to 0.02. A bigger charge pushes for longer, and sounds deeper. */
  blastSeconds: f64
  /** How strong the body under the blast is, 0 to 1. */
  body: f64
  /** How long the push of the body lasts, in seconds, 0.001 to 0.05. */
  bodySeconds: f64
  /** How strong the rush of gas is, 0 to 1. */
  gas: f64
  /** How long the gas takes to fall by 60 dB, in seconds, 0.01 to 1. */
  gasSeconds: f64
  /** The highest pitch the gas keeps, in Hz, 200 to 20,000. */
  gasHz: f64
  /** How strong the metal of the action is, 0 to 1. */
  action: f64
  /** The pitch of that metal, in Hz, 200 to 6,000. */
  actionHz: f64
  /** How long after the shot the action comes back, in seconds, 0.01 to 0.5. */
  actionSeconds: f64
  /** How strong the tail is, what the place sends back, 0 to 1. */
  tail: f64
  /** How long the tail takes to fall by 60 dB in the open, in seconds, 0.1 to 5. Indoors it is less than half of that. */
  tailSeconds: f64
  /** Whether the shot is fired in a room: a short, bright tail in place of a long, dark one. */
  indoors: boolean = false
  /** Whether the gun has a suppressor. It is at least 15 dB quieter, the highs most of all, and the action shows through. */
  suppressed: boolean = false
  /**
   * How far off the shot was made to sound, in metres, 0 to 5,000. The highs
   * fall away and the start spreads. It is not quieter, as `playAt` does that.
   */
  distance: f64 = 0.0
  /** How fast the bullet flies, in metres a second, 0 to 3,000. One under 343 has no crack. */
  bulletSpeed: f64

  /**
   * The settings of a ready-made gun: heard near, in the open, and not
   * suppressed.
   *
   * @param gun which one
   */
  constructor(gun: Gun) {
    this.loudness = 0.95
    this.blastSeconds = 0.0007
    this.body = 0.32
    this.bodySeconds = 0.0035
    this.gas = 0.55
    this.gasSeconds = 0.09
    this.gasHz = 9000.0
    this.action = 0.09
    this.actionHz = 2300.0
    this.actionSeconds = 0.04
    this.tail = 0.1
    this.tailSeconds = 0.8
    this.bulletSpeed = 330.0
    switch (gun) {
      case Gun.Pistol:
        return
      case Gun.Smg:
        this.blastSeconds = 0.0009
        this.body = 0.5
        this.bodySeconds = 0.006
        this.gasSeconds = 0.08
        this.gasHz = 7500.0
        this.actionHz = 1900.0
        this.actionSeconds = 0.035
        this.bulletSpeed = 400.0
        return
      case Gun.Rifle:
        this.blastSeconds = 0.0012
        this.body = 0.65
        this.bodySeconds = 0.009
        this.gas = 0.65
        this.gasSeconds = 0.14
        this.gasHz = 8500.0
        this.actionHz = 1700.0
        this.tail = 0.14
        this.tailSeconds = 1.2
        this.bulletSpeed = 900.0
        return
      case Gun.Sniper:
        this.blastSeconds = 0.0018
        this.body = 0.85
        this.bodySeconds = 0.013
        this.gas = 0.7
        this.gasSeconds = 0.22
        this.gasHz = 7000.0
        this.action = 0.03
        this.actionHz = 1300.0
        this.actionSeconds = 0.09
        this.tail = 0.2
        this.tailSeconds = 2.0
        this.bulletSpeed = 850.0
        return
      case Gun.Shotgun:
        this.blastSeconds = 0.0025
        this.body = 0.95
        this.bodySeconds = 0.014
        this.gas = 0.7
        this.gasSeconds = 0.2
        this.gasHz = 4500.0
        this.action = 0.03
        this.actionHz = 1100.0
        this.actionSeconds = 0.08
        this.tail = 0.16
        this.tailSeconds = 1.3
        this.bulletSpeed = 400.0
        return
      case Gun.MachineGun:
        this.blastSeconds = 0.0013
        this.body = 0.68
        this.bodySeconds = 0.0095
        this.gas = 0.6
        this.gasSeconds = 0.11
        this.gasHz = 7000.0
        this.action = 0.16
        this.actionHz = 1200.0
        this.actionSeconds = 0.03
        this.tail = 0.13
        this.tailSeconds = 1.1
        this.bulletSpeed = 850.0
        return
    }
  }
}

/** The tail in the open: noise that darkens as it fades, and a few echoes from far things. */
const openTail = (s: Layers, level: f64, seconds: f64): void => {
  s.hiss(0.004, 0.02, seconds * 0.45, 200.0, 2600.0, level)
  s.hiss(0.01, 0.05, seconds, 70.0, 800.0, level * 1.3)
  let at: f64 = 0.05
  let gain = level * 1.1
  for (let i: i32 = 0; i < 3; i++) {
    at += s.near(0.07, 0.6)
    gain *= 0.65
    s.hiss(at, 0.004, 0.12, 200.0, 1800.0, gain)
  }
}

/** The tail in a room: walls a few metres off answer at once, and keep the highs. */
const roomTail = (s: Layers, level: f64, seconds: f64): void => {
  let at: f64 = 0.004
  let gain = level * 2.4
  for (let i: i32 = 0; i < 6; i++) {
    at += s.near(0.007, 0.6)
    gain *= 0.8
    s.hiss(at, 0.001, 0.06, 250.0, 5000.0, gain)
  }
  s.hiss(0.008, 0.01, seconds * 0.4, 150.0, 4500.0, level * 2.2)
}

/**
 * One gunshot. The ready-made guns reach their peak within a millisecond of the
 * start when they are near. Two seeds of one gun differ in their fine detail,
 * and a little in loudness: more far away, and at a low rate.
 *
 * It lasts as long as its tail, and at least until 0.1 s after
 * `actionSeconds`, and 0.15 s. `distance` adds up to 0.15 s to that.
 *
 * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
 * @param sound how the gun sounds
 * @param seed which take; every value works
 * @returns the samples
 */
export const gunShot = (rate: i32, sound: GunSound, seed: i32): f32[] => {
  const tailSeconds = within(sound.tailSeconds, 0.1, 5.0, 0.1)
  const distance = within(sound.distance, 0.0, 5000.0, 0.0)
  const actionAt = within(sound.actionSeconds, 0.01, 0.5, 0.01)
  const far = Math.min(distance * 0.0001, 0.15)
  const length = Math.max(sound.indoors ? tailSeconds * 0.45 : tailSeconds + 0.06, actionAt + 0.1)
  const s = new Layers(rate, Math.max(length, 0.15) + far, seed)
  const blastSeconds = within(sound.blastSeconds, 0.0002, 0.02, 0.0002)
  s.blast(blastSeconds, 1.2, 1.0)
  s.blast(within(sound.bodySeconds, 0.001, 0.05, 0.001), 1.0, within(sound.body, 0.0, 1.0, 0.0))
  const gasSeconds = within(sound.gasSeconds, 0.01, 1.0, 0.01)
  const gasHz = within(sound.gasHz, 200.0, 20000.0, 200.0)
  s.hiss(0.0, 0.002, gasSeconds, 180.0, gasHz, within(sound.gas, 0.0, 1.0, 0.0))
  const tail = within(sound.tail, 0.0, 1.0, 0.0)
  if (sound.indoors) {
    roomTail(s, tail, tailSeconds)
  } else {
    openTail(s, tail, tailSeconds)
  }
  if (sound.suppressed) {
    // The can holds the gas back and lets it out slowly, so the jump is gone.
    s.dull(1400.0)
  }
  // The can does nothing for the action, so it stands out. All of it would drown the blast.
  const action = within(sound.action, 0.0, 1.0, 0.0) * (sound.suppressed ? 0.6 : 1.0)
  const actionHz = within(sound.actionHz, 200.0, 6000.0, 200.0)
  s.clack(s.near(actionAt * 0.5, 0.1), actionHz, 0.05, action * 0.7)
  s.clack(s.near(actionAt, 0.1), actionHz * 0.8, 0.07, action)
  if (distance > 0.0) {
    s.smear(far, 6, 0.8)
    s.dull(16000.0 / (1.0 + distance / 50.0))
  }
  s.press(1.5)
  const loudness = within(sound.loudness, 0.0, LOUDEST, 0.0)
  return s.finish(0.0001, sound.suppressed ? loudness * 0.12 : loudness)
}

/**
 * How long each sound of a gun being handled is. One made with a `Tuning` lasts that times
 * its `length`.
 *
 * @param what which of them
 * @returns its length in seconds, the same for every seed, so an animation can be made to match
 */
export const handlingSeconds = (what: Handling): f64 => {
  switch (what) {
    case Handling.DryFire:
      return 0.12
    case Handling.MagazineOut:
      return 0.35
    case Handling.MagazineIn:
      return 0.4
    case Handling.Bolt:
      return 0.8
    case Handling.Slide:
      return 0.4
    case Handling.Pump:
      return 0.5
    case Handling.Draw:
      return 0.5
    case Handling.Casing:
      return 0.7
    default:
      return 0.5
  }
}

/** Something small falling on a hard floor and bouncing. Each bounce is lower than the last, so the next comes sooner. */
const bounces = (s: Layers, hz: f64, seconds: f64, first: f64): void => {
  let at: f64 = 0.003
  let gap = first
  let level: f64 = 1.0
  for (let i: i32 = 0; i < 7; i++) {
    s.clack(at, s.near(hz, 0.03), seconds, level)
    at += gap
    gap *= s.near(0.62, 0.1)
    level *= 0.6
  }
}

/**
 * One sound of a gun being handled, or of a case falling out of it. It lasts
 * as long as `handlingSeconds` says, times the `length` of a `tuning`.
 *
 * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
 * @param what which of them
 * @param seed which take; every value works
 * @param tuning how to change it; none leaves it as it is
 * @returns the samples
 */
export const gunHandling = (rate: i32, what: Handling, seed: i32, tuning: Tuning | null = null): f32[] => {
  const s = new Layers(rate, handlingSeconds(what), seed, tuning)
  switch (what) {
    case Handling.DryFire:
      s.clack(0.002, s.near(2600.0, 0.05), 0.03, 1.0)
      s.clack(0.014, s.near(3400.0, 0.05), 0.02, 0.4)
      return s.finish(0.001, 0.25)
    case Handling.MagazineOut:
      s.clack(0.005, s.near(2400.0, 0.05), 0.025, 0.7)
      s.hiss(0.03, 0.08, 0.16, 900.0, 4200.0, 0.5)
      s.clack(s.near(0.17, 0.05), 900.0, 0.05, 0.6)
      return s.finish(0.001, 0.3)
    case Handling.MagazineIn:
      s.clack(0.005, 800.0, 0.04, 0.4)
      s.hiss(0.02, 0.09, 0.08, 800.0, 3600.0, 0.4)
      s.ring(0.16, s.near(170.0, 0.06), 0.07, 0.8)
      s.clack(0.16, s.near(1500.0, 0.05), 0.05, 1.0)
      s.clack(0.175, 2700.0, 0.03, 0.5)
      return s.finish(0.001, 0.4)
    case Handling.Bolt:
      s.clack(0.005, s.near(1900.0, 0.05), 0.05, 0.7)
      s.hiss(0.1, 0.08, 0.1, 1200.0, 5000.0, 0.35)
      s.clack(s.near(0.24, 0.04), 1300.0, 0.07, 0.9)
      s.hiss(0.36, 0.09, 0.08, 1000.0, 4500.0, 0.35)
      s.clack(s.near(0.5, 0.03), 1500.0, 0.06, 1.0)
      s.clack(s.near(0.6, 0.03), 2100.0, 0.05, 0.6)
      return s.finish(0.001, 0.4)
    case Handling.Slide:
      s.hiss(0.004, 0.06, 0.06, 1500.0, 6000.0, 0.4)
      s.clack(s.near(0.09, 0.05), 2100.0, 0.04, 0.6)
      s.clack(s.near(0.2, 0.04), 1600.0, 0.07, 1.0)
      s.ring(0.2, 420.0, 0.05, 0.4)
      return s.finish(0.001, 0.4)
    case Handling.Pump:
      s.hiss(0.004, 0.06, 0.06, 500.0, 3000.0, 0.6)
      s.clack(s.near(0.08, 0.05), 1000.0, 0.07, 1.0)
      s.ring(0.08, 260.0, 0.06, 0.5)
      s.hiss(0.18, 0.06, 0.05, 600.0, 3400.0, 0.6)
      s.clack(s.near(0.26, 0.04), 1250.0, 0.07, 1.0)
      s.ring(0.26, 310.0, 0.06, 0.6)
      return s.finish(0.001, 0.5)
    case Handling.Draw:
      s.hiss(0.002, 0.12, 0.2, 400.0, 2600.0, 0.6)
      s.hiss(0.1, 0.05, 0.12, 1500.0, 5000.0, 0.25)
      s.clack(s.near(0.27, 0.06), 1800.0, 0.04, 0.35)
      s.clack(s.near(0.33, 0.05), 2500.0, 0.03, 0.2)
      return s.finish(0.001, 0.2)
    case Handling.Casing:
      bounces(s, s.near(4300.0, 0.12), 0.12, s.near(0.17, 0.15))
      return s.finish(0.001, 0.2)
    default:
      bounces(s, s.near(900.0, 0.12), 0.025, s.near(0.13, 0.15))
      return s.finish(0.001, 0.18)
  }
}

/**
 * How long each sound of a grenade is. One made with a `Tuning` lasts that times
 * its `length`.
 *
 * @param what which of them
 * @returns its length in seconds, the same for every seed
 */
export const grenadeSeconds = (what: Grenade): f64 => {
  switch (what) {
    case Grenade.Explosive:
      return 2.5
    case Grenade.Flash:
      return 1.5
    case Grenade.Ringing:
      return 5.0
    default:
      return 6.0
  }
}

/**
 * One sound of a grenade.
 *
 * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
 * @param what which of them
 * @param seed which take; every value works
 * @param tuning how to change it; none leaves it as it is
 * @returns the samples
 */
export const grenade = (rate: i32, what: Grenade, seed: i32, tuning: Tuning | null = null): f32[] => {
  const s = new Layers(rate, grenadeSeconds(what), seed, tuning)
  switch (what) {
    case Grenade.Explosive:
      s.blast(0.004, 1.2, 1.0)
      s.blast(0.016, 1.0, 0.9)
      s.hiss(0.0, 0.001, 0.5, 80.0, 4500.0, 0.9)
      s.hiss(0.005, 0.03, 1.6, 25.0, 160.0, 2.2)
      openTail(s, 0.3, 2.2)
      s.debris(0.25, 1.6, 90, 500.0, 3500.0, 0.06)
      s.press(2.5)
      return s.finish(0.0001, LOUDEST)
    case Grenade.Flash:
      s.blast(0.0008, 1.5, 1.0)
      s.blast(0.004, 1.0, 0.5)
      s.hiss(0.0, 0.0006, 0.25, 500.0, 14000.0, 0.9)
      openTail(s, 0.16, 1.3)
      s.press(2.0)
      return s.finish(0.0001, LOUDEST)
    case Grenade.Ringing:
      s.slide(0.0, 4000.0, 4000.0, 5.0, 1.0)
      s.ring(0.0, s.near(6100.0, 0.02), 3.0, 0.2)
      return s.finish(0.05, 0.3)
    default:
      s.blast(0.0015, 1.0, 0.8)
      s.clack(0.001, 1400.0, 0.05, 0.4)
      s.hiss(0.02, 0.3, 9.0, 1200.0, 7000.0, 0.7)
      s.hiss(0.02, 0.1, 5.0, 250.0, 1200.0, 0.3)
      return s.finish(0.0005, 0.5)
  }
}

/** Press a key: a dull click, and the tone the bomb answers with. */
const key = (s: Layers, at: f64, hz: f64): void => {
  s.clack(at, 1700.0, 0.02, 0.35)
  s.ring(at + 0.01, hz, 0.12, 0.6)
}

/**
 * How long each sound of a bomb is. One made with a `Tuning` lasts that times
 * its `length`.
 *
 * @param what which of them
 * @returns its length in seconds, the same for every seed
 */
export const bombSeconds = (what: Bomb): f64 => {
  switch (what) {
    case Bomb.Beep:
      return 0.12
    case Bomb.Plant:
      return 1.5
    case Bomb.Defuse:
      return 1.5
    default:
      return 4.0
  }
}

/**
 * One sound of a bomb.
 *
 * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
 * @param what which of them
 * @param seed which take; every value works
 * @param tuning how to change it; none leaves it as it is
 * @returns the samples
 */
export const bomb = (rate: i32, what: Bomb, seed: i32, tuning: Tuning | null = null): f32[] => {
  const s = new Layers(rate, bombSeconds(what), seed, tuning)
  switch (what) {
    case Bomb.Beep:
      s.slide(0.0, 2000.0, 2000.0, 0.3, 1.0)
      s.ring(0.0, 6000.0, 0.2, 0.12)
      return s.finish(0.003, 0.4)
    case Bomb.Plant:
      for (let i: i32 = 0; i < 6; i++) {
        key(s, 0.03 + 0.16 * (toF64(i) + 0.4 * s.roll()), 1200.0 + 110.0 * Math.floor(s.roll() * 6.0))
      }
      s.ring(1.2, 2000.0, 0.28, 0.9)
      return s.finish(0.001, 0.4)
    case Bomb.Defuse:
      s.clack(0.01, 1100.0, 0.06, 0.8)
      s.hiss(0.08, 0.1, 0.2, 700.0, 3500.0, 0.3)
      s.clack(s.near(0.5, 0.06), 3000.0, 0.02, 0.8)
      s.clack(s.near(0.75, 0.04), 3200.0, 0.02, 0.8)
      s.slide(1.0, 1600.0, 500.0, 0.45, 0.8)
      return s.finish(0.001, 0.4)
    default:
      s.blast(0.006, 1.2, 1.0)
      s.blast(0.03, 1.0, 1.0)
      s.hiss(0.0, 0.002, 0.7, 60.0, 3500.0, 0.7)
      s.hiss(0.005, 0.05, 3.2, 20.0, 90.0, 5.0)
      openTail(s, 0.25, 3.6)
      s.debris(0.5, 2.8, 140, 350.0, 2600.0, 0.07)
      s.press(2.5)
      return s.finish(0.0001, LOUDEST)
  }
}

/**
 * How long to wait from one beep of a bomb to the next: a second while there is
 * plenty of time, and less and less to a tenth of a second at the end.
 *
 * @param left the seconds left before it goes off; one that is not a number is 0
 * @param fuse the seconds it had when it was planted; 40 when it is not over 0
 * @returns the seconds to wait, 0.1 to 1
 */
export const bombBeepGap = (left: f64, fuse: f64): f64 =>
  0.1 + 0.9 * within(left / (fuse > 0.0 ? fuse : 40.0), 0.0, 1.0, 0.0)

/**
 * The crack of a bullet that is faster than sound: the N-shaped wave of its
 * shock, a quarter of a millisecond long, and the short hiss after it. It lasts
 * 0.15 s. A tuning's `pitch` makes the wave shorter and its `length` does not,
 * because how long the wave is is how high it sounds.
 *
 * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
 * @param seed which take; every value works
 * @param tuning how to change it; none leaves it as it is
 * @returns the samples
 */
export const bulletCrack = (rate: i32, seed: i32, tuning: Tuning | null = null): f32[] => {
  const s = new Layers(rate, 0.15, seed, tuning)
  s.shock(0.00025, 1.0)
  s.hiss(0.0002, 0.0005, 0.06, 1800.0, 14000.0, 0.35)
  s.hiss(0.004, 0.004, 0.12, 700.0, 5000.0, 0.1)
  return s.finish(0.0, 0.9)
}

/**
 * A bullet passing close by: a rush of air whose pitch drops as it goes. It
 * lasts 0.3 s, and is loudest 0.08 s in, when the bullet is nearest. A tuning's
 * `length` multiplies both.
 *
 * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
 * @param seed which take; every value works
 * @param tuning how to change it; none leaves it as it is
 * @returns the samples
 */
export const bulletWhiz = (rate: i32, seed: i32, tuning: Tuning | null = null): f32[] => {
  const s = new Layers(rate, 0.3, seed, tuning)
  const top = s.near(4200.0, 0.15)
  s.hiss(0.0, WHIZ_PEAK, 0.16, top * 0.35, top, 1.0)
  s.hiss(WHIZ_PEAK * 0.8, WHIZ_PEAK * 0.2, 0.2, top * 0.15, top * 0.45, 0.8)
  return s.finish(0.002, 0.6)
}

/**
 * A bullet glancing off something hard: a knock, and the whine of it tumbling
 * away. It lasts 0.8 s.
 *
 * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
 * @param seed which take; every value works
 * @param tuning how to change it; none leaves it as it is
 * @returns the samples
 */
export const ricochet = (rate: i32, seed: i32, tuning: Tuning | null = null): f32[] => {
  const s = new Layers(rate, 0.8, seed, tuning)
  s.clack(0.0, 2200.0, 0.04, 1.0)
  s.hiss(0.0, 0.0005, 0.05, 600.0, 7000.0, 0.9)
  const from = s.near(3300.0, 0.25)
  const to = from * s.near(0.42, 0.2)
  s.slide(0.004, from, to, 0.75, 0.5)
  // Two whines a little apart beat against each other, which is the tumbling.
  const turn = s.near(22.0, 0.4)
  s.slide(0.004, from + turn, to + turn, 0.75, 0.4)
  s.hiss(0.004, 0.03, 0.5, to, from, 0.15)
  return s.finish(0.0002, 0.6)
}

/**
 * A gun loaded into a `SoundWorld`: a few takes of its shot, so that a burst is
 * not one sound over and over, and the crack and whiz of its bullet. Only the
 * constructor allocates.
 */
export class WorldGun {
  /** How loud the blast is one metre from the muzzle: the `volume` of `playAt`. */
  volume: f64 = 12.0
  /** How loud the crack is one metre from the path, the same way. */
  crackVolume: f64 = 6.0
  /** How loud the whiz is one metre from the path, the same way. */
  whizVolume: f64 = 1.0
  /** How fast the bullet flies, in metres a second, as `GunSound` gave it. */
  bulletSpeed: f64
  /**
   * The lead the world has, in frames. Give it what `setLead` was given: with
   * any other number, the crack of a bullet that passes near comes too soon or
   * too late.
   */
  lead: f64 = USUAL_LEAD
  private takes: i32[]
  private turn: i32 = 0
  private crack: i32
  private whiz: i32

  /**
   * Make the sounds and add them to the world: four takes of the shot, a crack
   * and a whiz. When the world has no room for one of them, it is not heard.
   * Do it at load: the memory they are worked out in stays in use after it.
   *
   * @param world where the gun will be fired
   * @param sound how the gun sounds
   * @param seed which takes; every value works
   */
  constructor(world: SoundWorld, sound: GunSound, seed: i32) {
    const chance = new Rng(seed)
    this.takes = [
      world.add(gunShot(SOUND_RATE, sound, chance.nextI32())),
      world.add(gunShot(SOUND_RATE, sound, chance.nextI32())),
      world.add(gunShot(SOUND_RATE, sound, chance.nextI32())),
      world.add(gunShot(SOUND_RATE, sound, chance.nextI32())),
    ]
    this.crack = world.add(bulletCrack(SOUND_RATE, chance.nextI32()))
    this.whiz = world.add(bulletWhiz(SOUND_RATE, chance.nextI32()))
    this.bulletSpeed = within(sound.bulletSpeed, 0.0, 3000.0, 0.0)
  }

  /**
   * The sound of the next shot: each take in turn.
   *
   * @returns what `SoundWorld.add` answered for it
   */
  nextShot(): i32 {
    const { turn, takes } = this
    if (turn < 0 || turn >= toI32(takes.length)) {
      this.turn = 0
      return SOUND_NO_SOUND
    }
    this.turn = turn + 1 < toI32(takes.length) ? turn + 1 : 0
    return takes[turn]
  }

  /**
   * The sound of the crack.
   *
   * @returns what `SoundWorld.add` answered for it
   */
  crackSound(): i32 {
    return this.crack
  }

  /**
   * The sound of the whiz.
   *
   * @returns what `SoundWorld.add` answered for it
   */
  whizSound(): i32 {
    return this.whiz
  }
}

/**
 * Fire a gun in the world. It plays the blast at the muzzle. It also plays:
 *
 * - the crack, when the bullet is faster than sound and its shock cone passes
 *   the listener, at the point of the path the shock leaves for the listener;
 * - the whiz, when the bullet passes within 5 metres and within 10 seconds, at
 *   the nearest point. It swells for 0.08 s first, so the loudest part can
 *   come late when the bullet passes very soon after this call.
 *
 * The time from the crack to the blast is what the distances make it, to within
 * a millisecond. The bullet is taken to fly straight and not slow down. When the
 * crack is nearer than the world's lead covers and is due very soon after this
 * call, all of the shot waits for the rest of the lead, 25 ms at most with the
 * usual one. It allocates nothing.
 *
 * @param world the world `gun` was made for
 * @param gun the gun
 * @param x where the muzzle is: how far right, in metres
 * @param y how far up
 * @param z how far back
 * @param dx which way the bullet flies, at any length; all 0 is a blast alone
 * @param dy its part up
 * @param dz its part back
 * @param reach how far the bullet flies before it hits something, in metres;
 *   not a number is a blast alone
 * @param ex where the listener is, the place `listen` was given
 * @param ey how far up
 * @param ez how far back
 * @param startFrame the frame it is fired on, as `playAt` takes it
 * @returns the voice of the blast, or `SOUND_NO_VOICE` as `playAt` answers it
 */
export const shotInWorld = (
  world: SoundWorld,
  gun: WorldGun,
  x: f64,
  y: f64,
  z: f64,
  dx: f64,
  dy: f64,
  dz: f64,
  reach: f64,
  ex: f64,
  ey: f64,
  ez: f64,
  startFrame: f64
): i32 => {
  const now = world.now()
  let start = startFrame > now ? startFrame : now
  const rate = toF64(SOUND_RATE)
  const lead = within(gun.lead, 0.0, rate, USUAL_LEAD)
  const speed = gun.bulletSpeed
  // Divided by its largest part first: the square of a very long or a very
  // short direction is not a number an f64 holds.
  const most = Math.max(Math.max(Math.abs(dx), Math.abs(dy)), Math.abs(dz))
  const px = dx / most
  const py = dy / most
  const pz = dz / most
  const size = Math.sqrt(px * px + py * py + pz * pz)
  const ux = px / size
  const uy = py / size
  const uz = pz / size
  const lx = ex - x
  const ly = ey - y
  const lz = ez - z
  // How far down the path the listener is, and how far to the side of it.
  const along = lx * ux + ly * uy + lz * uz
  const aside = Math.sqrt(Math.max(lx * lx + ly * ly + lz * lz - along * along, 0.0))
  const mach = speed / SOUND_SPEED
  const slant = Math.sqrt(mach * mach - 1.0)
  const from = along - aside / slant
  // Each test is false when a number in it is not one, and then only the blast is played.
  if (mach > 1.0 && from > 0.0 && from <= reach) {
    const flight = (from / speed) * rate
    // The crack leaves early by what is missing, and the shot waits when that is in the past.
    const missing = uncovered(lead, (aside * mach) / slant)
    start = Math.max(start, now + missing - flight)
    world.playAt(
      gun.crackSound(),
      x + ux * from,
      y + uy * from,
      z + uz * from,
      gun.crackVolume,
      start + flight - missing
    )
  }
  if (along > 0.0 && along <= reach && along <= speed * LONGEST_FLIGHT && aside <= NEAR_MISS) {
    const missing = uncovered(lead, aside)
    const passes = (along / speed - WHIZ_PEAK) * rate
    world.playAt(
      gun.whizSound(),
      x + ux * along,
      y + uy * along,
      z + uz * along,
      gun.whizVolume,
      Math.max(start + passes - missing, now)
    )
  }
  const missing = uncovered(lead, Math.sqrt(lx * lx + ly * ly + lz * lz))
  return world.playAt(gun.nextShot(), x, y, z, gun.volume, Math.max(start - missing, now))
}
