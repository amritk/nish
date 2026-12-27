// `nish/sound/parts`, measured: every source has its pitch, slope, level or
// decay taken from its samples by `../sound_measure`, and every treatment its
// gain, so changing a part changes a number here. Blocks are 128 samples, the
// size a sound card asks for, so a part that lost its place between two blocks
// would show it as a click or a wrong pitch.
//
// Compiled with `--deny-panics`, which refuses a call that could stop the
// program: this file calls every export, so it is also the proof that none can.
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
import { Suite } from "nish/testing"
import {
  badSamples,
  bandDb,
  cents,
  clickSize,
  decaySeconds,
  gainDbAt,
  loudnessDb,
  meanOf,
  peakOf,
  pitchOf,
  slopeDb,
  spectrum,
  strayDb,
} from "../sound_measure"

const RATE: i32 = 48000
const FRAMES: i32 = 128
const BLOCKS: i32 = 512
const LONG: i32 = 65536
const CENT: f64 = 1.0
// The resonance that puts a filter's corner at half the power, 3.01 dB down.
const HALF_POWER: f64 = 0.7071067811865476
const TURN: f64 = 6.283185307179586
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

/** The place of sample `i` of block `b` in the whole sound. */
const spot = (b: i32, i: i32): i32 => toI32(toF64(b) * toF64(FRAMES) + toF64(i))

/** Copy `block` into `all` as block number `b`. */
const keep = (all: f32[], b: i32, block: readonly f32[]): void => {
  const start = toI32(toF64(b) * toF64(block.length))
  if (start < 0) {
    return
  }
  for (let i: i32 = 0; i < toI32(block.length); i++) {
    const to = toI32(toF64(start) + toF64(i))
    if (to >= 0 && to < toI32(all.length)) {
      all[to] = block[i]
    }
  }
}

/** `xs[i]`, or -99 past either end, which no sample here is. */
const sample = (xs: readonly f32[], i: i32): f64 => (i >= 0 && i < toI32(xs.length) ? toF64(xs[i]) : -99.0)

/** Set `xs[i]`, unless it is past either end. */
const set = (xs: f32[], i: i32, x: f64): void => {
  if (i >= 0 && i < toI32(xs.length)) {
    xs[i] = toF32(x)
  }
}

/** Whether two sounds are the same, sample for sample. */
const same = (a: readonly f32[], b: readonly f32[]): boolean => {
  if (a.length !== b.length) {
    return false
  }
  for (let i: i32 = 0; i < toI32(a.length) && i < toI32(b.length); i++) {
    if (a[i] !== b[i]) {
      return false
    }
  }
  return true
}

/** `quiet`, with a single 1 at its start. */
const impulse = (n: i32): f32[] => {
  const xs = quiet(n)
  if (xs.length > 0) {
    xs[0] = 1.0
  }
  return xs
}

/** A tone at level 1, worked out with `Math.sin`: what the parts are compared with. */
const tone = (n: i32, hz: f64): f32[] => {
  const xs = quiet(n)
  for (let i: i32 = 0; i < toI32(xs.length); i++) {
    xs[i] = toF32(Math.sin((TURN * hz * toF64(i)) / toF64(RATE)))
  }
  return xs
}

const testSine = (t: Suite): void => {
  const all = quiet(LONG)
  const block = quiet(FRAMES)
  const sine = new Sine(RATE)
  for (let b: i32 = 0; b < BLOCKS; b++) {
    sine.fill(block, 440.0)
    keep(all, b, block)
  }
  let off: f64 = 0.0
  const want = tone(LONG, 440.0)
  for (let i: i32 = 0; i < toI32(all.length) && i < toI32(want.length); i++) {
    off = Math.max(off, Math.abs(toF64(all[i]) - toF64(want[i])))
  }
  t.nearF64("sine: every sample of 65,536 is Math.sin's", off, 0.0, 0.000001)
  t.nearF64("sine: 440 Hz, in cents", cents(pitchOf(spectrum(all, 0), RATE, 20.0, 20000.0), 440.0), 0.0, CENT)

  // A new pitch: the point it turns goes on from where it was.
  for (let b: i32 = 0; b < BLOCKS; b++) {
    sine.fill(block, b === 0 ? 440.0 : 660.0)
    keep(all, b, block)
  }
  t.nearF64("sine: moved to 660 Hz", cents(pitchOf(spectrum(all, 256), RATE, 20.0, 20000.0), 660.0), 0.0, CENT)
  t.ok("sine: the move does not click", clickSize(all, 0, 1024) < 0.0076)
}

const testWave = (t: Suite): void => {
  const saw = quiet(LONG)
  const square = quiet(LONG)
  const triangle = quiet(LONG)
  const block = quiet(FRAMES)
  const a = new Wave(RATE)
  const b = new Wave(RATE)
  const c = new Wave(RATE)
  // 1,234.5 Hz: no whole number of samples, so what folds back is not hidden
  // under a harmonic.
  const hz: f64 = 1234.5
  for (let k: i32 = 0; k < BLOCKS; k++) {
    a.saw(block, hz)
    keep(saw, k, block)
    b.square(block, hz)
    keep(square, k, block)
    c.triangle(block, hz)
    keep(triangle, k, block)
  }
  const sawPower = spectrum(saw, 0)
  const squarePower = spectrum(square, 0)
  const trianglePower = spectrum(triangle, 0)
  t.nearF64("saw: pitch, in cents", cents(pitchOf(sawPower, RATE, 20.0, 20000.0), hz), 0.0, CENT)
  t.nearF64("square: pitch, in cents", cents(pitchOf(squarePower, RATE, 20.0, 20000.0), hz), 0.0, CENT)
  t.nearF64("triangle: pitch, in cents", cents(pitchOf(trianglePower, RATE, 20.0, 20000.0), hz), 0.0, CENT)
  // Fourier: harmonic k of a saw has the amplitude 2 / (pi * k), of a square
  // 4 / (pi * k), and of a triangle 8 / (pi * k)².
  t.nearF64("saw: harmonic 1, dB", bandDb(sawPower, RATE, hz - 50.0, hz + 50.0), -6.933, 0.1)
  t.nearF64("saw: harmonic 2, dB", bandDb(sawPower, RATE, 2.0 * hz - 50.0, 2.0 * hz + 50.0), -12.954, 0.2)
  t.nearF64("square: harmonic 1, dB", bandDb(squarePower, RATE, hz - 50.0, hz + 50.0), -0.912, 0.1)
  t.ok("square: no harmonic 2", bandDb(squarePower, RATE, 2.0 * hz - 50.0, 2.0 * hz + 50.0) < -80.0)
  t.nearF64("square: harmonic 3, dB", bandDb(squarePower, RATE, 3.0 * hz - 50.0, 3.0 * hz + 50.0), -10.455, 0.3)
  t.nearF64("triangle: harmonic 1, dB", bandDb(trianglePower, RATE, hz - 50.0, hz + 50.0), -4.834, 0.1)
  t.nearF64("triangle: harmonic 3, dB", bandDb(trianglePower, RATE, 3.0 * hz - 50.0, 3.0 * hz + 50.0), -23.919, 0.4)
  // Below the first harmonic there is only what folded back. A plain saw has
  // -34 dB there, a plain square -31 and a plain triangle -68.
  t.ok("saw: folds back under -95 dB", bandDb(sawPower, RATE, 60.0, hz - 60.0) < -95.0)
  t.ok("square: folds back under -100 dB", bandDb(squarePower, RATE, 60.0, hz - 60.0) < -100.0)
  t.ok("triangle: folds back under -110 dB", bandDb(trianglePower, RATE, 60.0, hz - 60.0) < -110.0)
  t.nearF64("saw: as much above 0 as below", meanOf(saw, 0, LONG), 0.0, 0.001)
  // Move from 1,234.5 Hz to 300 Hz across one block, then hold.
  const d = new Wave(RATE)
  for (let k: i32 = 0; k < BLOCKS; k++) {
    d.triangle(block, k === 0 ? hz : 300.0)
    keep(triangle, k, block)
  }
  t.nearF64("triangle: moved to 300 Hz", cents(pitchOf(spectrum(triangle, 256), RATE, 20.0, 20000.0), 300.0), 0.0, CENT)
}

const testFm = (t: Suite): void => {
  const all = quiet(LONG)
  const block = quiet(FRAMES)
  const fm = new Fm(RATE)
  for (let b: i32 = 0; b < BLOCKS; b++) {
    fm.fill(block, 1000.0, 0.2, 1.0)
    keep(all, b, block)
  }
  const power = spectrum(all, 0)
  // The tone has the amplitude J0(1) = 0.76520 and each side tone J1(1) =
  // 0.44005 and J2(1) = 0.11490, for the Bessel functions J.
  t.nearF64("fm: pitch, in cents", cents(pitchOf(power, RATE, 20.0, 20000.0), 1000.0), 0.0, CENT)
  t.nearF64("fm: the tone, dB", bandDb(power, RATE, 950.0, 1050.0), -5.335, 0.05)
  t.nearF64("fm: the first side tone, dB", bandDb(power, RATE, 1150.0, 1250.0), -10.14, 0.05)
  t.nearF64("fm: the second side tone, dB", bandDb(power, RATE, 550.0, 650.0), -21.804, 0.05)
}

