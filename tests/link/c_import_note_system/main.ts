// WP99 S12: a system header read after a macro of the package's own header is the package's word.
import { one } from "c:one"

export const main = (): i32 => {
  console.log(one())
  return 0
}
