// `reduce` with no first value throws under Node when the array is empty, and
// answers element 0 otherwise, so it is refused by name.
export const main = (): number => {
  const xs: i32[] = [3, 1, 2]
  return xs.reduce((sum, x) => sum + x)
}
