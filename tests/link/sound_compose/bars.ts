// The bars: the same from the same seed, in key, in range, and evenly spread.
import { Band, Composer, fullBand, Mood, Score } from "nish/sound/compose"
import { Drum, drumKit, drumNote, Instrument, Timbre } from "nish/sound/instruments"
import { Bar, BEAT_STEPS, REST } from "nish/sound/music"
import { Suite } from "nish/testing"
import { aboveChord, allMoods, degreeOf, firstPitch, inUse, nameOf, notesOf, scaleOf, scoreText, SLOT, textFrom, textOf, writeBars } from "./reading"

/** The tension of bar `i` of a long run: it goes up and down and touches both ends. */
const wave = (i: i32): f64 => 0.5 - 0.5 * Math.cos(toF64(i) * 0.37)

const seeds = (t: Suite, band: Band): void => {
  let same = true
  let other = true
  let near = true
  for (const mood of allMoods()) {
    const text = textFrom(new Composer(band, mood, 57, 7), 64)
    same = same && text === textFrom(new Composer(band, mood, 57, 7), 64)
    other = other && text !== textFrom(new Composer(band, mood, 57, 8), 64)
    near = near && text !== textFrom(new Composer(band, mood, 57, -7), 64)
  }
  t.ok("one seed gives the same music", same)
  t.ok("another seed gives other music", other && near)
  const low = textFrom(new Composer(band, Mood.Calm, 9, 7), 32)
  t.ok("a key is the same in every octave", low === textFrom(new Composer(band, Mood.Calm, 69, 7), 32))
  t.ok("and below 0", low === textFrom(new Composer(band, Mood.Calm, -3, 7), 32))
  t.eqI32("and is read back as the lowest", new Composer(band, Mood.Calm, -3, 7).key, 9)
  t.ok("another key gives other notes", low !== textFrom(new Composer(band, Mood.Calm, 10, 7), 32))
}

/** Whether each note of `bar` is in key, in range and in the bar, after a rest at its start. */
const fits = (bar: Bar, composer: Composer, scale: i32[], instrument: Instrument): boolean => {
  let first = true
  let last: i32 = 0
  const end = toF64(composer.beats) * toF64(BEAT_STEPS)
  for (const note of inUse(bar)) {
    if (first && (note.pitch !== REST || note.start !== 0)) {
      return false
    }
    first = false
    if (note.start < last || toF64(note.start) >= end) {
      return false
    }
    last = note.start
    if (note.pitch !== REST) {
      const inside = note.pitch >= instrument.lowest && note.pitch <= instrument.highest
      const known = degreeOf(scale, composer.key, note.pitch) >= 0
      if (!inside || !known || !composer.inKey(note.pitch) || !(note.level > 0.0 && note.level <= 1.0)) {
        return false
      }
    }
  }
  return !first
}

/** Write a thousand bars and say whether every one fits; `least` is how many notes they have at least. */
const thousand = (band: Band, mood: Mood, key: i32, seed: i32, beats: i32, least: f64): boolean => {
  const composer = new Composer(band, mood, key, seed, beats)
  const scale = scaleOf(mood)
  const score = new Score(beats)
  let notes: f64 = 0.0
  for (let i: i32 = 0; i < 1000; i++) {
    composer.setTension(wave(i))
    composer.write(score)
    if (
      !fits(score.bass, composer, scale, band.bass) ||
      !fits(score.pads, composer, scale, band.pads) ||
      !fits(score.pulse, composer, scale, band.pulse) ||
      !fits(score.tune, composer, scale, band.tune)
    ) {
      return false
    }
    for (const note of inUse(score.drums)) {
      if (note.pitch < 0 || note.pitch > band.drums.highest || note.start / BEAT_STEPS >= composer.beats) {
        return false
      }
    }
    notes += notesOf(score.bass) + notesOf(score.pads) + notesOf(score.pulse) + notesOf(score.tune)
  }
  return notes >= least
}

/** How many notes the chords have in a run of bars in each key. */
const padsOf = (band: Band): f64 => {
  let count: f64 = 0.0
  for (let key: i32 = 0; key < 12; key++) {
    for (const score of writeBars(new Composer(band, Mood.Calm, key, 3), 16)) {
      count += notesOf(score.pads)
    }
  }
  return count
}

