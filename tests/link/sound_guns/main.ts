// `nish/sound/guns`, measured. Every gun is read against what its module comment
// promises: how soon it peaks, how much of it is low, what a suppressor and a
// distance take away, and how far apart two takes are. The world is rendered
// offline and the times of the crack and the blast are read from the samples,
// against times worked out here by another road than the module takes.
//
// Compiled with `--deny-panics`, which refuses a call that could stop the
// program: this file calls every export, so it is also the proof that none can.
import {
  Bomb,
  bomb,
  bombBeepGap,
  bombSeconds,
  bulletCrack,
  bulletWhiz,
  Grenade,
  grenade,
  grenadeSeconds,
  Gun,
  GunSound,
  gunHandling,
  gunShot,
  Handling,
  handlingSeconds,
  ricochet,
  shotInWorld,
  WorldGun,
} from "nish/sound/guns"
import { SOUND_NO_VOICE, SOUND_NOW, SoundWorld } from "nish/sound/mixer"
import { Tuning } from "nish/sound/parts"
import { Suite } from "nish/testing"
import { badSamples, bandDb, clickSize, decaySeconds, loudnessDb, peakOf, pitchOf, sampleAt, spectrum } from "../sound_measure"
import { apart as farthest, isFinished, pinned, trials, tuned, tunes } from "../sound_music/listen"

const RATE: i32 = 48000
const ZERO: f64 = 0.0
const NAN: f64 = ZERO / ZERO
const INFINITE: f64 = 1.0 / ZERO
/** The speed of sound the world uses, in metres a second. */
const SPEED: f64 = 343.0
/** A millisecond, in frames. */
const MILLISECOND: f64 = 48.0
/** The most a sound may jump by where it starts or ends. */
const CLICK: f64 = 0.02
/** The loudest any sound may be. */
const LOUDEST: f64 = 0.9501
/** How many takes of each gun are compared. */
const TAKES: i32 = 6

/** Every gun, from the most low sound to the least. */
const guns = (): Gun[] => [Gun.Shotgun, Gun.Sniper, Gun.MachineGun, Gun.Rifle, Gun.Smg, Gun.Pistol]

/** The name of a gun. */
const gunName = (gun: Gun): string => {
  switch (gun) {
    case Gun.Pistol:
      return "pistol"
    case Gun.Smg:
      return "smg"
    case Gun.Rifle:
      return "rifle"
    case Gun.Sniper:
      return "sniper"
    case Gun.Shotgun:
      return "shotgun"
    default:
      return "machine gun"
  }
}

/** Every sound of handling a gun, in the order of the enum. */
const handlings = (): Handling[] => [
  Handling.DryFire,
  Handling.MagazineOut,
  Handling.MagazineIn,
  Handling.Bolt,
  Handling.Slide,
  Handling.Pump,
  Handling.Draw,
  Handling.Casing,
  Handling.Shell,
]

/** The length the documentation gives a sound of handling, in seconds. */
const handlingLength = (what: Handling): f64 => {
  switch (what) {
    case Handling.DryFire:
      return 0.12
    case Handling.MagazineOut:
      return 0.35
    case Handling.MagazineIn:
      return 0.4
    case Handling.Bolt:
      return 0.8
    case Handling.Slide:
      return 0.4
    case Handling.Pump:
      return 0.5
    case Handling.Draw:
      return 0.5
    case Handling.Casing:
      return 0.7
    default:
      return 0.5
  }
}

/** Every sound of a grenade, in the order of the enum. */
const grenades = (): Grenade[] => [Grenade.Explosive, Grenade.Flash, Grenade.Ringing, Grenade.Smoke]

/** The length the documentation gives a sound of a grenade, in seconds. */
const grenadeLength = (what: Grenade): f64 => {
  switch (what) {
    case Grenade.Explosive:
      return 2.5
    case Grenade.Flash:
      return 1.5
    case Grenade.Ringing:
      return 5.0
    default:
      return 6.0
  }
}

/** Every sound of the bomb, in the order of the enum. */
const bombs = (): Bomb[] => [Bomb.Beep, Bomb.Plant, Bomb.Defuse, Bomb.Blast]

/** The length the documentation gives a sound of the bomb, in seconds. */
const bombLength = (what: Bomb): f64 => {
  switch (what) {
    case Bomb.Beep:
      return 0.12
    case Bomb.Plant:
      return 1.5
    case Bomb.Defuse:
      return 1.5
    default:
      return 4.0
  }
}

/** The seeds a sound can be asked for by: small, far apart, negative and the ends. */
const manySeeds = (): i32[] => [0, 1, 9, 1025, 65537, -1, -2, 2147483647, -2147483648]

/** `xs` with quiet before it, so the window of a spectrum opens on its start and not at its foot. */
const centred = (xs: readonly f32[]): f32[] => {
  const placed: f32[] = []
  for (let i: i32 = 0; i < 65536; i++) {
    placed.push(toF32(sampleAt(xs, i - 32768)))
  }
  return placed
}

/** How much of `xs` is between two pitches, in dB below the whole of it. */
const share = (xs: readonly f32[], low: f64, high: f64): f64 => {
  const power = spectrum(centred(xs), 0)
  return bandDb(power, RATE, low, high) - bandDb(power, RATE, 0.0, 24000.0)
}

/** The first sample as loud as `part` of the peak. */
const reaches = (xs: readonly f32[], part: f64): i32 => {
  const least = peakOf(xs) * part
  let i: i32 = 0
  for (const x of xs) {
    if (Math.abs(toF64(x)) >= least) {
      return i
    }
    i = i < 2147483647 ? i + 1 : i
  }
  return -1
}

/** The loudness of the first 0.3 s, which is most of a shot whatever its tail does. */
const loudness = (xs: readonly f32[]): f64 => loudnessDb(xs, 0, RATE / 10 * 3)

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

/** Whether a sound is one: samples that are numbers, in range, and quiet at both ends. */
const isSound = (xs: readonly f32[]): boolean => {
  const n = toI32(xs.length)
  return (
    n > 0 &&
    badSamples(xs) === 0 &&
    peakOf(xs) > 0.0 &&
    peakOf(xs) <= LOUDEST &&
    sampleAt(xs, 0) === 0.0 &&
    sampleAt(xs, n - 1) === 0.0 &&
    clickSize(xs, n - 48, n) <= CLICK
  )
}

/** Whether a sound is `seconds` long, to the frame. */
const lasts = (xs: readonly f32[], seconds: f64): boolean =>
  Math.abs(toF64(xs.length) - seconds * toF64(RATE)) <= 1.0

/** Say that a check passed, or by how much it did not. */
const within = (t: Suite, name: string, got: f64, low: f64, high: f64): void => {
  if (got >= low && got <= high) {
    t.pass(name)
  } else {
    t.fail(name, `${got} is not from ${low} to ${high}`)
  }
}

/** One take of a gun, set up by the caller. */
const take = (gun: Gun, suppressed: boolean, distance: f64, seed: i32): f32[] => {
  const sound = new GunSound(gun)
  sound.suppressed = suppressed
  sound.distance = distance
  return gunShot(RATE, sound, seed)
}

