// `nish/sound/ambience`, measured. Every bed is run for ten minutes and asked two
// things: whether each minute is as loud as the others, and whether any ten
// seconds of it come back. The second question is also asked of the same beds
// put on a loop, because a comparison that cannot find a loop proves nothing.
//
// Compiled with `--deny-panics`, which refuses a call that could stop the
// program: this file calls every export, so it is also the proof that none can.
import { Battle, Bed, feed, Fire, Machine, Rain, Stream, Thunder, Vent, Wind } from "nish/sound/ambience"
import { SOUND_AMBIENCE, SOUND_NO_VOICE, SoundWorld } from "nish/sound/mixer"
import { fade, Noise } from "nish/sound/parts"
import { Suite } from "nish/testing"
import { badSamples, bandDb, clickSize, loudnessDb, peakOf, sampleAt, spectrum } from "../sound_measure"

const RATE: i32 = 48000
const STEP: i32 = 128
const ZERO: f64 = 0.0
const NAN: f64 = ZERO / ZERO
const INFINITE: f64 = 1.0 / ZERO
/** The steps in ten minutes, and in one. */
const TEN_MINUTES: i32 = 225000
const MINUTE: i32 = 22500
/** The steps in a second. */
const SECOND: i32 = 375
/** The points of a texture that are compared at once: 10.7 s of them. */
const SPAN: i32 = 1000
/** The steps of a rumble that are compared at once: the same 10.7 s. */
const LONG_SPAN: i32 = 4000

/** `a + b`, held to the largest and smallest `i32`. */
const plus = (a: i32, b: i32): i32 => toI32(toF64(a) + toF64(b))

/** `xs[i]`, or 0 where there is none. */
const at = (xs: readonly f64[], i: i32): f64 => (i >= 0 && i < toI32(xs.length) ? xs[i] : 0.0)

/** What is kept of a bed that is too long to keep. */
class Ear {
  /** How loud each minute was, in dB. */
  readonly minutes: f64[] = []
  /** The energy of each step with its low notes taken out. */
  readonly sharp: f64[] = []
  /** The sum of each step's samples: what a bed does below about 150 Hz. */
  readonly rumble: f64[] = []
  peak: f64 = 0.0
  bad: f64 = 0.0
  private total: f64 = 0.0
  private steps: f64 = 0.0
  private before: f64 = 0.0
  private earlier: f64 = 0.0

  hear(xs: readonly f32[]): void {
    let sharp: f64 = 0.0
    let sum: f64 = 0.0
    for (const x of xs) {
      const y = toF64(x)
      const bend = y - 2.0 * this.before + this.earlier
      this.earlier = this.before
      this.before = y
      sharp += bend * bend
      sum += y
      this.total += y * y
      this.peak = Math.max(this.peak, Math.abs(y))
    }
    this.bad += toF64(badSamples(xs))
    this.sharp.push(sharp)
    this.rumble.push(sum)
    this.steps += 1.0
    if (this.steps === toF64(MINUTE)) {
      this.minutes.push(4.342944819 * Math.log(this.total / (toF64(MINUTE) * toF64(STEP)) + 1.0e-30))
      this.total = 0.0
      this.steps = 0.0
    }
  }

  /** Whether every sample was a number from -1 to 1. */
  inRange(): boolean {
    return this.bad === 0.0 && this.peak <= LOUDEST
  }

  /** How far apart the loudest and the quietest minute are, in dB. */
  spread(): f64 {
    let low: f64 = INFINITE
    let high: f64 = -INFINITE
    for (const minute of this.minutes) {
      low = Math.min(low, minute)
      high = Math.max(high, minute)
    }
    return high - low
  }

  /**
   * How the sound changes from each 512 samples to the next, as ratios, so that
   * neither the loudness nor a slow swell counts. Starts at the step `from`.
   */
  texture(from: i32): f64[] {
    const points: f64[] = []
    let held: f64 = 0.0
    let n: f64 = 0.0
    let last: f64 = 0.0
    for (let i: i32 = Math.max(from, 0); i >= 0 && i < toI32(this.sharp.length); i++) {
      held += this.sharp[i]
      n += 1.0
      if (n === 4.0) {
        const level = Math.log(held + 1.0e-12)
        points.push(level - last)
        last = level
        held = 0.0
        n = 0.0
      }
    }
    return points
  }
}

/** `span` of `xs` from `from` on. */
const pieceOf = (xs: readonly f64[], from: i32, span: i32): f64[] => {
  const piece: f64[] = []
  for (let i: i32 = 0; i < span; i++) {
    piece.push(at(xs, plus(from, i)))
  }
  return piece
}

/**
 * How like `piece` the most similar stretch of `xs` from `from` on is: 1 for the
 * same again, louder or softer, and 0 for nothing alike.
 */
const likeness = (piece: readonly f64[], xs: readonly f64[], from: i32): f64 => {
  let own: f64 = 0.0
  for (const x of piece) {
    own += x * x
  }
  let most: f64 = 0.0
  const last = toI32(Math.max(toF64(xs.length) - toF64(piece.length), -1.0))
  for (let start: i32 = Math.max(from, 0); start <= last && start < 1000000; start++) {
    let both: f64 = 0.0
    let other: f64 = 0.0
    let j: i32 = start
    for (const x of piece) {
      if (j >= 0 && j < toI32(xs.length)) {
        const y = xs[j]
        both += x * y
        other += y * y
        j++
      }
    }
    most = Math.max(most, both / Math.sqrt(own * other + 1.0e-30))
  }
  return most
}

/**
 * How much of a bed comes back: the likeness of two stretches of it, one near
 * its start and one in the middle, to everything a second later and on. A loop
 * need not be a whole number of points long, so each is taken at four offsets.
 */
const comesBack = (ear: Ear): f64 => {
  const all = ear.texture(0)
  const middle = toI32(toF64(all.length) / 2.0)
  let most: f64 = 0.0
  for (let offset: i32 = 0; offset < 4; offset++) {
    const moved = ear.texture(offset)
    most = Math.max(most, likeness(pieceOf(moved, 100, SPAN), all, 200))
    most = Math.max(most, likeness(pieceOf(moved, middle, SPAN), all, plus(middle, 100)))
  }
  return most
}

/** `comesBack` for what is mostly silence and rumble, told by the wave itself. */
const rumbleComesBack = (ear: Ear): f64 => {
  const all = ear.rumble
  const middle = toI32(toF64(all.length) / 2.0)
  return Math.max(
    likeness(pieceOf(all, 400, LONG_SPAN), all, 400 + SECOND),
    likeness(pieceOf(all, middle, LONG_SPAN), all, plus(middle, SECOND))
  )
}

/** The first `frames` samples of a bed. */
const heard = <B extends Bed>(bed: B, frames: i32): f32[] => {
  const xs: f32[] = []
  while (toI32(xs.length) < frames) {
    for (const x of bed.next()) {
      if (toI32(xs.length) < frames) {
        xs.push(x)
      }
    }
  }
  return xs
}

/** So many samples of nothing, to be filled. */
const zeros = (frames: i32): f32[] => {
  const xs: f32[] = []
  for (let i: i32 = 0; i < frames; i++) {
    xs.push(0.0)
  }
  return xs
}

/** Listen to samples played over and over: what a recording of a bed would be. */
const looped = (kept: readonly f32[], steps: i32): Ear => {
  const ear = new Ear()
  const out = zeros(STEP)
  let place: i32 = 0
  for (let step: i32 = 0; step < steps; step++) {
    for (let i: i32 = 0; i < toI32(out.length); i++) {
      if (place < 0 || place >= toI32(kept.length)) {
        place = 0
      }
      out[i] = toF32(sampleAt(kept, place))
      place = plus(place, 1)
    }
    ear.hear(out)
  }
  return ear
}

