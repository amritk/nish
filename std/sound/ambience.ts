/**
 * `nish/sound/ambience` — the sounds a place makes all the time: wind, rain, a
 * stream, a fire, thunder, a humming machine, ventilation and a distant
 * battle. Each is worked out as it plays, so there is no recording to load and
 * no loop to notice, and a game changes it while it runs.
 *
 * A bed is a class. `set` says how strong it is and what it is like, `next`
 * makes its next 128 samples, and `feed` keeps a live voice of a `SoundWorld`
 * ahead of the next `mix`:
 *
 *     import { feed, Stream } from "nish/sound/ambience";
 *     import { SOUND_RATE } from "nish/sound/mixer";
 *
 *     const stream = new Stream(SOUND_RATE, 1);
 *     const voice = world.playLive(12.0, 0.0, -5.0, 4.0);
 *     // Then before each mix of `frames`:
 *     stream.set(0.8, 0.5);
 *     feed(stream, world, voice, frames);
 *
 * That stream is over there. Rain is all around: give it two voices, one on
 * each side of the ears and moved with them, fed by two beds with different
 * seeds. Two beds with one seed are the same sound twice, which is heard as
 * one point in the middle.
 *
 * `Battle` is the odd one. It has no sound of its own, and plays the sounds a
 * game gives it, each from its own place and on its own frame.
 *
 * A `set` is heard from the next 128 samples on. The loudness and the tone
 * move to it in a straight line across them, so it makes no click however far
 * it jumps.
 *
 * The methods come from published work, written here in our own way: noise
 * shaped by what the weather is doing from A. Farnell's "Designing Sound"
 * (2010), the pitch of a bubble from M. Minnaert (1933), and how fast a bubble
 * dies away from K. van den Doel (2005).
 *
 * Making a bed allocates its state. After that `set`, `strike`, `next`, `feed`
 * and `play` allocate nothing. The suite's "nish/sound/ambience: only a
 * constructor allocates" pins it on the emitted IR. Every index is guarded by
 * a length test, so a `--deny-panics` program can call all of it.
 *
 * Nothing here fails. A setting that is not a number is its lowest value, and
 * one outside its range is held to it. Every sample is a number from -1 to 1,
 * to within the rounding of an `f32`.
 *
 * Pure: no capability, no I/O and no clock. The same seed and the same calls
 * give the same samples every time.
 */
import { Rng } from "nish/random"
import { SOUND_AMBIENCE, SOUND_LIVE_FRAMES, SOUND_RATE, SOUND_VOICES, SoundWorld } from "nish/sound/mixer"
import { fade, Filter, Fm, mixInto, Noise, softClip } from "nish/sound/parts"

/** One whole turn, in radians. */
const TURN: f64 = 6.283185307179586

/** The samples in one step of a bed. */
const STEP: i32 = 128

/** The most a live voice is kept ahead: a whole step always fits after it. */
const FULLEST: i32 = SOUND_LIVE_FRAMES - STEP

/** The natural logarithm of a fall of 60 dB. */
const LN_60_DB: f64 = -6.907755278982137

/** How many drops or bubbles one bed can have sounding at once. */
const PINGS: i32 = 12

/** The furthest thunder is heard from, in metres. */
const FARTHEST_CLAP: f64 = 15000.0

/** The most frames a battle is planned ahead: a second. */
const LONGEST_PLAN: f64 = toF64(SOUND_RATE)

/** The voices of a world a battle lets be in use: half, so a game has the rest. */
const CROWDED: i32 = SOUND_VOICES / 2

/** What of a clap is as good as silence. */
const HUSH: f64 = 0.0001

/** How loud a clap is where it starts. */
const CLAP: f64 = 0.6

/** `x` held to `low` to `high`; `low` for anything that is not a number. */
const within = (x: f64, low: f64, high: f64): f64 => (x > low ? Math.min(x, high) : low)

/** The rate the parts will use for `rate`, so the times here agree with theirs. */
const rateOf = (rate: i32): f64 => (rate >= 1000 && rate <= 1000000 ? toF64(rate) : 48000.0)

/** An array of `frames` zeros. */
const silence = (frames: i32): f32[] => {
  if (frames < 0) {
    return []
  }
  const xs = new Array<f32>(frames)
  xs.fill(0.0)
  return xs
}

/** A straight line from `a` to `b`: `t` is 0 at the one and 1 at the other. */
const between = (a: f64, b: f64, t: f64): f64 => a + (b - a) * t

