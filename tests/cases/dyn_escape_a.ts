// WP60 S2 (§2.5, case A): every member of the set leaves `o` where it is,
// so the join through `Dyn<Base>` keeps the loop's `Obj` on the stack.
import { Dyn } from "nish:dyn"

class Obj {
  a: i32
  b: i32
  constructor(a: i32, b: i32) {
    this.a = a
    this.b = b
  }
}

interface Base {
  step(o: Obj, acc: i32): i32
}

class Add implements Base {
  step(o: Obj, acc: i32): i32 {
    return (acc + o.a) % 1000003
  }
}

class Mul implements Base {
  step(o: Obj, acc: i32): i32 {
    return (acc * 3 + o.b) % 1000003
  }
}

const run = (d: Dyn<Base>, o: Obj, acc: i32): i32 => d.step(o, acc)

export const test = (): number => {
  const add: Dyn<Base> = new Add()
  const mul: Dyn<Base> = new Mul()
  let acc = 1
  for (let i = 0; i < 1000; i++) {
    const o = new Obj(i % 7, i % 11)
    acc = i % 2 === 0 ? run(add, o, acc) : run(mul, o, acc)
  }
  return acc
}
