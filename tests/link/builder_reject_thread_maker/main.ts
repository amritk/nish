// A parallel body that makes a builder runs on a pool thread, whose stack of
// builders the caller's scopes never release.
import { builder } from "nish:string"
import { parallelMap } from "nish/threads"

const width = (x: i32): i32 => {
  const b = builder()
  b.append("abc")
  return b.length > x ? 1 : 0
}

export const main = (): i32 => {
  const xs: i32[] = [1, 2, 3, 4]
  const ys = parallelMap(xs, (x: i32): i32 => width(x))
  return ys.length
}
