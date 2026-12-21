// Array slices whose callers prove the range (std/array.ts). `xs.slice(a, b)`
// and `xs.slice(a)` compile to `slice` and `sliceFrom`, whose range check is
// each call's own `slice` site, proven here by a literal range of an array
// whose length is known, by a loop test `i < xs.length` (for `slice(0, i)`
// and for the `sliceFrom` path, `slice(i)`), and by a tested `[start, end)`
// pair. The `panic` in `slice` and the `slice` call in `sliceFrom` are their
// callers' (`sliceCheck` in src/analysis/panics.ts), so `expected.panics` lists both
// proven and the program compiles under --deny-panics. `std_array_slice_unproven` and `std_array_slice_from_unproven`
// are calls nothing proves. `done.ts` is only the cross-module call every
// linked case makes.
import { done } from "./done"

const lastPrefix = (xs: i32[]): i32 => {
  let size: i32 = 0
  for (let i: i32 = 0; i < xs.length; i++) {
    size = xs.slice(0, i).length
  }
  return size
}

const lastSuffix = (xs: i32[]): i32 => {
  let size: i32 = 0
  for (let i: i32 = 0; i < xs.length; i++) {
    size = xs.slice(i).length
  }
  return size
}

const window = (xs: i32[], start: i32, end: i32): i32[] => {
  if (start < 0 || start > end || end > xs.length) {
    return []
  }
  return xs.slice(start, end)
}

export const main = (): void => {
  const xs: i32[] = [1, 2, 3, 4]
  console.log(xs.slice(1, 3).length)
  console.log(lastPrefix(xs))
  console.log(lastSuffix(xs))
  console.log(window(xs, 1, 4).length)
  console.log(window(xs, 3, 2).length)
  console.log(done())
}