const inPlace = (t: Suite, band: Band): void => {
  // A key each, so that six of the twelve are heard.
  const keys: i32[] = [1, 3, 5, 7, 9, 11]
  for (const mood of allMoods()) {
    const i = enumOrdinal(mood)
    const key = i >= 0 && i < toI32(keys.length) ? keys[i] : 0
    t.ok(`a thousand ${nameOf(mood)} bars stay in key and in range`, thousand(band, mood, key, key, 4, 10000.0))
  }
  const high = new Band(
    new Instrument(Timbre.Bass, 21, 33, 1.0),
    new Instrument(Timbre.Pad, 84, 96, 1.0),
    new Instrument(Timbre.Bells, 21, 96, 1.0),
    new Instrument(Timbre.Bells, 60, 65, 1.0),
    drumKit()
  )
  t.ok("and in other ranges, one of them under an octave", thousand(high, Mood.Action, 11, 3, 4, 10000.0))
  const one = new Instrument(Timbre.Bells, 61, 61, 1.0)
  t.ok("a player with one note leaves out the others", thousand(new Band(one, one, one, one, drumKit()), Mood.Calm, 0, 3, 4, 0.0))
  t.ok("and plays it where it fits", thousand(new Band(one, one, one, one, drumKit()), Mood.Calm, 1, 3, 4, 100.0))
  const pads = new Band(band.bass, new Instrument(Timbre.Pad, 60, 71, 1.0), band.pulse, band.tune, band.drums)
  t.ok("one with just an octave leaves out none", padsOf(pads) === padsOf(band) && padsOf(band) > 100.0)
  const drummed = new Band(band.drums, band.pads, band.pulse, band.tune, band.drums)
  t.ok("a drum kit for a bass stops nothing", thousand(drummed, Mood.Dark, 0, 3, 4, 100.0))
  t.ok("in bars of one beat", thousand(band, Mood.Action, 5, 9, 1, 1000.0))
  t.ok("of three", thousand(band, Mood.Dark, 5, 9, 3, 1000.0))
  t.ok("of seven", thousand(band, Mood.Tense, 5, 9, 7, 10000.0))
  t.ok("and of sixteen", thousand(band, Mood.Bright, 5, 9, 16, 10000.0))
  const long = new Composer(band, Mood.Calm, 2147483647, -2147483648, 2147483647)
  const short = new Composer(band, Mood.Calm, -2147483648, 0, -2147483648)
  t.ok("a bar has 1 to 16 beats", long.beats === 16 && short.beats === 1)
  t.ok("a key and a seed can be any number", textFrom(long, 40) !== "" && textFrom(short, 40) !== "")
  // -2^31 is an E, the home of the short one, and the F over it is outside its scale.
  t.ok("the lowest note there is can be asked about", short.inKey(-2147483648) && !short.inKey(-2147483647))
}

/** Whether the gaps between a bar's notes, with the one round its end, differ by a slot at most. */
const even = (bar: Bar, size: f64): boolean => {
  let least = size
  let most: f64 = 0.0
  let last: f64 = 0.0
  let count: f64 = 0.0
  for (const note of inUse(bar)) {
    const slot = toF64(note.start / SLOT)
    if (note.pitch === REST || (count > 0.0 && slot === last)) {
      continue
    }
    if (count === 0.0 && slot !== 0.0) {
      return false
    }
    if (count > 0.0) {
      least = Math.min(least, slot - last)
      most = Math.max(most, slot - last)
    }
    last = slot
    count += 1.0
  }
  least = Math.min(least, size - last)
  most = Math.max(most, size - last)
  return count > 0.0 && most - least <= 1.0
}

const bassLine = (t: Suite, band: Band): void => {
  let known = true
  let roots: f64 = 0.0
  let fifths: f64 = 0.0
  for (let seed: i32 = 0; seed < 20; seed++) {
    const composer = new Composer(band, Mood.Action, 0, seed)
    composer.setTension(1.0)
    for (const score of writeBars(composer, 8)) {
      const scale = scaleOf(Mood.Action)
      const chord = degreeOf(scale, 0, firstPitch(score.pulse))
      const root = degreeOf(scale, 0, firstPitch(score.bass))
      known = known && [0, 2, 4].includes(aboveChord(chord, root))
      for (const note of inUse(score.bass)) {
        const above = note.pitch === REST ? 0 : aboveChord(degreeOf(scale, 0, note.pitch), root)
        known = known && (above === 0 || above === 4)
        roots += note.pitch !== REST && above === 0 ? 1.0 : 0.0
        fifths += above === 4 ? 1.0 : 0.0
      }
    }
  }
  t.ok("the bass has the chord's first note and its fifth", known && roots > fifths && fifths > 100.0)
}

