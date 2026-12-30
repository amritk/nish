// `nish/sound/room`, measured, by itself and through `nish/sound/mixer`: how
// long each tail takes to die away, when and on which side each echo arrives,
// and what a change of room leaves in the sound. Each check is for one feature
// and fails with that feature taken out.
//
// Compiled with `--deny-panics`, which refuses a call that could stop the
// program: this file calls every export, so it is also the proof that none can.
import {
  SOUND_AMBIENCE,
  SOUND_EFFECTS,
  SOUND_INTERFACE,
  SOUND_NOW,
  SOUND_RATE,
  SoundWorld,
} from "nish/sound/mixer"
import { ECHO_SEATS, ECHO_VOICES, Echoes, Reverb, Room, ROOM_WALLS, roomSeconds } from "nish/sound/room"
import { Suite } from "nish/testing"
import { badSamples, bandDb, loudnessDb, peakOf, sampleAt, spectrum } from "../sound_measure"

const BLOCK: i32 = 128
/** Two sides of a block. */
const PAIRS: i32 = 256
const TURN: f64 = 6.283185307179586
/** The speed of sound, in metres a second. */
const SPEED: f64 = 343.0
const ZERO: f64 = 0.0
const NAN: f64 = ZERO / ZERO
const INFINITE: f64 = 1.0 / ZERO
/** A ground so far down that it is not heard. */
const NO_GROUND: f64 = -10000.0

/** An array of `n` samples of silence. */
const quiet = (n: i32): f32[] => {
  if (n < 0) {
    return []
  }
  const xs = new Array<f32>(n)
  xs.fill(0.0)
  return xs
}

/** `a + b`, held to the largest and smallest `i32`. */
const plus = (a: i32, b: i32): i32 => toI32(toF64(a) + toF64(b))

/** Set `xs[i]`, unless it is past either end. */
const set = (xs: f32[], i: i32, x: f64): void => {
  if (i >= 0 && i < toI32(xs.length)) {
    xs[i] = toF32(x)
  }
}

/** Samples `from` to `from + n` of `xs`. */
const cut = (xs: readonly f32[], from: i32, n: i32): f32[] => {
  const out = quiet(n)
  for (let i: i32 = 0; i < n; i++) {
    set(out, i, sampleAt(xs, plus(from, i)))
  }
  return out
}

/** A single sample of `level`, and silence after it: `n` samples. */
const click = (n: i32, level: f64): f32[] => {
  const xs = quiet(n)
  set(xs, 0, level)
  return xs
}

/** `n` samples of a sine. */
const tone = (n: i32, hz: f64, level: f64): f32[] => {
  const xs = quiet(n)
  for (let i: i32 = 0; i < n; i++) {
    set(xs, i, level * Math.sin((TURN * hz * toF64(i)) / toF64(SOUND_RATE)))
  }
  return xs
}

/** The largest difference between two takes, from a sample on. */
const apart = (a: readonly f32[], b: readonly f32[], from: i32): f64 => {
  let most: f64 = 0.0
  for (let i: i32 = Math.max(from, 0); i < toI32(a.length); i++) {
    most = Math.max(most, Math.abs(sampleAt(a, i) - sampleAt(b, i)))
  }
  return most
}

/**
 * The worst click beside a steady tone, between samples `from` and `to`. A
 * tone of pitch `hz` is `2 * cos(w)` times its last sample less the one before
 * it, exactly, so what is left over is not the tone.
 */
const beside = (xs: readonly f32[], hz: f64, from: i32, to: i32): f64 => {
  const turn = 2.0 * Math.cos((TURN * hz) / toF64(SOUND_RATE))
  let worst: f64 = 0.0
  for (let i: i32 = Math.max(from, 2); i < to; i++) {
    const guess = turn * sampleAt(xs, plus(i, -1)) - sampleAt(xs, plus(i, -2))
    worst = Math.max(worst, Math.abs(sampleAt(xs, i) - guess))
  }
  return worst
}

/** The energy between samples `from` and `to`. */
const energy = (xs: readonly f32[], from: i32, to: i32): f64 => {
  let total: f64 = 0.0
  for (let i: i32 = from; i < to; i++) {
    total += sampleAt(xs, i) * sampleAt(xs, i)
  }
  return total
}

/** The middle of the energy between samples `from` and `to`: when a click arrives, to a part of a sample. */
const arrival = (xs: readonly f32[], from: i32, to: i32): f64 => {
  let total: f64 = 0.0
  for (let i: i32 = from; i < to; i++) {
    total += sampleAt(xs, i) * sampleAt(xs, i) * toF64(i)
  }
  return total / Math.max(energy(xs, from, to), 1.0e-30)
}

/** A ratio of energies in dB. */
const energyDb = (a: f64, b: f64): f64 => (10.0 * Math.log(Math.max(a, 1.0e-30) / Math.max(b, 1.0e-30))) / Math.log(10.0)

/**
 * How much of a sound is further from 0 than its own mean power. Noise has
 * 0.3173 there, and a tail of single clicks has far less.
 */
const strewn = (xs: readonly f32[]): f64 => {
  const n = toF64(toI32(xs.length))
  const mean = energy(xs, 0, toI32(xs.length)) / Math.max(n, 1.0)
  let over: f64 = 0.0
  for (let i: i32 = 0; i < toI32(xs.length); i++) {
    over += sampleAt(xs, i) * sampleAt(xs, i) > mean ? 1.0 : 0.0
  }
  return over / Math.max(n, 1.0)
}

/** What a reverb adds, a side to an array. */
class Tail {
  readonly reverb: Reverb = new Reverb()
  readonly left: f32[]
  readonly right: f32[]
  private readonly send: f32[] = quiet(BLOCK)
  private readonly l: f32[] = quiet(BLOCK)
  private readonly r: f32[] = quiet(BLOCK)
  private at: i32 = 0

  constructor(frames: i32) {
    this.left = quiet(frames)
    this.right = quiet(frames)
  }

  /** Send samples of `xs` from its start, and silence past its end, until there are `frames`. */
  until(xs: readonly f32[], frames: i32): void {
    let from: i32 = 0
    while (this.at < frames) {
      for (let i: i32 = 0; i < BLOCK; i++) {
        set(this.send, i, sampleAt(xs, plus(from, i)))
        set(this.l, i, 0.0)
        set(this.r, i, 0.0)
      }
      this.reverb.add(this.send, this.l, this.r, BLOCK)
      for (let i: i32 = 0; i < BLOCK; i++) {
        set(this.left, plus(this.at, i), sampleAt(this.l, i))
        set(this.right, plus(this.at, i), sampleAt(this.r, i))
      }
      from = plus(from, BLOCK)
      this.at = plus(this.at, BLOCK)
    }
  }
}

/** The tail of a room that has just been come to, in silence so far. */
const tailIn = (room: Room, frames: i32): Tail => {
  const tail = new Tail(frames)
  tail.reverb.change(room, 0.0)
  tail.until([], BLOCK * 2)
  return tail
}

/** What a world plays, a side to an array. */
class Take {
  readonly left: f32[]
  readonly right: f32[]
  private readonly out: Float32Array = new Float32Array(PAIRS)
  private at: i32 = 0

  constructor(frames: i32) {
    this.left = quiet(frames)
    this.right = quiet(frames)
  }

  /** Take blocks of 128 until there are `frames`. */
  until(world: SoundWorld, frames: i32): void {
    const out = this.out
    while (this.at < frames) {
      world.mix(out, BLOCK)
      for (let i: i32 = 0; i < BLOCK; i++) {
        const from: i32 = i * 2
        if (from >= 0 && from < toI32(out.length) - 1) {
          set(this.left, plus(this.at, i), toF64(out[from]))
          set(this.right, plus(this.at, i), toF64(out[from + 1]))
        }
      }
      this.at = plus(this.at, BLOCK)
    }
  }
}

