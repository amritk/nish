/**
 * `nish/sound/mixer` — sounds placed in a world, and heard by two ears in it.
 *
 * A `SoundWorld` owns every sound of a game and plays up to 256 of them at a
 * time. The 64 loudest are heard. Each has a place, and what reaches the ears
 * follows from it. The distance sets how loud and how dull it is, the time the
 * sound takes to travel sets how late it arrives and how its pitch bends, and
 * `nish/sound/ears` gives it the direction it seems to come from.
 *
 *     import { SOUND_NOW, SoundWorld } from "nish/sound/mixer";
 *
 *     export const main = (): i32 => {
 *       const world = new SoundWorld();
 *       const shot = world.add(new Array<f32>(4800));        // at load
 *       const out = new Float32Array(256);
 *       // Each frame of the game:
 *       world.listen(0.0, 0.0, 0.0, 0.0, 0.0, -1.0, 0.0, 1.0, 0.0);
 *       const voice = world.playAt(shot, 20.0, 0.0, -5.0, 1.0, SOUND_NOW);
 *       world.moveTo(voice, 21.0, 0.0, -5.0);
 *       world.mix(out, 128);                                 // left, right, left, right
 *       return 0;
 *     };
 *
 * Places are in metres, in the convention of `nish/gfx/mat4`: right-handed, up
 * is +y, and a listener that has not been turned looks down -z. Samples are
 * `f32`, 48,000 a second, one channel in and two out. Times are frames on the
 * world's own clock, which `now` reads and `mix` moves on.
 *
 * There are three kinds of voice:
 *
 * - `playAt` plays a sound from the bank at a place. It is read at the moment
 *   it left the source, so travel time and Doppler come by themselves.
 * - `playNote` plays one from the bank with no place, at a pitch, a gain and a
 *   pan. Music uses it, and so do the sounds of a menu.
 * - `playLive` has a place, and plays blocks that the game makes as it goes
 *   and hands over with `pushLive`. It has no travel time and no Doppler.
 *
 * `setRoom` puts all of it in surroundings, a street or a tunnel, with the tail
 * and the first echoes that `nish/sound/room` makes for them.
 *
 * A setting that changes moves to its new value across the next block, or over
 * the frames it is given, so nothing jumps.
 *
 * Making a `SoundWorld` allocates everything it will ever use. After that
 * nothing here allocates. The suite's "nish/sound/mixer: only set-up
 * allocates" pins it on the emitted IR. No work in `mix` grows with the bank.
 *
 * Nothing here fails. A sound that does not fit is `SOUND_NO_SOUND`, a voice
 * that cannot play is `SOUND_NO_VOICE`, and every call takes either and does
 * nothing. `refused` counts the voices. A voice that has ended is the same as
 * none, even when others have taken its place since. Its number is given out
 * again once 4,194,304 others have had that place. Every index is guarded by a
 * length test, so a `--deny-panics` program can call all of it.
 *
 * Pure: no capability, no I/O and no clock but its own count of frames.
 */
import {
  abs,
  add,
  div,
  extract,
  f32x4,
  gt,
  loadF32x4,
  max,
  mul,
  select,
  splatF32x4,
  store,
  sub,
  sum,
} from "nish:simd"
import { EAR_HISTORY, EAR_SPARE, Ear, Ears } from "nish/sound/ears"
import { ECHO_SEATS, ECHO_VOICES, Echoes, Reverb, Room } from "nish/sound/room"

/** The samples a second of everything in and out of a world. */
export const SOUND_RATE: i32 = 48000

/** What `add` answers when a sound does not fit. */
export const SOUND_NO_SOUND: i32 = -1

/** What a play answers when it cannot. */
export const SOUND_NO_VOICE: i32 = -1

/** The layer of a note that is in none. */
export const SOUND_NO_LAYER: i32 = -1

/** A start frame that has always passed, which means now. */
export const SOUND_NOW: f64 = 0.0

/** The most voices that play at a time. */
export const SOUND_VOICES: i32 = 256

/** The most voices that are heard at a time. */
export const SOUND_HEARD: i32 = 64

/** The most live voices at a time. */
export const SOUND_LIVE: i32 = 16

/** The frames a live voice holds before they are played: 85 ms. */
export const SOUND_LIVE_FRAMES: i32 = 4096

/** The most sounds a bank holds. */
export const SOUND_SOUNDS: i32 = 1024

/** The layers of the music bus. */
export const SOUND_LAYERS: i32 = 16

/** The bus of the sounds in the world, and the one `playAt` uses. */
export const SOUND_EFFECTS: i32 = 0

/** The bus of the wind and the rain, and the one `playLive` uses. */
export const SOUND_AMBIENCE: i32 = 1

/** The bus of the music, and the one `playNote` uses. */
export const SOUND_MUSIC: i32 = 2

/** The bus of the menus. */
export const SOUND_INTERFACE: i32 = 3

/** How many buses there are. */
const BUSES: i32 = 4

/** The most frames mixed in one go. A longer `mix` is cut into blocks of it. */
const BLOCK: i32 = 128

/** Where a block starts in the line the ears read. */
const LINE_AT: i32 = EAR_HISTORY

/** The voices heard, and room for eight more to die away as others start. */
const SLOTS: i32 = 72

/** The most voices that take the place of another in one block. */
const SWAPS: i32 = 8

/** A handle is this times the count of the voices that were there before, and the voice. */
const HANDLES: i32 = 256

/** The last count of a handle, after which it starts again. */
const LAST_AGE: i32 = 4194303

/** The silent samples kept before each sound in the bank, for the cubic to read. */
const BEFORE: i32 = 4

/** The samples kept after each sound: silence, or the start of its loop again. */
const AFTER: i32 = 8

/** The most frames a bank can have. */
const LARGEST_BANK: i32 = 268435456

/** How long a voice takes to give way: 5 ms. */
const GIVE_WAY: f32 = 240.0

/** What is left of a gap in a live voice a sample later: gone in 5 ms. */
const GAP_LEFT: f32 = 0.98

/** The largest gap that is nothing. */
const GAP_LEAST: f32 = 0.000001

/** The frames a sound keeps its slot after its end, for its filters to run out. */
const RUN_OUT: f64 = 256.0

/** The loudest a voice can be, peak against full scale, and still not be worth a slot: -70 dB. */
const FAINT: f64 = 0.0003

/** The speed of sound, in frames for each metre. */
const TRAVEL: f64 = 139.94169096209913

/** The largest distance along an axis, in metres. */
const FARTHEST: f64 = 1000000.0

/** The furthest off a start can be: a day of frames. */
const LATEST: f64 = 4147200000.0

/** How far ahead of the ears a stream is mixed, in frames, unless `setLead` says otherwise. */
const USUAL_LEAD: f64 = 1200.0

/** The frames taken for one step of a game when there is nothing to measure: a sixtieth of a second. */
const USUAL_STEP: f64 = 800.0

/** A gap between two moves longer than this is a rest and not a step of the game. */
const LONGEST_STEP: f64 = 4800.0

/** A sample beyond this is a fault upstream, not a sound. */
const SAMPLE_LIMIT: f32 = 1000000.0

/** The largest gain, 60 dB; a bigger one is a mistake. */
const GAIN_LIMIT: f64 = 1000.0

/** How far away a voice is when half of it goes to the room, in metres. */
const NEAR_ROOM: f64 = 8.0

/** The natural logarithm of 0.126, the part of the level left behind a wall that hides all of the sound: -18 dB. */
const HIDDEN_LOG: f64 = -2.071473372030659

/**
 * How fast distance dulls a sound. The low-pass has a cutoff of 40 kHz over
 * this measure, which is one less than the root of the distance, and more
 * behind a wall. This is what 40 kHz is to the rate, in the filter's own terms.
 */
const DULLNESS: f64 = 0.19098593171027442

/** The natural logarithm of 100, which a wall that hides all of the sound adds to that measure: a cutoff of 400 Hz. */
const DULLEST_LOG: f64 = 4.605170185988092

/** Where the limit at the end starts to bend the mix. Below it nothing is touched. */
const KNEE: f32 = 0.8

/** The level of a bus that ducks another all the way: -20 dB. */
const DUCK_FULL: f64 = 0.1

/** How fast a duck closes, and how fast it opens again, in frames: 10 and 300 ms. */
const DUCK_CLOSE: f64 = 480.0
const DUCK_OPEN: f64 = 14400.0

/** The kinds of voice. */
const PLACED: i32 = 0
const NOTE: i32 = 1
const LIVE: i32 = 2

/** `x` held to `low` to `high`; a value that is not a number is `other`. */
const within = (x: f64, low: f64, high: f64, other: f64): f64 => {
  if (x >= low) {
    return x > high ? high : x
  }
  return x < low ? low : other
}

/** Whether a place is one: three numbers, none of them absurd. */
const isPlace = (x: f64, y: f64, z: f64): boolean =>
  Math.abs(x) <= FARTHEST && Math.abs(y) <= FARTHEST && Math.abs(z) <= FARTHEST

/** A sample, or silence for one that is no sound. */
const clean = (x: f32): f32 => (Math.abs(x) <= SAMPLE_LIMIT ? x : 0.0)

/** A new block of silence. */
const silence = (frames: i32): f32[] => {
  if (frames < 0) {
    return []
  }
  return new Array<f32>(frames)
}

/** A gain that moves in a straight line. */
class Slope {
  private now: f64
  private to: f64
  private left: f64 = 0.0

  constructor(start: f64) {
    this.now = start
    this.to = start
  }

  /** Head for `to`, and be there in `frames`. */
  go(to: f64, frames: f64): void {
    this.to = to
    this.left = frames
    if (frames <= 0.0) {
      this.now = to
    }
  }

  /** Move on by `frames`. */
  step(frames: f64): void {
    if (this.left <= frames) {
      this.now = this.to
      this.left = 0.0
      return
    }
    this.now += ((this.to - this.now) * frames) / this.left
    this.left -= frames
  }

