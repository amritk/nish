// WP99 S8: a C variable imported under its own name and under another. An
// import only reads: the module that declares a variable writes it, here
// `sys.ts` through `setLevel` and `other.ts` through its own declaration.
import { limit, level as height, level_in_c, originSum, setLevel } from "./sys"
import { lift } from "./other"

export const main = (): i32 => {
  setLevel(limit)
  lift(4)
  console.log(`height ${height}, in C ${level_in_c()}, origin ${originSum()}`)
  return 0
}
