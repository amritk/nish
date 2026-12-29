// Write any sound of the library to a WAV file, to listen to it outside a game:
//
//     build/nish examples/sound/wav.ts --link build/wav
//     build/wav                              prints the name of every sound
//     build/wav rifle rifle.wav              writes one
//     build/wav rifle another.wav 7          writes the take of seed 7
//
// A name is the kind of sound and then which one: `suppressed-rifle`,
// `walk-gravel`, `impact-glass`, `effect-laser`. The file has one channel of
// 16-bit samples, 48,000 a second.
//
// A beep and the three waves of `synth-` are the same whatever the seed.
//
// It exits 0 when the file is written, 1 when it cannot be, and 2 when the name
// or the seed is not one, or there is a name and no file.
// smoke: skip writes a file, whose bytes tests/suite/gfx.js checks for every sound
import { writeFileSync } from "nish:fs"
import { Effect, Start } from "nish/sound/effects"
import { footstep, Gait, impact, Material, scrape, shatter, Surface } from "nish/sound/foley"
import {
  Bomb,
  bomb,
  bulletCrack,
  bulletWhiz,
  Grenade,
  Gun,
  GunSound,
  grenade,
  gunHandling,
  gunShot,
  Handling,
  ricochet,
} from "nish/sound/guns"
import { synthSilence, synthTone } from "nish/synth"

const RATE: i32 = 48000
const LEAST_SEED: f64 = -2147483648.0
const MOST_SEED: f64 = 2147483647.0
/** A hundred seconds: longer than any sound here, and short enough that its bytes fit the header's `i32`. */
const LONGEST: i32 = 4800000
// The four letters that name each part of a WAV file, the first in the lowest byte.
const RIFF: i32 = 0x46464952
const WAVE: i32 = 0x45564157
const FMT: i32 = 0x20746d66
const DATA: i32 = 0x61746164

/** The kinds of sound, in the order `kinds` lists them. */
enum Make {
  Near,
  Suppressed,
  Far,
  Indoors,
  Handled,
  Grenades,
  Bombs,
  Bullets,
  Walk,
  Run,
  Crouch,
  Jump,
  Land,
  Impact,
  Scrape,
  Shatter,
  Effects,
  Synth,
}

/** One kind of sound: what its names start with, and how each goes on. */
class Kind {
  readonly make: Make
  readonly prefix: string
  readonly names: string[]

  constructor(make: Make, prefix: string, names: string[]) {
    this.make = make
    this.prefix = prefix
    this.names = names
  }
}

const gunNames = (): string[] => ["pistol", "smg", "rifle", "sniper", "shotgun", "machine-gun"]

const groundNames = (): string[] => [
  "concrete",
  "tile",
  "wood",
  "metal-grate",
  "metal-plate",
  "gravel",
  "sand",
  "grass",
  "snow",
  "water",
  "carpet",
  "glass",
]

const stuffNames = (): string[] => ["wood", "metal", "glass", "concrete", "plastic", "earth", "body"]

/** Every sound there is. The names of a kind are in the order of its enum. */
const kinds = (): Kind[] => [
  new Kind(Make.Near, "", gunNames()),
  new Kind(Make.Suppressed, "suppressed-", gunNames()),
  new Kind(Make.Far, "far-", gunNames()),
  new Kind(Make.Indoors, "indoor-", gunNames()),
  new Kind(Make.Handled, "gun-", [
    "dry-fire",
    "magazine-out",
    "magazine-in",
    "bolt",
    "slide",
    "pump",
    "draw",
    "casing",
    "shell",
  ]),
  new Kind(Make.Grenades, "grenade-", ["explosive", "flash", "ringing", "smoke"]),
  new Kind(Make.Bombs, "bomb-", ["beep", "plant", "defuse", "blast"]),
  new Kind(Make.Bullets, "bullet-", ["crack", "whiz", "ricochet"]),
  new Kind(Make.Walk, "walk-", groundNames()),
  new Kind(Make.Run, "run-", groundNames()),
  new Kind(Make.Crouch, "crouch-", groundNames()),
  new Kind(Make.Jump, "jump-", groundNames()),
  new Kind(Make.Land, "land-", groundNames()),
  new Kind(Make.Impact, "impact-", stuffNames()),
  new Kind(Make.Scrape, "scrape-", stuffNames()),
  new Kind(Make.Shatter, "shatter-", stuffNames()),
  new Kind(Make.Effects, "effect-", [
    "laser",
    "explosion",
    "jump",
    "pickup",
    "hit",
    "hit-marker",
    "headshot",
    "power-up",
    "knife",
    "door",
    "clothing",
    "gear",
    "menu-move",
    "menu-select",
    "menu-back",
  ]),
  new Kind(Make.Synth, "synth-", ["square", "triangle", "noise"]),
]

