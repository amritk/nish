// WP93 S4: a closure stored as a Map's value travels with the Map handed to a
// task (NL2893, through the Map's values).
import { scope } from "nish/threads"

type F = (x: i32) => i32

const make = (k: i32): F => (x: i32): i32 => (x > k ? x : k)

const run = (m: Map<i32, F>): i32 => {
  const f = m.get(0)
  return f === undefined ? 0 : f(1)
}

export const main = (): i32 => {
  const out: i32[] = [0]
  const m = new Map<i32, F>()
  m.set(0, make(3))
  {
    using s = scope()
    s.spawn(run, m, out, 0)
  }
  return out[0]
}
