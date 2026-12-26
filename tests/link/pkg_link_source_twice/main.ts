// WP99 S11: the root names `pkg_mul`'s own source with a define, and `pkg_mul` names
// it with none. Two compiles of one file would define `pkg_link_mul` twice, so the
// second is refused (NL3060) rather than left to the linker.
import { mul } from "pkg_mul"

export const main = (): i32 => {
  console.log(mul(6, 7))
  return 0
}
