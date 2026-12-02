// A sized scope's join exits when the system cannot give a thread the stack
// it asks for (`nish_stack_fail`), so the `scopeWithStack` call is a
// `thread-stack` site; `scope()` asks for no stack and is none.
// `deny_panics_thread_stack` is the same call under `--deny-panics`.
import { scope, scopeWithStack } from "nish/threads"

const square = (n: i32): i32 => n * n

export const main = (): i32 => {
  const out: i32[] = [0, 0]
  {
    using s = scopeWithStack(1024 * 1024)
    s.spawn(square, 3, out, 0)
  }
  {
    using s = scope()
    s.spawn(square, 4, out, 1)
  }
  console.log(`${out[0]} ${out[1]}`)
  return 0
}
