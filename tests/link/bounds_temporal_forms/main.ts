// The forms `src/analysis/bounds.ts` learned for `std/temporal.ts` (WP87 S5), one
// function each, built under `--deny-panics`: a rule that stops holding leaves
// its function's site unproven and refuses the build, so this case fails
// before its output is compared. The last released compiler refuses every
// function here.
import { firstOr, floorDiv, lastOr, minutes, pickMore, quotientLess, remainderMore } from "./forms"

const LEAST: i64 = -9223372036854775807 - 1
const MOST: i64 = 9223372036854775807

export const main = (): i32 => {
  const none: i64[] = []
  const some: i64[] = [4, 5, 6]
  console.log(`${quotientLess(LEAST, 2)} ${quotientLess(7, 2)}`)
  console.log(`${remainderMore(-7, 3)} ${remainderMore(MOST, 1000000000)}`)
  console.log(`${floorDiv(-7, 2)} ${floorDiv(7, 2)}`)
  console.log(`${pickMore(true, 100)} ${pickMore(false, 0)}`)
  console.log(`${minutes(-120000000000)} ${minutes(59999999999)}`)
  console.log(`${firstOr(none)} ${firstOr(some)} ${lastOr(none)} ${lastOr(some)}`)
  return 0
};
