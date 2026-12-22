// WP99 S3: `readCBytes` and `writeCBytes` on the pointer in a `{ data, len }`
// struct C fills. No function below that copies makes a foreign call of its
// own, so its attributes state the copy alone: `put` stores to memory and
// `peek` reads memory that is not its argument's, and neither is `readnone` or
// `argmemonly`; `put` keeps nothing of `bytes`, which stays `nocapture`. `upTo`
// is proven by its guard, a fact the walk looks for only in a function that
// has something to judge.
import { readCBytes, writeCBytes } from "nish:unsafe";

declare class Span {
  data: CPtr
  len: i32
}

declare function fillSpan(s: Span): void
declare function spanSum(): i32

const put = (s: Span, bytes: readonly u8[]): void => {
  writeCBytes(s.data, bytes)
}

// `bytes` is not declared `readonly`, so its attributes come from the use.
const putMutable = (s: Span, bytes: u8[]): void => {
  writeCBytes(s.data, bytes)
}

// A named constant is as good as a literal: no check, and no panic site.
const FOUR: i32 = 4

const peek = (s: Span): i32 => {
  const four = readCBytes(s.data, FOUR)
  return four.length
}

const upTo = (s: Span, n: i32): u8[] => {
  if (n < 0) {
    return []
  }
  return readCBytes(s.data, n)
}

const last = (xs: readonly u8[]): i32 => (xs.length > 0 ? toI32(xs[xs.length - 1]) : -1)

export const run = (): i32 => {
  const s = new Span()
  fillSpan(s)
  console.log(`len ${s.len}, peek ${peek(s)}`)
  put(s, [10, 20, 30, 40, 50])
  console.log(`C sums ${spanSum()}`)
  putMutable(s, [1, 2])
  console.log(`C sums ${spanSum()}`)
  console.log(`last ${last(upTo(s, s.len))} ${last(upTo(s, 2))} ${last(upTo(s, -1))}`)
  return 0
};
