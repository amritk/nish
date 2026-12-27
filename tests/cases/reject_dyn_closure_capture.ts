// WP60 S2: when the arrow is checked one class is converted and `s` is one pointer; the second, below it, makes `s` two words.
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

const call = (f: () => i32): i32 => f()

export const test = (): number => {
  const s: Dyn<Shape> = new B()
  const read = (): i32 => s.id(1)
  const other: Dyn<Shape> = new A()
  return call(read) + other.id(2)
}
