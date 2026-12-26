// The 3D mixer (std/sound/mixer.ts, std/sound/ears.ts) in blocks of 128
// samples, under an instruction count: 80 moving sounds, of which 64 are heard,
// a tune on two layers, a live voice, walls and a ducked bus. A change to one
// of the mixer's loops shows here as a count that moves. It prints a checksum
// of the samples.
//
// `sound-mixer time` prints instead what a block costs by the number of voices,
// in nanoseconds a frame, and `sound-mixer race` times the filter of one ear in
// each form it could take: lanes swept over the block (what `ears.ts` ships),
// lanes summed a sample at a time, and a plain loop. A frame lasts 20,833
// nanoseconds, so 208 is one hundredth of the core. docs/BENCHMARKS.md keeps
// the figures, and bench/sound-wasm.mjs takes the same rows as WebAssembly.
import { add, f32x4, loadF32x4, mul, splatF32x4, store, sum } from "nish:simd"

import { EAR_HISTORY, EAR_SPARE, Ear, Ears } from "nish/sound/ears"
import {
  SOUND_EFFECTS,
  SOUND_HEARD,
  SOUND_LIVE,
  SOUND_MUSIC,
  SOUND_NOW,
  SOUND_VOICES,
  SoundWorld,
} from "nish/sound/mixer"
import { Noise } from "nish/sound/parts"

const RATE: i32 = 48000
const FRAMES: i32 = 128
const TAPS: i32 = 24
/** The blocks a row plays before its clock starts, so that every voice sounds and wasm has tiered up. */
const WARM_BLOCKS: i32 = 600
const TIMED_BLOCKS: i32 = 3000
/** A row of the race times the ears of a second of 64 voices, 64 to a pass, and as many again to warm up. */
const RACE_PASSES: i32 = 750
const PASS_EARS: i32 = 64
/** The steps of the circles that the sounds go round, a power of two. */
const STEPS: i32 = 1024

/** A second of noise, that never repeats itself inside the second. */
const noise = (seed: i32): f32[] => {
  const samples = new Array<f32>(RATE)
  const hiss = new Noise(RATE, seed)
  hiss.pink(samples)
  return samples
}

/** A world full of one kind of voice, and the block it is mixed into. */
class Scene {
  private readonly world: SoundWorld
  private readonly voices: i32[]
  private readonly live: i32[]
  private readonly sines: f64[]
  /** How far off each sound stands. */
  private readonly reaches: f64[] = []
  private readonly block: f32[]
  private readonly out: Float32Array

  /**
   * `placed` sounds stand round the listener, 2 to 10 metres off, and any past
   * the 64th further away than those. `notes` and `live` are voices of the
   * other two kinds.
   */
  constructor(placed: i32, notes: i32, live: i32, ears: boolean) {
    this.world = new SoundWorld(4 * RATE)
    this.voices = []
    this.live = []
    this.sines = new Array<f64>(STEPS)
    this.block = new Array<f32>(FRAMES)
    this.out = new Float32Array(FRAMES * 2)
    const { world, sines, block } = this
    for (let i: i32 = 0; i < STEPS && i < toI32(sines.length); i++) {
      sines[i] = Math.sin((toF64(i) * 2.0 * Math.PI) / toF64(STEPS))
    }
    for (let i: i32 = 0; i < SOUND_VOICES; i++) {
      this.reaches.push(i < SOUND_HEARD ? 2.0 + toF64(i % 9) : 30.0 + toF64(i % 40))
    }
    const hiss = new Noise(RATE, 9)
    hiss.white(block)
    world.headphones(ears)
    const first = world.addLoop(noise(1), 0)
    const second = world.addLoop(noise(2), 0)
    for (let i: i32 = 0; i < placed; i++) {
      this.voices.push(
        world.playAt(i % 2 === 0 ? first : second, this.right(i, 0), 0.5, this.back(i, 0), 0.2, SOUND_NOW)
      )
    }
    for (let i: i32 = 0; i < notes; i++) {
      world.playNote(first, i % 2, SOUND_NOW, 0.5 + toF64(i % 12) * 0.1, 0.1, toF64(i % 3) - 1.0)
    }
    for (let i: i32 = 0; i < live; i++) {
      this.live.push(world.playLive(this.right(i, 0), 0.0, this.back(i, 0), 0.2))
    }
  }

  /** Play one block. Every sound takes a step round its circle first, when they are moving. */
  play(turn: i32, moving: boolean): void {
    const { world, voices, live, block, out } = this
    if (moving) {
      let i: i32 = 0
      for (const voice of voices) {
        world.moveTo(voice, this.right(i, turn), 0.5, this.back(i, turn))
        i++
      }
    }
    for (const voice of live) {
      world.pushLive(voice, block, FRAMES)
    }
    world.mix(out, FRAMES)
  }