/** Listen to a bed for some steps. */
const listen = <B extends Bed>(bed: B, steps: i32): Ear => {
  const ear = new Ear()
  for (let i: i32 = 0; i < steps; i++) {
    ear.hear(bed.next())
  }
  return ear
}

/** The ceiling of a bed: 1, to within the rounding of an `f32`. */
const LOUDEST: f64 = 1.000001

/** The most a bed that never repeats may be like itself, and the least a loop is. */
const FRESH: f64 = 0.4
const LOOPED: f64 = 0.9
/** The frames in the loops: 14.6 s, and not a whole number of steps. */
const LOOP_FRAMES: i32 = 700001

/** A bed made and set, for each kind. `how` is its character. */
const windOf = (seed: i32, strength: f64, how: f64): Wind => {
  const bed = new Wind(RATE, seed)
  bed.set(strength, how)
  return bed
}
const rainOf = (seed: i32, strength: f64, how: f64): Rain => {
  const bed = new Rain(RATE, seed)
  bed.set(strength, how)
  return bed
}
const streamOf = (seed: i32, strength: f64, how: f64): Stream => {
  const bed = new Stream(RATE, seed)
  bed.set(strength, how)
  return bed
}
const fireOf = (seed: i32, strength: f64, how: f64): Fire => {
  const bed = new Fire(RATE, seed)
  bed.set(strength, how)
  return bed
}
const thunderOf = (seed: i32, strength: f64, distance: f64): Thunder => {
  const bed = new Thunder(RATE, seed)
  bed.set(strength, distance)
  return bed
}
const machineOf = (seed: i32, strength: f64, how: f64): Machine => {
  const bed = new Machine(RATE, seed, 100.0)
  bed.set(strength, how)
  return bed
}
const ventOf = (seed: i32, strength: f64, how: f64): Vent => {
  const bed = new Vent(RATE, seed)
  bed.set(strength, how)
  return bed
}

const below = (t: Suite, name: string, got: f64, limit: f64): void => {
  t.ok(name, got < limit)
}
const above = (t: Suite, name: string, got: f64, limit: f64): void => {
  t.ok(name, got > limit)
}

/**
 * Ten minutes of a bed. `again` is the same bed from the start, to put on a
 * loop. `steady` is how far apart its loudest and quietest minutes may be.
 */
const tenMinutes = <B extends Bed>(t: Suite, name: string, bed: B, again: B, steady: f64): void => {
  const ear = listen(bed, TEN_MINUTES)
  below(t, `${name}: ten minutes, each within ${steady} dB of the others`, ear.spread(), steady)
  t.ok(`${name}: every sample is a number from -1 to 1`, ear.inRange())
  below(t, `${name}: nothing in ten minutes comes back`, comesBack(ear), FRESH)
  above(t, `${name}: a loop of it is found out`, comesBack(looped(heard(again, LOOP_FRAMES), MINUTE)), LOOPED)
}

const testTenMinutes = (t: Suite): void => {
  tenMinutes(t, "wind", windOf(1, 1.0, 0.5), windOf(1, 1.0, 0.5), 2.0)
  tenMinutes(t, "rain", rainOf(1, 1.0, 0.5), rainOf(1, 1.0, 0.5), 0.25)
  tenMinutes(t, "stream", streamOf(1, 1.0, 0.5), streamOf(1, 1.0, 0.5), 1.0)
  tenMinutes(t, "fire", fireOf(1, 1.0, 0.5), fireOf(1, 1.0, 0.5), 1.0)
  tenMinutes(t, "machine", machineOf(1, 1.0, 0.5), machineOf(1, 1.0, 0.5), 0.25)
  tenMinutes(t, "ventilation", ventOf(1, 1.0, 0.5), ventOf(1, 1.0, 0.5), 0.5)
  // Thunder is claps with quiet between them, so its minutes differ more, and
  // one clap dies away much like another: the wave tells them apart.
  const ear = listen(thunderOf(1, 1.0, 1000.0), TEN_MINUTES)
  below(t, "thunder: ten minutes, each within 6 dB of the others", ear.spread(), 6.0)
  t.ok("thunder: every sample is a number from -1 to 1", ear.inRange())
  below(t, "thunder: nothing in ten minutes comes back", rumbleComesBack(ear), FRESH)
  const loop = looped(heard(thunderOf(1, 1.0, 1000.0), LOOP_FRAMES), MINUTE)
  above(t, "thunder: a loop of it is found out", rumbleComesBack(loop), LOOPED)
}

/** Shots and blasts for a battle, made from the parts. */
const arms = (world: SoundWorld): i32[] => {
  const made: i32[] = []
  for (let kind: i32 = 1; kind <= 3; kind++) {
    const noise = new Noise(RATE, kind)
    const shot: f32[] = []
    const block = zeros(STEP)
    const steps = 40.0 * toF64(kind)
    for (let step: f64 = 0.0; step < steps; step += 1.0) {
      noise.brown(block)
      fade(block, 1.0 - step / steps, 1.0 - (step + 1.0) / steps)
      for (const x of block) {
        shot.push(x)
      }
    }
    made.push(world.add(shot))
  }
  return made
}

/** The frames in one mix. */
const FRAMES: i32 = 512
/** Those in ten minutes. */
const TEN_MINUTES_OF_MIXES: i32 = 56250

/** Mix one world for some steps, and listen to both ears as one. */
class Room {
  readonly world: SoundWorld
  readonly ear: Ear
  /** What was heard, as far as a loop of it needs. */
  readonly tape: f32[] = []
  /** Whether each ear by itself was given only numbers from -1 to 1. */
  fits: boolean = true
  private readonly out: Float32Array
  private readonly step: f32[]

  constructor() {
    this.world = new SoundWorld()
    this.ear = new Ear()
    this.out = new Float32Array(1024)
    this.step = zeros(STEP)
  }

  mix(): void {
    this.world.mix(this.out, FRAMES)
    let place: i32 = 0
    let left: f64 = 0.0
    let first = true
    for (const x of this.out) {
      this.fits = this.fits && toF64(x) >= -LOUDEST && toF64(x) <= LOUDEST
      if (first) {
        left = toF64(x)
      } else if (place >= 0 && place < toI32(this.step.length)) {
        this.step[place] = toF32((left + toF64(x)) * 0.5)
        place++
      }
      first = !first
      if (place >= STEP) {
        this.ear.hear(this.step)
        for (const x of this.step) {
          if (toI32(this.tape.length) < LOOP_FRAMES) {
            this.tape.push(x)
          }
        }
        place = 0
      }
    }
  }
}

/** A battle 300 m off, in a world of its own. */
const fought = (seed: i32, strength: f64, bursts: f64, mixes: i32): Room => {
  const room = new Room()
  const battle = new Battle(seed, arms(room.world), 100.0)
  battle.set(strength, bursts)
  for (let mix: i32 = 0; mix < mixes; mix++) {
    battle.play(room.world, 300.0, 0.0, 0.0, 100.0, FRAMES)
    room.mix()
  }
  return room
}

