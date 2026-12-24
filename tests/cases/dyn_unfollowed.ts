// WP60 §2.4: a store the pass does not follow makes the place hold every class.
// `r.value` of a `Result` and what an `await` binds are two such stores.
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
const held = (n: i32, d: Dyn<Shape>): Result<Dyn<Shape>, string> => {
  if (n > 5) {
    return Err("big")
  }
  return Ok(d)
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
const unwrap = (n: i32): i32 => {
  let s: Dyn<Shape> = new A()
  const r = held(n, new B())
  if (r.isOk()) {
    s = r.value
  }
  return s.id(1)
}
export const main = async (): Promise<i32> => {
  const g = await go(2)
  console.log(`${unwrap(1)} ${unwrap(9)} ${g}`)
  return 0
}
