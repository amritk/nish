// `nish/host/save` built for a page: the `args` file compiles this with
// `--target wasm32`, so the checker reads the `wasm32` module. The harness then
// links and runs a native build with the rest of that file's flags, which reads
// the native module. That one needs capabilities a page has not, so the
// `host-save` section of tests/run.js, not this file, builds the `wasm32`
// module with every capability denied; it checks what that module does with a
// page there too. The checks below are the ones both modules share.
import {
  SAVE_CLOSED,
  SAVE_CTRL,
  SAVE_MAX_BYTES,
  SAVE_OFF,
  SAVE_READY,
  SAVE_REFUSED,
  SAVE_TEXT,
  saveRead,
  saveState,
} from "nish/host/save"
import { Suite } from "nish/testing"

export const main = (): number => {
  const t = new Suite("save")
  t.eqI32("layout: eight control words", toI32(SAVE_CTRL.length), 8)
  t.eqI32("layout: the text's storage", toI32(SAVE_TEXT.length), SAVE_MAX_BYTES)
  t.eqI32("layout: the states", SAVE_CLOSED + 10 * SAVE_OFF + 100 * SAVE_READY + 1000 * SAVE_REFUSED, 3210)
  t.eqStr("read: closed", saveRead(), "")
  t.eqI32("state: closed", saveState(), SAVE_CLOSED)
  return t.done()
}
