// `nish/sound/instruments`, measured: the pitch, the ends and the loudness of
// every instrument, and how it goes into the bank.
import {
  Drum,
  drumHit,
  drumKit,
  drumNote,
  DRUMS,
  HIGHEST_NOTE,
  Instrument,
  LOWEST_NOTE,
  noteHz,
  noteSound,
  Timbre,
} from "nish/sound/instruments"
import { SOUND_NO_SOUND, SOUND_NOW, SOUND_RATE, SoundWorld } from "nish/sound/mixer"
import { Tuning } from "nish/sound/parts"
import { Suite } from "nish/testing"
import { badSamples, bandDb, cents, loudnessDb, peakOf, pitchOf, sampleAt, spectrum } from "../sound_measure"
import { apart, heard, pinned, trials, tuned, tunes } from "./listen"

const ZERO: f64 = 0.0
const NAN: f64 = ZERO / ZERO
/** How far a note may be from its pitch, in cents. */
const CENTS: f64 = 3.0

const pitched = (): Timbre[] => [
  Timbre.Bass,
  Timbre.Pluck,
  Timbre.Pad,
  Timbre.Lead,
  Timbre.ElectricPiano,
  Timbre.Bells,
]

const drums = (): Drum[] => [
  Drum.Kick,
  Drum.Snare,
  Drum.Clap,
  Drum.Hat,
  Drum.OpenHat,
  Drum.LowTom,
  Drum.HighTom,
  Drum.Ride,
  Drum.Crash,
]

/** The name of an instrument. */
export const timbreName = (timbre: Timbre): string => {
  switch (timbre) {
    case Timbre.Bass:
      return "bass"
    case Timbre.Pluck:
      return "plucked string"
    case Timbre.Pad:
      return "pad"
    case Timbre.Lead:
      return "lead"
    case Timbre.ElectricPiano:
      return "electric piano"
    case Timbre.Bells:
      return "bells"
    default:
      return "drums"
  }
}

/** The name of a drum. */
const drumName = (drum: Drum): string => {
  switch (drum) {
    case Drum.Kick:
      return "kick"
    case Drum.Snare:
      return "snare"
    case Drum.Clap:
      return "clap"
    case Drum.Hat:
      return "hat"
    case Drum.OpenHat:
      return "open hat"
    case Drum.LowTom:
      return "low tom"
    case Drum.HighTom:
      return "high tom"
    case Drum.Ride:
      return "ride"
    default:
      return "crash"
  }
}

/** How far the strongest tone near a note's pitch is from it, in cents. */
export const offPitch = (xs: readonly f32[], from: i32, note: i32): f64 => {
  const hz = noteHz(note)
  return Math.abs(cents(pitchOf(spectrum(xs, from), SOUND_RATE, hz * 0.9, hz * 1.11), hz))
}

const pitches = (t: Suite): void => {
  for (const timbre of pitched()) {
    let worst: f64 = 0.0
    let ends: f64 = 0.0
    let bad: i32 = 0
    let lowest: f64 = 1000.0
    let highest: f64 = -1000.0
    for (let note: i32 = LOWEST_NOTE; note <= HIGHEST_NOTE; note++) {
      const xs = noteSound(timbre, note, 1.4)
      const off = offPitch(xs, 600, note)
      worst = Math.max(worst, off)
      ends = Math.max(ends, Math.abs(sampleAt(xs, 0)) + Math.abs(sampleAt(xs, toI32(xs.length) - 1)))
      bad = Math.max(bad, badSamples(xs))
      if (note >= 36 && note <= 84) {
        const loud = loudnessDb(xs, 0, 24000)
        lowest = Math.min(lowest, loud)
        highest = Math.max(highest, loud)
      }
    }
    const name = timbreName(timbre)
    t.ok(`${name}: every note is within 3 cents of its pitch`, worst <= CENTS)
    t.ok(`${name}: every note starts and ends on 0`, ends === 0.0 && bad === 0)
    t.ok(`${name}: four octaves are within 6 dB of one loudness`, highest - lowest <= 6.0)
  }
}