  value(): f64 {
    return this.now
  }
}

/**
 * Three numbers that follow the ones a game sets once a step. They glide for
 * a quarter longer than the last step took, so a game whose steps are uneven
 * does not leave them waiting: a steady motion then has a steady speed.
 */
class Glide {
  x: f64 = 0.0
  y: f64 = 0.0
  z: f64 = 0.0
  private toX: f64 = 0.0
  private toY: f64 = 0.0
  private toZ: f64 = 0.0
  private left: f64 = 0.0
  private set: f64 = 0.0

  /** Be there now. */
  put(x: f64, y: f64, z: f64, now: f64): void {
    this.x = x
    this.y = y
    this.z = z
    this.toX = x
    this.toY = y
    this.toZ = z
    this.left = 0.0
    this.set = now
  }

  /** Head for a new place, which was set at frame `now`. */
  go(x: f64, y: f64, z: f64, now: f64): void {
    const since = now - this.set
    if (since > 0.0 || this.left <= 0.0) {
      const step = since > 0.0 && since <= LONGEST_STEP ? Math.max(since, 128.0) : USUAL_STEP
      this.left = step * 1.25
    }
    this.toX = x
    this.toY = y
    this.toZ = z
    this.set = now
  }

  /** Move on by `frames`. */
  step(frames: f64): void {
    if (this.left <= frames) {
      this.x = this.toX
      this.y = this.toY
      this.z = this.toZ
      this.left = 0.0
      return
    }
    const share = frames / this.left
    this.x += (this.toX - this.x) * share
    this.y += (this.toY - this.y) * share
    this.z += (this.toZ - this.z) * share
    this.left -= frames
  }
}

/** A sound in the bank: where it is, and how it repeats. */
class Sound {
  start: i32 = 0
  length: i32 = 0
  /** The sample it goes back to at its end, or -1 for one that stops there. */
  loop: i32 = -1
  peak: f32 = 0.0
}

/** One sound that is playing, whether it is heard or not. */
class Voice {
  /** The frame it starts on. */
  start: f64 = 0.0
  /** Samples of the sound for each frame, before Doppler. */
  rate: f64 = 1.0
  /** The part of the travel time that is not waited for, in frames. */
  head: f64 = 0.0
  /** Where the block starts and ends in the sound. */
  from: f64 = 0.0
  to: f64 = 0.0
  /** The samples a loop has gone back by, all told. */
  back: f64 = 0.0
  volume: f64 = 0.0
  /** The level and the dullness of the wall in the way. */
  hidden: f64 = 1.0
  dull: f64 = 0.0
  /** Its gain and its peak level at the end of the block. */
  gain: f64 = 0.0
  loud: f64 = 0.0
  /** Where it is from the listener: right, up and behind, and how far. */
  right: f64 = 0.0
  up: f64 = 0.0
  behind: f64 = 0.0
  far: f64 = 0.0
  pan: f64 = 0.0
  readonly at: Glide = new Glide()
  /** The count that makes an old handle to this voice a dead one. */
  age: i32 = 0
  kind: i32 = PLACED
  sound: i32 = 0
  /** The ring of a live voice. */
  ring: i32 = 0
  layer: i32 = -1
  bus: i32 = 0
  priority: i32 = 0
  /** How much of it the room hears, against what it hears of any other. */
  send: f64 = 1.0
  /** Its slot when it is heard, or -1. */
  slot: i32 = -1
  playing: boolean = false
  stopping: boolean = false
  /** Whether it has anything to say in this block. */
  wanted: boolean = false
  /** Whether it has had a slot since it started. */
  met: boolean = false
}

/** What a voice needs while it is heard. */
class Slot {
  readonly leftEar: Ear = new Ear()
  readonly rightEar: Ear = new Ear()
  /** The end of its last block, which the ears still have to hear. */
  readonly tail: f32[] = silence(EAR_HISTORY)
  /** The low-pass: its state, and how much of a new sample it takes. */
  held: f32 = 0.0
  open: f32 = 1.0
  gain: f32 = 0.0
  /** What is left of a voice that is giving way. */
  fade: f32 = 1.0
  panLeft: f32 = 0.0
  panRight: f32 = 0.0
  /** The part of it that the room heard at the end of the last block. */
  send: f32 = 0.0
  /** The seat of its echoes, or -1. */
  echo: i32 = -1
  voice: i32 = -1
  /** Whether its voice is giving way. */
  leaving: boolean = false
  /** Whether it has not played yet. */
  fresh: boolean = true
}

/** The blocks a live voice has been given and has not played. */
class Ring {
  readonly samples: f32[] = silence(SOUND_LIVE_FRAMES)
  first: i32 = 0
  count: i32 = 0
  /** The last sample played, and what is left of the jump that was made up for. */
  last: f32 = 0.0
  gap: f32 = 0.0
  /** Whether it has run out. One that has not started has not. */
  dry: boolean = false
  taken: boolean = false

  /** Empty it for another voice. */
  reset(): void {
    this.first = 0
    this.count = 0
    this.last = 0.0
    this.gap = 0.0
    this.dry = false
  }
}

/** Voices that share a volume. */
class Bus {
  readonly left: f32[] = silence(BLOCK)
  readonly right: f32[] = silence(BLOCK)
  /** What the room hears of it. */
  readonly send: f32[] = silence(BLOCK)
  readonly volume: Slope = new Slope(1.0)
  /** How loud it has been, with a quick rise and a slow fall. */
  level: f64 = 0.0
  /** How much of its gain a full duck takes. */
  depth: f64 = 0.0
  /** Its gain at the end of the last block. */
  gain: f32 = 1.0
  /** The bus that ducks it, or -1. */
  under: i32 = -1
  /** Whether nothing was played on it in this block, which leaves its samples 0. */
  silent: boolean = true
}

/** `Slot`s, `Voice`s and the rest are made here, so nothing past set-up makes one. */
const makeVoices = (): Voice[] => {
  const all: Voice[] = []
  for (let i: i32 = 0; i < SOUND_VOICES; i++) {
    all.push(new Voice())
  }
  return all
}

const makeSlots = (): Slot[] => {
  const all: Slot[] = []
  for (let i: i32 = 0; i < SLOTS; i++) {
    all.push(new Slot())
  }
  return all
}

const makeRings = (): Ring[] => {
  const all: Ring[] = []
  for (let i: i32 = 0; i < SOUND_LIVE; i++) {
    all.push(new Ring())
  }
  return all
}

const makeSounds = (): Sound[] => {
  const all: Sound[] = []
  for (let i: i32 = 0; i < SOUND_SOUNDS; i++) {
    all.push(new Sound())
  }
  return all
}

const makeBuses = (): Bus[] => {
  const all: Bus[] = []
  for (let i: i32 = 0; i < BUSES; i++) {
    all.push(new Bus())
  }
  return all
}

const makeLayers = (): Slope[] => {
  const all: Slope[] = []
  for (let i: i32 = 0; i < SOUND_LAYERS; i++) {
    all.push(new Slope(1.0))
  }
  return all
}

/**
 * `count` samples of a sound into `out` from `to`. The first is read `t` past
 * the bank's sample `at + 1`, and each of the others one sample and `drift`
 * further than the one before, so four in a row are worked out together.
 *
 * It answers how many it did, which is a multiple of four.
 */
const readRow = (bank: f32[], at: i32, t: f32, drift: f32, out: f32[], to: i32, count: i32): i32 => {
  if (at < 0 || at > LARGEST_BANK || to < 0 || to > LINE_AT + BLOCK || count > BLOCK) {
    return 0
  }
  const one = splatF32x4(1.0)
  const two = splatF32x4(2.0)
  const half = splatF32x4(0.5)
  const sixth = splatF32x4(toF32(1.0 / 6.0))
  const ahead = splatF32x4(drift * 4.0)
  let t4 = add(splatF32x4(t), mul(splatF32x4(drift), f32x4(0.0, 1.0, 2.0, 3.0)))
  let i: i32 = 0
  // A sound that stays put is as far past a sample each time.
  const even = drift === 0.0
  const up1 = add(t4, one)
  const back1 = sub(t4, one)
  const far1 = sub(t4, two)
  const w0 = mul(mul(t4, mul(back1, far1)), sixth)
  const w1 = mul(mul(up1, mul(back1, far1)), half)
  const w2 = mul(mul(mul(up1, t4), far1), half)
  const w3 = mul(mul(mul(up1, t4), back1), sixth)
  while (i >= 0 && i <= BLOCK && i <= count - 4) {
    const from: i32 = at + i
    const into: i32 = to + i
    if (from > toI32(bank.length) - 7 || into > toI32(out.length) - 4) {
      return i
    }
    const x0 = loadF32x4(bank, from)
    const x1 = loadF32x4(bank, from + 1)
    const x2 = loadF32x4(bank, from + 2)
    const x3 = loadF32x4(bank, from + 3)
    if (even) {
      store(add(sub(mul(w3, x3), mul(w0, x0)), sub(mul(w1, x1), mul(w2, x2))), out, into)
    } else {
      const up = add(t4, one)
      const back = sub(t4, one)
      const far = sub(t4, two)
      const inner = mul(back, far)
      const outer = mul(up, t4)
      const wide = sub(mul(mul(outer, back), x3), mul(mul(t4, inner), x0))
      const near = sub(mul(mul(up, inner), x1), mul(mul(outer, far), x2))
      store(add(mul(wide, sixth), mul(near, half)), out, into)
      t4 = add(t4, ahead)
    }
    i += 4
  }
  return i
}

/**
 * How many samples from `t`, each `drift` further past its own sample, stay
 * between that sample and the next. No more than a block is asked about.
 */
const rowOf = (t: f64, drift: f64): i32 => {
  if (drift === 0.0) {
    return BLOCK
  }
  const room = drift > 0.0 ? (1.0 - t) / drift : t / -drift
  const whole: i32 = room < toF64(BLOCK) ? toI32(room) : BLOCK
  return whole >= 0 && whole < BLOCK ? whole + 1 : BLOCK
}

