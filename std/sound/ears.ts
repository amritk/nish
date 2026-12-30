/**
 * `nish/sound/ears` — what a head does to a sound on its way to each ear.
 *
 * You place a sound by ear from three things: it reaches the near ear first,
 * the head shades the far ear from the high part of it, and the folds of the
 * outer ear colour it by whether it is ahead, behind, above or below. `Ears`
 * works all three out for 216 directions round the head and keeps them in a
 * table. An `Ear` then plays one sound into one ear, from a direction that may
 * change as it plays.
 *
 * `nish/sound/mixer` uses both, and a game needs only that. Reach for this
 * module to put one sound in headphones without a mixer:
 *
 *     import { Ear, EAR_HISTORY, EAR_SPARE, Ears } from "nish/sound/ears";
 *
 *     export const main = (): i32 => {
 *       const ears = new Ears();             // once: it is the table
 *       const right = new Ear();
 *       const left = new Ear();
 *       const line = new Array<f32>(EAR_HISTORY + 128 + EAR_SPARE);
 *       const outRight = new Array<f32>(128);
 *       const outLeft = new Array<f32>(128);
 *       // `line` holds EAR_HISTORY samples of what came before, then the block,
 *       // then EAR_SPARE zeros.
 *       right.aim(ears, 1.0, 0.0, -1.0);     // +x right, +y up, -z ahead
 *       left.aim(ears, -1.0, 0.0, -1.0);     // the same ear, in a mirror
 *       right.add(line, EAR_HISTORY, outRight, 128);
 *       left.add(line, EAR_HISTORY, outLeft, 128);
 *       return 0;
 *     };
 *
 * An `Ears` may be given a table instead, such as the one in
 * `nish/sound/ears-measured`. The one made here is computed, not measured. Its
 * three parts come from published work, and the code is our own:
 *
 * - The lead of the near ear is R. S. Woodworth's formula for the path round a
 *   ball ("Experimental Psychology", 1938): `a cos` on the near side, and an
 *   arc of the head on the far one.
 * - The shade of the head is the one-pole, one-zero filter of C. P. Brown and
 *   R. O. Duda, "A Structural Model for Binaural Sound Synthesis" (IEEE
 *   Transactions on Speech and Audio Processing, 1998).
 * - The folds of the ear are the five echoes of that paper, with changes.
 *
 * Those changes are ours, and nobody has tested them on listeners:
 *
 * - The echoes grow weaker towards the back, and a shelf shades the top of a
 *   sound from behind, as the flap of the ear does. The paper only covers
 *   sounds ahead.
 * - The delay of an echo depends on height alone: it goes by the sine of half
 *   the angle from straight up. The paper also makes it depend on how far round
 *   the sound is, and gives the first echo a swing of its own. Leaving that out
 *   makes straight above and straight below one filter each.
 * - A filter is 20 samples long, so the fifth echo is left out for a sound more
 *   than about 36 degrees below the ears, where it would come later than that.
 *
 * Sounds are 48,000 samples a second. Making an `Ears` or an `Ear` allocates,
 * and nothing else does. The suite's "nish/sound/mixer: only set-up allocates"
 * pins it on the emitted IR. Every index is guarded by a length test, so a
 * `--deny-panics` program can call all of it.
 *
 * Pure: no capability, no I/O and no clock.
 */
import { add, extract, loadF32x4, mul, splatF32x4, store, sub } from "nish:simd"

/** The samples a second the table is made for. */
const RATE: f64 = 48000.0

/** The samples before the block that `Ear.add` reads. */
export const EAR_HISTORY: i32 = 64

/** The samples after the block that `Ear.add` may read, and whose value does not matter. */
export const EAR_SPARE: i32 = 16

/** The taps of the filter that is run: a multiple of four, which is how many are read at once. */
const TAPS: i32 = 24

/**
 * The taps a direction uses. The other four are room to slide it: three for
 * the cubic that puts it between two samples, and one for a delay that moves.
 */
const SHAPE: i32 = 20

