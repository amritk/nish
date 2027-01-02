// What a game does to the music while it plays: the tension, the mood and the
// players' layers all change, over and over, for ten minutes. The pass that
// plays and the song it is held against read their changes from here, so both
// make the same ones.
import { Composer, Mood } from "nish/sound/compose"

/** How many bars a tension lasts, and a mood. */
const TENSION_BARS: i32 = 3
const MOOD_BARS: i32 = 16

/** The moods in turn. In ten minutes each has at least two. */
const moodAt = (turn: i32): Mood => {
  switch (turn % 6) {
    case 1:
      return Mood.Tense
    case 2:
      return Mood.Action
    case 3:
      return Mood.Dark
    case 4:
      return Mood.Bright
    case 5:
      return Mood.Victory
    default:
      return Mood.Calm
  }
}

/** The tensions in turn. Seven, so that each mood meets different ones on its second turn. */
const TENSIONS: readonly f64[] = [0.2, 1.0, 0.6, 0.0, 0.8, 0.4, 0.9]

/** The layer that the pass without drums keeps silent. */
export const DRUMS: string = "drums"

/** The layer of the plucked notes, and the most it has here. */
export const PULSE: string = "pulse"
/**
 * At a gain of 1 the start of a pluck is as sharp as a click: a second
 * difference of 0.16. At 0.3 a click in any layer stands out from it.
 */
export const PULSE_GAIN: f64 = 0.3

/** Tell `composer` what has changed by bar `bar`, before it writes that bar. */
export const setBar = (composer: Composer, bar: i32): void => {
  const tension = (bar / TENSION_BARS) % 7
  if (bar % TENSION_BARS === 0 && tension >= 0 && tension < toI32(TENSIONS.length)) {
    composer.setTension(TENSIONS[tension])
  }
  if (bar % MOOD_BARS === 0) {
    composer.setMood(moodAt(bar / MOOD_BARS))
  }
}

/** The layer that fade number `fade` moves. Each goes down, and up again at the next fade. */
export const fadedLayer = (fade: i32): string => {
  switch ((fade / 2) % 5) {
    case 1:
      return "pads"
    case 2:
      return PULSE
    case 3:
      return "tune"
    case 4:
      return DRUMS
    default:
      return "bass"
  }
}

/** The gain that fade number `fade` ends on. */
export const fadedGain = (fade: i32): f64 => {
  const full: f64 = fadedLayer(fade) === PULSE ? PULSE_GAIN : 1.0
  return fade % 2 !== 0 ? full : 0.2 * full
}
