// WP60 §2.4: `again` is called only by itself, so no class is stored into `s`, and the call takes every class.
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

const again = (s: Dyn<Shape>, n: i32): i32 => {
  if (n > 0) {
    return s.id(n)
  }
  return again(s, 1)
}

const pick = (n: i32): i32 => {
  let s: Dyn<Shape> = new A()
  if (n > 1) {
    s = new B()
  }
  return s.id(n)
}

export const main = (): i32 => {
  console.log(`${pick(1)} ${pick(2)}`)
  return 0
}