const testShots = (t: Suite): void => {
  let above: f64 = INFINITE
  for (const gun of guns()) {
    const name = gunName(gun)
    let slowest: f64 = 0.0
    let clean = true
    let quietest: f64 = INFINITE
    let loudest: f64 = -INFINITE
    let low: f64 = 0.0
    for (let seed: i32 = 0; seed < TAKES; seed++) {
      const xs = take(gun, false, 0.0, seed)
      slowest = Math.max(slowest, toF64(reaches(xs, 1.0)))
      clean = clean && isSound(xs)
      quietest = Math.min(quietest, loudness(xs))
      loudest = Math.max(loudest, loudness(xs))
      low += (loudness(xs) + share(xs, 0.0, 200.0)) / toF64(TAKES)
    }
    t.ok(`${name}: clean samples, quiet at both ends`, clean)
    within(t, `${name}: peaks within a millisecond`, slowest, 0.0, MILLISECOND)
    within(t, `${name}: takes match in loudness within 1 dB`, loudest - quietest, 0.0, 1.0)
    const one = take(gun, false, 0.0, 1)
    t.ok(`${name}: one seed is one sound`, same(one, take(gun, false, 0.0, 1)))
    within(t, `${name}: two seeds are two sounds`, alike(one, take(gun, false, 0.0, 2)), 0.0, 0.98)
    t.ok(`${name}: no more low sound than the gun before`, low < above)
    above = low
  }
}

const testForms = (t: Suite): void => {
  for (const gun of guns()) {
    const name = gunName(gun)
    const near = take(gun, false, 0.0, 1)
    const quiet = take(gun, true, 0.0, 1)
    within(t, `${name}: suppressed is 15 dB quieter`, loudness(near) - loudness(quiet), 15.0, 30.0)
    const bright = share(near, 4000.0, 24000.0)
    const highs = bright - share(quiet, 4000.0, 24000.0)
    const lows = share(near, 0.0, 400.0) - share(quiet, 0.0, 400.0)
    within(t, `${name}: suppressed loses the highs most`, highs - lows, 6.0, 90.0)
    let before = bright
    let falls = true
    const distances: f64[] = [100.0, 400.0, 1500.0]
    for (const metres of distances) {
      const now = share(take(gun, false, metres, 1), 4000.0, 24000.0)
      falls = falls && now < before - 3.0
      before = now
    }
    t.ok(`${name}: the highs fall with the distance`, falls)
    // How long the sound stays near its peak: a far shot has its onset spread.
    const far = take(gun, false, 400.0, 1)
    t.ok(`${name}: the onset spreads with the distance`, spread(far) > 3.0 * spread(near))
    const inside = new GunSound(gun)
    inside.indoors = true
    const room = gunShot(RATE, inside, 1)
    t.ok(`${name}: a room is another sound, and a clean one`, isSound(room) && alike(near, room) < 0.98)
    t.ok(`${name}: a room rings for less than half of the time the open does`, lasts(room, inside.tailSeconds * 0.45))
    within(t, `${name}: the action is heard`, actionRise(gun, false), 0.05, 6.0)
    within(t, `${name}: the action is heard when suppressed`, actionRise(gun, true), 0.05, 6.0)
    t.ok(`${name}: suppressed and far are clean`, isSound(quiet) && isSound(far))
  }
}

/** How much louder the action makes the time it is heard in, in dB, on the average of the takes. */
const actionRise = (gun: Gun, suppressed: boolean): f64 => {
  const sound = new GunSound(gun)
  sound.suppressed = suppressed
  const from = toI32(sound.actionSeconds * toF64(RATE))
  const to = toI32((sound.actionSeconds + 0.03) * toF64(RATE))
  let sum: f64 = 0.0
  for (let seed: i32 = 0; seed < TAKES; seed++) {
    const usual = new GunSound(gun)
    usual.suppressed = suppressed
    const without = new GunSound(gun)
    without.suppressed = suppressed
    without.action = 0.0
    sum += loudnessDb(gunShot(RATE, usual, seed), from, to) - loudnessDb(gunShot(RATE, without, seed), from, to)
  }
  return sum / toF64(TAKES)
}

/**
 * How far under the peak an action at full strength is, in dB, when it is late
 * enough and the shot dry enough to be alone.
 */
const actionLevel = (suppressed: boolean): f64 => {
  const sound = new GunSound(Gun.Rifle)
  sound.suppressed = suppressed
  sound.tail = 0.0
  sound.action = 1.0
  sound.actionSeconds = 0.5
  const xs = gunShot(RATE, sound, 1)
  return peakDb(xs) - loudnessDb(xs, RATE / 10 * 4, RATE / 10 * 6)
}

/** The peak of a sound, in dB of full scale. */
const peakDb = (xs: readonly f32[]): f64 => (20.0 * Math.log(peakOf(xs))) / Math.log(10.0)

/** What the settings of a shot do, on a rifle. */
const testLayers = (t: Suite): void => {
  within(t, "the action: its level", actionLevel(false), 23.0, 25.0)
  within(t, "the action: its level when suppressed", actionLevel(true), 24.5, 26.5)
  const open = new GunSound(Gun.Rifle)
  open.tail = 1.0
  open.tailSeconds = 2.0
  const outside = gunShot(RATE, open, 1)
  open.indoors = true
  const room = gunShot(RATE, open, 1)
  within(t, "the open rings for its tail", decaySeconds(outside, RATE, RATE / 2, RATE / 2 * 3, RATE / 20), 1.8, 2.2)
  within(t, "a room rings for less than half of it", decaySeconds(room, RATE, RATE / 5, RATE / 10 * 7, RATE / 20), 0.7, 0.9)
  const late = new GunSound(Gun.Rifle)
  late.tailSeconds = 0.1
  late.actionSeconds = 0.5
  t.ok("a shot waits for its action", lasts(gunShot(RATE, late, 1), 0.6))
  const rifle = take(Gun.Rifle, false, 0.0, 1)
  within(t, "a shot is pressed down, so it is dense", peakDb(rifle) - loudness(rifle), 21.8, 23.8)
}

/** The loudest of `xs` in a stretch, as a part of its peak. */
const strength = (xs: readonly f32[], from: f64, to: f64): f64 => {
  let most: f64 = 0.0
  for (let i = toI32(from * toF64(RATE)); i < toI32(to * toF64(RATE)) && i < toI32(xs.length); i++) {
    most = Math.max(most, Math.abs(sampleAt(xs, i)))
  }
  return most / peakOf(xs)
}

/** The strongest pitch of `xs` in the sixth of a second from `at` seconds, in Hz. */
const pitchAt = (xs: readonly f32[], at: f64): f64 =>
  pitchOf(spectrum(cut(xs, toI32(at * toF64(RATE))), 0), RATE, 300.0, 20000.0)

/** How much of `xs` is between two pitches in the sixth of a second from `at` seconds, in dB below all of it. */
const shareAt = (xs: readonly f32[], at: f64, low: f64, high: f64): f64 => share(cut(xs, toI32(at * toF64(RATE))), low, high)

/** How many times a sound gets louder again, by 6 dB or more, in steps of 5 ms. */
const strikes = (xs: readonly f32[]): i32 => {
  let n: i32 = 0
  let least: f64 = INFINITE
  let most: f64 = -INFINITE
  let rising = false
  for (let i: i32 = 0; i < toI32(xs.length) - 240; i += 240) {
    const now = loudnessDb(xs, i, i + 240)
    if (rising) {
      most = Math.max(most, now)
      if (now < most - 6.0) {
        rising = false
        least = now
      }
    } else {
      least = Math.min(least, now)
      if (now > least + 6.0) {
        rising = true
        most = now
        n = n < 99 ? n + 1 : n
      }
    }
  }
  return n
}