/** The notes one drum has in a bar. */
const only = (bar: Bar, drum: Drum): Bar => {
  const alone = new Bar(16)
  for (const note of inUse(bar)) {
    if (note.pitch === drumNote(drum)) {
      alone.add(note.start, note.pitch, note.level)
    }
  }
  return alone
}

const rhythms = (t: Suite, band: Band): void => {
  let bass = true
  let pads = true
  let pulse = true
  let kick = true
  let hat = true
  for (const beats of [3, 4, 5]) {
    const composer = new Composer(band, Mood.Action, 0, 5, beats)
    const size = toF64(beats) * 4.0
    for (let i: i32 = 0; i <= 20; i++) {
      composer.setTension(0.4 + toF64(i) * 0.03)
      for (const score of writeBars(composer, 1)) {
        bass = bass && even(score.bass, size)
        pads = pads && even(score.pads, size)
        pulse = pulse && even(score.pulse, size)
        kick = kick && even(only(score.drums, Drum.Kick), size)
        // The eighth bar can end with the toms in the hat's place.
        hat = hat && (i % 8 === 7 || even(only(score.drums, Drum.Hat), size))
      }
    }
  }
  t.ok("the bass is spread evenly", bass)
  t.ok("so are the chords", pads)
  t.ok("and the pulse", pulse)
  t.ok("and the kick", kick)
  t.ok("and the hat", hat)
}

/** How many times a bar has a drum. */
const hits = (bar: Bar, drum: Drum): f64 => {
  let count: f64 = 0.0
  for (const note of inUse(bar)) {
    count += note.pitch === drumNote(drum) ? 1.0 : 0.0
  }
  return count
}

const drums = (t: Suite, band: Band): void => {
  const composer = new Composer(band, Mood.Action, 0, 5)
  composer.setTension(0.4)
  let kick = true
  let snare = true
  let plain = true
  for (const score of writeBars(composer, 16)) {
    const { drums } = score
    kick = kick && firstPitch(drums) === drumNote(Drum.Kick)
    let at = ""
    for (const note of inUse(drums)) {
      at = at + (note.pitch === drumNote(Drum.Snare) ? `${note.start / BEAT_STEPS} ` : "")
    }
    snare = snare && at === "1 3 "
    plain = plain && hits(drums, Drum.Crash) + hits(drums, Drum.HighTom) + hits(drums, Drum.LowTom) === 0.0
  }
  t.ok("a bar starts with the kick", kick)
  t.ok("the snare is on the second and the fourth beat", snare)
  t.ok("there are no fills while it is quiet", plain)
  composer.setTension(0.6)
  let crashes = ""
  let toms = ""
  for (const score of writeBars(composer, 16)) {
    crashes = `${crashes}${hits(score.drums, Drum.Crash)}`
    toms = `${toms}${hits(score.drums, Drum.HighTom)}${hits(score.drums, Drum.LowTom)} `
  }
  t.eqStr("eight bars start with a crash when it is not", crashes, "1000000010000000")
  t.eqStr("and end with a fill", toms, "00 00 00 00 00 00 00 22 00 00 00 00 00 00 00 22 ")
}

/** The chord of each bar, from the first note of the bass. */
const chordsOf = (scores: Score[], composer: Composer, mood: Mood): i32[] => {
  const chords: i32[] = []
  const scale = scaleOf(mood)
  for (const score of scores) {
    chords.push(degreeOf(scale, composer.key, firstPitch(score.bass)))
  }
  return chords
}

const chords = (t: Suite, band: Band): void => {
  const composer = new Composer(band, Mood.Calm, 2, 12)
  composer.setTension(1.0)
  const scores = writeBars(composer, 4000)
  const walk = chordsOf(scores, composer, Mood.Calm)
  let home = true
  let turn = true
  let twice = true
  let stacked = true
  let bass = true
  for (let i: i32 = 0; i < toI32(walk.length) && i < toI32(scores.length); i++) {
    const chord = walk[i]
    const score = scores[i]
    home = home && (i % 8 !== 0 || chord === 0)
    turn = turn && (i % 8 !== 7 || chord === 4)
    twice = twice && (i % 16 < 8 || i < 8 || walk[i - 8] === chord)
    // Three notes, of the chord, and all of its notes.
    let has: f64 = 0.0
    for (const note of inUse(score.pads)) {
      if (note.pitch !== REST && note.start === 0) {
        const above = aboveChord(degreeOf(scaleOf(Mood.Calm), composer.key, note.pitch), chord)
        has += above === 0 ? 1.0 : above === 2 ? 10.0 : above === 4 ? 100.0 : 1000.0
      }
    }
    stacked = stacked && has === 111.0
    for (const note of inUse(score.bass)) {
      const above = aboveChord(degreeOf(scaleOf(Mood.Calm), composer.key, note.pitch), chord)
      bass = bass && (note.pitch === REST || above === 0 || above === 4)
    }
  }
  t.ok("eight chords start at home", home)
  t.ok("and end on the one that leads there", turn)
  t.ok("and are played twice", twice)
  t.ok("a chord is its three notes", stacked)
  t.ok("the bass has the first and the fifth of them", bass)
}

