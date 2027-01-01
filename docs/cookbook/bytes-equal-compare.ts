// WP65 S1: `equalBytes` is ordinary Nish in `std/bytes.ts`, compiled into
// the importing program as any other import: what this module shows is the
// call, a constant table passed as a `readonly u8[]`, and the `Result` the
// caller unpacks from `compareBytes`.
import { compareBytes, equalBytes } from "nish/bytes"

const LET: readonly u8[] = [108, 101, 116]

export const isLet = (src: readonly u8[], at: i32): boolean => equalBytes(src, at, LET, 0, 3)

export const order = (a: readonly u8[], b: readonly u8[], n: i32): i32 => {
  const r = compareBytes(a, 0, b, 0, n)
  return r.ok ? r.value : 2
}
