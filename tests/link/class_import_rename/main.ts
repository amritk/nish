// WP57 S3e: a class may be renamed on import. `P` is `./shapes`'s `Point`, with
// that class's fields, methods and symbols; the exit code is its answer.
import { Point as P } from "./shapes"

const across = (p: P): i32 => p.x * 10 + p.y

export const main = (): i32 => {
  const p = new P(4, 1)
  p.shift(1)
  return across(p)
}