/**
 * The wait until the next of a run of events that happen at random, as a share
 * of the usual wait. It is what separates raindrops: each falls without regard
 * to the last.
 */
const waitOf = (rng: Rng): f64 => -Math.log(1.0 - rng.nextF64())

/** A sound that goes on for ever, 128 samples at a time. Every bed here is one. */
export interface Bed {
  /**
   * Make the next samples.
   *
   * @returns 128 samples from -1 to 1, give or take an `f32`'s rounding. The
   *   next call overwrites them
   */
  next(): readonly f32[]
}

/**
 * Keep a live voice ahead with the next of a bed. Call it before each `mix`.
 *
 * @param bed what to play
 * @param world where the voice plays
 * @param voice what `playLive` answered; one that is not playing is given
 *   nothing
 * @param frames what the next `mix` takes; held to 3,968
 */
export const feed = <B extends Bed>(bed: B, world: SoundWorld, voice: i32, frames: i32): void => {
  const enough: i32 = Math.min(frames, FULLEST)
  while (world.liveHeld(voice) < enough) {
    if (world.pushLive(voice, bed.next(), STEP) < STEP) {
      return
    }
  }
}

/**
 * How far a bed is open: 0 at no strength, and 1 from a twentieth on. It is on
 * top of the levels inside, so that no drop outlasts the rain.
 */
const openFor = (strength: f64): f64 => Math.min(strength * 20.0, 1.0)

/** A level from 0 to 1 that wanders, and never the same way twice. */
class Drift {
  private readonly pull: f64
  private readonly steps: f64
  private level: f64 = 0.5
  private goal: f64 = 0.5
  private left: f64 = 0.0

  /** One that heads somewhere new about every `seconds`. */
  constructor(rate: f64, seconds: f64) {
    this.steps = (seconds * rate) / toF64(STEP)
    this.pull = 1.0 - Math.exp(-3.0 / Math.max(this.steps, 1.0))
  }

  /** The level one step on. */
  next(rng: Rng): f64 {
    this.left -= 1.0
    if (this.left <= 0.0) {
      this.goal = rng.nextF64()
      this.left = this.steps * (0.5 + rng.nextF64())
    }
    this.level += (this.goal - this.level) * this.pull
    return this.level
  }
}

/** One pure tone that dies away: a point that turns and shrinks. */
class Ping {
  /** Where the point is. */
  x: f64 = 0.0
  y: f64 = 0.0
  /** What each sample does to it. */
  turnX: f64 = 0.0
  turnY: f64 = 0.0
  /** What each sample does to the turn, which is how the pitch rises. */
  riseX: f64 = 1.0
  riseY: f64 = 0.0
  /** The samples until it starts, and then the samples it lasts. */
  wait: i32 = 0
  left: f64 = 0.0
}

/** Things that come one by one, at no set time. */
class Arrivals {
  /** The usual waits still to pass before the next one. */
  private gap: f64

  /** The first one comes after `gap` of the usual waits. */
  constructor(gap: f64) {
    this.gap = gap
  }

  /**
   * How far into the next `span` frames the next one comes, or -1 when none
   * comes in them. `each` is how many there are in a frame, on average.
   */
  next(rng: Rng, span: f64, each: f64): f64 {
    const waits = span * each
    if (!(this.gap < waits)) {
      this.gap -= waits
      return -1.0
    }
    const at = this.gap / each
    this.gap = waitOf(rng)
    return at
  }
}

/** A few pings at a time, each started on its own sample: drops and bubbles. */
class Pings {
  private readonly rate: f64
  private readonly pings: Ping[] = []
  private readonly arrivals: Arrivals = new Arrivals(1.0)

  constructor(rate: f64) {
    this.rate = rate
    for (let i: i32 = 0; i < PINGS; i++) {
      this.pings.push(new Ping())
    }
  }

  /**
   * The sample of this step the next ping starts on, or -1 when none is left
   * in it. `perSecond` is how many there are, on average.
   */
  due(rng: Rng, perSecond: f64, from: i32): i32 {
    const at = this.arrivals.next(rng, toF64(STEP - from), perSecond / this.rate)
    return at < 0.0 ? -1 : Math.min(toI32(toF64(from) + at), STEP - 1)
  }