/**
 * `readRow` for a sound that is bent too far to have four samples in a row:
 * `count` samples, the first from `place` and each `step` further.
 *
 * It answers how many it did.
 */
const readBent = (bank: f32[], start: i32, place: f64, step: f64, out: f32[], to: i32, count: i32): i32 => {
  if (start < BEFORE || start > LARGEST_BANK || to < 0 || to > LINE_AT + BLOCK || count > BLOCK) {
    return 0
  }
  // The four weights of the cubic, each by the powers of how far past it is.
  const w0 = f32x4(0.0, 1.0, 0.0, 0.0)
  const w1 = f32x4(-0.33333334, -0.5, 1.0, -0.16666667)
  const w2 = f32x4(0.5, -1.0, 0.5, 0.0)
  const w3 = f32x4(-0.16666667, 0.5, -0.5, 0.16666667)
  // Two is added so that dropping the fraction rounds down.
  let next: f64 = place + 2.0
  for (let i: i32 = 0; i < count; i++) {
    const whole: i32 = toI32(next)
    const into: i32 = to + i
    if (whole < 0 || whole > LARGEST_BANK || into >= toI32(out.length)) {
      return i
    }
    // The sample before the one it is past, which the cubic starts from.
    const at: i32 = start - 3 + whole
    if (at < 0 || at > toI32(bank.length) - 4) {
      return i
    }
    const t = splatF32x4(toF32(next - toF64(whole)))
    const w = add(w0, mul(t, add(w1, mul(t, add(w2, mul(t, w3))))))
    out[into] = sum(mul(w, loadF32x4(bank, at)))
    next += step
  }
  return count
}

/**
 * `frames` samples of a sound into `out` at `LINE_AT`, read from place `from`
 * and `step` further each time. Between two samples it takes the cubic through
 * four (Lagrange's formula), which answers a sample itself, bit for bit, when
 * the place is on one.
 *
 * The answer is how far the loop went back, which the caller takes off the
 * places it asks for next.
 */
const readSound = (bank: f32[], sound: Sound, from: f64, step: f64, out: f32[], frames: i32): f64 => {
  const { length, loop, start } = sound
  if (start < BEFORE || start > LARGEST_BANK || length < 0 || length > LARGEST_BANK || frames > BLOCK) {
    return 0.0
  }
  // A loop is left a sample late, where the samples either side are in place:
  // the start of the loop stands again after the end.
  const end: f64 = toF64(length) + (loop >= 0 ? 1.0 : 2.0)
  const again: f64 = toF64(loop) + 1.0
  const span: f64 = toF64(length) - toF64(loop)
  // A step this near to one moves less in a block than a place can tell.
  const drift: f64 = Math.abs(step - 1.0) < 0.000000001 ? 0.0 : step - 1.0
  let back: f64 = 0.0
  let i: i32 = 0
  while (i >= 0 && i < frames) {
    const to: i32 = LINE_AT + i
    if (to >= toI32(out.length)) {
      return back
    }
    let place: f64 = from + toF64(i) * step - back
    if (place >= end && loop >= 0) {
      const over = Math.floor((place - again) / span) * span
      back += over
      place -= over
    }
    if (!(place > -2.0 && place < end)) {
      out[to] = 0.0
      i += 1
      continue
    }
    // Two is added so that dropping the fraction rounds down.
    const whole: i32 = toI32(place + 2.0)
    if (whole < 0 || whole > LARGEST_BANK) {
      return back
    }
    // The sample before the one it is past, which the cubic starts from.
    const at: i32 = start - 3 + whole
    const past: f64 = place + 2.0 - toF64(whole)
    const left = (end - place) / step
    const stay: i32 = left < toF64(BLOCK) ? toI32(left) : BLOCK
    const row: i32 = Math.min(Math.min(rowOf(past, drift), stay), frames - i)
    let done: i32 = 0
    if (row >= 4) {
      done = readRow(bank, at, toF32(past), toF32(drift), out, to, row)
    }
    if (done <= 0) {
      // The end of a row is read singly, for the next may be a long one.
      const few: i32 = Math.abs(drift) < 0.05 ? 1 : Math.max(stay, 1)
      done = readBent(bank, start, place, step, out, to, Math.min(few, frames - i))
    }
    // Neither can happen: the place was tested above.
    if (done <= 0 || done > BLOCK) {
      return back
    }
    i += done
  }
  return back
}

/**
 * The next `frames` samples of a ring into `out` at `LINE_AT`. Where it runs
 * out, and where it goes on after that, the jump is made up for by a gap that
 * dies away, because a jump is a click.
 */
const readRing = (ring: Ring, out: f32[], frames: i32): void => {
  const samples = ring.samples
  let at: i32 = ring.first
  let count: i32 = ring.count
  let { last, gap, dry } = ring
  for (let i: i32 = 0; i < frames && i < BLOCK; i++) {
    const to: i32 = LINE_AT + i
    if (to >= toI32(out.length)) {
      return
    }
    let next: f32 = 0.0
    const none = count < 1
    if (count > 0 && at >= 0 && at < toI32(samples.length)) {
      next = samples[at]
      count -= 1
      at = at + 1 < SOUND_LIVE_FRAMES ? at + 1 : 0
    }
    if (none !== dry) {
      dry = none
      gap = last - next
    }
    // Down to nothing, so that the samples after it are the ones that were given.
    gap = Math.abs(gap) > GAP_LEAST ? gap * GAP_LEFT : 0.0
    last = next + gap
    out[to] = last
  }
  ring.first = at
  ring.count = count
  ring.last = last
  ring.gap = gap
  ring.dry = dry
}

/**
 * The low-pass and the gain of a block, in place: `y += open * (x - y)`. How
 * open it is goes from the slot's to `open` in steps of sixteen samples, and
 * the gain in a straight line.
 *
 * Each eight samples are worked out from the one before them and not from each
 * other, by writing the filter out eight times over.
 */
const dullen = (line: f32[], slot: Slot, open: f32, gain: f32, frames: i32): void => {
  if (frames < 1 || frames > BLOCK) {
    return
  }
  const still = slot.open === open
  if (still && open === toF32(1.0)) {
    // A filter that is wide open answers what it is given.
    const last: i32 = LINE_AT + frames - 1
    slot.held = last < toI32(line.length) ? line[last] : 0.0
    raise(line, slot.gain, gain, frames)
    slot.gain = gain
    return
  }
  const openStep: f32 = ((open - slot.open) * 16.0) / toF32(frames)
  const gainStep: f32 = (gain - slot.gain) / toF32(frames)
  const gain4 = splatF32x4(gainStep * 4.0)
  let g = add(splatF32x4(slot.gain), mul(splatF32x4(gainStep), f32x4(1.0, 2.0, 3.0, 4.0)))
  let a: f32 = slot.open
  let y: f32 = slot.held
  let i: i32 = 0
  while (i >= 0 && i <= BLOCK && i <= frames - 8) {
    a = still || i > frames - 16 ? open : a + openStep
    const b: f32 = toF32(1.0) - a
    const ab: f32 = a * b
    const abb: f32 = ab * b
    const bb: f32 = b * b
    const w0 = f32x4(a, ab, abb, abb * b)
    const w1 = f32x4(0.0, a, ab, abb)
    const w2 = f32x4(0.0, 0.0, a, ab)
    const w3 = f32x4(0.0, 0.0, 0.0, a)
    const wy = f32x4(b, bb, bb * b, bb * bb)
    const wz = mul(wy, splatF32x4(bb * bb))
    const stop: i32 = still ? frames : i + 16
    while (i >= 0 && i <= BLOCK && i < stop && i <= frames - 8) {
      const at: i32 = LINE_AT + i
      if (at < 0 || at > toI32(line.length) - 8) {
        return
      }
      const p0 = loadF32x4(line, at)
      const q0 = loadF32x4(line, at + 4)
      const p1 = add(mul(splatF32x4(extract(p0, 0)), w0), mul(splatF32x4(extract(p0, 1)), w1))
      const p2 = add(mul(splatF32x4(extract(p0, 2)), w2), mul(splatF32x4(extract(p0, 3)), w3))
      const q1 = add(mul(splatF32x4(extract(q0, 0)), w0), mul(splatF32x4(extract(q0, 1)), w1))
      const q2 = add(mul(splatF32x4(extract(q0, 2)), w2), mul(splatF32x4(extract(q0, 3)), w3))
      const p = add(p1, p2)
      const q = add(add(q1, q2), mul(splatF32x4(extract(p, 3)), wy))
      const held = splatF32x4(y)
      const z = add(q, mul(held, wz))
      y = extract(z, 3)
      store(mul(add(p, mul(held, wy)), g), line, at)
      g = add(g, gain4)
      store(mul(z, g), line, at + 4)
      g = add(g, gain4)
      i += 8
    }
  }
  while (i < frames) {
    const at: i32 = LINE_AT + i
    if (at < 0 || at >= toI32(line.length)) {
      return
    }
    y = open * line[at] + (toF32(1.0) - open) * y
    line[at] = y * (slot.gain + gainStep * toF32(i + 1))
    i += 1
  }
  // A tail that never ends would be slow numbers on some machines.
  slot.held = Math.abs(y) < toF32(0.000000000000001) ? 0.0 : y
  slot.open = open
  slot.gain = gain
}

/** Multiply the block of `line` by a gain that moves from `gain` to `gainTo`. */
const raise = (line: f32[], gain: f32, gainTo: f32, frames: i32): void => {
  if (frames < 1 || frames > BLOCK) {
    return
  }
  const change = splatF32x4((gainTo - gain) / toF32(frames))
  const first = splatF32x4(gain)
  const lanes = f32x4(1.0, 2.0, 3.0, 4.0)
  // The last four may run past the block, into samples nothing reads.
  for (let i: i32 = 0; i < frames; i += 4) {
    const at: i32 = LINE_AT + i
    if (at < 0 || at > toI32(line.length) - 4) {
      return
    }
    const g = add(first, mul(change, add(splatF32x4(toF32(i)), lanes)))
    store(mul(loadF32x4(line, at), g), line, at)
  }
}

