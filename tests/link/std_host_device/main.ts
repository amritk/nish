// `nish/host/device` on a native target, with every capability denied: the
// module compiles, `deviceVibrate` and `deviceShare` answer `false`, and the
// state is `DEVICE_UNSUPPORTED` before and after them. A program written for a
// page builds natively without a branch and finds out here.
import { DEVICE_UNSUPPORTED, deviceShare, deviceShareState, deviceVibrate } from "nish/host/device"
import { Suite } from "nish/testing"

export const main = (): number => {
  const t = new Suite("device-native")
  t.eqI32("fresh: unsupported", deviceShareState(), DEVICE_UNSUPPORTED)
  t.eqBool("vibrate: refused", deviceVibrate(40), false)
  t.eqBool("share: refused", deviceShare("Home run!", "I hit one 410 feet"), false)
  t.eqI32("share: still unsupported", deviceShareState(), DEVICE_UNSUPPORTED)
  return t.done()
}
