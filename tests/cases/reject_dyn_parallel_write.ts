// WP60 S2: a method reached through a `Dyn<I>` that writes `this` writes what
// the parallel body's caller owns, as one reached through the class does.
import { Dyn } from "nish:dyn"
import { parallelMap } from "nish/threads"
interface Shape {
  bump(k: i32): i32
}
class A implements Shape {
  n: i32 = 0
  bump(k: i32): i32 {
    this.n = this.n + k
    return this.n
  }
}
class B implements Shape {
  bump(k: i32): i32 {
    return k
  }
}
const viaDyn = (s: Dyn<Shape>, k: i32): i32 => s.bump(k)
export const main = (): i32 => {
  const xs: i32[] = [1, 2, 3]
  const a = new A()
  const ys = parallelMap(xs, (k: i32): i32 => viaDyn(a, k))
  console.log(`${ys[0]} ${viaDyn(new B(), 1)}`)
  return 0
}
