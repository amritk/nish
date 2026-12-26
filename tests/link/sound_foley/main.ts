// `nish/sound/foley`, measured. Each surface is told from every other by how its
// sound is spread over six bands of pitch, with its loudness taken out, so two
// surfaces that differ only in level would fail. Steps in a row are compared
// sample by sample. Force is read as two numbers, loudness and brightness, on a
// ladder of forces for every material.
//
// Compiled with `--deny-panics`, which refuses a call that could stop the
// program: this file calls every export, so it is also the proof that none can.
import { Footsteps, footstep, Gait, impact, Material, Surface, scrape, shatter } from "nish/sound/foley"
import { Suite } from "nish/testing"
import { Rng } from "nish/random"
import { badSamples, bandDb, clickSize, loudnessDb, peakOf, pitchOf, sampleAt, spectrum } from "../sound_measure"

const RATE: i32 = 48000
const TURN: f64 = 6.283185307179586
const ZERO: f64 = 0.0
const NAN: f64 = ZERO / ZERO
const INFINITE: f64 = 1.0 / ZERO
/** The seeds each surface's bands are averaged over. */
const SEEDS: i32 = 8
/** The edges of the six bands, in Hz. */
const EDGES: readonly f64[] = [20.0, 150.0, 400.0, 1000.0, 2500.0, 6000.0, 20000.0]

/** How far apart two surfaces have to be in some band, in dB. */
const PAIR_DB: f64 = 6.0
/** Two sounds this alike are one to the ear: what is left when one is taken from the other is 10 dB down. */
const ALIKE: f64 = 0.95
/** How far a band may be from the one written down for it, in dB. */
const BAND_DB: f64 = 0.75
/** How far a sound may be from as restless as it is written down to be, in dB. */
const RESTLESS_DB: f64 = 0.3
/** The most a sound may jump by where it starts or ends. */
const CLICK: f64 = 0.02

/** Every surface, in the order of the enum. */
const surfaces = (): Surface[] => [
  Surface.Concrete,
  Surface.Tile,
  Surface.Wood,
  Surface.MetalGrate,
  Surface.MetalPlate,
  Surface.Gravel,
  Surface.Sand,
  Surface.Grass,
  Surface.Snow,
  Surface.Water,
  Surface.Carpet,
  Surface.Glass,
]

/** Every way to step. */
const gaits = (): Gait[] => [Gait.Walk, Gait.Run, Gait.Crouch, Gait.Jump, Gait.Land]

/** Every material, in the order of the enum. */
const materials = (): Material[] => [
  Material.Wood,
  Material.Metal,
  Material.Glass,
  Material.Concrete,
  Material.Plastic,
  Material.Earth,
  Material.Body,
]

/** The name of a surface. */
const surfaceName = (surface: Surface): string => {
  switch (surface) {
    case Surface.Concrete:
      return "concrete"
    case Surface.Tile:
      return "tile"
    case Surface.Wood:
      return "wood"
    case Surface.MetalGrate:
      return "metal grate"
    case Surface.MetalPlate:
      return "metal plate"
    case Surface.Gravel:
      return "gravel"
    case Surface.Sand:
      return "sand"
    case Surface.Grass:
      return "grass"
    case Surface.Snow:
      return "snow"
    case Surface.Water:
      return "water"
    case Surface.Carpet:
      return "carpet"
    default:
      return "glass"
  }
}

/** The name of a way to step. */
const gaitName = (gait: Gait): string => {
  switch (gait) {
    case Gait.Walk:
      return "walk"
    case Gait.Run:
      return "run"
    case Gait.Crouch:
      return "crouch"
    case Gait.Jump:
      return "jump"
    default:
      return "land"
  }
}

/** The name of a material. */
const materialName = (material: Material): string => {
  switch (material) {
    case Material.Wood:
      return "wood"
    case Material.Metal:
      return "metal"
    case Material.Glass:
      return "glass"
    case Material.Concrete:
      return "concrete"
    case Material.Plastic:
      return "plastic"
    case Material.Earth:
      return "earth"
    default:
      return "body"
  }
}

/** A block of `n` samples of silence. */
const quiet = (n: i32): f32[] => {
  if (n < 0) {
    return []
  }
  const xs = new Array<f32>(n)
  xs.fill(0.0)
  return xs
}

/** The spectrum of `xs` with silence round it, so that sounds of any length are measured alike. */
const wholeSpectrum = (xs: readonly f32[]): f64[] => {
  // `spectrum` hears the middle of what it is given best, so the sound starts there.
  const placed = quiet(65536)
  let to: i32 = 30000
  for (const x of xs) {
    if (to >= 0 && to < toI32(placed.length)) {
      placed[to] = x
      to++
    }
  }
  return spectrum(placed, 0)
}

/** The samples of `xs` from `from` up to `to`. */
const cut = (xs: readonly f32[], from: i32, to: i32): f32[] => {
  const part: f32[] = []
  for (let i = from; i < to; i++) {
    part.push(toF32(sampleAt(xs, i)))
  }
  return part
}

/** How far the band from `a` to `b` Hz is above the one from `c` to `d`, in dB. */
const between = (xs: readonly f32[], rate: i32, a: f64, b: f64, c: f64, d: f64): f64 => {
  const power = wholeSpectrum(xs)
  return bandDb(power, rate, a, b) - bandDb(power, rate, c, d)
}

/** The level of `xs` in each of the six bands, in dB below all six together. */
const bandsOf = (xs: readonly f32[]): f64[] => {
  const power = wholeSpectrum(xs)
  const all = bandDb(power, RATE, 20.0, 20000.0)
  const bands: f64[] = []
  for (let i: i32 = 0; i < 6 && i + 1 < toI32(EDGES.length); i++) {
    bands.push(bandDb(power, RATE, EDGES[i], EDGES[i + 1]) - all)
  }
  return bands
}

/** The most two lists of bands differ by in any one of them, in dB. */
const apart = (a: readonly f64[], b: readonly f64[]): f64 => {
  let far: f64 = 0.0
  for (let i: i32 = 0; i < toI32(a.length) && i < toI32(b.length); i++) {
    far = Math.max(far, Math.abs(a[i] - b[i]))
  }
  return far
}

/** How far two lists of bands are from each other over all of them, in dB. */
const distance = (a: readonly f64[], b: readonly f64[]): f64 => {
  let sum: f64 = 0.0
  for (let i: i32 = 0; i < toI32(a.length) && i < toI32(b.length); i++) {
    sum += (a[i] - b[i]) * (a[i] - b[i])
  }
  return Math.sqrt(sum)
}

/** How alike two sounds are, sample by sample: 1 is the same but for level, 0 is nothing in common. */
const alike = (a: readonly f32[], b: readonly f32[]): f64 => {
  let ab: f64 = 0.0
  let aa: f64 = 0.0
  let bb: f64 = 0.0
  for (let i: i32 = 0; i < toI32(Math.max(a.length, b.length)); i++) {
    const x = sampleAt(a, i)
    const y = sampleAt(b, i)
    ab += x * y
    aa += x * x
    bb += y * y
  }
  return aa > 0.0 && bb > 0.0 ? Math.abs(ab) / Math.sqrt(aa * bb) : 1.0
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

/** The middle of the pitches of `xs`, in Hz: its slope beside its level, which is louder in what is higher. */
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
  return level > 0.0 ? (Math.sqrt(slope / level) * toF64(RATE)) / TURN : 0.0
}

