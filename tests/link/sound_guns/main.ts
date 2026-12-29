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
import { Suite } from "nish/testing"
import { badSamples, bandDb, clickSize, decaySeconds, loudnessDb, peakOf, pitchOf, sampleAt, spectrum } from "../sound_measure"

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
    t.ok(`${name}: a room rings for less time than the open does`, room.length < near.length)
    t.ok(`${name}: suppressed and far are clean`, isSound(quiet) && isSound(far))
  }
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

/** One shot in a world of its own. */
class Range {
  gun: Gun = Gun.Rifle
  dx: f64 = 0.0
  dy: f64 = 0.0
  dz: f64 = -1.0
  reach: f64 = 2000.0
  ex: f64 = 0.0
  ey: f64 = 0.0
  ez: f64 = 0.0
  lead: f64 = 1200.0
  /** What the gun is told of the lead, when it is not what the world has. */
  told: f64 = -1.0
  /** How fast the bullet flies, when it is not what the gun is made with. */
  bulletSpeed: f64 = -1.0
  start: f64 = 4800.0
  /** Which of the three sounds has its volume: the others are turned down. */
  blast: boolean = true
  crack: boolean = true
  whiz: boolean = true
  voices: i32 = 0

  /** Fire it, and mix `seconds` of what is heard, the louder ear of each frame. */
  fire(seconds: f64): f32[] {
    const world = new SoundWorld()
    world.headphones(false)
    world.setLead(this.lead)
    world.listen(this.ex, this.ey, this.ez, 0.0, 0.0, -1.0, 0.0, 1.0, 0.0)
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
      0.0,
      0.0,
      0.0,
      this.dx,
      this.dy,
      this.dz,
      this.reach,
      this.ex,
      this.ey,
      this.ez,
      this.start
    )
    this.voices = voice === SOUND_NO_VOICE ? -1 : world.voiceCount()
    return heard(world, seconds)
  }

  /** The frame one of the three sounds starts to be heard on. */
  arrival(which: i32): f64 {
    this.blast = which === 0
    this.crack = which === 1
    this.whiz = which === 2
    return toF64(reaches(this.fire(2.0), which === 2 ? 1.0 : 0.1))
  }

  /** How far the listener is from the muzzle, in metres. */
  away(): f64 {
    return Math.sqrt(this.ex * this.ex + this.ey * this.ey + this.ez * this.ez)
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
   * When the crack is heard, in frames after the shot: the soonest a call from
   * anywhere on the path arrives. It is found by looking, so it shares no
   * formula with the module.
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
    return this.callFrom(low)
  }
}

/** What a world plays for some seconds, the louder ear of each frame. */
const heard = (world: SoundWorld, seconds: f64): f32[] => {
  const out: f32[] = []
  const block = new Float32Array(1024)
  for (let i: i32 = 0; toF64(i) * 512.0 < seconds * toF64(RATE) && i < 100000; i++) {
    world.mix(block, 512)
    let left: f64 = 0.0
    let even = true
    for (const x of block) {
      if (even) {
        left = toF64(x)
      } else {
        out.push(toF32(Math.max(Math.abs(left), Math.abs(toF64(x)))))
      }
      even = !even
    }
  }
  return out
}

/** Check the times of one shot against the geometry; `waits` is the longest the shot itself is held back. */
const timed = (t: Suite, name: string, range: Range, waits: f64): void => {
  const crack = range.arrival(1)
  const blast = range.arrival(0)
  const gap = range.callFrom(0.0) - range.soonest()
  t.ok(`${name}: the crack comes first`, crack < blast && gap > 0.0)
  within(t, `${name}: the gap is the geometry's, ±1 ms`, blast - crack - gap, -MILLISECOND, MILLISECOND)
  const due = range.start + Math.max(range.callFrom(0.0) - range.lead, 0.0)
  within(t, `${name}: the blast waits no longer than it may`, blast - due, -MILLISECOND, waits + MILLISECOND)
}

const testWorld = (t: Suite): void => {
  const leads: f64[] = [0.0, 1200.0, 4800.0]
  for (const lead of leads) {
    const a = new Range()
    a.lead = lead
    a.ex = 3.0
    a.ez = -100.0
    timed(t, `lead ${lead}, 100 m down and 3 m aside`, a, 0.0)
    a.ex = -40.0
    a.ey = 5.0
    a.ez = -300.0
    timed(t, `lead ${lead}, 300 m down and 40 m aside`, a, 0.0)
    // The crack is so near and so soon that the shot itself has to wait.
    a.ex = 1.0
    a.ey = 0.0
    a.ez = -8.0
    a.start = SOUND_NOW
    timed(t, `lead ${lead}, 8 m down and fired now`, a, lead)
  }
  const b = new Range()
  b.gun = Gun.Sniper
  b.dx = 30.0
  b.dy = 10.0
  b.dz = -40.0
  b.ex = 130.0
  b.ey = 40.0
  b.ez = -150.0
  timed(t, "a direction of any length", b, 0.0)
  b.gun = Gun.Smg
  b.ex = 95.0
  b.ey = 30.0
  b.ez = -120.0
  timed(t, "a bullet hardly faster than sound", b, 0.0)
}

const testWhiz = (t: Suite): void => {
  const a = new Range()
  a.ex = 2.0
  a.ez = -200.0
  // It is loudest when the bullet is nearest, and that is heard 2 m of sound later.
  const due = a.start + Math.max(a.callFrom(200.0) - a.lead, 0.0)
  within(t, "whiz: loudest as the bullet passes", a.arrival(2) - due, -5.0 * MILLISECOND, 5.0 * MILLISECOND)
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
}

const testTakes = (t: Suite): void => {
  const world = new SoundWorld()
  const gun = new WorldGun(world, new GunSound(Gun.Rifle), 7)
  const first = gun.nextShot()
  const second = gun.nextShot()
  const third = gun.nextShot()
  const fourth = gun.nextShot()
  t.ok("a burst is four takes", first !== second && second !== third && third !== fourth && fourth !== first)
  t.eqI32("and then the first again", gun.nextShot(), first)
  t.ok("the crack and the whiz are two more", gun.crackSound() > fourth && gun.whizSound() > gun.crackSound())
  // A world with no room keeps nothing, and a shot in it is not heard.
  const full = new SoundWorld(1)
  const silent = new WorldGun(full, new GunSound(Gun.Rifle), 7)
  const voice = shotInWorld(full, silent, 0.0, 0.0, 0.0, 0.0, 0.0, -1.0, 500.0, 2.0, 0.0, -200.0, SOUND_NOW)
  t.eqI32("a world with no room", voice, SOUND_NO_VOICE)
}

export const main = (): i32 => {
  const t = new Suite("sound_guns")
  testShots(t)
  testForms(t)
  testLengths(t)
  testExplosions(t)
  testBullets(t)
  testLimits(t)
  testWorld(t)
  testWhiz(t)
  testCounts(t)
  testBadTimes(t)
  testTakes(t)
  return t.done()
}
