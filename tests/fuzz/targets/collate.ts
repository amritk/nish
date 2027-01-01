/**
 * Fuzz target: Unicode collation (std/collate.ts).
 *
 * Bytes 0 and 1 are the lengths of the first two strings, cut to what is left,
 * and the rest is the third; the bytes may be any, UTF-8 or not.
 * `collateCompare` has to be an order over them: -1, 0 or 1, a string equal to
 * itself, the two directions of a pair opposite, and no three strings in a
 * circle. A panic, or an answer that breaks one of these, is a crash.
 */
import { collateCompare } from "nish/collate"

const checkPair = (a: string, b: string): i32 => {
  const forward: i32 = collateCompare(a, b)
  if (forward < -1 || forward > 1) {
    panic("collate: an answer that is not -1, 0 or 1")
  }
  if (collateCompare(b, a) !== 0 - forward) {
    panic("collate: the two directions of a pair do not mirror each other")
  }
  return forward
}

export const fuzzOne = (data: u8[]): void => {
  const n: i32 = toI32(data.length)
  if (n < 2) {
    return
  }
  const firstEnd: i32 = Math.min(2 + toI32(data[0]), n)
  const secondEnd: i32 = Math.min(firstEnd + toI32(data[1]), n)
  const a: string = String.fromBytes(data, 2, firstEnd)
  const b: string = String.fromBytes(data, firstEnd, secondEnd)
  const c: string = String.fromBytes(data, secondEnd, n)
  if (collateCompare(a, a) !== 0 || collateCompare(b, b) !== 0 || collateCompare(c, c) !== 0) {
    panic("collate: a string does not equal itself")
  }
  const ab: i32 = checkPair(a, b)
  const bc: i32 = checkPair(b, c)
  const ac: i32 = checkPair(a, c)
  // Where the two steps agree, or one of them stands still, the whole way
  // goes where they go.
  if (ab * bc >= 0) {
    const steps: i32 = ab !== 0 ? ab : bc
    if (ac !== steps) {
      panic("collate: three strings are not in one order")
    }
  }
}