/** The loudness of the whole of `xs`, in dB. */
const loudness = (xs: readonly f32[]): f64 => loudnessDb(xs, 0, toI32(xs.length))

/** The energy of `xs` as if it lasted a second, in dB, so a longer sound is not a quieter one. */
const energy = (xs: readonly f32[]): f64 => loudness(xs) + 10.0 * (Math.log(toF64(xs.length) / toF64(RATE)) / Math.log(10.0))

/** What is struck, rubbed or broken. */
enum Deed {
  Impact,
  Scrape,
  Shatter,
}

/** One sound of a deed. */
const deed = (kind: Deed, rate: i32, material: Material, size: f64, force: f64, seed: i32): f32[] => {
  switch (kind) {
    case Deed.Impact:
      return impact(rate, material, size, force, seed)
    case Deed.Scrape:
      return scrape(rate, material, size, force, 0.5, seed)
    default:
      return shatter(rate, material, size, force, seed)
  }
}

/** The name of a deed. */
const deedName = (kind: Deed): string => {
  switch (kind) {
    case Deed.Impact:
      return "impact"
    case Deed.Scrape:
      return "scrape"
    default:
      return "shatter"
  }
}

/** How far a mode near `hz` stands above the pitches on both sides of it, in dB. */
const standsOut = (power: readonly f64[], hz: f64, spread: f64): f64 => {
  const wide = bandDb(power, RATE, hz * (1.0 - spread), hz * (1.0 + spread))
  const below = bandDb(power, RATE, hz * (1.0 - 3.0 * spread), hz * (1.0 - spread))
  const above = bandDb(power, RATE, hz * (1.0 + spread), hz * (1.0 + 3.0 * spread))
  return wide - Math.max(below, above)
}

/**
 * The level of `xs` in each `width` samples, in dB. It is of the steps from
 * sample to sample, which leaves out the slow swing of a thud.
 */
const levels = (xs: readonly f32[], width: i32): f64[] => {
  const all: f64[] = []
  let sum: f64 = 0.0
  let held: i32 = 0
  let before: f64 = 0.0
  for (const x of xs) {
    const now = toF64(x)
    sum += (now - before) * (now - before)
    before = now
    held = held < width ? held + 1 : 1
    if (held >= width) {
      all.push((10.0 * Math.log(sum / toF64(width) + 1e-14)) / Math.log(10.0))
      sum = 0.0
      held = 0
    }
  }
  return all
}

/** How much the level of `xs` jumps from one millisecond to the next over some milliseconds, in dB. */
const restless = (xs: readonly f32[], from: i32, to: i32): f64 => {
  const all = levels(xs, 48)
  let sum: f64 = 0.0
  let many: f64 = 0.0
  for (let i: i32 = 1; i < toI32(all.length); i++) {
    if (i >= from && i < to) {
      sum += Math.abs(all[i] - all[i - 1])
      many += 1.0
    }
  }
  return many > 0.0 ? sum / many : 0.0
}

/** Every deed, in the order of the enum. */
const deeds = (): Deed[] => [Deed.Impact, Deed.Scrape, Deed.Shatter]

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

/** How many milliseconds of `xs`, from one to another, jump up by 3 dB: each is something landing. */
const landings = (xs: readonly f32[], from: i32, to: i32): f64 => {
  const all = levels(xs, 48)
  let many: f64 = 0.0
  for (let i: i32 = 2; i < toI32(all.length); i++) {
    if (i >= from && i < to && all[i] - Math.max(all[i - 1], all[i - 2]) > 3.0) {
      many += 1.0
    }
  }
  return many
}

/** An amount in dB. */
const decibels = (x: f64): f64 => (20.0 * Math.log(Math.max(x, 0.000001))) / Math.log(10.0)

/**
 * What a sound is made of, in ten figures: its six bands, how restless it is
 * early and late, how high it peaks, and how bright its first five milliseconds
 * are. Loose ground is restless, and a ring is calm. The last two are in dB, an
 * octave of brightness being 6: the bands say nothing of how loud a sound is,
 * and a long ring hides the knock it opens with.
 */
const traits = (xs: readonly f32[]): f64[] => {
  const all = bandsOf(xs)
  all.push(restless(xs, 5, 30))
  all.push(restless(xs, 30, 200))
  all.push(decibels(peakOf(xs)))
  const opening: f32[] = []
  for (let i: i32 = 0; i < 240 && i < toI32(xs.length); i++) {
    opening.push(xs[i])
  }
  all.push(decibels(brightness(opening) / 1000.0))
  return all
}

/** Adds one share of `more` to `sums`, for a mean over `SEEDS` sounds. */
const addShare = (sums: f64[], more: readonly f64[]): void => {
  for (let i: i32 = 0; i < toI32(sums.length) && i < toI32(more.length); i++) {
    sums[i] = sums[i] + more[i] / toF64(SEEDS)
  }
}

/** The mean traits of a step. */
const stepTraits = (surface: Surface, gait: Gait): f64[] => {
  const sums: f64[] = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
  for (let seed: i32 = 0; seed < SEEDS; seed++) {
    addShare(sums, traits(footstep(RATE, surface, gait, 80.0, seed)))
  }
  return sums
}

/** The mean traits of a deed. */
const deedTraits = (kind: Deed, material: Material): f64[] => {
  const sums: f64[] = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
  for (let seed: i32 = 0; seed < SEEDS; seed++) {
    addShare(sums, traits(deed(kind, RATE, material, 0.3, 0.7, seed)))
  }
  return sums
}

/** Checks a sound against the traits written down for it. */
const checkTraits = (t: Suite, name: string, got: readonly f64[], want: readonly f64[]): void => {
  let wrong = got.length === want.length ? "" : "a trait is missing"
  for (let i: i32 = 0; i < toI32(got.length) && i < toI32(want.length); i++) {
    // Nobody hears a band 40 dB under the rest, so it may lie anywhere down there.
    const far = Math.abs(Math.max(got[i], -40.0) - Math.max(want[i], -40.0))
    const limit = i < 6 ? BAND_DB : RESTLESS_DB
    if (!(far <= limit)) {
      wrong = `${wrong} trait ${i} is ${got[i]}, not ${want[i]};`
    }
  }
  if (wrong === "") {
    t.pass(name)
  } else {
    t.fail(name, wrong)
  }
}

/** The mean bands of one surface's steps over `SEEDS` seeds. */
const meanBands = (surface: Surface, gait: Gait): f64[] => {
  const sums: f64[] = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
  for (let seed: i32 = 0; seed < SEEDS; seed++) {
    const bands = bandsOf(footstep(RATE, surface, gait, 80.0, seed))
    for (let i: i32 = 0; i < toI32(sums.length) && i < toI32(bands.length); i++) {
      sums[i] = sums[i] + bands[i] / toF64(SEEDS)
    }
  }
  return sums
}

