// `nish/host/device` built for a page with every capability denied. The `args`
// file compiles this with `--target wasm32 --deterministic`, so the checker
// reads the `wasm32` module and holds it to what a hostless build may do: a
// capability it asked for, or an import it declared, would refuse the build.
// The harness then links and runs a native build, which reads the native
// module, so the checks below are the ones both modules share: the storage a
// page finds by name, and the constants. What the `wasm32` module does with a
// page is checked on a real wasm build by the `host-device` section of
// tests/run.js.
import {
  DEVICE_CANCELLED,
  DEVICE_CTRL,
  DEVICE_IDLE,
  DEVICE_SHARED,
  DEVICE_TEXT,
  DEVICE_TITLE,
  DEVICE_UNSUPPORTED,
  DEVICE_WAITING,
  deviceShare,
  deviceShareState,
  deviceVibrate,
} from "nish/host/device"
import { Suite } from "nish/testing"

export const main = (): number => {
  const t = new Suite("device")
  t.eqI32("layout: eight control words", toI32(DEVICE_CTRL.length), 8)
  t.eqI32("layout: the title's storage", toI32(DEVICE_TITLE.length), 1024)
  t.eqI32("layout: the text's storage", toI32(DEVICE_TEXT.length), 1024)
  t.eqI32(
    "layout: the states",
    DEVICE_IDLE + 10 * DEVICE_WAITING + 100 * DEVICE_SHARED + 1000 * DEVICE_CANCELLED + 10000 * DEVICE_UNSUPPORTED,
    43210
  )
  t.eqBool("vibrate: out of range is refused", deviceVibrate(0) || deviceVibrate(1001), false)
  t.eqBool("share: answers", deviceShare("", "") || deviceShareState() === DEVICE_UNSUPPORTED, true)
  return t.done()
}
