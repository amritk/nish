// A sized scope's thread start answers through `s.join()` (#2592), so the
// `scopeWithStack` call is no panic site, and no `thread-stack` site is left:
// what the call keeps is its size's `contract` check, proven here.
// `deny_panics_thread_stack` is a sized scope under `--deny-panics`.
import { scope, scopeWithStack } from "nish/threads"

const square = (n: i32): i32 => n * n

export const main = (): i32 => {
  const out: i32[] = [0, 0]
  {
    using s = scopeWithStack(1024 * 1024)
    s.spawn(square, 3, out, 0)
    const joined = s.join()
    if (joined.isErr()) {
      return 1
    }
  }
  {
    using s = scope()
    s.spawn(square, 4, out, 1)
  }
  console.log(`${out[0]} ${out[1]}`)
  return 0
}
