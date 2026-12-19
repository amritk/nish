// WP93 S4: a parallel body that hands a closure to a helper, which calls it,
// runs the closure's lifted arrow on every worker. The call through the
// closure is a write past the helper's parameters, so the body is refused
// instead of racing on the caller's `c[0]`.
import { parallelMapInto } from "nish/threads"

type F = () => i32

const bump = (c: i32[]): F => (): i32 => {
  c[0] = c[0] + 1
  return 0
}

const runIt = (g: F): i32 => g()

export const main = (): i32 => {
  const c: i32[] = [0]
  const f = bump(c)
  const src: i32[] = [1, 2, 3, 4]
  const dst: i32[] = [0, 0, 0, 0]
  parallelMapInto(src, dst, (x: i32): i32 => x + runIt(f))
  console.log(`${c[0]}`)
  return 0
}