/** Where a direction's first tap is. A row runs backwards, last tap first, to meet its samples in memory order. */
const NEWEST: i32 = 23

/** The room of one direction in an `Ear`: its taps, and zeros for the cubic to run into. */
const ROOM: i32 = 32

/** The rings of directions, from straight down to straight up. */
const RINGS: i32 = 9

/** The directions in one ring. */
const SPOKES: i32 = 24

/** The last ring that has one above it, and the last direction of a ring. */
const LAST_RING: i32 = 7
const LAST_SPOKE: i32 = 23

/** The longest block an ear takes in one go. */
const LONGEST: i32 = 65536

/** Every direction in the table: nine rings of 24. */
const DIRECTIONS: i32 = 216

/** The radius of the head, in metres. Brown and Duda's, and an average adult's. */
const HEAD: f64 = 0.0875

/** The speed of sound, in metres a second. */
const SOUND_SPEED: f64 = 343.0

/** The largest tap a given table may have, either side of zero. A measured one is well below it. */
const LOUDEST_TAP: f32 = 8.0

/** The longest delay a given table may have, in samples, which leaves the 32 of `ROOM` a part to spare. */
const LATEST: f32 = 31.5

const HALF_TURN: f64 = 3.141592653589793

/**
 * How far round a sound goes before the ear is aimed again: a quarter of a
 * degree. People tell two directions apart from about one.
 */
const HOLD: f64 = 0.0043633

/** Brown and Duda's five echoes: how strong each is. */
const ECHO_GAIN: readonly f64[] = [0.5, -1.0, 0.5, -0.25, 0.25]

/** How far each echo moves with height, in samples of their 44,100 a second. */
const ECHO_SWING: readonly f64[] = [1.0, 5.0, 5.0, 5.0, 5.0]

/** The least delay of each echo, in the same samples. */
const ECHO_BASE: readonly f64[] = [2.0, 4.0, 7.0, 11.0, 13.0]

/** A block of `frames` samples of silence. */
const silence = (frames: i32): f32[] => {
  if (frames < 0) {
    return []
  }
  return new Array<f32>(frames)
}

/**
 * Run a shelf over `h`: 1 at the bottom and `high` at the top. It turns at the
 * angular frequency `pole`, where its one pole is. Both the head and the flap
 * of the ear are one of these.
 */
const shelve = (h: f64[], pole: f64, high: f64): void => {
  const k = (2.0 * RATE) / pole
  const b0 = (1.0 + high * k) / (1.0 + k)
  const b1 = (1.0 - high * k) / (1.0 + k)
  const a1 = (1.0 - k) / (1.0 + k)
  let before: f64 = 0.0
  let out: f64 = 0.0
  for (let i: i32 = 0; i < toI32(h.length); i++) {
    const x = h[i]
    out = b0 * x + b1 * before - a1 * out
    before = x
    h[i] = out
  }
}

/** Add `gain` to `h` at `at`, shared between the two taps it falls between. */
const tapAt = (h: f64[], at: f64, gain: f64): void => {
  const i: i32 = toI32(at)
  const part = at - toF64(i)
  if (i >= 0 && i < toI32(h.length) - 1) {
    h[i] += gain * (1.0 - part)
    h[i + 1] += gain * part
  }
}

