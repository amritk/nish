// WP60 §2.4: a member's own parameter holds what a dispatcher may hand it, not
// only what its direct calls give it. `P.both` is called directly with an `A`
// and through `Dyn<Pair>` with a `B`, so `s.id` in it switches over every class.
import { Dyn } from "nish:dyn"
interface Shape {
  id(k: i32): i32
}
class A implements Shape {
  id(k: i32): i32 {
    return 100 + k
  }
}
class B implements Shape {
  id(k: i32): i32 {
    return 200 + k
  }
}
class C implements Shape {
  id(k: i32): i32 {
    return 300 + k
  }
}
interface Pair {
  both(s: Dyn<Shape>): i32
}
class P implements Pair {
  both(s: Dyn<Shape>): i32 {
    return s.id(8)
  }
}
class Q implements Pair {
  both(s: Dyn<Shape>): i32 {
    return s.id(9) + 1000
  }
}
const run = (p: Dyn<Pair>, s: Dyn<Shape>): i32 => p.both(s)
export const main = (): i32 => {
  const c: Dyn<Shape> = new C()
  console.log(`${new P().both(new A())} ${run(new P(), new B())} ${run(new Q(), c)}`)
  return 0
}