/** The shots a battle fires in a minute. */
const shotsOf = (seed: i32, strength: f64, bursts: f64): f64 => {
  const world = new SoundWorld()
  const battle = new Battle(seed, arms(world), 0.0)
  battle.set(strength, bursts)
  const out = new Float32Array(96000)
  let shots: f64 = 0.0
  for (let second: i32 = 0; second < 60; second++) {
    const before = toF64(world.voiceCount())
    battle.play(world, 0.0, 0.0, 0.0, 1.0, RATE)
    shots += toF64(world.voiceCount()) - before
    world.mix(out, RATE)
  }
  return shots
}

/**
 * How evenly the waits between the shots of a burst are spread from 0.08 to
 * 0.14 seconds: the share of them in the emptiest quarter of that, so 0.25 at
 * best and next to 0 when every wait is the same.
 */
const uneven = (): f64 => {
  const world = new SoundWorld()
  const pop = zeros(1)
  const battle = new Battle(1, [world.add(pop)], 0.0)
  battle.set(1.0, 1.0)
  const out = new Float32Array(96)
  const quarters: f64[] = [0.0, 0.0, 0.0, 0.0]
  let all: f64 = 0.0
  let wait: f64 = 0.0
  for (let ms: i32 = 0; ms < 60000; ms++) {
    battle.play(world, 0.0, 0.0, 0.0, 1.0, 48)
    wait += 1.0
    if (world.voiceCount() > 0) {
      const quarter = toI32(Math.floor((wait - 80.0) / 15.0))
      if (quarter >= 0 && quarter < toI32(quarters.length)) {
        quarters[quarter] += 1.0
        all += 1.0
      }
      wait = 0.0
    }
    world.mix(out, 48)
  }
  let least: f64 = all
  for (const n of quarters) {
    least = Math.min(least, n)
  }
  return least / all
}

/** What a second of a battle sounded like, planned all at once. */
class Barrage {
  /** The times it went from silent to not. */
  starts: f64 = 0.0
  shots: f64 = 0.0
  left: f64 = 0.0
  right: f64 = 0.0
  /** How far the two ears are from hearing the same. */
  apart: f64 = 0.0
}

/** Twenty seconds of pops a hundredth of a second long, a metre in front. */
const barrage = (spread: f64, volume: f64, ambience: f64): Barrage => {
  const world = new SoundWorld()
  const noise = new Noise(RATE, 1)
  const pop = zeros(480)
  noise.white(pop)
  world.fadeBus(SOUND_AMBIENCE, ambience, 0.0)
  const battle = new Battle(1, [world.add(pop)], spread)
  battle.set(1.0, 1.0)
  const out = new Float32Array(96000)
  const all = new Barrage()
  for (let second: i32 = 0; second < 20; second++) {
    const before = toF64(world.voiceCount())
    battle.play(world, 0.0, 0.0, -1.0, volume, RATE)
    all.shots += toF64(world.voiceCount()) - before
    world.mix(out, RATE)
    let quiet: f64 = 0.0
    let first = true
    let left: f64 = 0.0
    for (const x of out) {
      if (first) {
        left = toF64(x)
      } else {
        const right = toF64(x)
        if (left * left + right * right > 1.0e-12) {
          all.starts += quiet > 1000.0 ? 1.0 : 0.0
          quiet = 0.0
        }
        quiet += 1.0
        all.left += left * left
        all.right += right * right
        all.apart += (left - right) * (left - right)
      }
      first = !first
    }
  }
  return all
}

const testBattle = (t: Suite): void => {
  const room = fought(1, 1.0, 0.5, TEN_MINUTES_OF_MIXES)
  const ear = room.ear
  below(t, "battle: ten minutes, each within 2 dB of the others", ear.spread(), 2.0)
  t.ok("battle: every sample of each ear is a number from -1 to 1", room.fits)
  below(t, "battle: nothing in ten minutes comes back", comesBack(ear), FRESH)
  above(t, "battle: a loop of it is found out", comesBack(looped(room.tape, MINUTE)), LOOPED)
  t.ok("battle: the world took every shot", room.world.refused() === 0)
  t.ok("battle: a strength of 0 is silent", fought(1, 0.0, 1.0, 500).ear.peak === 0.0)
  t.ok("battle: so is one that is not a number", fought(1, NAN, 1.0, 500).ear.peak === 0.0)

  // Shots over a minute, counted by asking for each second ahead and not mixing.
  t.nearF64("battle: single shots, about two a second", shotsOf(1, 1.0, 0.0), 120.0, 30.0)
  t.nearF64("battle: half the strength is half the shots", shotsOf(1, 0.5, 0.0), 60.0, 25.0)
  above(t, "battle: bursts make it over twice as many", shotsOf(1, 1.0, 1.0), 250.0)

  above(t, "battle: the shots of a burst are unevenly spaced", uneven(), 0.12)

  const pops = barrage(0.0, 0.1, 1.0)
  above(t, "battle: each shot starts by itself", pops.starts / pops.shots, 0.7)
  const soft = barrage(0.0, 0.05, 1.0)
  t.nearF64("battle: half the volume is a quarter of the energy", soft.left / pops.left, 0.25, 0.001)
  t.ok("battle: it is on the ambience bus", barrage(0.0, 0.1, 0.0).left === 0.0)
  t.ok("battle: with no spread it is one spot", pops.apart < 1.0e-9)
  const wide = barrage(50.0, 5.0, 1.0)
  above(t, "battle: with a spread it is all around", wide.apart / (wide.left + wide.right), 0.1)

  const world = new SoundWorld()
  const none: i32[] = []
  const empty = new Battle(1, none, 100.0)
  empty.set(1.0, 1.0)
  empty.play(world, 0.0, 0.0, 0.0, 1.0, RATE)
  empty.play(world, NAN, 0.0, 0.0, 1.0, RATE)
  t.ok("battle: with no sounds it plays none", world.voiceCount() === 0 && world.refused() === 0)

  const sounds = arms(world)
  const planned = new Battle(1, sounds, NAN)
  planned.set(1.0, 0.0)
  planned.play(world, 0.0, 0.0, 0.0, 1.0, 2147483647)
  const second = world.voiceCount()
  t.ok("battle: it plans no more than a second ahead", second > 0 && second < 10)
  planned.play(world, 0.0, 0.0, 0.0, 1.0, 2147483647)
  planned.play(world, 0.0, 0.0, 0.0, 1.0, FRAMES)
  planned.play(world, 0.0, 0.0, 0.0, 1.0, -5)
  planned.play(world, 0.0, 0.0, 0.0, 1.0, RATE)
  t.ok("battle: and what is planned is not planned again", world.voiceCount() === second)

  // A shot holds its voice while it is on its way: three quarters of a minute here.
  const far = new SoundWorld()
  const siege = new Battle(1, arms(far), 0.0)
  siege.set(1.0, 1.0)
  const out = new Float32Array(96000)
  let most: f64 = 0.0
  for (let step: i32 = 0; step < 90; step++) {
    siege.play(far, 15000.0, 0.0, 0.0, 1000.0, RATE)
    most = Math.max(most, toF64(far.voiceCount()))
    far.mix(out, RATE)
  }
  t.ok("battle: one 15 km off leaves half the voices to the game", most === 128.0 && far.refused() === 0)

  // The next level of a game has a new world, whose clock starts again.
  const next = new SoundWorld()
  const again = arms(next)
  siege.play(next, 0.0, 0.0, 0.0, 1.0, RATE)
  t.ok("battle: it goes on in a new world", toI32(again.length) === 3 && next.voiceCount() > 0)

  // Bursts of up to twelve shots, planned a tenth of a second at a time.
  let after: f64 = 0.0
  for (let seed: i32 = 1; seed <= 20; seed++) {
    const field = new SoundWorld()
    const fight = new Battle(seed, arms(field), 0.0)
    fight.set(1.0, 1.0)
    for (let step: i32 = 0; step < 20; step++) {
      fight.play(field, 0.0, 0.0, 0.0, 1.0, 4800)
      field.mix(out, 4800)
    }
    fight.set(0.0, 1.0)
    const before = toF64(field.voiceCount())
    fight.play(field, 0.0, 0.0, 0.0, 1.0, RATE)
    after += toF64(field.voiceCount()) - before
  }
  t.ok("battle: a strength of 0 ends the burst being fired", after === 0.0)
}