/** Add a block, read from `at` in `line`, to `out`, at a gain that moves from `gain` to `gainTo`. */
const pour = (out: f32[], line: f32[], at: i32, gain: f32, gainTo: f32, frames: i32): void => {
  if (at < 0 || at > LINE_AT || frames < 1 || frames > BLOCK) {
    return
  }
  const change: f32 = (gainTo - gain) / toF32(frames)
  const change4 = splatF32x4(change)
  const first = splatF32x4(gain)
  const lanes = f32x4(1.0, 2.0, 3.0, 4.0)
  // The last four may run past `frames`, but not past a whole block.
  for (let i: i32 = 0; i < frames; i += 4) {
    const from: i32 = at + i
    if (i > toI32(out.length) - 4 || from < 0 || from > toI32(line.length) - 4) {
      return
    }
    const g = add(first, mul(change4, add(splatF32x4(toF32(i)), lanes)))
    store(add(loadF32x4(out, i), mul(loadF32x4(line, from), g)), out, i)
  }
}

/** Silence a block. */
const hush = (out: f32[]): void => {
  const none = splatF32x4(0.0)
  for (let i: i32 = 0; i <= toI32(out.length) - 4; i += 4) {
    store(none, out, i)
  }
}

/** The largest sample of a block, whichever way it goes. */
const peakOf = (xs: f32[], frames: i32): f32 => {
  let peak = splatF32x4(0.0)
  for (let i: i32 = 0; i < frames && i <= toI32(xs.length) - 4; i += 4) {
    peak = max(peak, abs(loadF32x4(xs, i)))
  }
  return Math.max(Math.max(extract(peak, 0), extract(peak, 1)), Math.max(extract(peak, 2), extract(peak, 3)))
}

/**
 * Bend what is above the knee so that nothing reaches full scale: above it, a
 * sample `u` knees-to-full over the knee becomes `u / (1 + u)` of the way. The
 * two halves meet with the same slope.
 */
const limit = (xs: f32[]): void => {
  const knee = splatF32x4(KNEE)
  const room = splatF32x4(toF32(1.0) - KNEE)
  const one = splatF32x4(1.0)
  const none = splatF32x4(0.0)
  for (let i: i32 = 0; i <= toI32(xs.length) - 4; i += 4) {
    const x = loadF32x4(xs, i)
    const size = abs(x)
    const u = div(sub(size, knee), room)
    const bent = add(knee, mul(room, div(u, add(u, one))))
    const sign = select(gt(x, none), one, splatF32x4(-1.0))
    store(select(gt(size, knee), mul(sign, bent), x), xs, i)
  }
}

/** Every sound of a game, the ones that are playing, and who hears them. */
export class SoundWorld {
  private clock: f64 = 0.0
  private lead: f64 = USUAL_LEAD
  /** The listener's own right, up and back, each of length one. */
  private rx: f64 = 1.0
  private ry: f64 = 0.0
  private rz: f64 = 0.0
  private ux: f64 = 0.0
  private uy: f64 = 1.0
  private uz: f64 = 0.0
  private bx: f64 = 0.0
  private by: f64 = 0.0
  private bz: f64 = 1.0
  private readonly ears: Ears
  private readonly bank: f32[]
  private readonly sounds: Sound[] = makeSounds()
  private readonly voices: Voice[] = makeVoices()
  private readonly slots: Slot[] = makeSlots()
  private readonly rings: Ring[] = makeRings()
  private readonly buses: Bus[] = makeBuses()
  private readonly layers: Slope[] = makeLayers()
  /** The voices that play, in no order; the rest of the 256 are after them. */
  private readonly live: i32[]
  /** The voice that is being worked on, with the end of its last block before it. */
  private readonly line: f32[] = silence(EAR_HISTORY + BLOCK + EAR_SPARE)
  private readonly mixLeft: f32[] = silence(BLOCK)
  private readonly mixRight: f32[] = silence(BLOCK)
  private readonly mixSend: f32[] = silence(BLOCK)
  private readonly reverb: Reverb = new Reverb()
  private readonly echoes: Echoes = new Echoes()
  private readonly place: Glide = new Glide()
  private readonly forward: Glide = new Glide()
  private readonly up: Glide = new Glide()
  /** How far the mix is turned down while the ears change for the speakers. */
  private veil: f32 = 1.0
  private soundCount: i32 = 0
  private bankUsed: i32 = 0
  private liveCount: i32 = 0
  private heardCount: i32 = 0
  private refusals: i32 = 0
  private listened: boolean = false
  private useEars: boolean = true
  private wantEars: boolean = true

  /**
   * An empty world, with the listener at the middle of it.
   *
   * @param bankFrames the room for sounds, in samples: 48,000 is a second, and
   *   four bytes each. The default is a minute, 11.5 MB. It is held to 48,000
   *   to 268,435,456
   * @param ears whose ears the listener has, for as long as the world lasts.
   *   Without them they are the ones `new Ears()` works out
   */
  constructor(bankFrames: i32 = 2880000, ears: Ears | null = null) {
    this.ears = ears ?? new Ears()
    this.bank = silence(toI32(within(toF64(bankFrames), 48000.0, toF64(LARGEST_BANK), 48000.0)))
    const live: i32[] = []
    for (let i: i32 = 0; i < SOUND_VOICES; i++) {
      live.push(i)
    }
    this.live = live
    this.forward.put(0.0, 0.0, -1.0, 0.0)
    this.up.put(0.0, 1.0, 0.0, 0.0)
  }

  /**
   * Copy a sound into the bank, to be played once each time. Call it at load.
   *
   * @param samples the sound, one channel at 48,000 samples a second; a sample
   *   that is not a number or is beyond a million is silence
   * @returns the sound, or `SOUND_NO_SOUND` for one with no samples, a
   *   1,025th one, or one the bank has no room for. Each takes 12 samples more
   *   than it has
   */
  add(samples: readonly f32[]): i32 {
    return this.store(samples, -1)
  }

  /**
   * Copy a sound into the bank that repeats until it is stopped. The end joins
   * the start of the loop with no gap and no sample played twice.
   *
   * @param samples the sound, as `add` takes it
   * @param from the sample it goes back to, 0 for all of it; before that is
   *   the start of the sound, which is heard once
   * @returns the sound, or `SOUND_NO_SOUND` as `add` says, or for a `from` that
   *   is not one of the samples
   */
  addLoop(samples: readonly f32[], from: i32): i32 {
    if (from < 0 || from >= toI32(samples.length)) {
      return SOUND_NO_SOUND
    }
    return this.store(samples, from)
  }

  private store(samples: readonly f32[], loop: i32): i32 {
    const { bank, soundCount: id } = this
    const length: i32 = toI32(samples.length)
    const used: i32 = this.bankUsed
    if (length < 1 || length > LARGEST_BANK || used < 0 || used > LARGEST_BANK) {
      return SOUND_NO_SOUND
    }
    const start: i32 = used + BEFORE
    const end: i32 = start + length
    if (id < 0 || id >= SOUND_SOUNDS || id >= toI32(this.sounds.length) || end > toI32(bank.length) - AFTER) {
      return SOUND_NO_SOUND
    }
    let peak: f32 = 0.0
    for (let i: i32 = 0; i < length && i < toI32(samples.length); i++) {
      const x: f32 = clean(samples[i])
      const size: f32 = Math.abs(x)
      peak = size > peak ? size : peak
      const to: i32 = start + i
      if (to >= 0 && to < toI32(bank.length)) {
        bank[to] = x
      }
    }
    if (loop >= 0) {
      let at: i32 = loop
      for (let i: i32 = 0; i < AFTER; i++) {
        if (at < 0 || at > LARGEST_BANK) {
          break
        }
        const from: i32 = start + at
        const to: i32 = end + i
        if (from >= 0 && from < toI32(bank.length) && to >= 0 && to < toI32(bank.length)) {
          bank[to] = bank[from]
        }
        at = at + 1
      }
    }
    const sound = this.sounds[id]
    sound.start = start
    sound.length = length
    sound.loop = loop
    sound.peak = peak
    this.bankUsed = end + AFTER
    this.soundCount = id + 1
    return id
  }

  /**
   * The clock: how many frames have been mixed. The next `mix` starts on it.
   *
   * @returns the frame
   */
  now(): f64 {
    return this.clock
  }

  /**
   * Put the listener somewhere, looking some way. Call it once a step of the
   * game. The first call takes hold at once, and later ones over about the
   * time since the call before, so the world does not turn in jerks. After a
   * gap of more than a tenth of a second it takes about 20 ms. A call with a place or a direction that is not one is ignored.
   *
   * @param x how far right, in metres, to a million either way
   * @param y how far up
   * @param z how far back
   * @param fx the way the listener looks, of any length above a millionth,
   *   each part to a million either way
   * @param fy its part up
   * @param fz its part back
   * @param ux the way that is up for the listener, which need not be at right
   *   angles to the way they look, only not along it
   * @param uy its part up
   * @param uz its part back
   */
  listen(x: f64, y: f64, z: f64, fx: f64, fy: f64, fz: f64, ux: f64, uy: f64, uz: f64): void {
    if (!isPlace(x, y, z) || !isPlace(fx, fy, fz) || !isPlace(ux, uy, uz)) {
      return
    }
    // Both are made as long as each other, or a glide from one to the next
    // would spend most of its time near the longer.
    const f = Math.sqrt(fx * fx + fy * fy + fz * fz)
    const u = Math.sqrt(ux * ux + uy * uy + uz * uz)
    if (!(f > 0.000001 && u > 0.000001)) {
      return
    }
    const now = this.clock
    if (!this.listened) {
      this.listened = true
      this.place.put(x, y, z, now)
      this.forward.put(fx / f, fy / f, fz / f, now)
      this.up.put(ux / u, uy / u, uz / u, now)
      this.face()
      // What was started before this was measured from somewhere else.
      for (let i: i32 = 0; i < this.liveCount && i < toI32(this.live.length); i++) {
        const at: i32 = this.live[i]
        if (at >= 0 && at < toI32(this.voices.length) && this.voices[at].start >= now) {
          this.launch(this.voices[at])
        }
      }
      return
    }
    this.place.go(x, y, z, now)
    this.forward.go(fx / f, fy / f, fz / f, now)
    this.up.go(ux / u, uy / u, uz / u, now)
  }