  /**
   * Start a ping `at` samples into this step, unless all are in use. It falls
   * by 60 dB in `seconds`, while its pitch rises by `rise` of itself.
   */
  start(at: i32, hz: f64, seconds: f64, rise: f64, level: f64): void {
    const frames = within(seconds, 0.001, 0.5) * this.rate
    const turn = (TURN * within(hz, 20.0, this.rate * 0.3)) / this.rate
    const keep = Math.exp(LN_60_DB / frames)
    const more = (turn * rise) / frames
    for (const ping of this.pings) {
      if (ping.left <= 0.0) {
        ping.x = level
        ping.y = 0.0
        ping.turnX = keep * Math.cos(turn)
        ping.turnY = keep * Math.sin(turn)
        ping.riseX = Math.cos(more)
        ping.riseY = Math.sin(more)
        ping.wait = at
        ping.left = toF64(at) + frames
        return
      }
    }
  }

  /** Add this step of every ping to `out`. */
  addTo(out: f32[]): void {
    for (const ping of this.pings) {
      if (ping.left <= 0.0) {
        continue
      }
      let x = ping.x
      let y = ping.y
      let turnX = ping.turnX
      let turnY = ping.turnY
      const { riseX, riseY } = ping
      for (let i: i32 = ping.wait; i >= 0 && i < toI32(out.length); i++) {
        out[i] = out[i] + toF32(y)
        const nextX = x * turnX - y * turnY
        y = x * turnY + y * turnX
        x = nextX
        const nextTurn = turnX * riseX - turnY * riseY
        turnY = turnX * riseY + turnY * riseX
        turnX = nextTurn
      }
      ping.x = x
      ping.y = y
      ping.turnX = turnX
      ping.turnY = turnY
      ping.left -= toF64(STEP)
      ping.wait = 0
    }
  }
}

/** Wind: a rush of air that gusts, and whistles when it is strong. */
export class Wind implements Bed {
  private readonly out: f32[] = silence(STEP)
  private readonly high: f32[] = silence(STEP)
  private readonly rng: Rng
  private readonly air: Noise
  private readonly thin: Noise
  private readonly body: Filter
  private readonly whistle: Filter
  private readonly gusts: Drift
  private readonly swirl: Drift
  private strength: f64 = 0.0
  private gust: f64 = 0.0
  private gain: f64 = 0.0

  /**
   * Still air. It is silent until `set`.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000. A
   *   `SoundWorld` plays `SOUND_RATE`
   * @param seed which wind; every value works
   */
  constructor(rate: i32, seed: i32) {
    const rng = new Rng(seed)
    this.rng = rng
    this.air = new Noise(rate, rng.nextI32())
    this.thin = new Noise(rate, rng.nextI32())
    this.body = new Filter(rate)
    this.whistle = new Filter(rate)
    this.gusts = new Drift(rateOf(rate), 2.5)
    this.swirl = new Drift(rateOf(rate), 0.6)
  }

  /**
   * Change the wind.
   *
   * @param strength how hard it blows, from 0 for none to 1 for a storm. It
   *   gets brighter as well as louder
   * @param gust how much it comes and goes, from 0 for steady to 1
   */
  set(strength: f64, gust: f64): void {
    this.strength = within(strength, 0.0, 1.0)
    this.gust = within(gust, 0.0, 1.0)
  }

  /**
   * Make the next samples.
   *
   * @returns 128 samples from -1 to 1, give or take an `f32`'s rounding. The
   *   next call overwrites them
   */
  next(): readonly f32[] {
    const { out, high } = this
    const gusting = (this.gusts.next(this.rng) - 0.5) * 1.5 + (this.swirl.next(this.rng) - 0.5) * 0.4
    const speed = this.strength * Math.max(1.0 + this.gust * gusting, 0.0)
    if (speed === 0.0 && this.gain === 0.0) {
      out.fill(0.0)
      return out
    }
    this.air.pink(out)
    this.body.lowPass(120.0 + 1100.0 * speed, 0.7)
    this.body.run(out)
    this.thin.white(high)
    this.whistle.bandPass(350.0 + 900.0 * speed, 7.0)
    this.whistle.run(high)
    mixInto(out, high, 0.9, 0.9)
    fade(out, this.gain, speed)
    this.gain = speed
    softClip(out, 1.0)
    return out
  }
}

/** Rain: single drops close by, over the wash of all the drops further off. */
export class Rain implements Bed {
  private readonly out: f32[] = silence(STEP)
  private readonly rng: Rng
  private readonly wash: Noise
  private readonly far: Filter
  private readonly drops: Pings
  private strength: f64 = 0.0
  private size: f64 = 0.0
  private gain: f64 = 0.0
  private open: f64 = 0.0

