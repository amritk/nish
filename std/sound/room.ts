/**
 * `nish/sound/room` — what the surroundings do to a sound: the echoes of the
 * nearest surfaces, and the tail the room leaves behind it.
 *
 * `nish/sound/mixer` uses both parts, and a game needs only that: it says
 * `world.setRoom(Room.Hall)` and `world.setWall(…)`. Reach for this module to
 * put a tail on sound that does not come from a mixer:
 *
 *     import { Reverb, Room } from "nish/sound/room";
 *
 *     export const main = (): i32 => {
 *       const reverb = new Reverb();
 *       const send = new Array<f32>(128);                    // what the room hears
 *       const left = new Array<f32>(128);
 *       const right = new Array<f32>(128);
 *       reverb.change(Room.Hall, 0.0);
 *       reverb.add(send, left, right, 128);                  // the tail, added to both
 *       reverb.change(Room.Street, 0.5);                     // over half a second
 *       return 0;
 *     };
 *
 * `Reverb` is a feedback delay network of eight lines. What comes out of the
 * lines is mixed by a matrix that keeps its energy, dulled and turned down a
 * little, and put back in. The turning down is all that a line does to the
 * level, and it is always down, so a tail can only die away. `Echoes` keeps the
 * last third of a second of up to eight voices, and reads each back once for
 * every surface, as late as the way by that surface is longer. Those are not
 * always the eight loudest: see `Echoes.sit`.
 *
 * The ideas are published, and the code is our own:
 *
 * - All-pass filters that thicken a reverb without colouring it are from
 *   M. R. Schroeder, "Natural Sounding Artificial Reverberation" (Journal of
 *   the Audio Engineering Society, 1962).
 * - Setting the gain and the filter of each line from its length, so that all
 *   of them die away together in a time that is asked for, is from J.-M. Jot
 *   and A. Chaigne, "Digital Delay Networks for Designing Artificial
 *   Reverberators" (AES Convention 90, 1991).
 * - An echo as a second source behind the surface, as in a mirror, is from
 *   J. B. Allen and D. A. Berkley, "Image Method for Efficiently Simulating
 *   Small-Room Acoustics" (Journal of the Acoustical Society of America, 1979).
 *
 * The times, sizes and levels of the presets are chosen by us, to tell the
 * places apart. They are not measurements of any place.
 *
 * Samples are `f32`, 48,000 a second. Making a `Reverb` or an `Echoes`
 * allocates, and nothing else does: the suite's "nish/sound/mixer: only set-up
 * allocates" pins it on the emitted IR of this module too. A sample that is not
 * a number, or is beyond a million, is silence. Every index is guarded by a
 * length test, so a `--deny-panics` program can call all of it.
 *
 * Pure: no capability, no I/O and no clock.
 */
import { abs, add, extract, f32x4, gt, loadF32x4, max, mul, select, splatF32x4, store, sub } from "nish:simd"

/** The places a sound can be heard in. */
export enum Room {
  /** No echo and no tail: what a mixer starts with. */
  None,
  /** A field: a faint echo off the ground, and little else. */
  OpenGround,
  /** Between buildings. */
  Street,
  /** A furnished room. */
  SmallRoom,
  /** A large hall with hard walls. */
  Hall,
  /** A long tunnel of concrete. */
  Tunnel,
  /** A shipping container: short, bright and ringing. */
  Container,
}

/** The samples a second the presets are worked out for. */
const RATE: f64 = 48000.0

/** The most samples worked on at a time. */
const BLOCK: i32 = 128

/**
 * What a ring has past its end: a copy of its start, so that a block can be
 * read from any place in it, and written, without going round in the middle.
 */
const GUARD: i32 = 144

/** The lines of the reverb. */
const LINES: i32 = 8

/** The samples between the blocks of two lines, in the block they are mixed in. */
const APART: i32 = 136

/** The seconds a tail takes to fall by 60 dB, at 1 kHz, for each `Room`. */
const SECONDS: readonly f64[] = [0.0, 0.8, 1.4, 0.4, 2.4, 3.2, 1.0]

/** The same at 8 kHz, where air, cloth and plaster take more. */
const BRIGHT_SECONDS: readonly f64[] = [0.0, 0.4, 0.7, 0.25, 1.0, 1.1, 0.8]

/** The shortest line, in milliseconds: the time to the nearest far wall and back. */
const SHORTEST: readonly f64[] = [0.0, 31.0, 23.0, 5.0, 29.0, 17.0, 3.5]

/** How loud the tail is, against the sound that is sent. */
const LEVEL: readonly f64[] = [0.0, 0.15, 0.5, 0.7, 1.0, 1.3, 1.1]

/** The part of a sound that a surface gives back. */
const SURFACE: readonly f64[] = [0.0, 0.4, 0.6, 0.45, 0.55, 0.75, 0.85]

/** The length of each line, against the shortest: no two have a beat in common. */
const SPREAD: readonly f64[] = [1.0, 1.127, 1.283, 1.447, 1.619, 1.831, 2.053, 2.311]

/** The all-pass filters: longer than a block, so that a block reads only what is written. */
const THICKEN: readonly i32[] = [149, 211, 307]

/** How much of itself an all-pass filter hears. */
const THICKNESS: f32 = 0.6

/** The samples of a line of the reverb: the longest is 71.6 ms. */
const LINE_RING: i32 = 4096

/** The samples that the end of a line is faded over when a room is left. */
const FADE: i32 = 64

/** The samples of an all-pass filter. */
const THICKEN_RING: i32 = 1024

/** cos(2π·1000/48000): the first of the two pitches where a line's filter is set. */
const COS_MIDDLE: f64 = 0.9914448613738104

/** cos(2π·8000/48000): the second. */
const COS_BRIGHT: f64 = 0.5

/** ln(1/1000), the fall of 60 dB, for each sample at one second. */
const FALL: f64 = -6.907755278982137 / 48000.0

/** The most a line gives back of any pitch. */
const MOST_BACK: f64 = 0.9999

