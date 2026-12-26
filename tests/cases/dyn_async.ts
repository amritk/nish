// WP60 S2: a `Dyn<I>` crosses an `await` in an async function's frame.
import { Dyn } from "nish:dyn"
interface Shape {
  bump(k: i32): i32
}
class A implements Shape {
  n: i32 = 0
  bump(k: i32): i32 {
    this.n = (this.n + k) % 100
    return this.n
  }
}
class B implements Shape {
  bump(k: i32): i32 {
    return k
  }
}
const work = async (s: Dyn<Shape>, k: i32): Promise<i32> => s.bump(k)
export const main = async (): Promise<i32> => {
  const a = new A()
  const x = await work(a, 3)
  const y = await work(new B(), 4)
  console.log(`${x} ${y} ${a.n}`)
  return 0
}
