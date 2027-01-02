/**
 * `nish/sound/parts` — the parts every sound is made of: oscillators, noise,
 * envelopes, filters, struck objects, a delay, a plucked string, and the small
 * jobs that join them. Each works on a block of `f32` samples the caller owns.
 *
 * There are two kinds of part, and they fit together one way:
 *
 * - A **source** has a `fill` (or, for `Wave` and `Noise`, a method for each
 *   shape) that overwrites the whole block. Oscillators, noise, struck objects
 *   and strings are sources, and so are envelopes: an envelope writes its
 *   curve, and `multiplyInto` puts that curve on a sound.
 * - A **treatment** changes the block in place: `Filter`, `Delay`, `fade`,
 *   `softClip`, `normalise`, and `mixInto`, which adds one block to another.
 *
 * A drum is a low sine under a decay:
 *
 *     import { Decay, multiplyInto, Sine } from "nish/sound/parts";
 *
 *     const tone = new Sine(48000);
 *     const curve = new Decay(48000, 0.3);
 *     curve.strike(0.8);
 *     // Then for each block of 128 samples:
 *     tone.fill(block, 60.0);
 *     curve.fill(shape);
 *     multiplyInto(block, shape);
 *
 * A part that holds a setting which can change (a pitch, a filter, a delay
 * time) moves to the new one in a straight line across the block it is next
 * asked for, so the change is spread out instead of jumping. A block of a few
 * samples leaves little to spread it over, and a large change there can still
 * click. The first block starts on its setting.
 *
 * Four settings do not move that way. They apply at once, from the block's
 * first sample: the feedback of a `Delay`, the drive of `softClip`, how often
 * `crackle` clicks and the step of `resample`.
 *
 * `Tuning` is no part: it holds the loudness, pitch and length a finished sound
 * of `nish/sound/guns` or `nish/sound/instruments` is made with.
 *
 * Making a part allocates its state. After that nothing here allocates: not a
 * method, not `resample`, `mixInto`, `multiplyInto`, `fade`, `softClip` or
 * `normalise`. The suite's "nish/sound/parts: only a constructor allocates"
 * pins it on the emitted IR. Every index is guarded by a length test, so a
 * `--deny-panics` program can call all of it.
 *
 * Nothing here fails. A setting that is not a number, or is outside its range,
 * becomes the nearest one that works, as each parameter says. A sample that
 * is not a number, or is beyond a million either way, is read as silence, so
 * one bad sample cannot stay in a filter and ruin all that follows.
 *
 * Pure: no capability, no I/O and no clock. Noise comes from a seed, so the
 * same calls give the same samples every time.
 */
import {
  abs,
  add,
  div,
  extract,
  f32x4,
  le,
  loadF32x4,
  max,
  min,
  mul,
  select,
  splatF32x4,
  store,
  sub,
  sum,
} from "nish:simd"

/** One whole turn, in radians. */
const TURN: f64 = 6.283185307179586

/** The rate used in place of one that no sound has. */
const DEFAULT_RATE: f64 = 48000.0

/** The highest pitch made, as a share of the rate: just under the half that no samples can hold. */
const TOP_SHARE: f64 = 0.45

/** The resonance at which a filter has no bump: the square root of a half. */
const FLAT_Q: f64 = 0.7071067811865476

/** A sample beyond this is a fault upstream, not a sound. */
const SAMPLE_LIMIT: f32 = 1000000.0

/** The largest gain, 60 dB; a bigger one is a mistake. */
const GAIN_LIMIT: f64 = 1000.0

/** The longest time a part is set to, in seconds. */
const LONGEST: f64 = 3600.0

/** ln(1/1000): the fall of 60 dB that every decay time here is measured to. */
const LN_60_DB: f64 = -6.907755278982137

/**
 * The slowest fall of a mode, in samples. A mode is turned in `f32`, where one
 * much slower would be lost in the rounding, and could even grow.
 */
const SLOWEST_MODE: f64 = 2880000.0

/**
 * State below this is set to zero. It is far under anything heard, and a decay
 * left to run on would reach the subnormal numbers, where a processor is many
 * times slower.
 */
const QUIET: f64 = 0.000000000001

/** Hold `x` between `low` and `high`; `other` when it is not a number. */
const within = (x: f64, low: f64, high: f64, other: f64): f64 => {
  if (x >= low) {
    return x > high ? high : x
  }
  return x < low ? low : other
}

/** A sample rate as a part keeps it. */
const rateOf = (rate: i32): f64 => (rate >= 1000 && rate <= 1000000 ? toF64(rate) : DEFAULT_RATE)

/** A pitch as a share of the rate, which is also turns a sample. */
const shareOf = (hz: f64, rate: f64): f64 => within(hz / rate, 0.0, TOP_SHARE, 0.0)

/** A time in samples, one at least. */
const framesOf = (seconds: f64, rate: f64): f64 => Math.max(within(seconds, 0.0, LONGEST, 0.0) * rate, 1.0)

/** A gain, or 0 when it is not one. */
const gainOf = (gain: f64): f64 => within(gain, -GAIN_LIMIT, GAIN_LIMIT, 0.0)

/** The cookbook's `A`: the square root of a gain given in dB. */
const rootGainOf = (db: f64): f64 => Math.exp((within(db, -60.0, 60.0, 0.0) * Math.log(10.0)) / 40.0)

/** The sample, or silence when it is not one. A NaN fails the comparison. */
const clean = (x: f32): f32 => (Math.abs(x) <= SAMPLE_LIMIT ? x : 0.0)

/** `clean` for four samples. */
const clean4 = (x: f32x4): f32x4 => select(le(abs(x), splatF32x4(SAMPLE_LIMIT)), x, splatF32x4(0.0))

/** State, or zero once it is too quiet to matter. */
const settle = (x: f64): f64 => (Math.abs(x) < QUIET ? 0.0 : x)

/** `settle` for a sample. */
const settle32 = (x: f32): f32 => (Math.abs(x) < toF32(QUIET) ? 0.0 : x)

/** A phase put back under 1. A step is under 1, so once is enough. */
const wrapped = (phase: f64): f64 => (phase >= 1.0 ? phase - 1.0 : phase)

/** A block of `frames` samples of silence. */
const silence = (frames: i32): f32[] => {
  if (frames < 0) {
    return []
  }
  const xs = new Array<f32>(frames)
  xs.fill(0.0)
  return xs
}

/**
 * The sine of `turns` whole turns, without a call to `sin`: the angle is folded
 * into a quarter turn each side of zero, where a degree 9 polynomial, fitted to
 * the sine by least squares, is within 4e-9 of it.
 */
const sineOfTurns = (turns: f64): f64 => {
  const x = turns - Math.floor(turns + 0.5)
  let f = x
  if (x > 0.25) {
    f = 0.5 - x
  } else if (x < -0.25) {
    f = -0.5 - x
  }
  const q = f * f
  return (
    f *
    (6.283185159611165 +
      q * (-41.34165492934346 + q * (81.600998192611 + q * (-76.54965682057325 + q * 39.53581371108988))))
  )
}

