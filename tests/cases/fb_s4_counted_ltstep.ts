// Fastest S4: the early index test of a `<` loop with a step. `show` walks
// `i < 5` by 2 over four elements, so its third pass indexes 4: a limit above
// `xs.length` sets the preheader's flag, and the site still panics with
// "index out of range: 4 >= 4" after printing 1 and 3. Run by tests/run.js
// (the Fastest S4 block): exit 1 with that message on stderr.
const show = (xs: number[], step: number, n: number): void => {
  for (let i = 0; i < n; i += step) {
    console.log(xs[i])
  }
}

export const main = (): number => {
  const xs = [1, 2, 3, 4]
  show(xs, 2, 5)
  return 0
}
