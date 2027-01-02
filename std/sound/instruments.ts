/**
 * `nish/sound/instruments` — instruments for written music: a bass, a plucked
 * string, a pad, a lead, an electric piano, bells and a drum kit. Every note
 * is worked out from a few numbers, so there are no recordings to load.
 *
 * An instrument renders one note in every four into a `SoundWorld`'s bank,
 * once, and plays the notes between them faster or slower, never by more than
 * two semitones. Give it to a track of a `nish/sound/music` song, or play it
 * by hand:
 *
 *     import { drumKit, Instrument, Timbre } from "nish/sound/instruments";
 *     import { SOUND_NOW, SoundWorld } from "nish/sound/mixer";
 *
 *     const world = new SoundWorld();
 *     const bass = new Instrument(Timbre.Bass, 28, 47, 1.5);
 *     // While the game loads, a little each frame, so nothing stalls:
 *     while (bass.render(world, 24000)) {
 *       drawLoadingScreen();
 *     }
 *     world.playNote(bass.soundOf(33), 0, SOUND_NOW, bass.rateOf(33), 0.8, 0.0);
 *
 * Notes are numbered by semitones, with 60 for C4, the C in the middle of a
 * piano, and 69 for the A above it at 440 Hz.
 *
 * The plucked string is the method of K. Karplus and A. Strong (1983), the
 * electric piano is J. Chowning's frequency modulation (1973), and the bells
 * ring at the pitches of a free metal bar. The settings are our own.
 *
 * A note has a fixed length, because the bank holds finished sounds: it starts
 * and ends on a sample of exactly 0 and dies away in between. Ask for notes as
 * long as the longest one the music holds.
 *
 * Nothing here fails. A setting outside its range becomes one that works, as
 * each parameter says, and a note there was no room for is `SOUND_NO_SOUND`,
 * which plays nothing. Every index is guarded by a length test, so a
 * `--deny-panics` program can call all of it.
 *
 * Pure: no capability, no I/O and no clock.
 */
import { SOUND_NO_SOUND, SOUND_RATE, SoundWorld } from "nish/sound/mixer"
import {
  fade,
  Filter,
  Fm,
  mixInto,
  Modes,
  Noise,
  normalise,
  Pluck,
  Sine,
  softClip,
  Tuning,
  Wave,
} from "nish/sound/parts"

/** What an instrument sounds like. */
export enum Timbre {
  /** Round and low, bright for a moment as it starts. One note at a time. */
  Bass,
  /** A plucked string that rings and slowly loses its brightness. */
  Pluck,
  /** Soft and wide: it swells and fades, so chords melt into each other. */
  Pad,
  /** A clear, steady voice for a tune, with a little vibrato. One note at a time. */
  Lead,
  /** An electric piano: a mellow tone under a short, glassy strike. */
  ElectricPiano,
  /** Small metal bars, bright and long. */
  Bells,
  /** The drum kit, whose notes are the members of `Drum`, not pitches. */
  Drums,
}

/** The drum kit's sounds. `drumNote` gives the note number of each. */
export enum Drum {
  /** The bass drum. */
  Kick,
  /** The snare drum. */
  Snare,
  /** Hands clapping. */
  Clap,
  /** The hi-hat, closed: short. */
  Hat,
  /** The hi-hat, open: it rings. `nish/sound/music` ends it at the next closed one of the same track. */
  OpenHat,
  /** The larger tom. */
  LowTom,
  /** The smaller tom. */
  HighTom,
  /** The ride cymbal: a clear tick over a long ring. */
  Ride,
  /** The crash cymbal. */
  Crash,
}

/** How many drums a kit has. Their note numbers are 0 up to this. */
export const DRUMS: i32 = 9

/** The lowest note of a pitched instrument: A0, 27.5 Hz. */
export const LOWEST_NOTE: i32 = 21

/** The highest note of a pitched instrument: C7, 2,093 Hz. */
export const HIGHEST_NOTE: i32 = 96

/** One rendered note stands for this many. */
const ZONE: i32 = 4

/** Notes have numbers below this. */
const NOTES: i32 = 128

/** Samples made at a time. Pitches and gains move in straight lines across this many. */
const BLOCK: i32 = 64

/** Seconds a sample lasts. */
const TICK: f64 = 1.0 / 48000.0