const testNoise = (t: Suite): void => {
  const white = quiet(LONG * 8)
  const pink = quiet(LONG * 8)
  const brown = quiet(LONG * 8)
  const block = quiet(FRAMES)
  const a = new Noise(RATE, 7)
  const b = new Noise(RATE, 7)
  const c = new Noise(RATE, 7)
  for (let k: i32 = 0; k < BLOCKS * 8; k++) {
    a.white(block)
    keep(white, k, block)
    b.pink(block)
    keep(pink, k, block)
    c.brown(block)
    keep(brown, k, block)
  }
  const whitePower = spectrum(white, 0)
  const pinkPower = spectrum(pink, 0)
  const brownPower = spectrum(brown, 0)
  t.nearF64("white: slope, dB an octave", slopeDb(whitePower, RATE, 100.0, 8000.0), 0.0, 0.25)
  t.nearF64("pink: slope, dB an octave", slopeDb(pinkPower, RATE, 100.0, 8000.0), -3.0103, 0.25)
  t.nearF64("pink: slope of the low half", slopeDb(pinkPower, RATE, 100.0, 1000.0), -3.0103, 0.6)
  t.nearF64("brown: slope, dB an octave", slopeDb(brownPower, RATE, 100.0, 5000.0), -6.0206, 0.25)
  // A slope is of the two octaves at its ends: these are of each one between.
  t.nearF64("white: every octave on that line, dB", strayDb(whitePower, RATE, 100.0, 12800.0, 0.0), 0.0, 0.5)
  t.nearF64("pink: every octave on that line, dB", strayDb(pinkPower, RATE, 100.0, 12800.0, -3.0103), 0.0, 0.75)
  t.nearF64("brown: every octave on that line, dB", strayDb(brownPower, RATE, 100.0, 6400.0, -6.0206), 0.0, 0.5)
  t.nearF64("white: loudness, dB", loudnessDb(white, 0, LONG * 8), -4.771, 0.05)
  t.nearF64("pink: loudness, dB", loudnessDb(pink, 0, LONG * 8), -14.0, 1.0)
  t.nearF64("brown: loudness, dB", loudnessDb(brown, 0, LONG * 8), -14.0, 1.0)
  t.nearF64("white: mean", meanOf(white, 0, LONG * 8), 0.0, 0.003)
  t.ok("noise: held inside -1 to 1", peakOf(white) <= 1.0 && peakOf(pink) <= 1.0 && peakOf(brown) <= 1.0)

  const again = quiet(FRAMES)
  new Noise(RATE, 7).white(again)
  new Noise(RATE, 7).white(block)
  t.ok("noise: a seed gives the same noise", same(again, block))
  new Noise(RATE, 8).white(block)
  t.ok("noise: another seed gives another", !same(again, block))
  new Noise(RATE, 0).white(block)
  t.ok("noise: seed 0 works", peakOf(block) > 0.5)

  const crackle = quiet(LONG * 8)
  new Noise(RATE, 7).crackle(crackle, 50.0)
  let pops: f64 = 0.0
  let size: f64 = 0.0
  let sign: f64 = 0.0
  for (const x of crackle) {
    if (x !== 0.0) {
      pops += 1.0
      size += Math.abs(toF64(x))
      sign += toF64(x)
    }
  }
  // 546 are expected, give or take the 23 that chance allows.
  t.nearF64("crackle: how many in 10.9 seconds at 50 a second", pops, 546.0, 60.0)
  t.nearF64("crackle: mean size", size / pops, 0.5, 0.05)
  t.nearF64("crackle: mean level", sign / pops, 0.0, 0.08)

  // Half an hour of about one click in eleven seconds: those have both signs
  // too, and every size.
  const rare = quiet(4096)
  const few = new Noise(RATE, 7)
  let clicks: f64 = 0.0
  let up: f64 = 0.0
  let height: f64 = 0.0
  for (let k: i32 = 0; k < 20000; k++) {
    few.crackle(rare, 0.09)
    for (const x of rare) {
      if (x !== 0.0) {
        clicks += 1.0
        up += x > 0.0 ? 1.0 : 0.0
        height += Math.abs(toF64(x))
      }
    }
  }
  t.nearF64("crackle: how many in 1,707 seconds at 0.09 a second", clicks, 154.0, 40.0)
  t.nearF64("crackle: half of the rare ones are above 0", up / clicks, 0.5, 0.15)
  t.nearF64("crackle: mean size of the rare ones", height / clicks, 0.5, 0.1)
  new Noise(RATE, 7).crackle(block, NAN)
  t.ok("crackle: a rate that is not a number is silence", peakOf(block) === 0.0)
}

const testEnvelopes = (t: Suite): void => {
  const all = quiet(LONG)
  const block = quiet(FRAMES)
  const note = new Adsr(RATE, 0.01, 0.1, 0.25, 0.2)
  note.fill(block)
  note.letGo()
  t.ok("adsr: 0 until it is pressed", peakOf(block) === 0.0 && !note.active())
  note.press()
  for (let b: i32 = 0; b < 128; b++) {
    note.fill(block)
    keep(all, b, block)
  }
  t.nearF64("adsr: half way up", sample(all, 240), 0.5, 0.005)
  t.nearF64("adsr: at the top", sample(all, 480), 1.0, 0.005)
  // Half of the decay leaves a square root of a thousandth of the way.
  t.nearF64("adsr: half way down", sample(all, 480 + 2400), 0.25 + 0.75 * 0.0316228, 0.0005)
  t.nearF64("adsr: held", sample(all, 16000), 0.25, 0.0001)
  t.ok("adsr: sounding while held", note.active())
  note.letGo()
  for (let b: i32 = 0; b < 128; b++) {
    note.fill(block)
    keep(all, b, block)
  }
  // From 1 it takes 9,600 samples; from a quarter, ln(251) / ln(1001) of that.
  t.ok("adsr: not finished just before its time", sample(all, 7660) > 0.0)
  t.ok("adsr: finished just after", sample(all, 7690) === 0.0 && !note.active())
  t.ok("adsr: no step anywhere in the release", clickSize(all, 0, 16384) < 0.0005)
  const odd = new Adsr(-1, NAN, -5.0, INFINITE, NAN)
  odd.press()
  odd.fill(block)
  t.ok("adsr: times that are not numbers give a curve", badSamples(block) === 0 && peakOf(block) === 1.0)

  const curve = new Decay(RATE, 0.5)
  curve.strike(0.8)
  for (let b: i32 = 0; b < BLOCKS; b++) {
    curve.fill(block)
    keep(all, b, block)
  }
  t.nearF64("decay: starts at its level", sample(all, 0), 0.8, 0.000001)
  t.nearF64("decay: seconds to fall 60 dB", decaySeconds(all, RATE, 0, 12000, 1000), 0.5, 0.01)
  curve.strike(NAN)
  curve.fill(block)
  t.ok("decay: a level that is not a number is silence", peakOf(block) === 0.0)

  const blast = new Blast(RATE, 0.1, 1.5)
  blast.strike(1.0)
  for (let b: i32 = 0; b < BLOCKS; b++) {
    blast.fill(block)
    keep(all, b, block)
  }
  t.nearF64("blast: starts at its level", sample(all, 0), 1.0, 0.000001)
  t.nearF64("blast: half way through the push", sample(all, 2400), 0.5 * Math.exp(-0.75), 0.00001)
  t.ok("blast: crosses 0 at the end of the push", sample(all, 4798) > 0.0 && sample(all, 4802) < 0.0)
  // The pull is deepest at t = 1 + 1 / b, where it is -exp(-b - 1) / b.
  t.nearF64("blast: the depth of the pull", sample(all, 8000), -Math.exp(-2.5) / 1.5, 0.00001)
  t.nearF64("blast: still in the end", sample(all, 65535), 0.0, 0.000001)
}

/** What `filter` does to a single 1. */
const answer = (filter: Filter): f32[] => {
  const xs = impulse(16384)
  filter.reset()
  filter.run(xs)
  return xs
}

const testFilter = (t: Suite): void => {
  const f = new Filter(RATE)
  t.nearF64("filter: passes everything until set", gainDbAt(answer(f), RATE, 1000.0), 0.0, 0.0001)
  f.lowPass(1000.0, HALF_POWER)
  let xs = answer(f)
  t.nearF64("low pass: at the corner, dB", gainDbAt(xs, RATE, 1000.0), -3.0103, 0.05)
  t.nearF64("low pass: below", gainDbAt(xs, RATE, 50.0), 0.0, 0.05)
  t.nearF64("low pass: an octave above", gainDbAt(xs, RATE, 2000.0), -12.4, 0.5)
  f.lowPass(1000.0, 4.0)
  t.nearF64("low pass: q is the gain at the corner", gainDbAt(answer(f), RATE, 1000.0), 12.0412, 0.05)
  f.highPass(1000.0, HALF_POWER)
  xs = answer(f)
  t.nearF64("high pass: at the corner, dB", gainDbAt(xs, RATE, 1000.0), -3.0103, 0.05)
  t.nearF64("high pass: above", gainDbAt(xs, RATE, 20000.0), 0.0, 0.05)
  t.nearF64("high pass: an octave below", gainDbAt(xs, RATE, 500.0), -12.3, 0.5)
  f.bandPass(1000.0, 2.0)
  xs = answer(f)
  t.nearF64("band pass: in the middle, dB", gainDbAt(xs, RATE, 1000.0), 0.0, 0.05)
  t.nearF64("band pass: at the lower edge", gainDbAt(xs, RATE, 780.8), -3.0103, 0.1)
  t.nearF64("band pass: at the upper edge", gainDbAt(xs, RATE, 1280.8), -3.0103, 0.1)
  f.peak(1000.0, 1.0, 6.0)
  xs = answer(f)
  t.nearF64("peak: in the middle, dB", gainDbAt(xs, RATE, 1000.0), 6.0, 0.05)
  t.nearF64("peak: far below", gainDbAt(xs, RATE, 20.0), 0.0, 0.05)
  t.nearF64("peak: far above", gainDbAt(xs, RATE, 23000.0), 0.0, 0.05)
  f.lowShelf(500.0, -9.0)
  xs = answer(f)
  t.nearF64("low shelf: below, dB", gainDbAt(xs, RATE, 20.0), -9.0, 0.05)
  t.nearF64("low shelf: half way", gainDbAt(xs, RATE, 500.0), -4.5, 0.05)
  t.nearF64("low shelf: above", gainDbAt(xs, RATE, 20000.0), 0.0, 0.05)
  f.highShelf(4000.0, 6.0)
  xs = answer(f)
  t.nearF64("high shelf: above, dB", gainDbAt(xs, RATE, 23000.0), 6.0, 0.05)
  t.nearF64("high shelf: half way", gainDbAt(xs, RATE, 4000.0), 3.0, 0.05)
  t.nearF64("high shelf: below", gainDbAt(xs, RATE, 50.0), 0.0, 0.05)

  // A setting that jumps from 100 Hz to 5,000 Hz under a 200 Hz tone.
  const all = tone(4096, 200.0)
  const block = quiet(FRAMES)
  const moving = new Filter(RATE)
  moving.lowPass(100.0, HALF_POWER)
  for (let b: i32 = 0; b < 32; b++) {
    if (b === 16) {
      moving.lowPass(5000.0, HALF_POWER)
    }
    for (let i: i32 = 0; i < toI32(block.length); i++) {
      block[i] = toF32(sample(all, spot(b, i)))
    }
    moving.run(block)
    keep(all, b, block)
  }
  t.ok("filter: a setting that jumps does not click", clickSize(all, 1024, 4096) < 0.012)

  // One bad sample is read as silence, and what comes after it is unharmed.
  const bad = quiet(64)
  if (bad.length > 8) {
    bad[2] = toF32(NAN)
    bad[4] = toF32(INFINITE)
    bad[6] = 2000000.0
  }
  f.reset()
  f.run(bad)
  t.ok("filter: bad samples are silence", peakOf(bad) === 0.0)

  // The same on the way to a new setting, which has a loop of its own.
  const still = quiet(64)
  f.lowPass(1000.0, 1.0)
  f.run(still)
  f.lowPass(4000.0, 1.0)
  if (bad.length > 8) {
    bad[2] = toF32(NAN)
    bad[4] = toF32(INFINITE)
    bad[6] = 2000000.0
  }
  f.run(bad)
  t.ok("filter: and while a setting moves", peakOf(bad) === 0.0)
}