  /** What only the counted run does: walls that open and close, a layer that fades, a bus that ducks. */
  stir(turn: i32): void {
    const { world, voices } = this
    const third: i32 = turn % voices.length
    world.occlude(voices[third], toF64(turn % 5) * 0.2)
    if (turn % 16 === 0) {
      world.fadeLayer(1, toF64(turn % 32) * 0.05, 400)
      world.duck(SOUND_MUSIC, SOUND_EFFECTS, toF64(turn % 3) * 0.4)
    }
  }

  /** The voices heard in the last block. */
  heard(): i32 {
    return this.world.heard()
  }

  /** A few of the block's samples, added up, so that none of the work is unused. */
  check(): f64 {
    const { out } = this
    let total: f64 = 0.0
    for (let i: i32 = 0; i < toI32(out.length) - 16; i += 17) {
      total += toF64(out[i])
    }
    return total
  }

  private right(i: i32, turn: i32): f64 {
    return this.sines[(i * 97 + turn) & (STEPS - 1)] * this.reaches[i]
  }

  private back(i: i32, turn: i32): f64 {
    return this.sines[(i * 97 + turn + STEPS / 4) & (STEPS - 1)] * this.reaches[i]
  }
}

/** Print what a frame of one scene costs. */
const timeScene = (name: string, placed: i32, notes: i32, live: i32, moving: boolean, ears: boolean): f64 => {
  const scene = new Scene(placed, notes, live, ears)
  let total: f64 = 0.0
  for (let turn: i32 = 0; turn < WARM_BLOCKS; turn++) {
    scene.play(turn, moving)
  }
  const from: f64 = toF64(monotonicNanos())
  for (let turn: i32 = 0; turn < TIMED_BLOCKS; turn++) {
    scene.play(WARM_BLOCKS + turn, moving)
    total += scene.check()
  }
  const nanos: f64 = toF64(monotonicNanos()) - from
  console.log(`${name}, ${scene.heard()} heard: ${nanos / (toF64(TIMED_BLOCKS) * toF64(FRAMES))}`)
  return total
}

const time = (): f64 => {
  let total: f64 = timeScene("silence", 0, 0, 0, false, true)
  for (const voices of [1, 16, 32, SOUND_HEARD, SOUND_VOICES]) {
    total += timeScene(`${voices} still`, voices, 0, 0, false, true)
    total += timeScene(`${voices} moving`, voices, 0, 0, true, true)
  }
  total += timeScene(`${SOUND_HEARD} moving, speakers`, SOUND_HEARD, 0, 0, true, false)
  total += timeScene(`${SOUND_HEARD} notes`, 0, SOUND_HEARD, 0, false, true)
  total += timeScene(`${SOUND_LIVE} live`, 0, 0, SOUND_LIVE, false, true)
  return total
}

// Every form has the length tests that `ears.ts` has, so that none is timed with
// a bounds check inside its loop that another is free of.

