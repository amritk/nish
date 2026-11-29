// An array slice whose range nothing proves (std/array.ts). `cut` passes its
// own parameters to `xs.slice(start, end)` with no test, so the call's `slice`
// site is unproven and --deny-panics refuses it, though `slice`'s own `panic`
// is listed proven: the check is each call's (`std_array_slice_proven`).
// `done.ts` is only the cross-module call every linked case makes.
import { done } from "./done"

const cut = (xs: i32[], start: i32, end: i32): i32[] => xs.slice(start, end)

export const main = (): void => {
  const xs: i32[] = [1, 2, 3, 4]
  console.log(cut(xs, 1, 3).length)
  console.log(done())
}