const testModes = (t: Suite): void => {
  const all = quiet(LONG)
  const block = quiet(FRAMES)
  // Five modes, so one is in a second group of four. One is above the top
  // pitch and one is not a pitch, and both are silent.
  const bell = new Modes(
    RATE,
    [523.25, 1244.5, 2093.0, 30000.0, 3322.4, -1.0],
    [1.5, 0.8, 0.5, 1.0, 0.4, 1.0],
    [0.5, 0.25, 0.125, 1.0, 0.0625, 1.0]
  )
  bell.fill(block)
  t.ok("modes: silent until struck", peakOf(block) === 0.0)
  bell.strike(1.0)
  for (let b: i32 = 0; b < BLOCKS; b++) {
    bell.fill(block)
    keep(all, b, block)
  }
  // Each mode rises as a sine does: a sum of level * sin(2 * pi * hz / rate).
  t.nearF64("modes: a hit starts from 0", sample(all, 0), 0.0, 0.0)
  t.nearF64("modes: and rises, each mode by its pitch", sample(all, 1), 0.13489, 0.00001)
  const power = spectrum(all, 0)
  t.nearF64("modes: first pitch, in cents", cents(pitchOf(power, RATE, 450.0, 600.0), 523.25), 0.0, CENT)
  t.nearF64("modes: second pitch", cents(pitchOf(power, RATE, 1150.0, 1350.0), 1244.5), 0.0, CENT)
  t.nearF64("modes: third pitch", cents(pitchOf(power, RATE, 2000.0, 2200.0), 2093.0), 0.0, CENT)
  t.nearF64("modes: fifth pitch, in the second group", cents(pitchOf(power, RATE, 3200.0, 3450.0), 3322.4), 0.0, CENT)

  // One mode by itself, for its decay and its level.
  const bar = new Modes(RATE, [1000.0], [0.6], [0.5])
  bar.strike(0.5)
  for (let b: i32 = 0; b < BLOCKS; b++) {
    bar.fill(block)
    keep(all, b, block)
  }
  t.nearF64("modes: seconds to fall 60 dB", decaySeconds(all, RATE, 480, 14880, 4800), 0.6, 0.012)
  t.nearF64("modes: level of the first swing", peakOf(all), 0.25, 0.002)
  bar.fill(block)
  t.ok("modes: silent, not merely quiet, in the end", peakOf(block) < 0.000001)

  const odd = new Modes(0, [NAN, 440.0, 440.0], [1.0, NAN, 1.0], [1.0, 1.0, NAN])
  odd.strike(INFINITE)
  odd.fill(block)
  t.ok("modes: lists with bad numbers give samples", badSamples(block) === 0)
  const none = new Modes(RATE, [], [], [])
  none.strike(1.0)
  none.fill(block)
  t.ok("modes: none is silence", peakOf(block) === 0.0)
}

const testDelay = (t: Suite): void => {
  const line = new Delay(1000)
  const all = quiet(4096)
  const block = quiet(FRAMES)
  // A 1 goes in, and comes out 700 samples later and, at half the level, 700
  // after that.
  for (let b: i32 = 0; b < 32; b++) {
    block.fill(0.0)
    if (b === 0 && block.length > 0) {
      block[0] = 1.0
    }
    line.run(block, 700.0, 0.5)
    keep(all, b, block)
  }
  t.nearF64("delay: nothing before its time", loudnessDb(all, 0, 700), -400.0, 0.0)
  t.nearF64("delay: the echo", sample(all, 700), 1.0, 0.000001)
  t.nearF64("delay: the next one", sample(all, 1400), 0.5, 0.000001)
  t.nearF64("delay: the one after", sample(all, 2100), 0.25, 0.000001)

  // A tone delayed by a part of a sample is the tone, that much later.
  const wet = tone(4096, 1000.0)
  const late = new Delay(64)
  late.run(wet, 10.3, 0.0)
  let off: f64 = 0.0
  for (let i: i32 = 100; i < 4096; i++) {
    const want = Math.sin((TURN * 1000.0 * (toF64(i) - 10.3)) / toF64(RATE))
    off = Math.max(off, Math.abs(sample(wet, i) - want))
  }
  t.nearF64("delay: 10.3 samples", off, 0.0, 0.0001)

  // The longest and the shortest, and a move between them.
  const edge = new Delay(50)
  const ones = impulse(200)
  edge.run(ones, 1000.0, 0.0)
  t.nearF64("delay: held to the longest", sample(ones, 50), 1.0, 0.000001)
  edge.reset()
  const shortest = impulse(200)
  edge.run(shortest, NAN, 0.0)
  t.nearF64("delay: held to 2 at least", sample(shortest, 2), 1.0, 0.000001)
  const slide = tone(4096, 200.0)
  const down = new Delay(50)
  const first = quiet(FRAMES)
  for (let b: i32 = 0; b < 32; b++) {
    for (let i: i32 = 0; i < toI32(first.length); i++) {
      first[i] = toF32(sample(slide, spot(b, i)))
    }
    down.run(first, b < 8 ? 44.7 : 2.0, 0.0)
    keep(slide, b, first)
  }
  t.ok("delay: a length that jumps does not click", clickSize(slide, 256, 4096) < 0.01)
  const bad = quiet(64)
  if (bad.length > 2) {
    bad[1] = toF32(NAN)
  }
  edge.reset()
  edge.run(bad, 5.0, INFINITE)
  t.ok("delay: a bad sample is silence", peakOf(bad) === 0.0)
  // The worst a caller can do: a delay moved every sample so that the read
  // always lands between two equal samples of + + - -, where the cubic gives
  // 1.25 times what went in. Left alone the loop would grow past what an f32
  // holds, and never recover.
  const loop = new Delay(50)
  const one = quiet(1)
  let whole = true
  for (let i: i32 = 0; i < 6000; i++) {
    one.fill(i < 8 ? (i % 4 < 2 ? 1.0 : -1.0) : 0.0)
    loop.run(one, i % 2 === 0 ? 3.5 : 4.5, 1.0)
    whole = whole && badSamples(one) === 0
  }
  t.ok("delay: a loop driven to grow stays a sound", whole)
}

const testPluck = (t: Suite): void => {
  const all = quiet(LONG)
  const block = quiet(FRAMES)
  const string = new Pluck(RATE, 80.0, 3)
  string.fill(block)
  t.ok("pluck: silent until struck", peakOf(block) === 0.0)
  const pitches: f64[] = [82.41, 220.0, 440.0, 1318.5]
  for (const hz of pitches) {
    string.strike(hz, 0.5, 4.0, 0.5)
    for (let b: i32 = 0; b < BLOCKS; b++) {
      string.fill(block)
      keep(all, b, block)
    }
    const found = pitchOf(spectrum(all, 0), RATE, hz * 0.8, hz * 1.2)
    t.nearF64(`pluck: ${hz} Hz, in cents`, cents(found, hz), 0.0, CENT)
  }
  // The decay is of the pitch itself: everything above it falls sooner.
  string.strike(440.0, 0.5, 1.0, 0.5)
  for (let b: i32 = 0; b < BLOCKS; b++) {
    string.fill(block)
    keep(all, b, block)
  }
  const only = new Filter(RATE)
  only.bandPass(440.0, 20.0)
  only.run(all)
  t.nearF64("pluck: the pitch falls by 60 dB in 1 s", decaySeconds(all, RATE, 9600, 33600, 4800), 1.0, 0.02)
}

/** The functions that take four samples at a time, on `n` of them. */
const testLengths = (t: Suite, n: i32): void => {
  const a = quiet(n)
  const b = quiet(n)
  a.fill(0.5)
  b.fill(0.25)
  mixInto(a, b, 0.0, toF64(n))
  let right = true
  for (let i: i32 = 0; i < n; i++) {
    right = right && sample(a, i) === 0.5 + 0.25 * toF64(i)
  }
  t.ok(`mixInto: ${n} samples on a line`, right)
  a.fill(0.5)
  fade(a, 0.0, toF64(n))
  right = true
  for (let i: i32 = 0; i < n; i++) {
    right = right && sample(a, i) === 0.5 * toF64(i)
  }
  t.ok(`fade: ${n} samples on a line`, right)
  a.fill(0.5)
  multiplyInto(a, b)
  right = true
  for (let i: i32 = 0; i < n; i++) {
    right = right && sample(a, i) === 0.125
  }
  t.ok(`multiplyInto: ${n} samples`, right)
  // 1 * (27 + 1) / (27 + 9), at a drive of 2.
  a.fill(0.5)
  softClip(a, 2.0)
  right = true
  for (let i: i32 = 0; i < n; i++) {
    right = right && Math.abs(sample(a, i) - 28.0 / 36.0) < 0.000001
  }
  t.ok(`softClip: ${n} samples`, right)
  a.fill(0.1)
  set(a, toI32(toF64(n) - 1.0), -0.5)
  const gain = normalise(a, 0.9)
  t.ok(`normalise: ${n} samples`, Math.abs(gain - 1.8) < 0.000001 && Math.abs(peakOf(a) - 0.9) < 0.000001)
}

