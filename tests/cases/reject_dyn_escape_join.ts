// WP60 S2 (§2.5, case B): `Keep` keeps `o` and joins `Add` and `Mul` in
// `Dyn<Base>`, so every call through it would put `o` in the arena: refused.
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


class Keep implements Base {
  last: Obj
  constructor(o: Obj) {
    this.last = o
  }
  step(o: Obj, acc: i32): i32 {
    this.last = o
    return acc + 1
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
  const k: Dyn<Base> = new Keep(new Obj(0, 0))
  for (let j = 0; j < 10; j++) {
    acc = run(k, new Obj(3, 9), acc)
  }
  return acc
}
