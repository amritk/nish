// WP93 S4: a task arrow that hands a closure to a helper, which calls it,
// runs the closure's lifted arrow as surely as a direct call does. The call
// through the closure is a write past the helper's parameters, so the helper
// writes shared memory and the four tasks that bump `c[0]` through it are
// refused instead of losing updates.
import { scope } from "nish/threads"

type F = () => i32

const bump = (c: i32[]): F => (): i32 => {
  let i = 0
  while (i < 1000000) {
    c[0] = c[0] + 1
    i = i + 1
  }
  return 0
}

const runIt = (g: F): i32 => g()

export const main = (): i32 => {
  const c: i32[] = [0]
  const f = bump(c)
  const res: i32[] = [0, 0, 0, 0]
  {
    using s = scope()
    let k = 0
    while (k < 4) {
      s.spawn((n: i32): i32 => n + runIt(f), 0, res, k)
      k = k + 1
    }
  }
  console.log(`${c[0]}`)
  return 0
}