/** The parts of the other sounds, each heard where it should be. */
const testParts = (t: Suite): void => {
  const casing = gunHandling(RATE, Handling.Casing, 1)
  const shell = gunHandling(RATE, Handling.Shell, 1)
  within(t, "a casing rings high", pitchAt(casing, 0.0), 3500.0, 5000.0)
  within(t, "a shell knocks low", pitchAt(shell, 0.0), 750.0, 1050.0)
  within(t, "a casing bounces", toF64(strikes(casing)), 3.0, 7.0)
  within(t, "a shell bounces", toF64(strikes(shell)), 3.0, 7.0)
  const smoke = grenade(RATE, Grenade.Smoke, 1)
  within(t, "smoke: still hisses at 3 s", strength(smoke, 3.0, 3.2), 0.1, 0.5)
  within(t, "smoke: and most of that is high", shareAt(smoke, 3.0, 1200.0, 7000.0), -3.0, 0.0)
  within(t, "explosive: things land after it", shareAt(grenade(RATE, Grenade.Explosive, 1), 0.5, 1200.0, 6000.0), -7.0, 0.0)
  within(t, "bomb blast: things land after it", shareAt(bomb(RATE, Bomb.Blast, 1), 0.8, 1200.0, 6000.0), -15.0, 0.0)
  const plant = bomb(RATE, Bomb.Plant, 1)
  for (let i: i32 = 0; i < 6; i++) {
    const from = 0.03 + 0.16 * toF64(i)
    within(t, `plant: key ${i}`, strength(plant, from, from + 0.12), 0.4, 1.0)
  }
  within(t, "plant: and then the long tone", pitchAt(plant, 1.25), 1990.0, 2010.0)
  const defuse = bomb(RATE, Bomb.Defuse, 1)
  within(t, "defuse: a tone", pitchAt(defuse, 1.0), 1300.0, 1600.0)
  within(t, "defuse: that falls", pitchAt(defuse, 1.2), 800.0, 1100.0)
  const crack = bulletCrack(RATE, 1)
  within(t, "crack: hisses after its shock", strength(crack, 0.001, 0.01), 0.1, 0.4)
  within(t, "crack: and for a while", strength(crack, 0.06, 0.08), 0.001, 0.01)
  const whiz = bulletWhiz(RATE, 1)
  within(t, "whiz: high as it comes", shareAt(whiz, -0.11, 300.0, 1400.0), -40.0, -11.0)
  within(t, "whiz: low as it goes", shareAt(whiz, 0.12, 300.0, 1400.0), -9.0, -3.0)
  within(t, "ricochet: two whines beat", toF64(strikes(ricochet(RATE, 1))), 10.0, 25.0)
  // The ends of a sound that is loud right up to them.
  const beep = bomb(RATE, Bomb.Beep, 1)
  within(t, "a sound fades out at its end", strength(beep, 0.115, 0.12) / strength(beep, 0.09, 0.1), 0.0, 0.25)
  within(t, "a sound comes in at its start", strength(grenade(RATE, Grenade.Ringing, 1), 0.0, 0.005), 0.0, 0.2)
}

/** The samples it takes for half of the energy of the first 0.1 s to arrive. */
const spread = (xs: readonly f32[]): f64 => {
  let all: f64 = 0.0
  for (let i: i32 = 0; i < RATE / 10; i++) {
    all += sampleAt(xs, i) * sampleAt(xs, i)
  }
  let sum: f64 = 0.0
  for (let i: i32 = 0; i < RATE / 10; i++) {
    sum += sampleAt(xs, i) * sampleAt(xs, i)
    if (sum >= all * 0.5) {
      return toF64(i) + 1.0
    }
  }
  return 0.0
}

const testLengths = (t: Suite): void => {
  const short = new GunSound(Gun.Pistol)
  short.indoors = true
  short.tailSeconds = 0.1
  short.actionSeconds = 0.01
  t.ok("the shortest shot is 0.15 s", lasts(gunShot(RATE, short, 1), 0.15))
  let i: i32 = 0
  for (const what of handlings()) {
    const seconds = handlingLength(what)
    t.nearF64(`handling ${i}: its documented length`, handlingSeconds(what), seconds, 0.0)
    let right = true
    let clean = true
    for (const seed of manySeeds()) {
      const xs = gunHandling(RATE, what, seed)
      right = right && lasts(xs, seconds)
      clean = clean && isSound(xs) && clickSize(xs, 0, 4) <= CLICK
    }
    t.ok(`handling ${i}: every take is that long`, right)
    t.ok(`handling ${i}: no click at either end`, clean)
    within(t, `handling ${i}: two seeds are two sounds`, alike(gunHandling(RATE, what, 1), gunHandling(RATE, what, 2)), 0.0, 0.98)
    i = i < 99 ? i + 1 : i
  }
  i = 0
  for (const what of grenades()) {
    const seconds = grenadeLength(what)
    const xs = grenade(RATE, what, 1)
    t.nearF64(`grenade ${i}: its documented length`, grenadeSeconds(what), seconds, 0.0)
    t.ok(`grenade ${i}: clean, and that long`, isSound(xs) && lasts(xs, seconds))
    i = i < 99 ? i + 1 : i
  }
  i = 0
  for (const what of bombs()) {
    const seconds = bombLength(what)
    const xs = bomb(RATE, what, 1)
    t.nearF64(`bomb ${i}: its documented length`, bombSeconds(what), seconds, 0.0)
    t.ok(`bomb ${i}: clean, and that long`, isSound(xs) && lasts(xs, seconds))
    i = i < 99 ? i + 1 : i
  }
}

const testExplosions = (t: Suite): void => {
  const ringing = grenade(RATE, Grenade.Ringing, 1)
  const power = spectrum(ringing, 0)
  within(t, "ringing: at 4,000 Hz", pitchOf(power, RATE, 100.0, 20000.0), 3990.0, 4010.0)
  within(t, "ringing: falls 60 dB in its 5 s", decaySeconds(ringing, RATE, RATE, RATE * 4, RATE / 10), 4.75, 5.25)
  // At 8,000 Hz all four seconds fit in the half of the spectrum after the quiet.
  const blast = bomb(8000, Bomb.Blast, 1)
  const whole = spectrum(centred(blast), 0)
  const low = bandDb(whole, 8000, 0.0, 120.0) - bandDb(whole, 8000, 0.0, 4000.0)
  within(t, "bomb blast: more than half of it is under 120 Hz", low, -3.0, 0.0)
  const explosive = grenade(RATE, Grenade.Explosive, 1)
  const flash = grenade(RATE, Grenade.Flash, 1)
  t.ok("a flash has less low sound than an explosive", share(flash, 0.0, 200.0) < share(explosive, 0.0, 200.0) - 6.0)
  const beep = bomb(RATE, Bomb.Beep, 1)
  within(t, "bomb beep: at 2,000 Hz", pitchOf(spectrum(centred(beep), 0), RATE, 100.0, 20000.0), 1990.0, 2010.0)
  t.nearF64("beeps are a second apart when the fuse is lit", bombBeepGap(40.0, 40.0), 1.0, 1e-12)
  t.nearF64("beeps are halfway at half of the fuse", bombBeepGap(20.0, 40.0), 0.55, 1e-12)
  t.nearF64("beeps are a tenth of a second apart at the end", bombBeepGap(0.0, 40.0), 0.1, 1e-12)
  t.nearF64("more left than the fuse is the whole fuse", bombBeepGap(90.0, 40.0), 1.0, 1e-12)
  t.nearF64("less than nothing left is nothing left", bombBeepGap(-3.0, 40.0), 0.1, 1e-12)
  t.nearF64("no fuse is one of 40 s", bombBeepGap(20.0, 0.0), 0.55, 1e-12)
  t.nearF64("a fuse that is not a number is one of 40 s", bombBeepGap(20.0, NAN), 0.55, 1e-12)
  t.nearF64("time left that is not a number is nothing left", bombBeepGap(NAN, 40.0), 0.1, 1e-12)
}

