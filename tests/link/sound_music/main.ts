// `nish/sound/instruments` and `nish/sound/music`, measured. Each check is for
// one feature and fails with that feature taken out.
//
// Compiled with `--deny-panics`, which refuses a call that could stop the
// program: these files call every export, so it is also the proof that none can.
import { Suite } from "nish/testing"
import { changes } from "./changes"
import { instruments } from "./instruments"
import { sequencer } from "./sequencer"
import { writing } from "./writing"

export const main = (): i32 => {
  const t = new Suite("nish/sound/music")
  instruments(t)
  writing(t)
  sequencer(t)
  changes(t)
  return t.done()
}