/**
 * The value `t` of the way from `b` to `c`, on the cubic through four samples
 * in a row (Lagrange's formula).
 */
const cubic = (a: f32, b: f32, c: f32, d: f32, t: f32): f32 => {
  const up: f32 = t + 1.0
  const back: f32 = t - 1.0
  const far: f32 = t - 2.0
  const inner: f32 = back * far
  const outer: f32 = up * t
  return (outer * back * d - t * inner * a) * toF32(1.0 / 6.0) + (up * inner * b - outer * far * c) * 0.5
}

/**
 * How to change a finished sound: how loud, how high and how long it is. Each
 * number multiplies what the sound has without it, so 1 changes nothing. Hand
 * one to a sound of `nish/sound/guns`, or to `drumHit`:
 *
 *     const heavy = new Tuning();
 *     heavy.pitch = 0.7;
 *     heavy.length = 1.5;
 *     const pump = gunHandling(48000, Handling.Pump, 1, heavy);
 *
 * It is only read, so one can serve many sounds. A number outside its range
 * becomes the nearest one in it, and one that is not a number becomes 1. That
 * is unlike a `GunSound`, where one that is not a number becomes the least.
 */
export class Tuning {
  /**
   * What the sound's peak is multiplied by, 0 to 4. No sound goes over 0.95 of
   * full scale, so one that is near it already, such as an explosion or a drum,
   * can get quieter but hardly louder.
   */
  loudness: f64 = 1.0
  /**
   * What every pitch in the sound is multiplied by, 0.25 to 4: 2 is an octave
   * up. The edges of filtered noise are pitches, and so is how fast a blast
   * pushes. Noise with no filter has no pitch to change. A pitch too high for
   * the rate is left out, or held to the highest one there is.
   */
  pitch: f64 = 1.0
  /**
   * How many times as long the sound is, 0.25 to 4. What is in it starts,
   * swells and falls that much later or slower, and no pitch changes. The push
   * of an explosion and the crack of a bullet last as long as before, because
   * how long they last is their pitch. So do a gun sound's short end fades.
   */
  length: f64 = 1.0
}

/**
 * A pure tone.
 *
 * Each sample turns a point round a circle by a fixed angle, which costs four
 * multiplies where a sine costs a call. The point is put back on the circle
 * once a block.
 */
export class Sine {
  private rate: f64
  private turn: f64 = -1.0
  private x: f64 = 1.0
  private y: f64 = 0.0

  /**
   * A tone at the start of its first turn.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
   */
  constructor(rate: i32) {
    this.rate = rateOf(rate)
  }

  /**
   * Write the next samples of the tone, from -1 to 1.
   *
   * @param out the block to overwrite
   * @param hz the pitch at the end of the block, reached in a straight line
   *   from the last one; above 0.45 of the rate is that, and below 0 is 0
   */
  fill(out: f32[], hz: f64): void {
    const n = toI32(out.length)
    if (n <= 0) {
      return
    }
    const to = shareOf(hz, this.rate) * TURN
    const from = this.turn < 0.0 ? to : this.turn
    let x = this.x
    let y = this.y
    let c = Math.cos(from)
    let s = Math.sin(from)
    if (from === to) {
      for (let i: i32 = 0; i < n; i++) {
        out[i] = toF32(y)
        const next = x * c - y * s
        y = x * s + y * c
        x = next
      }
    } else {
      // The angle itself turns: the same rotation, applied to the rotation.
      const change = (to - from) / toF64(n)
      const dc = Math.cos(change)
      const ds = Math.sin(change)
      for (let i: i32 = 0; i < n; i++) {
        out[i] = toF32(y)
        const next = x * c - y * s
        y = x * s + y * c
        x = next
        const wider = c * dc - s * ds
        s = c * ds + s * dc
        c = wider
      }
    }
    // One step of Newton's method for 1 / sqrt(x² + y²), which is near 1.
    const fix = 1.5 - 0.5 * (x * x + y * y)
    this.x = x * fix
    this.y = y * fix
    this.turn = to
  }
}

/**
 * What to add to a jump of 2 at phase 0 so that it holds less of what the rate
 * cannot carry: a parabola each side, one sample wide (the PolyBLEP of
 * Välimäki and Huovilainen, 2007).
 */
const roundJump = (phase: f64, step: f64): f64 => {
  if (phase < step) {
    const t = phase / step
    return t + t - t * t - 1.0
  }
  if (phase > 1.0 - step) {
    const t = (phase - 1.0) / step
    return t * t + t + t + 1.0
  }
  return 0.0
}

/** The same for a corner at phase 0: a cubic each side, for a change of slope of 1 a sample. */
const roundCorner = (phase: f64, step: f64): f64 => {
  const away = phase < 0.5 ? phase : 1.0 - phase
  if (away < step) {
    const t = 1.0 - away / step
    return (t * t * t) / 6.0
  }
  return 0.0
}

/**
 * The three classic bright tones. Their jumps and corners are rounded over two
 * samples, so far less of the sound folds back as notes that were not asked
 * for than in a plain ramp or a plain square.
 *
 * One `Wave` is one voice. Its three methods share a phase, so changing from
 * one shape to another keeps the pitch but may click.
 */
export class Wave {
  private rate: f64
  private step: f64 = -1.0
  private phase: f64 = 0.0

  /**
   * A voice at the start of its first period. All three shapes set out from 0
   * there, unless the first pitch is 0: then they hold still at -1 for a saw, 1
   * for a square and 0 for a triangle, until the pitch moves.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
   */
  constructor(rate: i32) {
    this.rate = rateOf(rate)
  }

  /**
   * Write the next samples of a saw: a rise from -1 to 1, then a drop. It has
   * every harmonic, and buzzes.
   *
   * @param out the block to overwrite
   * @param hz the pitch at the end of the block, reached in a straight line
   *   from the last one; above 0.45 of the rate is that, and below 0 is 0
   */
  saw(out: f32[], hz: f64): void {
    const n = toI32(out.length)
    if (n <= 0) {
      return
    }
    const to = shareOf(hz, this.rate)
    let step = this.step < 0.0 ? to : this.step
    const change = (to - step) / toF64(n)
    let phase = this.phase
    for (let i: i32 = 0; i < n; i++) {
      out[i] = toF32(phase + phase - 1.0 - roundJump(phase, step))
      phase = wrapped(phase + step)
      step += change
    }
    this.phase = phase
    this.step = to
  }

