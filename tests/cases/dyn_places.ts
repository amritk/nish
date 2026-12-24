// WP60 S2 (§2.4): the set a dispatcher switches over belongs to the place, not
// to the interface. Each function here is reached by some of the four classes,
// and its dispatcher calls those alone: a local by its initialiser and its
// assignments, a parameter by the calls, a return by the body. A function given
// as a value is called by nobody in particular, so its parameter holds all four.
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
class D implements Shape {
  id(k: i32): i32 {
    return 400 + k
  }
}

// Each class reaches a place of its own kind.
const oneLocal = (): i32 => {
  const s: Dyn<Shape> = new A()
  return s.id(1)
}
const reassigned = (n: i32): i32 => {
  let s: Dyn<Shape> = new A()
  if (n > 2) {
    s = new B()
  }
  return s.id(2)
}
const param = (s: Dyn<Shape>): i32 => s.id(3)
const make = (n: i32): Dyn<Shape> => {
  if (n > 2) {
    return new C()
  }
  return new D()
}
const arrowMake = (n: i32): Dyn<Shape> => (n > 2 ? new B() : new D())
const through = (n: i32): i32 => {
  const s = make(n)
  const t = s
  return t.id(4)
}

// Arrows that read what they capture.
const captured = (xs: readonly i32[]): i32 => {
  const s: Dyn<Shape> = new B()
  return xs.map((x: i32): i32 => s.id(x)).length + s.id(5)
}
const capturedParam = (s: Dyn<Shape>, xs: readonly i32[]): i32 => xs.map((x: i32): i32 => s.id(x))[0]
const byRef = (s: Dyn<Shape>): i32 => s.id(7)
const pick = (n: i32): ((s: Dyn<Shape>) => i32) => (n > 2 ? byRef : param)
const later = (s: Dyn<Shape>, k: i32 = 2): i32 => s.id(k)
const generic = <T,>(s: Dyn<Shape>, x: T): i32 => s.id(8)
const apply = (f: (s: Dyn<Shape>) => i32): i32 => f(new C())
class Base {
  n: i32 = 0
  take(s: Dyn<Shape>): i32 {
    return s.id(10)
  }
  constructor(s: Dyn<Shape>) {
    this.n = s.id(12)
  }
}
export const main = (): i32 => {
  const xs = [1, 2, 3]
  console.log(oneLocal())
  console.log(`${reassigned(1)} ${reassigned(3)}`)
  console.log(`${param(new A())} ${param(new C())}`)
  console.log(`${through(1)} ${through(3)} ${arrowMake(1).id(4)} ${arrowMake(3).id(4)}`)
  console.log(captured(xs))
  console.log(capturedParam(new A(), xs))
  console.log(`${byRef(new A())} ${pick(1)(new D())} ${pick(3)(new D())}`)
  console.log(`${later(new D())} ${later(new A(), 1)}`)
  console.log(`${generic(new A(), 1)} ${generic(new B(), "x")}`)
  console.log(`${apply(param)} ${apply((s: Dyn<Shape>): i32 => s.id(1))}`)
  const base = new Base(new D())
  console.log(`${base.n} ${base.take(new A())}`)
  return 0
}
