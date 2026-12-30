/**
 * `nish/sound/compose` — music that writes itself, for as long as a game lasts.
 *
 * A `Composer` makes up one bar after another from a mood, a key and a seed.
 * `EndlessMusic` plays what it writes into a `SoundWorld`:
 *
 *     import { Composer, EndlessMusic, fullBand, Mood } from "nish/sound/compose";
 *     import { SoundWorld } from "nish/sound/mixer";
 *
 *     const world = new SoundWorld();
 *     const band = fullBand();
 *     band.renderAll(world);
 *     // Dark music in A, from seed 7.
 *     const composer = new Composer(band, Mood.Dark, 57, 7);
 *     const music = new EndlessMusic(world, composer);
 *     music.play();
 *
 *     // Each frame of the game, just before the mix, with the same number:
 *     composer.setTension(danger);
 *     music.update(800);
 *     world.mix(out, 800);
 *
 * Tension goes from 0 to 1. More of it brings in more of the band, gives each
 * player more notes, and moves them higher and louder. A new tension or mood
 * is heard from the next bar, or from the one after it when an update ends on
 * the frame where a bar starts and that start falls half way between two frames.
 *
 * The same seed gives the same music: the notes are a function of the mood,
 * the key, the seed, the beats of a bar, the band's ranges, and the tension at
 * each bar. The tension takes no part in the random choices, so two games with
 * one seed and different tensions hear one piece, thinner or fuller.
 *
 * How it writes. Music comes in passages of 16 bars. A passage has eight
 * chords, played twice: a walk that starts at home, where each step is drawn
 * from the weights the mood gives the chords and the weights of the distance
 * between two of them. A tune of two bars is stated, varied, answered by
 * another and brought back, and it stays for two passages. It is made with notes
 * of the chord on the beats and steps between them, the oldest rule of
 * counterpoint; a mood or a tension that wants fewer notes leaves some out.
 *
 * The bass, the chords, the pulse and the drums play rhythms whose strokes are
 * spread as evenly as they go. Toussaint showed that these are the rhythms of
 * much of the world's music ("The Euclidean Algorithm Generates Traditional
 * Musical Rhythms", 2005); here a stroke falls where the line of a slope crosses
 * a whole number, which gives the same rhythms from another starting point. The random numbers are Marsaglia's xorshift ("Xorshift
 * RNGs", 2003). No tune or pattern is taken from anyone.
 *
 * After the constructors, nothing here allocates, as long as a `Score` is made
 * for as many beats as the composer that writes in it. The suite's
 * "nish/sound/compose: only set-up allocates" pins it on the emitted IR. Every
 * index is guarded by a length test, so a `--deny-panics` program can call all
 * of it.
 *
 * Pure: no capability, no I/O and no clock but the world's count of frames.
 */
import { Drum, drumKit, drumNote, Instrument, Timbre } from "nish/sound/instruments"
import { SoundWorld } from "nish/sound/mixer"
import { Bar, BEAT_STEPS, Music, Pattern, REST, Song } from "nish/sound/music"

/** What the music feels like. */
export enum Mood {
  /** Slow and major, with little moving. */
  Calm,
  /** The scale with a half step above home, which never settles. */
  Tense,
  /** Fast and minor, with the drums and the bass always there. */
  Action,
  /** The slowest and lowest, in the harmonic minor. */
  Dark,
  /** Quick and major, with a raised fourth. */
  Bright,
  /** A march in major with a lowered seventh, and the tune always there. */
  Victory,
}

/** A beat is four slots, so a slot is a sixteenth note. */
const BEAT_SLOTS: i32 = 4
const SLOT_STEPS: i32 = BEAT_STEPS / BEAT_SLOTS

/** The snare is on every other beat, from the second: a bar of one beat has none. */
const SNARE_SLOTS: i32 = 8

/** How many bars a passage has, and how many chords, which it plays twice. */
const PASSAGE: i32 = 16
const CHORDS: i32 = 8

/** The players, in the order of a mood's numbers for them. */
const BASS: i32 = 0
const PADS: i32 = 1
const PULSE: i32 = 2
const TUNE: i32 = 3
const KIT: i32 = 4

/** The tension from which the last bar of eight ends in a fill, and the first starts with a crash. */
const FILLS: f64 = 0.5

/** How far up its range a player moves from no tension to all of it. */
const CLIMB: f64 = 0.3

/** How many beats a bar has, as many as `Song` takes, and how many slots. */
type Beats = integer<0, 16>
type Size = integer<0, 64>

type Frames = integer<0, 2880000>

/** A slot, a step or a note: what the sums below are made of, so none can overflow. */
type Small = integer<0, 1023>

/**
 * Notes of the scale are counted from the one an octave below the key's, so
 * that a tune can go under its chord with no number below 0.
 */
