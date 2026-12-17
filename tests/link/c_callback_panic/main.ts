// WP66 S6: a panic in a callback never unwinds into C. `visit` (in `lib.ts`)
// panics on C's third call, and the program exits 1 with the bounds panic;
// C's loop never sees the call return, so its line never prints.
import { visitThree } from "./lib"

export const main = (): i32 => {
  visitThree()
  console.log("unreachable: the panic unwound")
  return 0
}