/** The switches each jump test makes, and the steps between them. */
const SWITCHES: i32 = 40
const APART: i32 = 40

/**
 * Turn a bed from nothing to full and back, many times over, since one jump
 * could land where the sound happens to be crossing zero.
 */
const testSwitch = <B extends Bed>(t: Suite, name: string, bed: B, set: (strength: f64) => void): void => {
  t.ok(`${name}: silent until it is set`, peakOf(bed.next()) === 0.0)
  let over: f64 = 0.0
  let left: f64 = 0.0
  let peak: f64 = 0.0
  for (let turn: i32 = 0; turn < SWITCHES; turn++) {
    set(1.0)
    let line: f64 = 0.0
    for (const x of bed.next()) {
      line += 1.0 / toF64(STEP)
      over = Math.max(over, Math.abs(toF64(x)) / line)
    }
    for (let step: i32 = 0; step < APART; step++) {
      peak = Math.max(peak, peakOf(bed.next()))
    }
    set(0.0)
    line = 1.0
    for (const x of bed.next()) {
      over = Math.max(over, Math.abs(toF64(x)) / line)
      line -= 1.0 / toF64(STEP)
    }
    for (let step: i32 = 0; step < APART; step++) {
      left = Math.max(left, peakOf(bed.next()))
    }
  }
  below(t, `${name}: from nothing to full and back stays under the line between them`, over, 1.0)
  above(t, `${name}: and is heard in between`, peak, 0.1)
  t.ok(`${name}: a strength of 0 is exactly silent`, left === 0.0)
}

/**
 * Jump a bed's character from one end to the other and back. The worst click in
 * the step that takes the jump is held against the worst in all the others.
 */
const testJump = <B extends Bed>(t: Suite, name: string, bed: B, set: (how: f64) => void): void => {
  const xs: f32[] = []
  let how: f64 = 0.0
  for (let turn: i32 = 0; turn < SWITCHES; turn++) {
    set(how)
    how = 1.0 - how
    for (let step: i32 = 0; step < APART; step++) {
      for (const x of bed.next()) {
        xs.push(x)
      }
    }
  }
  let jump: f64 = 0.0
  let own: f64 = 0.0
  // The first turn is left out: there the bed itself starts.
  for (let turn: i32 = 1; turn < SWITCHES; turn++) {
    const from = turn * STEP * APART
    jump = Math.max(jump, clickSize(xs, from, plus(from, STEP)))
    own = Math.max(own, clickSize(xs, plus(from, STEP), plus(from, STEP * APART)))
  }
  t.ok(`${name}: a jump of its character clicks no louder than it does by itself`, jump <= own)
}

/** The jumps a mean is taken over. */
const STEPS: i32 = 400

/** The energy of the first 8 samples of the next of a bed. */
const startOf = <B extends Bed>(bed: B): f64 => {
  let energy: f64 = 0.0
  let left: f64 = 8.0
  for (const x of bed.next()) {
    if (left > 0.0) {
      energy += toF64(x) * toF64(x)
      left -= 1.0
    }
  }
  return energy
}

/**
 * Jump a bed between a tenth and all of its strength, where it is heard on both
 * sides of the jump. The first 8 samples after one have hardly left the old
 * strength when the change is spread over the step, so they are held against
 * how loud the bed is at full strength.
 */
const testStep = <B extends Bed>(t: Suite, name: string, bed: B, set: (strength: f64) => void): void => {
  let up: f64 = 0.0
  let down: f64 = 0.0
  let full: f64 = 0.0
  for (let turn: i32 = 0; turn < STEPS; turn++) {
    set(1.0)
    const first = startOf(bed)
    // The first jump is from silence, not from a tenth.
    up += turn > 0 ? first : 0.0
    for (let step: i32 = 0; step < 5; step++) {
      full += startOf(bed) / 5.0
    }
    set(0.1)
    down += startOf(bed)
    for (let step: i32 = 0; step < 5; step++) {
      bed.next()
    }
  }
  below(t, `${name}: a jump up starts from where it was`, up / full, 0.2)
  above(t, `${name}: and so does a jump down`, down / full, 0.4)
}

/**
 * Jump a bed from full strength to nothing. `testSwitch` holds the fall from
 * above, and a bed cut dead is under any line, so this holds it from below: the
 * first 8 samples are still close to as loud as the bed was.
 */
const testDrop = <B extends Bed>(t: Suite, name: string, bed: B, set: (strength: f64) => void): void => {
  let down: f64 = 0.0
  let full: f64 = 0.0
  for (let turn: i32 = 0; turn < STEPS; turn++) {
    set(1.0)
    // The step that comes up from silence is not at full strength.
    bed.next()
    for (let step: i32 = 0; step < 5; step++) {
      full += startOf(bed) / 5.0
    }
    set(0.0)
    down += startOf(bed)
    bed.next()
  }
  above(t, `${name}: a jump to nothing starts from where it was too`, down / full, 0.4)
}

const testControls = (t: Suite): void => {
  const wind = new Wind(RATE, 1)
  testSwitch(t, "wind", wind, (s: f64): void => wind.set(s, 0.5))
  testJump(t, "wind", wind, (how: f64): void => wind.set(1.0, how))
  testStep(t, "wind", wind, (s: f64): void => wind.set(s, 0.0))
  testDrop(t, "wind", wind, (s: f64): void => wind.set(s, 0.0))
  const rain = new Rain(RATE, 1)
  testSwitch(t, "rain", rain, (s: f64): void => rain.set(s, 0.5))
  testJump(t, "rain", rain, (how: f64): void => rain.set(1.0, how))
  testStep(t, "rain", rain, (s: f64): void => rain.set(s, 0.0))
  testDrop(t, "rain", rain, (s: f64): void => rain.set(s, 0.0))
  const stream = new Stream(RATE, 1)
  testSwitch(t, "stream", stream, (s: f64): void => stream.set(s, 0.5))
  testJump(t, "stream", stream, (how: f64): void => stream.set(1.0, how))
  testStep(t, "stream", stream, (s: f64): void => stream.set(s, 0.0))
  testDrop(t, "stream", stream, (s: f64): void => stream.set(s, 0.0))
  const fire = new Fire(RATE, 1)
  testSwitch(t, "fire", fire, (s: f64): void => fire.set(s, 0.5))
  testJump(t, "fire", fire, (how: f64): void => fire.set(1.0, how))
  testStep(t, "fire", fire, (s: f64): void => fire.set(s, 0.0))
  testDrop(t, "fire", fire, (s: f64): void => fire.set(s, 0.0))
  const machine = new Machine(RATE, 1, 100.0)
  testSwitch(t, "machine", machine, (s: f64): void => machine.set(s, 0.5))
  testJump(t, "machine", machine, (how: f64): void => machine.set(1.0, how))
  testStep(t, "machine", machine, (s: f64): void => machine.set(s, 0.0))
  testDrop(t, "machine", machine, (s: f64): void => machine.set(s, 0.0))
  const vent = new Vent(RATE, 1)
  testSwitch(t, "ventilation", vent, (s: f64): void => vent.set(s, 0.5))
  testJump(t, "ventilation", vent, (how: f64): void => vent.set(1.0, how))
  testStep(t, "ventilation", vent, (s: f64): void => vent.set(s, 0.0))
  testDrop(t, "ventilation", vent, (s: f64): void => vent.set(s, 0.0))
}