const OCTAVE: i32 = 7

/** The first, third and fifth of a chord, the first an octave up, and the fifth an octave down. */
const CHORD_STEPS: readonly i32[] = [7, 9, 11, 14, 4]

/** Hold a whole number to `low` to `high`. */
const held = (n: i32, low: i32, high: i32): i32 => {
  if (n < low) {
    return low
  }
  return n > high ? high : n
}

const beatsOf = (n: i32): Beats => {
  const beats = held(n, 1, 16)
  return beats >= 0 && beats <= 16 ? beats : 1
}

const sizeOf = (beats: Beats): Size => {
  const size = beats * BEAT_SLOTS
  return size >= 0 && size <= 64 ? size : 0
}

/** Hold a number of frames to a minute of them. */
const framesOf = (n: i32): Frames => {
  const frames = held(n, 0, 2880000)
  return frames >= 0 && frames <= 2880000 ? frames : 0
}

/** The number itself: all that this module counts is from 0 to 1,023. */
const small = (n: i32): Small => (n >= 0 && n <= 1023 ? n : 0)

/** What is left of `n` when `size` is taken out as often as it goes. */
const rest = (n: i32, size: i32): Small => small(size > 0 ? n % size : 0)

/** A note's number with its octaves taken out: 0 for any C to 11 for any B. */
const pitchClass = (note: i32): Small => {
  const above: i32 = note % 12
  return small(above < 0 ? above + 12 : above)
}

/** The entry at `i`, or 0 past the ends. */
const entry = (list: readonly i32[], i: i32): i32 => (i >= 0 && i < toI32(list.length) ? list[i] : 0)

/** The entry at `i`, or 0 past the ends. */
const amount = (list: f64[], i: i32): f64 => (i >= 0 && i < toI32(list.length) ? list[i] : 0.0)

/** Set the entry at `i`, if there is one. */
const put = (list: i32[], i: i32, value: i32): void => {
  if (i >= 0 && i < toI32(list.length)) {
    list[i] = value
  }
}

/** Marsaglia's xorshift: every state but 0 comes once before any comes again. */
const nextState = (x: u32): u32 => {
  let y: u32 = x ^ (x << 13)
  y = y ^ (y >> 17)
  return y ^ (y << 5)
}

/** Where a seed starts. The multiply keeps seeds that are close from starting alike. */
const firstState = (seed: i32): u32 => {
  const mixed: u32 = nextState((toU32(seed) ^ 0x3c6ef372) * 2654435761)
  return mixed === 0 ? 1 : mixed
}

/** Random choices from a seed. */
class Dice {
  private state: u32

  constructor(seed: i32) {
    this.state = firstState(seed)
  }

  /** A number from 0 up to, but not, 1. */
  roll(): f64 {
    this.state = nextState(this.state)
    return toF64(this.state) / 4294967296.0
  }

  /** A whole number from 0 up to, but not, `n`. */
  below(n: i32): Small {
    return small(toI32(Math.floor(this.roll() * toF64(n))))
  }
}

/** What a mood asks for. */
class Recipe {
  /** Beats a minute. */
  readonly tempo: f64
  /** How far up its range each player is when there is no tension, 0 to 1. */
  readonly height: f64
  /** The semitones of the scale's seven notes above home. */
  readonly scale: i32[]
  /** How much it likes the chord on each of those notes; 0 for one that it never plays. */
  readonly likes: f64[]
  /** The chord that leads back home. */
  readonly turn: i32
  /** The tension at which each player comes in. */
  readonly enters: f64[]
  /** How many notes each plays in four beats with no tension and with all of it. */
  readonly fewest: f64[]
  readonly most: f64[]

  constructor(
    tempo: f64,
    height: f64,
    scale: i32[],
    likes: f64[],
    turn: i32,
    enters: f64[],
    fewest: f64[],
    most: f64[]
  ) {
    this.tempo = tempo
    this.height = height
    this.scale = scale
    this.likes = likes
    this.turn = turn
    this.enters = enters
    this.fewest = fewest
    this.most = most
  }
}

/**
 * The recipe of a mood. The scales are the church modes and the harmonic
 * minor, and a chord whose fifth is not a perfect one is liked 0.
 */
