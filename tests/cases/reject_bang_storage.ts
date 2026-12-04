// A top-level `new Array<T>(n)` is module storage, matched before the
// checker reads it. With a `!` it is not storage: it stays a module
// constant, which cannot hold an array, so the program is refused rather
// than the `!` passing unchecked.
const CELLS: i32[] = new Array<i32>(4)!

export const main = (): void => {
  CELLS[0] = 1
  console.log(CELLS[0])
}