  /**
   * Write the next samples of a square: 1 for half of each period and -1 for
   * the other. It has the odd harmonics only, and sounds hollow.
   *
   * @param out the block to overwrite
   * @param hz the pitch at the end of the block, as for `saw`
   */
  square(out: f32[], hz: f64): void {
    const n = toI32(out.length)
    if (n <= 0) {
      return
    }
    const to = shareOf(hz, this.rate)
    let step = this.step < 0.0 ? to : this.step
    const change = (to - step) / toF64(n)
    let phase = this.phase
    for (let i: i32 = 0; i < n; i++) {
      const other = phase < 0.5 ? phase + 0.5 : phase - 0.5
      const flat: f64 = phase < 0.5 ? 1.0 : -1.0
      out[i] = toF32(flat + roundJump(phase, step) - roundJump(other, step))
      phase = wrapped(phase + step)
      step += change
    }
    this.phase = phase
    this.step = to
  }

  /**
   * Write the next samples of a triangle: a straight rise from -1 to 1 and a
   * straight fall back. Its harmonics die away quickly, so it is soft.
   *
   * @param out the block to overwrite
   * @param hz the pitch at the end of the block, as for `saw`
   */
  triangle(out: f32[], hz: f64): void {
    const n = toI32(out.length)
    if (n <= 0) {
      return
    }
    const to = shareOf(hz, this.rate)
    let step = this.step < 0.0 ? to : this.step
    const change = (to - step) / toF64(n)
    let phase = this.phase
    for (let i: i32 = 0; i < n; i++) {
      // A quarter of a period on, where the rise crosses 0.
      const low = phase < 0.75 ? phase + 0.25 : phase - 0.75
      const high = low < 0.5 ? low + 0.5 : low - 0.5
      const line = low < 0.5 ? 4.0 * low - 1.0 : 3.0 - 4.0 * low
      out[i] = toF32(line + 8.0 * step * (roundCorner(low, step) - roundCorner(high, step)))
      phase = wrapped(phase + step)
      step += change
    }
    this.phase = phase
    this.step = to
  }
}

/**
 * A tone whose pitch is shaken by a second tone, too fast to hear as shaking:
 * two-operator frequency modulation (Chowning, 1973). It makes bells, blips
 * and metal from two sines.
 *
 * It is not band-limited. The sound reaches about
 * `hz + hz * ratio * (index + 1)`, and what passes half the rate folds back.
 */
export class Fm {
  private rate: f64
  private step: f64 = -1.0
  private modStep: f64 = 0.0
  private depth: f64 = 0.0
  private phase: f64 = 0.0
  private modPhase: f64 = 0.0

  /**
   * A voice with both tones at the start of a turn.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
   */
  constructor(rate: i32) {
    this.rate = rateOf(rate)
  }

  /**
   * Write the next samples, from -1 to 1. All three settings move in a
   * straight line across the block from their last values.
   *
   * @param out the block to overwrite
   * @param hz the pitch of the tone that is heard; above 0.45 of the rate is
   *   that, and below 0 is 0
   * @param ratio the shaking tone's pitch over `hz`: whole numbers are
   *   musical, others clang; the pitch it gives is held in the same range
   * @param index how far it shakes, in radians: 0 is a pure sine, and it is
   *   held to 0 to 50
   */
  fill(out: f32[], hz: f64, ratio: f64, index: f64): void {
    const n = toI32(out.length)
    if (n <= 0) {
      return
    }
    const to = shareOf(hz, this.rate)
    const modTo = within(to * ratio, 0.0, TOP_SHARE, 0.0)
    const depthTo = within(index, 0.0, 50.0, 0.0) / TURN
    const fresh = this.step < 0.0
    let step = fresh ? to : this.step
    let modStep = fresh ? modTo : this.modStep
    let depth = fresh ? depthTo : this.depth
    const change = (to - step) / toF64(n)
    const modChange = (modTo - modStep) / toF64(n)
    const depthChange = (depthTo - depth) / toF64(n)
    let phase = this.phase
    let modPhase = this.modPhase
    for (let i: i32 = 0; i < n; i++) {
      out[i] = toF32(sineOfTurns(phase + depth * sineOfTurns(modPhase)))
      phase = wrapped(phase + step)
      modPhase = wrapped(modPhase + modStep)
      step += change
      modStep += modChange
      depth += depthChange
    }
    this.phase = phase
    this.modPhase = modPhase
    this.step = to
    this.modStep = modTo
    this.depth = depthTo
  }
}

/** The next state of the noise generator: a 32-bit xorshift (Marsaglia, 2003). */
const nextNoise = (x: u32): u32 => {
  let y: u32 = x ^ (x << 13)
  y = y ^ (y >> 17)
  return y ^ (y << 5)
}

/** A generator state as a level from -1 to 1. */
const levelOf = (x: u32): f32 => toF32(x) * 0.0000000004656612873077393 - 1.0

/**
 * A generator state from a seed. The multiply spreads neighbouring seeds
 * apart, and the state is never 0, which a xorshift does not leave.
 */
const noiseState = (seed: i32): u32 => {
  const mixed: u32 = nextNoise((toU32(seed) ^ 0x5bd1e995) * 2654435761)
  return mixed === 0 ? 1 : mixed
}

/**
 * Noise, in four colours, from a seed. The same seed gives the same noise.
 *
 * Pink and brown are the white noise through slow one-step averages: brown
 * through one, and pink through four whose speeds and weights were fitted
 * numerically, for this module, to a fall of 3 dB an octave.
 */
export class Noise {
  private slow: f32x4 = splatF32x4(0.0)
  private rate: f64
  private state: u32
  private walk: f32 = 0.0

  /**
   * A noise maker.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000. Only
   *   `crackle` uses it
   * @param seed which noise; every value works
   */
  constructor(rate: i32, seed: i32) {
    this.rate = rateOf(rate)
    this.state = noiseState(seed)
  }

  /**
   * Write white noise, from -1 to 1: every pitch alike, a hiss.
   *
   * @param out the block to overwrite
   */
  white(out: f32[]): void {
    let state = this.state
    const n = toI32(out.length)
    for (let i: i32 = 0; i < n; i++) {
      state = nextNoise(state)
      out[i] = levelOf(state)
    }
    this.state = state
  }

  /**
   * Write pink noise: 3 dB quieter each octave up, which is how rain, wind and
   * a crowd are balanced. Its usual level (RMS) is about 0.2, and it is held
   * inside -1 to 1. The slope holds from about 1/1600 of the rate, 30 Hz at
   * 48,000, and is flat below.
   *
   * @param out the block to overwrite
   */
  pink(out: f32[]): void {
    const keep = f32x4(0.389708, 0.766075, 0.960055, 0.995474)
    const take = f32x4(0.098436, 0.046824, 0.029632, 0.014672)
    let state = this.state
    let slow = this.slow
    const n = toI32(out.length)
    for (let i: i32 = 0; i < n; i++) {
      state = nextNoise(state)
      const white = levelOf(state)
      slow = add(mul(slow, keep), mul(splatF32x4(white), take))
      const level: f32 = sum(slow) + white * 0.012963
      out[i] = Math.max(Math.min(level, 1.0), -1.0)
    }
    this.state = state
    this.slow = slow
  }