/** Work out the filter and the delay of the right ear for every direction. */
const workOut = (taps: f32[], delays: f32[]): void => {
  const h = new Array<f64>(SHAPE)
  h.fill(0.0)
  for (let ring: i32 = 0; ring < RINGS; ring++) {
    for (let spoke: i32 = 0; spoke < SPOKES; spoke++) {
      // `look` read backwards: from a place in the table to a direction.
      const e = toF64(ring) / 4.0 - 1.0
      const t = toF64(spoke) / 6.0
      const f = t <= 2.0 ? 1.0 - t : t - 3.0
      const s = t <= 2.0 ? 1.0 - Math.abs(f) : Math.abs(f) - 1.0
      const flat = Math.sqrt(s * s + f * f)
      const level = 1.0 - Math.abs(e)
      const size = Math.sqrt(level * level + e * e)
      const right = ((s / flat) * level) / size
      const up = e / size
      const ahead = ((f / flat) * level) / size

      const angle: f64 = Math.atan2(Math.sqrt(up * up + ahead * ahead), right)
      const at: i32 = ring * SPOKES + spoke
      if (at < toI32(delays.length)) {
        const path: f64 = right > 0.0 ? 1.0 - right : 1.0 + angle - HALF_TURN / 2.0
        delays[at] = toF32((HEAD / SOUND_SPEED) * RATE * path)
      }

      h.fill(0.0)
      tapAt(h, 0.0, 1.0)
      const strength = 0.3 + 0.35 * (1.0 + ahead)
      const low = Math.sqrt(Math.max((1.0 - up) / 2.0, 0.0))
      for (let i: i32 = 0; i < 5; i++) {
        tapAt(h, ((ECHO_SWING[i] * low + ECHO_BASE[i]) * RATE) / 44100.0, ECHO_GAIN[i] * strength)
      }
      // The paper's beta, 2c/a, which is about 1.25 kHz.
      shelve(h, (2.0 * SOUND_SPEED) / HEAD, 1.05 + 0.95 * Math.cos(angle * 1.2))
      shelve(h, 2.0 * HALF_TURN * 8000.0, 0.725 + 0.275 * ahead)

      // The last six taps are eased to nothing, so the cut end does not ring,
      // and the sum is brought to 1, so no direction is louder at the bottom.
      let total: f64 = 0.0
      for (let i: i32 = 0; i < toI32(h.length); i++) {
        const left = toF64(SHAPE - i) / 7.0
        const eased = h[i] * Math.min(left, 1.0)
        h[i] = eased
        total += eased
      }
      for (let i: i32 = 0; i < toI32(h.length); i++) {
        const to: i32 = at * TAPS + NEWEST - i
        const tap: f32 = toF32(h[i] / total)
        if (to >= 0 && to < toI32(taps.length)) {
          taps[to] = tap
        }
      }
    }
  }
}

/**
 * Copy a given table, held to what an `Ear` can run.
 *
 * @returns false, with nothing copied, for a table of the wrong size
 */
const takeTable = (
  taps: readonly f32[],
  delays: readonly f32[],
  intoTaps: f32[],
  intoDelays: f32[]
): boolean => {
  if (taps.length !== intoTaps.length || delays.length !== intoDelays.length) {
    return false
  }
  for (let i: i32 = 0; i < toI32(taps.length) && i < toI32(intoTaps.length); i++) {
    const tap: f32 = taps[i]
    // A NaN fails both comparisons.
    const real = tap >= -LOUDEST_TAP && tap <= LOUDEST_TAP
    intoTaps[i] = real && i % TAPS >= TAPS - SHAPE ? tap : 0.0
  }
  for (let i: i32 = 0; i < toI32(delays.length) && i < toI32(intoDelays.length); i++) {
    const delay: f32 = delays[i]
    intoDelays[i] = delay > 0.0 ? Math.min(delay, LATEST) : 0.0
  }
  return true
}

/**
 * The ears' answer to every direction: a table of filters and delays, made or
 * given once and shared by every `Ear`.
 *
 * It holds the right ear only. The left ear is the right one of a mirrored
 * world, so the two sides match to the last bit.
 */
export class Ears {
  private readonly taps: f32[]
  private readonly delays: f32[]

  /**
   * Whether these are the ears of the table that was given. It is false for the
   * ears worked out here, which is also what a table of the wrong size gets.
   */
  readonly given: boolean

