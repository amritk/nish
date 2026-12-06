// NL2714 carries a `fix` in --json: `x = x` alone in a block is deleted, line
// and all; one inside a larger expression becomes the value it gives; one an
// `if` governs without a block gets no fix, since deleting it would hand the
// `if` the next line.
export const main = (): void => {
  let x = 1
  let y = 2
  x = x
  y = (x = x)
  if (y > 2) x = x
  console.log(`${x} ${y}`)
}