const recipeOf = (mood: Mood): Recipe => {
  switch (mood) {
    case Mood.Calm:
      return new Recipe(
        76.0,
        0.3,
        [0, 2, 4, 5, 7, 9, 11],
        [4.0, 2.0, 3.0, 5.0, 2.0, 4.0, 0.0],
        4,
        [0.2, 0.0, 0.4, 0.0, 0.7],
        [1.0, 2.0, 4.0, 2.0, 4.0],
        [4.0, 3.0, 8.0, 9.0, 8.0]
      )
    case Mood.Tense:
      return new Recipe(
        100.0,
        0.3,
        [0, 1, 3, 5, 7, 8, 10],
        [4.0, 5.0, 2.0, 3.0, 0.0, 3.0, 3.0],
        1,
        [0.0, 0.0, 0.2, 0.6, 0.4],
        [2.0, 2.0, 4.0, 2.0, 4.0],
        [10.0, 4.0, 14.0, 11.0, 14.0]
      )
    case Mood.Action:
      return new Recipe(
        138.0,
        0.4,
        [0, 2, 3, 5, 7, 8, 10],
        [4.0, 0.0, 3.0, 3.0, 3.0, 5.0, 5.0],
        6,
        [0.0, 0.2, 0.4, 0.6, 0.0],
        [4.0, 2.0, 5.0, 4.0, 6.0],
        [13.0, 6.0, 16.0, 14.0, 16.0]
      )
    case Mood.Dark:
      return new Recipe(
        66.0,
        0.1,
        [0, 2, 3, 5, 7, 8, 11],
        [4.0, 0.0, 0.0, 4.0, 3.0, 4.0, 0.0],
        4,
        [0.0, 0.0, 0.5, 0.3, 0.75],
        [1.0, 2.0, 3.0, 1.0, 2.0],
        [6.0, 4.0, 8.0, 8.0, 8.0]
      )
    case Mood.Bright:
      return new Recipe(
        120.0,
        0.5,
        [0, 2, 4, 6, 7, 9, 11],
        [4.0, 4.0, 2.0, 0.0, 4.0, 3.0, 1.0],
        4,
        [0.25, 0.0, 0.1, 0.0, 0.5],
        [2.0, 2.0, 5.0, 3.0, 4.0],
        [7.0, 5.0, 14.0, 12.0, 12.0]
      )
    default: // Mood.Victory
      return new Recipe(
        126.0,
        0.5,
        [0, 2, 4, 5, 7, 9, 10],
        [4.0, 2.0, 0.0, 5.0, 3.0, 2.0, 5.0],
        6,
        [0.0, 0.0, 0.5, 0.0, 0.2],
        [2.0, 2.0, 6.0, 4.0, 4.0],
        [8.0, 6.0, 14.0, 13.0, 14.0]
      )
  }
}

/** A tune of two bars. It says how far each note is above the chord's, so it fits any chord. */
class Tune {
  /** The slot each note falls on, counted through both bars. */
  readonly slots: i32[] = new Array<i32>(128)
  /** Its place above the chord's first note, in notes of the scale and an `OCTAVE` more. */
  readonly steps: i32[] = new Array<i32>(128)
  /** The same when the tune is varied. */
  readonly varied: i32[] = new Array<i32>(128)
  /** How many notes in four beats the tune plays when this one is among them. */
  readonly needs: f64[] = new Array<f64>(128)
  private used: i32 = 0

  /** How many notes it has. */
  count(): i32 {
    return this.used
  }

  /** Make up another one, for bars of `size` slots. */
  draw(dice: Dice, size: Size): void {
    const { needs, slots, steps, varied } = this
    let used: i32 = 0
    let last: i32 = 0
    let other: i32 = 0
    // The last beat is left for a breath, unless a bar has only one.
    const end = size > BEAT_SLOTS ? 2 * size - BEAT_SLOTS : 2 * size
    for (let slot: i32 = 0; slot < end && used >= 0 && used < toI32(needs.length); slot++) {
      const chance = dice.roll()
      const place = dice.roll()
      const way = dice.below(5)
      const turn = dice.below(3)
      const beat = slot % BEAT_SLOTS === 0
      if (chance >= chanceAt(slot, size)) {
        continue
      }
      if (beat) {
        last = chordStep(way)
        // One to three places on in the list of five, so never the same.
        other = chordStep(way + 1 + turn)
      } else {
        last = walk(last, way < 2)
        other = walk(other, turn === 0)
      }
      put(slots, used, slot)
      put(steps, used, last)
      put(varied, used, other)
      needs[used] = needAt(slot, size, place)
      used++
    }
    this.used = used
  }
}

/** One note of the scale down or up. It turns back three under the chord's first and nine over it. */
const walk = (step: i32, down: boolean): i32 => {
  const from = small(step)
  const falls = down ? from > OCTAVE - 3 : from >= OCTAVE + 9
  return falls ? from - 1 : from + 1
}

/** How likely a tune has a note on a slot. */
const chanceAt = (slot: i32, size: Size): f64 => {
  if (rest(slot, size) === 0) {
    return 1.0
  }
  if (slot % BEAT_SLOTS === 0) {
    return 0.75
  }
  return slot % 2 === 0 ? 0.55 : 0.2
}

