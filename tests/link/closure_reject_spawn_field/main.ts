// WP93 S4: a closure reached through a task's argument, here a class field,
// would cross to another thread with captures the sharing rules do not
// follow, so the argument is refused as a bare closure is (NL2893).
import { scope } from "nish/threads"

type F = (x: i32) => i32

const make = (k: i32): F => (x: i32): i32 => (x > k ? x : k)

class Job {
  op: F
  constructor(op: F) {
    this.op = op
  }
}

const run = (j: Job): i32 => j.op(1)

export const main = (): i32 => {
  const out: i32[] = [0]
  const j = new Job(make(3))
  {
    using s = scope()
    s.spawn(run, j, out, 0)
  }
  return out[0]
}