const testBullets = (t: Suite): void => {
  const crack = bulletCrack(RATE, 1)
  t.ok("crack: clean", isSound(crack))
  // The N: from the top, a quarter of a millisecond straight down to as far below 0.
  const top = sampleAt(crack, 1)
  within(t, "crack: starts at its top", top / peakOf(crack), 0.95, 1.0)
  within(t, "crack: is through 0 halfway down", (sampleAt(crack, 6) + sampleAt(crack, 7)) / top, -0.1, 0.1)
  within(t, "crack: goes as far below", sampleAt(crack, 12) / top, -1.1, -0.9)
  within(t, "crack: and is over", sampleAt(crack, 13) / top, -0.1, 0.1)
  within(t, "crack: peaks within a millisecond", toF64(reaches(crack, 1.0)), 0.0, MILLISECOND)
  const whiz = bulletWhiz(RATE, 1)
  t.ok("whiz: clean", isSound(whiz))
  within(t, "whiz: loudest 0.08 s in", toF64(reaches(whiz, 1.0)), 0.075 * 48000.0, 0.085 * 48000.0)
  const spin = ricochet(RATE, 1)
  t.ok("ricochet: clean", isSound(spin))
  const early = pitchOf(spectrum(cut(spin, 1000), 0), RATE, 500.0, 8000.0)
  const late = pitchOf(spectrum(cut(spin, 24000), 0), RATE, 500.0, 8000.0)
  t.ok("ricochet: its whine falls", late < early * 0.8)
  t.ok("crack: 0.15 s", lasts(crack, 0.15))
  t.ok("whiz: 0.3 s", lasts(whiz, 0.3))
  t.ok("ricochet: 0.8 s", lasts(spin, 0.8))
  t.ok("ricochet: two seeds are two sounds", alike(spin, ricochet(RATE, 2)) < 0.9)
}

/** A sixth of a second of `xs`, from `from`. */
const cut = (xs: readonly f32[], from: i32): f32[] => {
  const part: f32[] = []
  for (let i: i32 = 0; i < 8192; i++) {
    part.push(toF32(sampleAt(xs, toI32(toF64(i) + toF64(from)))))
  }
  return part
}

/** Bad settings, rates and seeds: every one gives a clean sound. */
const testLimits = (t: Suite): void => {
  const bads: f64[] = [NAN, INFINITE, -INFINITE, -1.0, 1e300, 0.0]
  for (const bad of bads) {
    let clean = true
    for (const suppressed of [false, true]) {
      const sound = new GunSound(Gun.Rifle)
      sound.suppressed = suppressed
      sound.indoors = suppressed
      sound.blastSeconds = bad
      sound.body = bad
      sound.bodySeconds = bad
      sound.gas = bad
      sound.gasSeconds = bad
      sound.gasHz = bad
      sound.action = bad
      sound.actionHz = bad
      sound.actionSeconds = bad
      sound.tail = bad
      sound.tailSeconds = bad
      sound.distance = bad
      sound.bulletSpeed = bad
      clean = clean && isSound(gunShot(RATE, sound, 1))
      sound.loudness = bad
      const quiet = gunShot(RATE, sound, 1)
      clean = clean && badSamples(quiet) === 0 && peakOf(quiet) <= LOUDEST
    }
    t.ok(`every setting at ${bad}`, clean)
  }
  const usual = toF64(gunHandling(RATE, Handling.DryFire, 1).length)
  for (const rate of [0, -1, 999, 1000001, -2147483648, 2147483647]) {
    const right =
      toF64(gunHandling(rate, Handling.DryFire, 1).length) === usual &&
      same(gunShot(rate, new GunSound(Gun.Pistol), 1), take(Gun.Pistol, false, 0.0, 1)) &&
      same(grenade(rate, Grenade.Flash, 1), grenade(RATE, Grenade.Flash, 1)) &&
      same(bomb(rate, Bomb.Beep, 1), bomb(RATE, Bomb.Beep, 1)) &&
      same(bulletCrack(rate, 1), bulletCrack(RATE, 1)) &&
      same(bulletWhiz(rate, 1), bulletWhiz(RATE, 1)) &&
      same(ricochet(rate, 1), ricochet(RATE, 1))
    t.ok(`a rate of ${rate} is 48,000`, right)
  }
  for (const rate of [1000, 8000, 44100, 96000]) {
    let clean = true
    for (const gun of guns()) {
      const xs = gunShot(rate, new GunSound(gun), 1)
      clean = clean && badSamples(xs) === 0 && peakOf(xs) <= LOUDEST && peakOf(xs) > 0.0
    }
    t.ok(`guns at ${rate} samples a second`, clean)
    const others = [grenade(rate, Grenade.Ringing, 1), bomb(rate, Bomb.Beep, 1), bulletCrack(rate, 1)]
    let heardAll = true
    for (const xs of others) {
      heardAll = heardAll && badSamples(xs) === 0 && peakOf(xs) <= LOUDEST && peakOf(xs) > 0.25
    }
    t.ok(`ringing, a beep and a crack at ${rate} samples a second`, heardAll)
    // Each seed has its own hiss, which can be loud on one sample by chance.
    let shocked = true
    for (const seed of manySeeds()) {
      shocked = shocked && sampleAt(bulletCrack(rate, seed), 1) > 0.5
    }
    t.ok(`a crack starts with its shock at ${rate} samples a second`, shocked)
  }
  let clean = true
  for (const seed of manySeeds()) {
    clean = clean && isSound(gunShot(RATE, new GunSound(Gun.Rifle), seed))
    clean = clean && isSound(bulletCrack(RATE, seed)) && isSound(bulletWhiz(RATE, seed)) && isSound(ricochet(RATE, seed))
    clean = clean && isSound(grenade(RATE, Grenade.Flash, seed)) && isSound(bomb(RATE, Bomb.Plant, seed))
  }
  t.ok("every seed gives a sound", clean)
}

/** What each ear heard. */
class Ears {
  readonly left: f32[] = []
  readonly right: f32[] = []

  /** The louder ear of each frame. */
  both(): f32[] {
    const out: f32[] = []
    for (let i: i32 = 0; i < toI32(this.left.length); i++) {
      out.push(toF32(Math.max(Math.abs(sampleAt(this.left, i)), Math.abs(sampleAt(this.right, i)))))
    }
    return out
  }
}

/**
 * One shot in a world of its own. The muzzle is far from the middle of the
 * world on all three axes, so a place worked out without it is a wrong one.
 */