/** Whether a sound keeps what every one here promises: whole, in range and 0 at both ends. */
const sound = (xs: readonly f32[]): boolean =>
  xs.length > 0 &&
  badSamples(xs) === 0 &&
  peakOf(xs) <= 0.95 &&
  sampleAt(xs, 0) === 0.0 &&
  sampleAt(xs, toI32(xs.length) - 1) === 0.0

/** Every surface is told from every other by its bands, whatever the level. */
const testSurfacesApart = (t: Suite): void => {
  const all = surfaces()
  const means: f64[][] = []
  for (const surface of all) {
    means.push(meanBands(surface, Gait.Walk))
  }
  let least: f64 = INFINITE
  let pair = ""
  let pairs: f64 = 0.0
  for (let a: i32 = 0; a < toI32(means.length); a++) {
    for (let b: i32 = 0; b < a && b < toI32(means.length) && a < toI32(all.length) && b < toI32(all.length); b++) {
      const far = apart(means[a], means[b])
      pairs += 1.0
      if (far < least) {
        least = far
        pair = `${surfaceName(all[a])} and ${surfaceName(all[b])}`
      }
    }
  }
  t.nearF64("surfaces: pairs compared", pairs, 66.0, 0.0)
  if (least > PAIR_DB) {
    t.pass("surfaces: every pair is 6 dB apart in some band")
  } else {
    t.fail("surfaces: every pair is 6 dB apart in some band", `${pair} are ${least} dB apart`)
  }
  // Steps the means have not heard are nearest to the surface they are of.
  for (const surface of all) {
    let right: i32 = 0
    for (let seed: i32 = 100; seed < 100 + SEEDS; seed++) {
      const bands = bandsOf(footstep(RATE, surface, Gait.Walk, 80.0, seed))
      let hit = false
      let nearest: f64 = INFINITE
      for (let b: i32 = 0; b < toI32(means.length) && b < toI32(all.length); b++) {
        const far = distance(means[b], bands)
        if (far < nearest) {
          nearest = far
          hit = all[b] === surface
        }
      }
      if (hit) {
        right++
      }
    }
    t.eqI32(`${surfaceName(surface)}: new steps nearest to it, of 8`, right, SEEDS)
  }
}

/** Steps in a row all differ, from one seed to the next and in every `Footsteps`. */
const testStepsDiffer = (t: Suite): void => {
  for (const surface of surfaces()) {
    let most: f64 = 0.0
    const seeded: f32[][] = []
    for (let seed: i32 = 0; seed < 20; seed++) {
      seeded.push(footstep(RATE, surface, Gait.Walk, 80.0, seed))
      const row = new Footsteps(RATE, surface, Gait.Walk, 80.0, 8, seed).sounds
      for (let a: i32 = 0; a < toI32(row.length); a++) {
        for (let b: i32 = 0; b < a && b < toI32(row.length); b++) {
          most = Math.max(most, alike(row[a], row[b]))
        }
      }
    }
    for (let a: i32 = 1; a < toI32(seeded.length); a++) {
      most = Math.max(most, alike(seeded[a], seeded[a - 1]))
    }
    const name = `${surfaceName(surface)}: eight steps in a row all differ, for 20 seeds`
    if (most < ALIKE) {
      t.pass(name)
    } else {
      t.fail(name, `two of them are ${most} alike`)
    }
  }
}

/** The biggest jump in level between two times: when it is, in seconds, and how big, in dB. */
const secondTouch = (xs: readonly f32[], from: f64, to: f64): f64[] => {
  const all = levels(xs, 48)
  let most: f64 = 0.0
  let at: f64 = 0.0
  for (let i: i32 = 2; i < toI32(all.length); i++) {
    const when = toF64(i) / 1000.0
    const rise = all[i] - Math.max(all[i - 1], all[i - 2])
    if (when >= from && when <= to && rise > most) {
      most = rise
      at = when
    }
  }
  return [at, most]
}

/** A foot comes down in two touches, and the way of stepping sets how far apart they are. */
const testTouches = (t: Suite): void => {
  const nearest: f64[] = [0.0935, 0.036, 0.1275, 0.04, 0.018]
  const furthest: f64[] = [0.1265, 0.054, 0.1725, 0.06, 0.042]
  const all = gaits()
  for (let i: i32 = 0; i < toI32(all.length) && i < toI32(nearest.length) && i < toI32(furthest.length); i++) {
    const gait = all[i]
    const least = nearest[i] - 0.001
    const most = furthest[i] + 0.003
    let both: i32 = 0
    for (let seed: i32 = 0; seed < SEEDS; seed++) {
      const step = footstep(RATE, Surface.Tile, gait, 80.0, seed)
      const second = secondTouch(step, 0.01, 0.25)
      const first = loudnessDb(step, 0, 480) - loudnessDb(step, 0, toI32(step.length))
      const inTime = second.length === 2 && second[0] >= least && second[0] <= most
      if (inTime && second[1] > 10.0 && first > 0.0) {
        both++
      }
    }
    t.eqI32(`${gaitName(gait)}: two touches as far apart as they should be, of 8`, both, SEEDS)
  }
}

/** The thud of each surface at 80 kg, in Hz, in the order of the enum. */
const THUDS: readonly f64[] = [118.0, 150.0, 92.0, 130.0, 74.0, 95.0, 82.0, 78.0, 88.0, 105.0, 72.0, 140.0]

