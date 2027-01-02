// WP99 S12: `c:vec` is the module the build writes from c/vec.h, with every key
// an entry may hold but pkgConfig, and `c:maths` links the library it names.
import { ldexp } from "c:maths"
import { VEC_MAX, vec_sum, vec_total, vec_twice_inline, vec_wide } from "c:vec"
import { show } from "./show"

export const main = (): i32 => {
  show(vec_sum(40, 2))
  console.log(vec_total(1, 2, 3))
  console.log(vec_twice_inline(VEC_MAX))
  console.log(vec_wide(4294967296))
  console.log(ldexp(1.5, 1))
  return 0
}
