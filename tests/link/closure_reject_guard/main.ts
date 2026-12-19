// WP93 S4: a guard is shared only by the rules of its own block, so a closure
// may not carry it out (NL2892).
import { Mutex, MutexGuard } from "nish/threads"

class Counter {
  n: i32 = 0
}

type G = () => i32

const keep = (g: MutexGuard<Counter>): void => {
  const f: G = (): i32 => g.value.n
}

export const main = (): i32 => {
  const m = new Mutex<Counter>(new Counter())
  {
    using g = m.lock()
    keep(g)
  }
  return 0
}
