// WP66 S6: C may never call a callback after the call that registered it
// returned. Here C keeps `visit` (in `lib.ts`) from `cb_keep` and calls it
// from `cb_fire_kept`, a call that registers nothing, and the callback's
// entry refuses it with a panic (exit 1).
import { fireKept, keep } from "./lib"

export const main = (): i32 => {
  keep()
  console.log("kept")
  fireKept()
  console.log("unreachable: the kept callback ran")
  return 0
}
