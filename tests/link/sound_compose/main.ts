// `nish/sound/compose`, by the bars it writes and by the sound they make. Each
// check is for one feature and fails with that feature taken out.
//
// Compiled with `--deny-panics`, which refuses a call that could stop the
// program: these files call every export, so it is also the proof that none can.
import { Suite } from "nish/testing"
import { bars } from "./bars"
import { moods } from "./moods"
import { playing } from "./playing"
import { tunes } from "./tunes"

export const main = (): i32 => {
  const t = new Suite("nish/sound/compose")
  bars(t)
  tunes(t)
  moods(t)
  playing(t)
  return t.done()
}