/** The name of a room, for a check. */
const nameOf = (room: Room): string => {
  switch (room) {
    case Room.OpenGround:
      return "open ground"
    case Room.Street:
      return "a street"
    case Room.SmallRoom:
      return "a small room"
    case Room.Hall:
      return "a hall"
    case Room.Tunnel:
      return "a tunnel"
    case Room.Container:
      return "a metal container"
    default:
      return "no room"
  }
}

/** The samples a decay is measured over at a time. */
const WIDTH: i32 = 8192

/** The seconds a tail takes to fall by 60 dB between two pitches, from what is left in two stretches of it. */
const fallTime = (xs: readonly f32[], seconds: f64, low: f64, high: f64): f64 => {
  const a: i32 = toI32(seconds * 0.1 * toF64(SOUND_RATE))
  const b: i32 = toI32(seconds * 0.7 * toF64(SOUND_RATE))
  const early = bandDb(spectrum(cut(xs, a, WIDTH), 0), SOUND_RATE, low, high)
  const late = bandDb(spectrum(cut(xs, b, WIDTH), 0), SOUND_RATE, low, high)
  return (60.0 * (toF64(b) - toF64(a))) / ((early - late) * toF64(SOUND_RATE))
}

/** A click in a room: how long the tail lasts, and that it only dies away. */
const tailOf = (t: Suite, room: Room): void => {
  const seconds = roomSeconds(room)
  const name = nameOf(room)
  const tail = tailIn(room, toI32(toF64(SOUND_RATE) * (seconds * 3.5 + 0.5)))
  const frames: i32 = toI32(tail.left.length)
  tail.until(click(1, 1.0), frames)
  t.nearF64(`${name}: the tail falls by 60 dB in the time it says, on the left`, fallTime(tail.left, seconds, 700.0, 1400.0), seconds, seconds * 0.1)
  t.nearF64("and on the right", fallTime(tail.right, seconds, 700.0, 1400.0), seconds, seconds * 0.1)
  t.ok("its highs fall sooner", fallTime(tail.left, seconds, 6000.0, 9000.0) < seconds * 0.9)
  // From the first stretch on, each is quieter than the one before it.
  let grows: f64 = 0.0
  for (let i: i32 = WIDTH; i <= plus(frames, -WIDTH); i = plus(i, WIDTH)) {
    const now = loudnessDb(tail.left, i, plus(i, WIDTH))
    if (now > loudnessDb(tail.left, plus(i, -WIDTH), i) && energy(tail.left, i, plus(i, WIDTH)) > 0.0) {
      grows += 1.0
    }
  }
  t.nearF64("it never grows", grows, 0.0, 0.0)
  t.ok("and it ends", peakOf(cut(tail.left, plus(frames, -BLOCK), BLOCK)) === 0.0)
}

/** The tail of every room. */
const tails = (t: Suite): void => {
  const rooms: readonly Room[] = [
    Room.OpenGround,
    Room.Street,
    Room.SmallRoom,
    Room.Hall,
    Room.Tunnel,
    Room.Container,
  ]
  for (const room of rooms) {
    tailOf(t, room)
  }
  t.ok("no room has no tail", roomSeconds(Room.None) === 0.0)
}

/** How a tail is made. */
const spread = (t: Suite): void => {
  const tail = new Tail(48000)
  tail.until(tone(48000, 500.0, 1.0), 4800)
  t.ok("a reverb in no room adds nothing", peakOf(tail.left) === 0.0 && !tail.reverb.open())
  const hall = new Tail(24000)
  hall.reverb.change(Room.Hall, 0.0)
  t.ok("it is open from when a room is asked for", hall.reverb.open())
  hall.until([], 256)
  hall.until(click(1, 1.0), 24000)
  let both: f64 = 0.0
  for (let i: i32 = 0; i < 24000; i++) {
    both += sampleAt(hall.left, i) * sampleAt(hall.right, i)
  }
  const alike = both / Math.sqrt(energy(hall.left, 0, 24000) * energy(hall.right, 0, 24000))
  t.ok("the two sides of a tail have little in common", Math.abs(alike) < 0.25)
  t.nearF64("and are as loud", energyDb(energy(hall.left, 0, 24000), energy(hall.right, 0, 24000)), 0.0, 1.0)
  // A click is mostly highs, and those fall sooner: that is the 5 dB.
  t.nearF64("the tail of a hall has the loudness it should", energyDb(energy(hall.left, 0, 24000), 1.0), -5.2, 1.0)
  t.ok("it is close to noise after a tenth of a second", strewn(cut(hall.left, 4800, 2400)) > 0.23)
  // A tail that is one pitch rings: in this band no 50 Hz has much more than its share.
  const power = spectrum(cut(hall.left, 4800, 16384), 0)
  const whole = bandDb(power, SOUND_RATE, 500.0, 1500.0)
  let worst: f64 = -100.0
  for (let i: i32 = 0; i < 20; i++) {
    const low = 500.0 + 50.0 * toF64(i)
    worst = Math.max(worst, bandDb(power, SOUND_RATE, low, low + 50.0) - whole)
  }
  t.ok("no pitch stands out of a hall", worst < -7.0)
}

/** The rooms, from one to another while a tone sounds. */
const changed = (from: Room, to: Room, seconds: f64): f64 => {
  const tail = tailIn(from, 96000)
  const hum = tone(95000, 500.0, 0.5)
  // As a tone that starts is a click itself.
  for (let i: i32 = 0; i < 4800; i++) {
    set(hum, i, (sampleAt(hum, i) * toF64(i)) / 4800.0)
  }
  tail.until(hum, 40064)
  tail.reverb.change(to, seconds)
  tail.until(cut(hum, 39808, 55000), 90112)
  return Math.max(beside(tail.left, 500.0, 24000, 90000), beside(tail.right, 500.0, 24000, 90000))
}

/** A change of room while sounds play. */
const changes = (t: Suite): void => {
  t.ok("a change over half a second has no click over -60 dB, hall to container", changed(Room.Hall, Room.Container, 0.5) < 0.001)
  t.ok("nor street to tunnel", changed(Room.Street, Room.Tunnel, 0.5) < 0.001)
  t.ok("nor into no room", changed(Room.Hall, Room.None, 0.5) < 0.001)
  t.ok("nor out of it", changed(Room.None, Room.Hall, 0.5) < 0.001)

  const tail = tailIn(Room.Tunnel, 200000)
  t.nearF64("a tunnel gives back three quarters", tail.reverb.surface(0), 0.75, 0.000001)
  tail.reverb.change(Room.OpenGround, 0.5)
  tail.reverb.change(Room.SmallRoom, 0.5)
  tail.until([], 256 + 96 * BLOCK)
  t.nearF64("only the last change asked for starts, and is half way at half its time", tail.reverb.surface(0), 0.6, 0.01)
  tail.reverb.change(Room.Hall, 0.0)
  tail.until([], 256 + 97 * BLOCK)
  t.nearF64("one asked for during it waits", tail.reverb.surface(0), 0.6, 0.01)
  tail.until([], 256 + 200 * BLOCK)
  t.nearF64("and then comes", tail.reverb.surface(0), 0.55, 0.000001)
  tail.until(tone(4800, 500.0, 1.0), 40064)
  tail.reverb.change(Room.None, 0.0)
  tail.until([], 40064 + BLOCK)
  t.ok("a tail is over with its room", !tail.reverb.open())
  tail.until([], 48000)
  t.ok("and leaves silence", peakOf(cut(tail.left, 47000, 1000)) === 0.0)
}

/** A quiet click in a hall, which a loud tone may have filled before the room was left. */
const again = (used: boolean): Tail => {
  const tail = tailIn(Room.Hall, 280000)
  tail.until(used ? tone(20000, 500.0, 1.0) : [], 24064)
  tail.reverb.change(Room.None, 0.0)
  tail.until([], 240000)
  tail.reverb.change(Room.Hall, 0.0)
  tail.until([], 240640)
  tail.until(click(16, 0.001), 280000)
  return tail
}