  /**
   * Write brown noise: 6 dB quieter each octave up, a rumble. Its usual level
   * (RMS) is about 0.2, and it is held inside -1 to 1. The slope holds from
   * about 1/3000 of the rate, 16 Hz at 48,000, and is flat below.
   *
   * @param out the block to overwrite
   */
  brown(out: f32[]): void {
    let state = this.state
    let walk = this.walk
    const n = toI32(out.length)
    for (let i: i32 = 0; i < n; i++) {
      state = nextNoise(state)
      walk = walk * 0.998 + levelOf(state) * 0.0219
      out[i] = Math.max(Math.min(walk, 1.0), -1.0)
    }
    this.state = state
    this.walk = walk
  }

  /**
   * Write crackle: silence with single samples of a random level at random
   * times, like a fire or a worn record.
   *
   * @param out the block to overwrite
   * @param perSecond how many a second, on average; it is held to 0 to the
   *   rate
   */
  crackle(out: f32[], perSecond: f64): void {
    // Above the rate every sample passes; below 0, or not a number, none does.
    const chance = (perSecond / this.rate) * 4294967296.0
    let state = this.state
    const n = toI32(out.length)
    for (let i: i32 = 0; i < n; i++) {
      state = nextNoise(state)
      let level: f32 = 0.0
      if (toF64(state) < chance) {
        // At a low rate only small states pass, and the state after a small one
        // is on one side of 0 too: the multiply spreads them over every level.
        level = levelOf(state * 2654435761)
      }
      out[i] = level
    }
    this.state = state
  }
}

/** An `Adsr` that has not started, or has finished. */
const IDLE: i32 = 0

/** An `Adsr` on its way up to 1. */
const ATTACK: i32 = 1

/** An `Adsr` falling to its sustain level, or resting there. */
const HOLD: i32 = 2

/** An `Adsr` that has been let go. */
const RELEASE: i32 = 3

/** How far below 0 a release aims, so that it arrives rather than approaches. */
const UNDER: f64 = 0.001

/**
 * The curve of a held note: up in a straight line, down to a level that lasts
 * as long as the note is held, and away to 0 when it is let go.
 */
export class Adsr {
  private rise: f64
  private fall: f64
  private rest: f64
  private leave: f64
  private stage: i32 = IDLE
  private level: f64 = 0.0

  /**
   * A curve that is 0 until `press`. A time is held to 0 to an hour, and one
   * shorter than a sample is one sample.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
   * @param attack seconds to rise from 0 to 1
   * @param decay seconds to fall to within a thousandth of the way to
   *   `sustain`
   * @param sustain the level while held, 0 to 1
   * @param release seconds to fall from 1 to 0; from a lower level is quicker
   */
  constructor(rate: i32, attack: f64, decay: f64, sustain: f64, release: f64) {
    const hz = rateOf(rate)
    this.rise = 1.0 / framesOf(attack, hz)
    this.fall = Math.exp(LN_60_DB / framesOf(decay, hz))
    this.rest = within(sustain, 0.0, 1.0, 0.0)
    this.leave = Math.exp(Math.log(UNDER / (1.0 + UNDER)) / framesOf(release, hz))
  }

  /** Start the note, from whatever level the curve is at. */
  press(): void {
    this.stage = ATTACK
  }

  /** Let the note go. A curve that has not started stays at 0. */
  letGo(): void {
    if (this.stage !== IDLE) {
      this.stage = RELEASE
    }
  }

  /**
   * Whether the curve is still sounding.
   *
   * @returns false before the first `press`, and once a release reaches 0
   */
  active(): boolean {
    return this.stage !== IDLE
  }

  /**
   * Write the next samples of the curve, from 0 to 1.
   *
   * @param out the block to overwrite
   */
  fill(out: f32[]): void {
    const { rise, fall, rest, leave } = this
    let stage = this.stage
    let level = this.level
    const n = toI32(out.length)
    for (let i: i32 = 0; i < n; i++) {
      out[i] = toF32(level)
      if (stage === ATTACK) {
        level += rise
        if (level >= 1.0) {
          level = 1.0
          stage = HOLD
        }
      } else if (stage === HOLD) {
        level = rest + settle((level - rest) * fall)
      } else if (stage === RELEASE) {
        level = (level + UNDER) * leave - UNDER
        if (level <= 0.0) {
          level = 0.0
          stage = IDLE
        }
      }
    }
    this.stage = stage
    this.level = level
  }
}

/** The curve of anything struck and left alone: at its loudest at once, then a steady fall. */
export class Decay {
  private keep: f64
  private level: f64 = 0.0

  /**
   * A curve that is 0 until `strike`.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
   * @param seconds the time to fall by 60 dB, to a thousandth; held to 0 to an
   *   hour
   */
  constructor(rate: i32, seconds: f64) {
    this.keep = Math.exp(LN_60_DB / framesOf(seconds, rateOf(rate)))
  }

  /**
   * Start the fall again.
   *
   * @param level where it starts; held to -1,000 to 1,000
   */
  strike(level: f64): void {
    this.level = gainOf(level)
  }

  /**
   * Write the next samples of the curve.
   *
   * @param out the block to overwrite
   */
  fill(out: f32[]): void {
    const keep = this.keep
    let level = this.level
    const n = toI32(out.length)
    for (let i: i32 = 0; i < n; i++) {
      out[i] = toF32(level)
      level = settle(level * keep)
    }
    this.level = level
  }
}

/**
 * The pressure of an explosion as it passes: a jump, a fall through 0, and a
 * longer, shallower pull below it before the air is still. This is
 * Friedlander's curve, `(1 - t) * exp(-b * t)` with `t` in lengths of the push
 * (Friedlander, 1946).
 *
 * It is a sound by itself, and a curve to put on noise.
 */
export class Blast {
  private slope: f64
  private keep: f64
  private line: f64 = 0.0
  private level: f64 = 0.0

  /**
   * A blast that is 0 until `strike`.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
   * @param seconds how long the push lasts, before the pressure first crosses
   *   0; held to 0 to an hour. A bigger charge has a longer one
   * @param sharpness how fast it falls, the `b` above: held to 0.5 to 20, and
   *   1 when not a number. The greater it is, the shallower the pull
   */
  constructor(rate: i32, seconds: f64, sharpness: f64) {
    const frames = framesOf(seconds, rateOf(rate))
    this.slope = 1.0 / frames
    this.keep = Math.exp(-within(sharpness, 0.5, 20.0, 1.0) / frames)
  }

  /**
   * Set it off. What is left of the last one is dropped.
   *
   * @param level the pressure of the jump; held to -1,000 to 1,000
   */
  strike(level: f64): void {
    this.line = 1.0
    this.level = gainOf(level)
  }