/** How many notes in four beats a tune has before it has this one. `place` is 0 to 1. */
const needAt = (slot: i32, size: Size, place: f64): f64 => {
  if (rest(slot, size) === 0) {
    return 0.0
  }
  if (slot % BEAT_SLOTS === 0) {
    return 1.0 + 5.0 * place
  }
  return slot % 2 === 0 ? 3.0 + 7.0 * place : 7.0 + 6.0 * place
}

/** The notes of a chord around its first one, in notes of the scale and an `OCTAVE` more. */
const chordStep = (n: i32): Small => small(entry(CHORD_STEPS, n % 5))

/** How well a chord follows one that is `up` notes of the scale below it: up 3, a fourth, is strongest. */
const follows = (up: i32): f64 => {
  switch (up) {
    case 0:
      return 0.3
    case 1:
      return 2.0
    case 2:
      return 1.0
    case 3:
      return 4.0
    case 4:
      return 2.0
    case 5:
      return 2.5
    default:
      return 1.5
  }
}

/** Whether one of `count` strokes, spread evenly over `size` slots, falls on `slot`. The first is on 0. */
const strikes = (slot: Small, count: Small, size: Size): boolean => rest(slot * count, size) < count

/** The five instruments that play what a `Composer` writes. */
export class Band {
  /** The low notes. */
  readonly bass: Instrument
  /** The chords, held. */
  readonly pads: Instrument
  /** The notes of the chord one at a time. */
  readonly pulse: Instrument
  /** The tune. */
  readonly tune: Instrument
  /** The drums. */
  readonly drums: Instrument

  /**
   * A band of instruments you choose. `fullBand` is one ready made.
   *
   * Each player keeps to its instrument's range. One with less than an octave
   * leaves out the notes that do not fit.
   *
   * @param bass the low notes
   * @param pads the chords
   * @param pulse the notes of the chord one at a time. It can be the
   *   instrument that has the chords, which saves its part of the bank
   * @param tune the tune
   * @param drums the drums, from `drumKit`
   */
  constructor(bass: Instrument, pads: Instrument, pulse: Instrument, tune: Instrument, drums: Instrument) {
    this.bass = bass
    this.pads = pads
    this.pulse = pulse
    this.tune = tune
    this.drums = drums
  }

  /**
   * Work out every sound now. To do it a little at a time while the game
   * loads, call `render` on each instrument instead.
   *
   * @param world the mixer they play in
   * @returns false when the bank had no room for some of them
   */
  renderAll(world: SoundWorld): boolean {
    const bass = this.bass.renderAll(world)
    const pads = this.pads.renderAll(world)
    const pulse = this.pulse.renderAll(world)
    const tune = this.tune.renderAll(world)
    const drums = this.drums.renderAll(world)
    return bass && pads && pulse && tune && drums
  }
}

/**
 * A band that suits every mood, with nothing rendered yet: a bass, pads, a
 * plucked string, a lead and a drum kit. It takes about 45 of the 60 seconds a
 * `SoundWorld`'s bank has.
 *
 * @returns the band. Call `renderAll` before it plays
 */
export const fullBand = (): Band =>
  new Band(
    new Instrument(Timbre.Bass, 28, 52, 1.0),
    new Instrument(Timbre.Pad, 48, 72, 2.0),
    new Instrument(Timbre.Pluck, 52, 76, 1.0),
    new Instrument(Timbre.Lead, 60, 84, 1.5),
    drumKit()
  )

/** One bar for each player of a band. A `REST` in one stops that player's notes. */
export class Score {
  /** The bass's bar. */
  readonly bass: Bar
  /** The chords' bar. */
  readonly pads: Bar
  /** The bar of the chord's notes one at a time. */
  readonly pulse: Bar
  /** The tune's bar. */
  readonly tune: Bar
  /** The drums' bar. */
  readonly drums: Bar

  /**
   * Empty bars, with room for all a `Composer` writes in one.
   *
   * @param beats how many beats the composer's bars have; held to 1 to 16. A
   *   score made for fewer works too, but its bars may grow while they are
   *   written, which allocates
   */
  constructor(beats: i32 = 4) {
    const size = sizeOf(beatsOf(beats))
    const room = size * 3 + 1
    this.bass = new Bar(room)
    this.pads = new Bar(room)
    this.pulse = new Bar(room)
    this.tune = new Bar(room)
    this.drums = new Bar(room)
  }
}

/**
 * Makes music up, a bar at a time. It plays nothing itself: `EndlessMusic`
 * does, and a program with a `Song` of its own can put the bars of a `Score`
 * in it.
 */