  /**
   * Work the table out, or take one that was measured. This is set-up work:
   * make one, and keep it.
   *
   *     const ears = new Ears(measuredTaps(), measuredDelays());
   *
   * A given table is copied, so a later change to the arrays is not heard.
   *
   * @param taps a filter for each of the 216 directions, 24 taps each and in
   *   the order `nish/sound/ears-measured` says. The first four of each are
   *   taken as zero, and so is one that is not a number or is beyond 8. It is
   *   used only with `delays`, and when both are the right size: 5,184 and 216.
   *   Otherwise the table is worked out, and `given` says so
   * @param delays how late a sound from each direction is, in samples. One
   *   that is not a number is 0, and the rest are held to 0 to 31.5
   */
  constructor(taps: readonly f32[] | null = null, delays: readonly f32[] | null = null) {
    const ownTaps = silence(DIRECTIONS * TAPS)
    const ownDelays = silence(DIRECTIONS)
    let given = false
    if (taps !== null && delays !== null) {
      given = takeTable(taps, delays, ownTaps, ownDelays)
    }
    if (!given) {
      workOut(ownTaps, ownDelays)
    }
    this.taps = ownTaps
    this.delays = ownDelays
    this.given = given
  }

  /**
   * The filter and the delay of the right ear for one direction, blended from
   * the four nearest in the table. No angle is worked out, so there is no call
   * to a trigonometric function.
   *
   * @param x how far right the sound is; only the direction of the three
   *   matters, not the distance
   * @param y how far up
   * @param z how far behind; ahead is below 0, as in `nish/gfx/mat4`. All
   *   zero, or a value that is not a finite number, is straight ahead
   * @param into the block that gets the filter, last tap first: its first 24
   *   samples are overwritten. One with fewer is left alone, and the answer
   *   is then 0
   * @returns the delay in samples, from 0 to 31.5 but for the rounding of an
   *   `f32`. In the tables here it is shortest for a sound off to that
   *   ear's side and longest for one off to the other
   */
  look(x: f64, y: f64, z: f64, into: f32[]): f32 {
    const wide = Math.abs(x) + Math.abs(z)
    const flat = Math.sqrt(x * x + z * z)
    const all = Math.abs(y) + flat
    // The comparison fails for a NaN and for an infinity, whose shares are NaN.
    const real = all > 0.0 && all < 1.0e150
    const e: f64 = real ? y / all : 0.0
    const f: f64 = real && wide > 0.0 ? -z / wide : 1.0
    const turn: f64 = (real && x < 0.0 ? 3.0 + f : 1.0 - f) * 6.0
    const height: f64 = (e + 1.0) * 4.0
    const ring: i32 = Math.min(toI32(height), LAST_RING)
    const spoke: i32 = Math.min(toI32(turn), LAST_SPOKE)
    // No ring or spoke is out of the table. The tests are what proves the arithmetic below.
    if (ring < 0 || ring > LAST_RING || spoke < 0 || spoke > LAST_SPOKE || toI32(into.length) < TAPS) {
      return 0.0
    }
    const beside: i32 = spoke < LAST_SPOKE ? spoke + 1 : 0
    const up: f32 = toF32(height - toF64(ring))
    const round: f32 = toF32(turn - toF64(spoke))
    const wa: f32 = (toF32(1.0) - up) * (toF32(1.0) - round)
    const wb: f32 = (toF32(1.0) - up) * round
    const wc: f32 = up * (toF32(1.0) - round)
    const wd: f32 = up * round
    const a: i32 = ring * SPOKES + spoke
    const b: i32 = ring * SPOKES + beside
    const c: i32 = a + SPOKES
    const d: i32 = b + SPOKES
    const { taps, delays } = this
    const count: i32 = toI32(delays.length)
    if (a >= count || b >= count || c >= count || d >= count) {
      return 0.0
    }
    const va = splatF32x4(wa)
    const vb = splatF32x4(wb)
    const vc = splatF32x4(wc)
    const vd = splatF32x4(wd)
    for (let i: i32 = 0; i < TAPS && i <= toI32(into.length) - 4; i += 4) {
      const pa: i32 = a * TAPS + i
      const pb: i32 = b * TAPS + i
      const pc: i32 = c * TAPS + i
      const pd: i32 = d * TAPS + i
      if (pa < 0 || pa > toI32(taps.length) - 4 || pb < 0 || pb > toI32(taps.length) - 4) {
        return 0.0
      }
      if (pc < 0 || pc > toI32(taps.length) - 4 || pd < 0 || pd > toI32(taps.length) - 4) {
        return 0.0
      }
      const near = add(mul(va, loadF32x4(taps, pa)), mul(vb, loadF32x4(taps, pb)))
      store(add(near, add(mul(vc, loadF32x4(taps, pc)), mul(vd, loadF32x4(taps, pd)))), into, i)
    }
    return wa * delays[a] + wb * delays[b] + wc * delays[c] + wd * delays[d]
  }
}