/** The part of a small room's tail that is left after a change to a longer room, against what was there before it. */
const longer = (to: Room): f64 => {
  const tail = tailIn(Room.SmallRoom, 60000)
  tail.until(tone(12800, 500.0, 1.0), 20096)
  tail.reverb.change(to, 0.0)
  tail.until([], 60000)
  return peakOf(cut(tail.left, 21000, 39000)) / peakOf(cut(tail.left, 18000, 2096))
}

/** The worst jump in a steady tone once a small room has become a hall. */
const seamed = (seconds: f64): f64 => {
  const tail = tailIn(Room.SmallRoom, 60000)
  const hum = tone(60000, 500.0, 1.0)
  tail.until(hum, 20096)
  tail.reverb.change(Room.Hall, seconds)
  tail.until(cut(hum, 19840, 39000), 58000)
  return beside(tail.left, 500.0, 20480, 57000)
}

/** What a room keeps when the next one comes. */
const leftovers = (t: Suite): void => {
  t.nearF64("a room that comes back has nothing of what sounded in it before", apart(again(true).left, again(false).left, 240000), 0.0, 1.0e-8)
  t.ok("a tail is less than half as loud in a longer room as it was", longer(Room.Hall) < 0.5 && longer(Room.Tunnel) < 0.5)
  t.ok("and what was in the smaller one ends softly", seamed(0.0) < 0.005 && seamed(0.5) < 0.0005)
}

/** A world for the echoes: through speakers, where one click is one sample. */
const outside = (room: Room, take: Take): SoundWorld => {
  const world = new SoundWorld(400000)
  world.setLead(0.0)
  world.headphones(false)
  world.setRoom(room, 0.0)
  world.setGround(NO_GROUND)
  take.until(world, 1024)
  return world
}

/** Play a sound straight ahead or behind that is not sent to the reverb, and return its voice. */
const dry = (world: SoundWorld, sound: i32, z: f64, volume: f64, at: f64): i32 => {
  const voice = world.playAt(sound, 0.0, 0.0, z, volume, at)
  world.setSend(voice, 0.0)
  return voice
}

/** Play a click at a place, with no tail, to the end of `take`. */
const shot = (world: SoundWorld, take: Take, x: f64, y: f64, z: f64): void => {
  world.setSend(world.playAt(world.add(click(16, 0.5)), x, y, z, 1.0, SOUND_NOW), 0.0)
  take.until(world, toI32(take.left.length))
}

/** Where the largest sample is. */
const peakAt = (xs: readonly f32[]): i32 => {
  let best: i32 = 0
  for (let i: i32 = 0; i < toI32(xs.length); i++) {
    if (Math.abs(sampleAt(xs, i)) > Math.abs(sampleAt(xs, best))) {
      best = i
    }
  }
  return best
}

/** The frames that sound takes for some metres. */
const travel = (metres: f64): f64 => (metres * toF64(SOUND_RATE)) / SPEED

/** One echo of a click, by what should come of it. */
const oneEcho = (t: Suite, name: string, take: Take, extra: f64, level: f64, pan: f64): void => {
  const first: i32 = peakAt(take.left)
  const from: i32 = plus(first, 24)
  const to: i32 = toI32(take.left.length)
  const left = energy(take.left, from, to)
  const right = energy(take.right, from, to)
  const louder = left > right ? take.left : take.right
  const direct = arrival(louder, plus(first, -16), from)
  t.nearF64(`${name}: the echo is as late as its way is longer`, arrival(louder, from, to) - direct, travel(extra), 0.25)
  t.nearF64("and on the side it comes from", (right - left) / Math.max(left + right, 1.0e-30), pan, 0.01)
  // A click is softened, and so are its neighbours, but not its sum.
  let whole: f64 = 0.0
  let sum: f64 = 0.0
  for (let i: i32 = from; i < to; i++) {
    whole += sampleAt(louder, i)
  }
  for (let i: i32 = plus(first, -16); i < from; i++) {
    sum += sampleAt(louder, i)
  }
  const side = Math.sqrt((1.0 + Math.abs(pan)) * 0.5) / Math.sqrt(0.5)
  t.nearF64("and as loud as that way leaves it", whole / sum, level * side, 0.02)
}

/** The energy of the echo of a click off a wall behind the listener, `extra` frames after it. */
const lateEcho = (extra: f64): f64 => {
  const take = new Take(24000)
  const world = outside(Room.Container, take)
  world.setWall(0, 0.0, 0.0, (extra * 0.5 * SPEED) / toF64(SOUND_RATE), 0.0, 0.0, 1.0)
  shot(world, take, 0.0, 0.0, -10.0)
  return energy(take.left, plus(peakAt(take.left), 1000), 24000)
}

/** Each surface, by its time, its side and its loudness. */
const surfaces = (t: Suite): void => {
  const ground = new Take(12000)
  const plain = outside(Room.Street, ground)
  plain.setGround(-1.7)
  shot(plain, ground, 0.0, 0.0, -10.0)
  const down = Math.sqrt(100.0 + 3.4 * 3.4)
  oneEcho(t, "the ground", ground, down - 10.0, 6.0 / down, 0.0)

  const far = Math.sqrt(200.0)
  const right = new Take(12000)
  const alley = outside(Room.Street, right)
  t.ok("a wall is named", alley.setWall(0, 5.0, 0.0, 0.0, -2.0, 0.0, 0.0))
  shot(alley, right, 0.0, 0.0, -10.0)
  oneEcho(t, "a wall on the right", right, far - 10.0, 6.0 / far, 10.0 / far)

  const left = new Take(12000)
  const other = outside(Room.Street, left)
  other.setWall(4, -5.0, 3.0, 9.0, -1.0, 0.0, 0.0)
  shot(other, left, 0.0, 0.0, -10.0)
  oneEcho(t, "a wall on the left, the last of the five", left, far - 10.0, 6.0 / far, -10.0 / far)

  const back = new Take(12000)
  const turned = outside(Room.Street, back)
  turned.setWall(0, 5.0, 0.0, 0.0, -1.0, 0.0, 0.0)
  turned.listen(0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 1.0, 0.0)
  shot(turned, back, 0.0, 0.0, -10.0)
  oneEcho(t, "a listener who has turned round", back, far - 10.0, 6.0 / far, -10.0 / far)

  const slope = new Take(12000)
  const hill = outside(Room.Container, slope)
  hill.setWall(2, 3.0, 0.0, -3.0, 1.0, 0.0, -1.0)
  shot(hill, slope, 0.0, 0.0, -2.0)
  // The mirror has (0, 0, -2) at (4, 0, -6).
  const way = Math.sqrt(52.0)
  oneEcho(t, "a wall at a slant", slope, way - 2.0, 1.7 / way, 4.0 / way)

  const between = new Take(12000)
  const hidden = outside(Room.Street, between)
  hidden.setWall(0, 0.0, 0.0, -5.0, 0.0, 0.0, 1.0)
  shot(hidden, between, 0.0, 0.0, -10.0)
  const first: i32 = peakAt(between.left)
  t.ok("a wall between the two gives nothing back", energy(between.left, plus(first, 24), 12000) < 1.0e-15)
  // The way off it would be the shorter one, so its echo would be in the sound itself.
  const bare = new Take(12000)
  shot(outside(Room.Street, bare), bare, 0.0, 0.0, -10.0)
  t.ok("nor is the sound any louder for it", apart(between.left, bare.left, 0) === 0.0)

  const high = new Take(12000)
  const tall = new SoundWorld(400000)
  tall.setLead(0.0)
  tall.headphones(false)
  tall.setRoom(Room.Street, 0.0)
  tall.listen(0.0, 1.7, 0.0, 0.0, 0.0, -1.0, 0.0, 1.0, 0.0)
  high.until(tall, 1024)
  shot(tall, high, 0.0, 1.7, -10.0)
  oneEcho(t, "the ground when nobody says where it is, at 0", high, down - 10.0, 6.0 / down, 0.0)

  // Near enough to start at once with the usual lead, so it is over in that block.
  const soon = new Take(12000)
  const fresh = new SoundWorld(400000)
  fresh.headphones(false)
  fresh.setRoom(Room.Street, 0.0)
  fresh.setGround(-1.7)
  shot(fresh, soon, 0.0, 0.0, -3.0)
  const near = Math.sqrt(9.0 + 3.4 * 3.4)
  oneEcho(t, "a click before the first block of its room", soon, near - 3.0, 1.8 / near, 0.0)

  t.ok("an echo a third of a second late is heard", lateEcho(15900.0) > 0.0)
  t.ok("and one later than that is not", lateEcho(16100.0) === 0.0)

  const all = new Take(12000)
  const box = outside(Room.Container, all)
  box.setGround(-1.0)
  box.setWall(0, 3.0, 0.0, 0.0, 1.0, 0.0, 0.0)
  box.setWall(1, -4.0, 0.0, 0.0, 1.0, 0.0, 0.0)
  box.setWall(2, 0.0, 5.0, 0.0, 0.0, 1.0, 0.0)
  box.setWall(3, 0.0, 0.0, 6.0, 0.0, 0.0, 1.0)
  box.setWall(4, 0.0, 0.0, -9.0, 0.0, 0.0, 1.0)
  shot(box, all, 0.0, 0.0, -2.0)
  const start = arrival(all.left, plus(peakAt(all.left), -16), plus(peakAt(all.left), 24))
  // How much further than the sound each echo comes: off the ground, off the
  // three walls beside and above, and off one behind the listener and one
  // behind the sound.
  const extras: readonly f64[] = [
    Math.sqrt(8.0) - 2.0,
    Math.sqrt(40.0) - 2.0,
    Math.sqrt(68.0) - 2.0,
    Math.sqrt(104.0) - 2.0,
    12.0,
    14.0,
  ]
  let heard: f64 = 0.0
  for (const extra of extras) {
    const at: i32 = toI32(start + travel(extra))
    heard += energy(all.left, plus(at, -4), plus(at, 5)) > 0.00001 ? 1.0 : 0.0
  }
  t.nearF64("five walls and the ground are six echoes", heard, 6.0, 0.0)
}