/** The peak a tail has died away under: 140 dB below full scale. */
const NOTHING: f32 = 0.0000001

/** The largest sample that is taken for a sample. */
const SAMPLE_LIMIT: f32 = 1000000.0

/** The surfaces that can echo: the ground, and five that the game names. */
const SURFACES: i32 = 6

/** How many walls `Echoes.setWall` takes. */
export const ROOM_WALLS: i32 = 5

/** How many voices echo at a time, at most. `Echoes.sit` says which. */
export const ECHO_VOICES: i32 = 8

/** The places in `Echoes`: two more than echo at a time, for voices that are giving way. */
export const ECHO_SEATS: i32 = 10

/** The samples an `Echoes` keeps of a voice, and the latest echo it gives: a third of a second. */
const ECHO_RING: i32 = 16384
const LATEST: f64 = 16000.0

/** The frames a sound takes for a metre, at 343 m/s, as in `nish/sound/mixer`. */
const TRAVEL: f64 = 139.94169096209913

/**
 * The most an echo may come nearer or go further in a frame. Past that it is
 * another echo: this one dies away and the other comes in.
 */
const SLIDE: f64 = 0.25

/**
 * The least an echo is late, in samples: the one after the place it is read at
 * has to be there too.
 */
const NEAREST: f64 = 1.0

/** A place in a ring is counted in this many parts of a sample. */
const PARTS: f64 = 65536.0
const PART_BITS: i32 = 16
/** The bits of a place that say how far it is between two samples. */
const PART: i32 = 65535
/** The bits of a place in a ring, which goes round: `ECHO_RING` samples. */
const ROUND: i32 = 1073741823

/** How late the softening of a surface makes an echo, in samples. */
const SOFT_DELAY: f64 = 1.5

/** What a seat for a voice's echoes is doing. */
const FREE: i32 = 0
/** Its voice plays. */
const PLAYING: i32 = 1
/** Its voice has ended, and its last echoes are still on their way. */
const RUNNING_OUT: i32 = 2
/** It is given up to a louder voice, and dies away in this block. */
const LEAVING: i32 = 3

/** Hold `x` between `low` and `high`; `low` when it is not a number. */
const within = (x: f64, low: f64, high: f64): f64 => {
  if (x >= low) {
    return x > high ? high : x
  }
  return low
}

/** Four samples of a line that starts at `from`. */
const ramp = (from: f32, step: f32): f32x4 => f32x4(from, from + step, from + step * 2.0, from + step * 3.0)

/** The largest of four. */
const most = (x: f32x4): f32 =>
  Math.max(Math.max(extract(x, 0), extract(x, 1)), Math.max(extract(x, 2), extract(x, 3)))

/** `frames` samples of silence. */
const silence = (frames: i32): f32[] => {
  if (frames < 0) {
    return []
  }
  const xs = new Array<f32>(frames)
  xs.fill(0.0)
  return xs
}

/** A row of a table of numbers, or 0 for one that is not there. */
const row = (xs: readonly f64[], at: i32): f64 => (at >= 0 && at < toI32(xs.length) ? xs[at] : 0.0)

/** Where a room is in the tables. */
const placeOf = (room: Room): i32 => {
  switch (room) {
    case Room.OpenGround:
      return 1
    case Room.Street:
      return 2
    case Room.SmallRoom:
      return 3
    case Room.Hall:
      return 4
    case Room.Tunnel:
      return 5
    case Room.Container:
      return 6
    default:
      return 0
  }
}

/**
 * The time the tail of a room takes to fall by 60 dB, at 1 kHz.
 *
 * @param room the room
 * @returns seconds, and 0 for `Room.None`
 */
export const roomSeconds = (room: Room): f64 => row(SECONDS, placeOf(room))

/** Make the copy past the end of a ring agree with its start, after a write of `frames` at `at`. */
const seam = (ring: f32[], at: i32, frames: i32): void => {
  const size: i32 = toI32(ring.length) - GUARD
  if (size < GUARD || at < 0 || at >= size || frames < 0 || frames > BLOCK) {
    return
  }
  const end: i32 = at + frames
  for (let i: i32 = size; i < end && i < toI32(ring.length); i++) {
    const to: i32 = i - size
    if (to >= 0 && to < i) {
      ring[to] = ring[i]
    }
  }
  for (let i: i32 = at; i < end && i < GUARD; i++) {
    const to: i32 = i + size
    if (i >= 0 && i < toI32(ring.length) && to < toI32(ring.length)) {
      ring[to] = ring[i]
    }
  }
}

/**
 * How a room sets the eight lines: how long each is, and the three taps of the
 * filter at its end. The outer two are the same.
 */
class Shape {
  readonly delays: i32[] = new Array<i32>(LINES)
  readonly centres: f32[] = silence(LINES)
  readonly sides: f32[] = silence(LINES)
  /** The gain of the send. */
  into: f32 = 0.0
  /** The part of a sound that a surface gives back. */
  surface: f64 = 0.0

  constructor() {
    this.delays.fill(BLOCK + 2)
  }

