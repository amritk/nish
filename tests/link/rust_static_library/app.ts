// WP99 S16: a Nish program that links a Rust static library. The `rust` section
// of tests/run.js builds rust/ring.rs into build/libring.a and runs this.

import { letters, Ring } from "./ring"

export const main = (): i32 => {
  using none = new Ring(0)
  console.log(`none ${none.opened()}`)
  {
    using ring = new Ring(3)
    const few: i32[] = [1, 2]
    const more: i32[] = [2147483647, 2147483647]
    console.log(`holds ${ring.ring_push(few)}, sum ${ring.ring_sum()}`)
    console.log(`holds ${ring.ring_push(more)}, sum ${ring.ring_sum()}`)
  }
  console.log(`letters ${letters("née 1")}`)
  return 0
}