/**
 * The energy of the echoes of a click, once `others` louder or quieter voices
 * play, and `spent` have played before them and ended.
 */
const crowded = (others: i32, volume: f64, spent: i32 = 0): f64 => {
  const take = new Take(24000)
  const world = outside(Room.Street, take)
  world.setGround(-1.7)
  const short = world.add(click(16, 0.5))
  for (let i: i32 = 0; i < spent; i++) {
    dry(world, short, -10.0, 1.0, SOUND_NOW)
  }
  take.until(world, 4096)
  // They sound at once, and go on in silence.
  const hush = world.add(click(40000, 0.5))
  for (let i: i32 = 0; i < others; i++) {
    dry(world, hush, -10.0, 1.0, SOUND_NOW)
  }
  take.until(world, 12032)
  // It is some blocks old when it sounds, so it has to have kept its place.
  const xs = quiet(40000)
  set(xs, 500, 0.5)
  dry(world, world.add(xs), -10.0, volume, SOUND_NOW)
  take.until(world, 24000)
  const late = cut(take.left, 12032, 11968)
  return energy(late, plus(peakAt(late), 24), 11968) / (volume * volume)
}

/**
 * The energy of the echoes of eight clicks that come in the first block of a
 * room, with `others` quieter voices that began before them and as many after.
 */
const together = (others: i32): f64 => {
  const take = new Take(24000)
  const world = outside(Room.None, take)
  world.setGround(-1.7)
  const xs = quiet(40000)
  set(xs, 39999, 0.5)
  const hush = world.add(xs)
  for (let i: i32 = 0; i < others; i++) {
    dry(world, hush, -10.0, 0.5, SOUND_NOW)
  }
  take.until(world, 4096)
  const ys = quiet(1000)
  set(ys, 100, 0.5)
  const loud = world.add(ys)
  for (let i: i32 = 0; i < ECHO_VOICES; i++) {
    dry(world, loud, -10.0, 1.0, SOUND_NOW)
  }
  for (let i: i32 = 0; i < others; i++) {
    dry(world, hush, -10.0, 0.5, SOUND_NOW)
  }
  // They are 1,400 frames on the way.
  take.until(world, 5504)
  world.setRoom(Room.Street, 0.0)
  take.until(world, 24000)
  return energy(take.left, plus(peakAt(take.left), 24), 24000)
}

/** What is heard of a voice that goes on in silence, once its room is left before its echo comes and is come back to. */
const returned = (): f64 => {
  const take = new Take(60000)
  const world = outside(Room.Street, take)
  world.setWall(0, 0.0, 0.0, 40.0, 0.0, 0.0, 1.0)
  dry(world, world.add(click(80000, 0.5)), -1.0, 1.0, SOUND_NOW)
  take.until(world, 4096)
  world.setRoom(Room.None, 0.0)
  take.until(world, 24064)
  world.setRoom(Room.Street, 0.0)
  take.until(world, 60000)
  return energy(take.left, 4096, 60000)
}

/** Who has echoes, and for how long. */
const crowds = (t: Suite): void => {
  const alone = crowded(0, 0.5)
  t.ok("a voice by itself echoes", alone > 0.00005)
  t.nearF64("so does the eighth", crowded(ECHO_VOICES - 1, 0.5) / alone, 1.0, 0.001)
  t.ok("a ninth that is quieter does not", crowded(ECHO_VOICES, 0.5) < 1.0e-15)
  t.nearF64("one that is louder takes a place", crowded(ECHO_VOICES, 2.0) / alone, 1.0, 0.001)
  t.nearF64("and so does one that is as loud and starts", crowded(ECHO_VOICES, 1.0) / alone, 1.0, 0.001)
  t.nearF64("eight that come after eight have them too", crowded(ECHO_VOICES - 1, 0.5, ECHO_VOICES) / alone, 1.0, 0.001)
  t.nearF64("when a room comes, the loudest eight have one", together(ECHO_VOICES + 2) / together(0), 1.0, 0.001)

  // Twelve shots, a twentieth of a second apart, off a wall that is 40 m away.
  const take = new Take(64000)
  const world = outside(Room.Street, take)
  world.setWall(0, 0.0, 0.0, 40.0, 0.0, 0.0, 1.0)
  const gun = world.add(click(16, 0.05))
  for (let i: i32 = 0; i < 12; i++) {
    dry(world, gun, -1.0, 1.0, toF64(plus(4096, i * 2400)))
  }
  take.until(world, 64000)
  let heard: f64 = 0.0
  for (let i: i32 = 0; i < 12; i++) {
    const at: i32 = toI32(toF64(plus(4096, i * 2400)) + travel(81.0))
    heard += energy(take.left, plus(at, -6), plus(at, 7)) > 0.0 ? 1.0 : 0.0
  }
  t.ok("an echo that is under way when the room is left does not come after it", returned() < 1.0e-15)
  t.nearF64("each shot of a burst has its echo, long after it", heard, 12.0, 0.0)
}

/** The energy of the echo of a sound that ends before it, off a wall 40 m behind it, while eight loops play in silence. */
const cutShort = (loops: i32, waiting: boolean): f64 => {
  const take = new Take(48000)
  const world = outside(Room.Street, take)
  world.setWall(0, 0.0, 0.0, 44.0, 0.0, 0.0, 1.0)
  const hush = world.addLoop(click(48000, 0.5), 24000)
  for (let i: i32 = 0; i < loops; i++) {
    dry(world, hush, -4.0, 1.0, SOUND_NOW)
  }
  if (waiting) {
    const late = dry(world, hush, -4.0, 0.5, SOUND_NOW)
    take.until(world, 4096)
    world.setVolume(late, 1.2)
  }
  // The echo of the one click that a loop starts with is over by here.
  take.until(world, 24064)
  dry(world, world.add(click(256, 0.5)), -4.0, 1.1, SOUND_NOW)
  take.until(world, 48000)
  return energy(take.left, 25000, 48000)
}

