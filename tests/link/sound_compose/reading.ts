// What a composer wrote, read back from the bars.
import { Composer, Mood, Score } from "nish/sound/compose"
import { Bar, Note, REST } from "nish/sound/music"

/** Every mood, in order. */
export const allMoods = (): Mood[] => [Mood.Calm, Mood.Tense, Mood.Action, Mood.Dark, Mood.Bright, Mood.Victory]

/** What the checks call a mood. */
export const nameOf = (mood: Mood): string => {
  const names: string[] = ["calm", "tense", "action", "dark", "bright", "victory"]
  const i = enumOrdinal(mood)
  return i >= 0 && i < toI32(names.length) ? names[i] : ""
}

/** The steps of a slot, a sixteenth note. */
export const SLOT: i32 = 12

/** The semitones above home of the scale's seven notes, written out again for the test. */
export const scaleOf = (mood: Mood): i32[] => {
  switch (mood) {
    case Mood.Calm:
      return [0, 2, 4, 5, 7, 9, 11]
    case Mood.Tense:
      return [0, 1, 3, 5, 7, 8, 10]
    case Mood.Action:
      return [0, 2, 3, 5, 7, 8, 10]
    case Mood.Dark:
      return [0, 2, 3, 5, 7, 8, 11]
    case Mood.Bright:
      return [0, 2, 4, 6, 7, 9, 11]
    default: // Mood.Victory
      return [0, 2, 4, 5, 7, 9, 10]
  }
}

/** Which of the scale's notes `pitch` is, 0 to 6, or -1 for one outside it. */
export const degreeOf = (scale: i32[], key: i32, pitch: i32): i32 => {
  // As fractions, whose sums stop no program.
  const above = toF64(pitch) - toF64(key)
  for (let i: i32 = 0; i < toI32(scale.length); i++) {
    if ((above - toF64(scale[i])) % 12.0 === 0.0) {
      return i
    }
  }
  return -1
}

/** How many of the scale's notes `degree` is above `chord`, 0 to 6, or -1 for one that is not in the scale. */
export const aboveChord = (degree: i32, chord: i32): i32 => {
  if (degree < 0) {
    return -1
  }
  let above: i32 = 0
  let at = degree
  for (let i: i32 = 0; i < 7 && at !== chord; i++) {
    above = i + 1
    at = at > 0 ? at - 1 : 6
  }
  return above
}

/** The notes a bar has: `notes` has the room for more after them. */
export const inUse = (bar: Bar): Note[] => {
  const notes: Note[] = []
  for (const note of bar.notes) {
    if (toI32(notes.length) < bar.count()) {
      notes.push(note)
    }
  }
  return notes
}

/** How many notes of a bar sound. */
export const notesOf = (bar: Bar): f64 => {
  let count: f64 = 0
  for (const note of inUse(bar)) {
    if (note.pitch !== REST) {
      count += 1.0
    }
  }
  return count
}

/** Where a bar's notes fall, as text. */
export const slotsOf = (bar: Bar): string => {
  let text = ""
  for (const note of inUse(bar)) {
    text = text + (note.pitch === REST ? "" : `${note.start / SLOT} `)
  }
  return text
}

/** Where the tune's notes fall in each of these bars, as text. */
export const tuneSlots = (scores: Score[]): string => {
  let text = ""
  for (const score of scores) {
    text = `${text}${slotsOf(score.tune)}|`
  }
  return text
}

/** All of a bar, as text. */
export const textOf = (bar: Bar): string => {
  let text = ""
  for (const note of inUse(bar)) {
    text = `${text}${note.start}:${note.pitch}:${note.level} `
  }
  return text
}

/** All of a score, as text. */
export const scoreText = (s: Score): string =>
  `${textOf(s.bass)}/${textOf(s.pads)}/${textOf(s.pulse)}/${textOf(s.tune)}/${textOf(s.drums)}`

/** The composer's next `count` bars, each on its own. */
export const writeBars = (composer: Composer, count: i32): Score[] => {
  const scores: Score[] = []
  for (let i: i32 = 0; i < count; i++) {
    const score = new Score(composer.beats)
    composer.write(score)
    scores.push(score)
  }
  return scores
}

/** The composer's next `count` bars as text. */
export const textFrom = (composer: Composer, count: i32): string => {
  let text = ""
  for (const score of writeBars(composer, count)) {
    text = `${text}${scoreText(score)}|`
  }
  return text
}

/** The first pitch of a bar that is no rest, or `REST`. */
export const firstPitch = (bar: Bar): i32 => {
  for (const note of inUse(bar)) {
    if (note.pitch !== REST) {
      return note.pitch
    }
  }
  return REST
}
