// WP57 S3e: the message names the class by its declaration and suggests `new`
// with the local name, the only one this module can write.
import { Point as P } from "./shapes"

export const main = (): i32 => {
  const p: P = { x: 1 }
  return p.double()
}