  /**
   * Write the next samples of the pressure.
   *
   * @param out the block to overwrite
   */
  fill(out: f32[]): void {
    const { slope, keep } = this
    let line = this.line
    let level = this.level
    const n = toI32(out.length)
    for (let i: i32 = 0; i < n; i++) {
      out[i] = toF32(line * level)
      line -= slope
      level = settle(level * keep)
    }
    this.line = line
    this.level = level
  }
}

/**
 * A filter: one of six shapes, chosen by the method that sets it, run over a
 * sound in place. It passes everything until it is set.
 *
 * The shapes are the ones in Robert Bristow-Johnson's "Audio EQ Cookbook",
 * from its formulas. A new setting is reached in a straight line across the
 * next block, for each of the five numbers a filter is made of. Every filter
 * on the way is stable, because the stable ones form a triangle and a line
 * between two points of a triangle stays inside it.
 *
 * In every setting `hz` is held to 1 to 0.45 of the rate (the top of that when
 * it is not a number), `q` to 0.05 to 100 (0.7071 when it is not a number), and
 * `db` to -60 to 60 (0 when it is not a number).
 */
export class Filter {
  private rate: f64
  private fresh: boolean = true
  private b0: f64 = 1.0
  private b1: f64 = 0.0
  private b2: f64 = 0.0
  private a1: f64 = 0.0
  private a2: f64 = 0.0
  private toB0: f64 = 1.0
  private toB1: f64 = 0.0
  private toB2: f64 = 0.0
  private toA1: f64 = 0.0
  private toA2: f64 = 0.0
  private z1: f64 = 0.0
  private z2: f64 = 0.0
  // What `aim` leaves for the setting that called it.
  private cos: f64 = 1.0
  private alpha: f64 = 0.0

  /**
   * A filter that passes everything.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
   */
  constructor(rate: i32) {
    this.rate = rateOf(rate)
  }

  /** Work out the angle and the width that all six shapes are built from. */
  private aim(hz: f64, q: f64): void {
    const angle = within(hz / this.rate, 1.0 / this.rate, TOP_SHARE, TOP_SHARE) * TURN
    this.cos = Math.cos(angle)
    this.alpha = Math.sin(angle) / (2.0 * within(q, 0.05, 100.0, FLAT_Q))
  }

  /** Take a setting as the cookbook writes it, with `a0` still to divide by. */
  private take(b0: f64, b1: f64, b2: f64, a0: f64, a1: f64, a2: f64): void {
    this.toB0 = b0 / a0
    this.toB1 = b1 / a0
    this.toB2 = b2 / a0
    this.toA1 = a1 / a0
    this.toA2 = a2 / a0
    if (this.fresh) {
      this.arrive()
    }
  }

  /** Finish the move to the last setting. */
  private arrive(): void {
    this.b0 = this.toB0
    this.b1 = this.toB1
    this.b2 = this.toB2
    this.a1 = this.toA1
    this.a2 = this.toA2
  }

  /**
   * Keep what is below a pitch, and lose 12 dB an octave above it.
   *
   * @param hz the corner, 3 dB down when `q` is 0.7071
   * @param q how sharp the corner is: the gain there, so above 1 it rings
   */
  lowPass(hz: f64, q: f64): void {
    this.aim(hz, q)
    const b = 1.0 - this.cos
    this.take(b * 0.5, b, b * 0.5, 1.0 + this.alpha, -2.0 * this.cos, 1.0 - this.alpha)
  }

  /**
   * Keep what is above a pitch, and lose 12 dB an octave below it.
   *
   * @param hz the corner, 3 dB down when `q` is 0.7071
   * @param q how sharp the corner is: the gain there, so above 1 it rings
   */
  highPass(hz: f64, q: f64): void {
    this.aim(hz, q)
    const b = 1.0 + this.cos
    this.take(b * 0.5, -b, b * 0.5, 1.0 + this.alpha, -2.0 * this.cos, 1.0 - this.alpha)
  }

  /**
   * Keep a band around a pitch, which itself passes unchanged.
   *
   * @param hz the middle of the band
   * @param q the middle over the width between the points 3 dB down, so a
   *   greater one is narrower
   */
  bandPass(hz: f64, q: f64): void {
    this.aim(hz, q)
    this.take(this.alpha, 0.0, -this.alpha, 1.0 + this.alpha, -2.0 * this.cos, 1.0 - this.alpha)
  }

  /**
   * Raise or lower a band around a pitch, and leave the rest.
   *
   * @param hz the middle of the band
   * @param q how narrow the band is
   * @param db the gain in the middle
   */
  peak(hz: f64, q: f64, db: f64): void {
    this.aim(hz, q)
    const a = rootGainOf(db)
    const wide = this.alpha * a
    const thin = this.alpha / a
    this.take(1.0 + wide, -2.0 * this.cos, 1.0 - wide, 1.0 + thin, -2.0 * this.cos, 1.0 - thin)
  }

  /**
   * Raise or lower everything below a pitch.
   *
   * @param hz the middle of the slope, where half of `db` applies
   * @param db the gain well below it
   */
  lowShelf(hz: f64, db: f64): void {
    this.shelf(hz, db, 1.0)
  }

  /**
   * Raise or lower everything above a pitch.
   *
   * @param hz the middle of the slope, where half of `db` applies
   * @param db the gain well above it
   */
  highShelf(hz: f64, db: f64): void {
    this.shelf(hz, db, -1.0)
  }

  /** Both shelves: the high one is the low one with the sign of each cosine turned. */
  private shelf(hz: f64, db: f64, side: f64): void {
    this.aim(hz, FLAT_Q)
    const a = rootGainOf(db)
    const up = a + 1.0
    const down = (a - 1.0) * side
    const cos = this.cos
    const edge = 2.0 * Math.sqrt(a) * this.alpha
    // `up` and `down * side` are the cookbook's A + 1 and A - 1.
    const flat = up - down * cos
    const steep = up + down * cos
    this.take(
      a * (flat + edge),
      2.0 * a * (down - up * cos),
      a * (flat - edge),
      steep + edge,
      -2.0 * (down + up * cos),
      steep - edge
    )
  }

  /** Forget the sound so far, so the filter can start on another. The setting stays. */
  reset(): void {
    this.z1 = 0.0
    this.z2 = 0.0
    this.fresh = true
    this.arrive()
  }

