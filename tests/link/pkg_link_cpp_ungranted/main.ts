// WP99 S19: a C++ source of a dependency needs the same grant a C one does (NL3061).
import { mul } from "pkg_mul"

export const main = (): i32 => {
  console.log(mul(6, 7))
  return 0
}
