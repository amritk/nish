// WP60 S2 (§2.4): the sets of places that belong to classes and instances. A
// constructor's parameter, a method's, each instance of a generic class or
// method on its own, a field initialiser's call, and a member another
// dispatcher calls (`P.both`), whose parameter holds every class. Two scopes'
// locals of one name are two places.
import { Dyn } from "nish:dyn"
interface Shape {
  id(k: i32): i32
}
class E implements Shape {
  id(k: i32): i32 {
    return 500 + k
  }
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
class Visitor implements Shape {
  other: i32 = 0
  id(k: i32): i32 {
    return this.see(new B()) + k
  }
  see(s: Dyn<Shape>): i32 {
    return s.id(6)
  }
}
const measure = (s: Dyn<Shape>): i32 => s.id(7)
class Holder {
  n: i32 = measure(new C())
  m: i32 = 0
  add<T>(s: Dyn<Shape>, x: T): i32 {
    return s.id(3) + this.m
  }
}
class Box<T> {
  v: T
  constructor(v: T, s: Dyn<Shape>) {
    this.v = v
    this.w = s.id(4)
  }
  w: i32 = 0
  use(s: Dyn<Shape>): i32 {
    return s.id(5)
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
const loops = (n: i32): i32 => {
  let s: Dyn<Shape> = new A()
  let sum = 0
  for (let i = 0; i < n; i++) {
    sum = (sum + s.id(0)) % 100000
    if (i === 1) {
      s = new B()
    } else if (i === 2) {
      const t: Dyn<Shape> = new C()
      s = t
    }
  }
  return sum
}
const early = (k: i32): i32 => {
  switch (k) {
    case 1: {
      const s: Dyn<Shape> = new E()
      return s.id(k)
    }
    default: {
      const s: Dyn<Shape> = k > 5 ? new A() : new Visitor()
      return s.id(k)
    }
  }
}
export const main = (): i32 => {
  const h = new Holder()
  console.log(`${h.n} ${h.add(new A(), 1)} ${h.add(new B(), "x")}`)
  const b = new Box<i32>(1, new E())
  const c = new Box<string>("a", new A())
  console.log(`${b.w} ${c.w} ${b.use(new C())} ${c.use(new B())}`)
  const v: Dyn<Shape> = new Visitor()
  console.log(`${v.id(1)} ${run(new P(), new A())} ${run(new Q(), new E())}`)
  console.log(`${loops(5)} ${early(1)} ${early(2)} ${early(9)}`)
  return 0
}