const testHelpers = (t: Suite): void => {
  const from = tone(8192, 500.0)
  const out = quiet(FRAMES)
  const all = quiet(5120)
  let at: f64 = 0.0
  for (let b: i32 = 0; b < 40; b++) {
    at = resample(out, from, at, 1.5)
    keep(all, b, out)
  }
  let off: f64 = 0.0
  const want = tone(5120, 750.0)
  for (let i: i32 = 0; i < 5000; i++) {
    off = Math.max(off, Math.abs(sample(all, i) - sample(want, i)))
  }
  t.nearF64("resample: 500 Hz at 1.5 is 750 Hz", off, 0.0, 0.0005)
  t.nearF64("resample: where the next block starts", at, 7680.0, 0.0)
  resample(out, from, 8191.0, 1.0)
  t.ok("resample: silence after the end", sample(out, 1) === 0.0 && sample(out, 127) === 0.0)
  resample(out, from, 130.0, -1.0)
  t.nearF64("resample: backwards", sample(out, 30), sample(from, 100), 0.0)
  resample(out, from, NAN, 1.0)
  t.ok("resample: a place that is not a number is silence", peakOf(out) === 0.0)

  // Lengths that leave one, two and three after the last group of four.
  for (let n: i32 = 4; n < 8; n++) {
    testLengths(t, n)
  }
  const short = quiet(6)
  short.fill(1.0)
  const long = quiet(9)
  long.fill(1.0)
  mixInto(long, short, 1.0, 1.0)
  t.ok("mixInto: the shorter one sets the length", sample(long, 5) === 2.0 && sample(long, 6) === 1.0)
  short.fill(3.0)
  multiplyInto(long, short)
  t.ok("multiplyInto: the shorter one sets the length", sample(long, 5) === 6.0 && sample(long, 6) === 1.0)

  const hot = tone(512, 440.0)
  softClip(hot, 1000.0)
  t.ok("softClip: never past 1", peakOf(hot) <= 1.0 && peakOf(hot) > 0.999)
  const still = quiet(10)
  t.ok("normalise: a silent sound is left alone", normalise(still, 0.9) === 1.0 && peakOf(still) === 0.0)

  // Bad samples in the part taken four at a time and in the part that is not.
  const bad = quiet(6)
  const spoil = (): void => {
    bad.fill(0.25)
    set(bad, 1, NAN)
    set(bad, 5, INFINITE)
  }
  const good = quiet(6)
  good.fill(0.5)
  spoil()
  mixInto(good, bad, 1.0, 1.0)
  t.ok("mixInto: a bad sample is silence", badSamples(good) === 0 && sample(good, 1) === 0.5 && sample(good, 5) === 0.5)
  multiplyInto(good, bad)
  t.ok(
    "multiplyInto: a bad sample is silence",
    badSamples(good) === 0 && sample(good, 1) === 0.0 && sample(good, 5) === 0.0
  )
  fade(bad, 1.0, 1.0)
  t.ok("fade: a bad sample is silence", badSamples(bad) === 0 && sample(bad, 1) === 0.0 && sample(bad, 5) === 0.0)
  spoil()
  softClip(bad, 1.0)
  t.ok("softClip: a bad sample is silence", badSamples(bad) === 0 && sample(bad, 1) === 0.0 && sample(bad, 5) === 0.0)
  spoil()
  t.nearF64("normalise: a bad sample is not the loudest", normalise(bad, 1.0), 4.0, 0.000001)
  t.ok("normalise: a bad sample is silence", badSamples(bad) === 0 && sample(bad, 5) === 0.0)
  spoil()
  resample(still, bad, 0.0, 1.0)
  t.ok("resample: a bad sample is silence", badSamples(still) === 0 && sample(still, 3) === 0.25)
}

/** How many times `xs` rises through 0: the turns it makes. */
const rises = (xs: readonly f32[]): f64 => {
  let n: f64 = 0.0
  for (let i: i32 = 0; i < toI32(xs.length) - 1; i++) {
    n += sample(xs, i) < 0.0 && sample(xs, i + 1) >= 0.0 ? 1.0 : 0.0
  }
  return n
}

/**
 * A tenth of a second at 100 Hz, one moving to 1,000 Hz, and one held there.
 * The moving one makes the 55 turns of the pitch half way, which it would not
 * if it arrived early or late, and the held one 100, which it would not if the
 * part had forgotten where the move ended.
 */
const testGlide = (t: Suite, name: string, fill: (out: f32[], hz: f64) => void): void => {
  const block = quiet(4800)
  fill(block, 100.0)
  t.nearF64(`${name}: turns at 100 Hz`, rises(block), 10.0, 1.0)
  fill(block, 1000.0)
  t.nearF64(`${name}: turns on the way to 1,000 Hz`, rises(block), 55.0, 1.0)
  fill(block, 1000.0)
  t.nearF64(`${name}: turns at 1,000 Hz`, rises(block), 100.0, 1.0)
}

const testGlides = (t: Suite): void => {
  const sine = new Sine(RATE)
  testGlide(t, "sine", (out: f32[], hz: f64): void => sine.fill(out, hz))
  const a = new Wave(RATE)
  testGlide(t, "saw", (out: f32[], hz: f64): void => a.saw(out, hz))
  const b = new Wave(RATE)
  testGlide(t, "square", (out: f32[], hz: f64): void => b.square(out, hz))
  const c = new Wave(RATE)
  testGlide(t, "triangle", (out: f32[], hz: f64): void => c.triangle(out, hz))

  // FM has three settings that move at once, so it is compared with the sum
  // worked out here, sample by sample.
  const fm = new Fm(RATE)
  const block = quiet(960)
  const hz: f64[] = [500.0, 500.0, 900.0, 900.0]
  const ratio: f64[] = [0.5, 0.5, 2.0, 2.0]
  const index: f64[] = [1.0, 1.0, 4.0, 4.0]
  let phase: f64 = 0.0
  let mod: f64 = 0.0
  let off: f64 = 0.0
  for (let k: i32 = 1; k < 4 && k < toI32(hz.length) && k < toI32(ratio.length) && k < toI32(index.length); k++) {
    fm.fill(block, hz[k], ratio[k], index[k])
    for (let i: i32 = 0; i < 960; i++) {
      const part = toF64(i) / 960.0
      const depth = index[k - 1] + (index[k] - index[k - 1]) * part
      off = Math.max(off, Math.abs(sample(block, i) - Math.sin(phase + depth * Math.sin(mod))))
      const from = hz[k - 1] * ratio[k - 1]
      phase += (TURN * (hz[k - 1] + (hz[k] - hz[k - 1]) * part)) / toF64(RATE)
      mod += (TURN * (from + (hz[k] * ratio[k] - from) * part)) / toF64(RATE)
    }
  }
  t.nearF64("fm: every sample while all three settings move", off, 0.0, 0.000001)
}

/** The shape `shape` at the point `p` of its turn, before a jump or a corner is rounded. */
const plain = (shape: i32, p: f64): f64 => {
  if (shape === 0) {
    return Math.sin(TURN * p)
  }
  if (shape === 1) {
    return 2.0 * p - 1.0
  }
  if (shape === 2) {
    return p < 0.5 ? 1.0 : -1.0
  }
  if (p < 0.25) {
    return 4.0 * p
  }
  return p < 0.75 ? 2.0 - 4.0 * p : 4.0 * p - 4.0
}

/**
 * A pitch that changes at each block, against the turn added up here: a part
 * that starts its turn again, or slips, at a change is far from it. Samples
 * beside a jump or a corner are left out, because those are rounded.
 */
const testTurn = (t: Suite, name: string, shape: i32, fill: (out: f32[], hz: f64) => void): void => {
  const block = quiet(FRAMES)
  const pitches: f64[] = [440.0, 660.0, 300.0, 1234.5, 1234.5, 90.0]
  let step = 440.0 / toF64(RATE)
  let phase: f64 = 0.0
  let off: f64 = 0.0
  let seen: f64 = 0.0
  for (const hz of pitches) {
    fill(block, hz)
    const to = hz / toF64(RATE)
    const change = (to - step) / toF64(FRAMES)
    for (const x of block) {
      const quarter = phase * 4.0 - Math.floor(phase * 4.0)
      if (quarter > 4.0 * step && quarter < 1.0 - 4.0 * step) {
        off = Math.max(off, Math.abs(toF64(x) - plain(shape, phase)))
        seen += 1.0
      }
      phase += step
      phase -= Math.floor(phase)
      step += change
    }
    step = to
  }
  t.ok(`${name}: its turn goes on through each change of pitch`, seen > 500.0 && off < 0.000001)
}

const testTurns = (t: Suite): void => {
  const sine = new Sine(RATE)
  testTurn(t, "sine", 0, (out: f32[], hz: f64): void => sine.fill(out, hz))
  const a = new Wave(RATE)
  testTurn(t, "saw", 1, (out: f32[], hz: f64): void => a.saw(out, hz))
  const b = new Wave(RATE)
  testTurn(t, "square", 2, (out: f32[], hz: f64): void => b.square(out, hz))
  const c = new Wave(RATE)
  testTurn(t, "triangle", 3, (out: f32[], hz: f64): void => c.triangle(out, hz))
}

/** One long block and the same samples eight at a time. */
const testSplit = (t: Suite, name: string, long: (out: f32[]) => void, short: (out: f32[]) => void): void => {
  const whole = quiet(1024)
  const all = quiet(1024)
  const block = quiet(8)
  long(whole)
  for (let b: i32 = 0; b < 128; b++) {
    short(block)
    keep(all, b, block)
  }
  t.ok(`${name}: the size of a block changes nothing`, peakOf(all) > 0.0 && same(all, whole))
}

const testSplits = (t: Suite): void => {
  const a = new Noise(RATE, 5)
  const b = new Noise(RATE, 5)
  testSplit(
    t,
    "white",
    (out: f32[]): void => a.white(out),
    (out: f32[]): void => b.white(out)
  )
  testSplit(
    t,
    "pink",
    (out: f32[]): void => a.pink(out),
    (out: f32[]): void => b.pink(out)
  )
  testSplit(
    t,
    "brown",
    (out: f32[]): void => a.brown(out),
    (out: f32[]): void => b.brown(out)
  )
  testSplit(
    t,
    "crackle",
    (out: f32[]): void => a.crackle(out, 4000.0),
    (out: f32[]): void => b.crackle(out, 4000.0)
  )
  const c = new Pluck(RATE, 100.0, 5)
  const d = new Pluck(RATE, 100.0, 5)
  c.strike(440.0, 0.5, 1.0, 0.5)
  d.strike(440.0, 0.5, 1.0, 0.5)
  testSplit(
    t,
    "pluck",
    (out: f32[]): void => c.fill(out),
    (out: f32[]): void => d.fill(out)
  )
}

