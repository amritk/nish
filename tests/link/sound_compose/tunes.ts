// The tune: stated, varied, answered and brought back.
import { Band, Composer, fullBand, Mood, Score } from "nish/sound/compose"
import { BEAT_STEPS, REST } from "nish/sound/music"
import { Suite } from "nish/testing"
import { aboveChord, degreeOf, firstPitch, scaleOf, slotsOf, textOf, write } from "./reading"


/** The slots of the tune in two bars from `from`. */
const slots = (scores: Score[], from: i32): string => {
  let text = ""
  for (let i = from; i < from + 2 && i >= 0 && i < toI32(scores.length); i++) {
    text += `${slotsOf(scores[i].tune)}|`
  }
  return text
}

/** The notes of the tune in two bars from `from`, by how far each is above its chord. */
const shape = (scores: Score[], from: i32): string => {
  let text = ""
  for (let i = from; i < from + 2 && i >= 0 && i < toI32(scores.length); i++) {
    const { bass, tune } = scores[i]
    const chord = degreeOf(scaleOf(Mood.Action), 0, firstPitch(bass))
    for (const note of tune.notes) {
      text += note.pitch === REST ? "" : `${aboveChord(degreeOf(scaleOf(Mood.Action), 0, note.pitch), chord)} `
    }
    text += "|"
  }
  return text
}

/** The tune of two bars from `from`, note for note. */
const exact = (scores: Score[], from: i32): string => {
  let text = ""
  for (let i = from; i < from + 2 && i >= 0 && i < toI32(scores.length); i++) {
    text += `${textOf(scores[i].tune)}|`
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
  let moved = true
  for (let seed: i32 = 0; seed < 50; seed++) {
    const composer = new Composer(band, Mood.Action, 0, seed)
    composer.setTension(1.0)
    const all = write(composer, 48)
    varied = varied && slots(all, 2) === slots(all, 0) && shape(all, 2) !== shape(all, 0)
    answered = answered && slots(all, 4) !== slots(all, 0)
    back = back && exact(all, 8) === exact(all, 0) && slots(all, 0) !== "||"
    end = end && slots(all, 12) === slots(all, 4) && shape(all, 12) !== shape(all, 4)
    kept = kept && shape(all, 16) === shape(all, 0) && slots(all, 20) === slots(all, 4)
    fresh = fresh && slots(all, 32) !== slots(all, 0)
    moved = moved && exact(all, 18) !== exact(all, 2)
  }
  t.ok("a tune is varied: the same rhythm with other notes", varied)
  t.ok("it is answered by another", answered)
  t.ok("and brought back note for note", back)
  t.ok("the answer is varied when it comes again", end)
  t.ok("the next sixteen bars keep the tune", kept)
  t.ok("over other chords", moved)
  t.ok("and the sixteen after them have a new one", fresh)
}

const notes = (t: Suite, band: Band): void => {
  let beats = true
  let steps: i32 = 0
  let leaps: i32 = 0
  let breath = true
  for (let seed: i32 = 0; seed < 50; seed++) {
    const composer = new Composer(band, Mood.Action, 0, seed)
    composer.setTension(1.0)
    let bar: i32 = 0
    for (const score of write(composer, 16)) {
      const chord = degreeOf(scaleOf(Mood.Action), 0, firstPitch(score.bass))
      let last: i32 = -1
      let quiet = false
      for (const note of score.tune.notes) {
        if (note.pitch === REST) {
          quiet = note.start === 3 * BEAT_STEPS
          continue
        }
        const above = aboveChord(degreeOf(scaleOf(Mood.Action), 0, note.pitch), chord)
        if (note.start % BEAT_STEPS === 0) {
          beats = beats && (above === 0 || above === 2 || above === 4)
        } else if (last >= 0) {
          const apart = (above - last + 7) % 7
          steps += apart === 1 || apart === 6 ? 1 : 0
          leaps += apart === 1 || apart === 6 ? 0 : 1
        }
        last = above
      }
      breath = breath && quiet === (bar % 2 === 1)
      bar++
    }
  }
  t.ok("on a beat the tune has a note of the chord", beats)
  t.ok("and between beats it moves by steps", steps > 1000 && leaps * 50 < steps)
  t.ok("every other bar ends with a breath", breath)
}

export const tunes = (t: Suite): void => {
  const band = fullBand()
  form(t, band)
  notes(t, band)
}