/** The samples a spectrum reads. */
const LONG: i32 = 65536

/** The loudness of a bed over ten seconds, once it has settled. */
const levelOf = <B extends Bed>(bed: B): f64 => {
  const xs = heard(bed, 11 * RATE)
  return loudnessDb(xs, RATE, 11 * RATE)
}

/** How much more of a bed is above `hz` than below it, in dB. */
const brightness = <B extends Bed>(bed: B, hz: f64): f64 => {
  const power = spectrum(heard(bed, LONG + RATE), RATE)
  return bandDb(power, RATE, hz, 20000.0) - bandDb(power, RATE, 20.0, hz)
}

/** The loudness of each half second of a bed, from the quietest to the loudest. */
const swing = <B extends Bed>(bed: B): f64 => {
  const xs = heard(bed, 60 * RATE)
  let low: f64 = INFINITE
  let high: f64 = -INFINITE
  for (let half: i32 = 2; half < 120; half++) {
    const from = half * 24000
    const level = loudnessDb(xs, from, plus(from, 24000))
    low = Math.min(low, level)
    high = Math.max(high, level)
  }
  return high - low
}

/** The moments of the single sounds in a bed that is otherwise soft. */
class Drips {
  /** How many were heard. */
  count: f64 = 0.0
  /** The share of them that came sooner than half the usual wait. */
  soon: f64 = 0.0
  /** The share of them that began in the second half of a step. */
  late: f64 = 0.0
}

/**
 * Listen for ten minutes to what is louder than `level`. `dull` takes the high
 * notes out first: from 0 for none of them to nearly 1.
 */
const dripsOf = <B extends Bed>(bed: B, level: f64, dull: f64): Drips => {
  const waits: f64[] = []
  const drips = new Drips()
  let wait: f64 = 0.0
  let busy: f64 = 0.0
  let once: f64 = 0.0
  let twice: f64 = 0.0
  for (let step: i32 = 0; step < TEN_MINUTES; step++) {
    let n: f64 = 0.0
    let start: f64 = -1.0
    for (const x of bed.next()) {
      once = toF64(x) + (once - toF64(x)) * dull
      twice = once + (twice - once) * dull
      if (start < 0.0 && Math.abs(twice) > level) {
        start = n
      }
      n += 1.0
    }
    wait += 1.0
    busy -= 1.0
    if (start >= 0.0) {
      if (busy <= 0.0) {
        waits.push(wait)
        wait = 0.0
        drips.count += 1.0
        drips.late += start >= 64.0 ? 1.0 : 0.0
      }
      busy = 10.0
    }
  }
  for (const each of waits) {
    drips.soon += each < (0.5 * toF64(TEN_MINUTES)) / drips.count ? 1.0 : 0.0
  }
  drips.soon /= drips.count
  drips.late /= drips.count
  return drips
}

const testDrips = (t: Suite, name: string, drips: Drips): void => {
  above(t, `${name}: are heard one by one`, drips.count, 100.0)
  above(t, `${name}: at odd moments`, drips.soon, 0.2)
  above(t, `${name}: that keep to no grid`, drips.late, 0.25)
}

/** How often a sound crosses zero in the `span` samples from `from`. */
const crossings = (xs: readonly f32[], from: i32, span: i32): f64 => {
  let n: f64 = 0.0
  for (let i: i32 = 0; i < span; i++) {
    n += sampleAt(xs, plus(from, i)) < 0.0 !== sampleAt(xs, plus(from, i + 1)) < 0.0 ? 1.0 : 0.0
  }
  return n
}

/** The single drops of a light rain. */
class Drops {
  count: f64 = 0.0
  peak: f64 = 0.0
  /** How often they cross zero as they start, on average. */
  pitch: f64 = 0.0
}

/** A minute of the drops of one size, told from the wash behind them. */
const dropsOf = (size: f64): Drops => {
  const xs = heard(rainOf(1, 0.05, size), MINUTE * STEP)
  const drops = new Drops()
  drops.peak = peakOf(xs)
  let quiet: f64 = 0.0
  for (let i: i32 = 0; i < MINUTE * STEP; i++) {
    quiet -= 1.0
    if (quiet <= 0.0 && Math.abs(sampleAt(xs, i)) > 0.5 * drops.peak) {
      drops.count += 1.0
      drops.pitch += crossings(xs, i, 96)
      quiet = 960.0
    }
  }
  drops.pitch /= drops.count
  return drops
}

/**
 * How many times higher the bubbles of a slow stream ring twenty milliseconds
 * in than when they start, over ten minutes of them. The water behind them
 * pulls the answer a little above 1 by itself.
 */
const rise = (): f64 => {
  const stream = streamOf(1, 0.05, 1.0)
  let first: f64 = 0.0
  let then: f64 = 0.0
  for (let piece: i32 = 0; piece < 60; piece++) {
    const xs = heard(stream, RATE * 10)
    let quiet: f64 = 0.0
    // The last bubble has to end inside the piece.
    for (let i: i32 = 0; i < RATE * 10 - 14000; i++) {
      quiet -= 1.0
      if (quiet <= 0.0 && Math.abs(sampleAt(xs, i)) > 0.06) {
        first += crossings(xs, i, 480)
        then += crossings(xs, plus(i, 960), 480)
        quiet = 14000.0
      }
    }
  }
  return then / first
}

/** How far the band of the fire's pops stands over the band of its crackle. */
const popping = (): f64 => {
  const power = spectrum(heard(fireOf(1, 0.05, 1.0), LONG + RATE), RATE)
  return bandDb(power, RATE, 500.0, 900.0) - bandDb(power, RATE, 1800.0, 3000.0)
}

/** How far what a 100 Hz machine has at 95 Hz stands over what it has at 100, in dB. */
const dragged = (load: f64): f64 => {
  const power = spectrum(heard(machineOf(1, 1.0, load), LONG + RATE), RATE)
  return bandDb(power, RATE, 92.5, 97.5) - bandDb(power, RATE, 97.5, 102.5)
}

/** How much more of a wind is in the 100 Hz around its whistle than in the same below it, in dB. */
const whistle = (strength: f64, hz: f64): f64 => {
  const power = spectrum(heard(windOf(1, strength, 0.0), LONG + RATE), RATE)
  return bandDb(power, RATE, hz - 50.0, hz + 50.0) - bandDb(power, RATE, hz * 0.75 - 50.0, hz * 0.75 + 50.0)
}

/** `span` samples of a sound from `from` on. */
const pieceOfSound = (xs: readonly f32[], from: i32, span: i32): f32[] => {
  const piece = zeros(span)
  for (let i: i32 = 0; i < span && i < toI32(piece.length); i++) {
    piece[i] = toF32(sampleAt(xs, plus(from, i)))
  }
  return piece
}