/** The first samples of a sine, at a rate. */
const sineAt = (rate: i32, hz: f64): f32[] => {
  const out = quiet(64)
  new Sine(rate).fill(out, hz)
  return out
}

const fmAt = (ratio: f64, index: f64): f32[] => {
  const out = quiet(512)
  new Fm(RATE).fill(out, 440.0, ratio, index)
  return out
}

const sustainAt = (level: f64): f32[] => {
  const out = quiet(512)
  const note = new Adsr(RATE, 0.001, 0.001, level, 0.1)
  note.press()
  note.fill(out)
  return out
}

const decayAt = (seconds: f64, level: f64): f32[] => {
  const out = quiet(4096)
  const curve = new Decay(1000, seconds)
  curve.strike(level)
  curve.fill(out)
  return out
}

const blastAt = (sharpness: f64): f32[] => {
  const out = quiet(512)
  const blast = new Blast(RATE, 0.005, sharpness)
  blast.strike(1.0)
  blast.fill(out)
  return out
}

const lowPassAt = (hz: f64, q: f64): f32[] => {
  const filter = new Filter(RATE)
  filter.lowPass(hz, q)
  return answer(filter)
}

const peakAt = (db: f64): f32[] => {
  const filter = new Filter(RATE)
  filter.peak(1000.0, 1.0, db)
  return answer(filter)
}

const shelfAt = (db: f64): f32[] => {
  const filter = new Filter(RATE)
  filter.lowShelf(1000.0, db)
  return answer(filter)
}

const echoAt = (feedback: f64): f32[] => {
  const out = impulse(512)
  new Delay(50).run(out, 20.0, feedback)
  return out
}

const pluckAt = (lowest: f64, hz: f64, damping: f64): f32[] => {
  const out = quiet(16384)
  const string = new Pluck(RATE, lowest, 9)
  string.strike(hz, 0.5, 1.0, damping)
  string.fill(out)
  return out
}

/** A setting past its limit gives what the limit itself does. */
const testLimits = (t: Suite): void => {
  t.nearF64("rate: 1,000 is one", sample(sineAt(1000, 100.0), 1), Math.sin(TURN * 0.1), 0.0000001)
  t.nearF64("rate: 1,000,000 is one", sample(sineAt(1000000, 100000.0), 1), Math.sin(TURN * 0.1), 0.0000001)
  const usual = sineAt(RATE, 440.0)
  t.ok("rate: outside those is 48,000", same(sineAt(999, 440.0), usual) && same(sineAt(1000001, 440.0), usual))
  t.ok("pitch: held to 0.45 of the rate", same(sineAt(RATE, 30000.0), sineAt(RATE, 21600.0)))
  t.ok("fm: index held to 0 to 50", same(fmAt(1.0, 60.0), fmAt(1.0, 50.0)) && same(fmAt(1.0, -1.0), fmAt(1.0, 0.0)))
  t.ok("fm: index is 0 when not a number", same(fmAt(1.0, NAN), fmAt(1.0, 0.0)))
  t.ok("fm: ratio is 0 when not a number", same(fmAt(NAN, 1.0), fmAt(0.0, 1.0)))
  t.ok("adsr: sustain held to 0 to 1", same(sustainAt(3.0), sustainAt(1.0)) && same(sustainAt(-3.0), sustainAt(0.0)))
  t.ok("adsr: sustain is 0 when not a number", same(sustainAt(NAN), sustainAt(0.0)))
  t.ok("decay: held to an hour", same(decayAt(7200.0, 1.0), decayAt(3600.0, 1.0)))
  t.nearF64("decay: level held to 1,000", sample(decayAt(1.0, 5000.0), 0), 1000.0, 0.0)
  t.ok("blast: sharpness held to 0.5 to 20", same(blastAt(0.1), blastAt(0.5)) && same(blastAt(99.0), blastAt(20.0)))
  t.ok("blast: sharpness is 1 when not a number", same(blastAt(NAN), blastAt(1.0)))
  t.ok("filter: hz held to 1 at least", same(lowPassAt(-5.0, 1.0), lowPassAt(1.0, 1.0)))
  t.ok("filter: hz held to 0.45 of the rate", same(lowPassAt(40000.0, 1.0), lowPassAt(21600.0, 1.0)))
  t.ok(
    "filter: q held to 0.05 to 100",
    same(lowPassAt(500.0, 0.0), lowPassAt(500.0, 0.05)) && same(lowPassAt(500.0, 900.0), lowPassAt(500.0, 100.0))
  )
  t.ok("filter: q is 0.7071 when not a number", same(lowPassAt(500.0, NAN), lowPassAt(500.0, HALF_POWER)))
  t.ok("peak: db held to 60 each way", same(peakAt(99.0), peakAt(60.0)) && same(peakAt(-99.0), peakAt(-60.0)))
  t.ok("peak: db is 0 when not a number", same(peakAt(NAN), peakAt(0.0)))
  t.ok("shelf: db held to 60 each way", same(shelfAt(99.0), shelfAt(60.0)) && same(shelfAt(-99.0), shelfAt(-60.0)))
  t.ok("shelf: db is 0 when not a number", same(shelfAt(NAN), shelfAt(0.0)))
  t.ok(
    "delay: feedback held to 0.999 each way",
    same(echoAt(2.0), echoAt(0.999)) && same(echoAt(-2.0), echoAt(-0.999)) && peakOf(echoAt(-2.0)) === 1.0
  )
  t.ok("delay: feedback is 0 when not a number", same(echoAt(NAN), echoAt(0.0)))
  t.ok("pluck: hz held to the lowest", same(pluckAt(80.0, 5.0, 0.5), pluckAt(80.0, 80.0, 0.5)))
  t.ok("pluck: hz held to a tenth of the rate", same(pluckAt(80.0, 9000.0, 0.5), pluckAt(80.0, 4800.0, 0.5)))
  t.ok("pluck: the lowest held to 10 at least", same(pluckAt(1.0, 5.0, 0.5), pluckAt(10.0, 10.0, 0.5)))
  t.ok("pluck: the lowest is 10 when not a number", same(pluckAt(NAN, 5.0, 0.5), pluckAt(10.0, 10.0, 0.5)))
  t.ok("pluck: and to a tenth of the rate at most", same(pluckAt(9000.0, 5.0, 0.5), pluckAt(80.0, 4800.0, 0.5)))
  t.ok(
    "pluck: damping held to 0 to 1",
    same(pluckAt(80.0, 440.0, -1.0), pluckAt(80.0, 440.0, 0.0)) &&
      same(pluckAt(80.0, 440.0, 2.0), pluckAt(80.0, 440.0, 1.0))
  )
  t.ok("pluck: damping is 0.5 when not a number", same(pluckAt(80.0, 440.0, NAN), pluckAt(80.0, 440.0, 0.5)))

  const out = quiet(8)
  const from = impulse(8)
  t.nearF64("resample: step held to 1,000", resample(out, from, 0.0, 5000.0), 8000.0, 0.0)
  t.nearF64("resample: and to -1,000", resample(out, from, 0.0, -5000.0), -8000.0, 0.0)
  t.nearF64("resample: step is 0 when not a number", resample(out, from, 0.0, NAN), 0.0, 0.0)
  const loud = quiet(2)
  loud.fill(1000000.0)
  set(loud, 1, 1000100.0)
  const sum = quiet(2)
  mixInto(sum, loud, 1.0, 1.0)
  t.ok("a sample past 1,000,000 is a bad one", sample(sum, 0) === 1000000.0 && sample(sum, 1) === 0.0)
  const five = quiet(5)
  five.fill(0.5)
  softClip(five, NAN)
  t.ok("softClip: drive is 0 when not a number", peakOf(five) === 0.0)
  five.fill(0.5)
  softClip(five, -2.0)
  t.ok("softClip: drive held to 0 at least", peakOf(five) === 0.0)
  five.fill(-0.5)
  softClip(five, 1000.0)
  t.ok("softClip: the last ones are held to -1 too", sample(five, 0) === -1.0 && sample(five, 4) === -1.0)
  five.fill(0.5)
  softClip(five, 1000.0)
  t.ok("softClip: and to 1", sample(five, 0) === 1.0 && sample(five, 4) === 1.0)
  five.fill(0.5)
  t.nearF64("normalise: peak held to 1,000", normalise(five, 9000.0), 2000.0, 0.0)
  t.nearF64("normalise: peak is 0 when not a number", normalise(five, NAN), 0.0, 0.0)
}

/**
 * The gain of a shelf in dB, from the analogue filter it is made from. `w` is
 * the pitch over the middle one, both bent as the digital filter bends them.
 */
const shelfDb = (db: f64, middle: f64, hz: f64, high: boolean): f64 => {
  const bent = Math.tan((TURN * 0.5 * hz) / toF64(RATE)) / Math.tan((TURN * 0.5 * middle) / toF64(RATE))
  const w = high ? 1.0 / bent : bent
  const a = Math.exp((db * Math.log(10.0)) / 40.0)
  const side = 2.0 * a * w * w
  const up = a * a * ((a - w * w) * (a - w * w) + side)
  const under = (1.0 - a * w * w) * (1.0 - a * w * w) + side
  return (10.0 * Math.log(up / under)) / Math.log(10.0)
}

const testShelves = (t: Suite): void => {
  const f = new Filter(RATE)
  f.lowShelf(500.0, -9.0)
  let xs = answer(f)
  t.nearF64("low shelf: an octave below", gainDbAt(xs, RATE, 250.0), shelfDb(-9.0, 500.0, 250.0, false), 0.01)
  t.nearF64("low shelf: an octave above", gainDbAt(xs, RATE, 1000.0), shelfDb(-9.0, 500.0, 1000.0, false), 0.01)
  f.highShelf(4000.0, 6.0)
  xs = answer(f)
  t.nearF64("high shelf: an octave below", gainDbAt(xs, RATE, 2000.0), shelfDb(6.0, 4000.0, 2000.0, true), 0.01)
  t.nearF64("high shelf: an octave above", gainDbAt(xs, RATE, 8000.0), shelfDb(6.0, 4000.0, 8000.0, true), 0.01)

  // A filter that is reset is a new one: nothing rings on, and the next setting
  // is taken at once.
  f.lowPass(1000.0, 20.0)
  const loud = tone(1000, 1000.0)
  f.run(loud)
  f.reset()
  f.bandPass(3000.0, 2.0)
  const next = impulse(256)
  f.run(next)
  const fresh = new Filter(RATE)
  fresh.bandPass(3000.0, 2.0)
  const want = impulse(256)
  fresh.run(want)
  t.ok("filter: reset makes it new", same(next, want))
}