export class Composer {
  /** The band it writes for. */
  readonly band: Band
  /** The note its keys are named after, from 0 for C to 11 for B. */
  readonly key: Small
  /** How many beats its bars have. */
  readonly beats: Beats
  /** How many slots they have. */
  private readonly size: Size
  private readonly dice: Dice
  private readonly recipes: Recipe[]
  private readonly chords: i32[] = new Array<i32>(CHORDS)
  /** For each slot of a bar, which note of the chord the bass has there. */
  private readonly riff: i32[] = new Array<i32>(64)
  private readonly tune: Tune = new Tune()
  private readonly answer: Tune = new Tune()
  /** The recipe of the passage that is being written. */
  private recipe: Recipe
  private asked: Mood
  private written: Mood
  private strain: f64 = 0.0
  /** The bar of the passage that comes next. */
  private bar: i32 = 0
  /** Whether the passage before this one brought its tune. */
  private again: boolean = false
  /** Whether the pulse goes down the chord in this passage. */
  private falls: boolean = false

  /**
   * A composer at its first bar, with no tension.
   *
   * @param band what it writes for
   * @param mood what the music feels like
   * @param key the note it is in: any C for C, so 60 and 0 are the same
   * @param seed which music, of that mood in that key
   * @param beats how many beats a bar has; held to 1 to 16
   */
  constructor(band: Band, mood: Mood, key: i32, seed: i32, beats: i32 = 4) {
    this.band = band
    this.key = pitchClass(key)
    this.beats = beatsOf(beats)
    this.size = sizeOf(this.beats)
    this.dice = new Dice(seed)
    // All of them now, so that a change of mood allocates nothing.
    this.recipes = [
      recipeOf(Mood.Calm),
      recipeOf(Mood.Tense),
      recipeOf(Mood.Action),
      recipeOf(Mood.Dark),
      recipeOf(Mood.Bright),
      recipeOf(Mood.Victory),
    ]
    this.recipe = recipeOf(mood)
    this.asked = mood
    this.written = mood
  }

  /**
   * How tense the next bars are.
   *
   * @returns the tension, 0 to 1
   */
  tension(): f64 {
    return this.strain
  }

  /**
   * Say how tense the next bars are. It costs nothing to call this every
   * frame.
   *
   * @param tension from 0 to 1, and held to that. One that is not a number
   *   changes nothing
   */
  setTension(tension: f64): void {
    if (tension >= 0.0) {
      this.strain = Math.min(tension, 1.0)
    } else if (tension < 0.0) {
      this.strain = 0.0
    }
  }

  /**
   * What the next bars feel like.
   *
   * @returns the mood
   */
  mood(): Mood {
    return this.asked
  }

  /**
   * Say what the next bars feel like. Another mood starts a new passage, with
   * its own chords and tune, at the next bar. The key stays and so does the
   * tempo, which is the player's.
   *
   * @param mood the mood
   */
  setMood(mood: Mood): void {
    this.asked = mood
  }

  /**
   * The tempo that suits the mood.
   *
   * @returns beats a minute
   */
  tempo(): f64 {
    const { recipes } = this
    const i = enumOrdinal(this.asked)
    return i >= 0 && i < toI32(recipes.length) ? recipes[i].tempo : 120.0
  }

  /**
   * Whether a note is in the scale of the bar that was written last, for a
   * sound effect that should fit the music.
   *
   * @param note the note's number, 60 for C4
   * @returns whether it is
   */
  inKey(note: i32): boolean {
    const { key } = this
    const above = pitchClass(pitchClass(note) - key)
    return this.recipe.scale.includes(above)
  }

  /**
   * Write the next bar.
   *
   * @param score where to: what is in its bars is taken out first
   */
  write(score: Score): void {
    if (this.asked !== this.written) {
      this.change()
    }
    if (this.bar === 0) {
      this.begin()
    }
    const bar = small(this.bar)
    const chord = small(entry(this.chords, bar % CHORDS))
    const root = chord + OCTAVE
    this.writeBass(score.bass, root)
    this.writePads(score.pads, root)
    this.writePulse(score.pulse, root)
    this.writeTune(score.tune, root, bar)
    this.writeDrums(score.drums, bar % CHORDS)
    this.bar = rest(bar + 1, PASSAGE)
  }

  /** Take up the mood that was asked for, in a new passage with a new tune. */
  private change(): void {
    const { asked, recipes } = this
    const i = enumOrdinal(asked)
    if (i >= 0 && i < toI32(recipes.length)) {
      this.recipe = recipes[i]
    }
    this.written = asked
    this.bar = 0
    this.again = false
  }

