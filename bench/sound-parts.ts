// Every part of nish/sound/parts (std/sound/parts.ts) over blocks of 128
// samples, the size a sound card asks for, under an instruction count. Each
// round hands one block to each part, with a pitch, a corner or a delay that
// moves from round to round, as a game's settings do, and strikes the struck
// parts again every 40 rounds. A change to one part's loop shows here as a
// count that moves. It prints a checksum of the samples.
//
// `sound-parts time` prints instead what each part costs, in nanoseconds a
// sample, over 20,000 blocks of it. Those are the figures docs/BENCHMARKS.md
// keeps, and what the budgets of the sounds built from these parts add up.
import {
  Adsr,
  Blast,
  Decay,
  Delay,
  Filter,
  Fm,
  fade,
  Modes,
  mixInto,
  multiplyInto,
  Noise,
  normalise,
  Pluck,
  resample,
  Sine,
  softClip,
  Wave,
} from "nish/sound/parts"

const RATE: i32 = 48000
const FRAMES: i32 = 128
const TIMED_BLOCKS: i32 = 20000
const PARTS: i32 = 23

/** The names of the parts, in the order `Rack.run` numbers them. */
const partNames = (): string[] => [
  "Sine.fill",
  "Wave.saw",
  "Wave.square",
  "Wave.triangle",
  "Fm.fill",
  "Noise.white",
  "Noise.pink",
  "Noise.brown",
  "Noise.crackle",
  "Adsr.fill",
  "Decay.fill",
  "Blast.fill",
  "Filter.run, held",
  "Filter.run, moving",
  "Modes.fill, 8 modes",
  "Delay.run",
  "Pluck.fill",
  "resample",
  "mixInto",
  "multiplyInto",
  "fade",
  "softClip",
  "normalise",
]

/** One of each part, and the blocks they work on. */
class Rack {
  /** What a source writes and a treatment changes. */
  private readonly out: f32[]
  /** A block of noise that never changes, for the treatments to read. */
  private readonly from: f32[]
  private readonly sine: Sine
  private readonly wave: Wave
  private readonly fm: Fm
  private readonly noise: Noise
  private readonly note: Adsr
  private readonly curve: Decay
  private readonly blast: Blast
  private readonly held: Filter
  private readonly moving: Filter
  private readonly bell: Modes
  private readonly echo: Delay
  private readonly string: Pluck

  constructor() {
    this.out = new Array<f32>(FRAMES)
    this.from = new Array<f32>(FRAMES)
    this.sine = new Sine(RATE)
    this.wave = new Wave(RATE)
    this.fm = new Fm(RATE)
    this.noise = new Noise(RATE, 1)
    this.note = new Adsr(RATE, 0.01, 0.1, 0.5, 0.2)
    this.curve = new Decay(RATE, 0.5)
    this.blast = new Blast(RATE, 0.02, 1.5)
    this.held = new Filter(RATE)
    this.moving = new Filter(RATE)
    this.bell = new Modes(
      RATE,
      [440.0, 1212.0, 2377.0, 3929.0, 5870.0, 8198.0, 10914.0, 14017.0],
      [2.0, 1.5, 1.1, 0.8, 0.6, 0.45, 0.33, 0.25],
      [0.3, 0.2, 0.15, 0.1, 0.08, 0.06, 0.04, 0.02]
    )
    this.echo = new Delay(4800)
    this.string = new Pluck(RATE, 60.0, 1)
    this.held.lowPass(1200.0, 0.7)
    this.noise.white(this.from)
  }

  /** Hit every struck part, and press the note. */
  strike(level: f64): void {
    this.note.press()
    this.curve.strike(level)
    this.blast.strike(level)
    this.bell.strike(level)
    this.string.strike(220.0, level, 2.0, 0.5)
  }

  /** Let the note go, so its release is run too. */
  letGo(): void {
    this.note.letGo()
  }

