// Fastest S4: the early test decides, it does not drop. This loop's limit
// reaches `xs.length`, so the preheader's `may` is true and the site tests
// its index as before: the last pass panics with
// "index out of range: 3 >= 3" after printing 1, 2 and 3. Run by tests/run.js
// (the Fastest S4 block): exit 1 with that message on stderr.
const show = (xs: number[], n: number): void => {
  for (let i = 0; i <= n; i++) {
    console.log(xs[i])
  }
}

export const main = (): number => {
  const xs = [1, 2, 3]
  show(xs, 3)
  return 0
}
