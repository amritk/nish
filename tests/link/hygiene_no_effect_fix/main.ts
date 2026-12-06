// NL2713 carries a `fix` in --json that deletes the statement, and, for an
// `a === b` that is likelier a typo for `a = b`, a `review` edit instead.
export const main = (): void => {
  const a = 1
  let b = 2
  a + b
  console.log(`${a}`); a * b
  b === a
  b = b + 1
  console.log(`${b}`)
}
