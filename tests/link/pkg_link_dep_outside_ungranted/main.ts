// WP99 S11: a dependency's directory outside its package is an ask like any other:
// refused (NL3061) unless the root grants that entry as it is written, and a grant
// of another spelling, or of a directory inside it, is not one.
import { mul } from "pkg_mul"

export const main = (): i32 => {
  console.log(mul(6, 7))
  return 0
}