class Range {
  gun: Gun = Gun.Rifle
  readonly x: f64 = 700.0
  readonly y: f64 = -90.0
  readonly z: f64 = 400.0
  dx: f64 = 0.0
  dy: f64 = 0.0
  dz: f64 = -1.0
  reach: f64 = 2000.0
  /** Where the listener is from the muzzle: right, up and back. */
  ex: f64 = 0.0
  ey: f64 = 0.0
  ez: f64 = 0.0
  lead: f64 = 1200.0
  /** What the gun is told of the lead, when it is not what the world has. */
  told: f64 = -1.0
  /** How fast the bullet flies, when it is not what the gun is made with. */
  bulletSpeed: f64 = -1.0
  start: f64 = 4800.0
  /** How long the world has played for when the gun is fired, in seconds. */
  before: f64 = 0.0
  headphones: boolean = false
  /** Which of the three sounds has its volume: the others are turned down. */
  blast: boolean = true
  crack: boolean = true
  whiz: boolean = true
  voices: i32 = 0

  /** The world the shot is fired in, with the listener in their place. */
  world(): SoundWorld {
    const world = new SoundWorld()
    world.headphones(this.headphones)
    world.setLead(this.lead)
    world.listen(this.x + this.ex, this.y + this.ey, this.z + this.ez, 0.0, 0.0, -1.0, 0.0, 1.0, 0.0)
    return world
  }

  /** Fire it, and mix `seconds` of what is heard from then on. */
  fire(seconds: f64): Ears {
    const world = this.world()
    heard(world, this.before)
    const sound = new GunSound(this.gun)
    sound.bulletSpeed = this.bulletSpeed === -1.0 ? sound.bulletSpeed : this.bulletSpeed
    const gun = new WorldGun(world, sound, 7)
    gun.lead = this.told === -1.0 ? this.lead : this.told
    gun.volume = this.blast ? gun.volume : 0.0
    gun.crackVolume = this.crack ? gun.crackVolume : 0.0
    gun.whizVolume = this.whiz ? gun.whizVolume : 0.0
    const voice = shotInWorld(
      world,
      gun,
      this.x,
      this.y,
      this.z,
      this.dx,
      this.dy,
      this.dz,
      this.reach,
      this.x + this.ex,
      this.y + this.ey,
      this.z + this.ez,
      this.start
    )
    this.voices = voice === SOUND_NO_VOICE ? -1 : world.voiceCount()
    return heard(world, seconds)
  }

  /** Fire it with one of the three sounds heard: 0 is the blast, 1 the crack and 2 the whiz. */
  alone(which: i32): Ears {
    this.blast = which === 0
    this.crack = which === 1
    this.whiz = which === 2
    return this.fire(2.0)
  }

  /** The frame one of the three sounds starts to be heard on, or the whiz is loudest on. */
  arrival(which: i32): f64 {
    return toF64(reaches(this.alone(which).both(), which === 2 ? 1.0 : 0.1))
  }

  /** What one of the three sounds is heard as when it is put `metres` down the path by hand, `volume` loud. */
  placed(which: i32, metres: f64, volume: f64): Ears {
    const world = this.world()
    const gun = new WorldGun(world, new GunSound(this.gun), 7)
    const sound = which === 0 ? gun.nextShot() : which === 1 ? gun.crackSound() : gun.whizSound()
    const size = Math.sqrt(this.dx * this.dx + this.dy * this.dy + this.dz * this.dz)
    const part = metres / size
    world.playAt(sound, this.x + this.dx * part, this.y + this.dy * part, this.z + this.dz * part, volume, SOUND_NOW)
    return heard(world, 2.0)
  }

  /** When something that flies `metres` down the path and then calls out is heard, in frames after the shot. */
  callFrom(metres: f64): f64 {
    const size = Math.sqrt(this.dx * this.dx + this.dy * this.dy + this.dz * this.dz)
    const x = this.ex - (this.dx / size) * metres
    const y = this.ey - (this.dy / size) * metres
    const z = this.ez - (this.dz / size) * metres
    return (metres / new GunSound(this.gun).bulletSpeed + Math.sqrt(x * x + y * y + z * z) / SPEED) * toF64(RATE)
  }

  /**
   * How far down the path the crack comes from, in metres: where a call is
   * heard the soonest from. It is found by looking, so it shares no formula
   * with the module.
   */
  soonest(): f64 {
    let low: f64 = 0.0
    let high = this.reach
    for (let i: i32 = 0; i < 200; i++) {
      const a = low + (high - low) / 3.0
      const b = high - (high - low) / 3.0
      if (this.callFrom(a) < this.callFrom(b)) {
        high = b
      } else {
        low = a
      }
    }
    return low
  }
}

/** What a world plays for some seconds. */
const heard = (world: SoundWorld, seconds: f64): Ears => {
  const out = new Ears()
  const block = new Float32Array(1024)
  for (let i: i32 = 0; toF64(i) * 512.0 < seconds * toF64(RATE) && i < 100000; i++) {
    world.mix(block, 512)
    let left = true
    for (const x of block) {
      if (left) {
        out.left.push(x)
      } else {
        out.right.push(x)
      }
      left = !left
    }
  }
  return out
}

/** Check the times of one shot against the geometry. */
const timed = (t: Suite, name: string, range: Range): void => {
  const crack = range.arrival(1)
  const blast = range.arrival(0)
  const from = range.soonest()
  const soonest = range.callFrom(from)
  const gap = range.callFrom(0.0) - soonest
  t.ok(`${name}: the crack comes first`, crack < blast && gap > 0.0)
  within(t, `${name}: the gap is the geometry's, ±1 ms`, blast - crack - gap, -MILLISECOND, MILLISECOND)
  // The crack is given as much early as the world cannot take off it. The shot
  // is held back only by the part of that which is before the call.
  const start = Math.max(range.start, 0.0)
  const flight = (from / new GunSound(range.gun).bulletSpeed) * toF64(RATE)
  const early = Math.max(range.lead - (soonest - flight), 0.0)
  const waits = Math.max(early - flight - start, 0.0)
  const due = Math.max(start + waits + range.callFrom(0.0) - range.lead, 0.0)
  within(t, `${name}: the blast waits no longer than it must`, blast - due, -MILLISECOND, MILLISECOND)
}

const testWorld = (t: Suite): void => {
  const leads: f64[] = [0.0, 1200.0, 4800.0]
  for (const lead of leads) {
    const a = new Range()
    a.lead = lead
    a.ex = 3.0
    a.ez = -100.0
    timed(t, `lead ${lead}, 100 m down and 3 m aside`, a)
    a.ex = -40.0
    a.ey = 5.0
    a.ez = -300.0
    timed(t, `lead ${lead}, 300 m down and 40 m aside`, a)
    // The crack is so near and so soon that the shot itself has to wait.
    a.ex = 1.0
    a.ey = 0.0
    a.ez = -8.0
    a.start = SOUND_NOW
    timed(t, `lead ${lead}, 8 m down and fired now`, a)
    // Fired later, there is time for the crack to start early.
    a.start = 48000.0
    timed(t, `lead ${lead}, 8 m down and fired in a second`, a)
  }
  const b = new Range()
  b.gun = Gun.Sniper
  b.dx = 30.0
  b.dy = 10.0
  b.dz = -40.0
  b.ex = 130.0
  b.ey = 40.0
  b.ez = -150.0
  timed(t, "a direction of any length", b)
  b.gun = Gun.Smg
  b.ex = 95.0
  b.ey = 30.0
  b.ez = -120.0
  timed(t, "a bullet hardly faster than sound", b)
}

