// NL7003: a module of the root package that writes the type `number` warns once, at the
// first one, with the count and an edit to `i32` for each, and the program still compiles
// and runs, in either number mode. `tests/suite/cases.js` pins the sentence, the builds
// that say nothing and what `--fix` leaves.
const big = (a: number, b: number): boolean => a > b

export const main = (): i32 => {
  const counts: number[] = [3, 4]
  for (const n of counts) {
    console.log(`${big(n, 3)}`)
  }
  return 0
}