/** The loudest sample after a room is left, while an echo is on its way to the listener. */
const leftBehind = (to: Room): f64 => {
  const take = new Take(48000)
  const world = outside(Room.Container, take)
  world.setWall(0, 0.0, 0.0, 44.0, 0.0, 0.0, 1.0)
  dry(world, world.add(click(256, 0.5)), -4.0, 1.0, SOUND_NOW)
  take.until(world, 4096)
  world.setRoom(to, 0.0)
  take.until(world, 48000)
  return peakOf(cut(take.left, 5000, 43000))
}

/** The echoes of eight loops after a moment outdoors, or with none. */
const inAndOut = (out: boolean): f64 => {
  const take = new Take(47000)
  const world = outside(Room.Street, take)
  world.setWall(0, 0.0, 0.0, 44.0, 0.0, 0.0, 1.0)
  const loop = world.addLoop(click(24000, 0.5), 0)
  for (let i: i32 = 0; i < 8; i++) {
    dry(world, loop, -4.0, 1.0, SOUND_NOW)
  }
  take.until(world, 16384)
  if (out) {
    world.setRoom(Room.None, 0.0)
    take.until(world, 16512)
    world.setRoom(Room.Street, 0.0)
  }
  take.until(world, 47000)
  // The loops click again at 24000, and are heard from the wall some 11200 later.
  return energy(take.left, 30000, 47000)
}

/** Echoes of sounds that end before they are heard. */
const after = (t: Suite): void => {
  const alone = cutShort(0, false)
  t.ok("a short sound has its echo after it ends", alone > 1.0e-7)
  t.nearF64("and with eight loops beside it", cutShort(ECHO_VOICES, false) / alone, 1.0, 0.001)
  t.nearF64("and with another that waits for a place", cutShort(ECHO_VOICES, true) / alone, 1.0, 0.001)
  t.nearF64(
    "an echo on its way is as loud as the next room has it",
    leftBehind(Room.Street) / leftBehind(Room.Container),
    0.6 / 0.85,
    0.0001,
  )
  t.ok("and not when there is none", leftBehind(Room.None) === 0.0)
  t.nearF64("eight loops echo again after a block in no room", inAndOut(true) / inAndOut(false), 1.0, 0.05)
}

/** Start block `k` of one voice, and return its seat. */
const begin = (echoes: Echoes, k: i32, seat: i32): i32 => {
  echoes.hear(0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.5)
  if (k === 0) {
    return echoes.sit(0, 0, 1.0, false, 0)
  }
  echoes.keep(seat, 0, 0, 1.0, 0)
  return seat
}

/** The largest step in the echo of a steady line, as its voice comes up to a wall, against the echo. */
const comingUp = (): f64 => {
  const echoes = new Echoes()
  echoes.setGround(NO_GROUND)
  echoes.setWall(0, 10.0, 0.0, 0.0, 1.0, 0.0, 0.0)
  const line = quiet(BLOCK + 3)
  line.fill(1.0)
  let step: f64 = 0.0
  let last: f64 = 0.0
  let seat: i32 = -1
  for (let k: i32 = 0; k < 24; k++) {
    const left = quiet(BLOCK)
    const right = quiet(BLOCK)
    seat = begin(echoes, k, seat)
    // The echo gets 28 samples nearer in a block, down to one sample.
    const further = Math.max(500.0 - 28.0 * toF64(k), 1.0) / (toF64(SOUND_RATE) / SPEED)
    echoes.aim(seat, 10.0 - further * 0.5, 0.0, 0.0)
    echoes.feed(seat, line, 3, BLOCK)
    echoes.add(seat, left, right, BLOCK)
    echoes.turn(BLOCK)
    for (let i: i32 = 0; i < BLOCK; i++) {
      const y = sampleAt(left, i) + sampleAt(right, i)
      if (k > 8) {
        step = Math.max(step, Math.abs(y - last))
      }
      last = y
    }
  }
  return step / Math.abs(last)
}

/** What is not a tone in the echo of one that goes away from a wall, against the tone. */
const passing = (speed: f64, hz: f64): f64 => {
  const echoes = new Echoes()
  echoes.setGround(NO_GROUND)
  echoes.setWall(0, 0.0, 0.0, -30.0, 0.0, 0.0, 1.0)
  const left = quiet(BLOCK)
  const right = quiet(BLOCK)
  const all = quiet(25600)
  // It stays between the listener and the wall.
  let start: f64 = -1.0
  if (speed < 0.0) {
    start = -20.0
  }
  let seat: i32 = -1
  for (let k: i32 = 0; k < 200; k++) {
    seat = begin(echoes, k, seat)
    const line = quiet(BLOCK + 3)
    for (let i: i32 = 0; i < BLOCK + 3; i++) {
      set(line, i, Math.sin((TURN * hz * toF64(plus(k * BLOCK, i))) / toF64(SOUND_RATE)))
    }
    echoes.aim(seat, 0.0, 0.0, start - (speed * toF64(k) * toF64(BLOCK)) / toF64(SOUND_RATE))
    echoes.feed(seat, line, 3, BLOCK)
    left.fill(0.0)
    right.fill(0.0)
    echoes.add(seat, left, right, BLOCK)
    for (let i: i32 = 0; i < BLOCK; i++) {
      set(all, plus(k * BLOCK, i), sampleAt(left, i))
    }
    echoes.turn(BLOCK)
  }
  // The way by the wall gets shorter as the straight one gets longer, and the
  // sound was handed over as it is heard on the straight one.
  return beside(all, hz * (1.0 + (2.0 * speed) / SPEED), 13000, 23000) / peakOf(cut(all, 13000, 10000))
}

/** Echoes of sounds that move. */
const going = (t: Suite): void => {
  t.ok("an echo has no gap as its sound comes up to the wall", comingUp() < 0.02)
  t.nearF64("the echo of a high tone that stands still is a tone", passing(0.0, 6000.0), 0.0, 0.00001)
  t.ok("so is one that goes away", passing(10.0, 6000.0) < 0.06 && passing(34.0, 1000.0) < 0.0005)
  t.ok("however fast, and the other way", passing(34.0, 6000.0) < 0.05 && passing(-34.0, 6000.0) < 0.065)
}

/** Eight voices that are louder than a tone, and whose sound does not come while it is measured. */
const eightLouder = (world: SoundWorld): i32[] => {
  const xs = quiet(90000)
  set(xs, 89999, 1.0)
  const bank = world.add(xs)
  const voices: i32[] = []
  for (let i: i32 = 0; i < ECHO_VOICES; i++) {
    voices.push(dry(world, bank, -3.0, 4.0, SOUND_NOW))
  }
  return voices
}

