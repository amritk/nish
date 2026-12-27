// A template literal is a string, whatever it holds.
export const main = (): number => {
  const xs: number[] = [1, 2]
  console.log(xs.reduce((out, x) => out + `${x}`, `${xs.length}`))
  return 0
}
