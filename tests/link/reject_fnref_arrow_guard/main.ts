// WP51 stage 3 (NL2739): an arrow lifted to a function reference may not take
// a `MutexGuard`, as a named function may not.
import { MutexGuard } from "nish/threads"
class Counter {
  n: i32 = 0
}
type Bump = (g: MutexGuard<Counter>) => void
export const main = (): void => {
  const _f: Bump = (g: MutexGuard<Counter>): void => {
    g.value.n = g.value.n + 1
  }
  console.log(1)
};
