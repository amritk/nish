import { scope } from "nish/threads"

class Inner {
  n: i32 = 1
}

class Outer {
  inner: Inner = new Inner()
}

export const runA = (): i32 => {
  const outer = new Outer()
  const out: i32[] = [0]
  {
    using s = scope()
    s.spawn((o: Outer): i32 => o.inner.n, outer, out, 0)
  }
  return out[0]
}
