// WP60 §2.4: a store the pass does not follow makes the place hold every class.
// What an `await` binds is one such store.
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
const later = async (d: Dyn<Shape>): Promise<Dyn<Shape>> => d
const go = async (n: i32): Promise<i32> => {
  let s: Dyn<Shape> = new A()
  const t = await later(new C())
  if (n > 1) {
    s = t
  }
  return s.id(2)
}
export const main = async (): Promise<i32> => {
  const b: Dyn<Shape> = new B()
  const kept = await go(1)
  const moved = await go(2)
  console.log(`${b.id(1)} ${kept} ${moved}`)
  return 0
}