  /**
   * Filter the next samples in place.
   *
   * @param out the block to change
   */
  run(out: f32[]): void {
    const n = toI32(out.length)
    if (n <= 0) {
      return
    }
    let b0 = this.b0
    let b1 = this.b1
    let b2 = this.b2
    let a1 = this.a1
    let a2 = this.a2
    let z1 = this.z1
    let z2 = this.z2
    const share = 1.0 / toF64(n)
    const db0 = (this.toB0 - b0) * share
    const db1 = (this.toB1 - b1) * share
    const db2 = (this.toB2 - b2) * share
    const da1 = (this.toA1 - a1) * share
    const da2 = (this.toA2 - a2) * share
    if (db0 === 0.0 && db1 === 0.0 && db2 === 0.0 && da1 === 0.0 && da2 === 0.0) {
      for (let i: i32 = 0; i < n; i++) {
        const x = toF64(clean(out[i]))
        const y = b0 * x + z1
        z1 = b1 * x - a1 * y + z2
        z2 = b2 * x - a2 * y
        out[i] = toF32(y)
      }
    } else {
      for (let i: i32 = 0; i < n; i++) {
        b0 += db0
        b1 += db1
        b2 += db2
        a1 += da1
        a2 += da2
        const x = toF64(clean(out[i]))
        const y = b0 * x + z1
        z1 = b1 * x - a1 * y + z2
        z2 = b2 * x - a2 * y
        out[i] = toF32(y)
      }
    }
    this.arrive()
    this.fresh = false
    this.z1 = settle(z1)
    this.z2 = settle(z2)
  }
}

/**
 * Something that rings when it is hit: a bell, a plate, a glass, a plank. It
 * is a set of modes, each a pure tone that dies away at its own speed (van den
 * Doel and Pai, 1998), worked out four at a time.
 *
 * What it is made of is mostly in the decays: metal rings for seconds, wood
 * for hundredths of one.
 */
export class Modes {
  // Four numbers for each mode, in arrays rounded up to whole fours: the turn
  // each sample makes (already shrunk by the decay), and the point it turns.
  private turnX: f32[]
  private turnY: f32[]
  private x: f32[]
  private y: f32[]
  private gain: f32[]

  /**
   * An object at rest. Mode `i` takes element `i` of each list, and there are
   * as many modes as the shortest list has elements.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
   * @param pitches the pitch of each mode, in Hz. A mode at 0 or below, or
   *   above 0.45 of the rate, is silent
   * @param decays the seconds each takes to fall by 60 dB; held to 0 to
   *   2,880,000 samples, a minute at 48,000
   * @param levels how loud each is when struck at 1; held to -1,000 to 1,000
   */
  constructor(rate: i32, pitches: readonly f64[], decays: readonly f64[], levels: readonly f64[]) {
    const hz = rateOf(rate)
    const count = Math.min(toI32(pitches.length), Math.min(toI32(decays.length), toI32(levels.length)))
    let size: i32 = 0
    while (size < count && size < 1000000) {
      size += 4
    }
    const turnXs = silence(size)
    const turnYs = silence(size)
    const gains = silence(size)
    this.x = silence(size)
    this.y = silence(size)
    for (
      let i: i32 = 0;
      i < toI32(turnXs.length) && i < toI32(turnYs.length) && i < toI32(gains.length);
      i++
    ) {
      let turnX: f64 = 0.0
      let turnY: f64 = 0.0
      let gain: f64 = 0.0
      if (i < toI32(pitches.length) && i < toI32(decays.length) && i < toI32(levels.length)) {
        const share = pitches[i] / hz
        if (share > 0.0 && share <= TOP_SHARE) {
          const keep = Math.exp(LN_60_DB / Math.min(framesOf(decays[i], hz), SLOWEST_MODE))
          turnX = keep * Math.cos(share * TURN)
          turnY = keep * Math.sin(share * TURN)
          gain = gainOf(levels[i])
        }
      }
      turnXs[i] = toF32(turnX)
      turnYs[i] = toF32(turnY)
      gains[i] = toF32(gain)
    }
    this.turnX = turnXs
    this.turnY = turnYs
    this.gain = gains
  }

  /**
   * Hit it. Every mode starts from 0 and rises as a sine does, so a hit does
   * not click, and one that lands while it rings adds to the ringing.
   *
   * @param level how hard; held to -1,000 to 1,000
   */
  strike(level: f64): void {
    const hard = toF32(gainOf(level))
    const { x, gain } = this
    for (let i: i32 = 0; i < toI32(x.length) && i < toI32(gain.length); i++) {
      x[i] = x[i] + gain[i] * hard
    }
  }

  /**
   * Write the next samples of the ringing.
   *
   * @param out the block to overwrite
   */
  fill(out: f32[]): void {
    out.fill(0.0)
    const { x: xs, y: ys, turnX: turnXs, turnY: turnYs } = this
    const n = toI32(out.length)
    const zero = splatF32x4(0.0)
    for (
      let m: i32 = 0;
      m <= toI32(xs.length) - 4 &&
      m <= toI32(ys.length) - 4 &&
      m <= toI32(turnXs.length) - 4 &&
      m <= toI32(turnYs.length) - 4;
      m += 4
    ) {
      let x = loadF32x4(xs, m)
      let y = loadF32x4(ys, m)
      // A group that has died away costs nothing until the next strike.
      if (sum(add(abs(x), abs(y))) === 0.0) {
        continue
      }
      const turnX = loadF32x4(turnXs, m)
      const turnY = loadF32x4(turnYs, m)
      for (let i: i32 = 0; i < n; i++) {
        out[i] = out[i] + sum(y)
        const next = sub(mul(x, turnX), mul(y, turnY))
        y = add(mul(x, turnY), mul(y, turnX))
        x = next
      }
      const loud = le(splatF32x4(toF32(QUIET)), add(abs(x), abs(y)))
      store(select(loud, x, zero), xs, m)
      store(select(loud, y, zero), ys, m)
    }
  }
}

/**
 * A line that gives back what it was given some time ago: an echo, or with a
 * short, moving time a flanger, or the time sound takes to cross a room.
 *
 * The time need not be a whole number of samples. Between two samples the
 * answer is on the cubic through the four nearest.
 */
export class Delay {
  // A ring, and its first three samples again after its end, so four in a row
  // can be read from any place without a wrap between them.
  private ring: f32[]
  private at: i32 = 0
  private frames: f64 = -1.0

  /**
   * An empty line.
   *
   * @param longest the longest delay it can give, in samples; held to 2 to
   *   100,000,000
   */
  constructor(longest: i32) {
    this.ring = silence(toI32(within(toF64(longest), 2.0, 100000000.0, 2.0) + 6.0))
  }

  /** Empty the line, so it can start on another sound. */
  reset(): void {
    this.ring.fill(0.0)
    this.frames = -1.0
  }

