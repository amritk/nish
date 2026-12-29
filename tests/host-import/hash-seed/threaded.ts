// keys.ts for a `--threads` page: a program whose link needs the page's worker
// pool, so that two instances of the module share one memory and its keys.
import { parallelMapInto } from "nish/threads"

/** Storage, which a `--threads` page needs for its loader to guard panics. */
export const CALLS: i32[] = new Array<i32>(1)

/** Half `half` (0 to 3) of the string key, or of the integer key where `integer`: probe.c. */
declare function hashSeedHalf(integer: i32, half: i32): i32

/** `hashSeedHalf`, for the page. */
export const keyHalf = (integer: i32, half: i32): i32 => {
  return hashSeedHalf(integer, half)
}

const same = (x: i32): i32 => x

/** Copies `xs` through the pool, and counts the copy as keys.ts's `distinct` does. */
export const distinct = (xs: i32[]): i32 => {
  const copy = new Array<i32>(xs.length)
  parallelMapInto(xs, copy, same)
  const texts = new Set<string>()
  const numbers = new Set<i32>()
  for (const x of copy) {
    texts.add(`${x}`)
    numbers.add(x)
  }
  CALLS[0] = 1
  return texts.size === numbers.size ? texts.size : -1
}