/** The way of stepping sets how loud a step is, and the weight how loud and how low. */
const testGaitAndWeight = (t: Suite): void => {
  const all = surfaces()
  for (const surface of all) {
    let ordered = true
    let heavier = true
    for (let seed: i32 = 0; seed < 4; seed++) {
      const crouch = peakOf(footstep(RATE, surface, Gait.Crouch, 80.0, seed))
      const walk = peakOf(footstep(RATE, surface, Gait.Walk, 80.0, seed))
      const jump = peakOf(footstep(RATE, surface, Gait.Jump, 80.0, seed))
      const run = peakOf(footstep(RATE, surface, Gait.Run, 80.0, seed))
      const land = peakOf(footstep(RATE, surface, Gait.Land, 80.0, seed))
      ordered = ordered && crouch < walk && walk < jump && jump < run && run < land
      heavier = heavier && peakOf(footstep(RATE, surface, Gait.Walk, 40.0, seed)) < walk
    }
    const name = surfaceName(surface)
    t.ok(`${name}: crouch, walk, jump, run and land are each louder than the last`, ordered)
    t.ok(`${name}: more weight is louder`, heavier)
  }
  // Four times the weight is a thud at 0.71 of the pitch.
  for (let i: i32 = 0; i < toI32(all.length) && i < 12; i++) {
    const surface = all[i]
    const thud = THUDS[i]
    let ratio: f64 = 0.0
    for (let seed: i32 = 0; seed < SEEDS; seed++) {
      const light = pitchOf(wholeSpectrum(footstep(RATE, surface, Gait.Land, 40.0, seed)), RATE, 0.6 * thud, 1.45 * thud)
      const heavy = pitchOf(wholeSpectrum(footstep(RATE, surface, Gait.Land, 160.0, seed)), RATE, 0.6 * thud, 1.45 * thud)
      ratio += heavy / light / toF64(SEEDS)
    }
    const name = `${surfaceName(surface)}: more weight is lower`
    if (ratio < 0.85) {
      t.pass(name)
    } else {
      t.fail(name, `the thud is at ${ratio} of the pitch`)
    }
  }
  // A step is brought to its level last, so four times the weight is 4 ^ 0.3 of the peak, whatever the step.
  for (const gait of gaits()) {
    const name = gaitName(gait)
    let least: f64 = INFINITE
    let most: f64 = 0.0
    for (const surface of all) {
      const louder = peakOf(footstep(RATE, surface, gait, 40.0, 1)) / peakOf(footstep(RATE, surface, gait, 10.0, 1))
      least = Math.min(least, louder)
      most = Math.max(most, louder)
    }
    t.nearF64(`${name}: the least that weight adds on any surface`, least, 1.516, 0.01)
    t.nearF64(`${name}: the most that weight adds on any surface`, most, 1.516, 0.01)
    let thud = THUDS[0]
    if (gait === Gait.Jump) {
      thud *= 1.1
    } else if (gait === Gait.Land) {
      thud *= 0.85
    }
    let ratio: f64 = 0.0
    for (let seed: i32 = 0; seed < SEEDS; seed++) {
      const light = pitchOf(wholeSpectrum(footstep(RATE, Surface.Concrete, gait, 40.0, seed)), RATE, 0.7 * thud, 1.7 * thud)
      const heavy = pitchOf(wholeSpectrum(footstep(RATE, Surface.Concrete, gait, 160.0, seed)), RATE, 0.7 * thud, 1.7 * thud)
      ratio += heavy / light / toF64(SEEDS)
    }
    t.nearF64(`${name}: four times the weight is a thud at 0.71 of the pitch`, ratio, 0.707, 0.06)
  }
}

/** Every step, for every surface, gait and an odd weight, keeps the promises. */
const testStepsSound = (t: Suite): void => {
  const weights: f64[] = [80.0, 0.0, 1e9, -INFINITE, NAN]
  for (const surface of surfaces()) {
    let whole = true
    let again = true
    let click: f64 = 0.0
    for (const gait of gaits()) {
      for (const weight of weights) {
        const step = footstep(RATE, surface, gait, weight, 11)
        const seconds = toF64(step.length) / toF64(RATE)
        whole = whole && sound(step) && seconds >= 0.28 && seconds <= 0.8
        again = again && same(step, footstep(RATE, surface, gait, weight, 11))
        click = Math.max(click, Math.max(clickSize(step, 0, 8), clickSize(step, toI32(step.length) - 48, toI32(step.length))))
      }
    }
    const name = surfaceName(surface)
    t.ok(`${name}: every step is in range, 0 at both ends and 0.28 to 0.8 seconds long`, whole)
    t.ok(`${name}: the same call gives the same step`, again)
    t.ok(`${name}: no step starts or ends with a click`, click < CLICK)
  }
  t.ok("a weight that is not a number is 80", same(footstep(RATE, Surface.Wood, Gait.Walk, NAN, 1), footstep(RATE, Surface.Wood, Gait.Walk, 80.0, 1)))
  t.ok("half the rate is half the samples", Math.abs(2.0 * toF64(footstep(24000, Surface.Wood, Gait.Walk, 80.0, 1).length) - toF64(footstep(RATE, Surface.Wood, Gait.Walk, 80.0, 1).length)) <= 2.0)
}

/** The place in `sounds` of the very array `next` gave, or -1. */
const placeOf = (sounds: readonly f32[][], sound: readonly f32[]): i32 => {
  for (let i: i32 = 0; i < toI32(sounds.length); i++) {
    if (same(sounds[i], sound)) {
      return i
    }
  }
  return -1
}

/** No variant plays twice running, and each plays once before any plays again. */
const testShuffle = (t: Suite): void => {
  const counts: i32[] = [2, 3, 8]
  for (const count of counts) {
    const steps = new Footsteps(8000, Surface.Tile, Gait.Run, 80.0, count, 5)
    let twice: f64 = 0.0
    let missed: f64 = 0.0
    let lost: f64 = 0.0
    let last: i32 = -1
    let moved = false
    const first: i32[] = []
    for (let round: i32 = 0; round < 100; round++) {
      const heard: boolean[] = []
      for (let i: i32 = 0; i < count; i++) {
        heard.push(false)
      }
      for (let i: i32 = 0; i < count; i++) {
        const at = placeOf(steps.sounds, steps.next())
        if (at === last) {
          twice += 1.0
        }
        last = at
        if (at >= 0 && at < toI32(heard.length)) {
          if (heard[at]) {
            missed += 1.0
          }
          heard[at] = true
        } else {
          lost += 1.0
        }
        if (round === 0) {
          first.push(at)
        } else if (i < toI32(first.length) && first[i] !== at) {
          moved = true
        }
      }
    }
    t.eqI32(`${count} variants: how many are made`, toI32(steps.sounds.length), count)
    t.nearF64(`${count} variants: steps that are none of them`, lost, 0.0, 0.0)
    t.nearF64(`${count} variants: played twice running`, twice, 0.0, 0.0)
    t.nearF64(`${count} variants: played again before the rest`, missed, 0.0, 0.0)
    if (count > 2) {
      t.ok(`${count} variants: the order changes`, moved)
    }
  }
  t.eqI32("one variant is held to two", toI32(new Footsteps(8000, Surface.Tile, Gait.Walk, 80.0, 1, 1).sounds.length), 2)
  t.eqI32("a thousand variants are held to 32", toI32(new Footsteps(8000, Surface.Tile, Gait.Walk, 80.0, 1000, 1).sounds.length), 32)
}

/** The variants of a `Footsteps` are the steps it is asked for, and each number it is given counts. */
const testVariants = (t: Suite): void => {
  const rates: i32[] = [8000, 11025]
  const weights: f64[] = [80.0, 35.0]
  let made: f64 = 0.0
  let wrong: f64 = 0.0
  for (const surface of surfaces()) {
    for (const gait of gaits()) {
      for (let i: i32 = 0; i < toI32(rates.length) && i < toI32(weights.length); i++) {
        const rate = rates[i]
        const weight = weights[i]
        const first: i32 = i === 0 ? 7 : -2
        const chance = new Rng(first)
        for (const sound of new Footsteps(rate, surface, gait, weight, 3, first).sounds) {
          made += 1.0
          if (!same(sound, footstep(rate, surface, gait, weight, chance.nextI32()))) {
            wrong += 1.0
          }
        }
      }
    }
  }
  t.nearF64("variants: compared with the step they are", made, 360.0, 0.0)
  t.nearF64("variants: of another surface, gait, weight, rate or seed", wrong, 0.0, 0.0)
  const one = new Footsteps(8000, Surface.Wood, Gait.Walk, 80.0, 5, 12)
  const other = new Footsteps(8000, Surface.Wood, Gait.Walk, 80.0, 5, 12)
  let agree = true
  for (let i: i32 = 0; i < 40; i++) {
    const at = one.nextIndex()
    agree = agree && at >= 0 && at < 5 && placeOf(one.sounds, other.next()) === at
  }
  t.ok("variants: nextIndex is the place of the one next gives", agree)
}