/** Whiz times: it is loudest when the bullet is nearest, and that is heard 2 m of sound later. */
const testWhiz = (t: Suite): void => {
  const lengths: f64[] = [200.0, 80.0, 40.0]
  for (const metres of lengths) {
    const a = new Range()
    a.ex = 2.0
    a.ez = -metres
    const due = a.start + a.callFrom(metres) - a.lead
    within(t, `whiz: loudest as the bullet passes ${metres} m down`, a.arrival(2) - due, -5.0 * MILLISECOND, 5.0 * MILLISECOND)
  }
}

/** A world that has played for a while: a shot fired now is heard as one fired at the start of a new world is. */
const testClock = (t: Suite): void => {
  const downs: f64[] = [200.0, 8.0]
  for (const metres of downs) {
    const a = new Range()
    a.ex = 1.0
    a.ez = -metres
    a.start = SOUND_NOW
    const times: f64[] = [a.arrival(0), a.arrival(1), a.arrival(2)]
    a.before = 1.0
    const starts: f64[] = [SOUND_NOW, 4800.0]
    for (const start of starts) {
      a.start = start
      let which: i32 = 0
      let right = true
      for (const time of times) {
        right = right && Math.abs(a.arrival(which) - time) <= 1.0
        which = which < 2 ? which + 1 : which
      }
      t.ok(`a second into a world, ${metres} m down, a start of ${start} is now`, right)
    }
  }
}

/** How much louder `a` is than `b` in the ear that differs the most, in dB. */
const apart = (a: Ears, b: Ears): f64 => {
  const n = toI32(a.left.length)
  return Math.max(
    Math.abs(loudnessDb(a.left, 0, n) - loudnessDb(b.left, 0, n)),
    Math.abs(loudnessDb(a.right, 0, n) - loudnessDb(b.right, 0, n))
  )
}

/**
 * Where each sound comes from, and how loud it is: the same in each ear as one
 * put there by hand. The path crosses all three axes and passes the listener on
 * one side, and above or below them.
 */
const testPlaces = (t: Suite): void => {
  const sides: f64[] = [-1.0, 1.0]
  for (const side of sides) {
    const a = new Range()
    a.headphones = true
    a.dx = 3.0
    a.dy = 1.0
    a.dz = -4.0
    // 78 m down the path, and then 3.9 m from it, at a right angle.
    a.ex = 45.9 + 2.4 * side
    a.ey = 15.3 + 2.4 * side
    a.ez = -61.2 + 2.4 * side
    const near = `side ${side}`
    within(t, `the blast: from the muzzle, ${near}`, apart(a.alone(0), a.placed(0, 0.0, 12.0)), 0.0, 0.1)
    within(t, `the crack: from where it left the path, ${near}`, apart(a.alone(1), a.placed(1, a.soonest(), 6.0)), 0.0, 0.1)
    within(t, `the whiz: from where the bullet is nearest, ${near}`, apart(a.alone(2), a.placed(2, 78.0, 1.0)), 0.0, 0.1)
  }
}

/** How many voices a shot plays. */
const voices = (range: Range): i32 => {
  range.fire(0.02)
  return range.voices
}

const testCounts = (t: Suite): void => {
  const a = new Range()
  a.ex = 2.0
  a.ez = -200.0
  t.eqI32("a near miss is a blast, a crack and a whiz", voices(a), 3)
  a.ex = 5.1
  t.eqI32("past 5 m there is no whiz", voices(a), 2)
  a.ex = 4.9
  t.eqI32("within 5 m there is", voices(a), 3)
  a.gun = Gun.Pistol
  t.eqI32("a bullet slower than sound does not crack", voices(a), 2)
  a.gun = Gun.Rifle
  a.reach = 150.0
  t.eqI32("a bullet that stops short is a blast alone", voices(a), 1)
  // The shock leaves the path 2 m before the bullet is nearest.
  a.reach = 199.0
  t.eqI32("a bullet that stops between the two cracks and does not whiz", voices(a), 2)
  a.reach = NAN
  t.eqI32("a reach that is not a number is a blast alone", voices(a), 1)
  a.reach = INFINITE
  t.eqI32("a bullet that never stops", voices(a), 3)
  a.dz = 1.0
  t.eqI32("behind the gun there is only the blast", voices(a), 1)
  a.dz = 0.0
  t.eqI32("no direction is a blast alone", voices(a), 1)
  a.dz = NAN
  t.eqI32("a direction that is not a number is a blast alone", voices(a), 1)
  const lengths: f64[] = [-1e200, -1e-200]
  for (const length of lengths) {
    a.dz = length
    t.eqI32(`a direction ${length} long`, voices(a), 3)
  }
  a.dz = -1.0
  a.ex = 50.0
  a.ez = -10.0
  t.eqI32("beside the muzzle the shock does not pass", voices(a), 1)
  a.ex = 0.0
  a.ez = 0.0
  t.eqI32("the shooter hears the blast alone", voices(a), 1)
  a.ez = -200.0
  a.start = NAN
  t.eqI32("a start that is not a number is now", voices(a), 3)
  a.start = 4800.0
  a.bulletSpeed = 0.0
  t.eqI32("a bullet that does not fly is a blast alone", voices(a), 1)
  // 200 m in just over ten seconds, and in just under.
  a.bulletSpeed = 19.9
  t.eqI32("a bullet ten seconds away does not whiz", voices(a), 1)
  a.bulletSpeed = 20.1
  t.eqI32("a slow one that is sooner does", voices(a), 2)
  a.bulletSpeed = 342.0
  a.reach = INFINITE
  t.eqI32("at 342 m/s there is no crack", voices(a), 2)
  // This near the speed of sound, the shock leaves the path 13 m back for each metre aside.
  a.bulletSpeed = 344.0
  t.eqI32("at 344 m/s there is", voices(a), 3)
}

/** Starts and leads that make no sense: the shot is heard as one with the usual ones is. */
const testBadTimes = (t: Suite): void => {
  const a = new Range()
  a.ex = 2.0
  a.ez = -200.0
  a.start = SOUND_NOW
  const crack = a.arrival(1)
  const blast = a.arrival(0)
  const starts: f64[] = [NAN, -INFINITE, -48000.0]
  for (const start of starts) {
    a.start = start
    t.ok(`a start of ${start} is now`, a.arrival(1) === crack && a.arrival(0) === blast)
  }
  // A crack this near is moved by what the gun is told of the lead.
  a.start = 4800.0
  a.told = 1200.0
  const usual = a.arrival(1)
  a.told = 0.0
  const none = a.arrival(1)
  t.ok("a gun told of no lead cracks later", none > usual + MILLISECOND)
  a.told = NAN
  t.eqF64("a lead that is not a number is the usual one", a.arrival(1), usual)
  a.told = -1200.0
  t.eqF64("a lead under 0 is 0", a.arrival(1), none)
  // Without a place for the listener nothing is given early, and the shot still keeps its start.
  const world = a.world()
  const gun = new WorldGun(world, new GunSound(Gun.Rifle), 7)
  shotInWorld(world, gun, a.x, a.y, a.z, 0.0, 0.0, -1.0, 500.0, NAN, 0.0, 0.0, 48000.0)
  const lost = toF64(reaches(heard(world, 2.0).both(), 0.1))
  t.ok("a listener that is nowhere hears it no sooner than its start", lost >= 48000.0 && lost < 96000.0)
}

