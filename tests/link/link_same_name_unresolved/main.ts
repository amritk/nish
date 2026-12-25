// The root grants a C source to a name it resolves to no package itself, so
// the nested `pkg_mul` is refused it (NL3061).
import { sum } from "pkg_app"

export const main = (): i32 => {
  console.log(sum(6, 7))
  return 0
}
