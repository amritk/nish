// Ten minutes of the music a game would have: `EndlessMusic` with its five
// players, while the tension, the mood and the layers change. What takes many
// bars to go wrong is measured here: a hole between two bars, a beat that
// creeps away from the clock, a note that starts or ends with a click.
//
// Each side is measured by itself. What these limits cannot hear is a click
// whose second difference is under 0.1 and, in the pass with drums, a fault of
// the mixer that the song it is compared with goes through as well.
import { Suite } from "nish/testing"
import { Side } from "./side"
import { Heard, play } from "./passes"

/** A bar that is late, or a block that is silent, is at least a block of 128 frames. */
const LONGEST_GAP: f64 = 100.0
const LARGEST_CLICK: f64 = 0.1
/** Far under a frame, which is 0.000035 of a beat. */
const MOST_DRIFT: f64 = 0.000001

/** Check that `got` is under `limit`, and say what it was when it is not. */
const under = (t: Suite, name: string, got: f64, limit: f64): void => {
  if (!t.ok(name, got < limit)) {
    console.log(`  got ${got}, the limit is ${limit}`)
  }
}

/** What holds for either side of either pass. */
const side = (t: Suite, name: string, ear: Side): void => {
  under(t, `${name}: no gap`, ear.gap, LONGEST_GAP)
  t.eqF64(`${name}: every sample is a number, 1 at most`, ear.bad, 0.0)
}

/** What holds for either pass. */
const pass = (t: Suite, name: string, heard: Heard): void => {
  t.ok(`${name}: everything is there to be played`, heard.ready)
  t.eqF64(`${name}: ten minutes`, heard.asked, 28800000.0)
  t.eqF64(`${name}: the clock loses no frame`, heard.lost, 0.0)
  under(t, `${name}: the beat stays on the clock`, heard.drift, MOST_DRIFT)
  t.eqF64(`${name}: no sound is left out`, heard.refused, 0.0)
  side(t, `${name}, left`, heard.left)
  side(t, `${name}, right`, heard.right)
}

export const main = (): i32 => {
  const t = new Suite("nish/sound: ten minutes")
  const drums = play(true)
  pass(t, "with drums", drums)
  t.eqF64("with drums, left: the same as one song", drums.farLeft, 0.0)
  t.eqF64("with drums, right: the same as one song", drums.farRight, 0.0)
  const calm = play(false)
  pass(t, "without drums", calm)
  under(t, "without drums, left: no click", calm.left.click, LARGEST_CLICK)
  under(t, "without drums, right: no click", calm.right.click, LARGEST_CLICK)
  return t.done()
}
