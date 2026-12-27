// How a sound is judged in the tests of `nish/sound/*`: by numbers taken from
// its samples, never by ear and never by comparing bytes. Every stage of the
// sound library imports this one file, so "a peak", "a loudness" and "a click"
// mean the same thing in each.
//
// Every index is guarded, so a `--deny-panics` test can call all of it.

const TURN: f64 = 6.283185307179586

/** What a level of nothing is, in dB: far under what `f32` samples can carry. */
const NOTHING_DB: f64 = -400.0

/** A power as dB. */
const powerDb = (power: f64): f64 => {
  const least: f64 = 1.0e-40
  return power > least ? (10.0 * Math.log(power)) / Math.log(10.0) : NOTHING_DB
}

/** The distance from pitch `b` up to pitch `a`, in cents: a hundredth of a semitone. */
export const cents = (a: f64, b: f64): f64 => (1200.0 * Math.log(a / b)) / Math.log(2.0)

/** The largest magnitude in `xs`. */
export const peakOf = (xs: readonly f32[]): f64 => {
  let most: f64 = 0.0
  for (const x of xs) {
    most = Math.max(most, Math.abs(toF64(x)))
  }
  return most
}

/** How many samples are not a number, or are infinite. A sound has none. */
export const badSamples = (xs: readonly f32[]): i32 => {
  let n: f64 = 0.0
  for (const x of xs) {
    if (!(Math.abs(toF64(x)) <= 3.5e38)) {
      n += 1.0
    }
  }
  return toI32(n)
}

/** Sample `i` of `xs`, or 0 past either end. */
export const sampleAt = (xs: readonly f32[], i: i32): f64 => (i >= 0 && i < toI32(xs.length) ? toF64(xs[i]) : 0.0)

/** `a + b`, held to the largest and smallest `i32`. */
const plus = (a: i32, b: i32): i32 => toI32(toF64(a) + toF64(b))

/** The mean of samples `from` to `to`, not counting `to`. */
export const meanOf = (xs: readonly f32[], from: i32, to: i32): f64 => {
  let total: f64 = 0.0
  let n: f64 = 0.0
  for (let i: i32 = Math.max(from, 0); i < to && i < toI32(xs.length); i++) {
    total += sampleAt(xs, i)
    n += 1.0
  }
  return n > 0.0 ? total / n : 0.0
}

/**
 * The loudness of samples `from` to `to`, not counting `to`: their mean power
 * in dB, where a square wave from -1 to 1 is 0 and a full sine is -3.01.
 */
export const loudnessDb = (xs: readonly f32[], from: i32, to: i32): f64 => {
  let total: f64 = 0.0
  let n: f64 = 0.0
  for (let i: i32 = Math.max(from, 0); i < to && i < toI32(xs.length); i++) {
    total += sampleAt(xs, i) * sampleAt(xs, i)
    n += 1.0
  }
  return n > 0.0 ? powerDb(total / n) : NOTHING_DB
}

/**
 * The size of the worst click between samples `from` and `to`: how far a
 * sample is from the straight line through the two before it. A tone of pitch
 * `hz` and level 1 has at most `(2 * pi * hz / rate)²` of it; a sound cut off
 * at level 1 has 1 or more.
 */
export const clickSize = (xs: readonly f32[], from: i32, to: i32): f64 => {
  let worst: f64 = 0.0
  for (let i: i32 = Math.max(from, 2); i < to && i < toI32(xs.length); i++) {
    const line = 2.0 * sampleAt(xs, plus(i, -1)) - sampleAt(xs, plus(i, -2))
    worst = Math.max(worst, Math.abs(sampleAt(xs, i) - line))
  }
  return worst
}

/** The seconds to fall by 60 dB, from the loudness of two stretches `width` long that start at `a` and `b`. */
export const decaySeconds = (xs: readonly f32[], rate: i32, a: i32, b: i32, width: i32): f64 => {
  const fall = loudnessDb(xs, a, plus(a, width)) - loudnessDb(xs, b, plus(b, width))
  return (60.0 * (toF64(b) - toF64(a))) / (fall * toF64(rate))
}

/** An array of `n` zeros. */
const zeros = (n: i32): f64[] => {
  if (n < 0) {
    return []
  }
  const xs = new Array<f64>(n)
  xs.fill(0.0)
  return xs
}

/** `xs[i]`, or 0 past either end. */
const at = (xs: readonly f64[], i: i32): f64 => (i >= 0 && i < toI32(xs.length) ? xs[i] : 0.0)

/** Set `xs[i]`, unless it is past either end. */
const put = (xs: f64[], i: i32, x: f64): void => {
  if (i >= 0 && i < toI32(xs.length)) {
    xs[i] = x
  }
}

/** The most samples one spectrum reads. */
const SPAN: i32 = 65536

/** Twice `n`, up to `SPAN`. */
const twice = (n: i32): i32 => toI32(Math.min(toF64(n) * 2.0, toF64(SPAN)))

/**
 * The power of `xs` at each of the pitches a fast Fourier transform splits it
 * into, seen through a Hann window. It reads the longest power of two samples
 * that `xs` has from `from` on, 65,536 at most. Element `k` is the pitch
 * `k * rate / (2 * length)`, and the powers add up to about the mean power.
 */
