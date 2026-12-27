import { Mutex, scope } from "nish/threads"

class Tally {
  total: i32 = 0
}

class Inner {
  m: Mutex<Tally> = new Mutex<Tally>(new Tally())
}

class Outer {
  inner: Inner = new Inner()
}

/** Hands this module's private `Inner` to whoever holds a `Shelf`. */
export class Shelf {
  inner: Inner

  constructor() {
    this.inner = new Inner()
  }
}

const bump = (o: Outer): i32 => {
  using g = o.inner.m.lock()
  g.value.total = g.value.total + 1
  return g.value.total
}

export const runB = (): i32 => {
  const outer = new Outer()
  const out: i32[] = [0]
  {
    using s = scope()
    s.spawn(bump, outer, out, 0)
  }
  return out[0]
}
