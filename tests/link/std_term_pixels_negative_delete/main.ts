// `nish/term-pixels`: deleting kitty image id 0 panics, as kitty reserves 0;
// a constant `0` is refused at compile time with NL2828.
import { kittyDelete } from "nish/term-pixels"

export const main = (): i32 => {
  console.log(`${kittyDelete(1).length > 0 ? 1 : 0}`)
  console.log(kittyDelete(0))
  return 0
}