/** The pitch of a pluck in cents from `hz`, over its first 1.4 seconds. */
const pluckCents = (lowest: f64, hz: f64, damping: f64): f64 => {
  const all = quiet(LONG)
  const string = new Pluck(RATE, lowest, 3)
  string.strike(hz, 0.5, 4.0, damping)
  string.fill(all)
  return cents(pitchOf(spectrum(all, 0), RATE, hz * 0.8, hz * 1.2), hz)
}

/** The seconds in which one harmonic of a pluck falls by 60 dB. */
const pluckSeconds = (hz: f64, seconds: f64, damping: f64, harmonic: f64, to: i32): f64 => {
  const all = quiet(LONG)
  const string = new Pluck(RATE, 80.0, 3)
  string.strike(hz, 0.5, seconds, damping)
  string.fill(all)
  // Twice, so the harmonics on either side are 40 dB down.
  for (let i: i32 = 0; i < 2; i++) {
    const only = new Filter(RATE)
    only.bandPass(hz * harmonic, 6.0 * harmonic)
    only.run(all)
  }
  return decaySeconds(all, RATE, 4800, to, 2400)
}

const testString = (t: Suite): void => {
  t.nearF64("pluck: the lowest pitch it was made for", pluckCents(80.01, 80.01, 0.0), 0.0, CENT)
  t.nearF64("pluck: 1,318.5 Hz with no damping", pluckCents(80.0, 1318.5, 0.0), 0.0, CENT)
  t.nearF64("pluck: 1,318.5 Hz with all of it", pluckCents(80.0, 1318.5, 1.0), 0.0, CENT)
  t.nearF64("pluck: 4,000 Hz", pluckCents(80.0, 4000.0, 0.2), 0.0, CENT)
  t.nearF64("pluck: a dull high note lasts as asked", pluckSeconds(1318.5, 0.5, 1.0, 1.0, 14400), 0.5, 0.01)
  // Once round, harmonic 10 of 440 Hz keeps |0.75 + 0.25 * e^(-iw)| of itself,
  // over what the pitch keeps: 0.96956, which is 118.1 dB a second beside the
  // 15 of a pluck that lasts 4 seconds.
  t.nearF64("pluck: damping takes harmonic 10 sooner", pluckSeconds(440.0, 4.0, 0.5, 10.0, 14400), 60.0 / 133.1, 0.01)
  t.nearF64("pluck: with none it lasts as long", pluckSeconds(440.0, 1.0, 0.0, 10.0, 24000), 1.0, 0.02)

  // An hour is asked for, which no string that dull can give: it still falls.
  const all = quiet(LONG)
  const string = new Pluck(RATE, 80.0, 3)
  string.strike(4000.0, 0.5, 3600.0, 1.0)
  string.fill(all)
  t.ok("pluck: never grows", loudnessDb(all, 60000, 65000) < loudnessDb(all, 0, 5000))

  // The noise of a pluck has a mean of its own, up to a tenth of its level.
  string.strike(100.0, 1.0, 1.0, 0.0)
  const once = quiet(479)
  string.fill(once)
  t.nearF64("pluck: no steady push", meanOf(once, 0, 479), 0.0, 0.0001)
  // A loop of nine samples, where one more or less in the mean is a ninth.
  const high = quiet(96000)
  const short = new Pluck(RATE, 100.0, 4)
  short.strike(4800.0, 1.0, 0.5, 1.0)
  short.fill(high)
  t.nearF64("pluck: a high note comes back to 0", meanOf(high, 48000, 96000), 0.0, 0.00001)

  const again = new Pluck(RATE, 80.0, 3)
  again.strike(4000.0, 0.5, 3600.0, 1.0)
  again.strike(100.0, 1.0, 1.0, 0.0)
  again.strike(440.0, 0.5, 1.0, 0.5)
  string.strike(440.0, 0.5, 1.0, 0.5)
  const a = quiet(1024)
  const b = quiet(1024)
  again.fill(a)
  string.fill(b)
  t.ok("pluck: a new pluck keeps nothing of the last", same(a, b))
}

const waveAt = (shape: i32, rate: i32, hz: f64): f32[] => {
  const out = quiet(64)
  const wave = new Wave(rate)
  if (shape === 0) {
    wave.saw(out, hz)
  } else if (shape === 1) {
    wave.square(out, hz)
  } else {
    wave.triangle(out, hz)
  }
  return out
}

const toneAt = (rate: i32, hz: f64, ratio: f64): f32[] => {
  const out = quiet(512)
  new Fm(rate).fill(out, hz, ratio, 1.0)
  return out
}

/** A note pressed for 64 samples and let go for 64, at 1,000 a second. */
const noteAt = (rate: i32, attack: f64, decay: f64, release: f64): f32[] => {
  const all = quiet(128)
  const block = quiet(64)
  const note = new Adsr(rate, attack, decay, 0.5, release)
  note.press()
  for (let k: i32 = 0; k < 2; k++) {
    note.fill(block)
    for (let i: i32 = 0; i < 64; i++) {
      set(all, k === 0 ? i : i + 64, sample(block, i))
    }
    note.letGo()
  }
  return all
}

const dieAt = (rate: i32, seconds: f64, level: f64): f32[] => {
  const out = quiet(512)
  const curve = new Decay(rate, seconds)
  curve.strike(level)
  curve.fill(out)
  return out
}

const boomAt = (rate: i32, seconds: f64, level: f64): f32[] => {
  const out = quiet(512)
  const blast = new Blast(rate, seconds, 1.0)
  blast.strike(level)
  blast.fill(out)
  return out
}

const bellAt = (rate: i32, hz: f64, seconds: f64, level: f64, hard: f64): f32[] => {
  const out = quiet(4096)
  const bell = new Modes(rate, [hz], [seconds], [level])
  bell.strike(hard)
  bell.fill(out)
  return out
}

const delayAt = (longest: i32, frames: f64): f32[] => {
  const out = impulse(512)
  new Delay(longest).run(out, frames, 0.5)
  return out
}

const stringAt = (rate: i32, hz: f64, level: f64, seconds: f64): f32[] => {
  const out = quiet(16384)
  const string = new Pluck(rate, 10.0, 9)
  string.strike(hz, level, seconds, 0.0)
  string.fill(out)
  return out
}

const mixAt = (gain: f64, gainTo: f64): f32[] => {
  const out = quiet(6)
  const from = quiet(6)
  from.fill(0.5)
  mixInto(out, from, gain, gainTo)
  return out
}

const fadeAt = (gain: f64, gainTo: f64): f32[] => {
  const out = quiet(6)
  out.fill(0.5)
  fade(out, gain, gainTo)
  return out
}

/** The loudest of 32 blocks of 4,096 samples of pink or brown noise. */
const loudestOf = (seed: i32, pink: boolean): f64 => {
  const block = quiet(4096)
  const noise = new Noise(RATE, seed)
  let most: f64 = 0.0
  for (let k: i32 = 0; k < 32; k++) {
    if (pink) {
      noise.pink(block)
    } else {
      noise.brown(block)
    }
    most = Math.max(most, peakOf(block))
  }
  return most
}

/** One setting a check, so none hides behind another. */
const testBadWave = (t: Suite, name: string, shape: i32): void => {
  const none = waveAt(shape, RATE, 0.0)
  const top = waveAt(shape, RATE, 21600.0)
  t.ok(`${name}: a pitch below 0 is 0`, same(waveAt(shape, RATE, -5.0), none))
  t.ok(`${name}: a pitch that is not a number is 0`, same(waveAt(shape, RATE, NAN), none))
  t.ok(`${name}: pitch held to 0.45 of the rate`, same(waveAt(shape, RATE, 30000.0), top))
  t.ok(`${name}: an infinite pitch too`, same(waveAt(shape, RATE, INFINITE), top))
}

const testBadPitches = (t: Suite): void => {
  t.ok("sine: a pitch below 0 is 0", same(sineAt(RATE, -5.0), sineAt(RATE, 0.0)))
  t.ok("sine: a pitch that is not a number is 0", same(sineAt(RATE, NAN), sineAt(RATE, 0.0)))
  t.ok("sine: an infinite pitch is 0.45 of the rate", same(sineAt(RATE, INFINITE), sineAt(RATE, 21600.0)))
  testBadWave(t, "saw", 0)
  testBadWave(t, "square", 1)
  testBadWave(t, "triangle", 2)
  t.ok("wave: a rate that is not one is 48,000", same(waveAt(0, 0, 440.0), waveAt(0, RATE, 440.0)))
  t.ok("fm: a rate that is not one is 48,000", same(toneAt(0, 440.0, 1.0), toneAt(RATE, 440.0, 1.0)))
  t.ok("fm: a pitch below 0 is 0", same(toneAt(RATE, -5.0, 1.0), toneAt(RATE, 0.0, 1.0)))
  t.ok("fm: a pitch that is not a number is 0", same(toneAt(RATE, NAN, 1.0), toneAt(RATE, 0.0, 1.0)))
  t.ok("fm: pitch held to 0.45 of the rate", same(toneAt(RATE, 30000.0, 0.1), toneAt(RATE, 21600.0, 0.1)))
  t.ok("fm: a ratio below 0 is 0", same(toneAt(RATE, 440.0, -1.0), toneAt(RATE, 440.0, 0.0)))
  t.ok("fm: the second pitch held to 0.45 too", same(toneAt(RATE, 1000.0, 100.0), toneAt(RATE, 1000.0, 50.0)))
  const a = quiet(4096)
  const b = quiet(4096)
  new Noise(10, 7).crackle(a, 1000.0)
  new Noise(RATE, 7).crackle(b, 1000.0)
  t.ok("noise: a rate that is not one is 48,000", same(a, b))
  // Two seeds, found by trying 400, whose noise would pass 1 this early.
  t.nearF64("pink: held to 1", loudestOf(398, true), 1.0, 0.0)
  t.nearF64("brown: held to 1", loudestOf(159, false), 1.0, 0.0)
}

