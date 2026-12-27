// A string is built by `join`, or by a loop.
export const main = (): number => {
  const xs: string[] = ["a", "b"]
  console.log(xs.reduce((out, x) => out + x, ""))
  return 0
}