  /** Make up all that a passage repeats. */
  private begin(): void {
    const { again, chords, dice, recipe, riff, size } = this
    let chord: i32 = 0
    put(chords, 0, chord)
    for (let i: i32 = 1; i < CHORDS - 1; i++) {
      chord = this.after(chord)
      put(chords, i, chord)
    }
    put(chords, CHORDS - 1, recipe.turn)
    for (let slot: i32 = 0; slot < size; slot++) {
      const way = dice.below(10)
      // The chord's first note, its fifth or its octave.
      const above: i32 = way < 8 ? 4 : OCTAVE
      put(riff, slot, slot === 0 || way < 6 ? 0 : above)
    }
    this.falls = dice.below(2) === 1
    if (!again) {
      this.tune.draw(dice, size)
      this.answer.draw(dice, size)
    }
    this.again = !again
  }

  /** How likely the mood makes one chord after another. */
  private weight(from: i32, to: i32): f64 {
    const below = small(from)
    const above = small(to)
    return amount(this.recipe.likes, to) * follows(rest(above + OCTAVE - below, OCTAVE))
  }

  /** A chord to follow this one, by the mood's weights. */
  private after(chord: i32): i32 {
    let total: f64 = 0.0
    for (let to: i32 = 0; to < 7; to++) {
      total += this.weight(chord, to)
    }
    let left: f64 = this.dice.roll() * total
    for (let to: i32 = 0; to < 7; to++) {
      left -= this.weight(chord, to)
      if (left < 0.0) {
        return to
      }
    }
    return 0
  }

  /** Whether a player plays at this tension. */
  private plays(player: i32): boolean {
    return this.strain >= amount(this.recipe.enters, player)
  }

  /** How many notes a player has in four beats at this tension. */
  private busy(player: i32): f64 {
    const { fewest, most } = this.recipe
    const few = amount(fewest, player)
    return few + (amount(most, player) - few) * this.strain
  }

  /** That for a bar of this many beats: one stroke at least, and one for each slot at most. */
  private strokes(player: i32): Small {
    const beats = toF64(this.beats)
    return small(held(toI32(Math.floor((this.busy(player) * beats) / 4.0 + 0.5)), 1, this.size))
  }

  /** How loud a note on `slot` is. */
  private level(slot: i32): f64 {
    const plain: f64 = slot % BEAT_SLOTS === 0 ? 0.65 : 0.5
    return plain + 0.3 * this.strain
  }

  /** How many semitones the scale's note `step` is above the C that is an octave below the key. */
  private note(step: i32): Small {
    const { key } = this
    const up = small(step)
    const above = small(entry(this.recipe.scale, up % OCTAVE))
    const octaves = up / OCTAVE
    return small(key + above + octaves * 12)
  }

  /**
   * The semitones that bring the scale's note `step` nearest to where a player
   * is in its range.
   */
  private lift(step: i32, instrument: Instrument): Small {
    const lowest = small(instrument.lowest)
    const highest = small(instrument.highest)
    const height = this.recipe.height + CLIMB * this.strain
    const up = small(toI32(Math.floor(toF64(highest - lowest) * height)))
    const centre = lowest + up
    const note = this.note(step)
    // From the note, on the C two octaves down, to half an octave over the centre.
    const octaves = small(centre + 5 + 24 - note) / 12
    return small(octaves * 12)
  }

  /**
   * Add `note` moved by what `lift` said, by octaves into the instrument's
   * range. One that no octave brings there is left out.
   */
  private place(bar: Bar, slot: i32, note: i32, lift: i32, instrument: Instrument): void {
    const { lowest, highest } = instrument
    const low = small(note)
    const up = small(lift)
    let at = low + up - 24
    while (at < lowest && at < 128) {
      at += 12
    }
    while (at > highest && at > 0) {
      at -= 12
    }
    if (at >= lowest) {
      const beat = small(slot)
      bar.add(beat * SLOT_STEPS, at, this.level(slot))
    }
  }

  private writeBass(bar: Bar, chord: i32): void {
    const root = small(chord)
    const { size } = this
    const { bass } = this.band
    const count = this.strokes(BASS)
    const lift = this.lift(root, bass)
    open(bar)
    if (!this.plays(BASS)) {
      return
    }
    for (let i: i32 = 0; i < size; i++) {
      const slot = small(i)
      const above = small(entry(this.riff, i))
      if (strikes(slot, count, size)) {
        this.place(bar, slot, this.note(root + above), lift, bass)
      }
    }
  }

  private writePads(bar: Bar, chord: i32): void {
    const root = small(chord)
    const { size } = this
    const { pads } = this.band
    const count = this.strokes(PADS)
    open(bar)
    if (!this.plays(PADS)) {
      return
    }
    for (let i: i32 = 0; i < size; i++) {
      const slot = small(i)
      if (strikes(slot, count, size)) {
        // Each note as near the middle as it can be, so that chords move little.
        for (let above: i32 = 0; above < 3; above++) {
          const step = root + 2 * above
          this.place(bar, slot, this.note(step), this.lift(step, pads), pads)
        }
      }
    }
  }

