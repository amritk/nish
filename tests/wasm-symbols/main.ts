// The native answers: every probe of the three modules, one line each.
import { scan } from "./scan"
import { search } from "./search"
import { heading } from "./heading"

export const main = (): i32 => {
  for (let i: i32 = 0; i < 3000; i += 1) {
    console.log(`${search(i)} ${scan(i)} ${heading(i)}`)
  }
  return 0
}
