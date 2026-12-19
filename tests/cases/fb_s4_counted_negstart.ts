// Fastest S4: the early index test's `first < 0` term. `show` starts its
// counter at `from`, which is -1 here, so the first pass indexes -1: the
// preheader's flag is set by the start alone (the limit 1 is inside
// `xs.length`) and the site still panics with
// "index out of range: 18446744073709551615 >= 3" (-1 read unsigned) before
// printing anything. Run by tests/run.js (the Fastest S4 block): exit 1 with
// that message on stderr.
const show = (xs: number[], from: number, n: number): void => {
  for (let i = from; i <= n; i += 1) {
    console.log(xs[i])
  }
}

export const main = (): number => {
  const xs = [1, 2, 3]
  show(xs, -1, 1)
  return 0
}
