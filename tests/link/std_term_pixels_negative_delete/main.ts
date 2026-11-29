// `nish/term-pixels`: deleting kitty image id 0 panics; kitty reserves 0.
import { kittyDelete } from "nish/term-pixels"

export const main = (): i32 => {
  // Read from an array, so the call has no constant argument the compiler
  // refuses (docs/LANGUAGE.md, "Contracts a call must meet"): it panics when run.
  const hidden: i32[] = [0]
  console.log(`${kittyDelete(1).length > 0 ? 1 : 0}`)
  console.log(kittyDelete(hidden[0]))
  return 0
}