/** The notes between two rendered ones are the same sound played faster or slower. */
const zones = (t: Suite): void => {
  const world = new SoundWorld(480000)
  const piano = new Instrument(Timbre.ElectricPiano, 57, 64, 1.5)
  t.ok("an instrument renders its whole range", piano.renderAll(world) && piano.missing() === 0)
  let worst: f64 = 0.0
  let silent = false
  for (let note: i32 = 57; note <= 64; note++) {
    const voice = world.playNote(piano.soundOf(note), 0, SOUND_NOW, piano.rateOf(note), 1.0, 0.0)
    const xs = heard(world, 72000)
    world.stop(voice)
    heard(world, 1024)
    worst = Math.max(worst, offPitch(xs, 600, note))
    silent = silent || peakOf(xs) < 0.2
  }
  t.ok("every note between two rendered ones is within 3 cents too", worst <= CENTS && !silent)
  t.ok(
    "a note outside the range has no sound",
    piano.soundOf(56) === SOUND_NO_SOUND &&
      piano.soundOf(65) === SOUND_NO_SOUND &&
      piano.soundOf(-1) === SOUND_NO_SOUND &&
      piano.soundOf(100000) === SOUND_NO_SOUND
  )
}

/** How much louder the low pitches of a drum are than the high ones, in dB. */
const tilt = (drum: Drum): f64 => {
  const power = spectrum(drumHit(drum), 0)
  return bandDb(power, SOUND_RATE, 30.0, 300.0) - bandDb(power, SOUND_RATE, 5000.0, 16000.0)
}

const kit = (t: Suite): void => {
  let clean = true
  let seconds: f64 = 0.0
  let count: f64 = 0.0
  for (const drum of drums()) {
    const xs = drumHit(drum)
    const size = toI32(xs.length)
    const ends = Math.abs(sampleAt(xs, 0)) + Math.abs(sampleAt(xs, size - 1))
    clean = clean && badSamples(xs) === 0 && ends === 0.0 && Math.abs(peakOf(xs) - 0.9) < 0.001
    seconds += toF64(size) / toF64(SOUND_RATE)
    count += 1.0
  }
  t.ok("the kit has nine drums", count === toF64(DRUMS))
  t.ok("every drum starts and ends on 0 and has a peak of 0.9", clean)
  t.ok("the kit takes about 6 seconds of the bank", seconds > 5.0 && seconds < 6.5)
  const kicks = Math.min(tilt(Drum.Kick), Math.min(tilt(Drum.LowTom), tilt(Drum.HighTom)))
  t.ok("a kick and the toms are low", kicks > 20.0)
  t.ok("the hats and the ride are high", Math.max(tilt(Drum.Hat), tilt(Drum.Ride)) < -20.0)
  t.ok("a snare is both", Math.abs(tilt(Drum.Snare)) < 15.0)
  const closed = toF64(drumHit(Drum.Hat).length)
  t.ok("an open hat is longer than two closed ones", toF64(drumHit(Drum.OpenHat).length) > closed * 2.0)
  t.ok("a drum has no pitched samples", toI32(noteSound(Timbre.Drums, 60, 1.0).length) === 0)
}

/** What a kit plays through a world it was rendered into, `samples` at a time. */
const played = (samples: i32): f32[] => {
  const world = new SoundWorld(480000)
  const drum = drumKit()
  let more = true
  while (more) {
    more = drum.render(world, samples)
  }
  for (const d of drums()) {
    const n = drumNote(d)
    world.playNote(drum.soundOf(n), 0, SOUND_NOW, drum.rateOf(n), 0.1, 0.0)
  }
  return heard(world, 24000)
}

