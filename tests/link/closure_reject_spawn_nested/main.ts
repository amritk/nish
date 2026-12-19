// WP93 S4: a closure two fields deep in a task's argument is found through
// both fields (NL2893, `.inner.f`).
import { scope } from "nish/threads"

type F = (x: i32) => i32

class Inner {
  f: F
  constructor(f: F) {
    this.f = f
  }
}

class Outer {
  inner: Inner
  constructor(inner: Inner) {
    this.inner = inner
  }
}

const make = (k: i32): F => (x: i32): i32 => (x > k ? x : k)

const run = (o: Outer): i32 => o.inner.f(1)

export const main = (): i32 => {
  const out: i32[] = [0]
  const o = new Outer(new Inner(make(3)))
  {
    using s = scope()
    s.spawn(run, o, out, 0)
  }
  return out[0]
}
