// WP66 S6: one arrow given to a forwarder is one mistake, reported once: for
// two C calls, for a C call in another module, and for a statement that is
// wrong in its own right.
import { each } from "./lib"

declare function cb_each(n: i32, f: (i: i32) => i32): i32

const all = (n: i32, f: (i: i32) => i32): i32 => {
  const text: string = cb_each(n, f)
  const other = each(n, f)
  return text.length + other + cb_each(n + 1, f)
}

export const main = (): i32 => all(3, (i: i32): i32 => i * 2)