/**
 * `from` slid later by `by` samples, into `to`. The part of a sample is the
 * cubic through four taps (Lagrange's formula), which needs one from before,
 * so everything is a sample later than asked.
 */
const slide = (from: f32[], by: f32, to: f32[]): void => {
  const whole: i32 = toI32(by)
  if (whole < 0 || whole > ROOM) {
    return
  }
  const t: f32 = by - toF32(whole)
  const up: f32 = t + 1.0
  const back: f32 = t - 1.0
  const far: f32 = t - 2.0
  const sixth: f32 = toF32(1.0 / 6.0)
  // A tap `m` earlier in time is `m` later in the row, which runs backwards.
  const w0 = splatF32x4(-(t * back * far) * sixth)
  const w1 = splatF32x4(up * back * far * 0.5)
  const w2 = splatF32x4(-(up * t * far) * 0.5)
  const w3 = splatF32x4(up * t * back * sixth)
  for (let i: i32 = 0; i < TAPS && i <= toI32(to.length) - 4; i += 4) {
    const at: i32 = i + whole
    if (at < 0 || at > toI32(from.length) - 7) {
      return
    }
    const early = add(mul(w0, loadF32x4(from, at)), mul(w1, loadF32x4(from, at + 1)))
    store(add(early, add(mul(w2, loadF32x4(from, at + 2)), mul(w3, loadF32x4(from, at + 3)))), to, i)
  }
}

/**
 * One sound on its way into one ear: the direction it comes from, and the one
 * it came from a block ago. `aim` it, then `add` a block.
 */
export class Ear {
  private taps: f32[]
  private nextTaps: f32[]
  private from: f32[]
  private to: f32[]
  private x: f64 = 0.0
  private y: f64 = 0.0
  private z: f64 = 0.0
  /** The delay of the direction last aimed at, which `delay` may be short of. */
  private goal: f32 = 0.0
  private delay: f32 = 0.0
  private nextDelay: f32 = 0.0
  private placed: boolean = false
  private moving: boolean = false
  /** The whole samples left out of `to`, which is the filter for `taps` and `delay`, or -1 when it is not. */
  private lag: i32 = -1

  /** An ear that has not been aimed. Until it is, it hears nothing. */
  constructor() {
    this.taps = silence(ROOM)
    this.nextTaps = silence(ROOM)
    this.from = silence(TAPS)
    this.to = silence(TAPS)
  }

  /**
   * Forget where the sound was, so the next `aim` puts it there at once. Call
   * it when the ear starts on another sound.
   */
  reset(): void {
    this.placed = false
    this.moving = false
  }

  /**
   * Say where the sound is by the end of the next block. It moves there in a
   * straight line across the block, and its delay by one sample at most, so a
   * sound that leaps from one side to the other takes 32 blocks to cross. A
   * direction within a quarter of a degree of the last one it took is taken
   * for the same, which people cannot tell apart and is the cheaper to hear.
   *
   * @param ears the table
   * @param x how far right; for the left ear, how far left
   * @param y how far up
   * @param z how far behind; ahead is below 0. What `Ears.look` says of a
   *   direction that is not one holds here
   */
  aim(ears: Ears, x: f64, y: f64, z: f64): void {
    // A sound that stays put needs no blend, which is the dearer way to hear it.
    if (this.placed && this.delay === this.goal && this.near(x, y, z)) {
      return
    }
    const want: f32 = ears.look(x, y, z, this.nextTaps)
    this.x = x
    this.y = y
    this.z = z
    this.goal = want
    if (this.placed) {
      this.nextDelay = Math.min(Math.max(want, this.delay - 1.0), this.delay + 1.0)
      this.moving = true
      return
    }
    const spent = this.taps
    this.taps = this.nextTaps
    this.nextTaps = spent
    this.delay = want
    this.nextDelay = want
    this.placed = true
    this.moving = false
    this.lag = -1
  }

