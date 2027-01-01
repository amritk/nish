// The moods, and what tension does.
import { Band, Composer, fullBand, Mood, Score } from "nish/sound/compose"
import { Drum, drumNote } from "nish/sound/instruments"
import { Bar, REST } from "nish/sound/music"
import { Suite } from "nish/testing"
import { allMoods, degreeOf, firstPitch, inUse, nameOf, notesOf, scaleOf, scoreText, textFrom, tuneSlots, writeBars } from "./reading"

/** What 32 bars at one tension have. */
class Measure {
  notes: f64 = 0.0
  layers: f64 = 0.0
  /**
   * How many notes each player has: the bass, the chords, the pulse, the tune
   * and the drums. Of the drums only the hats count: half the tension brings
   * crashes and fills, which are more notes without a busier rhythm.
   */
  readonly each: f64[] = new Array<f64>(5)
  /**
   * The mean pitch each starts a bar on, which says nothing of the drums. A bar
   * starts on the same note of its chord at every tension, so only the octave
   * it is played in can differ.
   */
  readonly pitches: f64[] = new Array<f64>(5)
  /** The mean level of all notes. */
  level: f64 = 0.0
}

/** How many hats a bar of drums has. */
const hatsOf = (bar: Bar): f64 => {
  let hats: f64 = 0.0
  for (const note of inUse(bar)) {
    hats += note.pitch === drumNote(Drum.Hat) ? 1.0 : 0.0
  }
  return hats
}

const measure = (band: Band, mood: Mood, tension: f64): Measure => {
  const composer = new Composer(band, mood, 0, 21)
  composer.setTension(tension)
  const m = new Measure()
  const { each, pitches } = m
  let levels: f64 = 0.0
  for (const s of writeBars(composer, 32)) {
    const bars: Bar[] = [s.bass, s.pads, s.pulse, s.tune, s.drums]
    for (let i: i32 = 0; i < toI32(bars.length); i++) {
      const bar = bars[i]
      const count = notesOf(bar)
      const held = i === 4 ? hatsOf(bar) : count
      const pitch = toF64(firstPitch(bar))
      for (const note of inUse(bar)) {
        levels += note.level
      }
      m.notes += count
      if (i < toI32(each.length)) {
        each[i] += held
      }
      if (i < toI32(pitches.length)) {
        pitches[i] += pitch / 32.0
      }
    }
  }
  for (let i: i32 = 0; i < toI32(each.length); i++) {
    m.layers += each[i] > 0.0 ? 1.0 : 0.0
  }
  m.level = levels / m.notes
  return m
}

/** What a list has at `i`, or 0. */
const at = (list: f64[], i: i32): f64 => (i >= 0 && i < toI32(list.length) ? list[i] : 0.0)

/**
 * What tension does to each player by itself. A player is held against the
 * least tension that has it, as it has no notes and no height before that.
 */
const eachPlayer = (t: Suite, name: string, steps: Measure[], full: Measure): void => {
  let busier: f64 = 0.0
  let higher: f64 = 0.0
  for (let player: i32 = 0; player < 5; player++) {
    let entered = false
    for (const m of steps) {
      if (!entered && at(m.each, player) > 0.0) {
        entered = true
        busier += at(full.each, player) > at(m.each, player) ? 1.0 : 0.0
        higher += player < 4 && at(full.pitches, player) > at(m.pitches, player) + 0.5 ? 1.0 : 0.0
      }
    }
  }
  t.eqF64(`${name}: each of the five players has more notes`, busier, 5.0)
  t.eqF64(`${name}: and each of the four with a pitch is higher`, higher, 4.0)
}

const tension = (t: Suite, band: Band): void => {
  for (const mood of allMoods()) {
    const name = nameOf(mood)
    const none = measure(band, mood, 0.0)
    let last = none
    let before = none
    let notes = true
    let layers = true
    const steps: Measure[] = [none]
    for (let step: i32 = 1; step <= 10; step++) {
      const m = measure(band, mood, toF64(step) / 10.0)
      // A player has a whole number of notes, so a tenth can be too little for one more.
      notes = notes && m.notes >= last.notes && (step === 1 || m.notes > before.notes)
      layers = layers && m.layers >= last.layers
      before = last
      last = m
      steps.push(m)
    }
    t.ok(`${name}: a fifth more tension is more notes, and a tenth is never fewer`, notes && last.notes > 2.0 * none.notes)
    t.ok(`${name}: and never fewer layers, from two or three to all five`, layers && (none.layers === 2.0 || none.layers === 3.0) && last.layers === 5.0)
    eachPlayer(t, name, steps, last)
    t.ok(`${name}: and louder`, last.level > none.level + 0.2)
  }
}

