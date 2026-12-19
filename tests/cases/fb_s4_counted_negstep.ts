// Fastest S4: the early index test's `step < 0` term. `show` starts at 0 with
// a limit inside `xs.length`, but its step is -1, so the second pass indexes
// -1: only the step sets the preheader's flag, and the site still panics with
// "index out of range: 18446744073709551615 >= 3" (-1 read unsigned) after
// printing 1. Run by tests/run.js (the Fastest S4 block): exit 1 with that
// message on stderr.
const show = (xs: number[], step: number, n: number): void => {
  for (let i = 0; i <= n; i += step) {
    console.log(xs[i])
  }
}

export const main = (): number => {
  const xs = [1, 2, 3]
  show(xs, -1, 2)
  return 0
}
