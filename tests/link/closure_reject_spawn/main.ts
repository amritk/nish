// WP93 S4: a closure handed to `spawn` would cross to another thread with
// captures the sharing rules do not follow, so a task's argument is never a
// closure type (NL2893); the same `spawn` with a plain function compiles.
import { scope } from "nish/threads"

type F = (x: i32) => i32

const make = (k: i32): F => (x: i32): i32 => (x > k ? x : k)

const run = (f: F): i32 => f(1)

export const main = (): i32 => {
  const out: i32[] = [0]
  const f = make(3)
  {
    using s = scope()
    s.spawn(run, f, out, 0)
  }
  return out[0]
}
