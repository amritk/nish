/**
 * `nish/sound/effects` — the short sounds a game answers with, in both styles:
 * lifelike (a knife, a door, clothing, gear, a hit, a headshot) and arcade (a
 * laser, a jump, a pickup, a power-up, a menu). Every one is worked out from a
 * few numbers, so there are no recordings to load.
 *
 * An `Effect` is those numbers. It starts as one of the named ones in `Start`,
 * any of its fields may then be changed, and `render` makes the sound:
 *
 *     import { Effect, Start } from "nish/sound/effects";
 *
 *     const laser = new Effect(Start.Laser);
 *     const first = laser.render(48000, 1);
 *     const second = laser.render(48000, 2); // another one like that
 *     laser.hzTo = 90.0;
 *     const deeper = laser.render(48000, 1);
 *
 * Each effect is up to four things added together: a tone that slides, a hiss
 * between two pitches and something rubbed, all under one swell and fall, and
 * something struck, which rings under its own. The whole of it may then come
 * again, which is how a door slams and its latch follows. Building a sound from
 * its physical events this way is the method of A. Farnell's *Designing Sound*
 * (2010); the numbers and the code here are our own.
 *
 * `render` returns a new array of mono samples. Call it while the game loads,
 * a few seeds of each, and only play the results during it.
 *
 * Every sound starts and ends on a sample of exactly 0, stays within 0.95 of
 * full scale either way, and is the same for the same settings and seed every
 * time.
 *
 * Nothing here fails. A setting that is not a number, or is outside its range,
 * becomes one that works, as each field says. Every index is guarded by a
 * length test, so a `--deny-panics` program can call all of it.
 *
 * Pure: no capability, no I/O and no clock.
 */
import { Rng } from "nish/random"
import { impact, Material, scrape } from "nish/sound/foley"
import { Filter, Noise, normalise, Sine, softClip, Wave } from "nish/sound/parts"

/** The named sounds an `Effect` can start as. */
export enum Start {
  /** A bright tone that falls fast. */
  Laser,
  /** A deep boom and a long rumble. */
  Explosion,
  /** A tone that rises, for leaving the ground. */
  Jump,
  /** Two quick notes, the second higher. */
  Pickup,
  /** A blow that lands on a body. */
  Hit,
  /** The small tick that says a shot found its target. */
  HitMarker,
  /** A crack, a thud and one clear note. */
  Headshot,
  /** A run of rising notes. */
  PowerUp,
  /** A blade through the air. */
  Knife,
  /** A door closing, and its latch. */
  Door,
  /** Cloth moving over cloth. */
  Clothing,
  /** Buckles, straps and magazines, as someone moves or picks something up. */
  Gear,
  /** A short blip, for moving to another line. */
  MenuMove,
  /** Two notes going up, for choosing. */
  MenuSelect,
  /** Two notes going down, for leaving. */
  MenuBack,
}

/** The shape of an effect's tone, from soft to bright. */
export enum Shape {
  /** One pure pitch: the softest. */
  Sine,
  /** Soft, with a little edge. */
  Triangle,
  /** Hollow and buzzing, as in an old arcade game. */
  Square,
  /** The brightest, and the harshest. */
  Saw,
}

/** ln(1/1000): the fall of 60 dB that every fall here is measured to. */
const LN_60_DB: f64 = -6.907755278982137

/** One whole turn, in radians. */
const TURN: f64 = 6.283185307179586

/** The loudest sample any sound here may have: a hair under 0.95, so that rounding never passes it. */
const LOUDEST: f64 = 0.949999

/** The samples made at a time: the pitch and the filters are set anew for each. */
const BLOCK: i32 = 64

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

/** Add `from` to `out`, starting at sample `at` and dropping what falls past the end. */
const addAt = (out: f32[], from: readonly f32[], at: i32, gain: f64): void => {
  const by = toF32(gain)
  let to = at
  for (let i: i32 = 0; i < toI32(from.length) && to >= 0 && to < toI32(out.length); i++) {
    out[to] = out[to] + from[i] * by
    to++
  }
}

