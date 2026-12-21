// WP93 S4: a closure held by a generic class's field, instantiated at the
// closure type, is found through that instance (NL2893).
import { scope } from "nish/threads"

type F = (x: i32) => i32

class Box<T> {
  value: T
  constructor(value: T) {
    this.value = value
  }
}

const make = (k: i32): F => (x: i32): i32 => (x > k ? x : k)

const run = (b: Box<F>): i32 => b.value(1)

export const main = (): i32 => {
  const out: i32[] = [0]
  const b = new Box<F>(make(3))
  {
    using s = scope()
    s.spawn(run, b, out, 0)
  }
  return out[0]
}