  /** Take on the shape of `room`. */
  set(room: Room): void {
    const at: i32 = placeOf(room)
    const { delays, centres, sides } = this
    const seconds = row(SECONDS, at)
    const bright = row(BRIGHT_SECONDS, at)
    const shortest = (row(SHORTEST, at) * RATE) / 1000.0
    let kept: f64 = 0.0
    for (let i: i32 = 0; i < LINES; i++) {
      const d = Math.round(within(shortest * row(SPREAD, i), toF64(BLOCK + 2), toF64(LINE_RING - BLOCK - 4)))
      // The gains that make a tail fall by 60 dB in the time asked for, at
      // 1 kHz and at 8 kHz. A room with no time keeps nothing.
      const middle: f64 = seconds > 0.0 ? Math.min(Math.exp((FALL * d) / seconds), MOST_BACK) : 0.0
      const high: f64 = bright > 0.0 ? Math.exp((FALL * d) / bright) : 0.0
      // The filter gives `centre + 2 side cos w`. It stays over 0 for as long
      // as `side` is no more than this, and so is loudest at the bottom.
      const ceiling = middle / (1.0 + COS_MIDDLE)
      const twice = within((middle - high) / (COS_MIDDLE - COS_BRIGHT), 0.0, ceiling)
      const centre = middle - twice * COS_MIDDLE
      const loudest = centre + twice
      const hold: f64 = loudest > MOST_BACK ? MOST_BACK / loudest : 1.0
      if (i < toI32(delays.length) && i < toI32(centres.length) && i < toI32(sides.length)) {
        delays[i] = toI32(d)
        centres[i] = toF32(centre * hold)
        sides[i] = toF32(twice * 0.5 * hold)
      }
      kept += middle * middle
    }
    // What goes round comes out again and again. This makes the whole tail of
    // a click as loud as the preset says, however long it is.
    const mean = kept / toF64(LINES)
    this.into = mean > 0.0 ? toF32(row(LEVEL, at) * Math.sqrt((1.0 - mean) / (mean * toF64(LINES)))) : 0.0
    this.surface = row(SURFACE, at)
  }
}

/**
 * One reverb, for every sound of a game.
 *
 * Give it a block of what the room hears, and it adds the tail to a left and a
 * right block. The two are different mixes of the same lines, which is what
 * makes a tail sound like it is all round.
 */
export class Reverb {
  private readonly rings: f32[][] = []
  /** One for each of `THICKEN`. */
  private readonly thickens: f32[][] = [
    silence(THICKEN_RING + GUARD),
    silence(THICKEN_RING + GUARD),
    silence(THICKEN_RING + GUARD),
  ]
  /** Where the next sample goes, in the rings of the lines. */
  private at: i32 = 0
  private thickenAt: i32 = 0
  /** The room that is left and the one that is come to: the same when there is no change. */
  private shape: Shape = new Shape()
  private coming: Shape = new Shape()
  /** How far a change is, from 0 to 1, and how much further it is in each frame. */
  private share: f64 = 0.0
  private pace: f64 = 0.0
  private changing: boolean = false
  /** The room that was asked for last, and the frames it is to take. */
  private wish: Room = Room.None
  private wishFrames: f64 = 0.0
  private room: Room = Room.None
  /** The frames since anything was put in the lines. */
  private still: i32 = LINE_RING
  private readonly sent: f32[] = silence(BLOCK)
  /** The block of each line, one after the other. */
  private readonly mixed: f32[] = silence(LINES * APART)

  /** A reverb in no room, which adds nothing. */
  constructor() {
    for (let i: i32 = 0; i < LINES; i++) {
      this.rings.push(silence(LINE_RING + GUARD))
    }
  }

  /**
   * Move to another room. What is in the air stays there, and dies away as the
   * new room has it. A change that is asked for during another starts when that
   * one is over, and only the last one asked for does.
   *
   * @param room the room to come to
   * @param seconds how long the change takes, up to 60; anything else than a
   *   number over 0 makes it in one block, which is 128 frames
   */
  change(room: Room, seconds: f64): void {
    this.wish = room
    this.wishFrames = within(seconds, 0.0, 60.0) * RATE
  }

  /**
   * How much of a sound a surface of this room gives back at the end of the
   * next block, during a change too. It starts a change that was asked for, so
   * a sound played right after one has its echoes from its first block.
   *
   * @param frames how long the block is, and 0 for how it is now
   * @returns a gain from 0 to 1, and 0 in no room
   */
  surface(frames: i32): f64 {
    this.begin()
    const from = this.shape.surface
    return this.changing ? from + (this.coming.surface - from) * this.after(frames) : from
  }

  /**
   * Whether the room hears anything. It does not in no room, and a caller can
   * then leave out the work of a send.
   *
   * @returns `true` in a room, and from the moment one is asked for
   */
  open(): boolean {
    return this.changing || this.wish !== Room.None || this.room !== Room.None
  }

  /**
   * Add the tail of a block to a left and a right one.
   *
   * @param send what the room hears: one channel, `frames` rounded up to a
   *   multiple of four. A sample that is not a number, or is beyond a million,
   *   is silence
   * @param left the left channel, `frames` rounded up to a multiple of four
   * @param right the right channel, the same
   * @param frames 1 to 128; any other number does nothing, and so does a block
   *   that is too short
   */
  add(send: readonly f32[], left: f32[], right: f32[], frames: i32): void {
    if (frames < 1 || frames > BLOCK) {
      return
    }
    // The blocks of four that `frames` needs.
    const whole: i32 = (frames + 3) & ~3
    if (toI32(send.length) < whole || toI32(left.length) < whole || toI32(right.length) < whole) {
      return
    }
    this.begin()
    // In no room, with nothing left in the lines, there is nothing to work out.
    if (!this.open() && this.still >= LINE_RING) {
      return
    }
    const next = this.after(frames)
    const heard = this.take(send, frames, next)
    if (heard > NOTHING) {
      this.still = 0
    }
    const { at, thickenAt, still } = this
    if (
      still >= 0 &&
      still < LINE_RING &&
      at >= 0 &&
      at < LINE_RING &&
      thickenAt >= 0 &&
      thickenAt < THICKEN_RING
    ) {
      this.thicken(frames)
      this.read(frames, next)
      this.turn(left, right, frames)
      // By what goes in the lines and not by what is heard: a sound is in them
      // for a while before it is heard, and in the all-pass filters after it.
      this.still = this.write(frames) > NOTHING ? 0 : Math.min(still + frames, LINE_RING)
      this.at = (at + frames) & (LINE_RING - 1)
      this.thickenAt = (thickenAt + frames) & (THICKEN_RING - 1)
    }
    this.share = next
    if (this.changing && next >= 1.0) {
      const old = this.shape
      this.shape = this.coming
      this.coming = old
      this.changing = false
      this.share = 0.0
    }
  }

  /** How far a change is after `frames` more. */
  private after(frames: i32): f64 {
    return this.changing ? Math.min(this.share + this.pace * toF64(frames), 1.0) : this.share
  }