/** `x`, moved at random by up to `share` of itself either way. */
const near = (chance: Rng, x: f64, share: f64): f64 => x * (1.0 + share * (2.0 * chance.nextF64() - 1.0))

/**
 * The settings of one effect. Every field may be read and changed between
 * renders. One outside its range is held to it as the sound is made, and one
 * that is not a number becomes the lowest its range allows, unless it says
 * otherwise.
 */
export class Effect {
  /** The loudest sample of the finished sound; held to 0 to 0.95. */
  level: f64 = 0.6
  /** The seconds it swells for; held to 0 to 5. */
  attack: f64 = 0.001
  /** The seconds it then stays full for; held to 0 to 5. */
  hold: f64 = 0.0
  /** The seconds it then takes to fall by 60 dB; held to 0.01 to 10. */
  fall: f64 = 0.2
  /** How loud the tone is; held to 0 to 1. */
  tone: f64 = 0.0
  /** The pitch the tone starts at, in Hz; held to 1 to 20,000. */
  hz: f64 = 440.0
  /** The pitch the tone slides to, in Hz; held to 1 to 20,000. Not used when `slide` is 0. */
  hzTo: f64 = 440.0
  /** The seconds the slide takes, in even steps of pitch; held to 0 to 10, and at 0 the tone stays at `hz`. */
  slide: f64 = 0.0
  /** How far the pitch wavers either way, as a share of it; held to 0 to 0.5. */
  waver: f64 = 0.0
  /** How many times a second it wavers; held to 0 to 100. */
  waverHz: f64 = 6.0
  /** The seconds each of `notes` lasts; held to 0.005 to 5. */
  noteSeconds: f64 = 0.07
  /** How loud the hiss is; held to 0 to 1. */
  hiss: f64 = 0.0
  /** The lowest pitch in the hiss, in Hz; held to 10 to 20,000. */
  hissLow: f64 = 300.0
  /** The highest pitch in the hiss as it starts, in Hz; held to 10 to 20,000. */
  hissHigh: f64 = 6000.0
  /** The highest pitch in the hiss as it ends, in Hz; held to 10 to 20,000. */
  hissTo: f64 = 6000.0
  /** How hard something is struck at the start, as the force of `impact`; held to 0 to 1. */
  struck: f64 = 0.0
  /** How hard something is rubbed, for up to 10 seconds, as the force of `scrape`; held to 0 to 1. */
  rubbed: f64 = 0.0
  /** How big the thing struck or rubbed is, in metres across; held to 0.01 to 10, and 0.3 when it is not a number. */
  size: f64 = 0.3
  /** The seconds from one time to the next, when `times` is above 1; held to 0 to 2. */
  gap: f64 = 0.1
  /** How loud each time is beside the one before; held to 0 to 1. */
  again: f64 = 0.6
  /** The gain into a rounded ceiling, for a denser and rougher sound; held to 0 to 100, and 0 is none. */
  drive: f64 = 0.0
  /** How far a seed may move the pitches and times, as a share of them; held to 0 to 0.5. */
  vary: f64 = 0.05
  /**
   * The tone's tune: what its pitch is multiplied by, one after another. The
   * last one stays. Each is held to 0.01 to 100, and is 1 when it is not a number.
   */
  notes: f64[] = []
  /** The shape of the tone. */
  shape: Shape = Shape.Sine
  /** What the thing struck or rubbed is made of. */
  material: Material = Material.Metal
  /** How many times the whole of it sounds; held to 1 to 32. */
  times: i32 = 1

