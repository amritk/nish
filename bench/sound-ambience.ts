// The eight beds of nish/sound/ambience (std/sound/ambience.ts) under an
// instruction count: a second of each of the seven that make their own
// samples, at full strength, and of a battle in a world that mixes it, because
// a battle is planned against the world's clock. A change to what a bed does
// each step shows here as a count that moves. It prints a checksum of the
// samples.
//
// `sound-ambience time` prints instead what each bed costs, in nanoseconds a
// frame, without the mix. The budget is 0.8 % of a core for eight beds,
// generation only: 167 ns a frame at 48,000 frames a second.
import { Battle, Bed, Fire, Machine, Rain, Stream, Thunder, Vent, Wind } from "nish/sound/ambience"
import { SOUND_RATE, SoundWorld } from "nish/sound/mixer"

const n: i32 = 375 // bench:n
const STEP: i32 = 128
// A minute and a half of each.
const TIMED: i32 = 33750

/** Every eighth sample, so that the checksum is a small part of the count. */
const sumOf = <B extends Bed>(bed: B, steps: i32): f64 => {
  let sum: f64 = 0.0
  for (let step: i32 = 0; step < steps; step++) {
    const xs = bed.next()
    for (let i: i32 = 0; i < toI32(xs.length); i += 8) {
      sum += toF64(xs[i])
    }
  }
  return sum
}

/** The seven beds that make their own samples, all at full strength. */
class Place {
  readonly wind: Wind = new Wind(SOUND_RATE, 1)
  readonly rain: Rain = new Rain(SOUND_RATE, 2)
  readonly stream: Stream = new Stream(SOUND_RATE, 3)
  readonly fire: Fire = new Fire(SOUND_RATE, 4)
  readonly thunder: Thunder = new Thunder(SOUND_RATE, 5)
  readonly machine: Machine = new Machine(SOUND_RATE, 6, 100.0)
  readonly vent: Vent = new Vent(SOUND_RATE, 7)

  constructor() {
    this.wind.set(1.0, 0.5)
    this.rain.set(1.0, 0.5)
    this.stream.set(1.0, 0.5)
    this.fire.set(1.0, 1.0)
    this.thunder.set(1.0, 1000.0)
    this.thunder.strike(500.0)
    this.machine.set(1.0, 0.5)
    this.vent.set(1.0, 0.5)
  }
}

/** Keep a battle going for some steps, and answer the nanoseconds of planning it. */
const fight = (steps: i32, out: Float32Array): f64 => {
  const world = new SoundWorld()
  const shot = new Array<f32>(2400)
  for (let i: i32 = 0; i < toI32(shot.length); i++) {
    shot[i] = i % 100 < 50 ? 0.5 : -0.5
  }
  const battle = new Battle(8, [world.add(shot)], 100.0)
  battle.set(1.0, 1.0)
  let nanos: f64 = 0.0
  for (let step: i32 = 0; step < steps; step++) {
    const from = monotonicNanos()
    battle.play(world, 300.0, 0.0, 0.0, 200.0, STEP)
    nanos += toF64(monotonicNanos() - from)
    world.mix(out, STEP)
  }
  return nanos
}

/** Say what a bed costs a frame, and answer it. */
const time = <B extends Bed>(name: string, bed: B): f64 => {
  const from = monotonicNanos()
  const sum = sumOf(bed, TIMED)
  const each = toF64(monotonicNanos() - from) / (toF64(TIMED) * toF64(STEP))
  console.log(`${name}: ${each} ns a frame (${sum})`)
  return each
}

export const main = (): i32 => {
  const { wind, rain, stream, fire, thunder, machine, vent } = new Place()
  const out = new Float32Array(2 * STEP)
  if (process.argv.length > 1) {
    let all = time("Wind", wind) + time("Rain", rain) + time("Stream", stream) + time("Fire", fire)
    all += time("Thunder", thunder) + time("Machine", machine) + time("Vent", vent)
    const planning = fight(TIMED, out) / (toF64(TIMED) * toF64(STEP))
    console.log(`Battle: ${planning} ns a frame, with the clock that times it`)
    all += planning
    console.log(`all eight: ${all} ns a frame, ${all * 0.0048} % of a core`)
    return 0
  }
  let sum = sumOf(wind, n) + sumOf(rain, n) + sumOf(stream, n) + sumOf(fire, n)
  sum += sumOf(thunder, n) + sumOf(machine, n) + sumOf(vent, n)
  fight(n, out)
  for (const x of out) {
    sum += toF64(x)
  }
  console.log(`${toI64(sum * 1000.0)}`)
  return 0
}
