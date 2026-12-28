// NL7003: a module of the root package that writes the type `number` warns once,
// at the first one, with the count and an edit to `i32` for each, and the program
// still compiles and runs. `tests/suite/cases.js` pins the sentence, the builds
// that say nothing and what `--fix` leaves.
const add = (a: number, b: number): i32 => a + b

export const main = (): i32 => {
  const counts: number[] = [3, 4]
  let total: i32 = 0
  for (const n of counts) {
    total = add(total, n)
  }
  console.log(`${total}`)
  return 0
}