  /** Work out the listener's right, up and back from the way they look. */
  private face(): void {
    const { forward: f, up: u } = this
    const x = f.y * u.z - f.z * u.y
    const y = f.z * u.x - f.x * u.z
    const z = f.x * u.y - f.y * u.x
    const wide = Math.sqrt(x * x + y * y + z * z)
    const long = Math.sqrt(f.x * f.x + f.y * f.y + f.z * f.z)
    // Half way through an about-turn there is no way to look. The last is kept.
    if (!(wide > 0.000001 && long > 0.000001)) {
      return
    }
    this.rx = x / wide
    this.ry = y / wide
    this.rz = z / wide
    this.bx = -f.x / long
    this.by = -f.y / long
    this.bz = -f.z / long
    this.ux = this.by * this.rz - this.bz * this.ry
    this.uy = this.bz * this.rx - this.bx * this.rz
    this.uz = this.bx * this.ry - this.by * this.rx
  }

  /**
   * Choose between headphones and speakers. Headphones, which a world starts
   * with, use the ears. Speakers only share a sound out between left and
   * right, because the listener's own ears do the rest. The mix dips for a few
   * milliseconds as it changes, unless nothing has been mixed yet.
   *
   * @param on whether the listener wears headphones
   */
  headphones(on: boolean): void {
    this.wantEars = on
    if (this.clock <= 0.0) {
      this.useEars = on
    }
  }

  /**
   * Say how far ahead of the ears the mix is made. A sound that has a way to
   * travel starts that much sooner, so it is not late twice. It holds for the
   * voices that start after it.
   *
   * @param frames the lead, 0 to 48,000; a world starts with 1,200, which is
   *   about what `nish/gfx/stream` keeps
   */
  setLead(frames: f64): void {
    this.lead = within(frames, 0.0, toF64(SOUND_RATE), USUAL_LEAD)
  }

  /**
   * Play a sound at a place.
   *
   * What is heard starts when it arrives: the distance over 343 metres a
   * second, less the lead that `setLead` sets. The start is exact to the
   * frame while fewer than 64 voices are heard and no more than eight others
   * are dying away, though the ears add up to 34 frames, 0.7 ms, of their own,
   * and a table that you made yourself can make that 52.
   *
   * A sound that has to wait for another to give way comes in a few
   * milliseconds late, and starts from its first sample. One from `addLoop`
   * keeps its time instead, and fades in where it would have been.
   *
   * @param sound what `add` or `addLoop` answered
   * @param x how far right, in metres, to a million either way
   * @param y how far up
   * @param z how far back
   * @param volume the gain at one metre, 0 to 1,000. It halves with each
   *   doubling of the distance past that, and nearer is no louder
   * @param startFrame the frame it leaves its place, on the clock `now` reads,
   *   up to a day ahead. A part of a frame is dropped. One that has passed is
   *   the next frame, so `SOUND_NOW` is always at once
   * @returns the voice, or `SOUND_NO_VOICE` when there is no such sound or
   *   place, or 256 voices play already
   */
  playAt(sound: i32, x: f64, y: f64, z: f64, volume: f64, startFrame: f64): i32 {
    if (sound < 0 || sound >= this.soundCount || !isPlace(x, y, z)) {
      return this.refuse()
    }
    return this.play(PLACED, SOUND_EFFECTS, sound, x, y, z, volume, startFrame, 1.0)
  }

  /**
   * Play a sound with no place, at a pitch. It goes to the music bus. For a
   * sound of a menu, pass `SOUND_NO_LAYER` and move it with `setBus`.
   *
   * @param sound what `add` or `addLoop` answered
   * @param layer the layer of the music it is in, 0 to 15; any other number is
   *   none
   * @param startFrame the frame it starts on, as `playAt` takes it. The first
   *   sample is on that frame, unless the note has to wait for another voice to
   *   give way. It then waits as a sound of `playAt` does
   * @param rate how fast it is played, which is its pitch: 2 is an octave up.
   *   It is held to 1/16 to 16
   * @param gain its gain, 0 to 1,000
   * @param pan where it is, from -1 for the left to 1 for the right. In the
   *   middle each side has 0.71 of it
   * @returns the voice, or `SOUND_NO_VOICE` when there is no such sound, or
   *   256 voices play already
   */
  playNote(sound: i32, layer: i32, startFrame: f64, rate: f64, gain: f64, pan: f64): i32 {
    if (sound < 0 || sound >= this.soundCount) {
      return this.refuse()
    }
    const voice = this.play(
      NOTE,
      SOUND_MUSIC,
      sound,
      0.0,
      0.0,
      0.0,
      gain,
      startFrame,
      within(rate, 0.0625, 16.0, 1.0)
    )
    const v = this.find(voice)
    if (v !== null) {
      v.pan = within(pan, -1.0, 1.0, 0.0)
      v.layer = layer >= 0 && layer < SOUND_LAYERS ? layer : SOUND_NO_LAYER
    }
    return voice
  }

  /**
   * Start a voice at a place that plays the blocks it is given. It goes to the
   * ambience bus. It has no travel time and no Doppler.
   *
   * @param x how far right, in metres, to a million either way
   * @param y how far up
   * @param z how far back
   * @param volume the gain at one metre, as `playAt` takes it
   * @returns the voice, or `SOUND_NO_VOICE` when there is no such place, or 16
   *   live voices or 256 in all play already
   */
  playLive(x: f64, y: f64, z: f64, volume: f64): i32 {
    const rings = this.rings
    let free: i32 = -1
    for (let i: i32 = 0; i < toI32(rings.length); i++) {
      if (!rings[i].taken) {
        free = i
      }
    }
    if (free < 0 || free >= toI32(rings.length) || !isPlace(x, y, z)) {
      return this.refuse()
    }
    const voice = this.play(LIVE, SOUND_AMBIENCE, 0, x, y, z, volume, SOUND_NOW, 1.0)
    const v = this.find(voice)
    if (v !== null) {
      const ring = rings[free]
      ring.taken = true
      ring.reset()
      v.ring = free
    }
    return voice
  }

  /** Count a play that cannot be. */
  private refuse(): i32 {
    const count: i32 = this.refusals
    if (count >= 0 && count < 2147483647) {
      this.refusals = count + 1
    }
    return SOUND_NO_VOICE
  }

  /** Start a voice of any kind. */
  private play(
    kind: i32,
    bus: i32,
    sound: i32,
    x: f64,
    y: f64,
    z: f64,
    volume: f64,
    startFrame: f64,
    rate: f64
  ): i32 {
    const count: i32 = this.liveCount
    if (count < 0 || count >= SOUND_VOICES || count >= toI32(this.live.length)) {
      return this.refuse()
    }
    const at: i32 = this.live[count]
    if (at < 0 || at >= HANDLES || at >= toI32(this.voices.length)) {
      return SOUND_NO_VOICE
    }
    const v = this.voices[at]
    const age: i32 = v.age
    if (age < 0 || age > LAST_AGE) {
      return SOUND_NO_VOICE
    }
    this.liveCount = count + 1
    const now = this.clock
    v.at.put(x, y, z, now)
    v.start = within(Math.floor(startFrame), now, now + LATEST, now)
    v.rate = rate
    v.back = 0.0
    v.volume = within(volume, 0.0, GAIN_LIMIT, 0.0)
    v.hidden = 1.0
    v.dull = 0.0
    v.pan = 0.0
    v.kind = kind
    v.sound = sound
    v.layer = SOUND_NO_LAYER
    v.bus = bus
    v.priority = 0
    v.send = kind === NOTE ? 0.0 : 1.0
    v.slot = -1
    v.playing = true
    v.stopping = false
    v.wanted = false
    v.met = false
    this.launch(v)
    return age * HANDLES + at
  }

  /** Work out when a voice that has not left its place yet is first heard. */
  private launch(v: Voice): void {
    this.sight(v)
    const travel = this.travelOf(v)
    v.head = Math.min(travel, this.lead)
    v.from = (this.clock - v.start - travel + v.head) * v.rate
    v.to = v.from
  }

  /** The frames a voice's sound is on its way. */
  private travelOf(v: Voice): f64 {
    return v.kind === PLACED ? v.far * TRAVEL : 0.0
  }

  /** The voice of a handle, or null when it has ended. It undoes what `play` answers. */
  private find(voice: i32): Voice | null {
    if (voice < 0) {
      return null
    }
    const at: i32 = voice % HANDLES
    if (at < 0 || at >= toI32(this.voices.length)) {
      return null
    }
    const v = this.voices[at]
    return v.playing && !v.stopping && v.age === voice / HANDLES ? v : null
  }

  /** The ring of a live voice, or null for one that is not live or has ended. */
  private ringOf(v: Voice | null): Ring | null {
    if (v === null || v.kind !== LIVE) {
      return null
    }
    const ring: i32 = v.ring
    return ring >= 0 && ring < toI32(this.rings.length) ? this.rings[ring] : null
  }

  /**
   * Whether a voice still plays, heard or not. One that waits for its start
   * does.
   *
   * @param voice what a play answered
   * @returns false once it has ended or been stopped
   */
  playing(voice: i32): boolean {
    return this.find(voice) !== null
  }