/** How many steps are due over `metres`, walked `stride` at a time. */
const stepsOver = (gait: Gait, metres: f64, stride: f64): f64 => {
  const steps = new Footsteps(8000, Surface.Tile, gait, 80.0, 2, 1)
  let due: f64 = 0.0
  for (let gone: f64 = 0.0; gone < metres; gone += stride) {
    if (steps.moved(stride)) {
      due += 1.0
    }
  }
  return due
}

/** A step is due from the distance walked, whatever the frame rate. */
const testMoved = (t: Suite): void => {
  t.nearF64("moved: walking 75 m, 0.01 m a frame", stepsOver(Gait.Walk, 75.0, 0.01), 100.0, 1.0)
  t.nearF64("moved: walking 75 m, 0.1 m a frame", stepsOver(Gait.Walk, 75.0, 0.1), 100.0, 1.0)
  t.nearF64("moved: running 130 m", stepsOver(Gait.Run, 130.0, 0.03), 100.0, 1.0)
  t.nearF64("moved: crouching 50 m", stepsOver(Gait.Crouch, 50.0, 0.01), 100.0, 1.0)
  t.nearF64("moved: a jump has no next step", stepsOver(Gait.Jump, 50.0, 0.1), 0.0, 0.0)
  t.nearF64("moved: a landing has no next step", stepsOver(Gait.Land, 50.0, 0.1), 0.0, 0.0)
  const steps = new Footsteps(8000, Surface.Tile, Gait.Walk, 80.0, 2, 1)
  t.ok("moved: standing still", !steps.moved(0.0))
  t.ok("moved: backwards is no distance", !steps.moved(-100.0))
  t.ok("moved: not a number is no distance", !steps.moved(NAN))
  t.ok("moved: less than a stride", !steps.moved(0.7))
  t.ok("moved: the rest of the stride", steps.moved(0.1))
  t.ok("moved: a leap is one step", steps.moved(INFINITE) && !steps.moved(0.0))
  t.ok("moved: it still counts after a leap", !steps.moved(0.3) && steps.moved(0.74))
}

/** More force is louder and brighter, for every material, size and seed, at each rung of the ladder. */
const testForce = (t: Suite): void => {
  const forces: f64[] = [0.1, 0.2, 0.4, 0.7, 1.0]
  const sizes: f64[] = [0.1, 0.3, 1.0]
  for (const kind of deeds()) {
    for (const material of materials()) {
      let quieter: f64 = 0.0
      let duller: f64 = 0.0
      for (const size of sizes) {
        for (let seed: i32 = 0; seed < 4; seed++) {
          let level: f64 = -INFINITE
          let bright: f64 = 0.0
          for (const force of forces) {
            const xs = deed(kind, RATE, material, size, force, seed)
            const nowLevel = energy(xs)
            const nowBright = brightness(xs)
            if (nowLevel < level + 0.5) {
              quieter += 1.0
            }
            if (nowBright <= bright) {
              duller += 1.0
            }
            level = nowLevel
            bright = nowBright
          }
        }
      }
      const name = `${deedName(kind)}, ${materialName(material)}`
      t.nearF64(`${name}: more force that was not louder`, quieter, 0.0, 0.0)
      t.nearF64(`${name}: more force that was not brighter`, duller, 0.0, 0.0)
    }
  }
}

/** The seconds until `xs` stays 40 dB below its loudest. */
const ringing = (xs: readonly f32[]): f64 => {
  const floor = peakOf(xs) * 0.01
  let last: i32 = 0
  for (let i: i32 = 0; i < toI32(xs.length); i++) {
    if (Math.abs(sampleAt(xs, i)) > floor) {
      last = i
    }
  }
  return toF64(last) / toF64(RATE)
}

/** A bigger thing is lower and sounds for longer, whatever is done to it. */
const testSize = (t: Suite): void => {
  const sizes: f64[] = [0.03, 0.1, 0.3, 1.0, 3.0, 10.0]
  for (const kind of deeds()) {
    for (const material of materials()) {
      let higher: f64 = 0.0
      let shorter: f64 = 0.0
      for (let seed: i32 = 0; seed < SEEDS; seed++) {
        let bright: f64 = INFINITE
        for (const size of sizes) {
          const now = brightness(deed(kind, RATE, material, size, 0.6, seed))
          if (now >= bright) {
            higher += 1.0
          }
          bright = now
        }
        if (ringing(deed(kind, RATE, material, 1.0, 0.6, seed)) <= ringing(deed(kind, RATE, material, 0.1, 0.6, seed))) {
          shorter += 1.0
        }
      }
      const name = `${deedName(kind)}, ${materialName(material)}`
      t.nearF64(`${name}: bigger that was not lower`, higher, 0.0, 0.0)
      // A scrape is as long as it is told to be.
      if (kind !== Deed.Scrape) {
        t.nearF64(`${name}: bigger that was not longer`, shorter, 0.0, 0.0)
      }
    }
  }
  for (const material of materials()) {
    const small = pitchOf(wholeSpectrum(scrape(RATE, material, 0.2, 0.6, 1.0, 1)), RATE, 40.0, 3000.0)
    const big = pitchOf(wholeSpectrum(scrape(RATE, material, 0.8, 0.6, 1.0, 1)), RATE, 40.0, 3000.0)
    t.ok(`scrape, ${materialName(material)}: the thing rubbed rings at the pitch of its size`, big < 0.7 * small)
  }
  let lower: f64 = 0.0
  let longer: f64 = 0.0
  let sharper: f64 = 0.0
  for (let seed: i32 = 0; seed < SEEDS; seed++) {
    const small = pitchOf(wholeSpectrum(impact(RATE, Material.Body, 0.3, 0.7, seed)), RATE, 25.0, 160.0)
    const big = pitchOf(wholeSpectrum(impact(RATE, Material.Body, 3.0, 0.7, seed)), RATE, 25.0, 160.0)
    lower += big / small / toF64(SEEDS)
    // From 20 to 30 ms the crunch of a small block is over, and that of a big one is not.
    const crunch = levels(impact(RATE, Material.Concrete, 10.0, 1.0, seed), 48)
    const tick = levels(impact(RATE, Material.Concrete, 0.3, 1.0, seed), 48)
    for (let ms: i32 = 20; ms < 30 && ms < toI32(crunch.length) && ms < toI32(tick.length); ms++) {
      longer += (crunch[ms] - tick[ms]) / (10.0 * toF64(SEEDS))
    }
    sharper += between(impact(RATE, Material.Concrete, 0.01, 1.0, seed), RATE, 10000.0, 20000.0, 1500.0, 3000.0) / toF64(SEEDS)
  }
  t.nearF64("impact, body: ten times the size is a thud at half the pitch", lower, 0.5, 0.06)
  t.ok("impact, concrete: a big blow crunches for longer", longer > 8.0)
  t.ok("impact, concrete: below 0.3 metres the blow gets no sharper", sharper < 0.0)
}

