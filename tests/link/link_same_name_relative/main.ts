// The root grants its own `pkg_mul` a C source. `pkg_app` loads another package
// of that name by a relative import, whose source is refused (NL3061).
import { sum } from "pkg_app"
import { mul } from "pkg_mul"

export const main = (): i32 => {
  console.log(`${sum(6, 7)} ${mul(6, 7)}`)
  return 0
}
