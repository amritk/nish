// WP99 S12: a `c:` import no entry of nish.cImports names.
import { two } from "c:two"

export const main = (): i32 => {
  console.log(two())
  return 0
}