/** Every surface, gait, material and deed is made of what it is written down to be made of. */
const testTraits = (t: Suite): void => {
  // Change a row only when the sound was changed on purpose, and has been listened to.
  const walks: f64[][] = [
    [-1.3, -8.0, -16.8, -13.8, -15.5, -26.3, 4.2, 5.3, -9.1, -3.3],
    [-8.0, -10.5, -24.4, -5.4, -4.0, -12.9, 1.3, 1.8, -8.5, 10.0],
    [-2.9, -3.8, -12.2, -25.8, -37.3, -48.7, 4.2, 5.3, -8.0, -11.7],
    [-13.5, -22.8, -6.7, -2.6, -7.4, -30.9, 1.1, 1.3, -6.9, 6.0],
    [-5.5, -2.9, -7.7, -17.3, -36.7, -46.9, 4.5, 4.1, -6.5, -9.0],
    [-5.5, -15.1, -8.9, -4.9, -6.7, -26.7, 6.3, 7.6, -8.0, 1.1],
    [-9.3, -24.3, -24.8, -12.7, -3.2, -4.7, 2.0, 4.7, -13.0, 9.2],
    [-1.8, -19.5, -26.5, -12.1, -7.0, -12.1, 1.7, 1.7, -14.0, 13.7],
    [-6.4, -12.8, -4.5, -4.8, -22.2, -34.2, 3.9, 4.9, -12.0, -5.9],
    [-12.2, -15.4, -2.4, -5.8, -13.1, -22.8, 1.7, 1.9, -8.5, -1.5],
    [-0.3, -13.8, -20.3, -27.1, -39.7, -51.7, 3.3, 4.3, -16.5, -21.6],
    [-14.2, -19.5, -31.9, -4.5, -4.8, -6.0, 1.5, 2.4, -8.5, 11.5],
  ]
  const all = surfaces()
  for (let i: i32 = 0; i < toI32(all.length) && i < toI32(walks.length); i++) {
    const surface = all[i]
    const want = walks[i]
    checkTraits(t, `${surfaceName(surface)}: made of what it should be`, stepTraits(surface, Gait.Walk), want)
  }
  const others: f64[][] = [
    [-2.8, -4.0, -12.3, -25.6, -35.9, -47.4, 4.2, 5.3, -4.4, -11.8],
    [-4.3, -2.7, -11.0, -25.4, -39.4, -50.2, 4.5, 5.4, -15.9, -10.0],
    [-7.0, -1.6, -10.1, -24.0, -33.6, -45.3, 4.3, 5.3, -7.1, -10.0],
    [-1.6, -5.9, -14.5, -27.9, -39.1, -50.5, 4.6, 5.5, -1.9, -13.1],
  ]
  const ways: Gait[] = [Gait.Run, Gait.Crouch, Gait.Jump, Gait.Land]
  for (let i: i32 = 0; i < toI32(ways.length) && i < toI32(others.length); i++) {
    const gait = ways[i]
    const want = others[i]
    checkTraits(t, `wood, ${gaitName(gait)}: made of what it should be`, stepTraits(Surface.Wood, gait), want)
  }
  const done: f64[][] = [
    [-11.8, -2.0, -7.7, -10.2, -18.5, -33.1, 3.2, 2.0, -2.8, -0.2],
    [-26.9, -20.9, -1.9, -5.1, -16.3, -32.4, 2.1, 2.8, -2.3, 3.4],
    [-32.8, -25.9, -21.0, -1.3, -7.0, -13.7, 0.6, 0.4, -3.3, 10.4],
    [-2.6, -17.1, -6.2, -10.1, -12.0, -21.8, 3.7, 2.4, -2.8, 4.3],
    [-20.8, -15.9, -1.6, -6.9, -12.8, -24.8, 3.5, 0.8, -4.4, 3.4],
    [-0.4, -11.4, -20.2, -23.8, -34.3, -46.5, 5.0, 2.4, -3.8, -13.6],
    [-0.4, -13.8, -15.7, -24.7, -34.1, -46.0, 5.8, 2.4, -3.3, -12.8],
    [-22.2, -6.9, -5.0, -3.7, -14.5, -27.6, 2.5, 2.5, -7.2, 3.6],
    [-21.9, -15.1, -4.0, -4.8, -8.1, -11.3, 1.7, 1.5, -6.7, 10.3],
    [-26.7, -23.0, -13.1, -3.4, -3.8, -11.7, 1.7, 1.5, -7.7, 10.8],
    [-25.9, -16.3, -4.2, -2.9, -11.2, -24.1, 2.2, 2.2, -7.2, 5.0],
    [-26.3, -18.0, -4.2, -2.7, -12.6, -26.2, 2.4, 2.4, -8.8, 4.2],
    [-12.3, -1.7, -7.2, -11.7, -22.3, -35.1, 2.5, 2.5, -8.2, -1.7],
    [-16.8, -5.9, -2.4, -9.0, -19.2, -32.1, 2.5, 2.5, -7.7, 0.0],
    [-16.6, -7.0, -12.5, -8.5, -3.8, -8.5, 2.5, 2.5, -2.8, 0.1],
    [-29.3, -23.1, -5.0, -6.8, -4.8, -8.9, 2.1, 1.4, -2.3, 3.7],
    [-33.8, -27.9, -23.9, -5.4, -6.5, -3.3, 1.2, 1.4, -3.3, 10.8],
    [-5.1, -19.5, -9.2, -10.4, -5.1, -8.5, 4.5, 6.0, -2.8, 5.2],
    [-25.5, -20.6, -5.9, -10.1, -4.3, -6.2, 3.7, 4.8, -4.4, 4.0],
    [-3.0, -14.3, -13.5, -7.3, -7.7, -13.7, 5.2, 5.7, -3.8, -13.3],
    [-2.6, -15.0, -13.1, -8.7, -7.7, -13.5, 5.8, 5.6, -3.3, -12.2],
  ]
  let row: i32 = 0
  for (const kind of deeds()) {
    for (const material of materials()) {
      if (row >= 0 && row < toI32(done.length)) {
        const want = done[row]
        row++
        checkTraits(t, `${deedName(kind)}, ${materialName(material)}: made of what it should be`, deedTraits(kind, material), want)
      }
    }
  }
  t.eqI32("deeds compared with what they should be", row, 21)
}

