// Fastest S4: a counted loop that resizes its array in the body keeps its
// plain check. The limit 3 is inside `xs.length` (4) when the loop starts, so
// a flag computed in the preheader would clear every pass; the `pop` at the
// second pass shrinks `xs` to 3, and the third pass reads `xs[2]`, then the
// fourth reads `xs[3]` past the new length. The site must test each index
// against the length it has then: it prints 1, 2 and 3, then panics with
// "index out of range: 3 >= 3". Run by tests/run.js (the Fastest S4 block):
// exit 1 with that message on stderr.
const show = (xs: number[], n: number): void => {
  for (let i = 0; i <= n; i++) {
    console.log(xs[i])
    if (i === 1) {
      xs.pop()
    }
  }
}

export const main = (): number => {
  const xs = [1, 2, 3, 4]
  show(xs, 3)
  return 0
}
