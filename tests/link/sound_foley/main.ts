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
import { badSamples, bandDb, clickSize, loudnessDb, peakOf, sampleAt, spectrum } from "../sound_measure"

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

/** The level of `xs` in each of the six bands, in dB below all six together. */
const bandsOf = (xs: readonly f32[]): f64[] => {
  // `spectrum` hears the middle of what it is given best, so the sound starts there.
  const placed = quiet(65536)
  let to: i32 = 30000
  for (const x of xs) {
    if (to >= 0 && to < toI32(placed.length)) {
      placed[to] = x
      to++
    }
  }
  const power = spectrum(placed, 0)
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

/** Steps in a row all differ, from one seed to the next and from a `Footsteps`. */
const testStepsDiffer = (t: Suite): void => {
  for (const surface of surfaces()) {
    const steps = new Footsteps(RATE, surface, Gait.Walk, 80.0, 8, 3)
    const row: f32[][] = []
    const seeded: f32[][] = []
    for (let i: i32 = 0; i < 8; i++) {
      row.push(steps.next().slice())
      seeded.push(footstep(RATE, surface, Gait.Walk, 80.0, i))
    }
    let most: f64 = 0.0
    for (let a: i32 = 0; a < toI32(row.length) && a < toI32(seeded.length); a++) {
      for (let b: i32 = 0; b < a && b < toI32(row.length) && b < toI32(seeded.length); b++) {
        most = Math.max(most, Math.max(alike(row[a], row[b]), alike(seeded[a], seeded[b])))
      }
    }
    const name = `${surfaceName(surface)}: eight steps in a row all differ`
    if (most < ALIKE) {
      t.pass(name)
    } else {
      t.fail(name, `two of them are ${most} alike`)
    }
  }
}

/** The way of stepping sets how loud a step is, and the weight how loud and how low. */
const testGaitAndWeight = (t: Suite): void => {
  for (const surface of surfaces()) {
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
  let light: f64 = 0.0
  let heavy: f64 = 0.0
  for (let seed: i32 = 0; seed < SEEDS; seed++) {
    light += brightness(footstep(RATE, Surface.Carpet, Gait.Walk, 40.0, seed))
    heavy += brightness(footstep(RATE, Surface.Carpet, Gait.Walk, 160.0, seed))
  }
  // Rounding alone moves the two apart a little, so ask for a real drop.
  t.ok("carpet: more weight is lower", heavy < 0.95 * light)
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
        whole = whole && sound(step) && seconds >= 0.27 && seconds <= 0.81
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
  t.ok("a rate out of range is 48,000", same(footstep(0, Surface.Wood, Gait.Walk, 80.0, 1), footstep(RATE, Surface.Wood, Gait.Walk, 80.0, 1)))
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

/** More force is louder and brighter, for every material, size and seed, at each rung of the ladder. */
const testForce = (t: Suite): void => {
  const forces: f64[] = [0.1, 0.2, 0.4, 0.7, 1.0]
  const sizes: f64[] = [0.1, 0.3, 1.0]
  for (const kind of [Deed.Impact, Deed.Scrape, Deed.Shatter]) {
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

/** A bigger thing is lower and rings for longer. */
const testSize = (t: Suite): void => {
  for (const material of materials()) {
    let lower: i32 = 0
    let longer: i32 = 0
    for (let seed: i32 = 0; seed < SEEDS; seed++) {
      const small = impact(RATE, material, 0.1, 0.6, seed)
      const big = impact(RATE, material, 1.0, 0.6, seed)
      if (brightness(big) < brightness(small)) {
        lower++
      }
      if (ringing(big) > ringing(small)) {
        longer++
      }
    }
    const name = materialName(material)
    t.eqI32(`${name}: bigger is lower, of 8`, lower, SEEDS)
    t.eqI32(`${name}: bigger rings for longer, of 8`, longer, SEEDS)
  }
}

/** The parts of a sound that are easy to lose without any other check seeing it. */
const testParts = (t: Suite): void => {
  let late: f64 = 0.0
  for (let seed: i32 = 0; seed < SEEDS; seed++) {
    const splash = footstep(RATE, Surface.Water, Gait.Land, 80.0, seed)
    late += loudnessDb(splash, 7200, 10560) - loudnessDb(splash, 0, 2400)
  }
  t.ok("water: bubbles go on after the splash", late > -15.0 * toF64(SEEDS))
  // At 1,000 samples a second every mode of this glass is too high to be heard, and must not fold down.
  const folded = impact(1000, Material.Glass, 0.3, 0.8, 1)
  t.ok("glass: a mode above the rate is left out", loudnessDb(folded, 150, 300) < loudnessDb(folded, 0, 50) - 60.0)
  // The thud of a body outlasts its modes, so it sets how long the sound is.
  t.ok("body: a big thud is not cut short", toI32(impact(RATE, Material.Body, 10.0, 0.8, 1).length) > 14400)
}

/** A break is a blow and then a shower of small ones, which a blow alone does not have. */
const testShower = (t: Suite): void => {
  for (const material of [Material.Wood, Material.Glass]) {
    let blow: f64 = 0.0
    let broken: f64 = 0.0
    for (let seed: i32 = 0; seed < SEEDS; seed++) {
      const once = impact(RATE, material, 0.3, 0.8, seed)
      const all = shatter(RATE, material, 0.3, 0.8, seed)
      blow += loudnessDb(once, 7200, 16800) - loudnessDb(once, 0, 2400)
      broken += loudnessDb(all, 7200, 16800) - loudnessDb(all, 0, 2400)
    }
    const name = `${materialName(material)}: a break is still falling after the blow`
    if (broken > blow + 10.0 * toF64(SEEDS)) {
      t.pass(name)
    } else {
      t.fail(name, `${blow / toF64(SEEDS)} dB for a blow, ${broken / toF64(SEEDS)} dB for a break`)
    }
  }
}

/** Every blow, scrape and break keeps the promises, whatever it is given. */
const testDeedsSound = (t: Suite): void => {
  const odd: f64[] = [0.5, 1.0, 1e9, -1.0, INFINITE, NAN]
  for (const kind of [Deed.Impact, Deed.Scrape, Deed.Shatter]) {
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
    const name = deedName(kind)
    t.ok(`${name}: a rate out of range is 48,000`, same(deed(kind, -5, Material.Metal, 0.3, 0.7, 1), deed(kind, RATE, Material.Metal, 0.3, 0.7, 1)))
    t.ok(`${name}: a low rate is in range too`, sound(deed(kind, 1000, Material.Metal, 0.01, 1.0, 1)))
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
  testGaitAndWeight(t)
  testStepsSound(t)
  testShuffle(t)
  testMoved(t)
  testForce(t)
  testSize(t)
  testParts(t)
  testShower(t)
  testDeedsSound(t)
  return t.done()
}