  /**
   * The settings of a named sound, to render as they are or to change first.
   *
   * @param start which sound
   */
  constructor(start: Start) {
    switch (start) {
      case Start.Laser:
        this.level = 0.5
        this.hold = 0.03
        this.fall = 0.25
        this.tone = 1.0
        this.shape = Shape.Saw
        this.hz = 2400.0
        this.hzTo = 160.0
        this.slide = 0.2
        this.vary = 0.15
        break
      case Start.Explosion:
        this.level = 0.95
        this.attack = 0.003
        this.hold = 0.06
        this.fall = 1.6
        this.tone = 0.5
        this.hz = 110.0
        this.hzTo = 32.0
        this.slide = 0.5
        this.hiss = 1.0
        this.hissLow = 30.0
        this.hissHigh = 5000.0
        this.hissTo = 150.0
        this.drive = 3.0
        this.vary = 0.15
        break
      case Start.Jump:
        this.level = 0.4
        this.hold = 0.05
        this.fall = 0.18
        this.tone = 1.0
        this.shape = Shape.Square
        this.hz = 210.0
        this.hzTo = 640.0
        this.slide = 0.16
        this.vary = 0.08
        break
      case Start.Pickup:
        this.level = 0.4
        this.hold = 0.06
        this.fall = 0.3
        this.tone = 1.0
        this.shape = Shape.Square
        this.hz = 988.0
        this.hzTo = 988.0
        this.notes = [1.0, 1.3348]
        break
      case Start.Hit:
        this.level = 0.8
        this.fall = 0.12
        this.tone = 0.6
        this.hz = 320.0
        this.hzTo = 90.0
        this.slide = 0.05
        this.hiss = 1.0
        this.hissLow = 250.0
        this.hissHigh = 3200.0
        this.hissTo = 700.0
        this.struck = 0.35
        this.material = Material.Body
        this.drive = 2.0
        this.vary = 0.12
        break
      case Start.HitMarker:
        this.level = 0.4
        this.fall = 0.05
        this.tone = 0.6
        this.shape = Shape.Triangle
        this.hz = 2100.0
        this.hzTo = 1700.0
        this.slide = 0.02
        this.hiss = 0.5
        this.hissLow = 3000.0
        this.hissHigh = 9000.0
        this.hissTo = 5000.0
        this.vary = 0.02
        break
      case Start.Headshot:
        // A crack with the thud under it, and a clear note so that it is never missed.
        this.level = 0.85
        this.fall = 0.3
        this.tone = 0.35
        this.hz = 1480.0
        this.hzTo = 1440.0
        this.slide = 0.05
        this.hiss = 0.35
        this.hissLow = 700.0
        this.hissHigh = 9000.0
        this.hissTo = 300.0
        this.struck = 1.0
        this.material = Material.Body
        this.size = 0.2
        this.drive = 2.0
        break
      case Start.PowerUp:
        this.level = 0.45
        this.attack = 0.005
        this.hold = 0.3
        this.fall = 0.5
        this.tone = 1.0
        this.shape = Shape.Triangle
        this.hz = 392.0
        this.hzTo = 392.0
        this.waver = 0.01
        this.waverHz = 9.0
        this.notes = [1.0, 1.26, 1.4983, 2.0, 2.5198, 2.9966, 4.0]
        this.noteSeconds = 0.055
        break
      case Start.Knife:
        // The air it moves, and the edge.
        this.level = 0.5
        this.attack = 0.05
        this.hold = 0.01
        this.fall = 0.16
        this.hiss = 1.0
        this.hissLow = 900.0
        this.hissHigh = 7000.0
        this.hissTo = 2200.0
        this.rubbed = 0.35
        this.size = 0.08
        this.vary = 0.15
        break
      case Start.Door:
        this.level = 0.8
        this.fall = 0.12
        this.tone = 0.5
        this.hz = 95.0
        this.hzTo = 60.0
        this.slide = 0.06
        this.hiss = 0.25
        this.hissLow = 150.0
        this.hissHigh = 2500.0
        this.hissTo = 400.0
        this.struck = 0.8
        this.material = Material.Wood
        this.size = 0.9
        this.times = 2
        this.gap = 0.075
        this.again = 0.35
        this.vary = 0.1
        break
      case Start.Clothing:
        this.level = 0.2
        this.attack = 0.06
        this.hold = 0.02
        this.fall = 0.2
        this.hiss = 1.0
        this.hissLow = 500.0
        this.hissHigh = 2200.0
        this.hissTo = 3800.0
        this.times = 2
        this.gap = 0.13
        this.again = 0.7
        this.vary = 0.3
        break
      case Start.Gear:
        this.level = 0.35
        this.attack = 0.004
        this.fall = 0.05
        this.hiss = 0.12
        this.hissLow = 700.0
        this.hissHigh = 4500.0
        this.hissTo = 2500.0
        this.struck = 0.45
        this.material = Material.Plastic
        this.size = 0.09
        this.times = 5
        this.gap = 0.055
        this.again = 0.85
        this.vary = 0.35
        break
      case Start.MenuMove:
        this.level = 0.25
        this.fall = 0.05
        this.tone = 1.0
        this.shape = Shape.Triangle
        this.hz = 660.0
        this.hzTo = 660.0
        this.vary = 0.01
        break
      case Start.MenuSelect:
        this.level = 0.35
        this.hold = 0.04
        this.fall = 0.16
        this.tone = 1.0
        this.shape = Shape.Triangle
        this.hz = 660.0
        this.hzTo = 660.0
        this.notes = [1.0, 1.4983]
        this.noteSeconds = 0.05
        this.vary = 0.01
        break
      case Start.MenuBack:
        this.level = 0.3
        this.hold = 0.04
        this.fall = 0.14
        this.tone = 1.0
        this.shape = Shape.Triangle
        this.hz = 660.0
        this.hzTo = 660.0
        this.notes = [1.0, 0.6674]
        this.noteSeconds = 0.05
        this.vary = 0.01
        break
    }
  }

