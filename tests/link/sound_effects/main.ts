// nish/sound/effects, measured. Every named sound keeps the module's promises
// (its level, its range, no click at either end, the same for the same seed),
// each says what it is for (a laser falls, a jump rises), and every field of
// `Effect` does what it says, from a plain tone with one thing changed. A field
// is also held to its range at both ends, and everything a seed is said to move
// is moved. `named` writes down what each named sound is made of, so that one
// cannot lose a part unseen.
import { Effect, Shape, Start } from "nish/sound/effects"
import { Material } from "nish/sound/foley"
import { Suite } from "nish/testing"
import { badSamples, bandDb, clickSize, loudnessDb, peakOf, pitchOf, sampleAt, spectrum } from "../sound_measure"

const RATE: i32 = 48000
const HALF: i32 = 24000
const ZERO: f64 = 0.0
const NAN: f64 = ZERO / ZERO
const INFINITE: f64 = 1.0 / ZERO
/** The bands a sound is measured in, in Hz: from each edge to the next. */
const EDGES: readonly f64[] = [20.0, 150.0, 400.0, 1000.0, 2500.0, 6000.0, 20000.0]
/** How far a band may be from what it is written down to be, in dB. */
const BAND_DB: f64 = 0.75
/** How far everything else that is written down may be, in dB. A length has 10 dB for ten times as long. */
const TRAIT_DB: f64 = 0.2
/** The seeds each named sound is made with. */
const SEEDS: i32 = 8
/** The biggest jump allowed as a sound starts, as a share of its peak: a bare square wave is 1. */
const START_CLICK: f64 = 0.2
/** The biggest jump allowed as a sound ends, as a share of its peak. */
const END_CLICK: f64 = 0.01

/** Every named sound, in the order of `Start`. */
const starts = (): Start[] => [
  Start.Laser,
  Start.Explosion,
  Start.Jump,
  Start.Pickup,
  Start.Hit,
  Start.HitMarker,
  Start.Headshot,
  Start.PowerUp,
  Start.Knife,
  Start.Door,
  Start.Clothing,
  Start.Gear,
  Start.MenuMove,
  Start.MenuSelect,
  Start.MenuBack,
]

