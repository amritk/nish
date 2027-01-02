// WP99 S12: a dependency's `c:` import, which the root grants by name.
import { sum } from "pkg_sum"

export const main = (): i32 => {
  console.log(sum(40, 2))
  return 0
}
