// A `find` answers the maybe `Map.get` does, refused in the same place: a parallel body cannot capture it.
import { parallelFrom } from "nish/threads"

export const main = (): i32 => {
  const xs: i32[] = [1]
  const v: i32 | undefined = xs.find((x) => x > 0)
  const ys = parallelFrom(3, (i) => (v !== undefined ? v + i : i))
  return ys[2]
}