  /** Start the change that was asked for, unless one is under way. */
  private begin(): void {
    if (this.changing || this.wish === this.room) {
      return
    }
    this.room = this.wish
    this.coming.set(this.wish)
    this.changing = true
    this.share = 0.0
    this.pace = 1.0 / Math.max(this.wishFrames, toF64(BLOCK))
    this.forget()
  }

  /**
   * Take out of the lines what has gone round already. A room with longer lines
   * would read it a second time, from when it was louder. The end is faded, so
   * that it is no click.
   */
  private forget(): void {
    const { at, shape } = this
    const { delays } = shape
    if (at < 0 || at >= LINE_RING) {
      return
    }
    for (let k: i32 = 0; k < LINES && k < toI32(this.rings.length) && k < toI32(delays.length); k++) {
      const ring = this.rings[k]
      const delay: i32 = delays[k]
      if (delay < 0 || delay >= LINE_RING) {
        continue
      }
      for (let i: i32 = 0; i < LINE_RING && i < toI32(ring.length); i++) {
        // The next block reads from one before the delay.
        const over: i32 = (i < at ? at - i : at - i + LINE_RING) - delay - 1
        if (over > 0) {
          ring[i] = over < FADE ? ring[i] * (1.0 - toF32(over) / toF32(FADE)) : 0.0
          const copy: i32 = i + LINE_RING
          if (copy < toI32(ring.length)) {
            ring[copy] = ring[i]
          }
        }
      }
    }
  }

  /** Take the send in, at the level of the room, and answer its peak there. */
  private take(send: readonly f32[], frames: i32, next: f64): f32 {
    if (frames < 1 || frames > BLOCK) {
      return 0.0
    }
    const { sent } = this
    const from: f32 = this.shape.into
    const span: f32 = this.changing ? this.coming.into - from : 0.0
    const start: f32 = from + span * toF32(this.share)
    const step: f32 = (span * toF32(next - this.share)) / toF32(frames)
    let gain = ramp(start, step)
    const by = splatF32x4(step * 4.0)
    const limit = splatF32x4(SAMPLE_LIMIT)
    const none = splatF32x4(0.0)
    let peak = none
    for (let i: i32 = 0; i < frames; i += 4) {
      if (i > toI32(send.length) - 4 || i > toI32(sent.length) - 4) {
        return 0.0
      }
      const x = loadF32x4(send, i)
      const y = mul(select(gt(limit, abs(x)), x, none), gain)
      store(y, sent, i)
      peak = max(peak, abs(y))
      gain = add(gain, by)
    }
    return most(peak)
  }

  /** Make one click many, with the pitch of none, so that the tail is smooth from the start. */
  private thicken(frames: i32): void {
    const { sent, thickens, thickenAt: at } = this
    if (at < 0 || at >= THICKEN_RING || frames < 1 || frames > BLOCK) {
      return
    }
    const lates = THICKEN
    const g = splatF32x4(THICKNESS)
    for (let k: i32 = 0; k < toI32(thickens.length) && k < toI32(lates.length); k++) {
      const ring = thickens[k]
      const late: i32 = lates[k]
      if (late < 0 || late > THICKEN_RING) {
        return
      }
      const from: i32 = (at - late) & (THICKEN_RING - 1)
      for (let i: i32 = 0; i < frames; i += 4) {
        const old: i32 = from + i
        const now: i32 = at + i
        if (i > toI32(sent.length) - 4 || old < 0 || old > toI32(ring.length) - 4) {
          return
        }
        if (now < 0 || now > toI32(ring.length) - 4) {
          return
        }
        const d = loadF32x4(ring, old)
        const w = add(loadF32x4(sent, i), mul(g, d))
        store(w, ring, now)
        store(sub(d, mul(g, w)), sent, i)
      }
      seam(ring, at, frames)
    }
  }

  /** The end of every line, dulled and turned down, into `mixed`. */
  private read(frames: i32, next: f64): void {
    const { mixed } = this
    mixed.fill(0.0)
    const share: f32 = toF32(this.share)
    const step: f32 = toF32(next - this.share) / toF32(frames)
    for (let k: i32 = 0; k < LINES && k < toI32(this.rings.length); k++) {
      const ring = this.rings[k]
      if (this.changing) {
        this.tap(ring, this.shape, k, 1.0 - share, -step, frames)
        this.tap(ring, this.coming, k, share, step, frames)
      } else {
        this.tap(ring, this.shape, k, 1.0, 0.0, frames)
      }
    }
  }

  /** Add the end of line `k`, as `shape` has it, to the line's block. */
  private tap(ring: readonly f32[], shape: Shape, k: i32, gain: f32, step: f32, frames: i32): void {
    const { mixed, at: now } = this
    const { delays, centres, sides } = shape
    if (
      k < 0 ||
      k >= LINES ||
      k >= toI32(delays.length) ||
      k >= toI32(centres.length) ||
      k >= toI32(sides.length)
    ) {
      return
    }
    const late: i32 = delays[k]
    if (late < 0 || late > LINE_RING || now < 0 || now >= LINE_RING || frames < 1 || frames > BLOCK) {
      return
    }
    // One sooner, because the filter has a sample on each side.
    const from: i32 = (now - late - 1) & (LINE_RING - 1)
    const centre = splatF32x4(centres[k])
    const side = splatF32x4(sides[k])
    let g = ramp(gain, step)
    const by = splatF32x4(step * 4.0)
    for (let i: i32 = 0; i < frames; i += 4) {
      const at: i32 = from + i
      const to: i32 = k * APART + i
      if (at < 0 || at > toI32(ring.length) - 6 || to > toI32(mixed.length) - 4) {
        return
      }
      const outer = add(loadF32x4(ring, at), loadF32x4(ring, at + 2))
      const y = add(mul(centre, loadF32x4(ring, at + 1)), mul(side, outer))
      store(add(loadF32x4(mixed, to), mul(y, g)), mixed, to)
      g = add(g, by)
    }
  }

