// Fastest S4: an `i64` counter takes the early index test like an `i32` one.
// The limit reaches `xs.length`, so the preheader's flag is set and the site
// tests its index as before: the last pass panics with
// "index out of range: 3 >= 3" after printing 1, 2 and 3. Run by tests/run.js
// (the Fastest S4 block): exit 1 with that message on stderr.
const show = (xs: number[], n: i64): void => {
  for (let i: i64 = 0; i <= n; i += 1) {
    console.log(xs[i])
  }
}

export const main = (): number => {
  const xs = [1, 2, 3]
  show(xs, 3)
  return 0
}
