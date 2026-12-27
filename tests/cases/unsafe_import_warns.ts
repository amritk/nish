// NL9032: an import of `nish:unsafe` that takes a function able to break memory
// warns at the import, and the program still compiles and runs. `tests/suite/cases.js`
// pins the sentence and its position.
import { uncheckedGet } from "nish:unsafe"

export const main = (): number => {
  const xs: i32[] = [3, 4]
  console.log(uncheckedGet(xs, 1))
  return 0
}
