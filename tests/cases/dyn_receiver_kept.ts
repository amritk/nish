// WP60 S2 (§2.5): `A.hold` and `B.hold` keep `this`, so the object `fill`
// makes outlives `fill`: a dispatcher's arm passes the receiver as its first
// argument, and the escape proof follows it into `this`, not into `h`. Read
// after another allocation, so an object left on `fill`'s stack prints wrong.
import { Dyn } from "nish:dyn"
interface Shape {
  hold(h: Holder): void
}
class A implements Shape {
  n: i32
  constructor(n: i32) {
    this.n = n
  }
  hold(h: Holder): void {
    h.item = this
  }
}
class B implements Shape {
  hold(h: Holder): void {
    h.count = h.count + 1
    h.other = this
  }
}
class Holder {
  item: A | null = null
  other: B | null = null
  count: i32 = 0
}
const viaDyn = (s: Dyn<Shape>, h: Holder): void => {
  s.hold(h)
}
const fill = (h: Holder, n: i32): void => {
  viaDyn(new A(n), h)
}
const churn = (n: i32): i32 => {
  const xs: i32[] = []
  for (let i = 0; i < n; i++) xs.push(-7)
  return xs.length
}
export const main = (): i32 => {
  const h = new Holder()
  fill(h, 42)
  const c = churn(100)
  viaDyn(new B(), h)
  const it = h.item
  if (it === null) return 1
  console.log(`${it.n} ${h.count} ${c}`)
  return 0
}