const testCharacter = (t: Suite): void => {
  above(t, "wind: a storm is 12 dB over a breeze", levelOf(windOf(1, 1.0, 0.0)) - levelOf(windOf(1, 0.2, 0.0)), 12.0)
  above(t, "wind: and brighter", brightness(windOf(1, 1.0, 0.0), 800.0) - brightness(windOf(1, 0.2, 0.0), 800.0), 3.0)
  above(t, "wind: a storm whistles", whistle(1.0, 1250.0), 1.0)
  above(t, "wind: and a breeze does, lower", whistle(0.2, 530.0), 0.0)
  above(t, "wind: gusts make it come and go", swing(windOf(1, 0.6, 1.0)) - swing(windOf(1, 0.6, 0.0)), 6.0)
  above(t, "rain: a downpour is 12 dB over a shower", levelOf(rainOf(1, 1.0, 0.5)) - levelOf(rainOf(1, 0.2, 0.5)), 12.0)
  above(t, "rain: big drops are lower", brightness(rainOf(1, 1.0, 0.0), 1500.0) - brightness(rainOf(1, 1.0, 1.0), 1500.0), 6.0)
  const small = dropsOf(0.0)
  const big = dropsOf(1.0)
  below(t, "rain: big drops are fewer", big.count / small.count, 0.6)
  above(t, "rain: and louder", big.peak / small.peak, 3.0)
  below(t, "rain: and lower", big.pitch / small.pitch, 0.4)
  testDrips(t, "rain: drops", dripsOf(rainOf(1, 0.05, 1.0), 0.1, 0.0))
  above(t, "stream: a torrent is 10 dB over a trickle", levelOf(streamOf(1, 1.0, 0.5)) - levelOf(streamOf(1, 0.2, 0.5)), 10.0)
  above(t, "stream: deep water is lower", brightness(streamOf(1, 1.0, 0.0), 700.0) - brightness(streamOf(1, 1.0, 1.0), 700.0), 6.0)
  testDrips(t, "stream: bubbles", dripsOf(streamOf(1, 0.05, 1.0), 0.06, 0.0))
  above(t, "stream: a bubble rises as it rings", rise(), 1.022)
  above(t, "fire: a blaze is 6 dB over embers", levelOf(fireOf(1, 1.0, 0.0)) - levelOf(fireOf(1, 0.2, 0.0)), 6.0)
  above(t, "fire: crackle is bright", brightness(fireOf(1, 1.0, 1.0), 1000.0) - brightness(fireOf(1, 1.0, 0.0), 1000.0), 6.0)
  // The crackle is as loud as the pops, but two octaves over them.
  testDrips(t, "fire: pops", dripsOf(fireOf(1, 0.05, 0.2), 0.05, 0.93))
  above(t, "fire: pops are lower than the crackle", popping(), -8.0)
  above(t, "machine: louder", levelOf(machineOf(1, 1.0, 0.5)) - levelOf(machineOf(1, 0.2, 0.5)), 12.0)
  above(t, "machine: load is rougher", brightness(machineOf(1, 1.0, 1.0), 220.0) - brightness(machineOf(1, 1.0, 0.0), 220.0), 6.0)
  below(t, "machine: idle, it hums at its pitch", dragged(0.0), -10.0)
  above(t, "machine: and load drags that down", dragged(1.0), 10.0)
  // A hum that did not waver would be the same in every period.
  const whine = new Machine(RATE, 1, 400.0)
  whine.set(1.0, 0.0)
  const hum = heard(whine, 12 * RATE)
  below(t, "machine: its hum wavers", alike(pieceOfSound(hum, RATE, RATE), pieceOfSound(hum, 11 * RATE, RATE)), 0.7)
  const high = new Machine(RATE, 1, 400.0)
  high.set(1.0, 0.0)
  above(t, "machine: a higher hum is higher", brightness(high, 220.0) - brightness(machineOf(1, 1.0, 0.0), 220.0), 6.0)
  above(t, "ventilation: louder", levelOf(ventOf(1, 1.0, 0.5)) - levelOf(ventOf(1, 0.2, 0.5)), 12.0)
  above(t, "ventilation: fast air hisses", brightness(ventOf(1, 1.0, 0.0), 1000.0) - brightness(ventOf(1, 0.2, 0.0), 1000.0), 3.0)
  above(t, "ventilation: a narrow duct booms", brightness(ventOf(1, 1.0, 0.0), 300.0) - brightness(ventOf(1, 1.0, 1.0), 300.0), 3.0)
}

/** One clap, 40 seconds of it. */
const clap = (distance: f64): f32[] => {
  const bed = new Thunder(RATE, 1)
  bed.strike(distance)
  return heard(bed, 40 * RATE)
}

/** The seconds until a clap is exactly silent. */
const lastsOf = (xs: readonly f32[]): f64 => {
  let last: f64 = 0.0
  let n: f64 = 0.0
  for (const x of xs) {
    n += 1.0
    if (x !== 0.0) {
      last = n
    }
  }
  return last / toF64(RATE)
}

/** Whether two sounds are the same, sample for sample. */
const same = (a: readonly f32[], b: readonly f32[]): boolean => {
  if (a.length !== b.length) {
    return false
  }
  for (let i: i32 = 0; i < toI32(a.length); i++) {
    if (sampleAt(a, i) !== sampleAt(b, i)) {
      return false
    }
  }
  return true
}

/**
 * How sudden the claps of one sky are: the energy of the first 8 samples of
 * each, against the first 8 of the step after it.
 */
const suddenness = (distance: f64): f64 => {
  const bed = new Thunder(RATE, 1)
  let first: f64 = 0.0
  let second: f64 = 0.0
  for (let turn: i32 = 0; turn < SWITCHES; turn++) {
    bed.strike(distance)
    first += startOf(bed)
    second += startOf(bed)
    for (let step: i32 = 0; step < 10 * SECOND; step++) {
      bed.next()
    }
  }
  return first / second
}

/** The rates at which a far clap swells the least from one step to the next. */
const FAST_RATES: readonly i32[] = [48000, 192000, 1000000]

/**
 * The energy of the second that follows a clap `first` metres off and, `wait`
 * steps later, one `then` metres off; none when `then` is 0.
 */
const over = (seed: i32, first: f64, then: f64, wait: i32): f64 => {
  const bed = new Thunder(RATE, seed)
  bed.strike(first)
  listen(bed, wait)
  if (then > 0.0) {
    bed.strike(then)
  }
  let energy: f64 = 0.0
  for (const x of heard(bed, RATE)) {
    energy += toF64(x) * toF64(x)
  }
  return energy
}

/** How the energy after a second strike compares with that of the first alone. */
class Tally {
  /** The seeds that made less with it, and those that made more. */
  softer: f64 = 0.0
  louder: f64 = 0.0
}

/** Strike at `first` and, `wait` steps on, at `then`, with one seed after another. */
const tally = (first: f64, then: f64, wait: i32): Tally => {
  const all = new Tally()
  for (let seed: i32 = 1; seed <= SWITCHES; seed++) {
    const once = over(seed, first, 0.0, wait)
    const twice = over(seed, first, then, wait)
    all.softer += twice < once ? 1.0 : 0.0
    all.louder += twice > once ? 1.0 : 0.0
  }
  return all
}

/** How far what is above `hz` stands over what is below 300, in dB. */
const edge = (xs: readonly f32[], hz: f64): f64 => {
  const power = spectrum(xs, 0)
  return bandDb(power, RATE, hz, 20000.0) - bandDb(power, RATE, 20.0, 300.0)
}

/** How long the first strike a storm 10 km off makes by itself lasts, in seconds. */
const ownStrike = (seed: i32): f64 => {
  const bed = thunderOf(seed, 1.0, 10000.0)
  let steps: f64 = 0.0
  for (let step: i32 = 0; step < 40 * SECOND; step++) {
    const loud = peakOf(bed.next()) > 0.0
    if (loud) {
      bed.set(0.0, 10000.0)
      steps += 1.0
    }
  }
  return steps / toF64(SECOND)
}

