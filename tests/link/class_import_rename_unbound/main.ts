// WP57 S3e: a rename does not bind the exported name. This module wrote only
// `Point as P`, so `new Point()` is refused, though `new` looks for a class this
// module never imported through the whole program.
import { Point as P } from "./shapes"

const taken = (p: P): i32 => p.x

export const main = (): i32 => {
  const made = new Point()
  return taken(new P()) + made.x
}