  /**
   * Hear every line on both sides, then mix them so that each feeds all: a
   * Hadamard matrix, which keeps the energy.
   */
  private turn(left: f32[], right: f32[], frames: i32): void {
    if (frames < 1 || frames > BLOCK) {
      return
    }
    const { mixed } = this
    // 1 over the root of 8, which is what keeps the energy.
    const even = splatF32x4(0.35355339)
    for (let i: i32 = 0; i < frames; i += 4) {
      const at1: i32 = i + APART
      const at2: i32 = i + 2 * APART
      const at3: i32 = i + 3 * APART
      const at4: i32 = i + 4 * APART
      const at5: i32 = i + 5 * APART
      const at6: i32 = i + 6 * APART
      const at7: i32 = i + 7 * APART
      if (
        i > toI32(mixed.length) - 4 ||
        at1 > toI32(mixed.length) - 4 ||
        at2 > toI32(mixed.length) - 4 ||
        at3 > toI32(mixed.length) - 4
      ) {
        return
      }
      if (
        at4 > toI32(mixed.length) - 4 ||
        at5 > toI32(mixed.length) - 4 ||
        at6 > toI32(mixed.length) - 4 ||
        at7 > toI32(mixed.length) - 4
      ) {
        return
      }
      if (i > toI32(left.length) - 4 || i > toI32(right.length) - 4) {
        return
      }
      const a = loadF32x4(mixed, i)
      const b = loadF32x4(mixed, at1)
      const c = loadF32x4(mixed, at2)
      const d = loadF32x4(mixed, at3)
      const e = loadF32x4(mixed, at4)
      const f = loadF32x4(mixed, at5)
      const g = loadF32x4(mixed, at6)
      const h = loadF32x4(mixed, at7)
      // Each side hears every line, half of them the other way round than the
      // other side does, so that the two have nothing in common.
      const both = sub(sub(add(a, c), g), h)
      const apart = sub(add(b, e), add(d, f))
      const l = add(both, apart)
      const r = sub(both, apart)
      store(add(loadF32x4(left, i), l), left, i)
      store(add(loadF32x4(right, i), r), right, i)
      const a1 = add(a, e)
      const b1 = add(b, f)
      const c1 = add(c, g)
      const d1 = add(d, h)
      const e1 = sub(a, e)
      const f1 = sub(b, f)
      const g1 = sub(c, g)
      const h1 = sub(d, h)
      const a2 = add(a1, c1)
      const b2 = add(b1, d1)
      const c2 = sub(a1, c1)
      const d2 = sub(b1, d1)
      const e2 = add(e1, g1)
      const f2 = add(f1, h1)
      const g2 = sub(e1, g1)
      const h2 = sub(f1, h1)
      store(mul(add(a2, b2), even), mixed, i)
      store(mul(sub(a2, b2), even), mixed, at1)
      store(mul(add(c2, d2), even), mixed, at2)
      store(mul(sub(c2, d2), even), mixed, at3)
      store(mul(add(e2, f2), even), mixed, at4)
      store(mul(sub(e2, f2), even), mixed, at5)
      store(mul(add(g2, h2), even), mixed, at6)
      store(mul(sub(g2, h2), even), mixed, at7)
    }
  }

  /** Put what the matrix gave back in the lines, with what the room heard, and answer the peak of it. */
  private write(frames: i32): f32 {
    const { at, mixed, sent } = this
    if (at < 0 || at >= LINE_RING || frames < 1 || frames > BLOCK) {
      return 0.0
    }
    let peak = splatF32x4(0.0)
    for (let k: i32 = 0; k < LINES && k < toI32(this.rings.length); k++) {
      const ring = this.rings[k]
      for (let i: i32 = 0; i < frames; i += 4) {
        const to: i32 = at + i
        const from: i32 = k * APART + i
        if (
          to < 0 ||
          to > toI32(ring.length) - 4 ||
          from > toI32(mixed.length) - 4 ||
          i > toI32(sent.length) - 4
        ) {
          return 0.0
        }
        const x = add(loadF32x4(mixed, from), loadF32x4(sent, i))
        peak = max(peak, abs(x))
        store(x, ring, to)
      }
      seam(ring, at, frames)
    }
    return most(peak)
  }
}

/** A surface, as the way it faces and how far that way it is from the origin. */
class Plane {
  x: f64 = 0.0
  y: f64 = 0.0
  z: f64 = 0.0
  d: f64 = 0.0
  used: boolean = false
}

/** One echo of one voice: how late it is and how loud on each side, at the end of the last block. */
class Echo {
  delay: f64 = 0.0
  left: f32 = 0.0
  right: f32 = 0.0
  /** Where it is going to be. */
  delayTo: f64 = 0.0
  leftTo: f32 = 0.0
  rightTo: f32 = 0.0
}

/** What an `Echoes` keeps for one voice. */
class Seat {
  readonly ring: f32[] = silence(ECHO_RING + GUARD)
  readonly echoes: Echo[] = []
  state: i32 = FREE
  voice: i32 = -1
  age: i32 = 0
  loud: f64 = 0.0
  /** The number the caller gave it for where it is to be heard. */
  bus: i32 = -1
  /** The samples of its voice that are in the ring, up to `LATEST`. */
  filled: i32 = 0
  /** The frames until its last echo is over. */
  rest: i32 = 0
  /** Whether it has not played yet, and whether its voice was under way when it came. */
  fresh: boolean = true
  late: boolean = false
  /** Whether its voice gave it this block. */
  fed: boolean = false

  constructor() {
    for (let i: i32 = 0; i < SURFACES; i++) {
      this.echoes.push(new Echo())
    }
  }
}

/**
 * The first echoes of up to eight voices, off the ground and up to five walls.
 *
 * `nish/sound/mixer` drives one, and a game talks to that. A block goes so:
 * `hear` says where the listener is, `keep` and `sit` settle which voices have
 * a seat, `aim` and `feed` give each of those its place and its samples, `add`
 * is called for every seat, and `turn` ends the block. A voice that is not kept
 * has ended, and its seat gives its last echoes before it is free.
 */