  private writePulse(bar: Bar, chord: i32): void {
    const root = small(chord)
    const { size } = this
    const { pulse } = this.band
    const count = this.strokes(PULSE)
    const lift = this.lift(root, pulse)
    let turn: Small = this.falls ? 3 : 0
    const next: i32 = this.falls ? 3 : 1
    open(bar)
    if (!this.plays(PULSE)) {
      return
    }
    for (let i: i32 = 0; i < size; i++) {
      const slot = small(i)
      if (strikes(slot, count, size)) {
        const above = chordStep(turn)
        this.place(bar, slot, this.note(root + above - OCTAVE), lift, pulse)
        turn = rest(turn + next, 4)
      }
    }
  }

  private writeTune(bar: Bar, chord: i32, at: i32): void {
    const root = small(chord)
    const { size } = this
    const instrument = this.band.tune
    const busy = this.busy(TUNE)
    const lift = this.lift(root, instrument)
    // Stated, varied, answered, brought back; the second time the last two are varied.
    const pair = (at / 2) % 4
    const varied = pair === 1 || (at >= CHORDS && pair > 1)
    const tune = pair === 2 ? this.answer : this.tune
    const steps = varied ? tune.varied : tune.steps
    const from: i32 = at % 2 !== 0 ? size : 0
    open(bar)
    for (let i: i32 = 0; i < tune.count() && this.plays(TUNE); i++) {
      const slot = small(entry(tune.slots, i))
      const above = small(entry(steps, i))
      if (slot >= from && slot < from + size && amount(tune.needs, i) <= busy) {
        this.place(bar, small(slot - from), this.note(root + above - OCTAVE), lift, instrument)
      }
    }
    if (at % 2 !== 0 && size > BEAT_SLOTS) {
      bar.add((size - BEAT_SLOTS) * SLOT_STEPS, REST, 0.0)
    }
  }

  private writeDrums(bar: Bar, at: i32): void {
    const { size } = this
    const hats = this.strokes(KIT)
    const kicks = small(held(hats / 3, 1, size))
    const wild = this.strain >= FILLS
    const fill = wild && at === CHORDS - 1 ? size - BEAT_SLOTS : size
    // Drums end on their own, and a crash rings over the bar.
    bar.clear()
    if (!this.plays(KIT)) {
      return
    }
    for (let i: i32 = 0; i < size; i++) {
      const slot = small(i)
      if (slot === 0 && wild && at === 0) {
        this.hit(bar, slot, Drum.Crash)
      }
      if (strikes(slot, kicks, size)) {
        this.hit(bar, slot, Drum.Kick)
      }
      if (slot % SNARE_SLOTS === BEAT_SLOTS) {
        this.hit(bar, slot, Drum.Snare)
      }
      if (slot >= fill) {
        this.hit(bar, slot, slot < size - 2 ? Drum.HighTom : Drum.LowTom)
      } else if (strikes(slot, hats, size)) {
        this.hit(bar, slot, Drum.Hat)
      }
    }
  }

  private hit(bar: Bar, slot: i32, drum: Drum): void {
    const beat = small(slot)
    bar.add(beat * SLOT_STEPS, drumNote(drum), this.level(slot))
  }
}

/** Take out what a bar has, and stop what rings from the bar before: it is of another chord. */
const open = (bar: Bar): void => {
  bar.clear()
  bar.add(0, REST, 0.0)
}

/**
 * How far past the time of a bar an update has to end to need it. `Music` starts
 * a bar on the frame nearest to its time, up to half a frame later. This is a
 * little less, because `Music` adds the time up in another way, and a bar that
 * is late would play the old notes again.
 */
const EARLY: f64 = 0.499

/** The name of the one section of an `EndlessMusic`'s song. */
const ENDLESS: string = "endless"

/**
 * Plays what a `Composer` writes, into a `SoundWorld`. Each bar is written just
 * before it starts, so it has the tension of that moment.
 *
 * The players are in layers of their own, named `bass`, `pads`, `pulse`,
 * `tune` and `drums`. For a stinger, play a `Song` of your own at the same
 * time, from the layer five after this one's first. There is one when this
 * one's first is 10 or less.
 */
export class EndlessMusic {
  private readonly world: SoundWorld
  private readonly composer: Composer
  private readonly player: Music
  /** The bars of the section, which take turns: one plays while the other is written. */
  private readonly even: Score
  private readonly odd: Score
  /** The frames of a bar, not a whole number. */
  private readonly size: f64
  /** The frame the music started on. */
  private origin: f64 = 0.0
  /** The bar that plays, counted from there. */
  private count: f64 = 0.0
  /** Up to where the notes have been started. */
  private until: f64 = 0.0
  /** Which of the section's two bars plays. */
  private at: i32 = 0
  /** Whether the bar after it is written. */
  private ready: boolean = false

