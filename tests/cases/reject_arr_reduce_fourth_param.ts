// JavaScript's fourth argument, the array, is the receiver the call names.
export const main = (): number => {
  const xs: i32[] = [3, 1, 2]
  return xs.reduce((sum, x, i, all) => sum + x, 0)
}