  /**
   * Make the sound.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
   * @param seed which of the many alike; every value works
   * @returns a new array of samples, as long as the settings make it
   */
  render(rate: i32, seed: i32): f32[] {
    const chance = new Rng(seed)
    const good: i32 = rate >= 1000 && rate <= 1000000 ? rate : 48000
    const hz = toF64(good)
    const vary = within(this.vary, 0.0, 0.5, 0.0)
    const again = within(this.again, 0.0, 1.0, 0.0)
    const gap = within(this.gap, 0.0, 2.0, 0.0)
    const times = toI32(within(toF64(this.times), 1.0, 32.0, 1.0))
    const sounds: f32[][] = []
    const starts: i32[] = []
    let when: f64 = 0.0
    let frames: i32 = 1
    for (let i: i32 = 0; i < times; i++) {
      const one = this.once(good, chance, vary)
      const at = toI32(when * hz)
      sounds.push(one)
      starts.push(at)
      frames = Math.max(frames, toI32(toF64(at) + toF64(one.length)))
      when += near(chance, gap, vary)
    }
    const out = silence(frames)
    let gain: f64 = 1.0
    for (let i: i32 = 0; i < toI32(sounds.length) && i < toI32(starts.length); i++) {
      addAt(out, sounds[i], starts[i], gain)
      gain *= again
    }
    const drive = within(this.drive, 0.0, 100.0, 0.0)
    if (drive > 0.0) {
      normalise(out, 1.0)
      softClip(out, drive)
    }
    normalise(out, within(this.level, 0.0, LOUDEST, 0.0))
    return out
  }

  /** The sound once through, 0 at both ends. */
  private once(rate: i32, chance: Rng, vary: f64): f32[] {
    const hz = toF64(rate)
    const stretch = near(chance, 1.0, vary)
    // The first and last few samples are always a slope, however short the settings or slow the rate.
    const attack = Math.max(within(this.attack, 0.0, 5.0, 0.0) * stretch * hz, Math.max(0.0004 * hz, 2.0))
    const full = attack + within(this.hold, 0.0, 5.0, 0.0) * stretch * hz
    const end = full + within(this.fall, 0.01, 10.0, 0.01) * stretch * hz
    const out = silence(toI32(end + 1.0))
    this.addTone(out, rate, near(chance, 1.0, vary), stretch)
    this.addHiss(out, rate, near(chance, 1.0, vary), chance.nextI32())
    const rubbed = within(this.rubbed, 0.0, 1.0, 0.0)
    if (rubbed > 0.0) {
      addAt(out, scrape(rate, this.material, this.size, rubbed, end / hz, chance.nextI32()), 0, 1.0)
    }
    const keep = Math.exp(LN_60_DB / (end - full))
    const last = toI32(out.length) - 1
    const tail = Math.min(0.01 * hz, end - full)
    let gain: f64 = 1.0
    for (let i: i32 = 0; i < toI32(out.length); i++) {
      const at = toF64(i)
      if (at < attack) {
        out[i] = out[i] * toF32(at / attack)
      } else {
        gain = at < full ? 1.0 : gain * keep
        out[i] = out[i] * toF32(gain * Math.min(toF64(last - i) / tail, 1.0))
      }
    }
    const struck = within(this.struck, 0.0, 1.0, 0.0)
    if (struck <= 0.0) {
      return out
    }
    // What is struck rings by itself, under no swell or fall but its own.
    const blow = impact(rate, this.material, this.size, struck, chance.nextI32())
    const both = silence(Math.max(toI32(out.length), toI32(blow.length)))
    addAt(both, out, 0, 1.0)
    addAt(both, blow, 0, 1.0)
    return both
  }

