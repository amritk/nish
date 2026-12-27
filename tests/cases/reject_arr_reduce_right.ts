// `reduceRight` reads the array backwards, which is a loop that counts down here.
export const main = (): number => {
  const xs: i32[] = [3, 1, 2]
  const answer = xs.reduceRight((sum, x) => sum + x, 0)
  return 0
}