  /**
   * A dry sky. It is silent until `set`.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000. A
   *   `SoundWorld` plays `SOUND_RATE`
   * @param seed which rain; every value works
   */
  constructor(rate: i32, seed: i32) {
    const rng = new Rng(seed)
    this.rng = rng
    this.wash = new Noise(rate, rng.nextI32())
    this.far = new Filter(rate)
    this.drops = new Pings(rateOf(rate))
  }

  /**
   * Change the rain.
   *
   * @param strength how much falls, from 0 for none to 1 for a downpour
   * @param size how big the drops are, from 0 for drizzle to 1. Big ones are
   *   fewer, lower and louder
   */
  set(strength: f64, size: f64): void {
    this.strength = within(strength, 0.0, 1.0)
    this.size = within(size, 0.0, 1.0)
  }

  /**
   * Make the next samples.
   *
   * @returns 128 samples from -1 to 1, give or take an `f32`'s rounding. The
   *   next call overwrites them
   */
  next(): readonly f32[] {
    const out = this.out
    const { rng, drops, strength, size } = this
    const open = openFor(strength)
    if (open === 0.0 && this.open === 0.0) {
      out.fill(0.0)
      return out
    }
    this.wash.pink(out)
    this.far.bandPass(between(2500.0, 900.0, size), 0.5)
    this.far.run(out)
    const gain = 1.6 * strength
    fade(out, this.gain, gain)
    this.gain = gain
    const perSecond = strength * between(180.0, 60.0, size)
    let at = drops.due(rng, perSecond, 0)
    while (at >= 0) {
      const pitch = between(6000.0, 900.0, size) * (0.6 + 0.8 * rng.nextF64())
      const seconds = between(0.004, 0.02, size)
      drops.start(at, pitch, seconds, 0.1, between(0.05, 0.25, size) * rng.nextF64())
      at = drops.due(rng, perSecond, at)
    }
    drops.addTo(out)
    fade(out, this.open, open)
    this.open = open
    softClip(out, 1.0)
    return out
  }
}

/** Running water: bubbles that close and ring, over the rush of the current. */
export class Stream implements Bed {
  private readonly out: f32[] = silence(STEP)
  private readonly rng: Rng
  private readonly rush: Noise
  private readonly bed: Filter
  private readonly eddy: Drift
  private readonly bubbles: Pings
  private strength: f64 = 0.0
  private depth: f64 = 0.0
  private gain: f64 = 0.0
  private open: f64 = 0.0

  /**
   * Still water. It is silent until `set`.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000. A
   *   `SoundWorld` plays `SOUND_RATE`
   * @param seed which stream; every value works
   */
  constructor(rate: i32, seed: i32) {
    const rng = new Rng(seed)
    this.rng = rng
    this.rush = new Noise(rate, rng.nextI32())
    this.bed = new Filter(rate)
    this.eddy = new Drift(rateOf(rate), 0.8)
    this.bubbles = new Pings(rateOf(rate))
  }

  /**
   * Change the water.
   *
   * @param strength how fast it runs, from 0 for still to 1 for a torrent
   * @param depth how deep it is, from 0 for a trickle over stones to 1 for a
   *   river. Deep water makes bigger bubbles, which are lower
   */
  set(strength: f64, depth: f64): void {
    this.strength = within(strength, 0.0, 1.0)
    this.depth = within(depth, 0.0, 1.0)
  }

  /**
   * Make the next samples.
   *
   * @returns 128 samples from -1 to 1, give or take an `f32`'s rounding. The
   *   next call overwrites them
   */
  next(): readonly f32[] {
    const out = this.out
    const { rng, bubbles, strength, depth } = this
    const open = openFor(strength)
    if (open === 0.0 && this.open === 0.0) {
      out.fill(0.0)
      return out
    }
    const eddy = this.eddy.next(rng)
    this.rush.pink(out)
    this.bed.bandPass(between(1100.0, 400.0, depth) * (0.8 + 0.4 * eddy), 0.6)
    this.bed.run(out)
    const gain = strength * (0.8 + 0.4 * eddy)
    fade(out, this.gain, gain)
    this.gain = gain
    const perSecond = strength * between(50.0, 25.0, depth)
    let at = bubbles.due(rng, perSecond, 0)
    while (at >= 0) {
      const chance = rng.nextF64()
      // Millimetres across the middle: many small bubbles and few big ones.
      const radius = between(1.2, 3.0, depth) * (1.0 + 2.0 * chance * chance)
      const metres = radius * 0.001
      const damping = 0.13 / metres + 0.0072 / (metres * Math.sqrt(metres))
      // Minnaert: a bubble rings at 3.26 metres a second over its radius.
      bubbles.start(at, 3.26 / metres, -LN_60_DB / damping, 0.15, 0.12 * (0.3 + 0.7 * rng.nextF64()))
      at = bubbles.due(rng, perSecond, at)
    }
    bubbles.addTo(out)
    fade(out, this.open, open)
    this.open = open
    softClip(out, 1.0)
    return out
  }
}

