// An array built by a fold is a new array at every step: a loop that pushes
// is the same answer.
export const main = (): number => {
  const xs: i32[] = [3, 1, 2]
  const doubled = xs.reduce((out, x) => out, [])
  return 0
}