/** The peak of a pitched note, which leaves room for a chord. */
const NOTE_PEAK: f64 = 0.5
/** The peak of a drum, which should stand out. */
const DRUM_PEAK: f64 = 0.9
/** The peak of the loudest drum a tuning can make: just under 0.95. */
const LOUDEST: f64 = 0.949999

/** The seed of the noise in every sound that is not given another. */
const USUAL_SEED: i32 = 11

const TURN: f64 = 6.283185307179586

/** Five cents up, as a ratio: the furthest the pad's side voices and the lead's vibrato stray. */
const FIVE_CENTS: f64 = 1.0028922878693671

/** `frames` samples of silence. */
const silence = (frames: i32): f32[] => {
  if (frames < 0) {
    return []
  }
  const xs = new Array<f32>(frames)
  xs.fill(0.0)
  return xs
}

/** Hold `x` between `low` and `high`; `other` when it is not a number. */
const within = (x: f64, low: f64, high: f64, other: f64): f64 => {
  if (x >= low) {
    return x > high ? high : x
  }
  return x < low ? low : other
}

/** What is left of 1 after `t` seconds of dying away with a time constant of `tau`. */
const dying = (t: f64, tau: f64): f64 => (t < 0.0 ? 0.0 : Math.exp(-t / tau))

/** The number of semitones `n` as a ratio of pitches. */
const semitones = (n: f64): f64 => Math.exp((n * Math.log(2.0)) / 12.0)

/**
 * The pitch of a note in Hz, tuned to A4 at 440.
 *
 * @param note the note's number, with 60 for C4
 * @returns the pitch
 */
export const noteHz = (note: i32): f64 => 440.0 * semitones(toF64(note) - 69.0)

/**
 * The note number a drum has in the drum kit.
 *
 * @param drum which drum
 * @returns its number, from 0
 */
export const drumNote = (drum: Drum): i32 => enumOrdinal(drum)

/** How long each drum rings, in seconds, by note number. */
const drumSeconds = (note: i32): f64 => {
  switch (note) {
    case 0:
      return 0.45
    case 1:
      return 0.32
    case 2:
      return 0.25
    case 3:
      return 0.07
    case 4:
      return 0.5
    case 5:
      return 0.5
    case 6:
      return 0.4
    case 7:
      return 1.4
    default:
      return 1.8
  }
}

/** The share of a pitched note's length it takes to fade out at the end. */
const tailOf = (timbre: Timbre): f64 => {
  switch (timbre) {
    case Timbre.Pad:
      return 0.45
    case Timbre.Lead:
      return 0.12
    default:
      return 0.3
  }
}

/**
 * What a struck bell or cymbal rings with: its pitches, how long each lasts and
 * how loud it is. A bell rings at `hz`; a cymbal has pitches of its own, which
 * `pitch` multiplies.
 */
const modesFor = (timbre: Timbre, hz: f64, seconds: f64, pitch: f64): Modes => {
  if (timbre === Timbre.Bells) {
    return new Modes(
      SOUND_RATE,
      [hz, hz * 2.756, hz * 5.404, hz * 8.933],
      [seconds * 1.4, seconds * 0.7, seconds * 0.35, seconds * 0.2],
      [1.0, 0.4, 0.22, 0.1]
    )
  }
  return new Modes(
    SOUND_RATE,
    [
      2710.0 * pitch,
      3340.0 * pitch,
      4130.0 * pitch,
      5270.0 * pitch,
      5980.0 * pitch,
      7110.0 * pitch,
      8420.0 * pitch,
      9650.0 * pitch,
    ],
    [seconds, seconds * 1.1, seconds, seconds * 0.9, seconds, seconds * 0.8, seconds * 0.8, seconds * 0.7],
    [0.5, 0.7, 0.6, 0.9, 0.7, 1.0, 0.8, 0.6]
  )
}

/** What a tuning multiplies the number of samples by. */
const lengthening = (tuning: Tuning): f64 => within(tuning.length, 0.25, 4.0, 1.0)

