// `reduce` takes the callback and the start value: neither nothing nor a third argument.
export const main = (): number => {
  const xs: number[] = [1, 2]
  console.log(xs.reduce())
  console.log(xs.reduce((sum, x) => sum + x, 0, 1))
  return 0
}