/** A mode of a surface or material: what hard ground rings at. */
const testModes = (t: Suite): void => {
  const on: Surface[] = [Surface.Tile, Surface.Wood, Surface.MetalGrate, Surface.MetalPlate, Surface.Glass]
  const modes: f64[][] = [
    [1750.0, 2900.0, 4300.0],
    [187.0, 318.0, 530.0, 870.0],
    [640.0, 1130.0, 1870.0, 2960.0, 4520.0],
    [163.0, 287.0, 446.0, 731.0, 1210.0],
    [2350.0, 3900.0, 6100.0],
  ]
  for (let i: i32 = 0; i < toI32(on.length) && i < toI32(modes.length); i++) {
    const surface = on[i]
    const pitches = modes[i]
    const least: f64 = surface === Surface.Wood ? 4.0 : 6.0
    const heard: f64[] = []
    for (const _ of pitches) {
      heard.push(0.0)
    }
    for (let seed: i32 = 0; seed < SEEDS; seed++) {
      const power = wholeSpectrum(footstep(RATE, surface, Gait.Walk, 80.0, seed))
      const now: f64[] = []
      for (const hz of pitches) {
        now.push(standsOut(power, hz, 0.06))
      }
      addShare(heard, now)
    }
    let faint: f64 = INFINITE
    for (const db of heard) {
      faint = Math.min(faint, db)
    }
    const name = `${surfaceName(surface)}: every mode stands out`
    if (faint > least) {
      t.pass(name)
    } else {
      t.fail(name, `one is ${faint} dB above what is beside it`)
    }
  }
}

/** The parts of a sound that are easy to lose without any other check seeing it. */
const testParts = (t: Suite): void => {
  let late: f64 = 0.0
  let splashed: f64 = 0.0
  for (let seed: i32 = 0; seed < SEEDS; seed++) {
    const splash = footstep(RATE, Surface.Water, Gait.Land, 80.0, seed)
    late += loudnessDb(splash, 7200, 10560) / toF64(SEEDS)
    splashed += loudnessDb(splash, 0, 2400) / toF64(SEEDS)
  }
  // Two silences are as loud as each other, so the bubbles must be heard as well.
  t.ok("water: bubbles go on after the splash", late > -25.0 && late > splashed - 15.0)
  // No bubble starts above 1,500 Hz, so what is above that once the splash is over has climbed there.
  let above: f64 = 0.0
  let below: f64 = 0.0
  for (let seed: i32 = 0; seed < 32; seed++) {
    const power = wholeSpectrum(cut(footstep(RATE, Surface.Water, Gait.Walk, 80.0, seed), 8400, 12000))
    above += Math.pow(10.0, bandDb(power, RATE, 1650.0, 3000.0) / 10.0)
    below += Math.pow(10.0, bandDb(power, RATE, 400.0, 1500.0) / 10.0)
  }
  t.ok("water: a bubble climbs in pitch", 10.0 * Math.log(above / below) > -20.5 * Math.log(10.0))
  // At 1,000 samples a second every mode of this glass is too high to be heard, and must not fold down.
  const folded = impact(1000, Material.Glass, 0.3, 0.8, 1)
  t.ok("glass: a mode above the rate is left out", loudnessDb(folded, 150, 300) < loudnessDb(folded, 0, 50) - 60.0)
  // The thud of a body outlasts its modes, so it sets how long the sound is.
  t.ok("body: a big thud is not cut short", toI32(impact(RATE, Material.Body, 10.0, 0.8, 1).length) > 14400)
}

/** At half the rate a sound has the same balance, which it has not if a part of it keeps to 48,000. */
const testRates = (t: Suite): void => {
  const half: i32 = 24000
  let sand: f64 = 0.0
  let dragged: f64 = 0.0
  let rung: f64 = 0.0
  for (let seed: i32 = 0; seed < SEEDS; seed++) {
    sand += between(footstep(half, Surface.Sand, Gait.Walk, 80.0, seed), half, 1000.0, 2500.0, 2500.0, 6000.0) / toF64(SEEDS)
    sand -= between(footstep(RATE, Surface.Sand, Gait.Walk, 80.0, seed), RATE, 1000.0, 2500.0, 2500.0, 6000.0) / toF64(SEEDS)
    const slow = scrape(half, Material.Plastic, 0.3, 0.7, 1.0, seed)
    const fast = scrape(RATE, Material.Plastic, 0.3, 0.7, 1.0, seed)
    dragged += between(slow, half, 2500.0, 6000.0, 400.0, 1000.0) / toF64(SEEDS)
    dragged -= between(fast, RATE, 2500.0, 6000.0, 400.0, 1000.0) / toF64(SEEDS)
    rung += between(slow, half, 150.0, 400.0, 400.0, 1000.0) / toF64(SEEDS)
    rung -= between(fast, RATE, 150.0, 400.0, 400.0, 1000.0) / toF64(SEEDS)
  }
  t.nearF64("a step at half the rate: the noise has the same balance", sand, 0.0, 1.5)
  t.nearF64("a scrape at half the rate: the rubbing is as sharp", dragged, 0.0, 1.5)
  t.nearF64("a scrape at half the rate: the thing rubbed rings as low", rung, 0.0, 1.5)
}

/** The last millisecond of `xs` that is 3 dB above both of the two before it: when the last piece lands. */
const lastLanding = (xs: readonly f32[]): f64 => {
  const all = levels(xs, 48)
  let last: f64 = 0.0
  for (let i: i32 = 2; i < toI32(all.length); i++) {
    if (all[i] - Math.max(all[i - 1], all[i - 2]) > 3.0) {
      last = toF64(i)
    }
  }
  return last
}

/** A break is a blow and then a shower of small ones, which a blow alone does not have. */
const testShower = (t: Suite): void => {
  for (const material of materials()) {
    if (material === Material.Metal) {
      // Its modes beat against each other, which would count as landing too.
      continue
    }
    let blow: f64 = 0.0
    let few: f64 = 0.0
    let many: f64 = 0.0
    let small: f64 = 0.0
    let big: f64 = 0.0
    for (let seed: i32 = 0; seed < SEEDS; seed++) {
      small += lastLanding(shatter(RATE, material, 0.1, 1.0, seed))
      big += lastLanding(shatter(RATE, material, 3.0, 1.0, seed))
      blow += landings(impact(RATE, material, 0.3, 1.0, seed), 60, 550)
      few += landings(shatter(RATE, material, 0.3, 0.1, seed), 60, 550)
      many += landings(shatter(RATE, material, 0.3, 1.0, seed), 60, 550)
    }
    const name = materialName(material)
    t.ok(`${name}: a break is still falling after the blow`, few > 1.5 * blow)
    t.ok(`${name}: more force makes more pieces`, many > 1.5 * few)
    t.ok(`${name}: a bigger one falls for longer`, big > 1.7 * small)
  }
}

