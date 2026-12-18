// WP66 S6: C may call a callback only on the thread that registered it. Here
// C calls `visit` (in `lib.ts`) from a thread of its own while `cb_on_thread`
// runs, and the callback's entry refuses it with a panic (exit 1).
import { visitOnThread } from "./lib"

export const main = (): i32 => {
  visitOnThread()
  console.log("unreachable: the call returned")
  return 0
}
