// WP99 S25: an imported array global is no more assignable than a declared one.
import { table } from "./c"

export const main = (): i32 => {
  table = table
  return 0
}
