// The `sliceFrom` path with a start nothing proves (std/array.ts). `rest`
// passes its parameter to `xs.slice(start)` with no test, so the call's `slice`
// site is unproven and --deny-panics refuses it; `sliceFrom`'s own call into
// `slice` is its callers' and is not reported again. `done.ts` is only the
// cross-module call every linked case makes.
import { done } from "./done"

const rest = (xs: i32[], start: i32): i32[] => xs.slice(start)

export const main = (): void => {
  const xs: i32[] = [1, 2, 3, 4]
  console.log(rest(xs, 1).length)
  console.log(done())
}