/** One note being worked out, a few blocks at a time. */
class Maker {
  readonly out: f32[]
  private timbre: Timbre
  private note: i32
  private hz: f64
  /** How long the note lasts, and how long a sample does, before a tuning's `length`: every time below is on that clock. */
  private seconds: f64
  private tick: f64
  private pitch: f64
  private peak: f64
  private at: i32 = 0
  /** The gain the last block ended on. */
  private gain: f64 = 0.0
  private low: Wave = new Wave(SOUND_RATE)
  private mid: Wave = new Wave(SOUND_RATE)
  private high: Wave = new Wave(SOUND_RATE)
  private sine: Sine = new Sine(SOUND_RATE)
  private body: Fm = new Fm(SOUND_RATE)
  private tine: Fm = new Fm(SOUND_RATE)
  private noise: Noise
  private filter: Filter = new Filter(SOUND_RATE)
  private pluck: Pluck
  private modes: Modes
  private block: f32[] = silence(BLOCK)
  private other: f32[] = silence(BLOCK)

  /**
   * `out` is written over: it is the note's length, and a caller can use it
   * again for the next note. `seed` picks the noise. Only a drum heeds the
   * pitch and loudness of `tuning`, and `out` has to be its `length` times as
   * long as the note without one.
   */
  constructor(timbre: Timbre, note: i32, out: f32[], seed: i32, tuning: Tuning) {
    const drums = timbre === Timbre.Drums
    const hz: f64 = drums ? 100.0 : noteHz(note)
    const seconds = toF64(out.length) * TICK
    const pitch = within(tuning.pitch, 0.25, 4.0, 1.0)
    this.tick = TICK / lengthening(tuning)
    this.pitch = pitch
    this.peak = drums ? Math.min(DRUM_PEAK * within(tuning.loudness, 0.0, 4.0, 1.0), LOUDEST) : NOTE_PEAK
    this.out = out
    this.timbre = timbre
    this.note = note
    this.hz = hz
    this.seconds = toF64(out.length) * this.tick
    this.noise = new Noise(SOUND_RATE, seed)
    this.pluck = new Pluck(SOUND_RATE, hz, 5)
    if (timbre === Timbre.Pluck) {
      this.pluck.strike(hz, 1.0, seconds * 1.4, 0.35)
    }
    this.modes = modesFor(timbre, hz, seconds, pitch)
    if (drums || timbre === Timbre.Bells) {
      this.modes.strike(1.0)
    }
  }

  /** Work out the next `samples` or so. True when the note is finished. */
  step(samples: i32): boolean {
    const { out, block, tick } = this
    const size = toI32(out.length)
    let left = samples
    while (left > 0 && this.at >= 0 && this.at < size) {
      const t = toF64(this.at) * tick
      const next = Math.min(t + toF64(BLOCK) * tick, this.seconds)
      const gainTo = this.timbre === Timbre.Drums ? this.beat(t, next) : this.tone(t, next)
      // The very first and last samples are 0, and the gain never steps.
      const ending: f64 = next >= this.seconds ? 0.0 : gainTo
      fade(block, this.gain, ending)
      this.gain = ending
      let k = this.at
      for (let i: i32 = 0; i < toI32(block.length) && k >= 0 && k < toI32(out.length); i++) {
        out[k] = block[i]
        k++
      }
      this.at = k
      left -= BLOCK
    }
    if (this.at < size) {
      return false
    }
    normalise(out, this.peak)
    const end = toI32(out.length) - 1
    if (end >= 0) {
      out[end] = 0.0
    }
    return true
  }

