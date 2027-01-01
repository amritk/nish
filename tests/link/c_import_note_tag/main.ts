// WP99 S12: the live member of a union is a memory fact, and no source of the package defines one_next.
import { one } from "c:one"

export const main = (): i32 => {
  console.log(one())
  return 0
}
