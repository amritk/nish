// The bars: the same from the same seed, in key, in range, and evenly spread.
import { Band, Composer, fullBand, Mood, Score } from "nish/sound/compose"
import { Drum, drumKit, drumNote, Instrument, Timbre } from "nish/sound/instruments"
import { Bar, BEAT_STEPS, REST } from "nish/sound/music"
import { Suite } from "nish/testing"
import { aboveChord, degreeOf, firstPitch, allMoods, notesOf, scaleOf, scoreText, SLOT, textFrom, textOf, write } from "./reading"

/** The tension of bar `i` of a long run: it goes up and down and touches both ends. */
const wave = (i: i32): f64 => 0.5 - 0.5 * Math.cos(toF64(i) * 0.37)

const seeds = (t: Suite, band: Band): void => {
  let same = true
  let other = true
  let near = true
  for (const mood of allMoods) {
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
  for (const note of bar.notes) {
    if (first !== (note.pitch === REST && note.start === 0)) {
      // The one other rest is the tune's breath.
      if (note.pitch !== REST) {
        return false
      }
    }
    first = false
    if (note.start < last || note.start >= composer.beats * BEAT_STEPS) {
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
const thousand = (band: Band, mood: Mood, key: i32, seed: i32, beats: i32, least: i32): boolean => {
  const composer = new Composer(band, mood, key, seed, beats)
  const scale = scaleOf(mood)
  const score = new Score(beats)
  let notes: i32 = 0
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
    for (const note of score.drums.notes) {
      if (note.pitch < 0 || note.pitch > band.drums.highest || note.start >= composer.beats * BEAT_STEPS) {
        return false
      }
    }
    notes += notesOf(score.bass) + notesOf(score.pads) + notesOf(score.pulse) + notesOf(score.tune)
  }
  return notes >= least
}

const inPlace = (t: Suite, band: Band): void => {
  const names: string[] = ["calm", "tense", "action", "dark", "bright", "victory"]
  let key: i32 = 1
  for (const mood of allMoods) {
    const i = enumOrdinal(mood)
    const name = i >= 0 && i < toI32(names.length) ? names[i] : ""
    t.ok(`a thousand ${name} bars stay in key and in range`, thousand(band, mood, key, key * 31, 4, 10000))
    key += 2
  }
  const high = new Band(
    new Instrument(Timbre.Bass, 21, 33, 1.0),
    new Instrument(Timbre.Pad, 84, 96, 1.0),
    new Instrument(Timbre.Bells, 21, 96, 1.0),
    new Instrument(Timbre.Bells, 60, 65, 1.0),
    drumKit()
  )
  t.ok("and in other ranges, one of them under an octave", thousand(high, Mood.Action, 11, 3, 4, 10000))
  const one = new Instrument(Timbre.Bells, 61, 61, 1.0)
  t.ok("a player with one note leaves out the others", thousand(new Band(one, one, one, one, drumKit()), Mood.Calm, 0, 3, 4, 0))
  t.ok("and plays it where it fits", thousand(new Band(one, one, one, one, drumKit()), Mood.Calm, 1, 3, 4, 100))
  const drummed = new Band(band.drums, band.pads, band.pulse, band.tune, band.drums)
  t.ok("a drum kit for a bass stops nothing", thousand(drummed, Mood.Dark, 0, 3, 4, 100))
  t.ok("in bars of one beat", thousand(band, Mood.Action, 5, 9, 1, 1000))
  t.ok("of three", thousand(band, Mood.Dark, 5, 9, 3, 1000))
  t.ok("of seven", thousand(band, Mood.Tense, 5, 9, 7, 10000))
  t.ok("and of sixteen", thousand(band, Mood.Bright, 5, 9, 16, 10000))
  const long = new Composer(band, Mood.Calm, 2147483647, -2147483648, 2147483647)
  const short = new Composer(band, Mood.Calm, -2147483648, 0, -2147483648)
  t.ok("a bar has 1 to 16 beats", long.beats === 16 && short.beats === 1)
  t.ok("a key and a seed can be any number", textFrom(long, 40) !== "" && textFrom(short, 40) !== "")
  t.ok("and the lowest note there is is asked about safely", !short.inKey(-2147483648 + 1) || short.inKey(-2147483648 + 1))
}

/** Whether the gaps between a bar's notes, with the one round its end, differ by a slot at most. */
const even = (bar: Bar, size: i32): boolean => {
  let least: i32 = size
  let most: i32 = 0
  let last: i32 = 0
  let count: i32 = 0
  for (const note of bar.notes) {
    const slot = note.start / SLOT
    if (note.pitch === REST || (count > 0 && slot === last)) {
      continue
    }
    if (count === 0 && slot !== 0) {
      return false
    }
    if (count > 0) {
      least = held(slot - last, 0, least)
      most = held(slot - last, most, size)
    }
    last = slot
    count++
  }
  least = held(size - last, 0, least)
  most = held(size - last, most, size)
  return count > 0 && most - least <= 1
}

const held = (n: i32, low: i32, high: i32): i32 => {
  if (n < low) {
    return low
  }
  return n > high ? high : n
}

const rhythms = (t: Suite, band: Band): void => {
  let bass = true
  let pads = true
  let pulse = true
  for (const beats of [3, 4, 5]) {
    const composer = new Composer(band, Mood.Action, 0, 5, beats)
    for (let i: i32 = 0; i <= 20; i++) {
      composer.setTension(0.4 + toF64(i) * 0.03)
      for (const score of write(composer, 1)) {
        bass = bass && even(score.bass, beats * 4)
        pads = pads && even(score.pads, beats * 4)
        pulse = pulse && even(score.pulse, beats * 4)
      }
    }
  }
  t.ok("the bass is spread evenly", bass)
  t.ok("so are the chords", pads)
  t.ok("and the pulse", pulse)
}

/** How many times a bar has a drum. */
const hits = (bar: Bar, drum: Drum): i32 => {
  let count: i32 = 0
  for (const note of bar.notes) {
    count += note.pitch === drumNote(drum) ? 1 : 0
  }
  return count
}

const drums = (t: Suite, band: Band): void => {
  const composer = new Composer(band, Mood.Action, 0, 5)
  composer.setTension(0.4)
  let kick = true
  let snare = true
  let plain = true
  for (const score of write(composer, 16)) {
    const { drums } = score
    kick = kick && firstPitch(drums) === drumNote(Drum.Kick)
    let at = ""
    for (const note of drums.notes) {
      at += note.pitch === drumNote(Drum.Snare) ? `${note.start / BEAT_STEPS} ` : ""
    }
    snare = snare && at === "1 3 "
    plain = plain && hits(drums, Drum.Crash) + hits(drums, Drum.HighTom) + hits(drums, Drum.LowTom) === 0
  }
  t.ok("a bar starts with the kick", kick)
  t.ok("the snare is on the second and the fourth beat", snare)
  t.ok("there are no fills while it is quiet", plain)
  composer.setTension(0.6)
  let crashes = ""
  let toms = ""
  for (const score of write(composer, 16)) {
    crashes += `${hits(score.drums, Drum.Crash)}`
    toms += `${hits(score.drums, Drum.HighTom)}${hits(score.drums, Drum.LowTom)} `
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
  const scores = write(composer, 4000)
  const walk = chordsOf(scores, composer, Mood.Calm)
  const seen = new Array<i32>(7)
  let home = true
  let turn = true
  let twice = true
  let stacked = true
  let bass = true
  for (let i: i32 = 0; i < toI32(walk.length) && i < toI32(scores.length); i++) {
    const chord = walk[i]
    if (chord >= 0 && chord < toI32(seen.length)) {
      seen[chord] += 1
    }
    home = home && (i % 8 !== 0 || chord === 0)
    turn = turn && (i % 8 !== 7 || chord === 4)
    twice = twice && (i % 16 < 8 || i < 8 || walk[i - 8] === chord)
    // Three notes, of the chord, and all of its notes.
    let has: i32 = 0
    for (const note of scores[i].pads.notes) {
      if (note.pitch !== REST && note.start === 0) {
        const above = aboveChord(degreeOf(scaleOf(Mood.Calm), composer.key, note.pitch), chord)
        has += above === 0 ? 1 : above === 2 ? 10 : above === 4 ? 100 : 1000
      }
    }
    stacked = stacked && has === 111
    for (const note of scores[i].bass.notes) {
      const above = aboveChord(degreeOf(scaleOf(Mood.Calm), composer.key, note.pitch), chord)
      bass = bass && (note.pitch === REST || above === 0 || above === 4)
    }
  }
  t.ok("eight chords start at home", home)
  t.ok("and end on the one that leads there", turn)
  t.ok("and are played twice", twice)
  t.ok("a chord is its three notes", stacked)
  t.ok("the bass has the first and the fifth of them", bass)
  let some: i32 = 0
  for (const count of seen) {
    some += count > 100 ? 1 : 0
  }
  t.ok("the walk goes to six chords and never to the one with the bad fifth", some === 6 && toI32(seen.length) === 7 && seen[6] === 0)
  t.ok("and more often to those the mood likes", toI32(seen.length) === 7 && seen[3] > 2 * seen[1])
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

export const bars = (t: Suite): void => {
  const band = fullBand()
  seeds(t, band)
  inPlace(t, band)
  rhythms(t, band)
  drums(t, band)
  chords(t, band)
  again(t, band)
}
