// WP57 S3e: for an interface with methods renamed on import, the message
// suggests `new` of an implementing class, both by their local names.
import { Measured as M, Square as Sq } from "./shapes"

export const main = (): i32 => {
  const s: M = {}
  const q = new Sq()
  return q.area()
}
