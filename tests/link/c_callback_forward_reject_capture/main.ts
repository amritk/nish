// WP66 S6: an arrow that captures has no address C could hold a value for, so
// one given to a forwarder is refused where it is written, as at a C call.
import { each } from "./lib"

export const main = (): i32 => {
  const k: i32 = 3
  return each(3, (i: i32): i32 => i + k)
}
