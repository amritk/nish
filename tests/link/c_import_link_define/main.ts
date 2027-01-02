// WP99 S12: the headers are read with the package's own defines, and this one no module can carry.
import { one } from "c:one"

export const main = (): i32 => {
  console.log(one())
  return 0
}