/** The name of a sound, for the report. */
const startName = (start: Start): string => {
  switch (start) {
    case Start.Laser:
      return "laser"
    case Start.Explosion:
      return "explosion"
    case Start.Jump:
      return "jump"
    case Start.Pickup:
      return "pickup"
    case Start.Hit:
      return "hit"
    case Start.HitMarker:
      return "hit marker"
    case Start.Headshot:
      return "headshot"
    case Start.PowerUp:
      return "power-up"
    case Start.Knife:
      return "knife"
    case Start.Door:
      return "door"
    case Start.Clothing:
      return "clothing"
    case Start.Gear:
      return "gear"
    case Start.MenuMove:
      return "menu move"
    case Start.MenuSelect:
      return "menu select"
    default:
      return "menu back"
  }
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

/** Whether a sound is whole, in range and 0 at both ends, with no click at either. */
const clean = (xs: readonly f32[]): boolean => {
  const n = toI32(xs.length)
  const peak = peakOf(xs)
  return (
    n > 0 &&
    badSamples(xs) === 0 &&
    peak <= 0.95 &&
    sampleAt(xs, 0) === 0.0 &&
    sampleAt(xs, n - 1) === 0.0 &&
    Math.abs(sampleAt(xs, 1)) <= START_CLICK * peak &&
    clickSize(xs, 0, 16) <= START_CLICK * peak &&
    clickSize(xs, n - 48, n) <= END_CLICK * peak
  )
}

/** Whether a sound is in range and 0 at both ends, at any rate at all. */
const safe = (xs: readonly f32[]): boolean =>
  xs.length > 0 && badSamples(xs) === 0 && peakOf(xs) <= 0.95 && sampleAt(xs, 0) === 0.0 && sampleAt(xs, toI32(xs.length) - 1) === 0.0

/** The pitch of a tone made at `rate` from `from` to `to` seconds, in Hz, by counting where it climbs through 0. */
const pitchAt = (xs: readonly f32[], rate: i32, from: f64, to: f64): f64 => {
  let climbs: f64 = 0.0
  const end = toI32(to * toF64(rate))
  for (let i: i32 = toI32(from * toF64(rate)); i < end; i++) {
    if (sampleAt(xs, i) <= 0.0 && sampleAt(xs, i + 1) > 0.0) {
      climbs += 1.0
    }
  }
  return climbs / (to - from)
}

/** `pitchAt` for a tone made at `RATE`. */
const pitchIn = (xs: readonly f32[], from: f64, to: f64): f64 => pitchAt(xs, RATE, from, to)

/** The loudness from `from` to `to` seconds, in dB. */
const loudIn = (xs: readonly f32[], from: f64, to: f64): f64 => loudnessDb(xs, toI32(from * toF64(RATE)), toI32(to * toF64(RATE)))

/** How loud a sound has to be to be there at all, in dB. Silence is far below it. */
const HEARD_DB: f64 = -40.0

/** The loudest sample from `from` to `to` seconds. */
const peakIn = (xs: readonly f32[], from: f64, to: f64): f64 => {
  let peak: f64 = 0.0
  const end = toI32(to * toF64(RATE))
  for (let i: i32 = toI32(from * toF64(RATE)); i < end; i++) {
    peak = Math.max(peak, Math.abs(sampleAt(xs, i)))
  }
  return peak
}

const seconds = (xs: readonly f32[]): f64 => toF64(xs.length) / toF64(RATE)

/** How much louder what is above `split` Hz is than what is below it, in dB, over the whole sound. */
const tilt = (xs: readonly f32[], split: f64): f64 => {
  const padded = new Array<f32>(65536)
  padded.fill(0.0)
  for (let i: i32 = 0; i < toI32(xs.length) && i < toI32(padded.length) - 30000; i++) {
    const to = i + 30000
    if (to >= 0 && to < toI32(padded.length)) {
      padded[to] = toF32(sampleAt(xs, i))
    }
  }
  const power = spectrum(padded, 0)
  return bandDb(power, RATE, split, 20000.0) - bandDb(power, RATE, 20.0, split)
}

/** The seeds a sound can be asked for by: small, far apart, negative and the ends. */
const manySeeds = (): i32[] => [0, 1, 9, 1025, 65537, -1, -2, 2147483647, -2147483648]

/** Whether every sound of a row differs from every other. */
const allDiffer = (row: readonly f32[][]): boolean => {
  for (let a: i32 = 0; a < toI32(row.length); a++) {
    for (let b: i32 = 0; b < a && b < toI32(row.length); b++) {
      if (same(row[a], row[b])) {
        return false
      }
    }
  }
  return true
}

/** The spectrum of a sound of any length. Only the first 0.7 seconds of a longer one are measured. */
const wholeSpectrum = (xs: readonly f32[]): f64[] => {
  const padded = new Array<f32>(65536)
  padded.fill(0.0)
  // `spectrum` hears the middle of what it is given best, so the sound starts there.
  let to: i32 = 30000
  for (const x of xs) {
    if (to >= 0 && to < toI32(padded.length)) {
      padded[to] = x
      to++
    }
  }
  return spectrum(padded, 0)
}

const decibels = (x: f64): f64 => (10.0 * Math.log(x)) / Math.log(10.0)

/** The brightness of a sound: its slope beside its level, as the pitch of a sine that has it, in Hz. */
const brightness = (xs: readonly f32[]): f64 => {
  let level: f64 = 0.0
  let slope: f64 = 0.0
  let before: f64 = 0.0
  for (const x of xs) {
    const now = toF64(x)
    level += now * now
    slope += (now - before) * (now - before)
    before = now
  }
  return level > 0.0 ? (Math.sqrt(slope / level) * toF64(RATE)) / 6.283185307179586 : 0.0
}

/**
 * What a sound is made of: its level in each of the six bands beside all of
 * them, its length and its peak, how dense it is for that peak, and how much
 * of it is in its first and its second half. Every one is in dB.
 */
const traits = (xs: readonly f32[]): f64[] => {
  const power = wholeSpectrum(xs)
  const all = bandDb(power, RATE, 20.0, 20000.0)
  const got: f64[] = []
  for (let i: i32 = 0; i < 6 && i + 1 < toI32(EDGES.length); i++) {
    got.push(bandDb(power, RATE, EDGES[i], EDGES[i + 1]) - all)
  }
  const long = seconds(xs)
  const whole = loudIn(xs, 0.0, long)
  got.push(decibels(long))
  got.push(2.0 * decibels(peakOf(xs)))
  got.push(whole - 2.0 * decibels(peakOf(xs)))
  got.push(loudIn(xs, 0.0, 0.25 * long) - whole)
  got.push(loudIn(xs, 0.5 * long, long) - whole)
  return got
}

/** What each named sound is made of, in the order of `starts`: the mean of its traits over the seeds. */
const named = (): f64[][] => [
  [-40.0, -30.54, -14.0, -2.0, -6.48, -10.14, -5.51, -6.02, -12.24, 5.82, -27.17],
  [-1.41, -17.06, -14.12, -10.28, -9.91, -16.68, 2.22, -0.45, -11.76, 5.81, -26.18],
  [-23.28, -0.92, -10.38, -12.14, -16.2, -20.41, -6.36, -7.96, -5.66, 5.46, -25.4],
  [-40.0, -40.0, -6.3, -5.41, -9.29, -14.05, -4.42, -7.96, -6.61, 5.71, -26.71],
  [-3.78, -3.52, -13.38, -13.18, -15.43, -25.35, -6.99, -1.94, -15.33, 6.0, -40.0],
  [-40.0, -40.0, -39.41, 0.0, -12.12, -10.43, -12.92, -7.96, -17.17, 5.87, -27.09],
  [-4.89, -7.07, -15.98, -6.04, -16.97, -19.32, -5.21, -1.41, -15.17, 5.97, -31.33],
  [-40.0, -10.75, -1.58, -7.77, -23.69, -35.62, -0.94, -6.94, -8.46, 3.7, -18.42],
  [-37.3, -29.96, -14.44, -5.31, -3.01, -7.89, -6.57, -6.02, -17.61, 3.71, -22.58],
  [-1.42, -7.07, -12.17, -19.63, -29.75, -40.0, -4.74, -1.94, -16.89, 5.81, -34.79],
  [-39.55, -19.12, -7.27, -2.85, -5.97, -16.65, -4.1, -13.98, -16.68, 3.19, -6.08],
  [-28.69, -22.09, -16.76, -1.55, -6.71, -12.66, -3.77, -9.12, -20.41, 4.1, -7.46],
  [-31.67, -20.66, 0.0, -17.66, -27.05, -38.39, -12.92, -12.04, -15.52, 5.87, -26.88],
  [-40.0, -32.35, 0.0, -16.26, -25.11, -37.69, -6.97, -9.12, -10.5, 5.56, -25.82],
  [-40.0, -26.24, 0.0, -19.03, -27.12, -39.09, -7.42, -10.46, -10.16, 5.41, -25.2],

]

/** What every named sound promises. */
const testNamed = (t: Suite): void => {
  const rows = named()
  const all = starts()
  for (let at: i32 = 0; at < toI32(all.length); at++) {
    const start = all[at]
    const name = startName(start)
    const effect = new Effect(start)
    let whole = true
    let levelled = true
    let repeats = true
    let differ = true
    let last: f32[] = []
    const sum: f64[] = []
    for (let seed: i32 = 0; seed < SEEDS; seed++) {
      const xs = effect.render(RATE, seed)
      whole = whole && clean(xs)
      levelled = levelled && Math.abs(peakOf(xs) - effect.level) < 0.00001
      repeats = repeats && same(xs, new Effect(start).render(RATE, seed))
      differ = differ && !same(xs, last)
      last = xs
      const row = traits(xs)
      for (let i: i32 = 0; i < toI32(row.length); i++) {
        if (i < toI32(sum.length)) {
          sum[i] = sum[i] + row[i]
        } else {
          sum.push(row[i])
        }
      }
    }
    t.ok(`${name}: in range, and no click at either end`, whole)
    t.ok(`${name}: as loud as its level`, levelled)
    t.ok(`${name}: the same seed is the same sound`, repeats)
    t.ok(`${name}: another seed is another sound`, differ)
    t.ok(`${name}: clean at 8,000 samples a second too`, safe(effect.render(8000, 1)))
    const want: readonly f64[] = at < toI32(rows.length) ? rows[at] : []
    let wrong = sum.length === want.length ? "" : "a trait is missing"
    for (let i: i32 = 0; i < toI32(sum.length) && i < toI32(want.length); i++) {
      // Nobody hears a band 40 dB under the rest, so it may lie anywhere down there.
      const got = Math.max(sum[i] / toF64(SEEDS), -40.0)
      const limit = i < 6 ? BAND_DB : TRAIT_DB
      if (!(Math.abs(got - Math.max(want[i], -40.0)) <= limit)) {
        wrong = `${wrong} trait ${i} is ${got}, not ${want[i]};`
      }
    }
    if (wrong === "") {
      t.pass(`${name}: made of what it should be`)
    } else {
      t.fail(`${name}: made of what it should be`, wrong)
    }
  }
}

/** Each named sound is recognisably what it is called, for every seed. */
const testCharacter = (t: Suite): void => {
  let laser = true
  let jump = true
  let pickup = true
  let powerUp = true
  let select = true
  let back = true
  let move = true
  let blast = true
  let marker = true
  let door = true
  let gear = true
  let knife = true
  let clothing = true
  let headshot = true
  for (let seed: i32 = 0; seed < SEEDS; seed++) {
    const shot = new Effect(Start.Laser).render(RATE, seed)
    laser = laser && pitchIn(shot, 0.0, 0.02) > 3.0 * pitchIn(shot, 0.15, 0.2)
    const leap = new Effect(Start.Jump).render(RATE, seed)
    jump = jump && pitchIn(leap, 0.12, 0.17) > 1.8 * pitchIn(leap, 0.0, 0.03)
    const coin = new Effect(Start.Pickup).render(RATE, seed)
    pickup = pickup && pitchIn(coin, 0.1, 0.15) > 1.25 * pitchIn(coin, 0.01, 0.06)
    const up = new Effect(Start.PowerUp).render(RATE, seed)
    powerUp = powerUp && pitchIn(up, 0.4, 0.5) > 3.5 * pitchIn(up, 0.0, 0.05)
    const yes = new Effect(Start.MenuSelect).render(RATE, seed)
    select = select && pitchIn(yes, 0.06, 0.1) > 1.3 * pitchIn(yes, 0.0, 0.045)
    const step = new Effect(Start.MenuMove).render(RATE, seed)
    const first = pitchOf(wholeSpectrum(step), RATE, 300.0, 3000.0)
    move = move && seconds(step) < 0.1 && first > 640.0 && first < 680.0
    const no = new Effect(Start.MenuBack).render(RATE, seed)
    back = back && pitchIn(no, 0.06, 0.1) < 0.8 * pitchIn(no, 0.0, 0.045)
    const boom = new Effect(Start.Explosion).render(RATE, seed)
    blast = blast && seconds(boom) > 1.2 && tilt(boom, 400.0) < 0.0
    const tick = new Effect(Start.HitMarker).render(RATE, seed)
    marker = marker && seconds(tick) < 0.08 && tilt(tick, 1000.0) > 10.0
    const once = new Effect(Start.Door)
    once.times = 1
    const shut = new Effect(Start.Door).render(RATE, seed)
    // The latch: louder after a gap than a door that only slams.
    const slam = once.render(RATE, seed)
    door = door && loudIn(shut, 0.085, 0.12) - loudIn(shut, 0.0, 0.05) > loudIn(slam, 0.085, 0.12) - loudIn(slam, 0.0, 0.05) + 3.0
    gear = gear && seconds(new Effect(Start.Gear).render(RATE, seed)) > 0.25
    const cut = new Effect(Start.Knife).render(RATE, seed)
    knife = knife && tilt(cut, 900.0) > 6.0 && peakIn(cut, 0.0, 0.01) < 0.5 * peakOf(cut)
    const cloth = new Effect(Start.Clothing).render(RATE, seed)
    clothing = clothing && peakOf(cloth) < 0.25 && peakIn(cloth, 0.0, 0.01) < 0.5 * peakOf(cloth)
    const head = new Effect(Start.Headshot).render(RATE, seed)
    headshot = headshot && tilt(head, 1000.0) > tilt(new Effect(Start.Hit).render(RATE, seed), 1000.0)
  }
  t.ok("laser: falls", laser)
  t.ok("jump: rises", jump)
  t.ok("pickup: its second note is higher", pickup)
  t.ok("power-up: climbs two octaves", powerUp)
  t.ok("menu select: rises", select)
  t.ok("menu move: the first note of menu select, and short", move)
  t.ok("menu back: falls", back)
  t.ok("explosion: long and low", blast)
  t.ok("hit marker: short and high", marker)
  t.ok("door: the latch follows the slam", door)
  t.ok("gear: a run of small sounds", gear)
  t.ok("knife: bright, and swells", knife)
  t.ok("clothing: quiet, and swells", clothing)
  t.ok("headshot: brighter than a hit", headshot)
}

/** A plain steady tone that no seed moves, to change one thing of at a time. */
const plain = (): Effect => {
  const effect = new Effect(Start.MenuMove)
  effect.shape = Shape.Sine
  effect.level = 0.5
  effect.attack = 0.0
  effect.hold = 0.4
  effect.fall = 0.1
  effect.hz = 500.0
  effect.hzTo = 500.0
  effect.vary = 0.0
  return effect
}

/** A plain hiss, and nothing else. */
const plainHiss = (): Effect => {
  const effect = plain()
  effect.tone = 0.0
  effect.hiss = 1.0
  effect.hissLow = 100.0
  effect.hissHigh = 8000.0
  effect.hissTo = 8000.0
  return effect
}

/** The name of a shape, for the report. */
const shapeName = (shape: Shape): string =>
  shape === Shape.Sine ? "sine" : shape === Shape.Triangle ? "triangle" : shape === Shape.Square ? "square" : "saw"

/** How loud `effect` at `rate` is from `low` to `high` Hz beside from 1,000 to 3,000 Hz, in dB. */
const between = (effect: Effect, rate: i32, low: f64, high: f64): f64 => {
  const power = wholeSpectrum(effect.render(rate, 1))
  return bandDb(power, rate, low, high) - bandDb(power, rate, 1000.0, 3000.0)
}

/** Drives from hardly any to a lot. */
const DRIVES: readonly f64[] = [1.0, 2.0, 3.0, 5.0, 8.0]

/** Every sound `effect` makes, one for each of `manySeeds`. */
const everySeed = (effect: Effect): f32[][] => {
  const all: f32[][] = []
  for (const seed of manySeeds()) {
    all.push(effect.render(RATE, seed))
  }
  return all
}

/** Whether the least and the most of `xs` are within `share` of `middle`, and at least `share` of it apart. */
const spread = (xs: readonly f64[], middle: f64, share: f64): boolean => {
  let least: f64 = INFINITE
  let most: f64 = 0.0
  for (const x of xs) {
    least = Math.min(least, x)
    most = Math.max(most, x)
  }
  return least >= middle * (1.0 - share) && most <= middle * (1.0 + share) && most - least >= middle * share
}

/** What a seed moves: by `vary` the pitches and the times, and by itself all that is hiss, struck or rubbed. */
const testSeeds = (t: Suite): void => {
  const airy = plainHiss()
  t.ok("a seed: is a hiss of its own, whatever vary is", allDiffer(everySeed(airy)))
  const hit = plain()
  hit.tone = 0.0
  hit.struck = 0.6
  t.ok("a seed: is a blow of its own, whatever vary is", allDiffer(everySeed(hit)))
  hit.struck = 0.0
  hit.rubbed = 0.6
  t.ok("a seed: is a scrape of its own, whatever vary is", allDiffer(everySeed(hit)))
  const tone = plain()
  tone.vary = 0.4
  t.ok("a seed: is a tone of its own, if vary is more than 0", allDiffer(everySeed(tone)))

  const pair = plain()
  pair.vary = 0.4
  pair.hold = 0.02
  pair.fall = 0.02
  pair.times = 2
  pair.gap = 0.3
  pair.again = 1.0
  airy.hissLow = 10.0
  airy.hissHigh = 1000.0
  airy.hissTo = 1000.0
  const fixed = brightness(airy.render(RATE, 1))
  airy.vary = 0.4
  const lengths: f64[] = []
  const gaps: f64[] = []
  const pitches: f64[] = []
  const heights: f64[] = []
  for (let seed: i32 = 0; seed < 24; seed++) {
    const one = tone.render(RATE, seed)
    lengths.push(seconds(one))
    pitches.push(pitchIn(one, 0.02, 0.2))
    heights.push(brightness(airy.render(RATE, seed)))
    const two = pair.render(RATE, seed)
    let from: i32 = 2880
    while (from < toI32(two.length) && sampleAt(two, from) === 0.0) {
      from++
    }
    gaps.push(toF64(from) / toF64(RATE))
  }
  t.ok("vary: moves the length", spread(lengths, 0.5, 0.41))
  t.ok("vary: moves the pitch of a tone", spread(pitches, 500.0, 0.42))
  t.ok("vary: moves the gap", spread(gaps, 0.3, 0.41))
  t.ok("vary: moves the pitch of a hiss", spread(heights, fixed, 0.5))

  // Both of these change half way through the sound, so they do so at every length, and at every pitch.
  const tune = plain()
  tune.vary = 0.4
  tune.notes = [1.0, 2.0]
  tune.noteSeconds = 0.25
  const glide = plain()
  glide.vary = 0.4
  glide.hzTo = 1000.0
  glide.slide = 0.25
  // Only the bottom of this hiss moves what is below 1,000 Hz.
  const thin = plainHiss()
  thin.vary = 0.4
  thin.hissLow = 4000.0
  thin.hissHigh = 20000.0
  thin.hissTo = 20000.0
  // The last note is full until it falls, and the shortest falls are under a hundredth of a second.
  const brief = plain()
  brief.vary = 0.5
  brief.hz = 4000.0
  brief.hzTo = 4000.0
  brief.hold = 0.05
  brief.fall = 0.01
  let steps = true
  let glides = true
  let full = true
  let least: f64 = INFINITE
  let most: f64 = -INFINITE
  for (let seed: i32 = 0; seed < 24; seed++) {
    const two = tune.render(RATE, seed)
    const long = seconds(two)
    const second = pitchIn(two, 0.52 * long, 0.75 * long) / pitchIn(two, 0.25 * long, 0.48 * long)
    steps = steps && second > 1.9 && second < 2.1
    const slid = glide.render(RATE, seed)
    const whole = seconds(slid)
    const there = pitchIn(slid, 0.52 * whole, 0.75 * whole)
    const nearly = pitchIn(slid, 0.36 * whole, 0.48 * whole) / there
    const start = pitchIn(slid, 0.0, 0.1 * whole) / there
    glides = glides && nearly > 0.75 && nearly < 0.92 && start > 0.5 && start < 0.68
    const power = wholeSpectrum(thin.render(RATE, seed))
    const under = bandDb(power, RATE, 20.0, 1000.0) - bandDb(power, RATE, 20.0, 20000.0)
    least = Math.min(least, under)
    most = Math.max(most, under)
    const last = brief.render(RATE, seed)
    full = full && peakIn(last, 0.8 * seconds(last), 0.83 * seconds(last)) > 0.97 * peakOf(last)
  }
  t.ok("vary: moves the length of a note with the length", steps)
  t.ok("vary: moves both ends of a slide, and its time with the length", glides)
  t.ok("vary: moves the bottom of a hiss", most - least > 8.0)
  t.ok("vary: the hold is full to its end", full)
}

/** What a named sound leaves alone is what the reference prints for it, there to be turned up. */
const testDefaults = (t: Suite): void => {
  const airy = new Effect(Start.Clothing)
  t.ok(
    "left alone: the tone",
    airy.tone === 0.0 && airy.hz === 440.0 && airy.hzTo === 440.0 && airy.slide === 0.0 && airy.noteSeconds === 0.07,
  )
  t.ok("left alone: the waver", airy.waver === 0.0 && airy.waverHz === 6.0)
  t.ok("left alone: the blow, the scrape and the drive", airy.struck === 0.0 && airy.rubbed === 0.0 && airy.size === 0.3 && airy.drive === 0.0)
  const toned = new Effect(Start.MenuMove)
  t.ok("left alone: the hiss", toned.hiss === 0.0 && toned.hissLow === 300.0 && toned.hissHigh === 6000.0 && toned.hissTo === 6000.0)
  t.ok("left alone: the repeats", toned.times === 1 && toned.gap === 0.1 && toned.again === 0.6)
  t.ok("left alone: the swell and the hold", toned.attack === 0.001 && toned.hold === 0.0)
  t.ok("left alone: what a seed moves", new Effect(Start.Pickup).vary === 0.05)
}

/** What each field of an `Effect` does. */
const testFields = (t: Suite): void => {
  const steady = plain().render(RATE, 1)
  t.nearF64("plain: its pitch", pitchIn(steady, 0.1, 0.3), 500.0, 5.0)
  t.nearF64("plain: as long as its hold and fall", seconds(steady), 0.5, 0.001)
  // The fall alone would leave a thousandth of the level here, cut off in one step.
  t.ok("plain: slopes to nothing over its last hundredth of a second", peakIn(steady, 0.499, 0.5) < 0.0001)
  t.ok("vary: at 0 no seed moves a tone", same(steady, plain().render(RATE, 2)))
  const varied = plain()
  varied.vary = 0.5
  let lowest: f64 = INFINITE
  let highest: f64 = 0.0
  for (let seed: i32 = 0; seed < 32; seed++) {
    const hz = pitchIn(varied.render(RATE, seed), 0.02, 0.2)
    lowest = Math.min(lowest, hz)
    highest = Math.max(highest, hz)
  }
  t.ok("vary: 0.5 moves the pitch by up to half either way", lowest >= 240.0 && lowest < 350.0 && highest > 650.0 && highest <= 760.0)

  const quieter = plain()
  quieter.level = 0.125
  t.nearF64("level: the loudest sample", peakOf(quieter.render(RATE, 1)), 0.125, 0.00001)
  const swelling = plain()
  swelling.attack = 0.2
  const swell = swelling.render(RATE, 1)
  t.nearF64("attack: half way up", peakIn(swell, 0.098, 0.102), 0.25, 0.01)
  t.nearF64("attack: then full", peakIn(swell, 0.21, 0.3), 0.5, 0.001)
  const held = plain()
  held.hold = 0.8
  t.nearF64("hold: still full", peakIn(held.render(RATE, 1), 0.7, 0.79), 0.5, 0.001)
  const falling = plain()
  falling.hold = 0.0
  falling.fall = 1.0
  const fall = falling.render(RATE, 1)
  t.nearF64("fall: 30 dB down half way", loudIn(fall, 0.49, 0.51) - loudIn(fall, 0.0, 0.02), -29.4, 1.0)

  const higher = plain()
  higher.hz = 800.0
  const steadier = higher.render(RATE, 1)
  t.nearF64("hz: with no slide, the pitch all through", pitchIn(steadier, 0.0, 0.2), 800.0, 5.0)
  t.nearF64("hz: still there at the end", pitchIn(steadier, 0.2, 0.4), 800.0, 5.0)
  higher.hzTo = 3000.0
  t.ok("hzTo: does nothing with no slide", same(steadier, higher.render(RATE, 1)))
  higher.slide = 0.4
  t.nearF64("hz: where a slide starts", pitchIn(higher.render(RATE, 1), 0.0, 0.01), 800.0, 101.0)

  const sliding = plain()
  sliding.hzTo = 2000.0
  sliding.slide = 0.2
  const slid = sliding.render(RATE, 1)
  t.nearF64("slide: half way it is half the octaves up", pitchIn(slid, 0.08, 0.12), 1000.0, 40.0)
  t.nearF64("hzTo: where it ends", pitchIn(slid, 0.21, 0.4), 2000.0, 15.0)
  const wavering = plain()
  wavering.waver = 0.2
  wavering.waverHz = 5.0
  const wavered = wavering.render(RATE, 1)
  t.nearF64("waver: the top of the first swing", pitchIn(wavered, 0.04, 0.06), 600.0, 51.0)
  t.nearF64("waver: the bottom of it", pitchIn(wavered, 0.14, 0.16), 400.0, 51.0)
  const tune = plain()
  tune.notes = [1.0, 2.0, 3.0]
  tune.noteSeconds = 0.1
  const tuned = tune.render(RATE, 1)
  t.nearF64("notes: the first", pitchIn(tuned, 0.0, 0.1), 500.0, 11.0)
  t.nearF64("notes: the second", pitchIn(tuned, 0.11, 0.19), 1000.0, 13.0)
  t.nearF64("notes: the last stays", pitchIn(tuned, 0.21, 0.39), 1500.0, 7.0)

  const bright = plain()
  const shapes: f64[] = []
  for (const shape of [Shape.Sine, Shape.Triangle, Shape.Square, Shape.Saw]) {
    bright.shape = shape
    shapes.push(tilt(bright.render(RATE, 1), 750.0))
  }
  let brighter: f64 = -INFINITE
  let climbing = true
  for (const now of shapes) {
    climbing = climbing && now > brighter + 1.0
    brighter = now
  }
  t.ok("shape: sine, triangle, square and saw are each brighter than the last", climbing)

  const airy = tilt(plainHiss().render(RATE, 1), 2000.0)
  const high = plainHiss()
  high.hissLow = 4000.0
  t.ok("hissLow: takes away what is below it", tilt(high.render(RATE, 1), 2000.0) > airy + 10.0)
  const dull = plainHiss()
  dull.hissHigh = 500.0
  dull.hissTo = 500.0
  t.ok("hissHigh and hissTo: take away what is above them", tilt(dull.render(RATE, 1), 2000.0) < airy - 10.0)
  const closing = plainHiss()
  closing.hissTo = 200.0
  const closed = closing.render(RATE, 1)
  const closedTo = loudIn(closed, 0.3, 0.4)
  t.ok("hissTo: it closes as it goes, and is still heard", closedTo < loudIn(closed, 0.0, 0.1) - 6.0 && closedTo > HEARD_DB)

  const both = plain()
  both.hiss = 1.0
  t.ok("hiss: beside a tone", tilt(both.render(RATE, 1), 1000.0) > tilt(steady, 1000.0) + 20.0)
  both.hiss = 0.0
  both.struck = 0.8
  const struck = both.render(RATE, 1)
  t.ok("struck: rings on under its own fall", seconds(struck) > seconds(steady) + 0.1)
  both.size = 0.1
  t.ok("size: a smaller thing is another sound", !same(struck, both.render(RATE, 1)))
  both.size = 0.3
  both.material = Material.Wood
  t.ok("material: wood is another sound", !same(struck, both.render(RATE, 1)))
  both.struck = 0.0
  both.rubbed = 0.8
  t.ok("rubbed: beside a tone", tilt(both.render(RATE, 1), 1000.0) > tilt(steady, 1000.0) + 10.0)

  // Each is mixed in at its own level: a tenth is 20 dB down.
  const mix = plainHiss()
  mix.hissLow = 4000.0
  mix.tone = 1.0
  const even = tilt(mix.render(RATE, 1), 1500.0)
  mix.hiss = 0.1
  t.nearF64("hiss: a tenth of it is 20 dB less", tilt(mix.render(RATE, 1), 1500.0), even - 20.0, 0.5)
  mix.hiss = 1.0
  mix.tone = 0.1
  t.nearF64("tone: a tenth of it is 20 dB less", tilt(mix.render(RATE, 1), 1500.0), even + 20.0, 0.5)

  for (const rub of [false, true]) {
    const name = rub ? "rubbed" : "struck"
    const touched = (beside: f64, force: f64, material: Material, size: f64): f32[] => {
      const effect = plain()
      effect.tone = beside
      effect.struck = rub ? 0.0 : force
      effect.rubbed = rub ? force : 0.0
      effect.material = material
      effect.size = size
      return effect.render(RATE, 3)
    }
    const soft = touched(1.0, 0.1, Material.Metal, 0.3)
    const firm = touched(1.0, 1.0, Material.Metal, 0.3)
    t.ok(`${name}: more is louder beside a tone`, tilt(firm, 1500.0) > tilt(soft, 1500.0) + 8.0)
    const alone = touched(0.0, 1.0, Material.Metal, 0.3)
    t.ok(`${name}: more is brighter`, brightness(alone) > 1.3 * brightness(touched(0.0, 0.1, Material.Metal, 0.3)))
    t.ok(`${name}: a bigger thing is duller`, brightness(touched(0.0, 1.0, Material.Metal, 3.0)) < 0.8 * brightness(alone))
    t.ok(`${name}: a body is duller than metal`, brightness(touched(0.0, 1.0, Material.Body, 0.3)) < 0.5 * brightness(alone))
  }
  const long = plain()
  long.tone = 0.0
  long.rubbed = 1.0
  long.hold = 5.0
  long.attack = 4.9
  const rubs = long.render(RATE, 1)
  let quietest: f64 = INFINITE
  // Past the swell every part of it is as loud as the rest, so a rub that stops early leaves silence somewhere.
  for (let from: f64 = 5.0; from < 9.88; from += 0.05) {
    quietest = Math.min(quietest, loudIn(rubs, from, from + 0.05))
  }
  t.ok("rubbed: heard to the end of a long sound", quietest > HEARD_DB)

  const thick = plainHiss()
  let denser = true
  let dense = loudIn(thick.render(RATE, 1), 0.0, 0.4)
  for (const drive of DRIVES) {
    thick.drive = drive
    const now = loudIn(thick.render(RATE, 1), 0.0, 0.4)
    denser = denser && now > dense + 0.4
    dense = now
  }
  t.ok("drive: every step up is denser for the same peak", denser)
  thick.drive = 8.0
  t.ok("drive: denser for the same peak", loudIn(thick.render(RATE, 1), 0.0, 0.4) > loudIn(plainHiss().render(RATE, 1), 0.0, 0.4) + 3.0)

  const echo = plain()
  echo.hold = 0.03
  echo.fall = 0.05
  echo.times = 3
  echo.gap = 0.2
  echo.again = 0.5
  const echoed = echo.render(RATE, 1)
  t.nearF64("times and gap: how long it is", seconds(echoed), 0.48, 0.001)
  t.nearF64("again: the second time", peakIn(echoed, 0.2, 0.28), 0.25, 0.001)
  t.nearF64("again: the third time", peakIn(echoed, 0.4, 0.48), 0.125, 0.001)
  t.nearF64("gap: silence between them", peakIn(echoed, 0.09, 0.19), 0.0, 0.0)
}

/** How many fields `spoil` can set: every one of `Effect` that is a number. */
const FIELDS: i32 = 24

/** Set field number `which` of `effect` to `x`. */
const spoil = (effect: Effect, which: i32, x: f64): void => {
  switch (which) {
    case 0:
      effect.level = x
      break
    case 1:
      effect.attack = x
      break
    case 2:
      effect.hold = x
      break
    case 3:
      effect.fall = x
      break
    case 4:
      effect.tone = x
      break
    case 5:
      effect.hz = x
      break
    case 6:
      effect.hzTo = x
      break
    case 7:
      effect.slide = x
      break
    case 8:
      effect.waver = x
      break
    case 9:
      effect.waverHz = x
      break
    case 10:
      effect.noteSeconds = x
      break
    case 11:
      effect.hiss = x
      break
    case 12:
      effect.hissLow = x
      break
    case 13:
      effect.hissHigh = x
      break
    case 14:
      effect.hissTo = x
      break
    case 15:
      effect.struck = x
      break
    case 16:
      effect.rubbed = x
      break
    case 17:
      effect.size = x
      break
    case 18:
      effect.gap = x
      break
    case 19:
      effect.again = x
      break
    case 20:
      effect.drive = x
      break
    case 21:
      effect.vary = x
      break
    case 22:
      effect.notes = [x, 1.0, x]
      break
    default:
      effect.times = x > 0.0 ? 2147483647 : -2147483647
      break
  }
}

/** An effect with everything in it at once, so that no field is out of use. */
const everything = (): Effect => {
  const effect = new Effect(Start.Headshot)
  effect.rubbed = 0.5
  effect.waver = 0.1
  effect.notes = [1.0, 1.5]
  effect.times = 2
  effect.fall = 0.1
  return effect
}

/** The least and the most each field counts as, in the order of `spoil`, and what a number that is not one does. */
const limits = (): f64[][] => [
  [0.0, 0.95, 0.0],
  [0.0, 5.0, 0.0],
  [0.0, 5.0, 0.0],
  [0.01, 10.0, 0.01],
  [0.0, 1.0, 0.0],
  [1.0, 20000.0, 1.0],
  [1.0, 20000.0, 1.0],
  [0.0, 10.0, 0.0],
  [0.0, 0.5, 0.0],
  [0.0, 100.0, 0.0],
  [0.005, 5.0, 0.005],
  [0.0, 1.0, 0.0],
  [10.0, 20000.0, 10.0],
  [10.0, 20000.0, 10.0],
  [10.0, 20000.0, 10.0],
  [0.0, 1.0, 0.0],
  [0.0, 1.0, 0.0],
  [0.01, 10.0, 0.3],
  [0.0, 2.0, 0.0],
  [0.0, 1.0, 0.0],
  [0.0, 100.0, 0.0],
  [0.0, 0.5, 0.0],
  [0.01, 100.0, 1.0],
]

/** `everything`, long enough for its last note, with field `which` set to `x`. */
const having = (which: i32, x: f64): f32[] => {
  const effect = everything()
  effect.gap = 0.02
  effect.hold = which === 10 ? 5.0 : 0.05
  effect.attack = 0.01
  // A note at 100 times the pitch is only heard if the pitch is low.
  effect.hz = which === 22 ? 100.0 : effect.hz
  effect.hzTo = which === 22 ? 100.0 : effect.hzTo
  spoil(effect, which, x)
  return effect.render(RATE, 3)
}

/** The rate sets how many samples there are, and moves no pitch and no time. */
const testRates = (t: Suite): void => {
  for (const shape of [Shape.Sine, Shape.Triangle, Shape.Square, Shape.Saw]) {
    const sliding = plain()
    sliding.shape = shape
    sliding.hzTo = 2000.0
    sliding.slide = 0.2
    const slid = sliding.render(HALF, 1)
    const name = shapeName(shape)
    t.nearF64(`half the rate: a ${name} is half way up its slide in the same time`, pitchAt(slid, HALF, 0.08, 0.12), 1000.0, 40.0)
    t.nearF64(`half the rate: a ${name} ends at the same pitch`, pitchAt(slid, HALF, 0.21, 0.4), 2000.0, 15.0)
  }
  const tune = plain()
  tune.notes = [1.0, 2.0, 3.0]
  tune.noteSeconds = 0.1
  t.nearF64("half the rate: the second note comes at the same time", pitchAt(tune.render(HALF, 1), HALF, 0.11, 0.19), 1000.0, 13.0)

  const hiss = plainHiss()
  hiss.hissLow = 2000.0
  t.nearF64("half the rate: hissLow is the same pitch", between(hiss, HALF, 500.0, 1000.0), between(hiss, RATE, 500.0, 1000.0), 1.5)
  hiss.hissLow = 100.0
  hiss.hissHigh = 1000.0
  hiss.hissTo = 1000.0
  t.nearF64("half the rate: hissHigh is the same pitch", between(hiss, HALF, 3000.0, 5000.0), between(hiss, RATE, 3000.0, 5000.0), 1.5)

  for (const rub of [false, true]) {
    const touch = plain()
    touch.tone = 0.0
    touch.material = Material.Glass
    touch.struck = rub ? 0.0 : 0.6
    touch.rubbed = rub ? 0.6 : 0.0
    const usual = touch.render(RATE, 1)
    const half = touch.render(HALF, 1)
    const name = rub ? "rubbed" : "struck"
    t.nearF64(`half the rate: ${name} is the same pitch`, between(touch, HALF, 100.0, 1000.0), between(touch, RATE, 100.0, 1000.0), 2.0)
    t.nearF64(`half the rate: ${name} is as long`, toF64(half.length) / toF64(HALF), seconds(usual), 0.001)
  }
}

/** Every field is held to its own range, and the whole of that range is in use. */
const testLimits = (t: Suite): void => {
  const ranges = limits()
  for (let which: i32 = 0; which < toI32(ranges.length); which++) {
    const row = ranges[which]
    if (row.length !== 3) {
      t.fail(`field ${which}: its range`, "not written down")
      continue
    }
    const low = row[0]
    const high = row[1]
    const other = row[2]
    const least = having(which, low)
    const most = having(which, high)
    t.ok(`field ${which}: held to ${low} from below`, same(having(which, low * 0.5 - 0.001), least) && same(having(which, -3.0), least))
    t.ok(`field ${which}: ${low} is in reach`, !same(having(which, low > 0.0 ? low * 1.5 : high * 0.0001), least))
    t.ok(`field ${which}: held to ${high} from above`, same(having(which, high * 1.1), most) && same(having(which, high * 100.0), most))
    t.ok(`field ${which}: ${high} is in reach`, !same(having(which, high * 0.95), most))
    t.ok(`field ${which}: not a number is ${other}`, same(having(which, NAN), having(which, other)))
  }
  const again = (times: i32): f32[] => {
    const effect = everything()
    effect.gap = 0.02
    effect.times = times
    return effect.render(8000, 3)
  }
  t.ok("times: held to 1 from below", same(again(0), again(1)) && same(again(-2147483648), again(1)) && !same(again(2), again(1)))
  t.ok("times: held to 32 from above", same(again(33), again(32)) && same(again(2147483647), again(32)) && !same(again(31), again(32)))
  const at = (rate: i32): f32[] => plain().render(rate, 1)
  t.ok("rate: 1,000 to 1,000,000 are as asked", at(1000).length < 520 && at(1000).length > 480 && at(1000000).length > 499000)
  t.ok("rate: any other is 48,000", same(at(999), at(RATE)) && same(at(1000001), at(RATE)) && same(at(-48000), at(RATE)))
  const square = plain()
  square.shape = Shape.Square
  square.hz = 100.0
  const slow = square.render(1000, 1)
  t.ok("attack: a slope even at 1,000 samples a second", Math.abs(sampleAt(slow, 1)) <= 0.55 * peakOf(slow))
}

/** No setting, however odd, breaks the promises. */
const testOdd = (t: Suite): void => {
  const odd: f64[] = [NAN, INFINITE, -INFINITE, 0.0, -1.0, 1e300, 1e-300]
  for (let which: i32 = 0; which < FIELDS; which++) {
    let whole = true
    for (const x of odd) {
      const effect = everything()
      spoil(effect, which, x)
      const xs = effect.render(8000, 3)
      whole = whole && safe(xs)
    }
    t.ok(`field ${which}: any number at all is safe`, whole)
  }
  // Past the end of its range, a setting is the end of its range.
  const held = plain()
  held.slide = 0.1
  held.hzTo = 1e9
  const top = plain()
  top.slide = 0.1
  top.hzTo = 20000.0
  t.ok("hzTo: held to 20,000", same(held.render(RATE, 1), top.render(RATE, 1)))
  held.hzTo = 440.0
  top.hzTo = 440.0
  held.waverHz = 6.0
  top.waverHz = 6.0
  held.waver = 3.0
  top.waver = 0.5
  t.ok("waver: held to a half", same(held.render(RATE, 1), top.render(RATE, 1)))
  held.waver = 0.0
  top.waver = 0.0
  held.notes = [1.0, 1e9, 0.0]
  top.notes = [1.0, 100.0, 0.01]
  held.noteSeconds = 0.03
  top.noteSeconds = 0.03
  t.ok("notes: each held to 0.01 to 100", same(held.render(RATE, 1), top.render(RATE, 1)))
  held.noteSeconds = 0.0001
  top.noteSeconds = 0.005
  t.ok("noteSeconds: held to 0.005", same(held.render(RATE, 1), top.render(RATE, 1)))
  // The sharpest edges the settings can ask for.
  for (const shape of [Shape.Sine, Shape.Triangle, Shape.Square, Shape.Saw]) {
    const sharp = plain()
    sharp.shape = shape
    sharp.attack = 0.0
    sharp.hold = 0.0
    sharp.fall = 0.0
    t.ok(`${shapeName(shape)}: no swell and no fall is still no click`, clean(sharp.render(RATE, 1)))
  }
  t.ok("a rate out of range is 48,000", same(everything().render(0, 1), everything().render(RATE, 1)))
  t.ok("the lowest rate is in range too", safe(everything().render(1000, 1)))
  const silent = plain()
  silent.tone = 0.0
  t.nearF64("nothing turned on is silence", peakOf(silent.render(RATE, 1)), 0.0, 0.0)
}

export const main = (): i32 => {
  const t = new Suite("sound_effects")
  testNamed(t)
  testCharacter(t)
  testDefaults(t)
  testFields(t)
  testSeeds(t)
  testRates(t)
  testLimits(t)
  testOdd(t)
  return t.done()
}