  /** The next block of a pitched note, from `t` to `next` seconds. Gives the gain it should end on. */
  private tone(t: f64, next: f64): f64 {
    const { block, other, hz, seconds, timbre, filter } = this
    const left = within((seconds - next) / (seconds * tailOf(timbre)), 0.0, 1.0, 0.0)
    const tail = left * left * (3.0 - 2.0 * left)
    switch (timbre) {
      case Timbre.Bass: {
        this.low.saw(block, hz)
        this.sine.fill(other, hz)
        filter.lowPass(hz * (3.0 + 9.0 * dying(t, 0.12)), 0.9)
        filter.run(block)
        mixInto(block, other, 0.8, 0.8)
        softClip(block, 1.2)
        return within(next / 0.004, 0.0, 1.0, 0.0) * (0.35 + 0.65 * dying(t, seconds * 0.4)) * tail
      }
      case Timbre.Pluck: {
        this.pluck.fill(block)
        filter.lowPass(Math.min(hz * 14.0, 9000.0), 0.7)
        filter.run(block)
        return tail
      }
      case Timbre.Pad: {
        const swell: f64 = within(next / Math.min(seconds * 0.3, 0.35), 0.0, 1.0, 0.0)
        this.mid.saw(block, hz)
        // The side voices drift against the middle one at one pace on every
        // note, or high notes would throb and come out quieter than low ones.
        const drift = Math.min(hz * (FIVE_CENTS - 1.0), 0.7)
        this.low.saw(other, hz - drift)
        mixInto(block, other, 0.45, 0.45)
        this.high.saw(other, hz + drift)
        mixInto(block, other, 0.45, 0.45)
        filter.lowPass(Math.min(hz * (2.5 + 2.0 * swell), 7000.0), 0.6)
        filter.run(block)
        return swell * swell * (3.0 - 2.0 * swell) * tail
      }
      case Timbre.Lead: {
        // The vibrato swings as far up as down, and only once the note has settled.
        const deep = within((t - 0.15) / 0.3, 0.0, 1.0, 0.0) * (FIVE_CENTS - 1.0)
        const bent = hz * (1.0 + deep * Math.sin(TURN * 5.4 * t))
        this.low.square(block, bent)
        this.mid.saw(other, bent)
        mixInto(block, other, 0.7, 0.7)
        filter.lowPass(Math.min(hz * 7.0, 9000.0), 0.8)
        filter.run(block)
        return within(next / 0.008, 0.0, 1.0, 0.0) * (0.75 + 0.25 * dying(t, 0.2)) * tail
      }
      case Timbre.ElectricPiano: {
        this.body.fill(block, hz, 1.0, 0.25 + 1.3 * dying(t, seconds * 0.25))
        // The strike's tone is 14 times the pitch. Where that is past hearing, a plain tone at the pitch takes its place.
        this.tine.fill(other, hz, 14.0, hz * 16.0 < 20000.0 ? 0.5 : 0.0)
        const bright = 0.35 * dying(t, 0.06)
        mixInto(block, other, bright, bright)
        filter.highPass(hz * 0.4, 0.7)
        filter.run(block)
        return within(next / 0.002, 0.0, 1.0, 0.0) * dying(next, seconds * 0.45) * tail
      }
      default: {
        this.modes.fill(block)
        return within(next / 0.002, 0.0, 1.0, 0.0) * tail
      }
    }
  }

  /** The next block of a drum, from `t` to `next` seconds. Gives the gain it should end on. */
  private beat(t: f64, next: f64): f64 {
    const { block, other, noise, filter, sine, seconds, pitch } = this
    const tail = within((seconds - next) / (seconds * 0.4), 0.0, 1.0, 0.0)
    switch (this.note) {
      case 0: {
        // A pitch that drops fast is a beater hitting a loose skin.
        sine.fill(block, pitch * (48.0 + 190.0 * dying(t, 0.028)))
        noise.white(other)
        const knock = 0.25 * dying(t, 0.003)
        mixInto(block, other, knock, knock)
        softClip(block, 1.6)
        return dying(next, 0.14) * tail
      }
      case 1: {
        noise.white(block)
        filter.highPass(1300.0 * pitch, 0.7)
        filter.run(block)
        sine.fill(other, pitch * (185.0 + 90.0 * dying(t, 0.015)))
        const skin = 1.5 * dying(t, 0.05)
        mixInto(block, other, skin, skin)
        return dying(next, 0.075) * tail
      }
      case 2: {
        noise.white(block)
        filter.bandPass(1250.0 * pitch, 1.1)
        filter.run(block)
        // Three quick claps that are not quite together, then the room.
        const claps = dying(next, 0.004) + dying(next - 0.011, 0.004) + dying(next - 0.022, 0.005)
        return (claps + 0.7 * dying(next - 0.03, 0.05)) * tail
      }
      case 3:
      case 4: {
        const closed = this.note === 3
        noise.white(block)
        this.modes.fill(other)
        mixInto(block, other, 0.25, 0.25)
        filter.highPass(7200.0 * pitch, 0.9)
        filter.run(block)
        return dying(next, closed ? 0.016 : 0.16) * tail
      }
      case 5:
      case 6: {
        const skinHz = pitch * (this.note === 5 ? 98.0 : 147.0)
        sine.fill(block, skinHz * (1.0 + 0.55 * dying(t, 0.04)))
        noise.pink(other)
        const skin = 0.3 * dying(t, 0.012)
        mixInto(block, other, skin, skin)
        return dying(next, seconds * 0.3) * tail
      }
      case 7: {
        this.modes.fill(block)
        noise.white(other)
        filter.highPass(6000.0 * pitch, 0.7)
        filter.run(other)
        const tick = 1.2 * dying(t, 0.006) + 0.25
        mixInto(block, other, tick, tick)
        return dying(next, 0.4) * tail
      }
      default: {
        noise.white(block)
        filter.highPass(2600.0 * pitch, 0.6)
        filter.run(block)
        this.modes.fill(other)
        mixInto(block, other, 0.3, 0.3)
        return dying(next, 0.42) * tail
      }
    }
  }
}

