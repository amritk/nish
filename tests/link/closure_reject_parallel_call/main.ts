// WP93 S4: a parallel body that calls a closure runs the closure's lifted
// arrow on every worker, and its captures (here the caller's `c`) are memory
// the caller holds: the call counts as a shared write, so the body is refused
// instead of racing on `c[0]`.
import { parallelMapInto } from "nish/threads"

type F = () => i32

const bump = (c: i32[]): F => (): i32 => {
  c[0] = c[0] + 1
  return 0
}

export const main = (): i32 => {
  const c: i32[] = [0]
  const f = bump(c)
  const src: i32[] = [1, 2, 3, 4]
  const dst: i32[] = [0, 0, 0, 0]
  parallelMapInto(src, dst, (x: i32): i32 => x + f())
  return c[0] + dst[0]
}