/** The filter of one ear as `ears.ts` runs it for a still sound: eight taps swept over the block at a time. */
const swept = (line: f32[], first: i32, h: f32[], out: f32[], frames: i32): void => {
  if (first < -RATE || first > RATE || frames > RATE) {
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

/** The same filter, four samples at a time, each the sum of its 24 products. */
const summed = (line: f32[], first: i32, h: f32[], out: f32[], frames: i32): void => {
  if (first < -RATE || first > RATE || frames > RATE) {
    return
  }
  for (let i: i32 = 0; i < frames && i <= toI32(out.length) - 4; i += 4) {
    const at: i32 = first + i
    let a = splatF32x4(0.0)
    let b = splatF32x4(0.0)
    let c = splatF32x4(0.0)
    let d = splatF32x4(0.0)
    for (let k: i32 = 0; k < TAPS && k <= toI32(h.length) - 4; k += 4) {
      const from: i32 = at + k
      if (from < 0 || from > toI32(line.length) - 7) {
        return
      }
      const taps = loadF32x4(h, k)
      a = add(a, mul(taps, loadF32x4(line, from)))
      b = add(b, mul(taps, loadF32x4(line, from + 1)))
      c = add(c, mul(taps, loadF32x4(line, from + 2)))
      d = add(d, mul(taps, loadF32x4(line, from + 3)))
    }
    store(add(loadF32x4(out, i), f32x4(sum(a), sum(b), sum(c), sum(d))), out, i)
  }
}

/** `swept` a sample at a time, which a compiler may turn back into lanes. */
const sweptPlain = (line: f32[], first: i32, h: f32[], out: f32[], frames: i32): void => {
  if (first < -RATE || first > RATE || frames > RATE) {
    return
  }
  for (let k: i32 = 0; k < TAPS && k <= toI32(h.length) - 8; k += 8) {
    const h0: f32 = h[k]
    const h1: f32 = h[k + 1]
    const h2: f32 = h[k + 2]
    const h3: f32 = h[k + 3]
    const h4: f32 = h[k + 4]
    const h5: f32 = h[k + 5]
    const h6: f32 = h[k + 6]
    const h7: f32 = h[k + 7]
    for (let i: i32 = 0; i < frames && i < toI32(out.length); i++) {
      const at: i32 = first + k + i
      if (at < 0 || at > toI32(line.length) - 8) {
        return
      }
      const early: f32 = h0 * line[at] + h1 * line[at + 1] + (h2 * line[at + 2] + h3 * line[at + 3])
      const late: f32 = h4 * line[at + 4] + h5 * line[at + 5] + (h6 * line[at + 6] + h7 * line[at + 7])
      out[i] += early + late
    }
  }
}

/** The filter as anyone would first write it. */
const plain = (line: f32[], first: i32, h: f32[], out: f32[], frames: i32): void => {
  if (first < -RATE || first > RATE || frames > RATE) {
    return
  }
  for (let i: i32 = 0; i < frames && i < toI32(out.length); i++) {
    let total: f32 = 0.0
    for (let k: i32 = 0; k < TAPS && k < toI32(h.length); k++) {
      const at: i32 = first + i + k
      if (at < 0 || at >= toI32(line.length)) {
        return
      }
      total += h[k] * line[at]
    }
    out[i] += total
  }
}

const formNames = (): string[] => [
  "lanes, swept over the block",
  "lanes, summed a sample at a time",
  "plain, swept over the block",
  "plain, summed a sample at a time",
  "Ear.add, still",
  "Ear.add, moving",
]

type Form = (line: f32[], first: i32, h: f32[], out: f32[], frames: i32) => void

/**
 * One form of the filter, over 64 ears. A form is called through a table, so
 * that it is compiled alone, as the shipped one is, and not into this loop.
 * This is a function of its own, called again and again, because V8 only moves
 * a wasm function to its fast code from one call to the next.
 */
const pass = (forms: Form[], form: i32, line: f32[], taps: f32[], out: f32[], ears: Ears, ear: Ear): f64 => {
  out.fill(0.0)
  for (let k: i32 = 0; k < PASS_EARS; k++) {
    if (form < toI32(forms.length)) {
      forms[form](line, 20, taps, out, FRAMES)
    } else {
      if (form > toI32(forms.length)) {
        ear.aim(ears, 1.0, toF64(k % 32) * 0.01, -1.0)
      }
      ear.add(line, EAR_HISTORY, out, FRAMES)
    }
  }
  return toF64(out[FRAMES - 1])
}

/**
 * Time each form of the filter over the same noise and taps.
 *
 * WebAssembly runs the copies here slower than the same loops inside `ears.ts`,
 * so a copy is compared with a copy only. To try a form for shipping, put it in
 * the place of `hear` and read the `Ear.add` rows.
 */
const race = (): f64 => {
  const line = new Array<f32>(EAR_HISTORY + FRAMES + EAR_SPARE)
  const taps = new Array<f32>(TAPS)
  const out = new Array<f32>(FRAMES)
  const hiss = new Noise(RATE, 3)
  hiss.white(line)
  hiss.white(taps)
  const ears = new Ears()
  const ear = new Ear()
  ear.aim(ears, 1.0, 0.0, -1.0)
  const forms: Form[] = [swept, summed, sweptPlain, plain]
  let total: f64 = 0.0
  let form: i32 = 0
  for (const name of formNames()) {
    let from: f64 = 0.0
    // The first half warms up, and is not counted.
    for (let k: i32 = 0; k < 2 * RACE_PASSES; k++) {
      if (k === RACE_PASSES) {
        from = toF64(monotonicNanos())
      }
      total += pass(forms, form, line, taps, out, ears, ear)
    }
    const nanos: f64 = toF64(monotonicNanos()) - from
    console.log(`${name}: ${nanos / (toF64(RACE_PASSES) * toF64(PASS_EARS) * toF64(FRAMES))}`)
    form += 1
  }
  return total
}

export const main = (): i32 => {
  const n: i32 = 60 // bench:n
  if (process.argv.length > 1) {
    return (process.argv[1] === "race" ? race() : time()) > 1.0e30 ? 1 : 0
  }
  const scene = new Scene(80, 2, 1, true)
  let total: f64 = 0.0
  for (let turn: i32 = 0; turn < n; turn++) {
    scene.stir(turn)
    scene.play(turn, true)
    total += scene.check()
  }
  console.log(`${toI64(total * 1000.0)}`)
  return 0
}