  /** Add the tone, with its pitches multiplied by `tune` and its times by `stretch`. */
  private addTone(out: f32[], rate: i32, tune: f64, stretch: f64): void {
    const level = within(this.tone, 0.0, 1.0, 0.0)
    if (level <= 0.0) {
      return
    }
    const { notes, shape } = this
    const from = within(this.hz, 1.0, 20000.0, 1.0) * tune
    const slide = within(this.slide, 0.0, 10.0, 0.0) * stretch
    // With no slide there is nowhere to go, and the tone stays where it starts.
    const change: f64 = slide > 0.0 ? Math.log((within(this.hzTo, 1.0, 20000.0, 1.0) * tune) / from) : 0.0
    const each = within(this.noteSeconds, 0.005, 5.0, 0.005) * stretch
    const waver = within(this.waver, 0.0, 0.5, 0.0)
    const waverTurn = within(this.waverHz, 0.0, 100.0, 0.0) * TURN
    const sine = new Sine(rate)
    const wave = new Wave(rate)
    const block = silence(BLOCK)
    for (let at: i32 = 0; at < toI32(out.length) && at < 2147483000; at += BLOCK) {
      const seconds = toF64(at) / toF64(rate)
      const share: f64 = seconds < slide ? seconds / slide : 1.0
      const note = toI32(Math.min(seconds / each, toF64(notes.length) - 1.0))
      const by: f64 = note >= 0 && note < toI32(notes.length) ? within(notes[note], 0.01, 100.0, 1.0) : 1.0
      const hz = from * Math.exp(change * share) * by * (1.0 + waver * Math.sin(waverTurn * seconds))
      switch (shape) {
        case Shape.Sine:
          sine.fill(block, hz)
          break
        case Shape.Triangle:
          wave.triangle(block, hz)
          break
        case Shape.Square:
          wave.square(block, hz)
          break
        case Shape.Saw:
          wave.saw(block, hz)
          break
      }
      addAt(out, block, at, level)
    }
  }

  /** Add the hiss, with its pitches multiplied by `tune`. */
  private addHiss(out: f32[], rate: i32, tune: f64, seed: i32): void {
    const level = within(this.hiss, 0.0, 1.0, 0.0)
    if (level <= 0.0) {
      return
    }
    const from = within(this.hissHigh, 10.0, 20000.0, 10.0) * tune
    const change = Math.log((within(this.hissTo, 10.0, 20000.0, 10.0) * tune) / from)
    const noise = new Noise(rate, seed)
    const floor = new Filter(rate)
    floor.highPass(within(this.hissLow, 10.0, 20000.0, 10.0) * tune, 0.7)
    const ceiling = new Filter(rate)
    const block = silence(BLOCK)
    for (let at: i32 = 0; at < toI32(out.length) && at < 2147483000; at += BLOCK) {
      ceiling.lowPass(from * Math.exp((change * toF64(at)) / toF64(out.length)), 0.7)
      noise.white(block)
      floor.run(block)
      ceiling.run(block)
      addAt(out, block, at, level)
    }
  }
}