const testBadCurves = (t: Suite): void => {
  const most = noteAt(1000, 3600.0, 0.01, 0.01)
  const none = noteAt(1000, 0.0, 0.01, 0.01)
  t.ok("adsr: attack held to an hour", same(noteAt(1000, 7200.0, 0.01, 0.01), most))
  t.ok("adsr: attack below 0 is 0", same(noteAt(1000, -5.0, 0.01, 0.01), none))
  t.ok("adsr: attack is 0 when not a number", same(noteAt(1000, NAN, 0.01, 0.01), none))
  const fall = noteAt(1000, 0.0, 0.0, 0.01)
  t.ok("adsr: decay held to an hour", same(noteAt(1000, 0.0, 7200.0, 0.01), noteAt(1000, 0.0, 3600.0, 0.01)))
  t.ok("adsr: decay below 0 is 0", same(noteAt(1000, 0.0, -5.0, 0.01), fall))
  t.ok("adsr: decay is 0 when not a number", same(noteAt(1000, 0.0, NAN, 0.01), fall))
  const stop = noteAt(1000, 0.0, 0.01, 0.0)
  t.ok("adsr: release held to an hour", same(noteAt(1000, 0.0, 0.01, 7200.0), noteAt(1000, 0.0, 0.01, 3600.0)))
  t.ok("adsr: release below 0 is 0", same(noteAt(1000, 0.0, 0.01, -5.0), stop))
  t.ok("adsr: release is 0 when not a number", same(noteAt(1000, 0.0, 0.01, NAN), stop))
  t.ok("adsr: a rate that is not one is 48,000", same(noteAt(0, 0.001, 0.001, 0.001), noteAt(RATE, 0.001, 0.001, 0.001)))
  t.ok("decay: seconds below 0 are 0", same(dieAt(1000, -5.0, 1.0), dieAt(1000, 0.0, 1.0)))
  t.ok("decay: seconds are 0 when not a number", same(dieAt(1000, NAN, 1.0), dieAt(1000, 0.0, 1.0)))
  t.nearF64("decay: level held to -1,000", sample(dieAt(1000, 1.0, -5000.0), 0), -1000.0, 0.0)
  t.ok("decay: level is 0 when not a number", peakOf(dieAt(1000, 1.0, NAN)) === 0.0)
  t.ok("decay: a rate that is not one is 48,000", same(dieAt(0, 0.01, 1.0), dieAt(RATE, 0.01, 1.0)))
  t.ok("blast: held to an hour", same(boomAt(1000, 7200.0, 1.0), boomAt(1000, 3600.0, 1.0)))
  t.ok("blast: seconds below 0 are 0", same(boomAt(1000, -5.0, 1.0), boomAt(1000, 0.0, 1.0)))
  t.ok("blast: seconds are 0 when not a number", same(boomAt(1000, NAN, 1.0), boomAt(1000, 0.0, 1.0)))
  t.nearF64("blast: level held to 1,000", sample(boomAt(1000, 1.0, 5000.0), 0), 1000.0, 0.0)
  t.nearF64("blast: and to -1,000", sample(boomAt(1000, 1.0, -5000.0), 0), -1000.0, 0.0)
  t.ok("blast: level is 0 when not a number", peakOf(boomAt(1000, 1.0, NAN)) === 0.0)
  t.ok("blast: a rate that is not one is 48,000", same(boomAt(0, 0.01, 1.0), boomAt(RATE, 0.01, 1.0)))
}

const testBadFilters = (t: Suite): void => {
  t.ok("filter: hz is the highest when not a number", same(lowPassAt(NAN, 1.0), lowPassAt(21600.0, 1.0)))
  const odd = new Filter(0)
  odd.lowPass(1000.0, 1.0)
  t.ok("filter: a rate that is not one is 48,000", same(answer(odd), lowPassAt(1000.0, 1.0)))
  const bad = new Filter(RATE)
  const good = new Filter(RATE)
  bad.peak(INFINITE, -1.0, 6.0)
  good.peak(21600.0, 0.05, 6.0)
  t.ok("peak: infinite hz and a q below 0", same(answer(bad), answer(good)))
  const low = new Filter(RATE)
  const lowest = new Filter(RATE)
  low.lowShelf(-1.0, INFINITE)
  lowest.lowShelf(1.0, 60.0)
  t.ok("shelf: hz below 0 and infinite db", same(answer(low), answer(lowest)))
}

const testBadHits = (t: Suite): void => {
  const bell = bellAt(RATE, 440.0, 1.0, 1.0, 1.0)
  t.ok("modes: a rate that is not one is 48,000", same(bellAt(0, 440.0, 1.0, 1.0, 1.0), bell))
  t.ok("modes: a pitch that is not a number is silent", peakOf(bellAt(RATE, NAN, 1.0, 1.0, 1.0)) === 0.0)
  t.ok(
    "modes: decay held to a minute at 48,000",
    same(bellAt(RATE, 440.0, 120.0, 1.0, 1.0), bellAt(RATE, 440.0, 60.0, 1.0, 1.0))
  )
  const dead = bellAt(RATE, 440.0, 0.0, 1.0, 1.0)
  t.ok("modes: a decay below 0 is 0", same(bellAt(RATE, 440.0, -5.0, 1.0, 1.0), dead))
  t.ok("modes: a decay is 0 when not a number", same(bellAt(RATE, 440.0, NAN, 1.0, 1.0), dead))
  const loud = bellAt(RATE, 440.0, 1.0, 1000.0, 1.0)
  t.ok("modes: a level held to 1,000", same(bellAt(RATE, 440.0, 1.0, 5000.0, 1.0), loud))
  t.ok("modes: a level is 0 when not a number", peakOf(bellAt(RATE, 440.0, 1.0, NAN, 1.0)) === 0.0)
  const hard = bellAt(RATE, 440.0, 1.0, 1.0, 1000.0)
  t.ok("modes: a hit held to 1,000", same(bellAt(RATE, 440.0, 1.0, 1.0, 5000.0), hard))
  t.ok("modes: an infinite hit too", same(bellAt(RATE, 440.0, 1.0, 1.0, INFINITE), hard))
  t.ok("modes: a hit is 0 when not a number", peakOf(bellAt(RATE, 440.0, 1.0, 1.0, NAN)) === 0.0)

  t.ok("delay: the longest held to 2 at least", same(delayAt(-5, 1000.0), delayAt(2, 1000.0)))
  t.ok("delay: frames held to 2 at least", same(delayAt(50, -5.0), delayAt(50, 2.0)))
  t.ok("delay: frames are 2 when not a number", same(delayAt(50, NAN), delayAt(50, 2.0)))
  t.ok("delay: infinite frames are the longest", same(delayAt(50, INFINITE), delayAt(50, 1000.0)))

  const string = stringAt(RATE, 440.0, 1.0, 1.0)
  t.ok("pluck: a rate that is not one is 48,000", same(stringAt(0, 440.0, 1.0, 1.0), string))
  t.ok("pluck: hz is the lowest when not a number", same(stringAt(RATE, NAN, 1.0, 1.0), stringAt(RATE, 10.0, 1.0, 1.0)))
  t.ok("pluck: level held to 1,000", same(stringAt(RATE, 440.0, 5000.0, 1.0), stringAt(RATE, 440.0, 1000.0, 1.0)))
  t.ok("pluck: level is 0 when not a number", peakOf(stringAt(RATE, 440.0, NAN, 1.0)) === 0.0)
  t.ok("pluck: held to an hour", same(stringAt(RATE, 10.0, 1.0, 7200.0), stringAt(RATE, 10.0, 1.0, 3600.0)))
  const thud = stringAt(RATE, 440.0, 1.0, 0.0)
  t.ok("pluck: seconds below 0 are 0", same(stringAt(RATE, 440.0, 1.0, -5.0), thud))
  t.ok("pluck: seconds are 0 when not a number", same(stringAt(RATE, 440.0, 1.0, NAN), thud))
}

const testBadGains = (t: Suite): void => {
  t.ok("mixInto: gain held to 1,000", same(mixAt(5000.0, 1.0), mixAt(1000.0, 1.0)))
  t.ok("mixInto: gain held to -1,000", same(mixAt(-5000.0, 1.0), mixAt(-1000.0, 1.0)))
  t.ok("mixInto: gain is 0 when not a number", same(mixAt(NAN, 1.0), mixAt(0.0, 1.0)))
  t.ok("mixInto: gainTo held to 1,000", same(mixAt(1.0, 5000.0), mixAt(1.0, 1000.0)))
  t.ok("mixInto: gainTo held to -1,000", same(mixAt(1.0, -5000.0), mixAt(1.0, -1000.0)))
  t.ok("mixInto: gainTo is 0 when not a number", same(mixAt(1.0, NAN), mixAt(1.0, 0.0)))
  t.ok("fade: gain held to 1,000", same(fadeAt(5000.0, 1.0), fadeAt(1000.0, 1.0)))
  t.ok("fade: gain held to -1,000", same(fadeAt(-5000.0, 1.0), fadeAt(-1000.0, 1.0)))
  t.ok("fade: gain is 0 when not a number", same(fadeAt(NAN, 1.0), fadeAt(0.0, 1.0)))
  t.ok("fade: gainTo held to 1,000", same(fadeAt(1.0, 5000.0), fadeAt(1.0, 1000.0)))
  t.ok("fade: gainTo held to -1,000", same(fadeAt(1.0, -5000.0), fadeAt(1.0, -1000.0)))
  t.ok("fade: gainTo is 0 when not a number", same(fadeAt(1.0, NAN), fadeAt(1.0, 0.0)))
  const a = quiet(5)
  const b = quiet(5)
  a.fill(0.0001)
  b.fill(0.0001)
  softClip(a, 5000.0)
  softClip(b, 1000.0)
  t.ok("softClip: drive held to 1,000", same(a, b))
  t.nearF64("normalise: a peak below 0 is 0", normalise(a, -1.0), 0.0, 0.0)
}

/** What comes back when the sample at 10 is `x`, just as an echo reaches it. */
const metAt = (x: f64): f32[] => {
  const out = impulse(64)
  set(out, 10, x)
  new Delay(50).run(out, 10.0, 0.5)
  return out
}

/** A tone while its delay moves from 100 samples to `frames`. */
const movedAt = (frames: f64): f32[] => {
  const delay = new Delay(200)
  delay.run(tone(256, 440.0), 100.0, 0.0)
  const out = tone(256, 440.0)
  delay.run(out, frames, 0.0)
  return out
}

