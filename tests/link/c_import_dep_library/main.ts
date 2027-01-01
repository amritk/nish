// WP99 S12: a granted `c:` import that links a library the root did not grant.
import { sum } from "pkg_sum"

export const main = (): i32 => {
  console.log(sum(40, 2))
  return 0
}