  /**
   * Make ready to play.
   *
   * @param world the world it plays into. Render the composer's band into it
   * @param composer what writes the music. It writes for one player
   * @param tempo beats a minute, held to 20 to 400. With 0, less, or what is
   *   not a number, it is the tempo that suits the composer's mood now
   * @param firstLayer which of the world's 16 layers the bass takes; the
   *   others take the four after it. Held so that they all fit
   */
  constructor(world: SoundWorld, composer: Composer, tempo: f64 = 0.0, firstLayer: i32 = 0) {
    const { band, beats } = composer
    const song = new Song(tempo > 0.0 ? tempo : composer.tempo(), beats)
    const even = new Score(beats)
    const odd = new Score(beats)
    song.section(ENDLESS, 2).isOk() // always: it is the first
    addPlayer(song, "bass", band.bass, 0.8, 0.0, [even.bass, odd.bass])
    addPlayer(song, "pads", band.pads, 0.3, -0.2, [even.pads, odd.pads])
    addPlayer(song, "pulse", band.pulse, 0.4, 0.35, [even.pulse, odd.pulse])
    addPlayer(song, "tune", band.tune, 0.4, 0.1, [even.tune, odd.tune])
    addPlayer(song, "drums", band.drums, 0.7, 0.0, [even.drums, odd.drums])
    this.world = world
    this.composer = composer
    this.player = new Music(world, song, firstLayer)
    this.even = even
    this.odd = odd
    this.size = (2880000.0 * toF64(beats)) / song.tempo
  }

  /** Start with the composer's next bar, now. What played before stops. */
  play(): void {
    const now = this.world.now()
    this.composer.write(this.even)
    this.origin = Math.max(this.until, now)
    this.until = this.origin
    this.count = 0.0
    this.at = 0
    this.ready = false
    this.player.play(ENDLESS)
  }

  /** Stop. The notes die away in 5 ms, and `play` goes on with a new bar. */
  stop(): void {
    this.player.stop()
  }

  /**
   * Whether it plays.
   *
   * @returns true from `play` to `stop`
   */
  playing(): boolean {
    return this.player.bar() >= 0
  }

  /**
   * How far into the bar the world is, for a game that moves with the music.
   *
   * @returns the beats since the bar started, with their fraction; 0 when
   *   nothing plays
   */
  beat(): f64 {
    return this.player.beat()
  }

  /**
   * Bring one player to a gain, as `Music.fade` does. The tension decides who
   * plays; this decides how loud they are.
   *
   * @param layer `bass`, `pads`, `pulse`, `tune` or `drums`
   * @param gain its gain, 0 to 1,000
   * @param beats how long it takes, in beats
   * @returns false for any other name
   */
  fade(layer: string, gain: f64, beats: f64): boolean {
    return this.player.fade(layer, gain, beats)
  }

  /**
   * Write what the next part of the mix needs and start its notes. Call it
   * just before `mix`, with the same number.
   *
   * After more than a quarter of a bar in which nobody called it, it starts
   * the next bar at once.
   *
   * @param frames how many frames the mix is about to make; held to 0 to a
   *   minute of them
   */
  update(frames: i32): void {
    const now = this.world.now()
    const { size } = this
    const quarter = size / 4.0
    if (this.playing() && now - this.until > quarter) {
      this.play()
    }
    // At most a quarter of a bar at a time, so that no step passes two bars.
    const end = framesOf(frames)
    const step = framesOf(toI32(quarter))
    let done: i32 = 0
    do {
      const made = framesOf(done)
      done = held(made + step, 0, end)
      const next = this.origin + (this.count + 1.0) * size
      if (this.playing() && !this.ready && now + toF64(done) > next + EARLY) {
        this.composer.write(this.at === 0 ? this.odd : this.even)
        this.ready = true
      }
      this.player.update(done)
      if (this.playing() && this.player.bar() !== this.at) {
        this.at = this.player.bar()
        this.count += 1.0
        this.ready = false
      }
    } while (done < end)
    this.until = now + toF64(end)
  }
}

/**
 * Put one player in the song, in a layer of its own name. True, because the
 * song is new and the five names differ.
 */
const addPlayer = (
  song: Song,
  name: string,
  instrument: Instrument,
  gain: f64,
  pan: f64,
  bars: Bar[]
): boolean =>
  song.track(name, instrument, name, gain, pan).isOk() && song.place(ENDLESS, name, new Pattern(bars)).isOk()