/** A tone in a street, and what is done to it at frame 24,064. */
const jolt = (what: i32): f64 => {
  const take = new Take(60000)
  const world = outside(Room.Street, take)
  world.setGround(-1.7)
  world.setWall(0, 4.0, 0.0, 0.0, 1.0, 0.0, 0.0)
  const hum = world.addLoop(tone(48000, 500.0, 0.25), 0)
  const voice = dry(world, hum, -3.0, 1.0, SOUND_NOW)
  if (what === 7) {
    take.until(world, 8064)
    const others = eightLouder(world)
    take.until(world, 24064)
    for (const other of others) {
      world.stop(other)
    }
  }
  take.until(world, 24064)
  if (what === 0) {
    world.setWall(0, -9.0, 0.0, 0.0, 1.0, 0.0, 0.0)
  } else if (what === 1) {
    world.clearWall(0)
  } else if (what === 2) {
    world.setRoom(Room.Tunnel, 0.5)
  } else if (what === 3) {
    world.listen(0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0, 0.0)
  } else if (what === 4) {
    eightLouder(world)
  } else if (what === 6) {
    world.setSend(voice, 20.0)
  } else if (what === 5) {
    // A wall that goes 10 m further in a second.
    for (let i: i32 = 0; i < 200; i++) {
      world.setWall(0, 4.0 + (10.0 * toF64(i) * toF64(BLOCK)) / toF64(SOUND_RATE), 0.0, 0.0, 1.0, 0.0, 0.0)
      take.until(world, plus(24064, i * BLOCK))
    }
  }
  take.until(world, 60000)
  return Math.max(beside(take.left, 500.0, 20000, 60000), beside(take.right, 500.0, 20000, 60000))
}

/** An echo that has to go somewhere else. */
const moves = (t: Suite): void => {
  t.ok("a wall that leaps has no click over -60 dB", jolt(0) < 0.001)
  t.ok("nor has one that is taken away", jolt(1) < 0.001)
  t.ok("nor has a change of room", jolt(2) < 0.001)
  t.ok("nor has a listener who turns", jolt(3) < 0.001)
  t.ok("nor has a voice that loses its echoes to a louder one", jolt(4) < 0.001)
  t.ok("nor has a wall on its way", jolt(5) < 0.001)
  t.ok("nor has a voice that is sent to the room", jolt(6) < 0.001)
  t.ok("nor has one under way that gets a place for its echoes", jolt(7) < 0.001)
}

/**
 * How much louder the tail of a low tone is than the tone, in dB, at `far`
 * metres. The tone is over before the first of the tail, and is low because the
 * air takes the highs of a sound that is far.
 */
const wet = (far: f64, amount: f64): f64 => {
  const take = new Take(60000)
  const world = outside(Room.Hall, take)
  const voice = world.playAt(world.add(tone(960, 400.0, 0.5)), 0.0, 0.0, -far, 1.0, SOUND_NOW)
  if (amount >= 0.0) {
    world.setSend(voice, amount)
  }
  take.until(world, 60000)
  let first: i32 = 0
  while (first < 60000 && Math.abs(sampleAt(take.left, first)) < 0.00001) {
    first += 1
  }
  const over: i32 = plus(first, 1200)
  return energyDb(energy(take.left, over, 60000), energy(take.left, first, over))
}

/** The energy of the tail of a note, after each send it is given. */
const wetNote = (amounts: readonly f64[], volume: f64): f64 => {
  const take = new Take(40000)
  const world = outside(Room.Hall, take)
  world.setGround(-1.7)
  const voice = world.playNote(world.add(click(16, 0.5)), 0, SOUND_NOW, 1.0, volume, -1.0)
  for (const amount of amounts) {
    world.setSend(voice, amount)
  }
  take.until(world, 40000)
  return energy(take.left, plus(peakAt(take.left), 24), 40000)
}

/** The energy of the tail of a sound, in a world where one that was sent nowhere has ended. */
const wetAgain = (used: boolean): f64 => {
  const take = new Take(60000)
  const world = outside(Room.Hall, take)
  const short = world.add(click(16, 0.5))
  if (used) {
    world.setSend(world.playAt(short, 0.0, 0.0, -5.0, 1.0, SOUND_NOW), 0.0)
  }
  take.until(world, 20096)
  world.playAt(short, 0.0, 0.0, -5.0, 1.0, SOUND_NOW)
  take.until(world, 60000)
  return energy(take.left, plus(20096, 2000), 60000)
}

/**
 * The energy of the echoes of a loop once it has gone to another bus, with the
 * one it left at `left` and the one it came to at `come`. Its clicks are 24,000
 * frames apart, and the first is before the change.
 */
const movedBus = (left: f64, come: f64): f64 => {
  const take = new Take(24064)
  const world = outside(Room.Container, take)
  // The echo comes some 11,200 frames after its click, so after the change.
  world.setWall(0, 0.0, 0.0, 44.0, 0.0, 0.0, 1.0)
  const voice = dry(world, world.addLoop(click(48000, 0.5), 24000), -4.0, 1.0, SOUND_NOW)
  take.until(world, 8064)
  world.setBus(voice, SOUND_INTERFACE)
  world.fadeBus(SOUND_EFFECTS, left, 0.0)
  world.fadeBus(SOUND_INTERFACE, come, 0.0)
  take.until(world, 24000)
  return energy(take.left, 9000, 24000)
}

/** The energy of the tail, or of the echo, of a sound on a bus at `volume`. It has `length` samples, all but one silent. */
const wetBus = (volume: f64, tail: boolean, length: i32): f64 => {
  const take = new Take(40000)
  const world = outside(Room.Hall, take)
  if (!tail) {
    world.setGround(-1.7)
  }
  world.fadeBus(SOUND_AMBIENCE, volume, 0.0)
  take.until(world, 2048)
  const voice = world.playAt(world.add(click(length, 0.5)), 0.0, 0.0, -5.0, 1.0, toF64(4096))
  world.setBus(voice, SOUND_AMBIENCE)
  if (!tail) {
    world.setSend(voice, 0.0)
  }
  take.until(world, 40000)
  return energy(take.left, plus(peakAt(take.left), 24), 40000)
}

/** How much of each sound the room hears. */
const sends = (t: Suite): void => {
  // The room hears 2/10 of a sound at 2 m, and 20/28 of one at 20 m.
  t.nearF64("a sound is more in the room the further it is", wet(20.0, -1.0) - wet(2.0, -1.0), energyDb(400.0 / 784.0, 4.0 / 100.0), 0.5)
  t.nearF64("a send of 2 is twice as much", wet(5.0, 2.0) - wet(5.0, -1.0), energyDb(4.0, 1.0), 0.01)
  t.ok("and one of 0 is none", wet(5.0, 0.0) < -200.0)
  t.ok("a note is not in the room", wetNote([], 1.0) === 0.0)
  t.ok("unless it is sent there", wetNote([1.0], 1.0) > 0.0001)
  t.ok("a send that is not a number is none", wetNote([1.0, NAN], 1.0) === 0.0)
  t.ok("and so is one below 0", wetNote([1.0, -1.0], 1.0) === 0.0)
  t.nearF64("one over 1,000 is 1,000", wetNote([5000.0], 0.001) / wetNote([1000.0], 0.001), 1.0, 0.0001)
  t.nearF64("a sound does not have the send of the one before it", wetAgain(true) / wetAgain(false), 1.0, 0.0001)
  const tail = wetBus(1.0, true, 16)
  const echo = wetBus(1.0, false, 16)
  t.ok("a bus has the echoes of its voices", echo > 0.0001)
  t.nearF64("a bus at half its volume has half the tail", wetBus(0.5, true, 16) / tail, 0.25, 0.001)
  t.nearF64("and half the echo", wetBus(0.5, false, 16) / echo, 0.25, 0.001)
  const stays = movedBus(1.0, 1.0)
  t.ok("a loop that goes to another bus has its echo there", stays > 1.0e-7 && movedBus(1.0, 0.0) === 0.0)
  t.nearF64("and none on the one it left", movedBus(0.0, 1.0) / stays, 1.0, 0.0001)
  t.nearF64("a sound that goes on in silence has the tail of one that ends", wetBus(1.0, true, 20000) / tail, 1.0, 0.001)

  // A room that was left is as if it had never been.
  const take = new Take(96000)
  const world = new SoundWorld(400000)
  world.setRoom(Room.Hall)
  const never = new Take(96000)
  const plain = new SoundWorld(400000)
  take.until(world, 48000)
  never.until(plain, 48000)
  world.playAt(world.add(click(16, 0.5)), 1.0, 2.0, -3.0, 1.0, SOUND_NOW)
  plain.playAt(plain.add(click(16, 0.5)), 1.0, 2.0, -3.0, 1.0, SOUND_NOW)
  take.until(world, 56064)
  never.until(plain, 56064)
  t.ok("a world with a room is heard in it", apart(take.left, never.left, 48000) > 0.0001)
  world.setRoom(Room.None)
  take.until(world, 88064)
  world.playAt(world.add(click(16, 0.5)), 1.0, 2.0, -3.0, 1.0, SOUND_NOW)
  never.until(plain, 88064)
  plain.playAt(plain.add(click(16, 0.5)), 1.0, 2.0, -3.0, 1.0, SOUND_NOW)
  take.until(world, 96000)
  never.until(plain, 96000)
  t.ok("and one that has left it is not, bit for bit", apart(take.left, never.left, 88064) === 0.0 && apart(take.right, never.right, 88064) === 0.0)

  // A change that is given no time takes half a second.
  const usual = new Take(48000)
  const half = new Take(48000)
  const first = new SoundWorld(400000)
  const second = new SoundWorld(400000)
  first.setRoom(Room.Hall)
  second.setRoom(Room.Hall, 0.5)
  first.playAt(first.add(tone(24000, 500.0, 0.5)), 1.0, 2.0, -3.0, 1.0, SOUND_NOW)
  second.playAt(second.add(tone(24000, 500.0, 0.5)), 1.0, 2.0, -3.0, 1.0, SOUND_NOW)
  usual.until(first, 48000)
  half.until(second, 48000)
  t.ok("a change of room takes half a second", peakOf(usual.left) > 0.001 && apart(usual.left, half.left, 0) === 0.0)

  // An echo has no ear filter, so it is timed to the middle of the head, and the
  // sound itself to an ear.
  const near = new Take(12000)
  const heads = outside(Room.Street, near)
  heads.headphones(true)
  heads.setWall(0, 5.0, 0.0, 0.0, 1.0, 0.0, 0.0)
  near.until(heads, 2048)
  shot(heads, near, 0.0, 0.0, -10.0)
  const crack: i32 = peakAt(near.right)
  const late = arrival(near.right, plus(crack, 300), 12000) - arrival(near.right, plus(crack, -16), plus(crack, 100))
  t.nearF64("through headphones an echo is as late, to the width of a head", late, travel(Math.sqrt(200.0) - 10.0), travel(0.175))
}