const testThunder = (t: Suite): void => {
  const near = clap(200.0)
  const mid = clap(3000.0)
  const far = clap(12000.0)
  t.nearF64("thunder: a clap 200 m off is over in 4 seconds", lastsOf(near), 4.0, 1.5)
  t.nearF64("thunder: one 3 km off in 7", lastsOf(mid), 7.0, 1.5)
  t.nearF64("thunder: and one 12 km off in 21", lastsOf(far), 21.0, 2.0)
  above(t, "thunder: near is louder", loudnessDb(near, 0, 2 * RATE) - loudnessDb(mid, 0, 2 * RATE), 2.0)
  above(t, "thunder: and far is softer again", loudnessDb(mid, 0, 7 * RATE) - loudnessDb(far, 0, 18 * RATE), 6.0)
  above(t, "thunder: far is duller", edge(near, 300.0) - edge(far, 300.0), 12.0)
  above(t, "thunder: only a near one cracks", edge(near, 3000.0) - edge(mid, 3000.0), 30.0)
  below(t, "thunder: a crack takes a step to arrive", suddenness(100.0), 0.1)
  below(t, "thunder: and so does a rumble", suddenness(3000.0), 0.1)
  const close = heard(thunderOf(1, 1.0, 200.0), MINUTE * STEP)
  const distant = heard(thunderOf(1, 1.0, 12000.0), MINUTE * STEP)
  const lead = loudnessDb(close, 0, 60 * RATE) - loudnessDb(distant, 0, 60 * RATE)
  above(t, "thunder: its own strikes are as far off as they are set", lead, 5.0)
  let shortest: f64 = INFINITE
  let longest: f64 = 0.0
  for (let seed: i32 = 1; seed <= 20; seed++) {
    const lasts = ownStrike(seed)
    shortest = Math.min(shortest, lasts)
    longest = Math.max(longest, lasts)
  }
  above(t, "thunder: its own strikes are no nearer than two thirds", shortest, lastsOf(clap(6600.0)))
  below(t, "thunder: and no further than four thirds", longest, lastsOf(clap(13400.0)))
  above(t, "thunder: and differ in between", longest - shortest, 4.0)
  const again = tally(3000.0, 3000.0, SECOND)
  t.ok("thunder: a second strike never softens the first", again.softer === 0.0)
  above(t, "thunder: and mostly makes more of it", again.louder, 20.0)
  t.ok("thunder: a far strike does not hush a near one", tally(100.0, 15000.0, 40).softer === 0.0)
  t.ok("thunder: not even one in the same moment", over(1, 100.0, 15000.0, 0) >= over(1, 100.0, 0.0, 0))
  t.ok("thunder: it is heard once the near one is over", over(1, 100.0, 15000.0, 10 * SECOND) > 0.0)
  // Two seconds in, a clap 100 m off still has a tail, but a soft one.
  const taken = tally(100.0, 3000.0, 2 * SECOND).louder
  above(t, "thunder: a far strike is heard over the tail of a near one", taken, 30.0)
  above(t, "thunder: a strike a little nearer is not lost in it", tally(2000.0, 1500.0, SECOND).louder, 25.0)
  const nearer = over(1, 15000.0, 100.0, SECOND)
  t.ok("thunder: a near strike is heard over a far one", nearer > 10.0 * over(1, 15000.0, 0.0, SECOND))
  for (const rate of FAST_RATES) {
    const bed = new Thunder(rate, 1)
    bed.strike(15000.0)
    const steps = toI32((2.0 * toF64(rate)) / toF64(STEP))
    above(t, `thunder: 15 km off is heard at a rate of ${rate}`, listen(bed, steps).peak, 0.001)
  }
  const nearest = clap(100.0)
  const furthest = clap(15000.0)
  t.ok("thunder: nearer than 100 m is 100 m", same(clap(-5.0), nearest) && same(clap(NAN), nearest))
  t.ok("thunder: further than 15 km is 15 km", same(clap(INFINITE), furthest) && same(clap(1.0e9), furthest))
  t.ok("thunder: 100 m is not 15 km", !same(nearest, furthest))
  t.ok("thunder: with a strength of 0 it never strikes by itself", listen(thunderOf(1, 0.0, 1000.0), MINUTE).peak === 0.0)

  // Claps far apart in time are told from silence, so ten in ten minutes show.
  const sky = listen(thunderOf(2, 0.1, 100.0), TEN_MINUTES)
  let claps: f64 = 0.0
  let quiet: f64 = 0.0
  for (const energy of sky.sharp) {
    if (energy === 0.0) {
      quiet += 1.0
    } else {
      if (quiet > 0.0) {
        claps += 1.0
      }
      quiet = 0.0
    }
  }
  t.nearF64("thunder: a tenth of the strength is about one strike a minute", claps, 10.0, 6.0)
}

/** How alike two sounds are: 1 for the same, 0 for nothing in common. */
const alike = (a: readonly f32[], b: readonly f32[]): f64 => {
  let both: f64 = 0.0
  let left: f64 = 0.0
  let right: f64 = 0.0
  for (let i: i32 = 0; i < toI32(a.length); i++) {
    both += sampleAt(a, i) * sampleAt(b, i)
    left += sampleAt(a, i) * sampleAt(a, i)
    right += sampleAt(b, i) * sampleAt(b, i)
  }
  return Math.abs(both) / Math.sqrt(left * right + 1.0e-30)
}

const seeds = <B extends Bed>(t: Suite, name: string, one: B, again: B, two: B): void => {
  const xs = heard(one, 10 * RATE)
  t.ok(`${name}: one seed is one sound`, same(xs, heard(again, 10 * RATE)))
  below(t, `${name}: two seeds have nothing in common`, alike(xs, heard(two, 10 * RATE)), 0.1)
}

const testSeeds = (t: Suite): void => {
  seeds(t, "wind", windOf(1, 1.0, 0.5), windOf(1, 1.0, 0.5), windOf(2, 1.0, 0.5))
  seeds(t, "rain", rainOf(1, 1.0, 0.5), rainOf(1, 1.0, 0.5), rainOf(2, 1.0, 0.5))
  seeds(t, "stream", streamOf(1, 1.0, 0.5), streamOf(1, 1.0, 0.5), streamOf(2, 1.0, 0.5))
  seeds(t, "fire", fireOf(1, 1.0, 0.5), fireOf(1, 1.0, 0.5), fireOf(2, 1.0, 0.5))
  seeds(t, "ventilation", ventOf(1, 1.0, 0.5), ventOf(1, 1.0, 0.5), ventOf(2, 1.0, 0.5))
  seeds(t, "thunder", struck(1), struck(1), struck(2))
  const war = fought(1, 1.0, 0.5, 1000).tape
  t.ok("battle: one seed is one sound", same(war, fought(1, 1.0, 0.5, 1000).tape))
  below(t, "battle: two seeds have nothing in common", alike(war, fought(2, 1.0, 0.5, 1000).tape), 0.1)
  const hum = heard(machineOf(1, 1.0, 0.5), 10 * RATE)
  t.ok("machine: one seed is one sound", same(hum, heard(machineOf(1, 1.0, 0.5), 10 * RATE)))
  t.ok("machine: two seeds are two sounds", !same(hum, heard(machineOf(2, 1.0, 0.5), 10 * RATE)))
}

/** One clap close by, of the storm with this seed. */
const struck = (seed: i32): Thunder => {
  const bed = new Thunder(RATE, seed)
  bed.strike(100.0)
  return bed
}

