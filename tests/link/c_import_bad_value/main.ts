// WP99 S12: a header outside the package.
import { one } from "c:one"

export const main = (): i32 => {
  console.log(one())
  return 0
}