/** An `Echoes`, a block at a time, with the listener at 0. */
class Seats {
  readonly echoes: Echoes = new Echoes()
  readonly left: f32[] = quiet(BLOCK)
  readonly right: f32[] = quiet(BLOCK)
  /** The loudest sample on each side since they were last set to 0. */
  peakLeft: f64 = 0.0
  peakRight: f64 = 0.0
  private readonly silence: f32[] = quiet(PAIRS)
  private readonly loud: f32[] = quiet(PAIRS)

  constructor() {
    this.loud.fill(0.5)
  }

  start(): void {
    this.echoes.hear(0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0)
  }

  /** Give a seat its block: a voice at the listener. */
  feed(seat: i32, sounding: boolean): void {
    this.echoes.aim(seat, 0.0, 0.0, 0.0)
    this.echoes.feed(seat, sounding ? this.loud : this.silence, 16, BLOCK)
  }

  /** Hear one seat, or every one for -1, and end the block. */
  end(only: i32): void {
    const { left, right } = this
    left.fill(0.0)
    right.fill(0.0)
    for (let i: i32 = 0; i < ECHO_SEATS; i++) {
      if (only < 0 || i === only) {
        this.echoes.add(i, left, right, BLOCK)
      }
    }
    this.echoes.turn(BLOCK)
    this.peakLeft = Math.max(this.peakLeft, peakOf(left))
    this.peakRight = Math.max(this.peakRight, peakOf(right))
  }
}

/** Eight voices as loud as each other, each a block older than the next. */
const full = (): Seats => {
  const s = new Seats()
  s.echoes.setGround(-1.0)
  const seats: i32[] = []
  for (let i: i32 = 0; i < ECHO_VOICES; i++) {
    s.start()
    for (let k: i32 = 0; k < toI32(seats.length); k++) {
      s.echoes.keep(seats[k], k, 1, 1.0, k)
    }
    seats.push(s.echoes.sit(i, 1, 1.0, false, i))
    for (const seat of seats) {
      s.feed(seat, true)
    }
    s.end(-1)
  }
  s.start()
  return s
}

/** The seat that says it is for `bus`, or -1. */
const seatOf = (s: Seats, bus: i32): i32 => {
  for (let i: i32 = 0; i < ECHO_SEATS; i++) {
    if (s.echoes.bus(i) === bus) {
      return i
    }
  }
  return -1
}

/** Keep all of the eight but one. */
const keepBut = (s: Seats, gone: i32): void => {
  for (let i: i32 = 0; i < ECHO_VOICES; i++) {
    if (i !== gone) {
      s.echoes.keep(seatOf(s, i), i, 1, 1.0, i)
    }
  }
}

/** Who gives a seat up, and what is left in it. */
const seats = (t: Suite): void => {
  const even = full()
  keepBut(even, -1)
  t.ok("a voice under way that is a little louder takes no place", even.echoes.sit(20, 1, 1.2, true, 20) === -1)
  t.ok("one that is a third louder does", even.echoes.sit(20, 1, 1.33, true, 20) >= 0)

  const over = full()
  keepBut(over, 3)
  t.ok("a voice that has ended gives way to one half as loud", over.echoes.sit(20, 1, 0.6, false, 20) >= 0)
  over.end(-1)
  t.ok("and nobody else does", seatOf(over, 3) === -1 && seatOf(over, 0) >= 0)

  const old = full()
  keepBut(old, -1)
  const taker = old.echoes.sit(20, 1, 1.0, false, 20)
  for (let i: i32 = 0; i < ECHO_SEATS; i++) {
    old.feed(i, i !== taker)
  }
  old.end(-1)
  t.ok("of voices as loud, the one that has played longest gives way", seatOf(old, 0) === -1 && seatOf(old, 1) >= 0)
  // The place it had is the next to be given.
  old.start()
  keepBut(old, 0)
  old.echoes.keep(taker, 20, 1, 1.0, 20)
  const next = old.echoes.sit(21, 1, 1.0, false, 21)
  old.peakLeft = 0.0
  old.feed(next, false)
  old.end(next)
  // Until its echo off the ground has come to where it started.
  for (let i: i32 = 0; i < 8; i++) {
    old.start()
    old.echoes.keep(next, 21, 1, 1.0, 21)
    old.feed(next, false)
    old.end(next)
  }
  t.ok("and nothing of it is heard with the voice that has its place next", next >= 0 && next !== taker && old.peakLeft === 0.0)

  // A near wall on the left, a far one on the right, and a voice between them
  // that has played for longer than is kept of it.
  const two = new Seats()
  two.echoes.setGround(NO_GROUND)
  two.echoes.setWall(0, -1.0, 0.0, 0.0, 1.0, 0.0, 0.0)
  two.echoes.setWall(1, 50.0, 0.0, 0.0, 1.0, 0.0, 0.0)
  two.start()
  const seat = two.echoes.sit(1, 1, 1.0, false, 0)
  two.feed(seat, true)
  two.end(-1)
  for (let i: i32 = 0; i < 160; i++) {
    two.start()
    two.echoes.keep(seat, 1, 1, 1.0, 0)
    two.feed(seat, true)
    two.end(-1)
  }
  for (let i: i32 = 0; i < 4; i++) {
    two.start()
    two.end(-1)
  }
  two.peakLeft = 0.0
  two.peakRight = 0.0
  let more: i32 = 0
  while (two.echoes.busy() && more < 1000) {
    two.start()
    two.end(-1)
    more += 1
  }
  t.ok("a voice that has ended has its last echo off a far wall", two.peakRight > 0.001 && more < 130)
  t.ok("and by then none off a near one", two.peakLeft === 0.0)

  // Another in that place, before it has played for as long as the far echo takes.
  two.start()
  const after = two.echoes.sit(2, 1, 1.0, false, 0)
  two.peakRight = 0.0
  two.feed(after, false)
  two.end(-1)
  for (let i: i32 = 0; i < 40; i++) {
    two.start()
    two.echoes.keep(after, 2, 1, 1.0, 0)
    two.feed(after, false)
    two.end(-1)
  }
  t.ok("a voice in its place has echoes of its own sound only", after === seat && two.peakRight === 0.0)
}

