// `findLast` reads the array backwards, which is a loop that counts down here.
export const main = (): number => {
  const xs: i32[] = [3, 1, 2]
  const answer = xs.findLast((x) => x > 1)
  return 0
}
