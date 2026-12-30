// Composed music (std/sound/compose.ts) under an instruction count: every mood
// writes bars while the tension goes up and down, so a change to how a chord,
// a rhythm or a tune is found shows here as a count that moves. It prints a
// checksum of the notes.
//
// `sound-compose time` prints instead what one bar costs to write, in
// nanoseconds, by the tension, by the length of the bar, and for the bar that
// starts a passage, which draws the chords and the tunes as well. The mood is
// action, except that a bar can only be made to start a passage by a new mood, so
// there action and victory take turns. The target is
// a tenth of a millisecond, 100,000. docs/BENCHMARKS.md keeps the figures.
import { Composer, fullBand, Mood, Score } from "nish/sound/compose"

const n: i32 = 4000 // bench:n
/** The bars a row writes on its clock. */
const TIMED: i32 = 200000

/** A number from every note of the last bars, so that none of the work is unused. */
const check = (score: Score): f64 => {
  let total: f64 = 0.0
  for (const bar of [score.bass, score.pads, score.pulse, score.tune, score.drums]) {
    const { notes } = bar
    for (let i: i32 = 0; i < bar.count() && i < toI32(notes.length); i++) {
      const note = notes[i]
      total += toF64(note.start) + toF64(note.pitch) + note.level
    }
  }
  return total
}

/** Print what a bar costs at one tension. With `anew`, each bar starts a passage. */
const timeBars = (name: string, tension: f64, beats: i32, anew: boolean): f64 => {
  const composer = new Composer(fullBand(), Mood.Action, 9, 2024, beats)
  const score = new Score(beats)
  composer.setTension(tension)
  let nanos: f64 = 0.0
  for (let pass: i32 = 0; pass < 2; pass++) {
    // The first pass warms up.
    const bars = pass === 0 ? TIMED / 10 : TIMED
    const from: f64 = toF64(monotonicNanos())
    for (let i: i32 = 0; i < bars; i++) {
      if (anew) {
        composer.setMood(i % 2 === 0 ? Mood.Victory : Mood.Action)
      }
      composer.write(score)
    }
    nanos = (toF64(monotonicNanos()) - from) / toF64(bars)
  }
  console.log(`${name}: ${nanos}`)
  return check(score)
}

const time = (): f64 => {
  let total = timeBars("a bar without tension", 0.0, 4, false)
  total += timeBars("a bar at half tension", 0.5, 4, false)
  total += timeBars("a bar at full tension", 1.0, 4, false)
  total += timeBars("a bar that starts a passage", 1.0, 4, true)
  total += timeBars("a bar of sixteen beats", 1.0, 16, false)
  total += timeBars("a bar of sixteen beats that starts a passage", 1.0, 16, true)
  return total
}

/** What is counted: the moods take turns, 40 bars each, from the lowest tension to the highest and back. */
const count = (): f64 => {
  const composer = new Composer(fullBand(), Mood.Calm, 9, 2024)
  const score = new Score()
  const moods: Mood[] = [Mood.Calm, Mood.Tense, Mood.Action, Mood.Dark, Mood.Bright, Mood.Victory]
  let total: f64 = 0.0
  for (let i: i32 = 0; i < n; i++) {
    const turn = (i / 40) % 6
    if (i % 40 === 0 && turn >= 0 && turn < toI32(moods.length)) {
      composer.setMood(moods[turn])
    }
    composer.setTension(1.0 - Math.abs(toF64(i % 40) / 20.0 - 1.0))
    composer.write(score)
    total += check(score)
  }
  return total
}

export const main = (): i32 => {
  const total = process.argv.length > 1 ? time() : count()
  console.log(`${toI64(total * 1000.0)}`)
  return 0
}
