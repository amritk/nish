// `nish/sound/mixer`, measured: what each ear is given for a sound in a known
// place, and which sample every start, loop and fade lands on. Each check is
// for one feature of the mixer and fails with that feature taken out.
//
// Compiled with `--deny-panics`, which refuses a call that could stop the
// program: this file calls every export, so it is also the proof that none can.
import {
  SOUND_AMBIENCE,
  SOUND_EFFECTS,
  SOUND_HEARD,
  SOUND_INTERFACE,
  SOUND_LAYERS,
  SOUND_LIVE,
  SOUND_LIVE_FRAMES,
  SOUND_MUSIC,
  SOUND_NO_LAYER,
  SOUND_NO_SOUND,
  SOUND_NO_VOICE,
  SOUND_NOW,
  SOUND_RATE,
  SOUND_SOUNDS,
  SOUND_VOICES,
  SoundWorld,
} from "nish/sound/mixer"
import { Ears } from "nish/sound/ears"
import { measuredDelays, measuredTaps } from "nish/sound/ears-measured"
import { Suite } from "nish/testing"
import { badSamples, clickSize, gainDbAt, loudnessDb, peakOf, pitchOf, sampleAt, spectrum } from "../sound_measure"

const BLOCK: i32 = 128
const TURN: f64 = 6.283185307179586
/** The speed of sound, in metres a second. */
const SPEED: f64 = 343.0
/** Frames of lead, which is more than a sound a metre off takes to arrive. */
const LEAD: f64 = 200.0
const ZERO: f64 = 0.0
const NAN: f64 = ZERO / ZERO
const INFINITE: f64 = 1.0 / ZERO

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

/** The frames from `a` to `b`. */
const between = (a: i32, b: i32): f64 => toF64(b) - toF64(a)

/** `xs[i]`, or -99 past either end, which no sample here is. */
const sample = (xs: readonly f32[], i: i32): f64 => (i >= 0 && i < toI32(xs.length) ? toF64(xs[i]) : -99.0)

/** Set `xs[i]`, unless it is past either end. */
const set = (xs: f32[], i: i32, x: f64): void => {
  if (i >= 0 && i < toI32(xs.length)) {
    xs[i] = toF32(x)
  }
}

