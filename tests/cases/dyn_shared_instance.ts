// WP60 §2.4: two instantiations given the same set of function references
// become one body (#3361), so a call on a `Dyn<Shape>` inside it switches over
// every class, though each instantiation alone was given one.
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
type F = (x: i32) => i32
const twice = (x: i32): i32 => x * 2
const thrice = (x: i32): i32 => x * 3
const over = (f: (x: i32) => i32, s: Dyn<Shape>): i32 => f(s.id(1))
const local = (f: (x: i32) => i32, s: Dyn<Shape>): i32 => {
  const t: Dyn<Shape> = s
  return f(t.id(1))
}
const back = (f: (x: i32) => i32, s: Dyn<Shape>): Dyn<Shape> => (f(1) > 9 ? new C() : s)
export const main = (): i32 => {
  const n: i32 = toI32(process.argv.length)
  let r: F = twice
  if (n > 5) {
    r = thrice
  }
  let s: F = thrice
  if (n > 6) {
    s = twice
  }
  console.log(`${over(r, new A())} ${over(s, new B())} ${local(r, new A())} ${local(s, new B())}`)
  console.log(`${back(r, new A()).id(4)} ${back(s, new B()).id(4)}`)
  return 0
}