/** Fire: a low roar that flutters, with crackle and the odd pop. */
export class Fire implements Bed {
  private readonly out: f32[] = silence(STEP)
  private readonly high: f32[] = silence(STEP)
  private readonly rng: Rng
  private readonly roar: Noise
  private readonly sparks: Noise
  private readonly low: Filter
  private readonly snap: Filter
  private readonly flutter: Drift
  private readonly turn: Drift
  private readonly pops: Pings
  private strength: f64 = 0.0
  private crackle: f64 = 0.0
  private gain: f64 = 0.0
  private open: f64 = 0.0

  /**
   * Cold ash. It is silent until `set`.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000. A
   *   `SoundWorld` plays `SOUND_RATE`
   * @param seed which fire; every value works
   */
  constructor(rate: i32, seed: i32) {
    const rng = new Rng(seed)
    this.rng = rng
    this.roar = new Noise(rate, rng.nextI32())
    this.sparks = new Noise(rate, rng.nextI32())
    this.low = new Filter(rate)
    this.snap = new Filter(rate)
    this.flutter = new Drift(rateOf(rate), 0.15)
    this.turn = new Drift(rateOf(rate), 0.3)
    this.pops = new Pings(rateOf(rate))
  }

  /**
   * Change the fire.
   *
   * @param strength how big it is, from 0 for out to 1 for a blaze
   * @param crackle how much it spits, from 0 for a gas flame to 1 for wet wood
   */
  set(strength: f64, crackle: f64): void {
    this.strength = within(strength, 0.0, 1.0)
    this.crackle = within(crackle, 0.0, 1.0)
  }

  /**
   * Make the next samples.
   *
   * @returns 128 samples from -1 to 1, give or take an `f32`'s rounding. The
   *   next call overwrites them
   */
  next(): readonly f32[] {
    const { out, high } = this
    const { rng, pops, strength, crackle } = this
    const open = openFor(strength)
    if (open === 0.0 && this.open === 0.0) {
      out.fill(0.0)
      return out
    }
    this.roar.brown(out)
    this.low.lowPass(150.0 + 250.0 * strength, 0.7)
    this.low.run(out)
    const gain = strength * (0.6 + 0.8 * this.flutter.next(rng))
    fade(out, this.gain, gain)
    this.gain = gain
    const spit = crackle * (0.3 + 0.7 * strength)
    this.sparks.crackle(high, 70.0 * spit)
    this.snap.bandPass(1800.0 + 2400.0 * this.turn.next(rng), 1.2)
    this.snap.run(high)
    mixInto(out, high, 2.5, 2.5)
    let at = pops.due(rng, 3.0 * spit, 0)
    while (at >= 0) {
      pops.start(at, 300.0 + 700.0 * rng.nextF64(), 0.02, -0.3, 0.2 + 0.3 * rng.nextF64())
      at = pops.due(rng, 3.0 * spit, at)
    }
    pops.addTo(out)
    fade(out, this.open, open)
    this.open = open
    softClip(out, 1.0)
    return out
  }
}

/** How much of a clap `distance` metres off arrives. */
const nearnessOf = (distance: f64): f64 => 1.0 / (1.0 + distance / 2500.0)

/**
 * Thunder: a crack when it is near, and a rumble that is longer, lower and
 * softer the further off it is.
 *
 * It is heard when it is asked for. Light arrives at once and sound does not,
 * so a game that draws the flash calls `strike` about 3 seconds later for each
 * kilometre.
 */
export class Thunder implements Bed {
  private readonly out: f32[] = silence(STEP)
  private readonly high: f32[] = silence(STEP)
  private readonly rng: Rng
  private readonly deep: Noise
  private readonly sharp: Noise
  private readonly air: Filter
  /** The steps in a second. */
  private readonly steps: f64
  private strength: f64 = 0.0
  private distance: f64 = 100.0
  private gap: f64 = 1.0
  /** The clap being heard: how far off, its steps left and its steps in all. */
  private from: f64 = 100.0
  private left: f64 = 0.0
  private whole: f64 = 1.0
  /** What has arrived and not died away yet. */
  private power: f64 = 0.0
  private gain: f64 = 0.0
  private crack: f64 = 0.0
  private cracked: f64 = 0.0