const testTakes = (t: Suite): void => {
  const world = new SoundWorld()
  const gun = new WorldGun(world, new GunSound(Gun.Rifle), 7)
  const first = gun.nextShot()
  const second = gun.nextShot()
  const third = gun.nextShot()
  const fourth = gun.nextShot()
  t.ok("a burst is four sounds", first !== second && second !== third && third !== fourth && fourth !== first)
  t.eqI32("and then the first again", gun.nextShot(), first)
  t.ok("the crack and the whiz are two more", gun.crackSound() > fourth && gun.whizSound() > gun.crackSound())
  // What is heard of five shots in a row, each when the one before is over.
  const range = new Range()
  const burst: f32[][] = []
  const loud = new WorldGun(world, new GunSound(Gun.Rifle), 7)
  world.listen(range.x, range.y, range.z, 0.0, 0.0, -1.0, 0.0, 1.0, 0.0)
  for (let i: i32 = 0; i < 5; i++) {
    shotInWorld(world, loud, range.x, range.y, range.z, 0.0, 0.0, 0.0, 0.0, range.x, range.y, range.z, SOUND_NOW)
    burst.push(heard(world, 1.5).left)
  }
  let closest: f64 = 0.0
  for (let i: i32 = 0; i < 4 && i < toI32(burst.length); i++) {
    for (let j: i32 = 0; j < i && j < toI32(burst.length); j++) {
      closest = Math.max(closest, alike(burst[i], burst[j]))
    }
  }
  within(t, "no two of the four takes are one sound", closest, 0.0, 0.98)
  t.ok("the fifth shot is the first take", burst.length === 5 && alike(burst[4], burst[0]) > 0.999)
  // A world with no room keeps nothing, and a shot in it is not heard.
  const full = new SoundWorld(1)
  const silent = new WorldGun(full, new GunSound(Gun.Rifle), 7)
  const voice = shotInWorld(full, silent, 0.0, 0.0, 0.0, 0.0, 0.0, -1.0, 500.0, 2.0, 0.0, -200.0, SOUND_NOW)
  t.eqI32("a world with no room", voice, SOUND_NO_VOICE)
}

/** What the left ear hears of one shot that passes it, crack and whiz and blast. */
const passing = (gun: Gun): f32[] => {
  const world = new SoundWorld(960000)
  const shooter = new WorldGun(world, new GunSound(gun), 7)
  shotInWorld(world, shooter, 0.0, 0.0, 0.0, 0.0, 0.0, -1.0, 500.0, 2.0, 0.0, -200.0, SOUND_NOW)
  return heard(world, 1.0).left
}

/**
 * The sounds as they were before `Tuning`, each held to a sum of its samples. A
 * call without a tuning has to give these for ever: a game that is already out
 * was mixed around them.
 */
const pins = (t: Suite): void => {
  pinned(t, "dry fire", gunHandling(RATE, Handling.DryFire, 7), 5760, 0.8984715543357997)
  pinned(t, "magazine out", gunHandling(RATE, Handling.MagazineOut, 7), 16800, 2.5149017280719783)
  pinned(t, "magazine in", gunHandling(RATE, Handling.MagazineIn, 7), 19200, 16.14962797547662)
  pinned(t, "bolt", gunHandling(RATE, Handling.Bolt, 7), 38400, 6.878404576659957)
  pinned(t, "slide", gunHandling(RATE, Handling.Slide, 7), 19200, 10.186813097076229)
  pinned(t, "pump", gunHandling(RATE, Handling.Pump, 7), 24000, 28.410309864223315)
  pinned(t, "draw", gunHandling(RATE, Handling.Draw, 7), 24000, 1.5452953772339215)
  pinned(t, "casing", gunHandling(RATE, Handling.Casing, 7), 33600, 1.1923520409987691)
  pinned(t, "shell", gunHandling(RATE, Handling.Shell, 7), 24000, 4.543806808606932)
  pinned(t, "grenade", grenade(RATE, Grenade.Explosive, 7), 120000, -134.5304408618802)
  pinned(t, "flash", grenade(RATE, Grenade.Flash, 7), 72000, -20.75943497680238)
  pinned(t, "ringing", grenade(RATE, Grenade.Ringing, 7), 240000, 0.04959507988520882)
  pinned(t, "smoke", grenade(RATE, Grenade.Smoke, 7), 288000, -18.996204466695982)
  pinned(t, "beep", bomb(RATE, Bomb.Beep, 7), 5760, 0.7326004132238557)
  pinned(t, "plant", bomb(RATE, Bomb.Plant, 7), 72000, 20.488926172404373)
  pinned(t, "defuse", bomb(RATE, Bomb.Defuse, 7), 72000, 8.423898143240002)
  pinned(t, "bomb", bomb(RATE, Bomb.Blast, 7), 192000, -202.6258748134354)
  pinned(t, "crack", bulletCrack(RATE, 7), 7200, -0.058631571234019284)
  pinned(t, "whiz", bulletWhiz(RATE, 7), 14400, 0.019501567922000695)
  pinned(t, "ricochet", ricochet(RATE, 7), 38400, 0.6029167950640029)
  // At the lowest rate the high rings are left out and the filters are held.
  pinned(t, "dry fire at 8000", gunHandling(8000, Handling.DryFire, 7), 960, 0.11329174622532179)
  pinned(t, "ricochet at 8000", ricochet(8000, 7), 6400, 0.13759287210859555)
  pinned(t, "shotgun", gunShot(RATE, new GunSound(Gun.Shotgun), 7), 65280, -58.53331530934625)
  pinned(t, "sniper", gunShot(RATE, new GunSound(Gun.Sniper), 7), 98880, -50.71775120862211)
  pinned(t, "machine gun", gunShot(RATE, new GunSound(Gun.MachineGun), 7), 55680, -34.65889526595125)
  pinned(t, "rifle", gunShot(RATE, new GunSound(Gun.Rifle), 7), 60480, -35.29237118044361)
  pinned(t, "smg", gunShot(RATE, new GunSound(Gun.Smg), 7), 41280, -24.938939633739395)
  pinned(t, "pistol", gunShot(RATE, new GunSound(Gun.Pistol), 7), 41280, -13.584972387772739)
  pinned(t, "a sniper's shot past the ear", passing(Gun.Sniper), 48128, -1342.2845297410854)
  pinned(t, "a rifle's shot past the ear", passing(Gun.Rifle), 48128, -803.4639645387713)
}

/** The name of a sound of handling a gun. */
const handlingName = (what: Handling): string => {
  switch (what) {
    case Handling.DryFire:
      return "dry fire"
    case Handling.MagazineOut:
      return "magazine out"
    case Handling.MagazineIn:
      return "magazine in"
    case Handling.Bolt:
      return "bolt"
    case Handling.Slide:
      return "slide"
    case Handling.Pump:
      return "pump"
    case Handling.Draw:
      return "draw"
    case Handling.Casing:
      return "casing"
    default:
      return "shell"
  }
}