  /**
   * Put the next samples in, and replace them with the delayed ones. Only the
   * delayed sound is written: keep a copy, and `mixInto` it, to hear both.
   *
   * @param out the block to change
   * @param frames the delay at the end of the block, in samples; held to 2 to
   *   the longest, and 2 when not a number. It is reached in a straight line
   *   from the last one, which bends the pitch on the way
   * @param feedback how much of what comes out goes in again: 0 is one echo;
   *   held to -0.999 to 0.999, so every echo dies away
   */
  run(out: f32[], frames: f64, feedback: f64): void {
    const n = toI32(out.length)
    const ring = this.ring
    const size = toI32(ring.length) - 3
    if (n <= 0 || size < 5) {
      return
    }
    const to = within(frames, 2.0, toF64(size - 3), 2.0)
    let delay = this.frames < 0.0 ? to : this.frames
    const change = (to - delay) / toF64(n)
    const back = toF32(within(feedback, -0.999, 0.999, 0.0))
    let at = this.at
    for (let i: i32 = 0; i < n; i++) {
      delay += change
      // The sum of many small steps can land a hair under the shortest delay.
      const place = Math.max(delay, 2.0)
      const whole = toI32(place)
      const t: f32 = 1.0 - toF32(place - toF64(whole))
      let y: f32 = 0.0
      if (at >= 0 && at < size && whole >= 2 && whole < size - 2) {
        const back2 = at - whole - 2
        const from = back2 < 0 ? back2 + size : back2
        if (from >= 0 && from <= toI32(ring.length) - 4) {
          y = cubic(ring[from], ring[from + 1], ring[from + 2], ring[from + 3], t)
        }
        // Cleaned as a sum too: a delay moved fast enough can feed the loop more
        // than it took out, and it would grow without end.
        const put: f32 = settle32(clean(clean(out[i]) + y * back))
        ring[at] = put
        if (at < 3) {
          const copy = size + at
          if (copy >= 0 && copy < toI32(ring.length)) {
            ring[copy] = put
          }
        }
        at = at + 1 < size ? at + 1 : 0
      }
      out[i] = y
    }
    this.at = at
    this.frames = to
  }
}

/**
 * A plucked string: a burst of noise sent round a loop as long as one period,
 * losing a little of its brightness each time round (Karplus and Strong, 1983,
 * with the tuning of Jaffe and Smith, 1983).
 */
export class Pluck {
  private rate: f64
  private lowest: f64
  private state: u32
  private loop: f32[]
  private size: i32 = 0
  private at: i32 = 0
  private near: f32 = 0.0
  private last: f32 = 0.0
  private before: f32 = 0.0
  private tune: f32 = 0.0
  private seen: f32 = 0.0
  private gave: f32 = 0.0

  /**
   * A string at rest.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000
   * @param lowestHz the lowest pitch it will be asked for, which sets how much
   *   memory it takes; held to 10 to a tenth of the rate, and 10 when not a
   *   number
   * @param seed which noise the plucks are made of
   */
  constructor(rate: i32, lowestHz: f64, seed: i32) {
    this.rate = rateOf(rate)
    this.lowest = within(lowestHz, 10.0, this.rate * 0.1, 10.0)
    this.state = noiseState(seed)
    this.loop = silence(toI32(this.rate / this.lowest + 1.0))
  }

  /**
   * Pluck it. This stops what was ringing.
   *
   * @param hz the pitch; held to the lowest one to a tenth of the rate
   * @param level about how loud the start is; held to -1,000 to 1,000
   * @param seconds the time to fall by 60 dB; held to 0 to an hour. A dull
   *   high note can only be shorter than asked
   * @param damping 0 to 1: how much duller each time round makes it, from
   *   a bright wire to soft nylon
   */
  strike(hz: f64, level: f64, seconds: f64, damping: f64): void {
    const share = within(hz, this.lowest, this.rate * 0.1, this.lowest) / this.rate
    const angle = share * TURN
    // Each time round, a sample becomes `near` of itself and `last` of the one
    // before it. That is a filter, which both delays and quietens the pitch,
    // so the loop is made shorter by the one and louder by the other.
    const blend = within(damping, 0.0, 1.0, 0.5) * 0.5
    const across = 1.0 - blend + blend * Math.cos(angle)
    const down = blend * Math.sin(angle)
    const lag = Math.atan2(down, across) / angle
    const loss = Math.sqrt(across * across + down * down)
    const wanted = Math.exp(LN_60_DB / (framesOf(seconds, this.rate) * share)) / loss
    const keep = Math.min(wanted, 0.99999)
    this.near = toF32(keep * (1.0 - blend))
    this.last = toF32(keep * blend)
    // What is left over a whole number of samples is an all-pass filter's
    // delay, exact at this pitch.
    const period = 1.0 / share - lag
    const size = toI32(period - 0.3)
    const rest = period - toF64(size)
    this.tune = toF32(Math.sin((1.0 - rest) * angle * 0.5) / Math.sin((1.0 + rest) * angle * 0.5))
    this.size = size
    this.at = 0
    this.before = 0.0
    this.seen = 0.0
    this.gave = 0.0
    const loop = this.loop
    const hard = toF32(gainOf(level))
    let state = this.state
    let total: f32 = 0.0
    for (let i: i32 = 0; i < size && i < toI32(loop.length); i++) {
      state = nextNoise(state)
      const x: f32 = levelOf(state) * hard
      loop[i] = x
      total += x
    }
    this.state = state
    // A steady push is the one thing the loop barely quietens, so take it out.
    const mean: f32 = total / toF32(Math.max(toF64(size), 1.0))
    for (let i: i32 = 0; i < size && i < toI32(loop.length); i++) {
      loop[i] = loop[i] - mean
    }
  }

  /**
   * Write the next samples of the string.
   *
   * @param out the block to overwrite
   */
  fill(out: f32[]): void {
    const { loop, size, near, last, tune } = this
    let at = this.at
    let seen = this.seen
    let gave = this.gave
    let before = this.before
    const n = toI32(out.length)
    for (let i: i32 = 0; i < n; i++) {
      let y: f32 = 0.0
      if (at >= 0 && at < size && at < toI32(loop.length)) {
        y = loop[at]
        const dull: f32 = y * near + before * last
        before = y
        const put: f32 = tune * (dull - gave) + seen
        seen = dull
        gave = settle32(put)
        loop[at] = gave
        at = at + 1 < size ? at + 1 : 0
      }
      out[i] = y
    }
    this.at = at
    this.seen = seen
    this.gave = gave
    this.before = before
  }
}

/** The sample at a whole number of samples, or silence past either end or for a bad one. */
const sampleAt = (xs: readonly f32[], place: f64): f32 => {
  const i = toI32(place)
  return i >= 0 && i < toI32(xs.length) ? clean(xs[i]) : 0.0
}

/**
 * Read a sound at another speed, which moves its pitch: 2 is an octave up in
 * half the time. Between samples the answer is on the cubic through the four
 * nearest, and past either end of `from` it is silence.
 *
 * Speeding up folds anything above half the new rate back down, so a bright
 * sound played much faster wants a `Filter` first.
 *
 * @param out the block to overwrite; it must not be `from`, which is still
 *   being read while this is written
 * @param from the sound to read
 * @param at where in `from` to start, in samples; anything that is not a
 *   number writes silence
 * @param step samples of `from` for each one written; held to -1,000 to 1,000,
 *   and below 0 plays backwards
 * @returns where the next block starts
 */
