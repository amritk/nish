// nish/sound/effects, measured. Every named sound keeps the module's promises
// (its level, its range, no click at either end, the same for the same seed),
// each says what it is for (a laser falls, a jump rises), and every field of
// `Effect` does what it says, from a plain tone with one thing changed.
import { Effect, Shape, Start } from "nish/sound/effects"
import { Material } from "nish/sound/foley"
import { Suite } from "nish/testing"
import { badSamples, bandDb, clickSize, loudnessDb, peakOf, sampleAt, spectrum } from "../sound_measure"

const RATE: i32 = 48000
const ZERO: f64 = 0.0
const NAN: f64 = ZERO / ZERO
const INFINITE: f64 = 1.0 / ZERO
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

/** The pitch of a tone from `from` to `to` seconds, in Hz, by counting where it climbs through 0. */
const pitchIn = (xs: readonly f32[], from: f64, to: f64): f64 => {
  let climbs: f64 = 0.0
  const end = toI32(to * toF64(RATE))
  for (let i: i32 = toI32(from * toF64(RATE)); i < end; i++) {
    if (sampleAt(xs, i) <= 0.0 && sampleAt(xs, i + 1) > 0.0) {
      climbs += 1.0
    }
  }
  return climbs / (to - from)
}

/** The loudness from `from` to `to` seconds, in dB. */
const loudIn = (xs: readonly f32[], from: f64, to: f64): f64 => loudnessDb(xs, toI32(from * toF64(RATE)), toI32(to * toF64(RATE)))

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

/** What every named sound promises. */
const testNamed = (t: Suite): void => {
  for (const start of starts()) {
    const name = startName(start)
    const effect = new Effect(start)
    let whole = true
    let levelled = true
    let repeats = true
    let differ = true
    let last: f32[] = []
    for (let seed: i32 = 0; seed < SEEDS; seed++) {
      const xs = effect.render(RATE, seed)
      whole = whole && clean(xs)
      levelled = levelled && Math.abs(peakOf(xs) - effect.level) < 0.00001
      repeats = repeats && same(xs, new Effect(start).render(RATE, seed))
      differ = differ && !same(xs, last)
      last = xs
    }
    t.ok(`${name}: in range, and no click at either end`, whole)
    t.ok(`${name}: as loud as its level`, levelled)
    t.ok(`${name}: the same seed is the same sound`, repeats)
    t.ok(`${name}: another seed is another sound`, differ)
    t.ok(`${name}: clean at 8,000 samples a second too`, badSamples(effect.render(8000, 1)) === 0 && peakOf(effect.render(8000, 1)) <= 0.95)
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

/** What each field of an `Effect` does. */
const testFields = (t: Suite): void => {
  const steady = plain().render(RATE, 1)
  t.nearF64("plain: its pitch", pitchIn(steady, 0.1, 0.3), 500.0, 5.0)
  t.nearF64("plain: as long as its hold and fall", seconds(steady), 0.5, 0.001)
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
  t.ok("hissTo: it closes as it goes", loudIn(closed, 0.3, 0.4) < loudIn(closed, 0.0, 0.1) - 6.0)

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

  const thick = plainHiss()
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

/** No setting, however odd, breaks the promises. */
const testOdd = (t: Suite): void => {
  const odd: f64[] = [NAN, INFINITE, -INFINITE, 0.0, -1.0, 1e300, 1e-300]
  for (let which: i32 = 0; which < FIELDS; which++) {
    let whole = true
    for (const x of odd) {
      const effect = everything()
      spoil(effect, which, x)
      const xs = effect.render(8000, 3)
      const n = toI32(xs.length)
      whole = whole && n > 0 && badSamples(xs) === 0 && peakOf(xs) <= 0.95 && sampleAt(xs, 0) === 0.0 && sampleAt(xs, n - 1) === 0.0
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
    const name = shape === Shape.Sine ? "sine" : shape === Shape.Triangle ? "triangle" : shape === Shape.Square ? "square" : "saw"
    t.ok(`${name}: no swell and no fall is still no click`, clean(sharp.render(RATE, 1)))
  }
  t.ok("a rate out of range is 48,000", same(everything().render(0, 1), everything().render(RATE, 1)))
  t.ok("the lowest rate is in range too", peakOf(everything().render(1000, 1)) <= 0.95 && sampleAt(everything().render(1000, 1), 0) === 0.0)
  const silent = plain()
  silent.tone = 0.0
  t.nearF64("nothing turned on is silence", peakOf(silent.render(RATE, 1)), 0.0, 0.0)
}

export const main = (): i32 => {
  const t = new Suite("sound_effects")
  testNamed(t)
  testCharacter(t)
  testFields(t)
  testOdd(t)
  return t.done()
}
