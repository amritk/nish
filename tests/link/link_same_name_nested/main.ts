// `pkg_app` imports `pkg_mul` by name and finds the one nested in it, whose
// C source the root's grant for its own `pkg_mul` does not cover (NL3061).
import { sum } from "pkg_app"

export const main = (): i32 => {
  console.log(sum(6, 7))
  return 0
}