  /**
   * A quiet sky. It is silent until `strike`, or `set` lets it strike alone.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000. A
   *   `SoundWorld` plays `SOUND_RATE`
   * @param seed which storm; every value works
   */
  constructor(rate: i32, seed: i32) {
    const rng = new Rng(seed)
    this.rng = rng
    this.deep = new Noise(rate, rng.nextI32())
    this.sharp = new Noise(rate, rng.nextI32())
    this.air = new Filter(rate)
    this.steps = rateOf(rate) / toF64(STEP)
  }

  /**
   * Change the storm.
   *
   * @param strength how often it strikes by itself, from 0 for never to 1 for
   *   about ten times a minute. A strike lost in a louder one is among them
   * @param distance how far off those strikes are, in metres, from 100 to
   *   15,000. Each is up to a third nearer or further
   */
  set(strength: f64, distance: f64): void {
    this.strength = within(strength, 0.0, 1.0)
    this.distance = within(distance, 100.0, FARTHEST_CLAP)
  }

  /**
   * Let one clap be heard now. One that is still rumbling becomes part of it,
   * unless that one is nearer and louder: then this one is lost in it.
   *
   * @param distance how far off it is, in metres; held to 100 to 15,000
   */
  strike(distance: f64): void {
    const from = within(distance, 100.0, FARTHEST_CLAP)
    if (from > this.from && this.level() > CLAP * nearnessOf(from)) {
      return
    }
    this.from = from
    this.whole = (2.0 + from * 0.0012) * this.steps
    this.left = this.whole
    this.power = Math.max(this.power, CLAP)
    this.crack = Math.max(1.0 - from / 3000.0, this.crack)
  }

  /** How loud the clap being heard is on its way to. */
  private level(): f64 {
    return this.power * nearnessOf(this.from) * (0.15 + 0.85 * (this.left / this.whole))
  }

  /**
   * Make the next samples.
   *
   * @returns 128 samples from -1 to 1, give or take an `f32`'s rounding. The
   *   next call overwrites them
   */
  next(): readonly f32[] {
    const { out, high, rng } = this
    this.gap -= (this.strength * 10.0) / (60.0 * this.steps)
    if (this.gap <= 0.0) {
      this.gap = waitOf(rng)
      this.strike(this.distance * (0.67 + 0.66 * rng.nextF64()))
    }
    if (this.left > 0.0) {
      this.left -= 1.0
      // Each bend of the bolt is its own distance away, so it arrives by itself.
      if (rng.nextF64() * this.steps < 7.0) {
        this.power = Math.min(this.power + rng.nextF64() * 0.8, 1.2)
      }
    }
    this.power *= 1.0 - 3.0 / this.steps
    const near = nearnessOf(this.from)
    const aim = this.level()
    // A far clap has been smeared by its way here, so it swells.
    const step = this.gain + (aim - this.gain) * Math.min((40.0 * near * near) / this.steps, 1.0)
    // At a high rate the first steps of a swell are as small as the end of a fall.
    const gain: f64 = step > HUSH || aim > HUSH ? step : 0.0
    if (gain === 0.0 && this.gain === 0.0 && this.crack === 0.0 && this.cracked === 0.0) {
      out.fill(0.0)
      return out
    }
    this.deep.brown(out)
    this.air.lowPass(60.0 + 900.0 * near * near, 0.7)
    this.air.run(out)
    fade(out, this.gain * 4.0, gain * 4.0)
    this.gain = gain
    if (this.crack > 0.0 || this.cracked > 0.0) {
      this.sharp.white(high)
      const crack = this.crack * (0.4 + 0.6 * rng.nextF64())
      mixInto(out, high, this.cracked, crack)
      this.cracked = crack
      const fallen = this.crack * (1.0 - 14.0 / this.steps)
      this.crack = fallen > 0.001 ? fallen : 0.0
    }
    softClip(out, 1.0)
    return out
  }
}