/** Every way a setting can be wrong. */
const WRONG: readonly f64[] = [NAN, INFINITE, -INFINITE, -1.0, 1.0e300]

/** Set a bed wrongly in every pair of ways, and listen. */
const wronged = <B extends Bed>(t: Suite, name: string, bed: B, set: (a: f64, b: f64) => void): void => {
  const ear = new Ear()
  for (const a of WRONG) {
    for (const b of WRONG) {
      set(a, b)
      for (let step: i32 = 0; step < 20; step++) {
        ear.hear(bed.next())
      }
    }
  }
  t.ok(`${name}: no setting makes a sample that is not one`, ear.inRange())
  set(NAN, NAN)
  bed.next()
  t.ok(`${name}: a strength that is not a number is 0`, peakOf(bed.next()) === 0.0)
}

const testBadInput = (t: Suite): void => {
  const wind = new Wind(RATE, 1)
  wronged(t, "wind", wind, (a: f64, b: f64): void => wind.set(a, b))
  const rain = new Rain(RATE, 1)
  wronged(t, "rain", rain, (a: f64, b: f64): void => rain.set(a, b))
  const stream = new Stream(RATE, 1)
  wronged(t, "stream", stream, (a: f64, b: f64): void => stream.set(a, b))
  const fire = new Fire(RATE, 1)
  wronged(t, "fire", fire, (a: f64, b: f64): void => fire.set(a, b))
  const machine = new Machine(RATE, 1, NAN)
  wronged(t, "machine", machine, (a: f64, b: f64): void => machine.set(a, b))
  const vent = new Vent(RATE, 1)
  wronged(t, "ventilation", vent, (a: f64, b: f64): void => vent.set(a, b))
  const thunder = new Thunder(RATE, 1)
  const ear = new Ear()
  for (const strength of WRONG) {
    for (const distance of WRONG) {
      thunder.set(strength, distance)
      thunder.strike(distance)
      for (let step: i32 = 0; step < SECOND; step++) {
        ear.hear(thunder.next())
      }
    }
  }
  t.ok("thunder: no setting makes a sample that is not one", ear.inRange())
  t.ok("thunder: a strength that is not a number is 0", listen(thunderOf(1, NAN, 100.0), MINUTE).peak === 0.0)
  const storm = (strength: f64, distance: f64): f32[] => heard(thunderOf(1, strength, distance), 60 * RATE)
  const nearest = storm(1.0, 100.0)
  t.ok("thunder: set holds the strength to 1", same(storm(INFINITE, 100.0), nearest))
  t.ok("thunder: and the distance to 100 m", same(storm(1.0, NAN), nearest) && same(storm(1.0, -INFINITE), nearest))
  const furthest = storm(1.0, 15000.0)
  t.ok("thunder: and to 15 km", same(storm(1.0, INFINITE), furthest) && !same(furthest, nearest))
  t.ok(
    "a strength over 1 is 1",
    same(heard(windOf(1, 9.0, 0.5), RATE), heard(windOf(1, 1.0, 0.5), RATE)) &&
      same(heard(machineOf(1, 1.0, INFINITE), RATE), heard(machineOf(1, 1.0, 1.0), RATE))
  )
  const slow = new Machine(RATE, 1, -4.0)
  const slowest = new Machine(RATE, 1, 20.0)
  slow.set(1.0, 0.5)
  slowest.set(1.0, 0.5)
  t.ok("machine: a pitch under 20 is 20", same(heard(slow, RATE), heard(slowest, RATE)))

  // A rate no sound card has is 48,000, down to the sample.
  for (const rate of BAD_RATES) {
    const beds = new Rain(rate, 1)
    beds.set(1.0, 0.5)
    t.ok(`a rate of ${rate} is 48,000`, same(heard(beds, RATE), heard(rainOf(1, 1.0, 0.5), RATE)))
  }
  for (const rate of ODD_RATES) {
    t.ok(`every bed keeps to its range at a rate of ${rate}`, worksAt(rate))
  }
}

/** The rates that are none, and the ends of those that are. */
const BAD_RATES: readonly i32[] = [0, -48000, 999, 1000001]
const ODD_RATES: readonly i32[] = [1000, 44100, 1000000]

const sound = <B extends Bed>(bed: B): boolean => {
  const ear = listen(bed, 2000)
  return ear.inRange() && ear.peak > 0.0
}

const worksAt = (rate: i32): boolean => {
  const wind = new Wind(rate, 1)
  wind.set(1.0, 1.0)
  const rain = new Rain(rate, 1)
  rain.set(1.0, 1.0)
  const stream = new Stream(rate, 1)
  stream.set(1.0, 1.0)
  const fire = new Fire(rate, 1)
  fire.set(1.0, 1.0)
  const thunder = new Thunder(rate, 1)
  thunder.strike(100.0)
  const machine = new Machine(rate, 1, 1000.0)
  machine.set(1.0, 1.0)
  const vent = new Vent(rate, 1)
  vent.set(1.0, 1.0)
  return sound(wind) && sound(rain) && sound(stream) && sound(fire) && sound(thunder) && sound(machine) && sound(vent)
}

const testFeed = (t: Suite): void => {
  const world = new SoundWorld()
  const wind = windOf(1, 1.0, 0.0)
  const voice = world.playLive(1.0, 0.0, 0.0, 1.0)
  feed(wind, world, voice, -1)
  t.ok("feed: a mix of fewer than none is none", world.liveHeld(voice) === 0)
  feed(wind, world, voice, FRAMES)
  t.ok("feed: a voice holds the next mix", world.liveHeld(voice) === FRAMES)
  feed(wind, world, voice, FRAMES)
  t.ok("feed: and is given no more than that", world.liveHeld(voice) === FRAMES)
  feed(wind, world, voice, 2147483647)
  t.ok("feed: a huge one is held to 3,968", world.liveHeld(voice) === 3968)
  const unheard = windOf(2, 1.0, 0.0)
  feed(unheard, world, SOUND_NO_VOICE, FRAMES)
  const beside = windOf(2, 1.0, 0.0)
  beside.next()
  t.ok("feed: a voice that is not there takes one step of a bed", same(heard(unheard, STEP), heard(beside, STEP)))

  // Rain on both sides of the ears: two beds, and then one bed's sound twice.
  below(t, "feed: two seeds are wide", togetherness(1, 2), 0.7)
  above(t, "feed: one seed twice is a point in the middle", togetherness(1, 1), 0.99)
}

/** How alike the two ears are, with one rain on the left and one on the right. */
const togetherness = (left: i32, right: i32): f64 => {
  const world = new SoundWorld()
  const a = rainOf(left, 1.0, 0.0)
  const b = rainOf(right, 1.0, 0.0)
  const west = world.playLive(-1.0, 0.0, 0.0, 1.0)
  const east = world.playLive(1.0, 0.0, 0.0, 1.0)
  const out = new Float32Array(1024)
  const one: f32[] = []
  const two: f32[] = []
  for (let mix: i32 = 0; mix < 200; mix++) {
    feed(a, world, west, FRAMES)
    feed(b, world, east, FRAMES)
    world.mix(out, FRAMES)
    let first = true
    for (const x of out) {
      if (first) {
        one.push(x)
      } else {
        two.push(x)
      }
      first = !first
    }
  }
  return alike(one, two)
}

export const main = (): i32 => {
  const t = new Suite("sound_ambience")
  testTenMinutes(t)
  testBattle(t)
  testControls(t)
  testCharacter(t)
  testThunder(t)
  testSeeds(t)
  testBadInput(t)
  testFeed(t)
  return t.done()
}
