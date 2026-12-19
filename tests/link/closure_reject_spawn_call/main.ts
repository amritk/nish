// WP93 S4: a task arrow that calls a closure runs the closure's lifted arrow,
// whose captures (here the caller's `c`) the task's sharing rules cannot see:
// a call through a closure counts as a shared write, so four tasks that each
// bump `c[0]` through `f` are refused instead of losing updates.
import { scope } from "nish/threads"

type F = () => i32

const bump = (c: i32[]): F => (): i32 => {
  c[0] = c[0] + 1
  return 0
}

export const main = (): i32 => {
  const c: i32[] = [0]
  const f = bump(c)
  const res: i32[] = [0, 0, 0, 0]
  {
    using s = scope()
    let k = 0
    while (k < 4) {
      s.spawn((n: i32): i32 => n + f(), 0, res, k)
      k = k + 1
    }
  }
  return c[0]
}