/** A machine that stays where it is and hums: a generator, a pump or a fridge. */
export class Machine implements Bed {
  private readonly out: f32[] = silence(STEP)
  private readonly high: f32[] = silence(STEP)
  private readonly rng: Rng
  private readonly hum: Fm
  private readonly moving: Noise
  private readonly casing: Filter
  private readonly wear: Drift
  private readonly hz: f64
  private strength: f64 = 0.0
  private load: f64 = 0.0
  private gain: f64 = 0.0
  /** How loud its moving parts were at the end of the last block. */
  private rough: f64 = 0.0

  /**
   * A machine that is off. It is silent until `set`.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000. A
   *   `SoundWorld` plays `SOUND_RATE`
   * @param seed which machine; every value works
   * @param hz the pitch it hums at, held to 20 to 1,000. Mains machines are at
   *   100 or 120
   */
  constructor(rate: i32, seed: i32, hz: f64) {
    const rng = new Rng(seed)
    this.rng = rng
    this.hum = new Fm(rate)
    this.moving = new Noise(rate, rng.nextI32())
    this.casing = new Filter(rate)
    this.wear = new Drift(rateOf(rate), 1.5)
    this.hz = within(hz, 20.0, 1000.0)
  }

  /**
   * Change the machine.
   *
   * @param strength how loud it is, from 0 for off to 1
   * @param load how hard it works, from 0 for idle to 1. Load makes it rougher
   *   and drags the pitch down a little
   */
  set(strength: f64, load: f64): void {
    this.strength = within(strength, 0.0, 1.0)
    this.load = within(load, 0.0, 1.0)
  }

  /**
   * Make the next samples.
   *
   * @returns 128 samples from -1 to 1, give or take an `f32`'s rounding. The
   *   next call overwrites them
   */
  next(): readonly f32[] {
    const { out, high, load, strength } = this
    if (strength === 0.0 && this.gain === 0.0) {
      out.fill(0.0)
      return out
    }
    const wear = this.wear.next(this.rng) - 0.5
    const hz = this.hz * (1.0 - 0.05 * load + 0.012 * wear)
    this.hum.fill(out, hz, 0.5, 0.4 + 2.2 * load + 0.5 * wear)
    this.moving.pink(high)
    this.casing.bandPass(hz * 9.0, 1.5)
    this.casing.run(high)
    fade(out, 0.3, 0.3)
    const rough = 0.4 + 0.8 * load
    mixInto(out, high, this.rough, rough)
    this.rough = rough
    fade(out, this.gain, strength)
    this.gain = strength
    softClip(out, 1.0)
    return out
  }
}

/** Air pushed through a duct: the sound of a building or a ship. */
export class Vent implements Bed {
  private readonly out: f32[] = silence(STEP)
  private readonly rng: Rng
  private readonly air: Noise
  private readonly grille: Filter
  private readonly duct: Filter
  private readonly flow: Drift
  private strength: f64 = 0.0
  private narrow: f64 = 0.0
  private gain: f64 = 0.0

  /**
   * A fan that is off. It is silent until `set`.
   *
   * @param rate samples a second; outside 1,000 to 1,000,000 is 48,000. A
   *   `SoundWorld` plays `SOUND_RATE`
   * @param seed which duct; every value works
   */
  constructor(rate: i32, seed: i32) {
    const rng = new Rng(seed)
    this.rng = rng
    this.air = new Noise(rate, rng.nextI32())
    this.grille = new Filter(rate)
    this.duct = new Filter(rate)
    this.flow = new Drift(rateOf(rate), 1.2)
  }

  /**
   * Change the air.
   *
   * @param strength how fast it moves, from 0 for off to 1. Fast air hisses
   * @param narrow how narrow the duct is, from 0 for an open grille to 1 for a
   *   pipe that booms
   */
  set(strength: f64, narrow: f64): void {
    this.strength = within(strength, 0.0, 1.0)
    this.narrow = within(narrow, 0.0, 1.0)
  }

  /**
   * Make the next samples.
   *
   * @returns 128 samples from -1 to 1, give or take an `f32`'s rounding. The
   *   next call overwrites them
   */
  next(): readonly f32[] {
    const { out, narrow, strength } = this
    if (strength === 0.0 && this.gain === 0.0) {
      out.fill(0.0)
      return out
    }
    const flow = this.flow.next(this.rng) - 0.5
    this.air.pink(out)
    this.grille.lowPass((500.0 + 2500.0 * strength) * (1.0 + 0.2 * flow), 0.7)
    this.grille.run(out)
    this.duct.peak(180.0 * (1.0 + 0.1 * flow), 2.0, 14.0 * narrow)
    this.duct.run(out)
    const gain = strength * (0.8 + 0.15 * flow)
    fade(out, this.gain, gain)
    this.gain = gain
    softClip(out, 1.0)
    return out
  }
}