export const resample = (out: f32[], from: readonly f32[], at: f64, step: f64): f64 => {
  const pace = within(step, -1000.0, 1000.0, 0.0)
  const end = toF64(from.length)
  const n = toI32(out.length)
  for (let i: i32 = 0; i < n; i++) {
    // Counted from the start, so no error builds up along the block.
    const place = at + toF64(i) * pace
    let y: f32 = 0.0
    if (place > -1.0 && place < end) {
      const floor = Math.floor(place)
      const b = toI32(floor)
      const t = toF32(place - floor)
      if (b >= 1 && b <= toI32(from.length) - 3) {
        y = cubic(clean(from[b - 1]), clean(from[b]), clean(from[b + 1]), clean(from[b + 2]), t)
      } else {
        y = cubic(
          sampleAt(from, floor - 1.0),
          sampleAt(from, floor),
          sampleAt(from, floor + 1.0),
          sampleAt(from, floor + 2.0),
          t
        )
      }
    }
    out[i] = y
  }
  return at + toF64(n) * pace
}

/** Four gains in a row on a straight line, the first of them for sample `i`. */
const ramp4 = (gain: f32, change: f32, i: i32): f32x4 =>
  add(splatF32x4(gain), mul(splatF32x4(change), add(splatF32x4(toF32(i)), f32x4(0.0, 1.0, 2.0, 3.0))))

/**
 * Add one block to another, at a gain that moves in a straight line.
 *
 * @param out the block to add to
 * @param from the block to add; where the two differ in length, the shorter
 *   one sets how many samples are mixed
 * @param gain the gain at the first sample; held to -1,000 to 1,000
 * @param gainTo the gain the sample after the last would have, so the next
 *   block starts from it; the same as `gain` for a steady one
 */
export const mixInto = (out: f32[], from: readonly f32[], gain: f64, gainTo: f64): void => {
  const n = Math.min(toI32(out.length), toI32(from.length))
  if (n <= 0) {
    return
  }
  const start = toF32(gainOf(gain))
  const change = toF32((gainOf(gainTo) - gainOf(gain)) / toF64(n))
  let i: i32 = 0
  while (i <= toI32(out.length) - 4 && i <= toI32(from.length) - 4) {
    store(add(clean4(loadF32x4(out, i)), mul(clean4(loadF32x4(from, i)), ramp4(start, change, i))), out, i)
    i += 4
  }
  while (i < toI32(out.length) && i < toI32(from.length)) {
    out[i] = clean(out[i]) + clean(from[i]) * (start + change * toF32(i))
    i++
  }
}

/**
 * Multiply one block by another: how an envelope's curve is put on a sound.
 *
 * @param out the block to change
 * @param by what to multiply by; where the two differ in length, the shorter
 *   one sets how many samples are changed
 */
export const multiplyInto = (out: f32[], by: readonly f32[]): void => {
  let i: i32 = 0
  while (i <= toI32(out.length) - 4 && i <= toI32(by.length) - 4) {
    store(mul(clean4(loadF32x4(out, i)), clean4(loadF32x4(by, i))), out, i)
    i += 4
  }
  while (i < toI32(out.length) && i < toI32(by.length)) {
    out[i] = clean(out[i]) * clean(by[i])
    i++
  }
}

/**
 * Change the loudness of a block in a straight line: from 0 to 1 to bring a
 * sound in, from 1 to 0 to take it out, or the same twice for a plain gain.
 *
 * @param out the block to change
 * @param gain the gain at the first sample; held to -1,000 to 1,000
 * @param gainTo the gain the sample after the last would have, so the next
 *   block starts from it
 */
export const fade = (out: f32[], gain: f64, gainTo: f64): void => {
  const n = toI32(out.length)
  if (n <= 0) {
    return
  }
  const start = toF32(gainOf(gain))
  const change = toF32((gainOf(gainTo) - gainOf(gain)) / toF64(n))
  let i: i32 = 0
  while (i <= n - 4) {
    store(mul(clean4(loadF32x4(out, i)), ramp4(start, change, i)), out, i)
    i += 4
  }
  while (i < n) {
    out[i] = clean(out[i]) * (start + change * toF32(i))
    i++
  }
}

/**
 * Push a sound into a rounded ceiling: quiet parts are multiplied by `drive`,
 * and loud ones bend towards 1 and stop there, to within the rounding of an
 * `f32`. A little is warmth, a lot is distortion.
 *
 * The curve is `x * (27 + x²) / (27 + 9 * x²)`, a fraction close to the
 * hyperbolic tangent that reaches 1 with no slope at 3, where it is held.
 *
 * @param out the block to change
 * @param drive the gain before the ceiling; held to 0 to 1,000
 */
export const softClip = (out: f32[], drive: f64): void => {
  const n = toI32(out.length)
  const gain = toF32(within(drive, 0.0, GAIN_LIMIT, 0.0))
  const top = splatF32x4(3.0)
  const bottom = splatF32x4(-3.0)
  const c27 = splatF32x4(27.0)
  const c9 = splatF32x4(9.0)
  let i: i32 = 0
  while (i <= n - 4) {
    const x = max(bottom, min(top, mul(clean4(loadF32x4(out, i)), splatF32x4(gain))))
    const q = mul(x, x)
    store(div(mul(x, add(c27, q)), add(c27, mul(c9, q))), out, i)
    i += 4
  }
  while (i < n) {
    const x: f32 = Math.max(Math.min(clean(out[i]) * gain, 3.0), -3.0)
    out[i] = (x * (27.0 + x * x)) / (27.0 + 9.0 * x * x)
    i++
  }
}

/**
 * Scale a whole sound so that its loudest sample is `peak`. It is for a
 * finished sound: done block by block, each would get its own gain.
 *
 * @param out the sound to change
 * @param peak the loudest sample wanted; held to 0 to 1,000
 * @returns the gain it used, or 1 for a silent sound, which is left silent
 */
export const normalise = (out: f32[], peak: f64): f64 => {
  const n = toI32(out.length)
  let most = splatF32x4(0.0)
  let i: i32 = 0
  while (i <= n - 4) {
    most = max(most, abs(clean4(loadF32x4(out, i))))
    i += 4
  }
  let loudest: f32 = Math.max(
    Math.max(extract(most, 0), extract(most, 1)),
    Math.max(extract(most, 2), extract(most, 3))
  )
  while (i < n) {
    loudest = Math.max(loudest, Math.abs(clean(out[i])))
    i++
  }
  const gain: f64 = toF64(loudest) > QUIET ? within(peak, 0.0, GAIN_LIMIT, 0.0) / toF64(loudest) : 1.0
  const by = toF32(gain)
  for (let k: i32 = 0; k < n; k++) {
    out[k] = clean(out[k]) * by
  }
  return gain
}
