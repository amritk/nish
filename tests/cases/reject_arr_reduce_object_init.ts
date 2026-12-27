// An object literal as the first value has no type to be built as.
export const main = (): number => {
  const xs: i32[] = [3, 1, 2]
  const seen = xs.reduce((out, x) => out, ({ n: 0 }))
  return 0
}