/** How many samples a note of `seconds` has. */
const lengthOf = (seconds: f64): i32 => toI32(within(seconds, 0.1, 10.0, 1.0) * toF64(SOUND_RATE))

/** Work out a whole note at once, into `samples`. */
const whole = (timbre: Timbre, note: i32, samples: i32, seed: i32, tuning: Tuning): f32[] => {
  const maker = new Maker(timbre, note, silence(samples), seed, tuning)
  // A step of the longest note there is, so the first one finishes it.
  maker.step(480000)
  return maker.out
}

/**
 * One note of a pitched instrument, as mono samples at 48,000 a second. An
 * `Instrument` does this for you; it is here for a game that wants the sound
 * itself.
 *
 * @param timbre the instrument; `Timbre.Drums` gives no samples, as `drumHit`
 *   makes those
 * @param note the note's number, held to `LOWEST_NOTE` to `HIGHEST_NOTE`
 * @param seconds how long it lasts; held to 0.1 to 10, and 1 when not a number
 * @returns a new array, which starts and ends on 0 and has a peak of 0.5
 */
export const noteSound = (timbre: Timbre, note: i32, seconds: f64): f32[] => {
  if (timbre === Timbre.Drums) {
    return []
  }
  return whole(
    timbre,
    Math.max(LOWEST_NOTE, Math.min(HIGHEST_NOTE, note)),
    lengthOf(seconds),
    USUAL_SEED,
    new Tuning()
  )
}

/**
 * One drum of the kit, as mono samples at 48,000 a second.
 *
 * @param drum which drum
 * @param seed which take of its noise; every value works, and 11 is the one a
 *   `drumKit` plays. Only the knock at the start of `Drum.Kick`, `Drum.LowTom`
 *   and `Drum.HighTom` is noise, so their takes are close to each other
 * @param tuning how to change it; none leaves it as it is
 * @returns a new array, which starts and ends on 0 and has a peak of 0.9 times
 *   the `loudness` of `tuning`, or just under 0.95 where that is more
 */
export const drumHit = (drum: Drum, seed: i32 = 11, tuning: Tuning | null = null): f32[] => {
  const note = drumNote(drum)
  const tuned = tuning ?? new Tuning()
  const samples = Math.round(toF64(lengthOf(drumSeconds(note))) * lengthening(tuned))
  return whole(Timbre.Drums, note, toI32(samples), seed, tuned)
}

/**
 * An instrument over a range of notes. Making one works nothing out: `render`
 * does that, a little at a time or all at once, and until a note is rendered
 * playing it plays nothing.
 */
export class Instrument {
  /** What it sounds like. */
  readonly timbre: Timbre
  /** The lowest note it plays. */
  readonly lowest: i32
  /** The highest note it plays. */
  readonly highest: i32
  /** The lowest note of the zone being rendered. */
  private zone: i32
  private seconds: f64
  private sounds: i32[] = new Array<i32>(NOTES)
  private rates: f64[] = new Array<f64>(NOTES)
  private maker: Maker | null = null
  private room: f32[] = silence(0)
  private lost: i32 = 0

  /**
   * An instrument with nothing rendered yet. Each four notes of its range take
   * `seconds` of the bank, so 24 notes of 1.5 seconds take 9 of its 60.
   *
   * @param timbre what it sounds like. For `Timbre.Drums` the rest is ignored:
   *   `drumKit` is the short way to say it
   * @param lowest its lowest note; held to `LOWEST_NOTE` to `HIGHEST_NOTE`
   * @param highest its highest note; held to `lowest` to `HIGHEST_NOTE`
   * @param seconds how long each note rings; held to 0.1 to 10, and 1 when not
   *   a number. A note played above the one it was rendered from is shorter,
   *   by up to 6 %, and one below it is longer, by up to 13 %
   */
  constructor(timbre: Timbre, lowest: i32, highest: i32, seconds: f64) {
    const drums = timbre === Timbre.Drums
    const low: i32 = drums ? 0 : Math.max(LOWEST_NOTE, Math.min(HIGHEST_NOTE, lowest))
    this.timbre = timbre
    this.lowest = low
    this.highest = drums ? DRUMS - 1 : Math.max(low, Math.min(HIGHEST_NOTE, highest))
    this.seconds = seconds
    this.zone = low
    this.sounds.fill(SOUND_NO_SOUND)
    this.rates.fill(1.0)
  }

