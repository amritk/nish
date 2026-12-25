// WP57 S3e: for a generic class renamed on import, the message suggests `new`
// with the local name and the type arguments.
import { Box as B } from "./shapes"

export const main = (): i32 => {
  const b: B<i32> = { v: 1 }
  return b.get()
}