export class Echoes {
  private readonly planes: Plane[] = []
  private readonly seats: Seat[] = []
  /** Where the next sample goes in every ring. */
  private at: i32 = 0
  /** What a surface gives back, against what it gave back a block ago. */
  private fade: f32 = 0.0
  private x: f64 = 0.0
  private y: f64 = 0.0
  private z: f64 = 0.0
  private rx: f64 = 1.0
  private ry: f64 = 0.0
  private rz: f64 = 0.0
  /** What a surface gives back. */
  private surface: f64 = 0.0

  /** The ground at a height of 0, and no walls. */
  constructor() {
    for (let i: i32 = 0; i < SURFACES; i++) {
      this.planes.push(new Plane())
    }
    for (let i: i32 = 0; i < ECHO_SEATS; i++) {
      this.seats.push(new Seat())
    }
    this.setGround(0.0)
  }

  /**
   * Say how high the ground is.
   *
   * @param height metres up; one that is not a number, or is beyond a million
   *   metres, is ignored
   */
  setGround(height: f64): void {
    if (toI32(this.planes.length) > 0 && Math.abs(height) <= 1000000.0) {
      const p = this.planes[0]
      p.x = 0.0
      p.y = 1.0
      p.z = 0.0
      p.d = height
      p.used = true
    }
  }

  /**
   * Name a wall: a flat surface with no edges, through a place.
   *
   * @param wall which of the five it is, from 0 to 4
   * @param x a place on it, in metres
   * @param y the height of that place
   * @param z the depth of that place
   * @param nx the way it faces, of any length; either side will do
   * @param ny its part up
   * @param nz its part back
   * @returns `false`, with nothing changed, for a sixth wall, a place beyond a
   *   million metres, a direction with no length, or anything not a number
   */
  setWall(wall: i32, x: f64, y: f64, z: f64, nx: f64, ny: f64, nz: f64): boolean {
    const size = Math.sqrt(nx * nx + ny * ny + nz * nz)
    if (wall < 0 || wall >= ROOM_WALLS || !(size > 0.000001 && size < 1000000000.0)) {
      return false
    }
    if (!(Math.abs(x) <= 1000000.0 && Math.abs(y) <= 1000000.0 && Math.abs(z) <= 1000000.0)) {
      return false
    }
    const at: i32 = wall + 1
    if (at >= toI32(this.planes.length)) {
      return false
    }
    const p = this.planes[at]
    p.x = nx / size
    p.y = ny / size
    p.z = nz / size
    p.d = p.x * x + p.y * y + p.z * z
    p.used = true
    return true
  }

  /**
   * Take a wall away.
   *
   * @param wall which of the five; any other is ignored
   */
  clearWall(wall: i32): void {
    if (wall >= 0 && wall < ROOM_WALLS && wall + 1 < toI32(this.planes.length)) {
      this.planes[wall + 1].used = false
    }
  }

  /**
   * Start a block, and say where the listener is.
   *
   * @param x metres right
   * @param y metres up
   * @param z metres back
   * @param rx the way of the listener's right ear, of length one
   * @param ry its part up
   * @param rz its part back
   * @param surface the part of a sound that a surface gives back. With 0 the
   *   echoes that are on their way fade out as well
   */
  hear(x: f64, y: f64, z: f64, rx: f64, ry: f64, rz: f64, surface: f64): void {
    this.fade = this.surface > 0.0 ? toF32(surface / this.surface) : 0.0
    this.surface = surface
    this.x = x
    this.y = y
    this.z = z
    this.rx = rx
    this.ry = ry
    this.rz = rz
    for (const s of this.seats) {
      if (s.state === PLAYING) {
        s.state = RUNNING_OUT
      }
    }
  }

  /**
   * Whether any seat is taken.
   *
   * @returns `false` when there is nothing to add
   */
  busy(): boolean {
    let taken: boolean = false
    for (const s of this.seats) {
      taken = taken || s.state !== FREE
    }
    return taken
  }

  /**
   * Say that a voice still plays in this block.
   *
   * @param seat the seat it had
   * @param voice the number of the voice
   * @param age which of the voices that have had that number it is
   * @param loud how loud it is now
   * @param bus the number that `bus` gives back from here on, 0 or more
   * @returns whether the seat is still its own
   */
  keep(seat: i32, voice: i32, age: i32, loud: f64, bus: i32): boolean {
    if (seat < 0 || seat >= toI32(this.seats.length)) {
      return false
    }
    const s = this.seats[seat]
    if (s.voice !== voice || s.age !== age || s.state !== RUNNING_OUT) {
      return false
    }
    s.state = PLAYING
    s.loud = loud
    s.bus = bus
    return true
  }

  /**
   * Give a voice a seat, if it is loud enough for one. Eight voices have one at
   * a time, and at most two are made to give theirs up in a block. A voice that
   * starts takes the seat of one as loud as itself that has played for longer.
   * One that is under way has to be a quarter louder, so that two do not take a
   * seat from each other in turn, and leaves the last echoes of a voice that has
   * ended alone.
   *
   * @param voice the number of the voice
   * @param age which of the voices that have had that number it is
   * @param loud how loud it is now
   * @param late whether it is under way, so that it comes in across the block
   * @param bus a number that `bus` gives back, 0 or more
   * @returns its seat, or -1
   */
  sit(voice: i32, age: i32, loud: f64, late: boolean, bus: i32): i32 {
    let free: i32 = -1
    let taken: i32 = 0
    let last: i32 = -1
    let least: f64 = 0.0
    let longest: i32 = 0
    for (let i: i32 = 0; i < toI32(this.seats.length) && i < ECHO_SEATS; i++) {
      const s = this.seats[i]
      if (s.state === FREE) {
        free = i
      } else if (s.state !== LEAVING) {
        if (taken < ECHO_SEATS) {
          taken += 1
        }
        const over = s.state === RUNNING_OUT
        // The voice that a short sound took its seat from is still there when
        // that ends, and would have the seat back before the echo is heard.
        if (over && late) {
          continue
        }
        const claim = s.loud * (over ? 0.5 : 1.0) * (late ? 1.25 : 1.0)
        if (last < 0 || claim < least || (claim === least && s.filled > longest)) {
          least = claim
          longest = s.filled
          last = i
        }
      }
    }
    if (free < 0 || free >= toI32(this.seats.length)) {
      return -1
    }
    if (taken >= ECHO_VOICES) {
      if (last < 0 || last >= toI32(this.seats.length) || !(late ? least < loud : least <= loud)) {
        return -1
      }
      this.seats[last].state = LEAVING
    }
    const s = this.seats[free]
    s.state = PLAYING
    s.voice = voice
    s.age = age
    s.loud = loud
    s.bus = bus
    s.filled = 0
    s.rest = 0
    s.fresh = true
    s.late = late
    // The first samples of an echo are read together with a few from before
    // them, which are another voice's.
    const { ring } = s
    const now: i32 = this.at & (ECHO_RING - 1)
    for (let i: i32 = 1; i <= 8; i++) {
      const at: i32 = (now - i) & (ECHO_RING - 1)
      if (at >= 0 && at < toI32(ring.length)) {
        ring[at] = 0.0
      }
      const copy: i32 = at + ECHO_RING
      if (copy >= 0 && copy < toI32(ring.length)) {
        ring[copy] = 0.0
      }
    }
    return free
  }