  /**
   * Whether a direction is too close to the one last aimed at to be heard as
   * another. It is measured from there and not from the last call, so a sound
   * that creeps round is moved on when it has gone far enough.
   */
  private near(x: f64, y: f64, z: f64): boolean {
    const { x: a, y: b, z: c } = this
    const u = b * z - c * y
    const v = c * x - a * z
    const w = a * y - b * x
    const apart = u * u + v * v + w * w
    const together = a * x + b * y + c * z
    return (x === a && y === b && z === c) || (together > 0.0 && apart < HOLD * HOLD * together * together)
  }

  /**
   * Add the next block of the sound, as this ear hears it, to `out`.
   *
   * @param line the sound: at least `EAR_HISTORY` samples that came before the
   *   block, the block, and at least `EAR_SPARE` more of any value. A shorter
   *   one adds nothing or only part of the block
   * @param at where the block starts in `line`
   * @param out the block that is added to. When `frames` is not a multiple of
   *   eight it is written up to the next one, so leave room; the samples past
   *   `frames` hold nothing of use
   * @param frames how many samples the block has: 1 to 65,536, and any other
   *   number adds nothing
   */
  add(line: f32[], at: i32, out: f32[], frames: i32): void {
    if (frames <= 0 || frames > LONGEST || at < 0 || at > LONGEST) {
      return
    }
    // A delay is never below 0, so dropping its fraction rounds it down.
    const lag: i32 = toI32(Math.min(this.delay, this.nextDelay))
    if (lag < 0 || lag > ROOM) {
      return
    }
    const whole: f32 = toF32(lag)
    const first: i32 = at - lag - NEWEST
    if (this.lag !== lag) {
      slide(this.taps, this.delay - whole, this.to)
      this.lag = lag
    }
    if (!this.moving) {
      hear(line, first, this.to, out, frames)
      return
    }
    // Where the last block ended is where this one starts.
    const start = this.to
    this.to = this.from
    this.from = start
    slide(this.nextTaps, this.nextDelay - whole, this.to)
    hearMoving(line, first, start, this.to, out, frames)
    const spent = this.taps
    this.taps = this.nextTaps
    this.nextTaps = spent
    this.delay = this.nextDelay
    this.moving = false
  }
}

/**
 * Add `line`, through the 24 taps of `h`, to `out`. `first` is the sample that
 * the first tap meets.
 *
 * Eight taps are swept over the whole block before the next eight, so each is
 * spread over a vector once a block and stays in a register.
 * `bench/sound-mixer.ts race` runs it beside a plain loop.
 */
const hear = (line: f32[], first: i32, h: f32[], out: f32[], frames: i32): void => {
  if (first < -LONGEST || first > LONGEST || frames > LONGEST) {
    return
  }
  for (let k: i32 = 0; k < TAPS && k <= toI32(h.length) - 8; k += 8) {
    const h0 = splatF32x4(h[k])
    const h1 = splatF32x4(h[k + 1])
    const h2 = splatF32x4(h[k + 2])
    const h3 = splatF32x4(h[k + 3])
    const h4 = splatF32x4(h[k + 4])
    const h5 = splatF32x4(h[k + 5])
    const h6 = splatF32x4(h[k + 6])
    const h7 = splatF32x4(h[k + 7])
    for (let i: i32 = 0; i < frames && i <= toI32(out.length) - 4; i += 4) {
      const at: i32 = first + k + i
      if (at < 0 || at > toI32(line.length) - 11) {
        return
      }
      const a = add(mul(h0, loadF32x4(line, at)), mul(h1, loadF32x4(line, at + 1)))
      const b = add(mul(h2, loadF32x4(line, at + 2)), mul(h3, loadF32x4(line, at + 3)))
      const c = add(mul(h4, loadF32x4(line, at + 4)), mul(h5, loadF32x4(line, at + 5)))
      const d = add(mul(h6, loadF32x4(line, at + 6)), mul(h7, loadF32x4(line, at + 7)))
      store(add(loadF32x4(out, i), add(add(a, b), add(c, d))), out, i)
    }
  }
}