const rendering = (t: Suite): void => {
  const whole = played(480000)
  const slices = played(800)
  const far = apart(whole, slices, 0, toI32(whole.length))
  t.ok("a kit rendered 800 samples a frame is the one rendered at once", far === 0.0 && peakOf(whole) > 0.1)

  // Room for one note of a second and not for two.
  const small = new SoundWorld(60000)
  const bells = new Instrument(Timbre.Bells, 60, 67, 1.0)
  t.ok("an instrument says when the bank had no room", !bells.renderAll(small) && bells.missing() === 1)
  t.ok(
    "the notes that had no room are no sound, and the others play",
    bells.soundOf(60) !== SOUND_NO_SOUND && bells.soundOf(67) === SOUND_NO_SOUND
  )

  const unmade = new Instrument(Timbre.Lead, 60, 67, 1.0)
  t.ok("a note that is not rendered yet has no sound", unmade.soundOf(60) === SOUND_NO_SOUND)

  const odd = new Instrument(Timbre.Pluck, 2000000000, -2000000000, NAN)
  const world = new SoundWorld(480000)
  t.ok(
    "a range past the ends is held to them",
    odd.lowest === HIGHEST_NOTE && odd.highest === HIGHEST_NOTE && odd.renderAll(world)
  )
  const timeless = (): Instrument => new Instrument(Timbre.Pluck, 60, 60, NAN)
  t.ok(
    "a length that is no number is a second",
    timeless().renderAll(new SoundWorld(50000)) && !timeless().renderAll(new SoundWorld(46000))
  )
  t.ok(
    "a length is held to a tenth of a second to ten",
    toI32(noteSound(Timbre.Bells, 60, -5.0).length) === 4800 &&
      toI32(noteSound(Timbre.Bells, 60, 1.0e300).length) === 480000 &&
      toI32(noteSound(Timbre.Bells, 60, NAN).length) === 48000
  )
}

/**
 * Every drum, a note of every instrument and what an instrument renders, as they
 * were before `drumHit` took a seed and a tuning.
 */
const pins = (t: Suite): void => {
  pinned(t, "kick", drumHit(Drum.Kick), 21600, 26.617022632522723)
  pinned(t, "snare", drumHit(Drum.Snare), 15360, -0.26639171171561177)
  pinned(t, "clap", drumHit(Drum.Clap), 12000, 5.8230626357589035)
  pinned(t, "hat", drumHit(Drum.Hat), 4800, -0.20703885163948604)
  pinned(t, "open hat", drumHit(Drum.OpenHat), 24000, -1.6071391312780776)
  pinned(t, "low tom", drumHit(Drum.LowTom), 24000, 60.26500871033791)
  pinned(t, "high tom", drumHit(Drum.HighTom), 19200, 113.2033281163799)
  pinned(t, "ride", drumHit(Drum.Ride), 67200, -0.7365054546962733)
  pinned(t, "crash", drumHit(Drum.Crash), 86400, -1.4338701094334176)
  pinned(t, "a bass note", noteSound(Timbre.Bass, 57, 0.5), 24000, -86.33372101543408)
  pinned(t, "a plucked string note", noteSound(Timbre.Pluck, 57, 0.5), 24000, -1.6303231957462356)
  pinned(t, "a pad note", noteSound(Timbre.Pad, 57, 0.5), 24000, -1.485248021102372)
  pinned(t, "a lead note", noteSound(Timbre.Lead, 57, 0.5), 24000, 1.5374916007059323)
  pinned(t, "an electric piano note", noteSound(Timbre.ElectricPiano, 57, 0.5), 24000, -0.3346216650092867)
  pinned(t, "a bell note", noteSound(Timbre.Bells, 57, 0.5), 24000, 6.439219802232774)
  pinned(t, "a kit in a world", played(480000), 24064, 14.291791370065596)
  const world = new SoundWorld(960000)
  const lead = new Instrument(Timbre.Lead, 57, 69, 0.5)
  lead.renderAll(world)
  world.playNote(lead.soundOf(60), 0, SOUND_NOW, lead.rateOf(60), 0.5, 0.0)
  pinned(t, "an instrument in a world", heard(world, 24000), 24064, 3.4099336945848884)
}