  /**
   * Where a seat is to be heard.
   *
   * @param seat a number from 0, up to `ECHO_SEATS`
   * @returns what `sit` or `keep` was last given for it, or -1 when it has
   *   nothing to add
   */
  bus(seat: i32): i32 {
    if (seat < 0 || seat >= toI32(this.seats.length) || this.seats[seat].state === FREE) {
      return -1
    }
    return this.seats[seat].bus
  }

  /**
   * Set the echoes of a voice from where it is.
   *
   * @param seat its seat
   * @param x metres right
   * @param y metres up
   * @param z metres back
   */
  aim(seat: i32, x: f64, y: f64, z: f64): void {
    if (seat < 0 || seat >= toI32(this.seats.length)) {
      return
    }
    const s = this.seats[seat]
    const dx = x - this.x
    const dy = y - this.y
    const dz = z - this.z
    const far = Math.sqrt(dx * dx + dy * dy + dz * dz)
    let longest: f64 = 0.0
    for (let i: i32 = 0; i < toI32(s.echoes.length) && i < toI32(this.planes.length); i++) {
      const p = this.planes[i]
      const e = s.echoes[i]
      e.leftTo = 0.0
      e.rightTo = 0.0
      if (p.used) {
        const off = p.x * x + p.y * y + p.z * z - p.d
        const mine = p.x * this.x + p.y * this.y + p.z * this.z - p.d
        // The voice as a mirror has it: as far behind the surface as it is before it.
        const mx = dx - 2.0 * off * p.x
        const my = dy - 2.0 * off * p.y
        const mz = dz - 2.0 * off * p.z
        const path = Math.sqrt(mx * mx + my * my + mz * mz)
        const extra = Math.max((path - far) * TRAVEL, 0.0)
        // A surface between the two, or that one of them is in, gives nothing back.
        if (off * mine > 0.0 && extra <= LATEST) {
          e.delayTo = extra
          const gain = (this.surface * Math.max(far, 1.0)) / Math.max(path, 1.0)
          const pan = (mx * this.rx + my * this.ry + mz * this.rz) / Math.max(path, 1.0)
          e.leftTo = toF32(gain * Math.sqrt(Math.max(1.0 - pan, 0.0) * 0.5))
          e.rightTo = toF32(gain * Math.sqrt(Math.max(1.0 + pan, 0.0) * 0.5))
        }
      }
      longest = Math.max(longest, Math.max(e.delay, e.delayTo))
    }
    s.rest = toI32(within(longest, 0.0, LATEST) + 2.0 * toF64(BLOCK))
  }

  /**
   * Keep a block of a voice, a little softer at the top, as a surface gives it
   * back.
   *
   * @param seat its seat
   * @param line the voice as it is heard, with its distance and its volume
   * @param first where the block starts: three samples before it are read
   * @param frames 1 to 128
   */
  feed(seat: i32, line: readonly f32[], first: i32, frames: i32): void {
    if (seat < 0 || seat >= toI32(this.seats.length) || frames < 1 || frames > BLOCK) {
      return
    }
    if (first < 3 || first > ECHO_RING) {
      return
    }
    const s = this.seats[seat]
    const { ring } = s
    const at: i32 = this.at & (ECHO_RING - 1)
    s.fed = true
    const step: f32 = s.late ? toF32(1.0) / toF32(frames) : 0.0
    let g = s.late ? ramp(0.0, step) : splatF32x4(1.0)
    const by = splatF32x4(step * 4.0)
    const one = splatF32x4(0.125)
    const three = splatF32x4(0.375)
    const limit = splatF32x4(SAMPLE_LIMIT)
    const none = splatF32x4(0.0)
    for (let i: i32 = 0; i < frames; i += 4) {
      const from: i32 = first + i
      const to: i32 = at + i
      const from1: i32 = from - 1
      const from2: i32 = from - 2
      const from3: i32 = from - 3
      if (from3 < 0 || from3 > toI32(line.length) - 4 || from2 < 0 || from2 > toI32(line.length) - 4) {
        return
      }
      if (from1 < 0 || from1 > toI32(line.length) - 4) {
        return
      }
      if (from > toI32(line.length) - 4 || to < 0 || to > toI32(ring.length) - 4) {
        return
      }
      const outer = add(loadF32x4(line, from), loadF32x4(line, from3))
      const inner = add(loadF32x4(line, from1), loadF32x4(line, from2))
      const y = add(mul(one, outer), mul(three, inner))
      store(mul(select(gt(limit, abs(y)), y, none), g), ring, to)
      g = add(g, by)
    }
    s.late = false
    seam(ring, at, frames)
  }