/** The name of a sound of a grenade. */
const grenadeName = (what: Grenade): string => {
  switch (what) {
    case Grenade.Explosive:
      return "grenade"
    case Grenade.Flash:
      return "flash"
    case Grenade.Ringing:
      return "ringing"
    default:
      return "smoke"
  }
}

/** The name of a sound of the bomb. */
const bombName = (what: Bomb): string => {
  switch (what) {
    case Bomb.Beep:
      return "beep"
    case Bomb.Plant:
      return "plant"
    case Bomb.Defuse:
      return "defuse"
    default:
      return "bomb"
  }
}

/**
 * The sample at which the pressure of a blast first falls back through 0: where
 * the sum of its samples is greatest, which the noise on top of it hardly moves.
 */
const pushOf = (xs: readonly f32[]): f64 => {
  let sum: f64 = 0.0
  let most: f64 = 0.0
  let at: f64 = 0.0
  let end: f64 = 0.0
  for (const x of xs) {
    sum += toF64(x)
    at += 1.0
    if (sum > most) {
      most = sum
      end = at
    }
  }
  return end
}

/**
 * How long a blast pushes is its pitch, so a tuning's pitch changes it and its
 * length does not. `make` is a sound that has one.
 */
const pushes = (t: Suite, name: string, make: (tuning: Tuning | null) => f32[]): void => {
  const plain = pushOf(make(null))
  const long = pushOf(make(tuned(1.0, 1.0, 2.0)))
  t.ok(`${name}: length leaves the push alone`, long > plain * 0.85 && long < plain * 1.15)
  t.ok(
    `${name}: pitch is how short the push is`,
    pushOf(make(tuned(1.0, 0.5, 1.0))) > plain * 1.4 && pushOf(make(tuned(1.0, 2.0, 1.0))) < plain * 0.65
  )
}

/**
 * Pitch times `by` and length over it is what the sound of a rate `by` times
 * lower gives: the same samples, `by` times as fast. So every pitch and every
 * time in the sound has to follow its number. `off` is what they may differ by
 * between the fades, which no tuning changes. Two explosions are not held to
 * this, because a fade changes the peak they are levelled by.
 */
const followsRate = (t: Suite, name: string, sound: f32[], other: f32[], off: f64): void => {
  const far = farthest(sound, other, 300, toI32(sound.length) - 2000)
  if (sound.length === other.length && far <= off) {
    t.pass(`${name}: pitch and length together are another rate`)
  } else {
    t.fail(`${name}: pitch and length together are another rate`, `off by ${far}`)
  }
}

/** `followsRate`, an octave up at half the length and an octave down at twice it. */
const testRates = (t: Suite): void => {
  const exact: f64 = 0.000001
  const steps: f64[] = [2.0, 0.5]
  for (const by of steps) {
    const tuning = tuned(1.0, by, 1.0 / by)
    const rate = toI32(toF64(RATE) / by)
    const way = by > 1.0 ? "up" : "down"
    for (const what of handlings()) {
      followsRate(t, `${handlingName(what)} ${way}`, gunHandling(RATE, what, 7, tuning), gunHandling(rate, what, 7), exact)
    }
    followsRate(t, `grenade ${way}`, grenade(RATE, Grenade.Explosive, 7, tuning), grenade(rate, Grenade.Explosive, 7), 0.002)
    followsRate(t, `plant ${way}`, bomb(RATE, Bomb.Plant, 7, tuning), bomb(rate, Bomb.Plant, 7), exact)
    followsRate(t, `defuse ${way}`, bomb(RATE, Bomb.Defuse, 7, tuning), bomb(rate, Bomb.Defuse, 7), exact)
    followsRate(t, `bomb ${way}`, bomb(RATE, Bomb.Blast, 7, tuning), bomb(rate, Bomb.Blast, 7), 0.002)
    followsRate(t, `crack ${way}`, bulletCrack(RATE, 7, tuning), bulletCrack(rate, 7), exact)
    followsRate(t, `whiz ${way}`, bulletWhiz(RATE, 7, tuning), bulletWhiz(rate, 7), exact)
    followsRate(t, `ricochet ${way}`, ricochet(RATE, 7, tuning), ricochet(rate, 7), exact)
  }
}

/** What a tuning does to every sound that takes one. */
const testTunings = (t: Suite): void => {
  const all = trials()
  for (const what of handlings()) {
    const takes: f32[][] = []
    for (const tuning of all) {
      takes.push(gunHandling(RATE, what, 7, tuning))
    }
    tunes(t, handlingName(what), gunHandling(RATE, what, 7), takes, false)
  }
  for (const what of grenades()) {
    const takes: f32[][] = []
    for (const tuning of all) {
      takes.push(grenade(RATE, what, 7, tuning))
    }
    tunes(t, grenadeName(what), grenade(RATE, what, 7), takes, false)
  }
  for (const what of bombs()) {
    const takes: f32[][] = []
    for (const tuning of all) {
      takes.push(bomb(RATE, what, 7, tuning))
    }
    tunes(t, bombName(what), bomb(RATE, what, 7), takes, false)
  }
  const cracks: f32[][] = []
  const whizzes: f32[][] = []
  const ricochets: f32[][] = []
  for (const tuning of all) {
    cracks.push(bulletCrack(RATE, 7, tuning))
    whizzes.push(bulletWhiz(RATE, 7, tuning))
    ricochets.push(ricochet(RATE, 7, tuning))
  }
  tunes(t, "crack", bulletCrack(RATE, 7), cracks, false)
  tunes(t, "whiz", bulletWhiz(RATE, 7), whizzes, false)
  tunes(t, "ricochet", ricochet(RATE, 7), ricochets, false)
  pushes(t, "grenade", (tuning: Tuning | null): f32[] => grenade(RATE, Grenade.Explosive, 7, tuning))
  pushes(t, "flash", (tuning: Tuning | null): f32[] => grenade(RATE, Grenade.Flash, 7, tuning))
  pushes(t, "bomb", (tuning: Tuning | null): f32[] => bomb(RATE, Bomb.Blast, 7, tuning))
  pushes(t, "crack", (tuning: Tuning | null): f32[] => bulletCrack(RATE, 7, tuning))

  // At the lowest and the highest rate, where a filter and a ring meet their limits.
  let clean = true
  for (const rate of [1000, 8000, 192000]) {
    for (const tuning of [tuned(4.0, 4.0, 0.25), tuned(4.0, 0.25, 4.0)]) {
      for (const what of handlings()) {
        clean = clean && isFinished(gunHandling(rate, what, 7, tuning))
      }
      clean = clean && isFinished(grenade(rate, Grenade.Explosive, 7, tuning)) && isFinished(bomb(rate, Bomb.Blast, 7, tuning))
      clean = clean && isFinished(bulletCrack(rate, 7, tuning)) && isFinished(bulletWhiz(rate, 7, tuning))
      clean = clean && isFinished(ricochet(rate, 7, tuning))
    }
  }
  t.ok("a tuned sound is finished at every rate", clean)
}

export const main = (): i32 => {
  const t = new Suite("sound_guns")
  pins(t)
  testShots(t)
  testForms(t)
  testLayers(t)
  testParts(t)
  testLengths(t)
  testExplosions(t)
  testBullets(t)
  testLimits(t)
  testWorld(t)
  testWhiz(t)
  testClock(t)
  testPlaces(t)
  testCounts(t)
  testBadTimes(t)
  testTakes(t)
  testTunings(t)
  testRates(t)
  return t.done()
}