/** Every number is held to the range it is said to have, and every seed counts. */
const testLimits = (t: Suite): void => {
  for (const kind of deeds()) {
    const name = deedName(kind)
    const usual = deed(kind, RATE, Material.Wood, 0.3, 0.7, 4)
    t.ok(`${name}: a size that is not a number is 0.3`, same(deed(kind, RATE, Material.Wood, NAN, 0.7, 4), usual))
    const small = deed(kind, RATE, Material.Wood, 0.01, 0.7, 4)
    t.ok(`${name}: a size goes down to 0.01`, same(deed(kind, RATE, Material.Wood, 0.001, 0.7, 4), small) && !same(deed(kind, RATE, Material.Wood, 0.011, 0.7, 4), small))
    const big = deed(kind, RATE, Material.Wood, 10.0, 0.7, 4)
    t.ok(`${name}: a size goes up to 10`, same(deed(kind, RATE, Material.Wood, 11.0, 0.7, 4), big) && !same(deed(kind, RATE, Material.Wood, 9.0, 0.7, 4), big))
    const full = deed(kind, RATE, Material.Wood, 0.3, 1.0, 4)
    t.ok(`${name}: a force goes up to 1`, same(deed(kind, RATE, Material.Wood, 0.3, 1.5, 4), full) && !same(deed(kind, RATE, Material.Wood, 0.3, 0.95, 4), full))
    t.ok(`${name}: a force below 0 is none`, peakOf(deed(kind, RATE, Material.Wood, 0.3, -1.0, 4)) === 0.0)
    t.ok(`${name}: a force just above 0 is some`, peakOf(deed(kind, RATE, Material.Wood, 0.3, 0.01, 4)) > 0.0)
    for (const rate of [-5, 999, 1000001]) {
      t.ok(`${name}: a rate of ${rate} is 48,000`, same(deed(kind, rate, Material.Wood, 0.3, 0.7, 4), usual))
    }
    for (const rate of [1000, 1000000]) {
      const at = deed(kind, rate, Material.Wood, 0.3, 0.7, 4)
      t.nearF64(`${name}: a rate of ${rate} is as it is asked`, toF64(at.length) / toF64(rate), toF64(usual.length) / toF64(RATE), 0.002)
      t.ok(`${name}: at a rate of ${rate} it keeps its promises`, sound(at))
    }
    for (const material of materials()) {
      const row: f32[][] = []
      for (const seed of manySeeds()) {
        row.push(deed(kind, 8000, material, 0.3, 0.7, seed))
      }
      t.ok(`${name}, ${materialName(material)}: every seed is a sound of its own`, allDiffer(row))
    }
  }
  const step = footstep(RATE, Surface.Wood, Gait.Walk, 80.0, 1)
  const light = footstep(RATE, Surface.Wood, Gait.Walk, 5.0, 1)
  t.ok("footstep: a weight goes down to 5", same(footstep(RATE, Surface.Wood, Gait.Walk, 4.0, 1), light) && !same(footstep(RATE, Surface.Wood, Gait.Walk, 5.5, 1), light))
  const heavy = footstep(RATE, Surface.Wood, Gait.Walk, 500.0, 1)
  t.ok("footstep: a weight goes up to 500", same(footstep(RATE, Surface.Wood, Gait.Walk, 550.0, 1), heavy) && !same(footstep(RATE, Surface.Wood, Gait.Walk, 450.0, 1), heavy))
  for (const rate of [0, 999, 1000001]) {
    t.ok(`footstep: a rate of ${rate} is 48,000`, same(footstep(rate, Surface.Wood, Gait.Walk, 80.0, 1), step))
  }
  for (const rate of [1000, 1000000]) {
    const at = footstep(rate, Surface.Wood, Gait.Walk, 80.0, 1)
    t.nearF64(`footstep: a rate of ${rate} is as it is asked`, toF64(at.length) / toF64(rate), toF64(step.length) / toF64(RATE), 0.002)
    t.ok(`footstep: at a rate of ${rate} it keeps its promises`, sound(at))
  }
  for (const surface of surfaces()) {
    const row: f32[][] = []
    const firsts: f32[][] = []
    for (const seed of manySeeds()) {
      row.push(footstep(8000, surface, Gait.Walk, 80.0, seed))
      for (const sound of new Footsteps(8000, surface, Gait.Walk, 80.0, 2, seed).sounds) {
        firsts.push(sound.slice())
      }
    }
    t.ok(`${surfaceName(surface)}: every seed is a step of its own`, allDiffer(row))
    t.ok(`${surfaceName(surface)}: every seed is a Footsteps of its own`, allDiffer(firsts))
  }
}

/** Every blow, scrape and break keeps the promises, whatever it is given. */
const testDeedsSound = (t: Suite): void => {
  const odd: f64[] = [0.5, 1.0, 1e9, -1.0, INFINITE, NAN]
  for (const kind of deeds()) {
    for (const material of materials()) {
      let whole = true
      let again = true
      let click: f64 = 0.0
      for (const x of odd) {
        for (const xs of [deed(kind, RATE, material, x, 0.7, 4), deed(kind, RATE, material, 0.3, x, 4)]) {
          whole = whole && sound(xs) && toF64(xs.length) <= 3.01 * toF64(RATE)
          click = Math.max(click, clickSize(xs, toI32(xs.length) - 48, toI32(xs.length)))
        }
        again = again && same(deed(kind, RATE, material, 0.3, x, 4), deed(kind, RATE, material, 0.3, x, 4))
      }
      const name = `${deedName(kind)}, ${materialName(material)}`
      t.ok(`${name}: in range, 0 at both ends and 3 seconds at most`, whole)
      t.ok(`${name}: the same call gives the same sound`, again)
      t.ok(`${name}: no end clicks`, click < CLICK)
      t.ok(`${name}: another seed is another sound`, alike(deed(kind, RATE, material, 0.3, 0.7, 1), deed(kind, RATE, material, 0.3, 0.7, 2)) < ALIKE)
      t.ok(`${name}: no force is silence`, peakOf(deed(kind, RATE, material, 0.3, 0.0, 1)) === 0.0)
      t.ok(`${name}: a force that is not a number is none`, peakOf(deed(kind, RATE, material, 0.3, NAN, 1)) === 0.0)
    }
  }
  t.nearF64("scrape: as long as it is told", toF64(scrape(RATE, Material.Wood, 0.3, 0.5, 1.25, 1).length) / toF64(RATE), 1.25, 0.001)
  t.nearF64("scrape: no shorter than 0.05 s", toF64(scrape(RATE, Material.Wood, 0.3, 0.5, -1.0, 1).length) / toF64(RATE), 0.05, 0.001)
  t.nearF64("scrape: no longer than 10 s", toF64(scrape(8000, Material.Wood, 0.3, 0.5, INFINITE, 1).length) / 8000.0, 10.0, 0.001)
  t.nearF64("scrape: a length that is not a number is 0.5 s", toF64(scrape(RATE, Material.Wood, 0.3, 0.5, NAN, 1).length) / toF64(RATE), 0.5, 0.001)
}

export const main = (): i32 => {
  const t = new Suite("sound_foley")
  testSurfacesApart(t)
  testStepsDiffer(t)
  testTouches(t)
  testGaitAndWeight(t)
  testStepsSound(t)
  testShuffle(t)
  testVariants(t)
  testMoved(t)
  testForce(t)
  testSize(t)
  testTraits(t)
  testModes(t)
  testParts(t)
  testRates(t)
  testShower(t)
  testDeedsSound(t)
  testLimits(t)
  return t.done()
}