/** A single sample of `level`, and silence after it. */
const click = (level: f64): f32[] => {
  const xs = quiet(16)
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

/** `n` samples that are all different, up to 0.7, so one out of place shows. */
const marked = (n: i32): f32[] => {
  const xs = quiet(n)
  for (let i: i32 = 0; i < n; i++) {
    const k = toF64(i) * 0.6180339887498949
    set(xs, i, 1.4 * (k - Math.floor(k)) - 0.7)
  }
  return xs
}

/** What a world plays, a side to an array. */
class Take {
  readonly left: f32[]
  readonly right: f32[]
  private readonly out: Float32Array
  private at: i32 = 0

  constructor(frames: i32) {
    this.left = quiet(frames)
    this.right = quiet(frames)
    this.out = new Float32Array(8192)
  }

  /** The frames taken so far. */
  taken(): i32 {
    return this.at
  }

  /** Take `frames` more, up to 4,096, in one `mix`. */
  more(world: SoundWorld, frames: i32): void {
    const out = this.out
    world.mix(out, frames)
    for (let i: i32 = 0; i < frames && i < 4096; i++) {
      const from: i32 = i * 2
      if (from >= 0 && from < toI32(out.length) - 1) {
        set(this.left, plus(this.at, i), toF64(out[from]))
        set(this.right, plus(this.at, i), toF64(out[from + 1]))
      }
    }
    this.at = plus(this.at, frames)
  }

  /** Take blocks of 128 until there are `frames`. */
  until(world: SoundWorld, frames: i32): void {
    while (this.at < frames) {
      this.more(world, BLOCK)
    }
  }
}

/** A small world whose mix is heard as it is made. */
const small = (): SoundWorld => {
  const world = new SoundWorld(200000)
  world.setLead(0.0)
  return world
}

/** What the ears are given for a click at a place a metre or so away. */
const clickAt = (x: f64, y: f64, z: f64): Take => {
  const world = small()
  const take = new Take(4096)
  world.playAt(world.add(click(0.5)), x, y, z, 1.0, SOUND_NOW)
  take.until(world, 4096)
  return take
}

/** The place of the largest sample. */
const peakAt = (xs: readonly f32[]): i32 => {
  let best: i32 = 0
  for (let i: i32 = 0; i < toI32(xs.length); i++) {
    if (Math.abs(sample(xs, i)) > Math.abs(sample(xs, best))) {
      best = i
    }
  }
  return best
}

/** The place of the first sample that is not silence, or -1. */
const firstOf = (xs: readonly f32[]): i32 => {
  for (let i: i32 = 0; i < toI32(xs.length); i++) {
    if (Math.abs(sample(xs, i)) > 0.00001) {
      return i
    }
  }
  return -1
}

/** The largest difference between two takes. */
const apart = (a: readonly f32[], b: readonly f32[]): f64 => {
  let most: f64 = 0.0
  for (let i: i32 = 0; i < toI32(a.length); i++) {
    most = Math.max(most, Math.abs(sample(a, i) - sample(b, i)))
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
    const guess = turn * sample(xs, plus(i, -1)) - sample(xs, plus(i, -2))
    worst = Math.max(worst, Math.abs(sample(xs, i) - guess))
  }
  return worst
}

/**
 * How much of a click got through between two pitches, in dB: the mean of eight
 * spread evenly by ear. It is worked out from the 256 samples round where the
 * click arrived, so when that was makes no difference.
 */
const band = (xs: readonly f32[], low: f64, high: f64): f64 => {
  const from = plus(firstOf(xs), -8)
  const near = quiet(256)
  for (let i: i32 = 0; i < 256; i++) {
    set(near, i, sampleAt(xs, plus(from, i)))
  }
  let power: f64 = 0.0
  for (let k: i32 = 0; k < 8; k++) {
    const hz = low * Math.pow(high / low, (toF64(k) + 0.5) / 8.0)
    power += Math.pow(10.0, gainDbAt(near, SOUND_RATE, hz) / 10.0)
  }
  return (10.0 * Math.log(power / 8.0)) / Math.log(10.0)
}

/** The most that the right ear's takes of two places differ in any third of an octave from 4 to 12 kHz. */
const colour = (a: readonly f32[], b: readonly f32[]): f64 => {
  let most: f64 = 0.0
  for (let hz: f64 = 4000.0; hz < 9600.0; hz = hz * 1.2599) {
    const top = hz * 1.2599
    most = Math.max(most, Math.abs(band(a, hz, top) - band(b, hz, top)))
  }
  return most
}

/** How the right ear tells ahead, behind, above and below from each other. `name` goes before each check's own. */
const places = (
  t: Suite,
  name: string,
  ahead: readonly f32[],
  behind: readonly f32[],
  above: readonly f32[],
  below: readonly f32[],
): void => {
  t.ok(`${name}ahead and behind differ by 3 dB somewhere`, colour(ahead, behind) >= 3.0)
  t.ok(`${name}a sound behind is duller`, band(ahead, 8000.0, 16000.0) - band(behind, 8000.0, 16000.0) >= 4.0)
  t.ok(`${name}ahead and above do`, colour(ahead, above) >= 3.0)
  t.ok(`${name}ahead and below do`, colour(ahead, below) >= 3.0)
  t.ok(`${name}above and below do`, colour(above, below) >= 3.0)
  t.ok(`${name}behind and above do`, colour(behind, above) >= 3.0)
  t.ok(`${name}behind and below do`, colour(behind, below) >= 3.0)
}

const ears = (t: Suite): void => {
  const right = clickAt(1.0, 0.0, 0.0)
  const left = clickAt(-1.0, 0.0, 0.0)
  const late = (1000.0 * between(peakAt(right.right), peakAt(right.left))) / toF64(SOUND_RATE)
  t.ok("the near ear hears a sound at the side 0.6 to 0.75 ms sooner", late >= 0.6 && late <= 0.75)
  const louder = band(right.right, 4000.0, 16000.0) - band(right.left, 4000.0, 16000.0)
  t.ok("and at least 8 dB louder above 4 kHz", louder >= 8.0)
  t.ok("left is right mirrored, sample for sample", apart(left.left, right.right) === 0.0 && apart(left.right, right.left) === 0.0)
  t.ok("a click is heard at all", peakOf(right.right) > 0.05)

  const ahead = clickAt(0.0, 0.0, -1.0)
  const behind = clickAt(0.0, 0.0, 1.0)
  const above = clickAt(0.0, 1.0, 0.0)
  const below = clickAt(0.0, -1.0, 0.0)
  t.ok("a sound ahead is the same in both ears", apart(ahead.left, ahead.right) === 0.0)
  places(t, "", ahead.right, behind.right, above.right, below.right)
}

/** Where six directions are in an ear table: 24 to a ring, from straight below. */
const BELOW: i32 = 0
const AHEAD: i32 = 96
const RIGHT: i32 = 102
const BEHIND: i32 = 108
const LEFT: i32 = 114
const ABOVE: i32 = 192

/** The place in a table of tap `i` of direction `at`. */
const tapOf = (at: i32, i: i32): i32 => toI32(toF64(at) * 24.0 + toF64(i))

/** What the right ear hears of a click from direction `at` of a table of filters. */
const heardOf = (taps: readonly f32[], at: i32): f32[] => {
  const heard = quiet(256)
  for (let i: i32 = 0; i < 24; i++) {
    set(heard, plus(16, i), sample(taps, tapOf(at, 23 - i)))
  }
  return heard
}

/**
 * The checks of `ears`, asked of a table of 216 filters and delays with no mixer
 * round it. Both tables are held to the same numbers.
 */
const table = (t: Suite, name: string, taps: readonly f32[], delays: readonly f32[]): void => {
  const near = heardOf(taps, RIGHT)
  const far = heardOf(taps, LEFT)
  const late = (1000.0 * (sample(delays, LEFT) - sample(delays, RIGHT))) / toF64(SOUND_RATE)
  t.ok(`${name}: the near ear is 0.6 to 0.75 ms sooner`, late >= 0.6 && late <= 0.75)
  t.ok(`${name}: and at least 8 dB louder above 4 kHz`, band(near, 4000.0, 16000.0) - band(far, 4000.0, 16000.0) >= 8.0)
  const ahead = heardOf(taps, AHEAD)
  const behind = heardOf(taps, BEHIND)
  const above = heardOf(taps, ABOVE)
  const below = heardOf(taps, BELOW)
  places(t, `${name}: `, ahead, behind, above, below)
  // The checks above only compare. These hold which way up the table is, and the order and the unit of a row.
  t.ok(`${name}: below is duller than above`, band(above, 4000.0, 8000.0) - band(below, 4000.0, 8000.0) >= 3.0)
  let unused: f64 = 0.0
  let least: f64 = 1.0
  let off: f64 = 0.0
  for (const at of [BELOW, AHEAD, RIGHT, BEHIND, LEFT, ABOVE]) {
    let all: f64 = 0.0
    let soon: f64 = 0.0
    let sum: f64 = 0.0
    for (let i: i32 = 0; i < 24; i++) {
      const v = sample(taps, tapOf(at, i))
      unused += i < 4 ? Math.abs(v) : 0.0
      all += v * v
      soon += i < 16 ? 0.0 : v * v
      sum += v
    }
    // A filter plays the last tap of a row first.
    least = Math.min(least, soon / all)
    off = Math.max(off, Math.abs(sum - 1.0))
  }
  t.ok(`${name}: a row is latest first, and its first four taps are zero`, unused === 0.0 && least >= 0.5)
  t.ok(`${name}: a row adds up to one`, off < 0.0001)
}

/** Copy what `ears` answers for one direction into its place in a table. */
const ask = (ears: Ears, x: f64, y: f64, z: f64, at: i32, taps: f32[], delays: f32[]): void => {
  const row = quiet(24)
  set(delays, at, toF64(ears.look(x, y, z, row)))
  for (let i: i32 = 0; i < 24; i++) {
    set(taps, tapOf(at, i), sample(row, i))
  }
}

const tables = (t: Suite): void => {
  const taps = quiet(5184)
  const delays = quiet(216)
  const ears = new Ears()
  ask(ears, 1.0, 0.0, 0.0, RIGHT, taps, delays)
  ask(ears, -1.0, 0.0, 0.0, LEFT, taps, delays)
  ask(ears, 0.0, 0.0, -1.0, AHEAD, taps, delays)
  ask(ears, 0.0, 0.0, 1.0, BEHIND, taps, delays)
  ask(ears, 0.0, 1.0, 0.0, ABOVE, taps, delays)
  ask(ears, 0.0, -1.0, 0.0, BELOW, taps, delays)
  table(t, "computed ears", taps, delays)
  table(t, "measured ears", measuredTaps(), measuredDelays())
}

/** What `ears` answers for six directions: 24 taps and a delay each. */
const answers = (ears: Ears): f32[] => {
  const all: f32[] = []
  const row = quiet(24)
  const put = (x: f64, y: f64, z: f64): void => {
    const delay = ears.look(x, y, z, row)
    for (const tap of row) {
      all.push(tap)
    }
    all.push(delay)
  }
  put(0.0, -1.0, 0.0)
  put(0.0, 0.0, -1.0)
  put(1.0, 0.0, 0.0)
  put(0.0, 0.0, 1.0)
  put(-1.0, 0.0, 0.0)
  put(0.0, 1.0, 0.0)
  return all
}

/** The same six out of a table, with no `Ears` made from it. */
const rowsOf = (taps: readonly f32[], delays: readonly f32[]): f32[] => {
  const all: f32[] = []
  for (const at of [BELOW, AHEAD, RIGHT, BEHIND, LEFT, ABOVE]) {
    for (let i: i32 = 0; i < 24; i++) {
      all.push(toF32(sample(taps, tapOf(at, i))))
    }
    all.push(toF32(sample(delays, at)))
  }
  return all
}

/** What a world gives the ears of a sound behind them on the right. */
const heardIn = (world: SoundWorld): Take => {
  const take = new Take(4096)
  world.setLead(0.0)
  world.playAt(world.add(marked(3000)), 0.8, 0.3, 0.6, 1.0, SOUND_NOW)
  take.until(world, 4096)
  return take
}

/** The loudest difference between two worlds, in either ear. */
const differ = (a: Take, b: Take): f64 => Math.max(apart(a.left, b.left), apart(a.right, b.right))

/** `n` samples of `level`. */
const flat = (n: i32, level: f64): f32[] => {
  const xs = quiet(n)
  xs.fill(toF32(level))
  return xs
}

const chosen = (t: Suite): void => {
  const taps = measuredTaps()
  const delays = measuredDelays()
  const measured = new Ears(taps, delays)
  t.ok("ears that are given a table answer with it", measured.given && apart(answers(measured), rowsOf(taps, delays)) === 0.0)
  taps.fill(1.0)
  delays.fill(9.0)
  t.ok("and keep a copy of it", apart(answers(measured), rowsOf(measuredTaps(), measuredDelays())) === 0.0)

  const usual = heardIn(new SoundWorld(200000))
  t.ok("a world with no ears given has the computed ones", differ(usual, heardIn(new SoundWorld(200000, new Ears()))) === 0.0)
  t.ok("a world hears with the ears it is given", differ(usual, heardIn(new SoundWorld(200000, measured))) > 0.05)

  const computed = answers(new Ears())
  const refused = (name: string, ears: Ears): void => {
    t.ok(`${name} is refused, and the ears are computed`, !ears.given && apart(answers(ears), computed) === 0.0)
  }
  refused("no table", new Ears())
  refused("a table with no delays", new Ears(measuredTaps()))
  refused("one with no filters", new Ears(null, measuredDelays()))
  refused("one a tap short", new Ears(quiet(5183), measuredDelays()))
  refused("one a tap long", new Ears(quiet(5185), measuredDelays()))
  refused("one a delay short", new Ears(measuredTaps(), quiet(215)))
  refused("one a delay long", new Ears(measuredTaps(), quiet(217)))
  refused("an empty one", new Ears([], []))

  // The first four taps of a row are room to slide it, so they are never taken.
  const full = answers(new Ears(flat(5184, 0.5), flat(216, 3.0)))
  t.ok("the first four taps of a row are taken as zero", sample(full, 3) === 0.0 && sample(full, 4) === 0.5)

  const bad: f64[] = [NAN, INFINITE, -INFINITE, 1.0e30, -1.0e30, 9.0]
  for (const level of bad) {
    const got = answers(new Ears(flat(5184, level), flat(216, 3.0)))
    t.ok(`a tap of ${level} is zero`, sample(got, 10) === 0.0 && sample(got, 24) === 3.0)
  }
  const held = (level: f64): f64 => sample(answers(new Ears(measuredTaps(), flat(216, level))), 24)
  t.ok("a delay that is not a number is none", held(NAN) === 0.0)
  t.ok("and so is one below zero", held(-5.0) === 0.0 && held(-INFINITE) === 0.0)
  t.ok("one that is too long is 31.5", held(32.0) === 31.5 && held(1.0e30) === 31.5 && held(INFINITE) === 31.5)
  const wild = heardIn(new SoundWorld(200000, new Ears(flat(5184, 8.0), flat(216, 1.0e30))))
  t.ok("a world with such ears makes no bad sample", badSamples(wild.left) === 0 && badSamples(wild.right) === 0 && peakOf(wild.right) > 0.0)
}

/** The loudest difference between two takes from frame `from` on. */
const apartFrom = (a: Take, b: Take, from: i32): f64 => {
  let most: f64 = 0.0
  for (let i: i32 = from; i < toI32(a.left.length); i++) {
    most = Math.max(most, Math.abs(sample(a.left, i) - sample(b.left, i)))
    most = Math.max(most, Math.abs(sample(a.right, i) - sample(b.right, i)))
  }
  return most
}

/** A listener who turns a quarter to the right, told so in numbers `scale` times too long. */
const turned = (scale: f64): Take => {
  const world = small()
  const take = new Take(8192)
  world.playAt(world.addLoop(marked(4800), 0), 0.0, 0.0, -1.0, 1.0, SOUND_NOW)
  world.listen(0.0, 0.0, 0.0, 0.0, 0.0, -1.0, 0.0, 1.0, 0.0)
  take.until(world, 2048)
  world.listen(0.0, 0.0, 0.0, scale, 0.0, 0.0, 0.0, scale, 0.0)
  take.until(world, 8192)
  return take
}

/** A listener who looks along +x, and one who lies on their left side. */
const listener = (t: Suite): void => {
  const plain = clickAt(1.0, 0.0, 0.0)
  const world = small()
  const take = new Take(4096)
  world.listen(10.0, 5.0, -3.0, 4.0, 0.0, 0.0, 0.0, 2.0, 0.0)
  // Right of one who looks along +x is +z.
  world.playAt(world.add(click(0.5)), 10.0, 5.0, -2.0, 1.0, SOUND_NOW)
  take.until(world, 4096)
  t.ok("a turned listener's right is turned with them", apart(take.right, plain.right) < 0.0001)
  const other = small()
  const lying = new Take(4096)
  other.listen(0.0, 0.0, 0.0, 0.0, 0.0, -1.0, -1.0, 0.0, 0.0)
  other.playAt(other.add(click(0.5)), 0.0, 1.0, 0.0, 1.0, SOUND_NOW)
  lying.until(other, 4096)
  t.ok("one who lies on their left side hears the sky on the right", apart(lying.right, plain.right) < 0.0001)
  t.ok("how long a listener's forward and up are does not matter", apartFrom(turned(1.0), turned(1000.0), 0) === 0.0)
}

/** The answer to a click some way ahead. */
const farClick = (far: f64, hidden: f64, lead: f64): Take => {
  const world = small()
  const take = new Take(65536)
  world.setLead(lead)
  const voice = world.playAt(world.add(click(0.5)), 0.0, 0.0, -far, 1.0, SOUND_NOW)
  world.occlude(voice, hidden)
  take.until(world, 65536)
  return take
}

const distance = (t: Suite): void => {
  let last = farClick(1.0, 0.0, 0.0)
  let halves = true
  let dulls = true
  for (let far: f64 = 2.0; far < 70.0; far = far * 2.0) {
    const next = farClick(far, 0.0, 0.0)
    const low = band(last.left, 100.0, 400.0) - band(next.left, 100.0, 400.0)
    const high = band(last.left, 8000.0, 16000.0) - band(next.left, 8000.0, 16000.0)
    halves = halves && Math.abs(low - 6.02) < 0.3
    dulls = dulls && high > low + 0.2
    last = next
  }
  t.ok("a sound loses 6 dB for each doubling of its distance", halves)
  t.ok("and its highs fade faster", dulls)

  const near = firstOf(farClick(1.0, 0.0, 0.0).left)
  const away = firstOf(farClick(343.0, 0.0, 0.0).left)
  t.nearF64("a sound 343 m away is heard a second later", between(near, away), 47860.0, 3.0)
  t.nearF64("less the lead", between(firstOf(farClick(343.0, 0.0, 1200.0).left), away), 1200.0, 1.0)
  t.ok("a lead never starts a sound early", firstOf(farClick(1.0, 0.0, 1200.0).left) >= 0)
}

const wall = (t: Suite): void => {
  let last = farClick(1.0, 0.0, 0.0)
  let quieter = true
  let duller = true
  for (let k: i32 = 1; k <= 5; k++) {
    const next = farClick(1.0, toF64(k) * 0.2, 0.0)
    const low = band(last.left, 100.0, 300.0) - band(next.left, 100.0, 300.0)
    const high = band(last.left, 4000.0, 8000.0) - band(next.left, 4000.0, 8000.0)
    quieter = quieter && low > 1.0
    duller = duller && high > low + 0.5
    last = next
  }
  t.ok("more wall is quieter at every step", quieter)
  t.ok("and duller at every step", duller)
}

/** The pitch heard from a 1 kHz tone that passes by at 30 m/s, before or after it does. */
const passing = (from: f64): f64 => {
  const world = small()
  const take = new Take(40000)
  const voice = world.playAt(world.addLoop(tone(48000, 1000.0, 0.5), 0), 1.0, 0.0, from, 1.0, SOUND_NOW)
  for (let step: i32 = 0; step < 50; step++) {
    world.moveTo(voice, 1.0, 0.0, from + (30.0 * toF64(step)) / 60.0)
    take.more(world, 800)
  }
  return pitchOf(spectrum(take.left, 20000), SOUND_RATE, 700.0, 1400.0)
}

const movement = (t: Suite): void => {
  const coming = passing(-60.0)
  const going = passing(35.0)
  t.ok("a tone that comes at 30 m/s is as much higher as Doppler says", Math.abs(coming / ((1000.0 * SPEED) / (SPEED - 30.0)) - 1.0) < 0.01)
  t.ok("and one that goes is as much lower", Math.abs(going / ((1000.0 * SPEED) / (SPEED + 30.0)) - 1.0) < 0.01)

  const world = small()
  const take = new Take(48000)
  const voice = world.playAt(world.addLoop(tone(48000, 1000.0, 0.5), 0), 0.0, 0.0, -10.0, 1.0, SOUND_NOW)
  take.until(world, 4096)
  world.moveTo(voice, 0.0, 0.0, -300.0)
  take.until(world, 20000)
  world.moveTo(voice, 0.0, 0.0, -10.0)
  take.until(world, 48000)
  t.nearF64("a leap across the map does not bend the pitch", pitchOf(spectrum(take.left, 20000), SOUND_RATE, 200.0, 5000.0), 1000.0, 1.0)
  t.ok("nor is anything heard of it", beside(take.left, 1000.0, 3000, 48000) < 0.02)
}

const turning = (t: Suite): void => {
  const world = small()
  const take = new Take(60000)
  world.playAt(world.addLoop(tone(48000, 500.0, 0.5), 0), 0.0, 0.0, -1.0, 1.0, SOUND_NOW)
  while (take.taken() < 60000) {
    const angle = Math.min((toF64(take.taken()) - 4800.0) / 48000.0, 1.0) * TURN
    const a = Math.max(angle, 0.0)
    world.listen(0.0, 0.0, 0.0, Math.sin(a), 0.0, -Math.cos(a), 0.0, 1.0, 0.0)
    take.more(world, 800)
  }
  t.ok("a full turn in a second has no click over -60 dB on the left", beside(take.left, 500.0, 4000, 60000) < 0.001)
  t.ok("nor on the right", beside(take.right, 500.0, 4000, 60000) < 0.001)
  // Slow enough for the ears to be aimed only every few blocks.
  const slow = small()
  const creep = new Take(60000)
  slow.playAt(slow.addLoop(tone(48000, 500.0, 0.5), 0), 0.0, 0.0, -1.0, 1.0, SOUND_NOW)
  while (creep.taken() < 60000) {
    const a = toF64(creep.taken()) * (TURN / 960000.0)
    slow.listen(0.0, 0.0, 0.0, Math.sin(a), 0.0, -Math.cos(a), 0.0, 1.0, 0.0)
    creep.more(slow, 128)
  }
  t.ok("a turn in twenty seconds has no click either", beside(creep.left, 500.0, 4000, 60000) < 0.001 && beside(creep.right, 500.0, 4000, 60000) < 0.001)
  t.ok("and still turns", loudnessDb(creep.left, 57000, 60000) - loudnessDb(creep.right, 57000, 60000) > 0.04)
  t.ok("the full turn is louder on the left at first, then on the right", loudnessDb(take.left, 15000, 18000) - loudnessDb(take.right, 15000, 18000) > 0.15 && loudnessDb(take.right, 39000, 42000) - loudnessDb(take.left, 39000, 42000) > 0.15)
}

/** The answer to a click at an angle from ahead, through speakers. */
const speakerClick = (angle: f64): Take => {
  const world = small()
  const take = new Take(1024)
  world.headphones(false)
  world.setLead(LEAD)
  take.until(world, 512)
  world.playAt(world.add(click(0.5)), Math.sin(angle), 0.0, -Math.cos(angle), 1.0, SOUND_NOW)
  take.until(world, 1024)
  return take
}

const speakers = (t: Suite): void => {
  let steady = true
  let bare = true
  for (let k: i32 = 0; k < 16; k++) {
    const take = speakerClick((toF64(k) * TURN) / 16.0)
    const l = sample(take.left, 512)
    const r = sample(take.right, 512)
    steady = steady && Math.abs(l * l + r * r - 0.25) < 0.0001
    set(take.left, 512, 0.0)
    set(take.right, 512, 0.0)
    bare = bare && peakOf(take.left) === 0.0 && peakOf(take.right) === 0.0
  }
  t.ok("through speakers every direction has the same power", steady)
  t.ok("and one click stays one sample, with no filter and no delay", bare)
  const right = speakerClick(TURN / 4.0)
  t.ok("the right speaker has what is on the right", sample(right.right, 512) > 0.49 && Math.abs(sample(right.left, 512)) < 0.01)

  const world = small()
  const take = new Take(24000)
  world.playAt(world.addLoop(tone(48000, 500.0, 0.5), 0), 1.0, 0.0, 0.0, 1.0, SOUND_NOW)
  take.until(world, 12800)
  world.headphones(false)
  take.until(world, 24000)
  t.ok("the change to speakers does not click", beside(take.right, 500.0, 4000, 24000) < 0.02)
}

/** How many samples of `got`, from `at` on, are not `want` on a loop from `loop`. */
const wrong = (got: readonly f32[], at: i32, want: readonly f32[], loop: i32): i32 => {
  let count: f64 = 0.0
  let k: i32 = 0
  for (let i: i32 = 0; i < toI32(got.length); i++) {
    if (i < at) {
      count += sample(got, i) === 0.0 ? 0.0 : 1.0
      continue
    }
    if (loop < 0 && k >= toI32(want.length)) {
      count += sample(got, i) === 0.0 ? 0.0 : 1.0
      continue
    }
    count += sample(got, i) === sample(want, k) ? 0.0 : 1.0
    k = plus(k, 1)
    if (loop >= 0 && k >= toI32(want.length)) {
      k = loop
    }
  }
  return toI32(count)
}

const exact = (t: Suite): void => {
  const sound = marked(1000)
  const world = small()
  const once = world.add(sound)
  const take = new Take(4096)
  world.playNote(once, 0, 677.0, 1.0, 1.0, -1.0)
  take.until(world, 4096)
  t.ok("a note starts on its frame inside a block, and is the sound bit for bit", wrong(take.left, 677, sound, -1) === 0)
  t.ok("and all of it is on the side it is panned to", peakOf(take.right) === 0.0)

  const looped = small()
  const rounds = new Take(8192)
  looped.playNote(looped.addLoop(sound, 301), 0, 39.0, 1.0, 1.0, -1.0)
  rounds.until(looped, 8192)
  t.ok("a loop joins with no gap and no repeat", wrong(rounds.left, 39, sound, 301) === 0)

  const tiny = small()
  const few = marked(3)
  const spun = new Take(2048)
  tiny.playNote(tiny.addLoop(few, 0), 0, 5.0, 1.0, 1.0, -1.0)
  spun.until(tiny, 2048)
  t.ok("nor does a loop of three samples", wrong(spun.left, 5, few, 0) === 0)

  const uneven = small()
  const pieces = new Take(8192)
  uneven.playNote(uneven.addLoop(sound, 301), 0, 39.0, 1.0, 1.0, -1.0)
  while (pieces.taken() < 7800) {
    pieces.more(uneven, 1)
    pieces.more(uneven, 130)
    pieces.more(uneven, 259)
  }
  let same = true
  for (let i: i32 = 0; i < 7800; i++) {
    same = same && sample(pieces.left, i) === sample(rounds.left, i)
  }
  t.ok("the size of a mix does not change it", same)
  t.nearF64("and the clock counts every frame", uneven.now(), toF64(pieces.taken()), 0.0)

  // Through speakers a placed sound is the samples too, less the pan.
  const placed = small()
  const heard = new Take(2048)
  placed.headphones(false)
  placed.setLead(LEAD)
  heard.until(placed, 512)
  placed.playAt(placed.add(sound), 1.0, 0.0, 0.0, 1.0, 677.0)
  heard.until(placed, 2048)
  t.ok("a placed sound starts on its frame too", wrong(heard.right, 677, sound, -1) === 0)

  const past = small()
  const now = new Take(4096)
  now.until(past, 1024)
  past.playNote(past.add(sound), 0, 3.0, 1.0, 1.0, -1.0)
  now.until(past, 4096)
  t.ok("a start that has passed is the next frame", wrong(now.left, 1024, sound, -1) === 0)

  const high = small()
  const octave = new Take(20000)
  high.playNote(high.addLoop(tone(48000, 1000.0, 0.5), 0), 0, SOUND_NOW, 1.5, 1.0, 0.0)
  octave.until(high, 20000)
  t.nearF64("a rate of 1.5 is a fifth up", pitchOf(spectrum(octave.left, 1000), SOUND_RATE, 500.0, 4000.0), 1500.0, 0.5)
  t.ok("with nothing beside it", beside(octave.left, 1500.0, 100, 20000) < 0.0005)
}

const music = (t: Suite): void => {
  const world = small()
  const take = new Take(24000)
  const sound = world.addLoop(tone(48000, 1000.0, 0.5), 0)
  world.playNote(sound, 3, SOUND_NOW, 1.0, 1.0, -1.0)
  world.playNote(sound, 4, SOUND_NOW, 1.0, 1.0, 1.0)
  take.until(world, 4864)
  world.fadeLayer(3, 0.0, 4800.0)
  take.until(world, 24000)
  const before = loudnessDb(take.left, 0, 4800)
  t.nearF64("a layer fades under a note that sounds", loudnessDb(take.left, 7240, 7288) - before, -6.02, 0.5)
  t.ok("to nothing", loudnessDb(take.left, 9900, 24000) < -200.0)
  t.ok("without a click", beside(take.left, 1000.0, 200, 24000) < 0.0005)
  t.nearF64("and leaves the other layers alone", loudnessDb(take.right, 9600, 14400) - before, 0.0, 0.01)
}

const buses = (t: Suite): void => {
  const world = small()
  const take = new Take(96000)
  const sound = world.addLoop(tone(48000, 1000.0, 0.5), 0)
  world.playNote(sound, SOUND_NO_LAYER, SOUND_NOW, 1.0, 1.0, -1.0)
  const other = world.playNote(sound, SOUND_NO_LAYER, 48000.0, 1.0, 1.0, 1.0)
  world.setBus(other, SOUND_INTERFACE)
  world.duck(SOUND_MUSIC, SOUND_INTERFACE, 0.5)
  take.until(world, 9600)
  const full = loudnessDb(take.left, 4800, 9600)
  world.fadeBus(SOUND_MUSIC, 0.5, 4800.0)
  take.until(world, 57600)
  t.nearF64("a bus fades", loudnessDb(take.left, 19200, 24000) - full, -6.02, 0.02)
  t.nearF64("a bus goes down under another", loudnessDb(take.left, 52800, 57600) - full, -12.04, 0.05)
  t.nearF64("which is not turned down itself", loudnessDb(take.right, 52800, 57600) - full, 0.0, 0.05)
  world.stop(other)
  take.until(world, 96000)
  t.nearF64("and comes back after", loudnessDb(take.left, 91200, 96000) - full, -6.02, 0.5)
  t.ok("none of it clicks", beside(take.left, 1000.0, 200, 96000) < 0.0005)

  // A bus with nothing on it still goes where it was sent, so the first note is not played at the old volume.
  const idle = small()
  const late = new Take(14400)
  idle.fadeBus(SOUND_MUSIC, 0.5, 480.0)
  late.until(idle, 4864)
  idle.playNote(idle.addLoop(tone(48000, 1000.0, 0.5), 0), SOUND_NO_LAYER, SOUND_NOW, 1.0, 1.0, -1.0)
  late.until(idle, 14400)
  t.nearF64("a silent bus fades too", loudnessDb(late.left, 4864, 4912) - loudnessDb(late.left, 9664, 9712), 0.0, 0.05)
}

const crowd = (t: Suite): void => {
  const world = small()
  const take = new Take(48000)
  const hum = world.addLoop(tone(48000, 1000.0, 0.5), 0)
  let first: i32 = SOUND_NO_VOICE
  for (let i: i32 = 0; i < SOUND_VOICES; i++) {
    const voice = world.playAt(hum, 0.0, 0.0, -1.0, 0.002, SOUND_NOW)
    first = i === 0 ? voice : first
  }
  t.ok("256 voices play", world.voiceCount() === SOUND_VOICES && world.refused() === 0)
  t.ok("and the next is refused", world.playAt(hum, 0.0, 0.0, -1.0, 1.0, SOUND_NOW) === SOUND_NO_VOICE && world.refused() === 1)
  take.until(world, 4096)
  t.ok("64 of them are heard", world.heard() === SOUND_HEARD)
  // One voice, as loud as those 64 add up to.
  const single = small()
  const alone = new Take(4096)
  single.playAt(single.addLoop(tone(48000, 1000.0, 0.5), 0), 0.0, 0.0, -1.0, 0.128, SOUND_NOW)
  alone.until(single, 4096)
  t.nearF64("as loud as 64 are", loudnessDb(take.right, 2048, 4096) - loudnessDb(alone.right, 2048, 4096), 0.0, 0.05)
  world.stop(first)
  t.ok("a stopped voice is over at once", !world.playing(first))
  take.until(world, 8192)
  t.ok("and makes room", world.voiceCount() === SOUND_VOICES - 1)
  const next = world.playAt(hum, 0.0, 0.0, -1.0, 0.5, SOUND_NOW)
  t.ok("a handle is not used again", next !== SOUND_NO_VOICE && next !== first && !world.playing(first))
  take.until(world, 12288)
  t.ok("a louder voice takes the place of a quiet one", world.heard() === SOUND_HEARD && loudnessDb(take.right, 10240, 12288) - loudnessDb(take.right, 2048, 4096) > 8.0)
  t.ok("and nothing clicks", beside(take.right, 1000.0, 6000, 8192) < 0.0005)
}

/** Start `count` quiet notes of `sound`, all on the left. */
const crowdWith = (world: SoundWorld, sound: i32, count: i32): void => {
  for (let i: i32 = 0; i < count; i++) {
    world.playNote(sound, 0, SOUND_NOW, 1.0, 0.02, -1.0)
  }
}

/** Whether a quiet voice is still heard with 64 louder ones, when it has `priority`. */
const kept = (priority: i32): boolean => {
  const world = small()
  const take = new Take(16384)
  const voice = world.playNote(world.addLoop(tone(48000, 3000.0, 0.5), 0), 0, SOUND_NOW, 1.0, 0.01, 1.0)
  world.setPriority(voice, priority)
  const hum = world.addLoop(tone(48000, 500.0, 0.5), 0)
  take.until(world, 1024)
  crowdWith(world, hum, 70)
  take.until(world, 16384)
  return loudnessDb(take.right, 8192, 16384) > -60.0
}

const giving = (t: Suite): void => {
  t.ok("the quietest of 65 gives way", !kept(0))
  t.ok("unless its priority is higher", kept(1))
  t.ok("a lower priority does not help", !kept(-1))

  const world = small()
  const take = new Take(4096)
  const voice = world.playNote(world.addLoop(tone(48000, 1000.0, 0.5), 0), 0, SOUND_NOW, 1.0, 1.0, -1.0)
  take.until(world, 2048)
  world.stop(voice)
  take.until(world, 4096)
  t.ok("a voice that stops dies away", beside(take.left, 1000.0, 200, 4096) < 0.005)
  t.ok("in 5 ms", loudnessDb(take.left, 2048, 2200) > -40.0 && loudnessDb(take.left, 2048 + 256, 4096) < -200.0)
  t.ok("and not sooner", loudnessDb(take.left, 2048 + 132, 2048 + 190) > -20.0)
  t.ok("and its place is free", world.voiceCount() === 0)
}

const unheard = (t: Suite): void => {
  // Three seconds of three pitches: the one that is heard says how far it is.
  const long = quiet(72000)
  for (let i: i32 = 0; i < 72000; i++) {
    const hz: f64 = i < 24000 ? 500.0 : i < 48000 ? 1000.0 : 2000.0
    set(long, i, 0.5 * Math.sin((TURN * hz * toF64(i)) / toF64(SOUND_RATE)))
  }
  const world = small()
  const take = new Take(48000)
  const voice = world.playNote(world.add(long), 0, SOUND_NOW, 1.0, 0.0, -1.0)
  take.until(world, 30016)
  t.ok("a voice too quiet to hear is not mixed", world.heard() === 0 && world.playing(voice))
  world.setVolume(voice, 1.0)
  take.until(world, 46000)
  t.nearF64("but it has moved on in its sound", pitchOf(spectrum(take.left, 31000), SOUND_RATE, 300.0, 4000.0), 1000.0, 1.0)
  t.ok("and comes in without a click", beside(take.left, 1000.0, 29000, 46000) < 0.005)
  take.until(world, 48000)
  while (world.now() < 73000.0) {
    take.more(world, BLOCK)
  }
  t.ok("a sound that ends frees its voice", !world.playing(voice) && world.voiceCount() === 0)
}

const live = (t: Suite): void => {
  const world = small()
  const take = new Take(4096)
  world.headphones(false)
  take.until(world, 512)
  const sound = marked(SOUND_LIVE_FRAMES)
  const voice = world.playLive(1.0, 0.0, 0.0, 1.0)
  t.ok("a live voice takes what it is given", world.pushLive(voice, sound, 1000) === 1000 && world.liveHeld(voice) === 1000)
  take.until(world, 2048)
  let same = true
  for (let i: i32 = 0; i < 1000; i++) {
    same = same && sample(take.right, plus(512, i)) === sample(sound, i)
  }
  t.ok("and plays it as it is", same)
  t.ok("then silence", loudnessDb(take.right, 1792, 2048) < -200.0 && world.liveHeld(voice) === 0)
  t.ok("it holds 4,096", world.pushLive(voice, sound, 9999) === SOUND_LIVE_FRAMES && world.pushLive(voice, sound, 1) === 0)
  take.until(world, 2176)
  t.ok("and has room for what was played", world.pushLive(voice, sound, 9999) === BLOCK)
  let count: i32 = 1
  while (count < 100 && world.playLive(1.0, 0.0, 0.0, 1.0) !== SOUND_NO_VOICE) {
    count += 1
  }
  t.ok("16 play at once", count === SOUND_LIVE)
  world.stop(voice)
  take.until(world, 2816)
  const next = world.playLive(1.0, 0.0, 0.0, 1.0)
  t.ok("a stopped one makes room", world.pushLive(voice, sound, 10) === 0 && next !== SOUND_NO_VOICE)
  t.ok("and leaves none of its sound behind", world.liveHeld(next) === 0)
  const note = world.playNote(world.add(sound), 0, SOUND_NOW, 1.0, 1.0, 0.0)
  t.ok("only a live voice takes blocks", world.pushLive(note, sound, 10) === 0 && world.liveHeld(note) === 0)
}

/** The furthest a signal moves from one sample to the next. */
const leap = (xs: readonly f32[], from: i32, to: i32): f64 => {
  let most: f64 = 0.0
  for (let i: i32 = from; i < to; i++) {
    most = Math.max(most, Math.abs(sample(xs, i) - sample(xs, plus(i, -1))))
  }
  return most
}

/** A live voice's level is held at a half, so that any jump is one of the mixer's own. */
const liveEdges = (t: Suite): void => {
  const flat = quiet(1024)
  flat.fill(0.5)
  const world = small()
  const take = new Take(4096)
  world.headphones(false)
  // The change to speakers is over before the voice starts.
  new Take(512).until(world, 512)
  const voice = world.playLive(1.0, 0.0, 0.0, 1.0)
  world.pushLive(voice, flat, 1000)
  take.until(world, 1152)
  // It is on its way out, and gives its slot back in the block that comes next.
  world.pushLive(voice, flat, 1024)
  take.until(world, 1280)
  t.ok("a live voice that is given more in time loses only the block", world.liveHeld(voice) === 896)
  take.until(world, 2048)
  t.ok("it runs out and comes back without a click", leap(take.right, 1, 2048) < 0.02 && loudnessDb(take.right, 1920, 2048) > -10.0)
  world.setVolume(voice, 0.0)
  take.until(world, 2560)
  world.pushLive(voice, flat, 1024)
  world.setVolume(voice, 1.0)
  take.until(world, 3072)
  t.ok("and so does one that was too quiet", leap(take.right, 2048, 3072) < 0.02 && loudnessDb(take.right, 2944, 3072) > -10.0)
  // Pushed and mixed in step, the voice has nothing waiting when it is stopped.
  take.until(world, 3584)
  t.ok("a live voice has nothing waiting", world.liveHeld(voice) === 0)
  world.stop(voice)
  take.until(world, 4096)
  t.ok("and dies away when it is stopped", leap(take.right, 3072, 4096) < 0.02 && loudnessDb(take.right, 3968, 4096) < -200.0)
  const fading = world.playLive(1.0, 0.0, 0.0, 1.0)
  world.pushLive(fading, flat, 1024)
  const fades = new Take(1024)
  fades.until(world, 256)
  world.setVolume(fading, 0.0)
  fades.until(world, 768)
  t.ok("one that gives its slot up loses each block once", world.liveHeld(fading) === 256)
  world.stop(fading)
  fades.until(world, 1024)
  const hushed = world.playLive(1.0, 0.0, 0.0, 1.0)
  const after = new Take(1280)
  world.pushLive(hushed, flat, 100)
  after.until(world, 128)
  world.pushLive(hushed, quiet(1024), 1024)
  after.until(world, 1280)
  t.ok("silence that follows a gap is silence", leap(after.right, 1, 1280) < 0.02 && loudnessDb(after.right, 1024, 1152) < -200.0)
}

const loudest = (t: Suite): void => {
  const world = small()
  const take = new Take(4096)
  const sound = world.addLoop(tone(48000, 1000.0, 0.79), 0)
  world.playNote(sound, 0, SOUND_NOW, 1.0, 1.0, -1.0)
  take.until(world, 4096)
  t.ok("a mix up to 0.79 is not touched", apart(take.left, tone(4096, 1000.0, 0.79)) === 0.0)
  for (let i: i32 = 0; i < 20; i++) {
    world.playNote(sound, 0, SOUND_NOW, 1.0, 5.0, -1.0)
  }
  const loud = new Take(4096)
  loud.until(world, 4096)
  t.ok("one of eighty times full scale stays within it", peakOf(loud.left) <= 1.0 && peakOf(loud.left) > 0.99)
  const huge = new Take(2048)
  world.playNote(world.addLoop(tone(48000, 1000.0, 100000.0), 0), 0, SOUND_NOW, 1.0, 1000.0, 1.0)
  huge.until(world, 2048)
  t.ok("so does one of a hundred million times", peakOf(huge.right) === 1.0)
}

/** A click behind, in a slot that a loud sound above has or has not just left. */
const slotAfter = (used: boolean): Take => {
  const world = small()
  const take = new Take(8192)
  const hum = world.addLoop(tone(4800, 1000.0, 0.7), 0)
  const tap = world.add(click(0.5))
  if (used) {
    const voice = world.playAt(hum, 0.0, 1.0, 0.0, 1.0, SOUND_NOW)
    take.until(world, 1024)
    world.stop(voice)
  }
  take.until(world, 4096)
  world.playAt(tap, 0.0, 0.0, 1.0, 1.0, SOUND_NOW)
  take.until(world, 8192)
  return take
}


/** A steady tone that is moved, hidden or heard another way at frame 4,096. */
const jolt = (speakers: boolean, what: i32): f64 => {
  const world = small()
  const take = new Take(12000)
  world.headphones(!speakers)
  take.until(world, 1024)
  const hum = world.addLoop(tone(48000, 500.0, 0.5), 0)
  const voice = what === 1 ? world.playAt(hum, -1.0, 0.0, -1.0, 1.0, SOUND_NOW) : world.playAt(hum, -0.9, 0.0, 0.0, 1.0, SOUND_NOW)
  take.until(world, 4096)
  if (what === 0) {
    world.moveTo(voice, 0.9, 0.0, 0.0)
  } else if (what === 1) {
    world.moveTo(voice, 1.0, 0.0, -1.0)
  } else if (what === 2) {
    world.occlude(voice, 1.0)
  } else {
    world.headphones(speakers)
  }
  while (take.taken() < 12000) {
    take.more(world, what === 3 ? 16 : BLOCK)
  }
  return Math.max(beside(take.left, 500.0, 3000, 12000), beside(take.right, 500.0, 3000, 12000))
}

/** A click that starts at frame 8,192 20 m ahead, put there at once or while it waits. */
const setOut = (moved: boolean): Take => {
  const world = small()
  world.setLead(1200.0)
  const take = new Take(14000)
  const voice = world.playAt(world.add(click(0.5)), 0.0, 0.0, moved ? -2.0 : -20.0, 1.0, 8192)
  take.until(world, 4096)
  if (moved) {
    world.moveTo(voice, 0.0, 0.0, -20.0)
  }
  take.until(world, 14000)
  return take
}

const smooth = (t: Suite): void => {
  const moved = setOut(true)
  t.ok("a sound moved before it starts is heard from where it is", apartFrom(moved, setOut(false), 0) === 0.0 && peakOf(moved.left) > 0.001)
  t.ok("a voice hears nothing of the one that had its slot", apartFrom(slotAfter(true), slotAfter(false), 4096) === 0.0)
  t.ok("a leap from one ear to the other is spread out", jolt(false, 0) < 0.021)
  t.ok("and from one speaker to the other", jolt(true, 1) < 0.0012)
  t.ok("so is a wall that comes down at once", jolt(false, 2) < 0.008)
  t.ok("a change to speakers or headphones dips first, however small the mix", jolt(false, 3) < 0.005 && jolt(true, 3) < 0.005)

  // Speakers, across to the other side, and headphones again.
  const world = small()
  const plain = small()
  const take = new Take(24000)
  const same = new Take(24000)
  const voice = world.playAt(world.addLoop(tone(48000, 500.0, 0.5), 0), 1.0, 0.0, 0.0, 1.0, SOUND_NOW)
  plain.playAt(plain.addLoop(tone(48000, 500.0, 0.5), 0), -1.0, 0.0, 0.0, 1.0, SOUND_NOW)
  take.until(world, 4096)
  world.headphones(false)
  take.until(world, 5120)
  world.moveTo(voice, -1.0, 0.0, 0.0)
  take.until(world, 12032)
  world.headphones(true)
  take.until(world, 24000)
  same.until(plain, 24000)
  t.ok("back on headphones a sound is where it has gone to", apartFrom(take, same, 12288) === 0.0)

  const drift = small()
  const bent = new Take(24000)
  drift.playNote(drift.addLoop(tone(48000, 1000.0, 0.5), 0), 0, SOUND_NOW, 1.001, 1.0, -1.0)
  bent.until(drift, 24000)
  t.ok("a rate a thousandth up is a clean tone", beside(bent.left, 1001.0, 200, 24000) < 0.000002)
  t.nearF64("as loud as it was", loudnessDb(bent.left, 200, 24000) - loudnessDb(tone(24000, 1000.0, 0.5), 200, 24000), 0.0, 0.001)
}

/**
 * Sixty-four notes on the left at a gain of 0.02, and what one on the right
 * does beside them. One that waits was heard before they were. With `again`, one
 * that was heard before they were has ended, and this one has its place.
 */
const beside64 = (priority: i32, gain: f64, waits: boolean, again: boolean): f64 => {
  const world = small()
  const take = new Take(12288)
  const hum = world.addLoop(tone(48000, 500.0, 0.5), 0)
  let voice: i32 = SOUND_NO_VOICE
  if (waits || again) {
    voice = world.playNote(hum, 0, SOUND_NOW, 1.0, 0.1, 1.0)
  }
  crowdWith(world, hum, SOUND_HEARD)
  take.until(world, 1024)
  if (again) {
    world.stop(voice)
  }
  if (waits) {
    world.setVolume(voice, 0.0)
  }
  take.until(world, 2048)
  if (waits) {
    world.setVolume(voice, gain)
  } else {
    voice = world.playNote(hum, 0, SOUND_NOW, 1.0, gain, 1.0)
  }
  world.setPriority(voice, priority)
  take.until(world, 12288)
  return loudnessDb(take.right, 8192, 12288)
}

const ranks = (t: Suite): void => {
  t.ok("a voice that has been heard takes no slot by being a little louder", beside64(0, 0.024, true, false) < -200.0)
  t.ok("it does by being half as loud again", beside64(0, 0.034, true, false) > -45.0)
  t.ok("one that starts needs only be louder", beside64(0, 0.024, false, false) > -45.0 && beside64(0, 0.01, false, false) < -200.0)
  t.ok("also in the place of one that was heard and has ended", beside64(0, 0.024, false, true) > -45.0)
  t.ok("or of a higher priority", beside64(1, 0.01, false, false) > -52.0)
  // A quiet voice of a higher priority holds its slot while a louder one takes another.
  const world = small()
  const take = new Take(12288)
  const hum = world.addLoop(tone(48000, 500.0, 0.5), 0)
  const held = world.playNote(hum, 0, SOUND_NOW, 1.0, 0.01, 1.0)
  world.setPriority(held, 1)
  crowdWith(world, hum, SOUND_HEARD - 1)
  // Twenty turns of the tone, so the newcomer is in step with the rest.
  take.until(world, 1920)
  world.playNote(hum, 0, SOUND_NOW, 1.0, 0.2, -1.0)
  take.until(world, 12288)
  t.nearF64("a louder voice takes the slot of one with no priority", loudnessDb(take.left, 8160, 12288) - loudnessDb(take.left, 960, 1920), 1.16, 0.05)
  t.ok("and not of a quieter one that has it", loudnessDb(take.right, 8192, 12288) > -52.0)
  // The one that is put out here is by far the loudest, so that a cut would be heard.
  const crowd = small()
  const last = new Take(8192)
  const loud = crowd.playNote(crowd.addLoop(tone(48000, 1000.0, 0.5), 0), 0, SOUND_NOW, 1.0, 1.0, 1.0)
  crowd.setPriority(loud, -1)
  const rest = crowd.addLoop(tone(48000, 500.0, 0.5), 0)
  crowdWith(crowd, rest, SOUND_HEARD - 1)
  last.until(crowd, 1930)
  crowd.playNote(rest, 0, SOUND_NOW, 1.0, 0.02, -1.0)
  last.until(crowd, 8192)
  t.ok("a voice that is put out dies away", beside(last.right, 1000.0, 200, 8192) < 0.005 && loudnessDb(last.right, 4096, 8192) < -200.0)
  // One that waits and is not loud enough holds up no other.
  const line = small()
  const heard = new Take(12288)
  const drone = line.addLoop(tone(48000, 500.0, 0.5), 0)
  const waiter = line.playNote(drone, 0, SOUND_NOW, 1.0, 0.1, -1.0)
  crowdWith(line, drone, SOUND_HEARD)
  heard.until(line, 960)
  line.setVolume(waiter, 0.0)
  heard.until(line, 1920)
  line.setVolume(waiter, 0.026)
  line.playNote(drone, 0, SOUND_NOW, 1.0, 0.024, 1.0)
  heard.until(line, 12288)
  t.ok("a voice that waits does not keep out one that starts", loudnessDb(heard.right, 8192, 12288) > -45.0)
  // Of two that wait, the one of the higher priority is taken first.
  const queue = small()
  const taken = new Take(12288)
  const low = queue.addLoop(tone(48000, 500.0, 0.5), 0)
  crowdWith(queue, low, SOUND_HEARD)
  taken.until(queue, 1920)
  queue.setPriority(queue.playNote(low, 0, SOUND_NOW, 1.0, 0.5, -1.0), -1)
  queue.setPriority(queue.playNote(low, 0, SOUND_NOW, 1.0, 0.01, 1.0), 1)
  taken.until(queue, 12288)
  t.ok("of two that wait, priority goes before loudness", loudnessDb(taken.right, 8192, 12288) > -52.0)
}

const spoilt = (t: Suite): void => {
  const bad = marked(1000)
  set(bad, 100, NAN)
  set(bad, 900, INFINITE)
  const good = marked(2048)
  const world = small()
  const take = new Take(2048)
  world.headphones(false)
  take.until(world, 512)
  world.playNote(world.addLoop(good, 0), 0, SOUND_NOW, 1.0, 1.0, 1.0)
  world.playNote(world.addLoop(bad, 0), 0, SOUND_NOW, 1.0, 1.0, -1.0)
  world.pushLive(world.playLive(-1.0, 0.0, 0.0, 1.0), bad, 1000)
  take.until(world, 2048)
  let same = true
  for (let i: i32 = 0; i < 1024; i++) {
    same = same && sample(take.right, plus(512, i)) === sample(good, i)
  }
  t.ok("a bad sample harms no other voice", same)

  const idle = small()
  const none = new Take(2048)
  const voice = idle.playLive(1.0, 0.0, 0.0, 0.0)
  idle.pushLive(voice, marked(1000), 1000)
  none.until(idle, 1024)
  t.ok("a live voice too quiet to hear still plays through its blocks", idle.liveHeld(voice) === 0)
}


/** Every call with a value that makes no sense. The mix has to stay a mix. */
const nonsense = (t: Suite): void => {
  const world = new SoundWorld(-5)
  t.ok("a bank of less than nothing is one of a second", world.add(quiet(47000)) !== SOUND_NO_SOUND && world.add(quiet(2000)) === SOUND_NO_SOUND)
  const bank = small()
  t.ok("a sound that does not fit is refused", bank.add(quiet(200001)) === SOUND_NO_SOUND)
  t.ok("so is an empty one", bank.add([]) === SOUND_NO_SOUND)
  t.ok("and a loop from past its end", bank.addLoop(marked(10), 10) === SOUND_NO_SOUND && bank.addLoop(marked(10), -1) === SOUND_NO_SOUND)
  let count: i32 = 0
  while (count < 5000 && bank.add(click(0.5)) !== SOUND_NO_SOUND) {
    count += 1
  }
  t.ok("a bank has 1,024 sounds", count === SOUND_SOUNDS)

  const bad = tone(4800, 1000.0, 0.5)
  set(bad, 100, NAN)
  set(bad, 200, INFINITE)
  set(bad, 300, -1.0e30)
  const odd = small()
  const take = new Take(24000)
  const sound = odd.addLoop(bad, 0)
  const values: f64[] = [NAN, INFINITE, -INFINITE, -1.0, 1.0e300, -1.0e300, 0.5]
  for (const x of values) {
    odd.listen(x, x, x, x, x, x, x, x, x)
    odd.listen(0.0, 0.0, 0.0, x, 0.0, 0.0, x, 0.0, 0.0)
    odd.setLead(x)
    const a = odd.playAt(sound, 1.0, 0.0, 0.0, x, x)
    odd.playAt(sound, x, x, x, 1.0, SOUND_NOW)
    const b = odd.playNote(sound, 3, x, x, x, x)
    const c = odd.playLive(1.0, 1.0, 1.0, x)
    odd.pushLive(c, bad, toI32(bad.length))
    odd.moveTo(a, x, x, x)
    odd.occlude(a, x)
    odd.setVolume(b, x)
    odd.fadeLayer(3, x, x)
    odd.fadeBus(SOUND_EFFECTS, x, x)
    odd.duck(SOUND_MUSIC, SOUND_EFFECTS, x)
    take.more(odd, 1024)
  }
  odd.fadeBus(SOUND_EFFECTS, 1.0, 0.0)
  odd.listen(0.0, 0.0, 0.0, 0.0, 0.0, -1.0, 0.0, 1.0, 0.0)
  take.until(odd, 24000)
  t.ok("no bad number reaches the mix", badSamples(take.left) === 0 && badSamples(take.right) === 0)
  t.ok("which stays within full scale", peakOf(take.left) <= 1.0 && peakOf(take.right) <= 1.0)
  t.ok("a place that is not one is refused", odd.refused() > 0 && odd.playAt(sound, NAN, 0.0, 0.0, 1.0, SOUND_NOW) === SOUND_NO_VOICE)

  const wild = small()
  const plain = new Take(1024)
  const none: i32[] = [-1, 255, 256, 2147483647, -2147483648]
  for (const n of none) {
    wild.moveTo(n, 0.0, 0.0, 0.0)
    wild.occlude(n, 1.0)
    wild.setVolume(n, 1.0)
    wild.setPriority(n, 1)
    wild.setBus(n, n)
    wild.stop(n)
    wild.pushLive(n, bad, n)
    wild.fadeBus(n, 0.0, 0.0)
    wild.fadeLayer(n, 0.0, 0.0)
    wild.duck(n, n, 1.0)
    wild.mix(new Float32Array(3), n)
  }
  t.ok("a sound that is not there is refused", wild.playAt(0, 0.0, 0.0, 0.0, 1.0, SOUND_NOW) === SOUND_NO_VOICE && wild.playNote(-1, 0, SOUND_NOW, 1.0, 1.0, 0.0) === SOUND_NO_VOICE)
  t.ok("no handle is no voice", !wild.playing(SOUND_NO_VOICE) && wild.liveHeld(SOUND_NO_VOICE) === 0)
  plain.until(wild, 1024)
  t.ok("and nothing played", peakOf(plain.left) === 0.0 && clickSize(plain.right, 0, 1024) === 0.0)
}

/** The near ear less the far one for a sound at the right, about a pitch, in dB. */
const shadow = (side: Take, hz: f64): f64 => band(side.right, hz * 0.94, hz * 1.06) - band(side.left, hz * 0.94, hz * 1.06)

const shadows = (t: Suite): void => {
  const side = clickAt(1.0, 0.0, 0.0)
  t.ok("the head shades the far ear from 1 kHz up", shadow(side, 1000.0) > 4.0 && shadow(side, 1500.0) > 6.5)
  t.ok("and no lower than that", shadow(side, 1000.0) < 4.5 && shadow(side, 1500.0) < 7.2)
  const few = tone(23, 1000.0, 0.5)
  set(few, 0, 7.0)
  t.ok("a filter that does not fit is not written", toF64(new Ears().look(1.0, 0.0, 0.0, few)) === 0.0 && sample(few, 0) === 7.0)
}

/**
 * Sixty-four repeating notes at a gain of 0.02 on the left, `more` at 0.024
 * beside them, and one at 0.0235 on the right: how loud the right is at last.
 */
const lastOf = (more: i32, apartBy: i32): f64 => {
  const world = small()
  const take = new Take(12288)
  const hum = world.addLoop(tone(48000, 500.0, 0.5), 0)
  crowdWith(world, hum, SOUND_HEARD)
  take.until(world, 2048)
  for (let i: i32 = 0; i < more; i++) {
    world.playNote(hum, 0, SOUND_NOW, 1.0, 0.024, -1.0)
  }
  take.until(world, plus(2048, apartBy))
  world.playNote(hum, 0, SOUND_NOW, 1.0, 0.0235, 1.0)
  take.until(world, 12288)
  return loudnessDb(take.right, 8192, 12288)
}

/** Twelve repeating notes at the right that start at once, over `others` notes at the left. */
const repeated = (others: i32): Take => {
  const world = small()
  const take = new Take(12288)
  crowdWith(world, world.addLoop(tone(48000, 500.0, 0.5), 0), others)
  take.until(world, 2048)
  const loop = world.addLoop(tone(4800, 310.0, 0.5), 0)
  for (let i: i32 = 0; i < 12; i++) {
    world.playNote(loop, 0, 2100.0, 1.0, 0.1, 1.0)
  }
  take.until(world, 12288)
  return take
}

const newcomers = (t: Suite): void => {
  t.ok("of nine that start at once, the ninth is heard too", lastOf(8, 0) > -45.0)
  t.ok("and one that starts while eight take their slots", lastOf(8, 128) > -45.0)
  t.ok("and the last of thirty", lastOf(29, 0) > -45.0)

  // Twelve clicks at once, over 64 notes. Each is one loud sample.
  const world = small()
  const take = new Take(12288)
  crowdWith(world, world.addLoop(tone(48000, 500.0, 0.5), 0), SOUND_HEARD)
  take.until(world, 2048)
  const tap = world.add(click(0.05))
  for (let i: i32 = 0; i < 12; i++) {
    world.playNote(tap, 0, 2100.0, 1.0, 1.0, 1.0)
  }
  take.until(world, 12288)
  let sum: f64 = 0.0
  for (let i: i32 = 2048; i < 12288; i++) {
    sum += sample(take.right, i)
  }
  t.nearF64("a short sound that has to wait keeps its attack", sum, 0.6, 0.0001)
  t.nearF64("the first of them do not wait", sample(take.right, 2100), 0.4, 0.0001)
  t.ok("and the rest are not 10 ms late", loudnessDb(take.right, 2580, 12288) < -200.0)

  // One that is quieter than all of them does not wait: it goes on unheard.
  const room = small()
  const under = new Take(16384)
  const above = room.addLoop(tone(48000, 500.0, 0.5), 0)
  crowdWith(room, above, SOUND_HEARD)
  under.until(room, 2048)
  for (let i: i32 = 0; i < 12; i++) {
    room.playNote(above, 0, SOUND_NOW, 1.0, 0.1, -1.0)
  }
  room.playNote(room.add(tone(9600, 500.0, 0.5)), 1, SOUND_NOW, 1.0, 0.01, 1.0)
  under.until(room, 4096)
  room.fadeLayer(0, 0.0, 0.0)
  under.until(room, 16384)
  t.ok("one that is too quiet for a slot does not wait for one", loudnessDb(under.right, 6144, 11264) > -52.0 && loudnessDb(under.right, 11664, 16384) < -200.0)

  const crowded = repeated(SOUND_HEARD)
  const alone = repeated(0)
  let worst: f64 = 0.0
  for (let i: i32 = 8192; i < 12288; i++) {
    worst = Math.max(worst, Math.abs(sample(crowded.right, i) - sample(alone.right, i)))
  }
  t.nearF64("a sound that repeats keeps its time however late it is heard", worst, 0.0, 0.00001)

  // The loud ones are on a bus that is down, so one that is faint has a slot.
  const down = small()
  const faint = new Take(4096)
  const hum = down.addLoop(tone(48000, 500.0, 0.5), 0)
  down.fadeBus(SOUND_AMBIENCE, 0.0, 0.0)
  for (let i: i32 = 0; i < SOUND_HEARD; i++) {
    down.setBus(down.playNote(hum, 0, SOUND_NOW, 1.0, 1.0, -1.0), SOUND_AMBIENCE)
  }
  down.playNote(hum, 0, SOUND_NOW, 1.0, 0.02, 1.0)
  faint.until(down, 4096)
  t.ok("a voice on a bus that is down takes no slot", loudnessDb(faint.right, 2048, 4096) > -45.0)
}

/** The answer to a click from a live voice at the right. */
const liveClick = (far: f64, hidden: f64, ears: boolean): Take => {
  const world = small()
  const take = new Take(8192)
  world.headphones(ears)
  const voice = world.playLive(far, 0.0, 0.0, 1.0)
  world.occlude(voice, hidden)
  take.until(world, 4096)
  world.pushLive(voice, click(0.5), 16)
  take.until(world, 8192)
  return take
}

const livePlaces = (t: Suite): void => {
  const near = liveClick(1.0, 0.0, true)
  const late = (1000.0 * between(peakAt(near.right), peakAt(near.left))) / toF64(SOUND_RATE)
  t.ok("a live voice is heard by two ears", late >= 0.6 && late <= 0.75 && band(near.right, 4000.0, 16000.0) - band(near.left, 4000.0, 16000.0) >= 8.0)
  const far = liveClick(4.0, 0.0, true)
  const low = band(near.right, 100.0, 400.0) - band(far.right, 100.0, 400.0)
  const high = band(near.right, 8000.0, 16000.0) - band(far.right, 8000.0, 16000.0)
  t.nearF64("a live voice at 4 m is 12 dB quieter", low, 12.04, 0.3)
  t.ok("and duller", high > low + 0.5)
  const hidden = liveClick(1.0, 0.6, true)
  const under = band(near.right, 100.0, 300.0) - band(hidden.right, 100.0, 300.0)
  const over = band(near.right, 4000.0, 8000.0) - band(hidden.right, 4000.0, 8000.0)
  t.ok("a wall makes a live voice quieter, and duller", under > 3.0 && over > under + 2.0)
  const flat = liveClick(4.0, 0.0, false)
  const plain = liveClick(1.0, 0.0, false)
  t.ok("so do they through speakers", band(plain.right, 8000.0, 16000.0) - band(flat.right, 8000.0, 16000.0) > 12.5)

  // Its blocks come one late: the block after the gap is heard.
  const world = small()
  const take = new Take(2048)
  const level = quiet(1024)
  level.fill(0.5)
  world.headphones(false)
  const voice = world.playLive(1.0, 0.0, 0.0, 1.0)
  world.pushLive(voice, level, 1024)
  take.until(world, 1152)
  world.pushLive(voice, level, 1024)
  take.until(world, 2048)
  t.ok("a live voice that misses a block is back in the next", loudnessDb(take.right, 1264, 1280) > -8.0 && leap(take.right, 1, 2048) < 0.02)
}

/** How far `bus` goes down when it is faded, and then under `under`, in dB. */
const busDips = (t: Suite, name: string, bus: i32, under: i32): void => {
  const world = small()
  const take = new Take(48000)
  const hum = world.addLoop(tone(48000, 1000.0, 0.5), 0)
  world.setBus(world.playNote(hum, SOUND_NO_LAYER, SOUND_NOW, 1.0, 1.0, -1.0), bus)
  world.setBus(world.playNote(hum, SOUND_NO_LAYER, 24000.0, 1.0, 1.0, 1.0), under)
  world.duck(bus, under, 0.5)
  take.until(world, 4800)
  world.fadeBus(bus, 0.5, 480.0)
  take.until(world, 48000)
  const full = loudnessDb(take.left, 2400, 4800)
  t.nearF64(`the ${name} bus fades`, loudnessDb(take.left, 9600, 24000) - full, -6.02, 0.02)
  t.nearF64("and goes down under another", loudnessDb(take.left, 43200, 48000) - full, -12.04, 0.05)
}

/** A click a way ahead, which a sound was moved to or was at from the start. */
const sentTo = (far: f64, start: f64): Take => {
  const world = small()
  const take = new Take(32768)
  const voice = world.playAt(world.add(click(0.5)), 0.0, 0.0, -far, 1.0, start)
  take.until(world, 1024)
  world.moveTo(voice, 0.0, 0.0, -40.0)
  take.until(world, 32768)
  return take
}

/** The same click, heard by a listener who is put somewhere first or last. */
const placedBy = (first: boolean): Take => {
  const world = small()
  const take = new Take(16384)
  if (first) {
    world.listen(0.0, 0.0, 300.0, 0.0, 0.0, -1.0, 0.0, 1.0, 0.0)
  }
  world.playAt(world.add(click(0.5)), 0.0, 0.0, 250.0, 1.0, SOUND_NOW)
  if (!first) {
    world.listen(0.0, 0.0, 300.0, 0.0, 0.0, -1.0, 0.0, 1.0, 0.0)
  }
  take.until(world, 16384)
  return take
}

/** What is left of a sound that ends loud, with and without silence after it. */
const ending = (silence: i32): Take => {
  const world = small()
  const take = new Take(4096)
  const xs = quiet(plus(1000, silence))
  for (let i: i32 = 0; i < 1000; i++) {
    set(xs, i, 0.5)
  }
  world.playAt(world.add(xs), -1.0, 0.0, 0.0, 1.0, SOUND_NOW)
  take.until(world, 4096)
  return take
}

/**
 * `count` clicks on one frame, on the right, as `count` of `others` voices stop
 * on the left. A click is quieter than any of those voices, so it can take a
 * place that is free and cannot make one give way.
 */
const freed = (others: i32, count: i32): Take => {
  const world = small()
  const take = new Take(4096)
  const hum = world.addLoop(tone(48000, 500.0, 0.5), 0)
  const voices: i32[] = []
  for (let i: i32 = 0; i < others; i++) {
    voices.push(world.playNote(hum, 0, SOUND_NOW, 1.0, 0.005, -1.0))
  }
  take.until(world, 2560)
  for (let i: i32 = 0; i < count; i++) {
    if (i < toI32(voices.length)) {
      world.stop(voices[i])
    }
  }
  const sound = world.add(click(1.0))
  for (let i: i32 = 0; i < count; i++) {
    world.playNote(sound, 0, world.now() + 37.0, 1.0, 0.001, 1.0)
  }
  take.until(world, 4096)
  return take
}

const starts = (t: Suite): void => {
  t.ok("a voice that is dying away does not hold up a start", apart(freed(SOUND_HEARD, 8).right, freed(0, 8).right) < 0.000001)
  t.ok("a ninth that is dying away does", apart(freed(SOUND_HEARD, 9).right, freed(0, 9).right) > 0.0005)
  t.ok("a sound that is moved before it starts is as late as where it is", apartFrom(sentTo(1.0, 9600.0), sentTo(40.0, 9600.0), 0) < 0.00001)
  t.ok("a sound started before the first listen is as late as one after it", apartFrom(placedBy(true), placedBy(false), 0) === 0.0)
  t.ok("the last of a sound is heard in both ears", apartFrom(ending(0), ending(1024), 0) < 0.000001)

  const world = small()
  const take = new Take(1024)
  world.headphones(false)
  world.playNote(world.add(marked(1000)), 0, SOUND_NOW, 1.0, 1.0, -1.0)
  take.until(world, 1024)
  t.ok("speakers chosen before the first mix need no dip", wrong(take.left, 0, marked(1000), -1) === 0)

  // A little off the middle, a sound is a little off the middle.
  const close = small()
  const both = new Take(1024)
  close.headphones(false)
  close.playAt(close.addLoop(tone(48000, 1000.0, 0.5), 0), 0.05, 0.0, 0.0, 1.0, SOUND_NOW)
  both.until(close, 1024)
  t.nearF64("through speakers a sound that is very near is near the middle", loudnessDb(both.right, 128, 1024) - loudnessDb(both.left, 128, 1024), 0.43, 0.05)

  const layered = small()
  const hush = new Take(1024)
  layered.fadeLayer(SOUND_LAYERS - 1, 0.0, 0.0)
  layered.playNote(layered.addLoop(tone(48000, 1000.0, 0.5), 0), SOUND_LAYERS - 1, SOUND_NOW, 1.0, 1.0, 0.0)
  hush.until(layered, 1024)
  t.ok("the last layer is one", peakOf(hush.left) === 0.0)
}

export const main = (): i32 => {
  const t = new Suite("nish/sound/mixer")
  ears(t)
  tables(t)
  chosen(t)
  listener(t)
  distance(t)
  wall(t)
  movement(t)
  turning(t)
  speakers(t)
  exact(t)
  music(t)
  buses(t)
  crowd(t)
  giving(t)
  unheard(t)
  live(t)
  liveEdges(t)
  loudest(t)
  smooth(t)
  ranks(t)
  spoilt(t)
  nonsense(t)
  shadows(t)
  newcomers(t)
  livePlaces(t)
  busDips(t, "effects", SOUND_EFFECTS, SOUND_AMBIENCE)
  busDips(t, "ambience", SOUND_AMBIENCE, SOUND_EFFECTS)
  starts(t)
  return t.done()
}
