// WP99 S8: a C variable imported under its own name and under another, read
// and written, with a second module that declares it for itself.
import { limit, level as height, level_in_c, originSum } from "./sys"
import { lift } from "./other"

export const main = (): i32 => {
  height = limit
  lift(4)
  console.log(`height ${height}, in C ${level_in_c()}, origin ${originSum()}`)
  return 0
}