/**
 * `hear`, with taps that go from `from` to `to` in a straight line across the
 * block. They step every eight samples, a sixth of a millisecond.
 *
 * Eight taps are swept at a time, as in `hear`, and all eight step together.
 * They do not all fit in the sixteen registers of a plain x86-64, and it is
 * quicker than four at a time all the same: `out` is read and written half as
 * often.
 */
const hearMoving = (line: f32[], first: i32, from: f32[], to: f32[], out: f32[], frames: i32): void => {
  if (first < -LONGEST || first > LONGEST || frames < 1 || frames > LONGEST) {
    return
  }
  const share = splatF32x4(toF32(1.0) / toF32((frames + 7) >> 3))
  for (let k: i32 = 0; k < TAPS && k <= toI32(from.length) - 8 && k <= toI32(to.length) - 8; k += 8) {
    const old = loadF32x4(from, k)
    const late = loadF32x4(from, k + 4)
    const step = mul(sub(loadF32x4(to, k), old), share)
    const more = mul(sub(loadF32x4(to, k + 4), late), share)
    const d0 = splatF32x4(extract(step, 0))
    const d1 = splatF32x4(extract(step, 1))
    const d2 = splatF32x4(extract(step, 2))
    const d3 = splatF32x4(extract(step, 3))
    const d4 = splatF32x4(extract(more, 0))
    const d5 = splatF32x4(extract(more, 1))
    const d6 = splatF32x4(extract(more, 2))
    const d7 = splatF32x4(extract(more, 3))
    let h0 = splatF32x4(extract(old, 0))
    let h1 = splatF32x4(extract(old, 1))
    let h2 = splatF32x4(extract(old, 2))
    let h3 = splatF32x4(extract(old, 3))
    let h4 = splatF32x4(extract(late, 0))
    let h5 = splatF32x4(extract(late, 1))
    let h6 = splatF32x4(extract(late, 2))
    let h7 = splatF32x4(extract(late, 3))
    for (let i: i32 = 0; i < frames && i <= toI32(out.length) - 8; i += 8) {
      const at: i32 = first + k + i
      if (at < 0 || at > toI32(line.length) - 15) {
        return
      }
      h0 = add(h0, d0)
      h1 = add(h1, d1)
      h2 = add(h2, d2)
      h3 = add(h3, d3)
      h4 = add(h4, d4)
      h5 = add(h5, d5)
      h6 = add(h6, d6)
      h7 = add(h7, d7)
      const a0 = add(mul(h0, loadF32x4(line, at)), mul(h1, loadF32x4(line, at + 1)))
      const b0 = add(mul(h2, loadF32x4(line, at + 2)), mul(h3, loadF32x4(line, at + 3)))
      const c0 = add(mul(h4, loadF32x4(line, at + 4)), mul(h5, loadF32x4(line, at + 5)))
      const e0 = add(mul(h6, loadF32x4(line, at + 6)), mul(h7, loadF32x4(line, at + 7)))
      store(add(loadF32x4(out, i), add(add(a0, b0), add(c0, e0))), out, i)
      const a4 = add(mul(h0, loadF32x4(line, at + 4)), mul(h1, loadF32x4(line, at + 5)))
      const b4 = add(mul(h2, loadF32x4(line, at + 6)), mul(h3, loadF32x4(line, at + 7)))
      const c4 = add(mul(h4, loadF32x4(line, at + 8)), mul(h5, loadF32x4(line, at + 9)))
      const e4 = add(mul(h6, loadF32x4(line, at + 10)), mul(h7, loadF32x4(line, at + 11)))
      store(add(loadF32x4(out, i + 4), add(add(a4, b4), add(c4, e4))), out, i + 4)
    }
  }
}
