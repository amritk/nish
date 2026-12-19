// WP93 S4: a task's argument that holds a closure in an array's elements
// would carry the captures to another thread too (NL2893, through `[i]`).
import { scope } from "nish/threads"

type F = (x: i32) => i32

const make = (k: i32): F => (x: i32): i32 => (x > k ? x : k)

const run = (fs: F[]): i32 => fs[0](1)

export const main = (): i32 => {
  const out: i32[] = [0]
  const fs: F[] = [make(3)]
  {
    using s = scope()
    s.spawn(run, fs, out, 0)
  }
  return out[0]
}