/** Eight samples read between those of a sound whose fifth is `x`. */
const readAt = (x: f64): f32[] => {
  const from = tone(10, 4000.0)
  set(from, 4, x)
  const out = quiet(8)
  resample(out, from, 0.5, 1.0)
  return out
}

/** A bad sample in every place that a sample is read from. */
const testBadSamples = (t: Suite): void => {
  t.ok("delay: a bad sample leaves the echo it meets", same(metAt(NAN), metAt(0.0)))
  t.ok("delay: a move is held to 2 samples", same(movedAt(-5000.0), movedAt(2.0)))
  t.ok("resample: a bad sample is silence to each of the four", same(readAt(NAN), readAt(0.0)))
  const halves = quiet(7)
  halves.fill(0.5)
  const bad = quiet(7)
  bad.fill(toF32(NAN))
  mixInto(bad, halves, 1.0, 1.0)
  t.ok("mixInto: a bad block is silence to add to", same(bad, halves))
  bad.fill(toF32(NAN))
  multiplyInto(bad, halves)
  t.ok("multiplyInto: a bad block stays silent", same(bad, quiet(7)))
}

/** What the tests on a line of equal samples cannot see. */
const testEnds = (t: Suite): void => {
  const four = quiet(4)
  for (let i: i32 = 0; i < 4; i++) {
    set(four, i, toF64(i) + 1.0)
  }
  // Half way between two samples the cubic is (-a + 9b + 9c - d) / 16.
  const out = quiet(5)
  out.fill(9.0)
  resample(out, four, -0.5, 1.0)
  t.nearF64("resample: half a sample before the start", sample(out, 0), 7.0 / 16.0, 0.0)
  t.nearF64("resample: half a sample after it", sample(out, 1), 24.0 / 16.0, 0.0)
  t.nearF64("resample: in the middle", sample(out, 2), 40.0 / 16.0, 0.0)
  t.nearF64("resample: half a sample before the end", sample(out, 3), 61.0 / 16.0, 0.0)
  t.nearF64("resample: half a sample after the end", sample(out, 4), 33.0 / 16.0, 0.0)

  out.fill(1.0)
  fade(out, 1.0, 0.0)
  t.nearF64("fade: starts where it is told", sample(out, 0), 1.0, 0.0)
  t.nearF64("fade: down, in the first four", sample(out, 2), 0.6, 0.0000001)
  t.nearF64("fade: down, after them", sample(out, 4), 0.2, 0.0000001)
  out.fill(1.0)
  const ones = quiet(5)
  ones.fill(1.0)
  mixInto(out, ones, 1.0, 0.0)
  t.nearF64("mixInto: the first sample", sample(out, 0), 2.0, 0.0)

  let right = true
  for (let i: i32 = 0; i < 5; i++) {
    out.fill(0.1)
    set(out, i, -0.5)
    right = right && Math.abs(normalise(out, 1.0) - 2.0) < 0.000001 && Math.abs(sample(out, 0)) > 0.19
  }
  t.ok("normalise: the loudest, wherever it is", right)
}

/** A block of one sample is a block like any other. */
const testOnes = (t: Suite): void => {
  const a = new Wave(RATE)
  const b = new Wave(RATE)
  const c = new Fm(RATE)
  const d = new Sine(RATE)
  const whole = quiet(8)
  const one = quiet(1)
  const ones = (name: string, fill: (out: f32[]) => void, again: (out: f32[]) => void): void => {
    fill(whole)
    let off: f64 = 0.0
    for (let i: i32 = 0; i < 8; i++) {
      one.fill(9.0)
      again(one)
      off = Math.max(off, Math.abs(sample(one, 0) - sample(whole, i)))
    }
    t.nearF64(`${name}: one sample at a time`, off, 0.0, 0.000001)
  }
  ones(
    "saw",
    (out: f32[]): void => a.saw(out, 4800.0),
    (out: f32[]): void => b.saw(out, 4800.0)
  )
  const e = new Wave(RATE)
  const f = new Wave(RATE)
  ones(
    "square",
    (out: f32[]): void => e.square(out, 4800.0),
    (out: f32[]): void => f.square(out, 4800.0)
  )
  const g = new Wave(RATE)
  const h = new Wave(RATE)
  ones(
    "triangle",
    (out: f32[]): void => g.triangle(out, 4800.0),
    (out: f32[]): void => h.triangle(out, 4800.0)
  )
  const k = new Fm(RATE)
  ones(
    "fm",
    (out: f32[]): void => c.fill(out, 4800.0, 0.5, 1.0),
    (out: f32[]): void => k.fill(out, 4800.0, 0.5, 1.0)
  )
  const m = new Sine(RATE)
  ones(
    "sine",
    (out: f32[]): void => d.fill(out, 4800.0),
    (out: f32[]): void => m.fill(out, 4800.0)
  )
  const filter = new Filter(RATE)
  filter.lowPass(1000.0, HALF_POWER)
  one.fill(1.0)
  filter.run(one)
  t.ok("filter: one sample is filtered", sample(one, 0) > 0.0 && sample(one, 0) < 0.1)
  const delay = new Delay(10)
  one.fill(1.0)
  delay.run(one, 5.0, 0.0)
  t.ok("delay: one sample goes in", sample(one, 0) === 0.0)
  const from = quiet(1)
  from.fill(1.0)
  one.fill(1.0)
  mixInto(one, from, 0.5, 0.5)
  t.nearF64("mixInto: one sample", sample(one, 0), 1.5, 0.0)
  fade(one, 0.5, 0.5)
  t.nearF64("fade: one sample", sample(one, 0), 0.75, 0.0)
}

/** Every part, given a block with nothing in it. */
const testEmpty = (t: Suite): void => {
  const none: f32[] = []
  new Sine(RATE).fill(none, 440.0)
  const wave = new Wave(RATE)
  wave.saw(none, 440.0)
  wave.square(none, 440.0)
  wave.triangle(none, 440.0)
  new Fm(RATE).fill(none, 440.0, 1.0, 1.0)
  const noise = new Noise(RATE, 7)
  noise.white(none)
  noise.pink(none)
  noise.brown(none)
  noise.crackle(none, 50.0)
  const note = new Adsr(RATE, 0.01, 0.01, 0.5, 0.01)
  note.press()
  note.fill(none)
  const curve = new Decay(RATE, 1.0)
  curve.strike(1.0)
  curve.fill(none)
  const blast = new Blast(RATE, 1.0, 1.0)
  blast.strike(1.0)
  blast.fill(none)
  const bell = new Modes(RATE, [440.0], [1.0], [1.0])
  bell.strike(1.0)
  bell.fill(none)
  const string = new Pluck(RATE, 80.0, 3)
  string.strike(440.0, 0.5, 1.0, 0.5)
  string.fill(none)
  multiplyInto(none, none)
  new Filter(RATE).run(none)
  new Delay(-5).run(none, 10.0, 0.5)
  mixInto(none, none, 1.0, 1.0)
  fade(none, 1.0, 1.0)
  softClip(none, 1.0)
  t.ok("an empty block is no work", normalise(none, 1.0) === 1.0 && resample(none, none, 3.0, 1.0) === 3.0)
}

/** The scale of `spectrum`: its powers add up to the mean power, with pitch 0 counted once. */
const testSpectrum = (t: Suite): void => {
  const flat = quiet(1024)
  flat.fill(0.5)
  t.nearF64("spectrum: a constant half, in dB", bandDb(spectrum(flat, 0), RATE, 0.0, 24000.0), -6.0206, 0.0001)
  t.nearF64("spectrum: a tone", bandDb(spectrum(tone(1024, 3000.0), 0), RATE, 0.0, 24000.0), -3.0103, 0.0001)
}

/**
 * A sound that dies away ends in exact silence. It falls by 60 dB in about a
 * tenth of a second, so after half a second an f32 could still hold what is
 * left: it is 0 only because the part set its state to 0 on the way.
 */
const testHush = (t: Suite, name: string, fill: (out: f32[]) => void): void => {
  const block = quiet(FRAMES)
  let early: f64 = 0.0
  for (let b: i32 = 0; b < 200; b++) {
    fill(block)
    if (b === 20) {
      early = peakOf(block)
    }
  }
  t.ok(`${name}: dies away to exactly 0`, early > 0.000001 && peakOf(block) === 0.0)
}

const testHushes = (t: Suite): void => {
  const note = new Adsr(RATE, 0.001, 0.1, 0.0, 0.1)
  note.press()
  testHush(t, "adsr", (out: f32[]): void => note.fill(out))
  const curve = new Decay(RATE, 0.1)
  curve.strike(1.0)
  testHush(t, "decay", (out: f32[]): void => curve.fill(out))
  const blast = new Blast(RATE, 0.01, 1.5)
  blast.strike(1.0)
  testHush(t, "blast", (out: f32[]): void => blast.fill(out))
  const bell = new Modes(RATE, [440.0], [0.1], [1.0])
  bell.strike(1.0)
  testHush(t, "modes", (out: f32[]): void => bell.fill(out))
  const string = new Pluck(RATE, 100.0, 5)
  string.strike(440.0, 1.0, 0.1, 0.5)
  testHush(t, "pluck", (out: f32[]): void => string.fill(out))
  // These two are rung once, by a single 1.
  const filter = new Filter(RATE)
  filter.bandPass(100.0, 3.0)
  const first = impulse(FRAMES)
  filter.run(first)
  testHush(t, "filter", (out: f32[]): void => {
    out.fill(0.0)
    filter.run(out)
  })
  const line = new Delay(200)
  const hit = impulse(FRAMES)
  line.run(hit, 100.0, 0.8)
  testHush(t, "delay", (out: f32[]): void => {
    out.fill(0.0)
    line.run(out, 100.0, 0.8)
  })
}

export const main = (): i32 => {
  const t = new Suite("sound_parts")
  testSine(t)
  testWave(t)
  testFm(t)
  testNoise(t)
  testEnvelopes(t)
  testFilter(t)
  testModes(t)
  testDelay(t)
  testPluck(t)
  testHelpers(t)
  testGlides(t)
  testTurns(t)
  testSplits(t)
  testLimits(t)
  testBadPitches(t)
  testBadCurves(t)
  testBadFilters(t)
  testBadHits(t)
  testBadGains(t)
  testBadSamples(t)
  testShelves(t)
  testString(t)
  testEnds(t)
  testOnes(t)
  testEmpty(t)
  testSpectrum(t)
  testHushes(t)
  return t.done()
}
