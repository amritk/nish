// A `store` whose second argument would move its own index: `(i = k)` is
// refused where it is written (NL2945). The `store`'s check of `i` is therefore
// a fact about the `i` that `x[i]` below it reads.
import { AtomicI32Array } from "nish/threads"
import { move } from "./use"

export const main = (): i32 => {
  return move(new AtomicI32Array(4), [1, 2, 3], 1, parseInt("-5"))
}