/** How the chords of one mood should be shared out. */
class Taste {
  /** Those it never goes to, by their place in its scale. */
  readonly never: string
  readonly liked: i32
  readonly lessLiked: i32
  /** The one that leads home. */
  readonly turn: i32

  constructor(never: string, liked: i32, lessLiked: i32, turn: i32) {
    this.never = never
    this.liked = liked
    this.lessLiked = lessLiked
    this.turn = turn
  }
}

/** Each mood by itself: its own chords between the first of eight, which is home, and the last. */
const likes = (t: Suite, band: Band): void => {
  const tastes = [
    new Taste("6 ", 3, 4, 4),
    new Taste("4 ", 1, 2, 1),
    new Taste("1 ", 6, 4, 6),
    new Taste("1 2 6 ", 3, 4, 4),
    new Taste("3 ", 4, 6, 4),
    new Taste("2 ", 3, 5, 6)
  ]
  const moods = allMoods()
  for (let m: i32 = 0; m < toI32(moods.length) && m < toI32(tastes.length); m++) {
    const mood = moods[m]
    const { never, liked, lessLiked, turn } = tastes[m]
    const composer = new Composer(band, mood, 2, 12)
    composer.setTension(1.0)
    const walk = chordsOf(writeBars(composer, 4000), composer, mood)
    let turns = true
    let most: f64 = 0.0
    let less: f64 = 0.0
    const seen = new Array<f64>(7)
    for (let i: i32 = 0; i < toI32(walk.length); i++) {
      const chord = walk[i]
      if (i % 8 === 7) {
        turns = turns && chord === turn
      } else if (i % 8 > 0 && chord >= 0 && chord < toI32(seen.length)) {
        seen[chord] += 1.0
        most += chord === liked ? 1.0 : 0.0
        less += chord === lessLiked ? 1.0 : 0.0
      }
    }
    let unseen = ""
    for (let i: i32 = 0; i < toI32(seen.length); i++) {
      unseen = unseen + (seen[i] === 0.0 ? `${i} ` : "")
    }
    const name = nameOf(mood)
    t.eqStr(`${name}: the chords it never goes to`, unseen, never)
    t.ok(`${name}: it goes more often to one it likes`, most > 1.5 * less && less > 100.0)
    t.ok(`${name}: and its own chord leads home`, turns)
  }
}

/** A score keeps nothing of the bar before, whatever was in it. */
const again = (t: Suite, band: Band): void => {
  const score = new Score()
  score.bass.add(0, 40, 1.0)
  score.drums.add(5, 1, 1.0)
  new Composer(band, Mood.Action, 0, 5).write(score)
  const fresh = new Score()
  new Composer(band, Mood.Action, 0, 5).write(fresh)
  t.ok("a bar takes the place of what was there", scoreText(score) === scoreText(fresh) && textOf(score.bass) !== "")
}

/**
 * A `Bar` allocates when it has more notes than it had room for, so no bar may
 * go past the room its `Score` was made with.
 */
const roomy = (t: Suite, band: Band): void => {
  let kept = true
  let written: f64 = 0.0
  for (let beats: i32 = 1; beats <= 16; beats++) {
    const score = new Score(beats)
    const parts = [score.bass, score.pads, score.pulse, score.tune, score.drums]
    const room = score.bass.notes.length
    for (const mood of allMoods()) {
      const composer = new Composer(band, mood, 4, beats, beats)
      composer.setTension(1.0)
      for (let i: i32 = 0; i < 64; i++) {
        composer.write(score)
        for (const part of parts) {
          kept = kept && part.notes.length === room
          written += toF64(part.count())
        }
      }
    }
  }
  t.ok("the fullest bars fit the room a score was made with", kept && written > 100000.0)
}

export const bars = (t: Suite): void => {
  const band = fullBand()
  seeds(t, band)
  inPlace(t, band)
  rhythms(t, band)
  bassLine(t, band)
  drums(t, band)
  chords(t, band)
  likes(t, band)
  again(t, band)
  roomy(t, band)
}