/**
 * A battle a long way off: shots and blasts of the game's own, singly and in
 * bursts, from places spread around one spot.
 *
 * The mixer does the rest: what is far is dull, quiet and late. A shot holds a
 * voice while it is on its way, which is 3 seconds for each kilometre. So that
 * a battle far away cannot take every voice from the game, a shot is left out
 * while 128 of the world's 256 are in use.
 */
export class Battle {
  private readonly rng: Rng
  private readonly sounds: readonly i32[]
  private readonly spread: f64
  private strength: f64 = 0.0
  private bursts: f64 = 0.0
  /** The frame it is planned up to. */
  private clock: f64 = 0.0
  /** When its bursts start. */
  private readonly arrivals: Arrivals = new Arrivals(0.3)
  /** The burst being fired: shots left, frames to the next one and its place. */
  private shots: f64 = 0.0
  private pause: f64 = 0.0
  private sound: i32 = 0
  private x: f64 = 0.0
  private z: f64 = 0.0

  /**
   * A cease-fire. It is silent until `set`.
   *
   * @param seed which battle; every value works
   * @param sounds what `SoundWorld.add` answered for each sound it may use.
   *   With none, it is always silent
   * @param spread how far from the spot a burst can be along each axis, in
   *   metres, from 0 to 10,000
   */
  constructor(seed: i32, sounds: readonly i32[], spread: f64) {
    this.rng = new Rng(seed)
    this.sounds = sounds
    this.spread = within(spread, 0.0, 10000.0)
  }

  /**
   * Change the battle.
   *
   * @param strength how much is going on, from 0 for nothing to 1 for a wait
   *   of about half a second between bursts. At 0 the burst being fired ends
   * @param bursts how long they are, from 0 for single shots to 1 for up to
   *   twelve
   */
  set(strength: f64, bursts: f64): void {
    this.strength = within(strength, 0.0, 1.0)
    this.bursts = within(bursts, 0.0, 1.0)
    if (this.strength === 0.0) {
      this.shots = 0.0
    }
  }

  /** Choose the next burst: what it is, where it is and how long. */
  private aim(): void {
    const { rng, sounds, spread } = this
    const pick = toI32(rng.nextF64() * toF64(toI32(sounds.length)))
    if (pick >= 0 && pick < toI32(sounds.length)) {
      this.sound = sounds[pick]
      this.shots = 1.0 + Math.floor(rng.nextF64() * this.bursts * 11.99)
    }
    this.pause = 0.0
    this.x = spread * (2.0 * rng.nextF64() - 1.0)
    this.z = spread * (2.0 * rng.nextF64() - 1.0)
  }

  /**
   * Start what happens in the next frames, each shot on its own one. Call it
   * before each `mix`. The shots go to the ambience bus.
   *
   * @param world where to play it. It can be another than the last time,
   *   if the same sounds were added to it in the same order
   * @param x where the battle is, in metres, as `playAt` takes it
   * @param y how far up
   * @param z how far back
   * @param volume the gain of each shot at one metre
   * @param frames what the next `mix` takes; held to 48,000
   */
  play(world: SoundWorld, x: f64, y: f64, z: f64, volume: f64, frames: i32): void {
    const rng = this.rng
    const now = world.now()
    const end = now + within(toF64(frames), 0.0, LONGEST_PLAN)
    // A plan further ahead than one can be was made on another world's clock.
    let clock = this.clock > now + LONGEST_PLAN ? now : Math.max(this.clock, now)
    if (clock >= end) {
      return
    }
    while (clock < end) {
      if (this.shots > 0.0) {
        if (clock + this.pause >= end) {
          this.pause -= end - clock
          break
        }
        clock += this.pause
        const loud = volume * (0.7 + 0.3 * rng.nextF64())
        if (world.voiceCount() < CROWDED) {
          const voice = world.playAt(this.sound, x + this.x, y, z + this.z, loud, clock)
          world.setBus(voice, SOUND_AMBIENCE)
        }
        this.shots -= 1.0
        this.pause = toF64(SOUND_RATE) * (0.08 + 0.06 * rng.nextF64())
        continue
      }
      const wait = this.arrivals.next(rng, end - clock, (2.0 * this.strength) / toF64(SOUND_RATE))
      if (wait < 0.0) {
        break
      }
      clock += wait
      this.aim()
    }
    this.clock = end
  }
}