export const spectrum = (xs: readonly f32[], from: i32): f64[] => {
  const start = Math.max(from, 0)
  let n: i32 = 4
  while (n < SPAN && 2.0 * toF64(n) <= toF64(xs.length) - toF64(start)) {
    n = twice(n)
  }
  let re = zeros(n)
  let im = zeros(n)
  let window: f64 = 0.0
  for (let i: i32 = 0; i < n; i++) {
    const w = 0.5 - 0.5 * Math.cos((TURN * toF64(i)) / toF64(n))
    put(re, i, sampleAt(xs, plus(start, i)) * w)
    window += w * w
  }
  // Stockham's form of the transform: each pass writes a second pair of arrays,
  // so nothing has to be put back in order at the end.
  let re2 = zeros(n)
  let im2 = zeros(n)
  const half = n / 2
  let blocks: i32 = half
  let width: i32 = 1
  while (blocks >= 1 && width < SPAN) {
    for (let b: i32 = 0; b < blocks; b++) {
      const angle = (-TURN * toF64(b)) / (2.0 * toF64(blocks))
      const c = Math.cos(angle)
      const s = Math.sin(angle)
      for (let j: i32 = 0; j < width; j++) {
        const low = toI32(toF64(b) * toF64(width) + toF64(j))
        const high = toI32(toF64(low) + toF64(half))
        const to = toI32(toF64(b) * 2.0 * toF64(width) + toF64(j))
        const dr = at(re, low) - at(re, high)
        const di = at(im, low) - at(im, high)
        put(re2, to, at(re, low) + at(re, high))
        put(im2, to, at(im, low) + at(im, high))
        put(re2, toI32(toF64(to) + toF64(width)), dr * c - di * s)
        put(im2, toI32(toF64(to) + toF64(width)), dr * s + di * c)
      }
    }
    const r = re
    re = re2
    re2 = r
    const m = im
    im = im2
    im2 = m
    blocks = blocks / 2
    width = twice(width)
  }
  const power = zeros(half)
  // Each pitch is in the transform twice, but for 0, which is there once.
  const scale = 2.0 / (window * toF64(n))
  for (let k: i32 = 0; k < half; k++) {
    put(power, k, (at(re, k) * at(re, k) + at(im, k) * at(im, k)) * (k === 0 ? scale * 0.5 : scale))
  }
  return power
}

/** The place in a `spectrum` of a pitch. */
const binOf = (power: readonly f64[], rate: i32, hz: f64): f64 => (hz * 2.0 * toF64(power.length)) / toF64(rate)

/** The power of the pitches from `low` to `high`, in dB on the scale of `loudnessDb`. */
export const bandDb = (power: readonly f64[], rate: i32, low: f64, high: f64): f64 => {
  let total: f64 = 0.0
  const from = binOf(power, rate, low)
  const to = binOf(power, rate, high)
  for (let k: i32 = 0; k < toI32(power.length); k++) {
    if (toF64(k) >= from && toF64(k) < to) {
      total += power[k]
    }
  }
  return powerDb(total)
}

/**
 * The strongest pitch from `low` to `high`, in Hz. A parabola through the
 * loudest place and its neighbours finds it to about a hundredth of the
 * distance between places, 0.01 Hz for 65,536 samples at 48,000.
 */
export const pitchOf = (power: readonly f64[], rate: i32, low: f64, high: f64): f64 => {
  const from = binOf(power, rate, low)
  const to = binOf(power, rate, high)
  let best: i32 = 1
  let most: f64 = -1.0
  for (let k: i32 = 1; k < toI32(power.length) - 1; k++) {
    if (toF64(k) >= from && toF64(k) <= to && power[k] > most) {
      most = power[k]
      best = k
    }
  }
  if (best < 1 || best >= toI32(power.length) - 1) {
    return 0.0
  }
  const a = powerDb(power[best - 1])
  const b = powerDb(power[best])
  const c = powerDb(power[best + 1])
  const bend = a - 2.0 * b + c
  const shift: f64 = bend < 0.0 ? (0.5 * (a - c)) / bend : 0.0
  return ((toF64(best) + shift) * toF64(rate)) / (2.0 * toF64(power.length))
}

/** How the power falls from the octave starting at `low` to the one starting at `high`, in dB an octave. */
export const slopeDb = (power: readonly f64[], rate: i32, low: f64, high: f64): f64 => {
  // An octave twice as high holds twice as many pitches, which is 3.01 dB.
  const octaves = Math.log(high / low) / Math.log(2.0)
  const rise = bandDb(power, rate, high, high * 2.0) - bandDb(power, rate, low, low * 2.0)
  return rise / octaves - 10.0 * (Math.log(2.0) / Math.log(10.0))
}

/**
 * The farthest any octave from `low` up to `high` is from a straight line of
 * `slope` dB an octave through the first of them, in dB. `slopeDb` compares
 * two octaves only, so a bump between them needs this.
 */
export const strayDb = (power: readonly f64[], rate: i32, low: f64, high: f64, slope: f64): f64 => {
  let want = bandDb(power, rate, low, low * 2.0)
  let far: f64 = 0.0
  for (let hz = low; hz * 2.0 <= high; hz = hz * 2.0) {
    far = Math.max(far, Math.abs(bandDb(power, rate, hz, hz * 2.0) - want))
    want += slope + 10.0 * (Math.log(2.0) / Math.log(10.0))
  }
  return far
}

/** The gain at pitch `hz` of a treatment whose answer to a single 1 is `xs`, in dB. */
export const gainDbAt = (xs: readonly f32[], rate: i32, hz: f64): f64 => {
  let re: f64 = 0.0
  let im: f64 = 0.0
  for (let i: i32 = 0; i < toI32(xs.length); i++) {
    const angle = (TURN * hz * toF64(i)) / toF64(rate)
    re += toF64(xs[i]) * Math.cos(angle)
    im += toF64(xs[i]) * Math.sin(angle)
  }
  return powerDb(re * re + im * im)
}