/** Whether two sounds are as long as each other and differ somewhere. */
const differ = (a: f32[], b: f32[]): boolean => a.length === b.length && apart(a, b, 0, toI32(a.length)) > 0.0001

/** What a seed and a tuning do to every drum. */
const settings = (t: Suite): void => {
  for (const drum of drums()) {
    const name = drumName(drum)
    const cymbal = drum === Drum.Hat || drum === Drum.OpenHat || drum === Drum.Crash
    const takes: f32[][] = []
    for (const tuning of trials()) {
      takes.push(drumHit(drum, 11, tuning))
    }
    tunes(t, name, drumHit(drum), takes, cymbal ? 0.95 : 0.6)
    const one = drumHit(drum, 1)
    const again = drumHit(drum, 1)
    t.ok(
      `${name}: a seed is a take`,
      differ(one, drumHit(drum, 2)) &&
        differ(one, drumHit(drum)) &&
        apart(one, again, 0, toI32(one.length)) === 0.0 &&
        apart(drumHit(drum, 11), drumHit(drum), 0, toI32(one.length)) === 0.0
    )
    let clean = true
    for (const seed of [0, -1, 2147483647, -2147483648]) {
      const xs = drumHit(drum, seed, tuned(4.0, 4.0, 0.25))
      clean = clean && badSamples(xs) === 0 && peakOf(xs) > 0.9 && peakOf(xs) <= 0.95
    }
    t.ok(`${name}: every seed works`, clean)
  }
}

/** The pitches a cymbal rings at. */
const RINGS: readonly f64[] = [2710.0, 3340.0, 4130.0, 5270.0, 5980.0, 7110.0, 8420.0, 9650.0]

/** Whether a cymbal at a pitch of 0.5 rings at half of each of its pitches, over its hiss. */
const ringsLower = (drum: Drum): boolean => {
  const power = spectrum(drumHit(drum, 11, tuned(1.0, 0.5, 4.0)), 0)
  let all = true
  for (const ring of RINGS) {
    const hz = ring * 0.5
    const over = bandDb(power, SOUND_RATE, hz - 5.0, hz + 5.0) - bandDb(power, SOUND_RATE, hz * 0.97, hz * 0.97 + 10.0)
    all = all && Math.abs(cents(pitchOf(power, SOUND_RATE, hz * 0.95, hz * 1.05), hz)) < 2.0 && over > 8.0
  }
  return all
}

/** The hiss of a drum from `hz` up to a tenth more, against its highest hiss, in dB. */
const hiss = (drum: Drum, pitch: f64, hz: f64): f64 => {
  const power = spectrum(drumHit(drum, 11, tuned(1.0, pitch, 1.0)), 0)
  return bandDb(power, SOUND_RATE, hz, hz * 1.1) - bandDb(power, SOUND_RATE, 16000.0, 20000.0)
}

/** The parts of a drum that the middle of its pitches says too little about. */
const partsOfDrums = (t: Suite): void => {
  t.ok("a ride and a crash ring at every pitch times the tuning's", ringsLower(Drum.Ride) && ringsLower(Drum.Crash))
  t.ok(
    "the hiss of a snare and a ride starts at a pitch times the tuning's",
    hiss(Drum.Snare, 0.5, 600.0) - hiss(Drum.Snare, 1.0, 600.0) > 6.0 &&
      hiss(Drum.Ride, 0.5, 3000.0) - hiss(Drum.Ride, 1.0, 3000.0) > 6.0
  )
}

export const instruments = (t: Suite): void => {
  pins(t)
  pitches(t)
  zones(t)
  kit(t)
  rendering(t)
  settings(t)
  partsOfDrums(t)
}