  /**
   * How many voices play, heard or not. One that was stopped counts, and keeps
   * its place, until it has died away.
   *
   * @returns 0 to 256
   */
  voiceCount(): i32 {
    return this.liveCount
  }

  /**
   * How many voices were heard in the last block, without the ones on their
   * way out.
   *
   * @returns 0 to 64
   */
  heard(): i32 {
    return this.heardCount
  }

  /**
   * How many plays have been answered with `SOUND_NO_VOICE`.
   *
   * @returns the count since the world was made
   */
  refused(): i32 {
    return this.refusals
  }

  /**
   * Move a voice. Call it once a step of the game for each that moves, and it
   * glides there over about the time since the call before, or about 20 ms after
   * a gap of more than a tenth of a second. Its pitch bends as
   * its speed asks. A move at half the speed of sound or more is taken for a
   * jump from one place to another, and does not bend it.
   *
   * @param voice what `playAt` or `playLive` answered
   * @param x how far right, in metres, to a million either way; the call is
   *   ignored for a place that is not one
   * @param y how far up
   * @param z how far back
   */
  moveTo(voice: i32, x: f64, y: f64, z: f64): void {
    const v = this.find(voice)
    if (v !== null && isPlace(x, y, z)) {
      v.at.go(x, y, z, this.clock)
    }
  }

  /**
   * Put something between a voice and the listener. The voice gets quieter
   * and duller together, by up to 18 dB and down to a cutoff of 400 Hz.
   *
   * @param voice what `playAt` or `playLive` answered
   * @param amount how much of the sound is hidden, 0 for none to 1 for all
   */
  occlude(voice: i32, amount: f64): void {
    const v = this.find(voice)
    if (v !== null) {
      const o = within(amount, 0.0, 1.0, 0.0)
      v.hidden = Math.exp(o * HIDDEN_LOG)
      v.dull = Math.exp(o * DULLEST_LOG) - 1.0
    }
  }

  /**
   * Say what surroundings everything is heard in. A world starts in
   * `Room.None`, which has no tail and no echoes and next to no cost. In any
   * other, each voice with a place is heard in the one reverb as well, more of
   * it the further away it is, and up to eight give an echo off the ground and
   * off each wall that `setWall` names. At most two change hands in a
   * block, and a voice already playing takes an echo only from one it is a
   * quarter louder than. So a voice that starts while eight others have theirs
   * may go without, and so may one that grows louder later.
   *
   * @param room the surroundings, from `nish/sound/room`
   * @param seconds how long the change takes, up to 60. What is in the air
   *   dies away as the new room has it, and with the change in `Room.None`. A
   *   change asked for during another starts when that is over
   */
  setRoom(room: Room, seconds: f64 = 0.5): void {
    this.reverb.change(room, seconds)
  }

  /**
   * Say how high the ground is. It is at 0 until then, and so are the ears, and
   * a sound or a listener that is right on the ground has no echo off it.
   *
   * @param height metres up; one that is not a number, or is beyond a million
   *   metres, is ignored
   */
  setGround(height: f64): void {
    this.echoes.setGround(height)
  }

  /**
   * Name a wall near the listener, for its echo. It is a flat surface with no
   * edges, through a place. Call it as the listener goes about, for up to five
   * of the walls round them; a ceiling is one too. An echo that leaps because
   * the wall did fades out and in. A surface gives none when it is between a
   * sound and the listener, when either is right on it, or when its echo would
   * be more than a third of a second behind the sound.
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
    return this.echoes.setWall(wall, x, y, z, nx, ny, nz)
  }

  /**
   * Take a wall away.
   *
   * @param wall which of the five; any other is ignored
   */
  clearWall(wall: i32): void {
    this.echoes.clearWall(wall)
  }

  /**
   * Say how much of a voice the room hears. For one with a place that is on
   * top of what its distance says, and it starts with 1. A note has no
   * distance, and starts with 0.
   *
   * @param voice what a play answered
   * @param amount a gain, held to 0 to 1,000; one that is not a number is 0
   */
  setSend(voice: i32, amount: f64): void {
    const v = this.find(voice)
    if (v !== null) {
      v.send = within(amount, 0.0, GAIN_LIMIT, 0.0)
    }
  }

  /**
   * Change the volume of a voice.
   *
   * @param voice what a play answered
   * @param volume its gain, as the play took it
   */
  setVolume(voice: i32, volume: f64): void {
    const v = this.find(voice)
    if (v !== null) {
      v.volume = within(volume, 0.0, GAIN_LIMIT, 0.0)
    }
  }

  /**
   * Say how much a voice matters when more than 64 could be heard. A voice
   * gives way to one of a higher priority however loud it is, and to a louder
   * one of its own. One that was heard and is not now has to be half as
   * loud again as the one it replaces, so that two of much the same loudness
   * do not take turns.
   *
   * @param voice what a play answered
   * @param priority a voice starts with 0, and more matters more
   */
  setPriority(voice: i32, priority: i32): void {
    const v = this.find(voice)
    if (v !== null) {
      v.priority = priority
    }
  }

  /**
   * Move a voice to another bus. Do it straight after the play, because the
   * change is at once.
   *
   * @param voice what a play answered
   * @param bus one of `SOUND_EFFECTS`, `SOUND_AMBIENCE`, `SOUND_MUSIC` and
   *   `SOUND_INTERFACE`; any other is ignored
   */
  setBus(voice: i32, bus: i32): void {
    const v = this.find(voice)
    if (v !== null && bus >= 0 && bus < BUSES) {
      v.bus = bus
    }
  }

  /**
   * Stop a voice. It dies away in 5 ms, and its handle is dead at once.
   *
   * @param voice what a play answered
   */
  stop(voice: i32): void {
    const v = this.find(voice)
    if (v !== null) {
      v.stopping = true
    }
  }

  /**
   * Give a live voice more to play.
   *
   * A voice that runs out dies away until it is given more, so keep it ahead:
   * push what the next `mix` takes, before it.
   *
   * @param voice what `playLive` answered
   * @param block the samples, one channel
   * @param frames how many of them to take
   * @returns how many were taken: fewer than `frames` when `block` is shorter
   *   or the voice has 4,096 waiting, and 0 for a voice that is not live
   */
  pushLive(voice: i32, block: readonly f32[], frames: i32): i32 {
    const ring = this.ringOf(this.find(voice))
    if (ring === null) {
      return 0
    }
    const { samples, count, first } = ring
    if (count < 0 || count > SOUND_LIVE_FRAMES || first < 0 || first > SOUND_LIVE_FRAMES) {
      return 0
    }
    const room: i32 = Math.min(SOUND_LIVE_FRAMES - count, Math.min(frames, toI32(block.length)))
    let to: i32 = first + count
    if (to >= SOUND_LIVE_FRAMES) {
      to -= SOUND_LIVE_FRAMES
    }
    let taken: i32 = 0
    while (
      taken >= 0 &&
      taken < SOUND_LIVE_FRAMES &&
      taken < room &&
      taken < toI32(block.length) &&
      to >= 0 &&
      to < toI32(samples.length)
    ) {
      samples[to] = clean(block[taken])
      taken += 1
      to = to + 1 < SOUND_LIVE_FRAMES ? to + 1 : 0
    }
    if (taken < 0 || taken > SOUND_LIVE_FRAMES) {
      return 0
    }
    ring.count = count + taken
    return taken
  }

  /**
   * How many frames a live voice has been given and has not played.
   *
   * @param voice what `playLive` answered
   * @returns 0 to 4,096, and 0 for a voice that is not live
   */
  liveHeld(voice: i32): i32 {
    const ring = this.ringOf(this.find(voice))
    return ring === null ? 0 : ring.count
  }

  /**
   * Bring a bus to a volume.
   *
   * @param bus one of the four; any other is ignored
   * @param volume its gain, 0 to 1,000; each starts at 1
   * @param frames how long it takes; less than a block of 128 is a block
   */
  fadeBus(bus: i32, volume: f64, frames: f64): void {
    if (bus >= 0 && bus < toI32(this.buses.length)) {
      this.buses[bus].volume.go(within(volume, 0.0, GAIN_LIMIT, 0.0), within(frames, 0.0, LATEST, 0.0))
    }
  }

  /**
   * Bring a layer of the music to a gain. The notes that sound already go with
   * it.
   *
   * @param layer the layer, 0 to 15; any other is ignored
   * @param gain its gain, 0 to 1,000; each starts at 1
   * @param frames how long it takes; less than a block of 128 is a block
   */
  fadeLayer(layer: i32, gain: f64, frames: f64): void {
    if (layer >= 0 && layer < toI32(this.layers.length)) {
      this.layers[layer].go(within(gain, 0.0, GAIN_LIMIT, 0.0), within(frames, 0.0, LATEST, 0.0))
    }
  }

  /**
   * Turn a bus down while another is loud, as music goes down under a fight.
   * It is all the way down when the other peaks at a tenth of full scale. Most
   * of the way down takes about 30 ms, and most of the way back about a second.
   *
   * @param bus the bus that is turned down
   * @param under the bus it goes down under; `bus` itself, or a number that is
   *   no bus, ends the duck
   * @param depth how much of its gain goes, 0 for none to 1 for all
   */
  duck(bus: i32, under: i32, depth: f64): void {
    if (bus >= 0 && bus < toI32(this.buses.length)) {
      const b = this.buses[bus]
      b.under = under !== bus && under >= 0 && under < BUSES ? under : -1
      b.depth = within(depth, 0.0, 1.0, 0.0)
    }
  }