  /** Run part `which` over one block. `turn` moves its settings. */
  run(which: i32, turn: f64): f64 {
    const { out, from } = this
    switch (which) {
      case 0:
        this.sine.fill(out, 220.0 + turn)
        break
      case 1:
        this.wave.saw(out, 220.0 + turn)
        break
      case 2:
        this.wave.square(out, 220.0 + turn)
        break
      case 3:
        this.wave.triangle(out, 220.0 + turn)
        break
      case 4:
        this.fm.fill(out, 220.0 + turn, 1.5, 2.0)
        break
      case 5:
        this.noise.white(out)
        break
      case 6:
        this.noise.pink(out)
        break
      case 7:
        this.noise.brown(out)
        break
      case 8:
        this.noise.crackle(out, 100.0 + turn)
        break
      case 9:
        this.note.fill(out)
        break
      case 10:
        this.curve.fill(out)
        break
      case 11:
        this.blast.fill(out)
        break
      case 12:
        this.copy()
        this.held.run(out)
        break
      case 13:
        this.copy()
        this.moving.lowPass(800.0 + 10.0 * turn, 0.7)
        this.moving.run(out)
        break
      case 14:
        this.bell.fill(out)
        break
      case 15:
        this.copy()
        this.echo.run(out, 2000.0 + turn, 0.4)
        break
      case 16:
        this.string.fill(out)
        break
      case 17:
        resample(out, from, 0.25, 0.9 + turn * 0.0001)
        break
      case 18:
        out.fill(0.0)
        mixInto(out, from, 0.5, 0.5 + turn * 0.001)
        break
      case 19:
        this.copy()
        multiplyInto(out, from)
        break
      case 20:
        this.copy()
        fade(out, 1.0, turn * 0.01)
        break
      case 21:
        this.copy()
        softClip(out, 1.0 + turn * 0.01)
        break
      default:
        this.copy()
        return normalise(out, 0.5 + turn * 0.001)
    }
    return 0.0
  }

  /** A few of the block's samples, added up, so that none of the work is unused. */
  check(): f64 {
    const { out } = this
    let sum: f64 = 0.0
    for (let i: i32 = 0; i < toI32(out.length) - 16; i += 17) {
      sum += toF64(out[i])
    }
    return sum
  }

  /** Give a treatment the block of noise to change. */
  private copy(): void {
    const { out, from } = this
    for (let i: i32 = 0; i < toI32(out.length) && i < toI32(from.length); i++) {
      out[i] = from[i]
    }
  }
}

/** Print what each part costs, in nanoseconds a sample. */
const time = (rack: Rack): f64 => {
  const names = partNames()
  let sum: f64 = 0.0
  for (let which: i32 = 0; which < PARTS; which++) {
    const from: f64 = toF64(monotonicNanos())
    for (let k: i32 = 0; k < TIMED_BLOCKS; k++) {
      if (k % 256 === 0) {
        rack.strike(0.9)
      } else if (k % 256 === 128) {
        rack.letGo()
      }
      rack.run(which, toF64(k % 100))
      sum += rack.check()
    }
    const nanos: f64 = toF64(monotonicNanos()) - from
    const name = which < toI32(names.length) ? names[which] : ""
    console.log(`${name}: ${nanos / (toF64(TIMED_BLOCKS) * toF64(FRAMES))}`)
  }
  return sum
}

export const main = (): i32 => {
  const n: i32 = 60 // bench:n
  const rack = new Rack()
  if (process.argv.length > 1) {
    return time(rack) > 1.0e30 ? 1 : 0
  }
  let sum: f64 = 0.0
  for (let round: i32 = 0; round < n; round++) {
    if (round % 40 === 0) {
      rack.strike(0.9)
    } else if (round % 40 === 20) {
      rack.letGo()
    }
    for (let which: i32 = 0; which < PARTS; which++) {
      sum += rack.run(which, toF64(round % 100)) + rack.check()
    }
  }
  console.log(`${toI64(sum * 1000.0)}`)
  return 0
}
