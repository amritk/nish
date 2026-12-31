// The tune: stated, varied, answered and brought back.
import { Band, Composer, fullBand, Mood, Score } from "nish/sound/compose"
import { BEAT_STEPS, REST } from "nish/sound/music"
import { Instrument, Timbre } from "nish/sound/instruments"
import { Suite } from "nish/testing"
import { aboveChord, degreeOf, firstPitch, inUse, scaleOf, textOf, tuneSlots, writeBars } from "./reading"

/** Two bars, from `from`. */
const pair = (scores: Score[], from: i32): Score[] => {
  const two: Score[] = []
  for (let i = from; i <= from + 1 && i >= 0 && i < toI32(scores.length); i++) {
    two.push(scores[i])
  }
  return two
}

/** The slots of the tune in two bars from `from`. */
const slots = (scores: Score[], from: i32): string => tuneSlots(pair(scores, from))

/** The notes of the tune in two bars from `from`, by how far each is above its chord. */
const shape = (scores: Score[], from: i32): string => {
  const scale = scaleOf(Mood.Action)
  let text = ""
  for (const { bass, tune } of pair(scores, from)) {
    const chord = degreeOf(scale, 0, firstPitch(bass))
    for (const note of inUse(tune)) {
      text = text + (note.pitch === REST ? "" : `${aboveChord(degreeOf(scale, 0, note.pitch), chord)} `)
    }
    text = `${text}|`
  }
  return text
}

/** The tune of two bars from `from`, note for note. */
const exact = (scores: Score[], from: i32): string => {
  let text = ""
  for (const score of pair(scores, from)) {
    text = `${text}${textOf(score.tune)}|`
  }
  return text
}

const form = (t: Suite, band: Band): void => {
  let varied = true
  let answered = true
  let back = true
  let end = true
  let kept = true
  let fresh = true
  let moved: f64 = 0.0
  for (let seed: i32 = 0; seed < 50; seed++) {
    const composer = new Composer(band, Mood.Action, 0, seed)
    composer.setTension(1.0)
    const all = writeBars(composer, 48)
    varied = varied && slots(all, 2) === slots(all, 0) && shape(all, 2) !== shape(all, 0)
    answered = answered && slots(all, 4) !== slots(all, 0)
    back = back && exact(all, 8) === exact(all, 0) && slots(all, 0) !== "||"
    end = end && slots(all, 12) === slots(all, 4) && shape(all, 12) !== shape(all, 4)
    kept = kept && shape(all, 16) === shape(all, 0) && slots(all, 20) === slots(all, 4)
    fresh = fresh && slots(all, 32) !== slots(all, 0)
    moved += exact(all, 18) !== exact(all, 2) ? 1.0 : 0.0
  }
  t.ok("a tune is varied: the same rhythm with other notes", varied)
  t.ok("it is answered by another", answered)
  t.ok("and brought back note for note", back)
  t.ok("the answer is varied when it comes again", end)
  t.ok("the next sixteen bars keep the tune", kept)
  // A walk of eight chords can begin as the last one did.
  t.ok("over other chords, in most seeds", moved > 40.0)
  t.ok("and the sixteen after them have a new one", fresh)
}

const notes = (t: Suite, band: Band): void => {
  let beats = true
  let steps: f64 = 0.0
  let leaps: f64 = 0.0
  let breath = true
  for (let seed: i32 = 0; seed < 50; seed++) {
    const composer = new Composer(band, Mood.Action, 0, seed)
    composer.setTension(1.0)
    let ends = false
    for (const score of writeBars(composer, 16)) {
      const chord = degreeOf(scaleOf(Mood.Action), 0, firstPitch(score.bass))
      let last: i32 = -1
      let quiet = false
      for (const note of inUse(score.tune)) {
        if (note.pitch === REST) {
          quiet = note.start === 3 * BEAT_STEPS
          continue
        }
        const above = aboveChord(degreeOf(scaleOf(Mood.Action), 0, note.pitch), chord)
        if (note.start % BEAT_STEPS === 0) {
          beats = beats && (above === 0 || above === 2 || above === 4)
        } else if (last >= 0) {
          const apart = aboveChord(above, last)
          steps += apart === 1 || apart === 6 ? 1.0 : 0.0
          leaps += apart === 1 || apart === 6 ? 0.0 : 1.0
        }
        last = above
      }
      breath = breath && quiet === ends
      ends = !ends
    }
  }
  t.ok("on a beat the tune has a note of the chord", beats)
  t.ok("and between beats it moves by steps", steps > 1000.0 && leaps === 0.0)
  t.ok("every other bar ends with a breath", breath)
}

/** How far apart the lowest and the highest note of a bar are, in notes of the scale. */
const spread = (score: Score): f64 => {
  let least: f64 = 999.0
  let most: f64 = -999.0
  for (const note of inUse(score.tune)) {
    if (note.pitch >= 0 && note.pitch < 128) {
      const step = toF64(note.pitch / 12) * 7.0 + toF64(degreeOf(scaleOf(Mood.Action), 0, note.pitch))
      least = Math.min(least, step)
      most = Math.max(most, step)
    }
  }
  return most - least
}

const shapes = (t: Suite, band: Band): void => {
  // A tune with all the room there is, so that no note is moved by an octave.
  const wide = new Band(band.bass, band.pads, band.pulse, new Instrument(Timbre.Lead, 21, 108, 1.0), band.drums)
  let most: f64 = 0.0
  let up: f64 = 0.0
  let down: f64 = 0.0
  for (let seed: i32 = 0; seed < 200; seed++) {
    const composer = new Composer(wide, Mood.Action, 0, seed)
    composer.setTension(1.0)
    for (const score of writeBars(composer, 8)) {
      most = Math.max(most, spread(score))
    }
    for (const score of writeBars(composer, 1)) {
      let last: i32 = -1
      let rises: f64 = 0.0
      for (const note of inUse(score.pulse)) {
        if (note.pitch !== REST) {
          rises += last < 0 ? 0.0 : note.pitch > last ? 1.0 : -1.0
          last = note.pitch
        }
      }
      up += rises > 0.0 ? 1.0 : 0.0
      down += rises < 0.0 ? 1.0 : 0.0
    }
  }
  t.eqF64("a tune wanders over twelve notes of the scale at most", most, 12.0)
  t.ok("the pulse goes up the chord in some passages and down in others", up > 50.0 && down > 50.0)
}

export const tunes = (t: Suite): void => {
  const band = fullBand()
  form(t, band)
  notes(t, band)
  shapes(t, band)
}