  /**
   * Mix what comes next, and move the clock on by it.
   *
   * @param out the block that is written: left, right, left, right, each
   *   between -1 and 1. Up to 0.8 it is the plain sum, and above that it is
   *   bent so that it never passes 1
   * @param frames how many frames of two samples; any number, though 128 at a
   *   time is best. It costs least, and a voice's new volume or place is
   *   reached across one call or 128 frames, whichever is shorter, so a change
   *   in a much smaller call is a sharper one. No more are mixed than `out`
   *   holds
   */
  mix(out: Float32Array, frames: i32): void {
    const all: i32 = Math.min(frames, toI32(out.length) >> 1)
    let done: i32 = 0
    while (done >= 0 && done < all && done < LARGEST_BANK && all <= LARGEST_BANK) {
      const left: i32 = all - done
      const n: i32 = left < BLOCK ? left : BLOCK
      if (n < 1 || n > BLOCK) {
        return
      }
      this.block(n)
      const { mixLeft, mixRight } = this
      for (
        let i: i32 = 0;
        i < n && i < BLOCK && i < toI32(mixLeft.length) && i < toI32(mixRight.length);
        i++
      ) {
        const to: i32 = (done + i) * 2
        if (to >= 0 && to < toI32(out.length) - 1) {
          out[to] = mixLeft[i]
          out[to + 1] = mixRight[i]
        }
      }
      done += n
    }
  }

  /** Mix one block of `n` frames, 1 to 128, into `mixLeft` and `mixRight`. */
  private block(n: i32): void {
    const frames = toF64(n)
    const buses = this.buses
    this.place.step(frames)
    this.forward.step(frames)
    this.up.step(frames)
    this.face()
    for (const layer of this.layers) {
      layer.step(frames)
    }
    for (const b of buses) {
      b.volume.step(frames)
      if (!b.silent) {
        hush(b.left)
        hush(b.right)
        hush(b.send)
        b.silent = true
      }
    }
    // Backwards, because one that ends is replaced by the last.
    for (let i: i32 = toI32(this.live.length) - 1; i >= 0; i--) {
      if (i < this.liveCount) {
        this.advance(this.live[i], i, frames)
      }
    }
    this.choose(frames)
    const surface = this.reverb.surface(n)
    const echoing = surface > 0.0 || this.echoes.busy()
    if (echoing) {
      this.seatEchoes(surface)
    }
    for (const s of this.slots) {
      if (s.voice >= 0) {
        this.render(s, n)
      }
    }
    if (echoing) {
      this.addEchoes(n)
    }
    for (let i: i32 = 0; i < this.liveCount; i++) {
      if (i < toI32(this.live.length)) {
        this.settle(this.live[i], n)
      }
    }
    this.clock += frames
    this.finish(n)
  }

  /** Settle which voices give echoes in this block: the loudest that are heard. */
  private seatEchoes(surface: f64): void {
    const { echoes, slots } = this
    echoes.hear(this.place.x, this.place.y, this.place.z, this.rx, this.ry, this.rz, surface)
    for (const s of slots) {
      const index: i32 = s.voice
      if (index >= 0 && index < toI32(this.voices.length) && s.echo >= 0) {
        const v = this.voices[index]
        if (surface <= 0.0 || !echoes.keep(s.echo, index, v.age, v.loud, v.bus)) {
          s.echo = -1
        }
      }
    }
    if (surface <= 0.0) {
      return
    }
    let starting = false
    for (let i: i32 = 0; i <= ECHO_VOICES; i++) {
      let best: i32 = -1
      let loud: f64 = 0.0
      for (let k: i32 = 0; k < toI32(slots.length); k++) {
        const s = slots[k]
        const index: i32 = s.voice
        if (index >= 0 && index < toI32(this.voices.length) && s.echo < 0) {
          const v = this.voices[index]
          if (v.kind !== NOTE && v.loud > loud && !(starting && v.from > 0.0)) {
            best = k
            loud = v.loud
          }
        }
      }
      if (best < 0 || best >= toI32(slots.length)) {
        return
      }
      const s = slots[best]
      const index: i32 = s.voice
      if (index < 0 || index >= toI32(this.voices.length)) {
        return
      }
      const v = this.voices[index]
      const seat = echoes.sit(index, v.age, loud, v.from > 0.0, v.bus)
      if (seat >= 0) {
        s.echo = seat
      } else if (starting || v.from <= 0.0) {
        // The rest are no louder.
        return
      } else {
        // A sound that starts now can have a seat that one under way cannot.
        starting = true
      }
    }
  }

  /** Add every echo to the bus of its voice, which may have ended. */
  private addEchoes(n: i32): void {
    const { buses, echoes } = this
    for (let seat: i32 = 0; seat < ECHO_SEATS; seat++) {
      const bus: i32 = echoes.bus(seat)
      if (bus >= 0 && bus < toI32(buses.length)) {
        const b = buses[bus]
        b.silent = false
        echoes.add(seat, b.left, b.right, n)
      }
    }
    echoes.turn(n)
  }

  /** Work out where a voice is from the listener. */
  private sight(v: Voice): void {
    if (v.kind === NOTE) {
      return
    }
    const x = v.at.x - this.place.x
    const y = v.at.y - this.place.y
    const z = v.at.z - this.place.z
    v.right = x * this.rx + y * this.ry + z * this.rz
    v.up = x * this.ux + y * this.uy + z * this.uz
    v.behind = x * this.bx + y * this.by + z * this.bz
    v.far = Math.sqrt(x * x + y * y + z * z)
  }

  /**
   * Bring a voice to the end of the block: where it is, how loud it is, and
   * what part of its sound the block has. One that is over leaves the list,
   * where it is at `listed`.
   */
  private advance(index: i32, listed: i32, frames: f64): void {
    if (index < 0 || index >= toI32(this.voices.length)) {
      return
    }
    const v = this.voices[index]
    v.at.step(frames)
    this.sight(v)
    const { sound, layer } = v
    let peak: f64 = 1.0
    let over = false
    const ring = this.ringOf(v)
    if (ring !== null) {
      v.to = v.from + Math.min(frames, toF64(ring.count))
      v.wanted = v.to > v.from
    } else if (sound >= 0 && sound < toI32(this.sounds.length)) {
      const s = this.sounds[sound]
      const natural = frames * v.rate
      const travel = this.travelOf(v)
      const waiting = this.clock < v.start
      if (waiting) {
        v.head = Math.min(travel, this.lead)
      }
      const place = this.clock + frames - v.start - travel
      let to = (place + v.head) * v.rate - v.back
      if (Math.abs(to - v.from - natural) > natural * 0.5) {
        if (waiting) {
          // It has not left yet, so it has the whole of the new way to go.
          v.from = to - natural
        } else {
          to = v.from + natural
          v.head = (to + v.back) / v.rate - place
        }
      }
      v.to = to
      peak = toF64(s.peak)
      over = s.loop < 0 && v.from >= toF64(s.length) + RUN_OUT * v.rate
      v.wanted = to > -2.0
    }
    const fall: f64 = v.kind === NOTE ? 1.0 : 1.0 / Math.max(v.far, 1.0)
    let gain = v.volume * fall * v.hidden
    if (layer >= 0 && layer < toI32(this.layers.length)) {
      gain *= this.layers[layer].value()
    }
    v.gain = gain
    const bus: i32 = v.bus
    v.loud = bus >= 0 && bus < toI32(this.buses.length) ? gain * peak * this.buses[bus].volume.value() : 0.0
    // A voice that has a slot keeps it a little longer than it takes to get one.
    if (v.loud < (v.slot >= 0 ? FAINT * 0.5 : FAINT) || v.stopping) {
      v.wanted = false
    }
    if (over || (v.stopping && v.slot < 0)) {
      this.end(v, index, listed)
    }
  }

  /** Take a voice off the list, and free what it holds. */
  private end(v: Voice, index: i32, listed: i32): void {
    const { liveCount: count, live } = this
    const slot: i32 = v.slot
    if (slot >= 0 && slot < toI32(this.slots.length)) {
      this.slots[slot].voice = -1
    }
    const ring = this.ringOf(v)
    if (ring !== null) {
      ring.taken = false
    }
    v.playing = false
    // The handles that are out are for the voice that was here.
    const age: i32 = v.age
    v.age = age >= 0 && age < LAST_AGE ? age + 1 : 0
    if (count < 1 || count > SOUND_VOICES) {
      return
    }
    const last: i32 = count - 1
    if (last < toI32(live.length) && listed >= 0 && listed < toI32(live.length)) {
      live[listed] = live[last]
      live[last] = index
      this.liveCount = last
    }
  }

  /**
   * How loud a voice that is not heard counts as. One that has been heard has
   * to be a good deal louder than the one it replaces, or two that are much
   * the same would take turns. One that never has takes no turn from it.
   */
  private claim(v: Voice): f64 {
    return v.met ? v.loud / 1.5 : v.loud
  }

  /** Whether voice `a`, which is not heard, is to be heard in place of `b`. */
  private beats(a: Voice, b: Voice): boolean {
    return a.priority > b.priority || (a.priority === b.priority && this.claim(a) > b.loud)
  }

  /** Give the slots to the voices that matter most. */
  private choose(frames: f64): void {
    const slots = this.slots
    let heard: i32 = 0
    for (const s of slots) {
      const index: i32 = s.voice
      if (index >= 0 && index < toI32(this.voices.length) && !s.leaving) {
        if (!this.voices[index].wanted) {
          s.leaving = true
        } else if (heard < SLOTS) {
          heard += 1
        }
      }
    }
    // One that had nothing to say, and has again, stays when there is room.
    for (const s of slots) {
      const index: i32 = s.voice
      if (s.leaving && heard < SOUND_HEARD && index >= 0 && index < toI32(this.voices.length)) {
        if (this.voices[index].wanted) {
          s.leaving = false
          s.fade = 1.0
          heard += 1
        }
      }
    }
    let swaps: i32 = 0
    let full = true
    while (swaps < SWAPS) {
      const free = this.freeSlot()
      if (free < 0 || free >= toI32(slots.length)) {
        break
      }
      full = false
      const next = this.loudest()
      if (next < 0 || next >= toI32(this.voices.length)) {
        break
      }
      const v = this.voices[next]
      if (heard < SOUND_HEARD) {
        heard += 1
      } else {
        const last = this.quietest()
        if (last < 0 || last >= toI32(slots.length)) {
          break
        }
        const loser: i32 = slots[last].voice
        if (loser < 0 || loser >= toI32(this.voices.length) || !this.beats(v, this.voices[loser])) {
          break
        }
        slots[last].leaving = true
        swaps += 1
      }
      this.seat(slots[free], free, v, next)
      full = true
    }
    this.heardCount = heard
    if (full) {
      this.hold(frames, heard)
    }
  }