  /** The note being rendered, started if there is none. */
  private begin(root: i32): Maker {
    const held = this.maker
    if (held !== null) {
      return held
    }
    const size = lengthOf(this.timbre === Timbre.Drums ? drumSeconds(root) : this.seconds)
    // Pitched notes are all one length, so they share one array.
    if (toI32(this.room.length) !== size) {
      this.room = silence(size)
    }
    const fresh = new Maker(this.timbre, root, this.room, USUAL_SEED, new Tuning())
    this.maker = fresh
    return fresh
  }

  /**
   * Work out about `samples` more of the notes, and put each finished one in
   * the bank. Call it while the game loads, once a frame until it says there
   * is no more.
   *
   * @param world the mixer to put the notes in: the same one every time. The
   *   instrument plays there and nowhere else
   * @param samples how much to do, in samples of sound; at least one block of
   *   64 is done, and at most what is left of one note
   * @returns true while there is more to do
   */
  render(world: SoundWorld, samples: i32): boolean {
    const zone = this.zone
    if (zone < 0 || zone >= NOTES || zone > this.highest) {
      return false
    }
    const drums = this.timbre === Timbre.Drums
    // Two notes below the rendered one and one above it.
    const root = drums ? zone : Math.min(zone + 2, this.highest)
    if (!this.begin(root).step(Math.max(samples, 1))) {
      return true
    }
    this.maker = null
    const sound = world.add(this.room)
    const lost = this.lost
    if (sound === SOUND_NO_SOUND && lost < NOTES) {
      this.lost = lost + 1
    }
    const { sounds, rates } = this
    const last = drums ? root : Math.min(zone + ZONE - 1, this.highest)
    for (let n = zone; n <= last && n >= 0 && n < toI32(sounds.length) && n < toI32(rates.length); n++) {
      sounds[n] = sound
      rates[n] = semitones(toF64(n) - toF64(root))
    }
    this.zone = zone + (drums ? 1 : ZONE)
    return this.zone <= this.highest
  }

  /**
   * Work out every note now. Ten seconds of sound take around a hundredth of
   * one, so this is for a program that has nothing to draw meanwhile.
   *
   * @param world the mixer to put the notes in, where the instrument plays. An
   *   instrument that is done already adds nothing to a second one
   * @returns false when the bank had no room for some of them
   */
  renderAll(world: SoundWorld): boolean {
    let more = true
    while (more) {
      more = this.render(world, 48000)
    }
    return this.lost === 0
  }

  /**
   * How many rendered notes the bank had no room for. The notes they stand for
   * play nothing; make the `SoundWorld` with a larger bank.
   *
   * @returns the count, 0 when all is well
   */
  missing(): i32 {
    return this.lost
  }

  /**
   * The sound to play for a note.
   *
   * @param note the note's number, or a drum's from `drumNote`
   * @returns the sound's handle, or `SOUND_NO_SOUND` for a note that is out of
   *   range, not rendered yet, or had no room
   */
  soundOf(note: i32): i32 {
    const sounds = this.sounds
    return note >= 0 && note < toI32(sounds.length) ? sounds[note] : SOUND_NO_SOUND
  }

  /**
   * The speed to play `soundOf(note)` at for it to have the note's pitch.
   *
   * @param note the note's number
   * @returns the speed, or 1 for a note it does not have
   */
  rateOf(note: i32): f64 {
    const rates = this.rates
    return note >= 0 && note < toI32(rates.length) ? rates[note] : 1.0
  }
}

/**
 * A drum kit, with nothing rendered yet. It takes about 6 seconds of the bank.
 *
 * @returns the kit
 */
export const drumKit = (): Instrument => new Instrument(Timbre.Drums, 0, 0, 1.0)