  /**
   * Add the echoes of a seat to a left and a right block.
   *
   * @param seat the seat
   * @param left the left channel, 128 samples
   * @param right the right channel, 128 samples
   * @param frames 1 to 128
   */
  add(seat: i32, left: f32[], right: f32[], frames: i32): void {
    if (seat < 0 || seat >= toI32(this.seats.length) || frames < 1 || frames > BLOCK) {
      return
    }
    const s = this.seats[seat]
    if (s.state === FREE) {
      return
    }
    if (!s.fed) {
      this.rest(s, frames)
    }
    for (const e of s.echoes) {
      if (s.state === RUNNING_OUT) {
        e.leftTo *= this.fade
        e.rightTo *= this.fade
      }
      let to = e.delayTo
      let l = s.state === LEAVING ? toF32(0.0) : e.leftTo
      let r = s.state === LEAVING ? toF32(0.0) : e.rightTo
      if (s.fresh) {
        e.left = l
        e.right = r
      }
      if (s.fresh || (e.left === 0.0 && e.right === 0.0)) {
        // Nobody hears it yet, so it can be put anywhere.
        e.delay = to
      } else if (Math.abs(to - e.delay) > SLIDE * toF64(frames)) {
        to = e.delay
        l = 0.0
        r = 0.0
      }
      if (e.left !== 0.0 || e.right !== 0.0 || l !== 0.0 || r !== 0.0) {
        this.echo(s, e, to, l, r, left, right, frames)
      }
      e.delay = to
      e.left = l
      e.right = r
    }
    s.fresh = false
  }

  /**
   * End a block.
   *
   * @param frames 1 to 128, as it was for the seats
   */
  turn(frames: i32): void {
    if (frames < 1 || frames > BLOCK) {
      return
    }
    for (const s of this.seats) {
      if (s.state === LEAVING) {
        s.state = FREE
      } else if (s.state !== FREE) {
        const { filled, rest } = s
        if (filled >= 0 && filled < ECHO_RING) {
          s.filled = Math.min(filled + frames, ECHO_RING)
        }
        if (s.state === RUNNING_OUT) {
          // In no room its echoes have faded out, and it would only keep others out.
          if (rest > frames && this.surface > 0.0) {
            s.rest = rest - frames
          } else {
            s.state = FREE
          }
        }
      }
      s.fed = false
    }
    this.at = ((this.at & (ECHO_RING - 1)) + frames) & (ECHO_RING - 1)
  }

  /** Give the ring of a seat a block of silence, for a voice that has ended. */
  private rest(s: Seat, frames: i32): void {
    if (frames < 1 || frames > BLOCK) {
      return
    }
    const { ring } = s
    const at: i32 = this.at & (ECHO_RING - 1)
    const none = splatF32x4(0.0)
    for (let i: i32 = 0; i < frames; i += 4) {
      const to: i32 = at + i
      if (to < 0 || to > toI32(ring.length) - 4) {
        return
      }
      store(none, ring, to)
    }
    seam(ring, at, frames)
  }

  /** One echo, on its way from where it was to a delay of `to` and gains of `l` and `r`. */
  private echo(s: Seat, e: Echo, to: f64, l: f32, r: f32, left: f32[], right: f32[], frames: i32): void {
    if (frames < 1 || frames > BLOCK) {
      return
    }
    const { ring } = s
    // The softening is late by itself, so the echo is read that much sooner.
    const from = Math.max(e.delay - SOFT_DELAY, NEAREST)
    const move = (Math.max(to - SOFT_DELAY, NEAREST) - from) / toF64(frames)
    // The place below is of the middle of four samples, less a half. This is how
    // far each of them lies from that, against the second of the three it is
    // read from.
    const slips = ramp(toF32(move * 1.5 - 0.5), toF32(-move))
    const parts = splatF32x4(toF32(1.0 / PARTS))
    const half = splatF32x4(0.5)
    // What was in the ring before this voice is another's, but for a few
    // samples that `sit` made silent.
    let start: i32 = 0
    while (start < frames && from + move * toF64(start) > toF64(s.filled) + toF64(start + 4)) {
      start += 4
    }
    const stepLeft: f32 = (l - e.left) / toF32(frames)
    const stepRight: f32 = (r - e.right) / toF32(frames)
    let gl = ramp(e.left + stepLeft * toF32(start), stepLeft)
    let gr = ramp(e.right + stepRight * toF32(start), stepRight)
    const byLeft = splatF32x4(stepLeft * 4.0)
    const byRight = splatF32x4(stepRight * 4.0)
    // The place in the ring, in whole parts of a sample, going round with it.
    const by: i32 = toI32((4.0 - move * 4.0) * PARTS) & ROUND
    const begin = toF64(this.at & (ECHO_RING - 1)) - from - move * 1.5 - 0.5 + (1.0 - move) * toF64(start)
    let place: i32 = toI32((begin < 0.0 ? begin + toF64(ECHO_RING) : begin) * PARTS)
    for (let i: i32 = start; i < frames; i += 4) {
      if (i > toI32(left.length) - 4 || i > toI32(right.length) - 4) {
        return
      }
      const now: i32 = place & ROUND
      const first: i32 = now >> PART_BITS
      if (first < 0 || first > toI32(ring.length) - 6) {
        return
      }
      // The curve through the three samples nearest to the middle of the four
      // serves them all: one that slides lies a little further along it, and
      // there is nothing to choose for each, which would cost more than this.
      const part = add(mul(splatF32x4(toF32(now & PART)), parts), slips)
      const before = loadF32x4(ring, first)
      const near = loadF32x4(ring, first + 1)
      const rise = sub(loadF32x4(ring, first + 2), near)
      const fall = sub(near, before)
      const bend = mul(sub(rise, fall), part)
      const y = add(near, mul(mul(add(add(rise, fall), bend), half), part))
      store(add(loadF32x4(left, i), mul(y, gl)), left, i)
      store(add(loadF32x4(right, i), mul(y, gr)), right, i)
      gl = add(gl, byLeft)
      gr = add(gr, byRight)
      place = now + by
    }
  }
}