  /**
   * Keep back the voices that start in this block, and that would be heard if
   * the ones giving way were gone: they start a block later, and keep their
   * attack. One that repeats is not kept back, because it may have others to
   * keep time with.
   */
  private hold(frames: f64, heard: i32): void {
    let last: i32 = -1
    if (heard >= SOUND_HEARD) {
      last = this.quietest()
    }
    const loser: i32 = last >= 0 && last < toI32(this.slots.length) ? this.slots[last].voice : -1
    for (let i: i32 = 0; i < this.liveCount && i < toI32(this.live.length); i++) {
      const at: i32 = this.live[i]
      if (at < 0 || at >= toI32(this.voices.length)) {
        continue
      }
      const v = this.voices[at]
      const sound: i32 = v.sound
      if (!v.wanted || v.slot >= 0 || v.from > 0.0 || v.kind === LIVE) {
        continue
      }
      if (sound < 0 || sound >= toI32(this.sounds.length) || this.sounds[sound].loop >= 0) {
        continue
      }
      if (loser < 0 || loser >= toI32(this.voices.length) || this.beats(v, this.voices[loser])) {
        v.head -= frames
        v.to = v.from
      }
    }
  }

  /** The voice that most ought to be heard and is not, or -1. */
  private loudest(): i32 {
    let best: i32 = -1
    let priority: i32 = 0
    let loud: f64 = 0.0
    for (let i: i32 = 0; i < this.liveCount && i < toI32(this.live.length); i++) {
      const at: i32 = this.live[i]
      if (at >= 0 && at < toI32(this.voices.length)) {
        const v = this.voices[at]
        if (v.wanted && v.slot < 0) {
          // By what `beats` goes by, so that when this one takes no place none does.
          const claim = this.claim(v)
          if (best < 0 || v.priority > priority || (v.priority === priority && claim > loud)) {
            best = at
            priority = v.priority
            loud = claim
          }
        }
      }
    }
    return best
  }

  /** The slot whose voice matters least, of those that are not leaving, or -1. */
  private quietest(): i32 {
    let best: i32 = -1
    let priority: i32 = 0
    let loud: f64 = 0.0
    for (let i: i32 = 0; i < toI32(this.slots.length); i++) {
      const s = this.slots[i]
      const at: i32 = s.voice
      if (!s.leaving && at >= 0 && at < toI32(this.voices.length)) {
        const v = this.voices[at]
        if (best < 0 || v.priority < priority || (v.priority === priority && v.loud < loud)) {
          best = i
          priority = v.priority
          loud = v.loud
        }
      }
    }
    return best
  }

  /** A slot with no voice, or -1. */
  private freeSlot(): i32 {
    for (let i: i32 = 0; i < toI32(this.slots.length); i++) {
      const s = this.slots[i]
      if (s.voice < 0) {
        return i
      }
    }
    return -1
  }

  /** Give slot `s`, the one at `slot`, to voice `v`, the one at `index`. */
  private seat(s: Slot, slot: i32, v: Voice, index: i32): void {
    s.voice = index
    v.slot = slot
    v.met = true
    s.leaving = false
    s.fresh = true
    s.fade = 1.0
    s.held = 0.0
    s.echo = -1
    // One that starts now starts as loud as it is. One that is under way
    // comes in across the block.
    s.gain = v.from > 0.0 ? 0.0 : toF32(v.gain)
    hush(s.tail)
    s.leftEar.reset()
    s.rightEar.reset()
  }

  /** Add a voice that is heard to its bus. */
  private render(s: Slot, n: i32): void {
    const line = this.line
    const { tail, voice: index } = s
    if (index < 0 || index >= toI32(this.voices.length) || n < 1 || n > BLOCK) {
      return
    }
    const v = this.voices[index]
    const sound: i32 = v.sound
    for (let i: i32 = 0; i <= toI32(tail.length) - 4 && i <= toI32(line.length) - 4; i += 4) {
      store(loadF32x4(tail, i), line, i)
    }
    if (v.kind === LIVE) {
      this.drain(v, n)
    } else if (sound >= 0 && sound < toI32(this.sounds.length)) {
      const back = readSound(this.bank, this.sounds[sound], v.from, (v.to - v.from) / toF64(n), line, n)
      v.back += back
      v.to -= back
    }
    if (s.leaving) {
      s.fade = Math.max(s.fade - toF32(n) / GIVE_WAY, 0.0)
    }
    const slow: f64 = v.kind === NOTE ? 0.0 : DULLNESS * (Math.sqrt(Math.max(v.far, 1.0)) - 1.0 + v.dull)
    const open: f32 = toF32(1.0 / (1.0 + slow))
    if (s.fresh) {
      s.open = open
    }
    dullen(line, s, open, toF32(v.gain) * s.fade, n)
    if (s.echo >= 0) {
      this.echoes.aim(s.echo, v.at.x, v.at.y, v.at.z)
      this.echoes.feed(s.echo, line, LINE_AT, n)
    }
    const share: f32 = toF32(v.kind === NOTE ? v.send : (v.send * v.far) / (v.far + NEAR_ROOM))
    const bus: i32 = v.bus
    if (bus >= 0 && bus < toI32(this.buses.length)) {
      const b = this.buses[bus]
      b.silent = false
      const sent: f32 = s.fresh ? share : s.send
      if (this.reverb.open() && (sent > 0.0 || share > 0.0)) {
        pour(b.send, line, LINE_AT, sent, share, n)
      }
      if (v.kind !== NOTE && this.useEars) {
        s.rightEar.aim(this.ears, v.right, v.up, v.behind)
        s.leftEar.aim(this.ears, -v.right, v.up, v.behind)
        s.rightEar.add(line, LINE_AT, b.right, n)
        s.leftEar.add(line, LINE_AT, b.left, n)
      } else {
        // Nearer than a metre a sound moves to the middle, so that one that
        // goes through the listener does not leap across.
        const pan = v.kind === NOTE ? v.pan : v.right / Math.max(v.far, 1.0)
        const left: f32 = toF32(Math.sqrt(Math.max(1.0 - pan, 0.0) * 0.5))
        const right: f32 = toF32(Math.sqrt(Math.max(1.0 + pan, 0.0) * 0.5))
        pour(b.left, line, LINE_AT, s.fresh ? left : s.panLeft, left, n)
        pour(b.right, line, LINE_AT, s.fresh ? right : s.panRight, right, n)
        s.panLeft = left
        s.panRight = right
      }
    }
    s.send = share
    s.fresh = false
    for (let i: i32 = 0; i < EAR_HISTORY && i <= toI32(tail.length) - 4; i += 4) {
      const at: i32 = n + i
      if (at <= toI32(line.length) - 4) {
        store(loadF32x4(line, at), tail, i)
      }
    }
    if (s.leaving && s.fade <= 0.0) {
      s.voice = -1
      v.slot = -1
    }
  }

  /** Close a voice's block, so the next starts where it ended. */
  private settle(index: i32, n: i32): void {
    if (index < 0 || index >= toI32(this.voices.length)) {
      return
    }
    const v = this.voices[index]
    if (v.kind !== LIVE) {
      v.from = v.to
    } else if (v.from < v.to) {
      // One that is not heard loses its samples all the same: they were for now.
      this.drain(v, n)
    }
  }

  /** Take a live voice's block out of its ring, into the line. */
  private drain(v: Voice, n: i32): void {
    const ring = this.ringOf(v)
    if (ring !== null) {
      readRing(ring, this.line, n)
    }
    v.from = v.to
  }

  /** Put the buses together, and hold the mix below full scale. */
  private finish(n: i32): void {
    const { buses, mixLeft, mixRight, mixSend } = this
    const frames = toF64(n)
    hush(mixLeft)
    hush(mixRight)
    hush(mixSend)
    for (const b of buses) {
      // No more than a full duck needs, or one after a loud sound would hold
      // on for as long as the sound takes to fade from there.
      const raw: f32 = b.silent ? 0.0 : Math.max(peakOf(b.left, n), peakOf(b.right, n))
      const peak = Math.min(toF64(raw) * b.volume.value(), DUCK_FULL)
      b.level += ((peak - b.level) * frames) / (frames + (peak > b.level ? DUCK_CLOSE : DUCK_OPEN))
    }
    const veil: f32 = this.veil
    const step: f32 = toF32(n) / toF32(BLOCK)
    const same = this.useEars === this.wantEars
    this.veil = same ? Math.min(veil + step, 1.0) : Math.max(veil - step, 0.0)
    const open = this.reverb.open()
    for (const b of buses) {
      const under: i32 = b.under
      let gain = b.volume.value()
      if (under >= 0 && under < toI32(buses.length)) {
        gain *= 1.0 - (b.depth * buses[under].level) / DUCK_FULL
      }
      const to: f32 = toF32(gain) * this.veil
      if (!b.silent) {
        pour(mixLeft, b.left, 0, b.gain, to, n)
        pour(mixRight, b.right, 0, b.gain, to, n)
        if (open) {
          pour(mixSend, b.send, 0, b.gain, to, n)
        }
      }
      b.gain = to
    }
    this.reverb.add(mixSend, mixLeft, mixRight, n)
    limit(mixLeft)
    limit(mixRight)
    if (!same && this.veil <= 0.0) {
      this.useEars = this.wantEars
      for (const s of this.slots) {
        s.leftEar.reset()
        s.rightEar.reset()
        s.fresh = true
      }
    }
  }
}