/** Every number that is none, or is out of range. */
const nonsense = (t: Suite): void => {
  const bad: readonly f64[] = [NAN, INFINITE, -INFINITE, 1.0e30, -1.0e30]
  const spoilt = quiet(1000)
  for (let i: i32 = 0; i < 1000; i++) {
    set(spoilt, i, i >= 0 && i < toI32(bad.length) ? bad[i] : 0.0)
  }
  const tail = new Tail(48000)
  tail.reverb.change(Room.Tunnel, NAN)
  tail.until([], 256)
  t.nearF64("a change in no number of seconds is made at once", tail.reverb.surface(0), 0.75, 0.000001)
  const slow = new Tail(48000)
  const slower = new Tail(48000)
  slow.reverb.change(Room.Tunnel, 60.0)
  slower.reverb.change(Room.Tunnel, 600.0)
  slow.until([], 48000)
  slower.until([], 48000)
  t.ok("one of over a minute takes a minute", slow.reverb.surface(0) > 0.01 && slow.reverb.surface(0) === slower.reverb.surface(0))
  tail.until(spoilt, 48000)
  t.ok("a sample that is no number is not heard in the room", peakOf(tail.left) === 0.0 && badSamples(tail.left) === 0)
  // The same in a room that is sounding, next to one that is not spoilt.
  const clean = tailIn(Room.Tunnel, 24000)
  const mixed = tailIn(Room.Tunnel, 24000)
  clean.until(click(16, 0.5), 2048)
  mixed.until(click(16, 0.5), 2048)
  clean.until([], 24000)
  mixed.until(spoilt, 24000)
  t.ok("nor does it change a tail under way", peakOf(clean.left) > 0.001 && apart(mixed.left, clean.left, 0) === 0.0)
  tail.reverb.change(Room.Hall, -1.0)
  const short = quiet(100)
  const block = quiet(BLOCK)
  const sound = tone(BLOCK, 500.0, 1.0)
  tail.reverb.add(sound, block, block, 0)
  tail.reverb.add(sound, block, block, 129)
  tail.reverb.add(short, block, block, BLOCK)
  tail.reverb.add(sound, short, block, BLOCK)
  tail.reverb.add(sound, block, short, BLOCK)
  t.nearF64("a block that is too long, too short or empty does nothing", tail.reverb.surface(0), 0.75, 0.000001)

  const right = new Take(12000)
  const world = outside(Room.Street, right)
  world.setWall(0, 5.0, 0.0, 0.0, 1.0, 0.0, 0.0)
  let taken: f64 = 0.0
  for (const x of bad) {
    world.setGround(x)
    taken += world.setWall(0, x, 0.0, 0.0, 1.0, 0.0, 0.0) ? 1.0 : 0.0
    taken += world.setWall(0, 0.0, x, 0.0, 1.0, 0.0, 0.0) ? 1.0 : 0.0
    taken += world.setWall(0, 0.0, 0.0, x, 1.0, 0.0, 0.0) ? 1.0 : 0.0
    taken += world.setWall(0, 5.0, 0.0, 0.0, x, 0.0, 0.0) ? 1.0 : 0.0
  }
  taken += world.setWall(0, 5.0, 0.0, 0.0, 0.0, 0.0, 0.0) ? 1.0 : 0.0
  taken += world.setWall(ROOM_WALLS, 5.0, 0.0, 0.0, 1.0, 0.0, 0.0) ? 1.0 : 0.0
  taken += world.setWall(-1, 5.0, 0.0, 0.0, 1.0, 0.0, 0.0) ? 1.0 : 0.0
  world.clearWall(ROOM_WALLS)
  world.clearWall(-1)
  t.nearF64("a wall that is nowhere, or is a sixth, is refused", taken, 0.0, 0.0)
  shot(world, right, 0.0, 0.0, -10.0)
  const far = Math.sqrt(200.0)
  oneEcho(t, "and changes nothing", right, far - 10.0, 6.0 / far, 10.0 / far)

  // A height that is refused leaves the ground where it was.
  const under = Math.sqrt(100.0 + 3.4 * 3.4)
  for (const x of bad) {
    const still = new Take(12000)
    const field = outside(Room.Street, still)
    field.setGround(-1.7)
    field.setGround(x)
    shot(field, still, 0.0, 0.0, -10.0)
    oneEcho(t, `the ground is not moved to ${x}`, still, under - 10.0, 6.0 / under, 0.0)
  }

  // By itself, with every number that a caller could get wrong.
  const echoes = new Echoes()
  const line = quiet(256)
  echoes.hear(0.0, 1.0, 0.0, 1.0, 0.0, 0.0, 1.0)
  t.ok("no seat is taken at first", !echoes.busy() && echoes.bus(0) === -1)
  const seat = echoes.sit(3, 1, 1.0, false, 7)
  t.ok("a voice is given a seat", seat >= 0 && echoes.busy() && echoes.bus(seat) === 7)
  echoes.aim(seat, 0.0, 1.0, -5.0)
  echoes.feed(seat, sound, 3, BLOCK)
  echoes.feed(seat, line, 2, BLOCK)
  echoes.feed(seat, line, 16, 129)
  echoes.feed(ECHO_SEATS, line, 16, BLOCK)
  echoes.aim(-1, 0.0, 0.0, 0.0)
  echoes.add(seat, short, block, BLOCK)
  echoes.add(ECHO_SEATS, block, block, BLOCK)
  echoes.add(seat, block, block, 0)
  echoes.turn(BLOCK)
  echoes.hear(0.0, 1.0, 0.0, 1.0, 0.0, 0.0, 1.0)
  t.ok("it is not another's", !echoes.keep(seat, 4, 1, 1.0, 9) && !echoes.keep(seat, 3, 2, 1.0, 9) && !echoes.keep(ECHO_SEATS, 3, 1, 1.0, 9) && echoes.bus(seat) === 7)
  t.ok("it keeps it, and goes where its voice does", echoes.keep(seat, 3, 1, 1.0, 8) && echoes.bus(seat) === 8)
  t.ok("and is nowhere past the last", echoes.bus(ECHO_SEATS) === -1 && echoes.bus(-1) === -1)

  // A caller's line may hold anything.
  echoes.setGround(0.0)
  let wrong: i32 = 0
  let peak: f64 = 0.0
  for (let k: i32 = 0; k < 8; k++) {
    echoes.hear(0.0, 1.0, 0.0, 1.0, 0.0, 0.0, 1.0)
    echoes.keep(seat, 3, 1, 1.0, 8)
    echoes.aim(seat, 0.0, 1.0, -1.0)
    echoes.feed(seat, spoilt, plus(3, k * BLOCK), BLOCK)
    block.fill(0.0)
    echoes.add(seat, block, block, BLOCK)
    wrong = plus(wrong, badSamples(block))
    peak = Math.max(peak, peakOf(block))
    echoes.turn(BLOCK)
  }
  t.ok("a sample that is no number has no echo", wrong === 0 && peak < 2.0)
}

export const main = (): i32 => {
  const t = new Suite("nish/sound/room")
  tails(t)
  spread(t)
  changes(t)
  leftovers(t)
  surfaces(t)
  crowds(t)
  after(t)
  going(t)
  seats(t)
  moves(t)
  sends(t)
  nonsense(t)
  return t.done()
}