const guns = (): Gun[] => [Gun.Pistol, Gun.Smg, Gun.Rifle, Gun.Sniper, Gun.Shotgun, Gun.MachineGun]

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

const grounds = (): Surface[] => [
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

const stuffs = (): Material[] => [
  Material.Wood,
  Material.Metal,
  Material.Glass,
  Material.Concrete,
  Material.Plastic,
  Material.Earth,
  Material.Body,
]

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

const shot = (gun: Gun, make: Make, seed: i32): f32[] => {
  const sound = new GunSound(gun)
  sound.suppressed = make === Make.Suppressed
  sound.indoors = make === Make.Indoors
  sound.distance = make === Make.Far ? 400.0 : 0.0
  return gunShot(RATE, sound, seed)
}

const gaitOf = (make: Make): Gait => {
  switch (make) {
    case Make.Run:
      return Gait.Run
    case Make.Crouch:
      return Gait.Crouch
    case Make.Jump:
      return Gait.Jump
    case Make.Land:
      return Gait.Land
    default:
      return Gait.Walk
  }
}

/** Half a second of one of `nish/synth`'s waves: 0 square, 1 triangle, 2 noise, as it numbers them. */
const tone = (wave: i32): f32[] => {
  const wide = synthSilence(0.5, RATE)
  synthTone(wide, RATE, 0.0, 0.5, 440.0, 440.0, wave, 0.5, 6.0)
  return wide.map((x) => toF32(x))
}

/** Sound `at` of a kind. The arrays here are as long as the kind's names, so it is empty for none of them. */
const render = (make: Make, at: i32, seed: i32): f32[] => {
  switch (make) {
    case Make.Near:
    case Make.Suppressed:
    case Make.Far:
    case Make.Indoors: {
      const all = guns()
      return at < toI32(all.length) ? shot(all[at], make, seed) : []
    }
    case Make.Handled: {
      const all = handlings()
      return at < toI32(all.length) ? gunHandling(RATE, all[at], seed) : []
    }
    case Make.Grenades: {
      const all: Grenade[] = [Grenade.Explosive, Grenade.Flash, Grenade.Ringing, Grenade.Smoke]
      return at < toI32(all.length) ? grenade(RATE, all[at], seed) : []
    }
    case Make.Bombs: {
      const all: Bomb[] = [Bomb.Beep, Bomb.Plant, Bomb.Defuse, Bomb.Blast]
      return at < toI32(all.length) ? bomb(RATE, all[at], seed) : []
    }
    case Make.Bullets:
      if (at === 0) {
        return bulletCrack(RATE, seed)
      }
      return at === 1 ? bulletWhiz(RATE, seed) : ricochet(RATE, seed)
    case Make.Impact:
    case Make.Scrape:
    case Make.Shatter: {
      const all = stuffs()
      if (at >= toI32(all.length)) {
        return []
      }
      if (make === Make.Impact) {
        return impact(RATE, all[at], 0.5, 0.8, seed)
      }
      return make === Make.Scrape
        ? scrape(RATE, all[at], 0.5, 0.8, 0.5, seed)
        : shatter(RATE, all[at], 0.5, 0.8, seed)
    }
    case Make.Effects: {
      const all = starts()
      return at < toI32(all.length) ? new Effect(all[at]).render(RATE, seed) : []
    }
    case Make.Synth:
      return tone(at)
    default: {
      const all = grounds()
      return at < toI32(all.length) ? footstep(RATE, all[at], gaitOf(make), 80.0, seed) : []
    }
  }
}

/** The samples of the sound called `name`, or none when there is no such sound. */
const soundOf = (name: string, seed: i32): f32[] => {
  for (const kind of kinds()) {
    for (let i: i32 = 0; i < toI32(kind.names.length); i++) {
      if (`${kind.prefix}${kind.names[i]}` === name) {
        return render(kind.make, i, seed)
      }
    }
  }
  return []
}

/** Append `v`'s low `bytes` bytes, least significant first. */
const pushLittle = (out: u8[], v: i32, bytes: i32): void => {
  for (let i: i32 = 0; i < bytes; i++) {
    out.push(toU8((v >> (i * 8)) & 255))
  }
}

/** `samples` as a WAV file: a RIFF header, then one channel of 16-bit samples, each clipped to -1..1. Empty past `LONGEST`. */
const wavBytes = (samples: readonly f32[]): u8[] => {
  const count = toI32(samples.length)
  if (count < 0 || count > LONGEST) {
    return []
  }
  const size = count * 2
  const out: u8[] = []
  pushLittle(out, RIFF, 4)
  pushLittle(out, 36 + size, 4)
  pushLittle(out, WAVE, 4)
  pushLittle(out, FMT, 4)
  pushLittle(out, 16, 4)
  // Format 1 is plain samples, and one channel.
  pushLittle(out, 1, 2)
  pushLittle(out, 1, 2)
  pushLittle(out, RATE, 4)
  pushLittle(out, RATE * 2, 4)
  pushLittle(out, 2, 2)
  pushLittle(out, 16, 2)
  pushLittle(out, DATA, 4)
  pushLittle(out, size, 4)
  for (const x of samples) {
    const held = Math.min(Math.max(toF64(x), -1.0), 1.0)
    pushLittle(out, toI32(Math.round(held * 32767.0)), 2)
  }
  return out
}

/** Whether `word` is digits, with a minus before them or not. `Number` also reads spaces, "" and 0x7. */
const isWhole = (word: string): boolean => {
  let digits = false
  for (let i: i32 = 0; i < toI32(word.length); i++) {
    const c: i32 = word.charCodeAt(i)
    const minus = i === 0 && c === 45
    if (!minus && (c < 48 || c > 57)) {
      return false
    }
    digits = !minus
  }
  return digits
}

export const main = (): i32 => {
  const args = process.argv
  if (args.length < 3) {
    if (args.length === 2) {
      console.error("wav: name a file to write the sound to, as wav <sound> <file> [seed]")
      return 2
    }
    console.log("wav <sound> <file> [seed]")
    for (const kind of kinds()) {
      for (const name of kind.names) {
        console.log(`${kind.prefix}${name}`)
      }
    }
    return 0
  }
  const name = args[1]
  const file = args[2]
  const word = args.length > 3 ? args[3] : "1"
  const seed: f64 = Number(word)
  if (!isWhole(word) || seed < LEAST_SEED || seed > MOST_SEED) {
    console.error("wav: the seed is a whole number of 32 bits")
    return 2
  }
  const samples = soundOf(name, toI32(seed))
  if (samples.length === 0) {
    console.error(`wav: there is no sound called ${name}; run it alone for the names`)
    return 2
  }
  if (writeFileSync(file, wavBytes(samples)).isErr()) {
    console.error(`wav: cannot write ${file}`)
    return 1
  }
  console.log(`${file}: ${toF64(samples.length) / toF64(RATE)} s`)
  return 0
}