/** Two composers of one seed: the tension of one changes for a while. */
const changing = (t: Suite, band: Band): void => {
  const still = new Composer(band, Mood.Tense, 4, 77)
  const moved = new Composer(band, Mood.Tense, 4, 77)
  let same = true
  let next = true
  let back = true
  const a = new Score()
  const b = new Score()
  for (let i: i32 = 0; i < 80; i++) {
    moved.setTension(i >= 5 && i < 50 ? 0.9 : 0.0)
    still.write(a)
    moved.write(b)
    const equal = scoreText(a) === scoreText(b)
    if (i < 5) {
      same = same && equal
    } else if (i < 50) {
      next = next && !equal
    } else {
      back = back && equal
    }
  }
  t.ok("a tension is heard from the next bar", same && next)
  t.ok("and changes no later choice: without it the music is as it would have been", back)
}

const badTension = (t: Suite, band: Band): void => {
  const composer = new Composer(band, Mood.Calm, 0, 1)
  t.eqF64("a composer starts without tension", composer.tension(), 0.0)
  composer.setTension(0.25)
  t.eqF64("a tension is kept", composer.tension(), 0.25)
  composer.setTension(0.0 / 0.0)
  t.eqF64("one that is no number changes nothing", composer.tension(), 0.25)
  composer.setTension(7.0)
  t.eqF64("one over 1 is 1", composer.tension(), 1.0)
  composer.setTension(-0.1)
  t.eqF64("one under 0 is 0", composer.tension(), 0.0)
  composer.setTension(1.0 / 0.0)
  t.eqF64("so are the infinite ones", composer.tension(), 1.0)
  composer.setTension(-1.0 / 0.0)
  t.eqF64("on both sides", composer.tension(), 0.0)
}

const moodsDiffer = (t: Suite, band: Band): void => {
  const texts: string[] = []
  let tempos = ""
  let apart = true
  for (const mood of allMoods()) {
    const composer = new Composer(band, mood, 0, 3)
    composer.setTension(0.5)
    tempos = `${tempos}${composer.tempo()} `
    const text = textFrom(composer, 16)
    for (const other of texts) {
      apart = apart && other !== text
    }
    texts.push(text)
  }
  t.eqStr("each mood has its tempo", tempos, "76 100 138 66 120 126 ")
  t.ok("and its own music from one seed", apart && toI32(texts.length) === 6)
}

const changingMood = (t: Suite, band: Band): void => {
  const composer = new Composer(band, Mood.Calm, 0, 9)
  const twin = new Composer(band, Mood.Calm, 0, 9)
  composer.setTension(1.0)
  twin.setTension(1.0)
  const text = textFrom(composer, 5)
  composer.setMood(Mood.Calm)
  t.ok("the mood it has already changes nothing", text + textFrom(composer, 5) === textFrom(twin, 10))
  composer.setMood(Mood.Dark)
  composer.setMood(Mood.Calm)
  t.ok("nor does one that is taken back before the bar", textFrom(composer, 5) === textFrom(twin, 5))
  composer.setMood(Mood.Dark)
  t.ok("another is the mood and the tempo at once", composer.mood() === Mood.Dark && composer.tempo() === 66.0)
  // The minor third is in the dark scale alone, the major one in the calm.
  t.ok("the scale is still that of the last bar", composer.inKey(64) && !composer.inKey(63))
  let inside = true
  let first: i32 = -1
  for (const score of writeBars(composer, 16)) {
    first = first < 0 ? firstPitch(score.bass) : first
    for (const bar of [score.bass, score.pads, score.pulse, score.tune]) {
      for (const note of inUse(bar)) {
        inside = inside && (note.pitch === REST || degreeOf(scaleOf(Mood.Dark), 0, note.pitch) >= 0)
      }
    }
  }
  t.ok("the next bar is in the new one", inside && composer.inKey(63) && !composer.inKey(64))
  t.ok("and starts a passage at home", first % 12 === 0)
  let fresh = true
  for (let seed: i32 = 0; seed < 20; seed++) {
    const other = new Composer(band, Mood.Calm, 0, seed)
    other.setTension(1.0)
    writeBars(other, 3)
    other.setMood(Mood.Action)
    // Two passages have one tune, so the first of them has to be its first.
    fresh = fresh && tuneSlots(writeBars(other, 16)) === tuneSlots(writeBars(other, 16))
  }
  t.ok("with a tune of its own", fresh)
}

export const moods = (t: Suite): void => {
  const band = fullBand()
  tension(t, band)
  changing(t, band)
  badTension(t, band)
  moodsDiffer(t, band)
  changingMood(t, band)
}
